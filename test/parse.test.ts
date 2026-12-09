import { test } from "node:test";
import assert from "node:assert/strict";
import { parseIngredientLine as p } from "../web/src/parseIngredients.ts";

test("parses amount, unit, name and note", () => {
  assert.deepEqual(p("200 g spaghetti"), { name: "spaghetti", quantity: "200", unit: "g", note: "", optional: false });
  assert.deepEqual(p("2 cloves Garlic, minced"), { name: "garlic", quantity: "2", unit: "cloves", note: "minced", optional: false });
  assert.deepEqual(p("200g flour"), { name: "flour", quantity: "200", unit: "g", note: "", optional: false });
  assert.deepEqual(p("1 1/2 cups of milk"), { name: "milk", quantity: "1 1/2", unit: "cups", note: "", optional: false });
});

test("handles bare names, bullets, optional and parentheses", () => {
  assert.deepEqual(p("- salt"), { name: "salt", quantity: "", unit: "", note: "", optional: false });
  assert.deepEqual(p("parmesan (optional)"), { name: "parmesan", quantity: "", unit: "", note: "", optional: true });
  assert.deepEqual(p("3 eggs (large)"), { name: "eggs", quantity: "3", unit: "", note: "large", optional: false });
  assert.equal(p("   "), null);
});

test("parses Hebrew lines", () => {
  assert.deepEqual(p("200 גרם קמח"), { name: "קמח", quantity: "200", unit: "גרם", note: "", optional: false });
  assert.deepEqual(p("3 שיני שום, כתושות"), { name: "שום", quantity: "3", unit: "שיני", note: "כתושות", optional: false });
  assert.deepEqual(p("חצי כוס חלב"), { name: "חלב", quantity: "1/2", unit: "כוס", note: "", optional: false });
  assert.deepEqual(p("2 כפות שמן זית"), { name: "שמן זית", quantity: "2", unit: "כפות", note: "", optional: false });
  assert.deepEqual(p("פטרוזיליה (אופציונלי)"), { name: "פטרוזיליה", quantity: "", unit: "", note: "", optional: true });
  assert.deepEqual(p("4 ביצים"), { name: "ביצים", quantity: "4", unit: "", note: "", optional: false });
  assert.deepEqual(p("1 ק\"ג עגבניות"), { name: "עגבניות", quantity: "1", unit: "ק\"ג", note: "", optional: false });
  assert.deepEqual(p("מלח"), { name: "מלח", quantity: "", unit: "", note: "", optional: false });
});
