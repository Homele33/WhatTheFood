import { test } from "node:test";
import assert from "node:assert/strict";
import { matchRecipes, type RecipeNeeds } from "../server/match.ts";

const ing = (id: number, name: string) => ({ id, name });
const needs: RecipeNeeds[] = [
  { recipeId: 1, required: [ing(1, "eggs"), ing(2, "butter")] },
  { recipeId: 2, required: [ing(1, "eggs"), ing(3, "flour"), ing(4, "milk")] },
  { recipeId: 3, required: [ing(5, "chicken"), ing(6, "rice"), ing(7, "soy sauce")] },
  { recipeId: 4, required: [] },
  { recipeId: 5, required: [ing(1, "eggs"), ing(3, "flour"), ing(4, "milk"), ing(2, "butter"), ing(8, "sugar")] },
];

test("recipes with everything on hand come first, with nothing missing", () => {
  const res = matchRecipes(needs, new Set([1, 2]), 0);
  assert.deepEqual(res.map((r) => r.recipeId), [1, 4]);
  assert.deepEqual(res[0].missing, []);
  assert.equal(res[0].coverage, 1);
});

test("a recipe with only optional ingredients is always cookable", () => {
  const res = matchRecipes(needs, new Set(), 0);
  assert.deepEqual(res.map((r) => r.recipeId), [4]);
});

test("almost-cookable recipes list what is missing, sorted alphabetically", () => {
  const res = matchRecipes(needs, new Set([1]), 2);
  const r2 = res.find((r) => r.recipeId === 2)!;
  assert.deepEqual(r2.missing, ["flour", "milk"]);
  assert.equal(r2.have, 1);
  assert.equal(r2.required, 3);
});

test("maxMissing excludes recipes that are too far off", () => {
  const ids = matchRecipes(needs, new Set([1]), 1).map((r) => r.recipeId);
  assert.ok(ids.includes(1));
  assert.ok(!ids.includes(2));
  assert.ok(!ids.includes(3));
});

test("sorted by fewest missing, then by coverage", () => {
  // owned: eggs, flour, butter, sugar -> r1: 0 missing; r5: 1 of 5 missing (80%); r2: 1 of 3 missing (67%)
  const res = matchRecipes(needs, new Set([1, 2, 3, 8]), 2);
  assert.deepEqual(res.map((r) => r.recipeId), [1, 4, 5, 2]);
});
