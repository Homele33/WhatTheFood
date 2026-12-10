import { test } from "node:test";
import assert from "node:assert/strict";
import { openDb } from "../server/db.ts";
import * as repo from "../server/repo.ts";
import { SAMPLE_RECIPES } from "../server/seed-data.ts";

function seeded() {
  const db = openDb(":memory:");
  for (const r of SAMPLE_RECIPES) repo.saveRecipe(db, r);
  return db;
}
const idOf = (db: ReturnType<typeof seeded>, name: string) => repo.listIngredients(db).find((i) => i.name === name)!.id;

test("search matches title words, ingredients and word prefixes", () => {
  const db = seeded();
  assert.deepEqual(repo.listRecipes(db, { q: "מרק" }).map((r) => r.title), ["מרק עגבניות"]);
  assert.ok(repo.listRecipes(db, { q: "חומ" }).some((r) => r.title === "קארי חומוס"));
  assert.ok(repo.listRecipes(db, { q: "פטה" }).length >= 1);
  // Title matches rank above matches elsewhere in the recipe.
  assert.equal(repo.listRecipes(db, { q: "עגבניות" })[0].title, "מרק עגבניות");
});

test("tag filter requires every selected tag", () => {
  const db = seeded();
  const titles = repo.listRecipes(db, { tags: ["ארוחת בוקר", "מהיר"] }).map((r) => r.title);
  assert.deepEqual(titles, ["חביתה"]);
});

test("staples count as owned; matching uses the pantry", () => {
  const db = seeded();
  repo.setPantry(db, [idOf(db, "ביצים"), idOf(db, "חמאה")]);
  const res = repo.match(db, 2);
  assert.deepEqual(res.cookNow.map((r) => r.recipe.title), ["חביתה"]);
  assert.ok(res.almost.every((r) => r.missing.length >= 1 && r.missing.length <= 2));
});

test("editing a recipe replaces its ingredients and prunes unused ones", () => {
  const db = seeded();
  const id = repo.listRecipes(db, { q: "חביתה" })[0].id;
  const r = repo.getRecipe(db, id);
  repo.saveRecipe(db, { ...r, ingredients: r.ingredients.filter((i) => i.name !== "עירית") }, id);
  assert.ok(!repo.listIngredients(db).some((i) => i.name === "עירית"));
  assert.equal(repo.getRecipe(db, id).ingredients.length, r.ingredients.length - 1);
});

test("English search still works", () => {
  const db = openDb(":memory:");
  repo.saveRecipe(db, {
    title: "Tomato soup", description: "", instructions: "Roast the tomatoes", servings: null, prepMin: null, cookMin: null,
    sourceUrl: "", tags: ["Soup"], ingredients: [{ name: "Tomatoes", quantity: "1", unit: "kg", note: "", optional: false }],
  });
  assert.equal(repo.listRecipes(db, { q: "TOMATO" }).length, 1);
  assert.equal(repo.listRecipes(db, { q: "roast soup" }).length, 1);
});

test("search finds Hebrew words even with attached prefixes, ignoring vowel points", () => {
  const db = openDb(":memory:");
  repo.saveRecipe(db, {
    title: "חביתה", description: "", instructions: "מערבבים והביצים מוכנות", servings: null, prepMin: null, cookMin: null,
    sourceUrl: "", tags: ["בוקר"], ingredients: [{ name: "ביצים", quantity: "3", unit: "", note: "", optional: false }],
  });
  assert.equal(repo.listRecipes(db, { q: "ביצים" }).length, 1);
  assert.equal(repo.listRecipes(db, { q: "חֲבִיתָה" }).length, 1);
  assert.equal(repo.listRecipes(db, { q: "בוקר ביצ" }).length, 1);
  assert.equal(repo.listRecipes(db, { q: "50%" }).length, 0);
});

test("delete removes the recipe from search", () => {
  const db = seeded();
  const id = repo.listRecipes(db, { q: "שקשוקה" })[0].id;
  repo.deleteRecipe(db, id);
  assert.equal(repo.listRecipes(db, { q: "שקשוקה" }).length, 0);
  assert.throws(() => repo.getRecipe(db, id), repo.NotFound);
});

test("merging ingredients moves recipes, pantry and staples to the kept name", () => {
  const db = seeded();
  // A duplicate the way a user makes one: "בצל יבש" in a new recipe, next to the shakshuka's "בצל".
  const extra = repo.saveRecipe(db, {
    title: "פסטה בצל", description: "", instructions: "", servings: null, prepMin: null, cookMin: null, sourceUrl: "", tags: [],
    ingredients: [
      { name: "בצל יבש", quantity: "2", unit: "", note: "", optional: false },
      { name: "בצל", quantity: "1", unit: "", note: "לקישוט", optional: false },
    ],
  });
  const dup = idOf(db, "בצל יבש"), keep = idOf(db, "בצל");
  repo.setPantry(db, [dup]);
  repo.updateIngredient(db, dup, { isStaple: true });

  repo.mergeIngredients(db, [dup], keep);

  assert.ok(!repo.listIngredients(db).some((i) => i.name === "בצל יבש"));
  const kept = repo.listIngredients(db).find((i) => i.id === keep)!;
  assert.equal(kept.isStaple, true);
  assert.deepEqual(repo.getPantry(db), [keep]);
  // The recipe that had both keeps one row: the target's own.
  const r = repo.getRecipe(db, extra);
  assert.deepEqual(r.ingredients.map((i) => [i.name, i.quantity]), [["בצל", "1"]]);
  assert.ok(repo.listRecipes(db, { q: "בצל" }).some((x) => x.id === extra));
});

test("merging moves a recipe that only had the duplicate", () => {
  const db = seeded();
  const id = repo.saveRecipe(db, {
    title: "test", description: "", instructions: "", servings: null, prepMin: null, cookMin: null, sourceUrl: "", tags: [],
    ingredients: [{ name: "ביצה", quantity: "1", unit: "", note: "", optional: false }],
  });
  repo.mergeIngredients(db, [idOf(db, "ביצה")], idOf(db, "ביצים"));
  assert.deepEqual(repo.getRecipe(db, id).ingredients.map((i) => i.name), ["ביצים"]);
  assert.throws(() => repo.mergeIngredients(db, [idOf(db, "ביצים")], idOf(db, "ביצים")), repo.BadInput);
});

test("shopping list: add, buy into the pantry, clear", () => {
  const db = seeded();
  const shakshuka = repo.listRecipes(db, { q: "שקשוקה" })[0].id;
  repo.addShopping(db, ["פלפל אדום", " נייר   טואלט ", "פלפל אדום"], shakshuka);
  let list = repo.listShopping(db);
  assert.deepEqual(list.map((i) => i.name), ["פלפל אדום", "נייר טואלט"]);
  assert.equal(list[0].recipeTitle, "שקשוקה");

  repo.setShoppingChecked(db, list[0].id, true);
  repo.setShoppingChecked(db, list[1].id, true); // not an ingredient: nothing to add
  assert.deepEqual(repo.getPantry(db), [idOf(db, "פלפל אדום")]);
  list = repo.listShopping(db);
  assert.ok(list.every((i) => i.checked));

  // Adding a bought item again puts it back on the list.
  repo.addShopping(db, ["נייר טואלט"]);
  assert.equal(repo.listShopping(db).find((i) => i.name === "נייר טואלט")!.checked, false);

  repo.clearBought(db);
  assert.deepEqual(repo.listShopping(db).map((i) => i.name), ["נייר טואלט"]);

  // Deleting the recipe keeps the item, without the link.
  repo.addShopping(db, ["פטה"], shakshuka);
  repo.deleteRecipe(db, shakshuka);
  assert.equal(repo.listShopping(db).find((i) => i.name === "פטה")!.recipeId, null);
});

test("photos: stored apart, versioned, checked, and deleted with the recipe", () => {
  const db = seeded();
  const id = repo.listRecipes(db, { q: "שקשוקה" })[0].id;
  assert.equal(repo.getRecipe(db, id).photoVersion, null);

  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
  repo.setPhoto(db, id, jpeg);
  const v1 = repo.getRecipe(db, id).photoVersion;
  assert.ok(v1);
  assert.equal(repo.listRecipes(db, { q: "שקשוקה" })[0].photoVersion, v1);
  assert.deepEqual(repo.getPhoto(db, id), { mime: "image/jpeg", data: jpeg });

  assert.throws(() => repo.setPhoto(db, id, new TextEncoder().encode("<svg onload=alert(1)>")), repo.BadInput);
  assert.throws(() => repo.setPhoto(db, 9999, jpeg), repo.NotFound);

  repo.deleteRecipe(db, id);
  assert.throws(() => repo.getPhoto(db, id), repo.NotFound);
  assert.equal((db.prepare("SELECT count(*) AS n FROM recipe_photos").get() as { n: number }).n, 0);
});
