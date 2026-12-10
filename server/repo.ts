import type { DatabaseSync } from "node:sqlite";
import type { Ingredient, MatchResponse, Recipe, RecipeInput, RecipeSummary, ShoppingItem, Tag } from "../shared/types.ts";
import { searchText, tx } from "./db.ts";
import { matchRecipes, type RecipeNeeds } from "./match.ts";

/** Ingredients that count as always on hand when first created. */
const DEFAULT_STAPLES = new Set([
  "מלח", "פלפל", "פלפל שחור", "מים", "שמן", "שמן זית", "שמן קנולה", "שמן צמחי", "סוכר",
  "salt", "black pepper", "pepper", "water", "oil", "olive oil", "vegetable oil", "sugar",
]);

/** Errors carry a stable code; the frontend shows a translated message for it. */
export class AppError extends Error {
  code: string;
  constructor(code: string, message = code) {
    super(message);
    this.code = code;
  }
}
export class NotFound extends AppError {
  constructor(code = "not_found") {
    super(code);
  }
}
export class Conflict extends AppError {}
export class BadInput extends AppError {}

type Row = Record<string, any>;

export const normalize = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

function ingredientId(db: DatabaseSync, name: string): number {
  db.prepare("INSERT OR IGNORE INTO ingredients (name, is_staple) VALUES (?, ?)").run(name, DEFAULT_STAPLES.has(name) ? 1 : 0);
  return Number((db.prepare("SELECT id FROM ingredients WHERE name = ?").get(name) as Row).id);
}

function tagId(db: DatabaseSync, name: string): number {
  db.prepare("INSERT OR IGNORE INTO tags (name) VALUES (?)").run(name);
  return Number((db.prepare("SELECT id FROM tags WHERE name = ?").get(name) as Row).id);
}

function refreshFts(db: DatabaseSync, id: number) {
  db.prepare("DELETE FROM recipes_fts WHERE rowid = ?").run(id);
  const r = db.prepare("SELECT title, description, instructions FROM recipes WHERE id = ?").get(id) as Row | undefined;
  if (!r) return;
  const ings = db
    .prepare(`SELECT group_concat(i.name || ' ' || ri.note, ' ') AS s FROM recipe_ingredients ri
              JOIN ingredients i ON i.id = ri.ingredient_id WHERE ri.recipe_id = ?`)
    .get(id) as Row;
  const tags = db
    .prepare("SELECT group_concat(t.name, ' ') AS s FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id WHERE rt.recipe_id = ?")
    .get(id) as Row;
  const body = [r.description, r.instructions, ings.s ?? "", tags.s ?? ""].join(" ");
  db.prepare("INSERT INTO recipes_fts (rowid, title, body) VALUES (?, ?, ?)").run(id, searchText(r.title), searchText(body));
}

/** Drop ingredients and tags no recipe uses anymore (ingredients you have in the pantry are kept). */
function pruneOrphans(db: DatabaseSync) {
  db.exec(`DELETE FROM ingredients WHERE id NOT IN (SELECT ingredient_id FROM recipe_ingredients)
                                    AND id NOT IN (SELECT ingredient_id FROM pantry)`);
  db.exec("DELETE FROM tags WHERE id NOT IN (SELECT tag_id FROM recipe_tags)");
}

const intOrNull = (v: unknown) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export function saveRecipe(db: DatabaseSync, input: RecipeInput, id?: number): number {
  const title = (input.title ?? "").trim();
  if (!title) throw new BadInput("title_required");
  return tx(db, () => {
    const fields = [
      title,
      (input.description ?? "").trim(),
      (input.instructions ?? "").trim(),
      intOrNull(input.servings),
      intOrNull(input.prepMin),
      intOrNull(input.cookMin),
      (input.sourceUrl ?? "").trim(),
    ] as const;
    if (id === undefined) {
      id = Number(
        db.prepare(`INSERT INTO recipes (title, description, instructions, servings, prep_min, cook_min, source_url)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(...fields).lastInsertRowid,
      );
    } else {
      const res = db.prepare(`UPDATE recipes SET title = ?, description = ?, instructions = ?, servings = ?, prep_min = ?,
                              cook_min = ?, source_url = ?, updated_at = datetime('now') WHERE id = ?`).run(...fields, id);
      if (res.changes === 0) throw new NotFound();
      db.prepare("DELETE FROM recipe_ingredients WHERE recipe_id = ?").run(id);
      db.prepare("DELETE FROM recipe_tags WHERE recipe_id = ?").run(id);
    }

    const seen = new Set<string>();
    const insIng = db.prepare(`INSERT INTO recipe_ingredients (recipe_id, ingredient_id, position, quantity, unit, note, optional)
                               VALUES (?, ?, ?, ?, ?, ?, ?)`);
    let pos = 0;
    for (const ing of input.ingredients ?? []) {
      const name = normalize(ing.name ?? "");
      if (!name || seen.has(name)) continue;
      seen.add(name);
      insIng.run(id, ingredientId(db, name), pos++, (ing.quantity ?? "").trim(), (ing.unit ?? "").trim(), (ing.note ?? "").trim(), ing.optional ? 1 : 0);
    }

    const insTag = db.prepare("INSERT OR IGNORE INTO recipe_tags (recipe_id, tag_id) VALUES (?, ?)");
    for (const t of input.tags ?? []) {
      const name = normalize(t);
      if (name) insTag.run(id, tagId(db, name));
    }

    pruneOrphans(db);
    refreshFts(db, id);
    return id;
  });
}

export function deleteRecipe(db: DatabaseSync, id: number) {
  tx(db, () => {
    if (db.prepare("DELETE FROM recipes WHERE id = ?").run(id).changes === 0) throw new NotFound();
    db.prepare("DELETE FROM recipes_fts WHERE rowid = ?").run(id);
    pruneOrphans(db);
  });
}

export function getRecipe(db: DatabaseSync, id: number): Recipe {
  const r = db.prepare("SELECT * FROM recipes WHERE id = ?").get(id) as Row | undefined;
  if (!r) throw new NotFound();
  const ingredients = (db
    .prepare(`SELECT i.name, ri.quantity, ri.unit, ri.note, ri.optional FROM recipe_ingredients ri
              JOIN ingredients i ON i.id = ri.ingredient_id WHERE ri.recipe_id = ? ORDER BY ri.position`)
    .all(id) as Row[]).map((x) => ({ name: x.name, quantity: x.quantity, unit: x.unit, note: x.note, optional: !!x.optional }));
  const tags = (db
    .prepare("SELECT t.name FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id WHERE rt.recipe_id = ? ORDER BY t.name")
    .all(id) as Row[]).map((x) => x.name as string);
  const photo = db.prepare("SELECT updated_at FROM recipe_photos WHERE recipe_id = ?").get(id) as Row | undefined;
  return {
    id: Number(r.id),
    title: r.title,
    description: r.description,
    instructions: r.instructions,
    servings: r.servings,
    prepMin: r.prep_min,
    cookMin: r.cook_min,
    sourceUrl: r.source_url,
    tags,
    ingredients,
    photoVersion: photo?.updated_at ?? null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** Split a search box string into normalized words. */
export function searchWords(q: string): string[] {
  return searchText(q).split(" ").filter(Boolean).slice(0, 8);
}

const likeArg = (w: string) => `%${w.replace(/[\\%_]/g, (c) => "\\" + c)}%`;

/**
 * Ids of recipes containing every word (as a substring, so Hebrew prefixes such as ו/ה/ב/ל
 * don't hide a match). Recipes whose title holds more of the words come first.
 */
function searchIds(db: DatabaseSync, words: string[]): number[] {
  const each = words.map(() => "(title LIKE ? ESCAPE '\\' OR body LIKE ? ESCAPE '\\')").join(" AND ");
  const score = words.map(() => "(title LIKE ? ESCAPE '\\')").join(" + ");
  const args = words.flatMap((w) => [likeArg(w), likeArg(w)]);
  const rows = db
    .prepare(`SELECT rowid AS id FROM recipes_fts WHERE ${each} ORDER BY ${score} DESC, title`)
    .all(...args, ...words.map(likeArg)) as Row[];
  return rows.map((r) => Number(r.id));
}

/** Summaries for the given ids, in that order (or all recipes by title when ids is omitted). */
function summaries(db: DatabaseSync, ids?: number[]): RecipeSummary[] {
  const rows = db
    .prepare(`SELECT r.id, r.title, r.description, r.prep_min, r.cook_min,
                (SELECT group_concat(t.name, char(31)) FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id WHERE rt.recipe_id = r.id) AS tags,
                (SELECT count(*) FROM recipe_ingredients WHERE recipe_id = r.id) AS ic,
                (SELECT updated_at FROM recipe_photos WHERE recipe_id = r.id) AS pv
              FROM recipes r
              ${ids ? "WHERE r.id IN (SELECT value FROM json_each(?))" : ""}
              ORDER BY r.title COLLATE NOCASE`)
    .all(...(ids ? [JSON.stringify(ids)] : [])) as Row[];
  const list = rows.map((r) => ({
    id: Number(r.id),
    title: r.title,
    description: r.description,
    prepMin: r.prep_min,
    cookMin: r.cook_min,
    tags: r.tags ? (r.tags as string).split("\x1f").sort() : [],
    ingredientCount: Number(r.ic),
    photoVersion: r.pv ?? null,
  }));
  if (!ids) return list;
  const byId = new Map(list.map((s) => [s.id, s]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}

/** Ids of recipes that have every one of the given tags. */
function idsWithTags(db: DatabaseSync, tags: string[]): number[] {
  const names = [...new Set(tags.map(normalize).filter(Boolean))];
  return (db
    .prepare(`SELECT rt.recipe_id AS id FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
              WHERE t.name IN (SELECT value FROM json_each(?))
              GROUP BY rt.recipe_id HAVING count(*) = ?`)
    .all(JSON.stringify(names), names.length) as Row[]).map((r) => Number(r.id));
}

export function listRecipes(db: DatabaseSync, opts: { q?: string; tags?: string[] } = {}): RecipeSummary[] {
  const words = opts.q ? searchWords(opts.q) : [];
  let ids: number[] | undefined;
  if (words.length) ids = searchIds(db, words);
  if (opts.tags?.length) {
    const tagged = new Set(idsWithTags(db, opts.tags));
    ids = (ids ?? summaries(db).map((s) => s.id)).filter((id) => tagged.has(id));
  }
  return summaries(db, ids);
}

export function listIngredients(db: DatabaseSync): Ingredient[] {
  return (db
    .prepare(`SELECT i.id, i.name, i.is_staple, (SELECT count(*) FROM recipe_ingredients WHERE ingredient_id = i.id) AS rc
              FROM ingredients i ORDER BY i.name`)
    .all() as Row[]).map((r) => ({ id: Number(r.id), name: r.name, isStaple: !!r.is_staple, recipeCount: Number(r.rc) }));
}

export function updateIngredient(db: DatabaseSync, id: number, patch: { name?: string; isStaple?: boolean }) {
  tx(db, () => {
    if (!db.prepare("SELECT 1 FROM ingredients WHERE id = ?").get(id)) throw new NotFound();
    if (patch.isStaple !== undefined) db.prepare("UPDATE ingredients SET is_staple = ? WHERE id = ?").run(patch.isStaple ? 1 : 0, id);
    if (patch.name !== undefined) {
      const name = normalize(patch.name);
      if (!name) throw new BadInput("name_required");
      const clash = db.prepare("SELECT id FROM ingredients WHERE name = ? AND id != ?").get(name, id);
      if (clash) throw new Conflict("ingredient_exists");
      db.prepare("UPDATE ingredients SET name = ? WHERE id = ?").run(name, id);
      for (const r of db.prepare("SELECT recipe_id FROM recipe_ingredients WHERE ingredient_id = ?").all(id) as Row[]) {
        refreshFts(db, Number(r.recipe_id));
      }
    }
  });
}

/**
 * Fold duplicate ingredients into one. Recipes that used a source now use the target (a recipe
 * that had both keeps its target row), the pantry and "always on hand" carry over, and the
 * sources are deleted.
 */
export function mergeIngredients(db: DatabaseSync, fromIds: number[], intoId: number) {
  const from = [...new Set(fromIds.filter((id) => Number.isInteger(id) && id !== intoId))];
  if (!from.length) throw new BadInput("merge_needs_two");
  tx(db, () => {
    const exists = db.prepare("SELECT is_staple FROM ingredients WHERE id = ?");
    if (!exists.get(intoId) || from.some((id) => !exists.get(id))) throw new NotFound();
    const fromJson = JSON.stringify(from);
    const affected = (db
      .prepare("SELECT DISTINCT recipe_id FROM recipe_ingredients WHERE ingredient_id IN (SELECT value FROM json_each(?))")
      .all(fromJson) as Row[]).map((r) => Number(r.recipe_id));

    for (const id of from) {
      db.prepare(`DELETE FROM recipe_ingredients WHERE ingredient_id = ?
                  AND recipe_id IN (SELECT recipe_id FROM recipe_ingredients WHERE ingredient_id = ?)`).run(id, intoId);
      db.prepare("UPDATE recipe_ingredients SET ingredient_id = ? WHERE ingredient_id = ?").run(intoId, id);
    }
    if (db.prepare("SELECT 1 FROM pantry WHERE ingredient_id IN (SELECT value FROM json_each(?))").get(fromJson)) {
      db.prepare("INSERT OR IGNORE INTO pantry (ingredient_id) VALUES (?)").run(intoId);
    }
    if (db.prepare("SELECT 1 FROM ingredients WHERE is_staple = 1 AND id IN (SELECT value FROM json_each(?))").get(fromJson)) {
      db.prepare("UPDATE ingredients SET is_staple = 1 WHERE id = ?").run(intoId);
    }
    db.prepare("DELETE FROM ingredients WHERE id IN (SELECT value FROM json_each(?))").run(fromJson);
    for (const id of affected) refreshFts(db, id);
  });
}

export function listTags(db: DatabaseSync): Tag[] {
  return (db
    .prepare(`SELECT t.name, count(rt.recipe_id) AS rc FROM tags t LEFT JOIN recipe_tags rt ON rt.tag_id = t.id
              GROUP BY t.id ORDER BY t.name`)
    .all() as Row[]).map((r) => ({ name: r.name, recipeCount: Number(r.rc) }));
}

export function getPantry(db: DatabaseSync): number[] {
  return (db.prepare("SELECT ingredient_id AS id FROM pantry ORDER BY ingredient_id").all() as Row[]).map((r) => Number(r.id));
}

export function setPantry(db: DatabaseSync, ids: number[]) {
  tx(db, () => {
    db.exec("DELETE FROM pantry");
    const ins = db.prepare("INSERT OR IGNORE INTO pantry (ingredient_id) SELECT id FROM ingredients WHERE id = ?");
    for (const id of ids) if (Number.isInteger(id)) ins.run(id);
  });
}

export function loadNeeds(db: DatabaseSync): RecipeNeeds[] {
  const byRecipe = new Map<number, RecipeNeeds>();
  for (const { id } of db.prepare("SELECT id FROM recipes").all() as Row[]) {
    byRecipe.set(Number(id), { recipeId: Number(id), required: [] });
  }
  const rows = db
    .prepare(`SELECT ri.recipe_id, i.id, i.name FROM recipe_ingredients ri JOIN ingredients i ON i.id = ri.ingredient_id
              WHERE ri.optional = 0`)
    .all() as Row[];
  for (const r of rows) byRecipe.get(Number(r.recipe_id))?.required.push({ id: Number(r.id), name: r.name });
  return [...byRecipe.values()];
}

export function ownedSet(db: DatabaseSync): Set<number> {
  return new Set(
    (db.prepare("SELECT ingredient_id AS id FROM pantry UNION SELECT id FROM ingredients WHERE is_staple = 1").all() as Row[]).map((r) => Number(r.id)),
  );
}

export function match(db: DatabaseSync, maxMissing: number): MatchResponse {
  const raw = matchRecipes(loadNeeds(db), ownedSet(db), maxMissing);
  const byId = new Map(summaries(db, raw.map((m) => m.recipeId)).map((s) => [s.id, s]));
  const results = raw.map(({ recipeId, ...m }) => ({ recipe: byId.get(recipeId)!, ...m }));
  return {
    cookNow: results.filter((r) => r.missing.length === 0),
    almost: results.filter((r) => r.missing.length > 0),
  };
}

export function randomRecipeId(db: DatabaseSync, opts: { q?: string; tags?: string[]; cookable?: boolean } = {}): number {
  let ids = listRecipes(db, opts).map((s) => s.id);
  if (opts.cookable) {
    const ok = new Set(matchRecipes(loadNeeds(db), ownedSet(db), 0).map((m) => m.recipeId));
    ids = ids.filter((id) => ok.has(id));
  }
  if (!ids.length) throw new NotFound("no_match");
  return ids[Math.floor(Math.random() * ids.length)];
}

// ---------- Shopping list ----------

export function listShopping(db: DatabaseSync): ShoppingItem[] {
  return (db
    .prepare(`SELECT s.id, s.name, s.checked, s.recipe_id, r.title FROM shopping_items s
              LEFT JOIN recipes r ON r.id = s.recipe_id ORDER BY s.checked, s.id`)
    .all() as Row[]).map((r) => ({
    id: Number(r.id),
    name: r.name,
    checked: !!r.checked,
    recipeId: r.recipe_id === null ? null : Number(r.recipe_id),
    recipeTitle: r.title ?? null,
  }));
}

/** Add names to the list. One already there stays put (and is un-ticked if it was bought). */
export function addShopping(db: DatabaseSync, names: string[], recipeId?: number | null) {
  tx(db, () => {
    const rid = recipeId && db.prepare("SELECT 1 FROM recipes WHERE id = ?").get(recipeId) ? recipeId : null;
    const ins = db.prepare(`INSERT INTO shopping_items (name, recipe_id) VALUES (?, ?)
                            ON CONFLICT(name) DO UPDATE SET checked = 0, recipe_id = coalesce(excluded.recipe_id, recipe_id)`);
    for (const raw of names) {
      const name = String(raw ?? "").trim().replace(/\s+/g, " ");
      if (name) ins.run(name, rid);
    }
  });
}

/**
 * Tick an item bought (or not). Buying something a recipe uses puts it in the pantry, so
 * "What can I cook?" knows about it at once. Un-ticking leaves the pantry alone.
 */
export function setShoppingChecked(db: DatabaseSync, id: number, checked: boolean) {
  tx(db, () => {
    const item = db.prepare("SELECT name FROM shopping_items WHERE id = ?").get(id) as Row | undefined;
    if (!item) throw new NotFound();
    db.prepare("UPDATE shopping_items SET checked = ? WHERE id = ?").run(checked ? 1 : 0, id);
    if (checked) {
      db.prepare("INSERT OR IGNORE INTO pantry (ingredient_id) SELECT id FROM ingredients WHERE name = ?").run(normalize(item.name));
    }
  });
}

export function deleteShopping(db: DatabaseSync, id: number) {
  if (db.prepare("DELETE FROM shopping_items WHERE id = ?").run(id).changes === 0) throw new NotFound();
}

export function clearBought(db: DatabaseSync) {
  db.exec("DELETE FROM shopping_items WHERE checked = 1");
}

// ---------- Photos ----------

/** Trust the bytes, not the header: a JPEG starts FF D8 FF, a WebP is RIFF....WEBP. */
function sniffImage(data: Uint8Array): string | null {
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  const ascii = (from: number, to: number) => String.fromCharCode(...data.subarray(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

export function getPhoto(db: DatabaseSync, recipeId: number): { mime: string; data: Uint8Array } {
  const row = db.prepare("SELECT mime, data FROM recipe_photos WHERE recipe_id = ?").get(recipeId) as Row | undefined;
  if (!row) throw new NotFound();
  return { mime: row.mime, data: row.data };
}

export function setPhoto(db: DatabaseSync, recipeId: number, data: Uint8Array) {
  const mime = sniffImage(data);
  if (!mime) throw new BadInput("bad_photo");
  if (!db.prepare("SELECT 1 FROM recipes WHERE id = ?").get(recipeId)) throw new NotFound();
  db.prepare(`INSERT INTO recipe_photos (recipe_id, mime, data) VALUES (?, ?, ?)
              ON CONFLICT(recipe_id) DO UPDATE SET mime = excluded.mime, data = excluded.data,
                updated_at = strftime('%Y%m%d%H%M%f', 'now')`).run(recipeId, mime, data);
}

export function deletePhoto(db: DatabaseSync, recipeId: number) {
  db.prepare("DELETE FROM recipe_photos WHERE recipe_id = ?").run(recipeId);
}
