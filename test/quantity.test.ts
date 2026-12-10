import { test } from "node:test";
import assert from "node:assert/strict";
import { formatQty, parseQty, scaleQty } from "../web/src/quantity.ts";
import { parseIngredientLine } from "../web/src/parseIngredients.ts";

test("reads the amounts people write", () => {
  assert.deepEqual(parseQty("200"), { min: 200, max: 200 });
  assert.deepEqual(parseQty("1.5"), { min: 1.5, max: 1.5 });
  assert.deepEqual(parseQty("1,5"), { min: 1.5, max: 1.5 });
  assert.deepEqual(parseQty("1/2"), { min: 0.5, max: 0.5 });
  assert.deepEqual(parseQty("1 1/2"), { min: 1.5, max: 1.5 });
  assert.deepEqual(parseQty("½"), { min: 0.5, max: 0.5 });
  assert.deepEqual(parseQty("1½"), { min: 1.5, max: 1.5 });
  assert.deepEqual(parseQty("2-3"), { min: 2, max: 3 });
  assert.deepEqual(parseQty("2 – 3"), { min: 2, max: 3 });
  assert.equal(parseQty(""), null);
  assert.equal(parseQty("קצת"), null);
  assert.equal(parseQty("1/0"), null);
});

test("writes fractions for spoons and counts, whole numbers for grams", () => {
  assert.equal(formatQty(2.25), "2¼");
  assert.equal(formatQty(0.5), "½");
  assert.equal(formatQty(0.66), "⅔");
  assert.equal(formatQty(1.96), "2");
  assert.equal(formatQty(0.02), "⅛");
  assert.equal(formatQty(13.4), "13");
  assert.equal(formatQty(300, "גרם"), "300");
  assert.equal(formatQty(266.7, "g"), "265");
  assert.equal(formatQty(66.7, "מ\"ל"), "67");
  assert.equal(formatQty(1.5, "ק\"ג"), "1.5");
  assert.equal(formatQty(7.5, "g"), "7.5");
});

test("scales, keeping text it can't read", () => {
  assert.equal(scaleQty("1 1/2", 1.5, "כוס"), "2¼");
  assert.equal(scaleQty("200", 1.5, "גרם"), "300");
  assert.equal(scaleQty("2-3", 2, "שיני"), "4-6");
  assert.equal(scaleQty("קצת", 2), "קצת");
  assert.equal(scaleQty("", 2), "");
  // Unchanged at ×1, even when it would be written differently.
  assert.equal(scaleQty("1,5", 1), "1,5");
});

test("Hebrew word amounts from the paste parser scale too", () => {
  const ing = parseIngredientLine("חצי כוס חלב")!;
  assert.equal(scaleQty(ing.quantity, 3, ing.unit), "1½");
});
