import type { DatabaseSync } from "node:sqlite";
import type { Person, PersonSummary, Progress, Quest, QuestKind, TodayResponse } from "../shared/types.ts";
import { tx } from "./db.ts";
import { matchRecipes } from "./match.ts";
import { BadInput, Conflict, NotFound, loadNeeds, normalize, ownedSet } from "./repo.ts";
import { COOK_XP, levelOf, localDay, planQuests, questSteps, streakOf, type Candidate } from "./quests.ts";

type Row = Record<string, any>;

const cleanName = (raw: unknown) => String(raw ?? "").trim().replace(/\s+/g, " ").slice(0, 40);

// ---------- People ----------

export function listPeople(db: DatabaseSync): PersonSummary[] {
  return (db
    .prepare(`SELECT p.id, p.name, coalesce((SELECT sum(amount) FROM xp_log WHERE person_id = p.id), 0) AS xp
              FROM people p ORDER BY p.created_at, p.id`)
    .all() as Row[]).map((r) => ({ id: Number(r.id), name: r.name, xp: Number(r.xp), level: levelOf(Number(r.xp)).level }));
}

export function getPerson(db: DatabaseSync, id: number): Person {
  const r = db.prepare("SELECT id, name FROM people WHERE id = ?").get(id) as Row | undefined;
  if (!r) throw new NotFound("no_person");
  return { id: Number(r.id), name: r.name };
}

export function addPerson(db: DatabaseSync, rawName: unknown): Person {
  const name = cleanName(rawName);
  if (!name) throw new BadInput("person_name_required");
  if (db.prepare("SELECT 1 FROM people WHERE name = ?").get(name)) throw new Conflict("person_exists");
  const id = Number(db.prepare("INSERT INTO people (name) VALUES (?)").run(name).lastInsertRowid);
  return { id, name };
}

export function renamePerson(db: DatabaseSync, id: number, rawName: unknown): Person {
  const name = cleanName(rawName);
  if (!name) throw new BadInput("person_name_required");
  getPerson(db, id);
  if (db.prepare("SELECT 1 FROM people WHERE name = ? AND id != ?").get(name, id)) throw new Conflict("person_exists");
  db.prepare("UPDATE people SET name = ? WHERE id = ?").run(name, id);
  return { id, name };
}

/** Removes the person with their XP, quests and history. Recipes and the kitchen are untouched. */
export function deletePerson(db: DatabaseSync, id: number) {
  if (db.prepare("DELETE FROM people WHERE id = ?").run(id).changes === 0) throw new NotFound("no_person");
}

/** The person a request is made as (the x-wtf-person header), or null when unset or unknown. */
export function personFromHeader(db: DatabaseSync, raw: string | undefined): number | null {
  const id = Number(raw);
  if (!raw || !Number.isInteger(id) || id <= 0) return null;
  return db.prepare("SELECT 1 FROM people WHERE id = ?").get(id) ? id : null;
}

// ---------- What people do ----------

/** Note that this person changed what's in the kitchen today (once a day is enough). */
export function notePantry(db: DatabaseSync, personId: number, day = localDay()) {
  if (db.prepare("SELECT 1 FROM activity WHERE person_id = ? AND day = ? AND kind = 'pantry'").get(personId, day)) return;
  db.prepare("INSERT INTO activity (person_id, kind, day) VALUES (?, 'pantry', ?)").run(personId, day);
}

export function notePhoto(db: DatabaseSync, personId: number, recipeId: number, day = localDay()) {
  db.prepare("INSERT INTO activity (person_id, kind, recipe_id, day) VALUES (?, 'photo', ?, ?)").run(personId, recipeId, day);
}

/** Log a cooked recipe. The first cook of a recipe each day also earns a little XP. */
export function noteCook(db: DatabaseSync, personId: number, recipeId: number, scale: number, day = localDay()) {
  if (!db.prepare("SELECT 1 FROM recipes WHERE id = ?").get(recipeId)) throw new NotFound();
  const x = Number.isFinite(scale) && scale > 0 ? Math.min(scale, 50) : 1;
  tx(db, () => {
    const again = db.prepare("SELECT 1 FROM activity WHERE person_id = ? AND day = ? AND kind = 'cook' AND recipe_id = ?").get(personId, day, recipeId);
    db.prepare("INSERT INTO activity (person_id, kind, recipe_id, scale, day) VALUES (?, 'cook', ?, ?, ?)").run(personId, recipeId, x, day);
    if (!again) db.prepare("INSERT INTO xp_log (person_id, amount, reason, day) VALUES (?, ?, 'cook', ?)").run(personId, COOK_XP, day);
  });
}

// ---------- Progress and quests ----------

export function progressOf(db: DatabaseSync, personId: number, day = localDay()): Progress {
  const xp = Number((db.prepare("SELECT coalesce(sum(amount), 0) AS xp FROM xp_log WHERE person_id = ?").get(personId) as Row).xp);
  const days = (db
    .prepare(`SELECT day FROM activity WHERE person_id = ? AND kind = 'cook'
              UNION SELECT day FROM quests WHERE person_id = ? AND done_at IS NOT NULL`)
    .all(personId, personId) as Row[]).map((r) => r.day as string);
  return { xp, ...levelOf(xp), streak: streakOf(days, day) };
}

/** Every recipe with what it's missing now, for planning and for live steps. */
function candidates(db: DatabaseSync, personId: number): Map<number, Candidate> {
  const missing = new Map(matchRecipes(loadNeeds(db), ownedSet(db), Infinity).map((m) => [m.recipeId, m.missing]));
  const cooked = new Set((db.prepare("SELECT DISTINCT recipe_id FROM activity WHERE person_id = ? AND kind = 'cook'").all(personId) as Row[]).map((r) => Number(r.recipe_id)));
  const rows = db
    .prepare("SELECT r.id, r.servings, EXISTS (SELECT 1 FROM recipe_photos WHERE recipe_id = r.id) AS photo FROM recipes r ORDER BY r.id")
    .all() as Row[];
  return new Map(rows.map((r) => {
    const id = Number(r.id);
    return [id, { id, missing: missing.get(id) ?? [], hasPhoto: !!r.photo, cooked: cooked.has(id), servings: r.servings ?? null }];
  }));
}

/** Plan the day's quests the first time a person opens it. */
function ensurePlanned(db: DatabaseSync, personId: number, day: string, cands: Map<number, Candidate>) {
  if (db.prepare("SELECT 1 FROM quests WHERE person_id = ? AND day = ?").get(personId, day)) return;
  const ins = db.prepare("INSERT OR IGNORE INTO quests (person_id, day, kind, recipe_id, missing, xp) VALUES (?, ?, ?, ?, ?, ?)");
  tx(db, () => {
    for (const q of planQuests([...cands.values()], `${personId}:${day}`)) {
      ins.run(personId, day, q.kind, q.recipeId, JSON.stringify(q.missing), q.xp);
    }
  });
}

/**
 * A person's day: their progress and quests, with each step worked out from what really happened.
 * A quest whose last step is done is marked finished and pays its XP here, exactly once.
 */
export function today(db: DatabaseSync, personId: number, day = localDay()): TodayResponse {
  const person = getPerson(db, personId);
  const cands = candidates(db, personId);
  ensurePlanned(db, personId, day, cands);

  const ownedIds = ownedSet(db);
  const owned = new Set((db.prepare("SELECT id, name FROM ingredients").all() as Row[]).filter((r) => ownedIds.has(Number(r.id))).map((r) => normalize(r.name)));
  const listed = new Set((db.prepare("SELECT name FROM shopping_items").all() as Row[]).map((r) => normalize(r.name)));
  const acts = db.prepare("SELECT kind, recipe_id, scale FROM activity WHERE person_id = ? AND day = ?").all(personId, day) as Row[];
  const pantryToday = acts.some((a) => a.kind === "pantry");

  const rows = db
    .prepare(`SELECT q.id, q.kind, q.recipe_id, q.missing, q.xp, q.done_at, r.title, r.servings,
                EXISTS (SELECT 1 FROM recipe_photos WHERE recipe_id = r.id) AS photo
              FROM quests q LEFT JOIN recipes r ON r.id = q.recipe_id
              WHERE q.person_id = ? AND q.day = ? ORDER BY q.id`)
    .all(personId, day) as Row[];

  const finish = db.prepare("UPDATE quests SET done_at = datetime('now') WHERE id = ? AND done_at IS NULL");
  const pay = db.prepare("INSERT OR IGNORE INTO xp_log (person_id, amount, reason, quest_id, day) VALUES (?, ?, 'quest', ?, ?)");

  const quests: Quest[] = rows.map((r) => {
    const kind = r.kind as QuestKind;
    const recipeId = r.recipe_id === null ? null : Number(r.recipe_id);
    const cooks = acts.filter((a) => a.kind === "cook" && Number(a.recipe_id) === recipeId).map((a) => Number(a.scale));
    let steps = questSteps(kind, JSON.parse(r.missing), {
      missingNow: recipeId === null ? [] : cands.get(recipeId)?.missing ?? [],
      listed,
      owned,
      cookedScale: cooks.length ? Math.max(...cooks) : null,
      photoToday: acts.some((a) => a.kind === "photo" && Number(a.recipe_id) === recipeId),
      pantryToday,
    });
    let done = r.done_at !== null;
    if (!done && steps.at(-1)!.done) {
      tx(db, () => {
        finish.run(r.id);
        pay.run(personId, Number(r.xp), r.id, day);
      });
      done = true;
    }
    // A finished quest stays finished, whatever the kitchen looks like later.
    if (done) steps = steps.map((s) => ({ ...s, done: true }));
    return {
      id: Number(r.id),
      kind,
      xp: Number(r.xp),
      done,
      recipe: recipeId === null ? null : { id: recipeId, title: r.title, servings: r.servings ?? null, hasPhoto: !!r.photo },
      steps,
    };
  });

  return { person, day, progress: progressOf(db, personId, day), quests };
}
