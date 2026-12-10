import { test } from "node:test";
import assert from "node:assert/strict";
import { openDb } from "../server/db.ts";
import * as repo from "../server/repo.ts";
import * as people from "../server/people.ts";
import { addDays, levelOf, planQuests, streakOf, type Candidate } from "../server/quests.ts";
import { SAMPLE_RECIPES } from "../server/seed-data.ts";

const DAY = "2026-12-10";

function seeded() {
  const db = openDb(":memory:");
  for (const r of SAMPLE_RECIPES) repo.saveRecipe(db, r);
  return db;
}
const idOf = (db: ReturnType<typeof seeded>, name: string) => repo.listIngredients(db).find((i) => i.name === name)!.id;
const recipeId = (db: ReturnType<typeof seeded>, title: string) => repo.listRecipes(db).find((r) => r.title === title)!.id;

test("levels need 100, 150, 200… XP", () => {
  assert.deepEqual(levelOf(0), { level: 1, levelXp: 0, levelNeed: 100 });
  assert.deepEqual(levelOf(99), { level: 1, levelXp: 99, levelNeed: 100 });
  assert.deepEqual(levelOf(100), { level: 2, levelXp: 0, levelNeed: 150 });
  assert.deepEqual(levelOf(260), { level: 3, levelXp: 10, levelNeed: 200 });
});

test("a streak runs back from today, or from yesterday before today's first cook", () => {
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(streakOf(["2026-12-10", "2026-12-09", "2026-12-08", "2026-12-06"], DAY), 3);
  assert.equal(streakOf(["2026-12-09", "2026-12-08"], DAY), 2);
  assert.equal(streakOf(["2026-12-07"], DAY), 0);
});

test("planning is stable for a day, uses each recipe once and skips quests nothing fits", () => {
  const cands: Candidate[] = [
    { id: 1, missing: [], hasPhoto: true, cooked: true, servings: 2 },
    { id: 2, missing: [], hasPhoto: false, cooked: false, servings: null },
    { id: 3, missing: ["חלב קוקוס"], hasPhoto: true, cooked: true, servings: 4 },
  ];
  const plan = planQuests(cands, "1:" + DAY);
  assert.deepEqual(plan, planQuests(cands, "1:" + DAY));
  const ids = plan.flatMap((q) => (q.recipeId === null ? [] : [q.recipeId]));
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(plan.some((q) => q.kind === "kitchen"));
  assert.deepEqual(plan.find((q) => q.kind === "almost")?.missing, ["חלב קוקוס"]);
  // An empty recipe box still has something to do.
  assert.deepEqual(planQuests([], "x").map((q) => q.kind), ["kitchen"]);
});

test("people: add, rename, refuse duplicates, delete", () => {
  const db = seeded();
  const noa = people.addPerson(db, "  נועה ");
  assert.equal(noa.name, "נועה");
  assert.throws(() => people.addPerson(db, "נועה"), { code: "person_exists" });
  assert.throws(() => people.addPerson(db, " "), { code: "person_name_required" });
  const dan = people.addPerson(db, "Dan");
  assert.throws(() => people.renamePerson(db, dan.id, "נועה"), { code: "person_exists" });
  people.renamePerson(db, dan.id, "Danny");
  assert.deepEqual(people.listPeople(db).map((p) => p.name), ["נועה", "Danny"]);
  assert.equal(people.personFromHeader(db, String(dan.id)), dan.id);
  people.deletePerson(db, dan.id);
  assert.equal(people.personFromHeader(db, String(dan.id)), null);
  assert.equal(people.personFromHeader(db, "nope"), null);
});

test("quests finish from real actions and pay their XP once", () => {
  const db = seeded();
  const { id } = people.addPerson(db, "נועה");
  repo.setPantry(db, [idOf(db, "ביצים"), idOf(db, "חמאה")]);

  const first = people.today(db, id, DAY);
  assert.ok(first.quests.length >= 3);
  assert.equal(first.progress.xp, 0);

  // Updating the kitchen finishes the kitchen quest.
  people.notePantry(db, id, DAY);
  const kitchen = people.today(db, id, DAY).quests.find((q) => q.kind === "kitchen")!;
  assert.equal(kitchen.done, true);
  assert.equal(people.today(db, id, DAY).progress.xp, kitchen.xp);

  // Cooking the cook quest's recipe finishes it, plus a little XP for cooking at all.
  const cook = first.quests.find((q) => q.kind === "cook")!;
  assert.equal(cook.recipe!.title, "חביתה");
  people.noteCook(db, id, cook.recipe!.id, 1, DAY);
  people.noteCook(db, id, cook.recipe!.id, 1, DAY); // cooking it twice pays the cook XP once
  const after = people.today(db, id, DAY);
  assert.equal(after.quests.find((q) => q.kind === "cook")!.done, true);
  assert.equal(after.progress.xp, kitchen.xp + cook.xp + 10);
  assert.equal(after.progress.streak, 1);
  assert.equal(people.today(db, id, DAY).progress.xp, after.progress.xp);

  // Another person's day is their own.
  const dan = people.addPerson(db, "Dan");
  assert.equal(people.today(db, dan.id, DAY).progress.xp, 0);
});

test("the almost quest ticks as things go on the list and get bought", () => {
  const db = seeded();
  const { id } = people.addPerson(db, "נועה");
  // Everything for the curry but the coconut milk, so at least one recipe is one item short.
  const curry = repo.getRecipe(db, recipeId(db, "קארי חומוס"));
  repo.setPantry(db, curry.ingredients.filter((i) => !i.optional && i.name !== "חלב קוקוס").map((i) => idOf(db, i.name)));
  const quest = people.today(db, id, DAY).quests.find((q) => q.kind === "almost")!;
  const names = quest.steps[0].names;
  assert.ok(names.length >= 1 && names.length <= 2);
  const steps = () => people.today(db, id, DAY).quests.find((q) => q.id === quest.id)!.steps.map((s) => s.done);
  assert.deepEqual(steps(), [false, false, false]);

  repo.addShopping(db, names);
  assert.deepEqual(steps(), [true, false, false]);

  for (const item of repo.listShopping(db)) repo.setShoppingChecked(db, item.id, true);
  assert.deepEqual(steps(), [true, true, false]);

  people.noteCook(db, id, quest.recipe!.id, 1, DAY);
  assert.equal(people.today(db, id, DAY).quests.find((q) => q.id === quest.id)!.done, true);
});

test("the host quest needs double servings", () => {
  const db = seeded();
  const { id } = people.addPerson(db, "נועה");
  repo.setPantry(db, repo.listIngredients(db).map((i) => i.id));
  const host = people.today(db, id, DAY).quests.find((q) => q.kind === "host")!;
  people.noteCook(db, id, host.recipe!.id, 1, DAY);
  assert.equal(people.today(db, id, DAY).quests.find((q) => q.id === host.id)!.done, false);
  people.noteCook(db, id, host.recipe!.id, 2, DAY);
  assert.equal(people.today(db, id, DAY).quests.find((q) => q.id === host.id)!.done, true);
});
