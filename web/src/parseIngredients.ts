import type { RecipeIngredient } from "../../shared/types.ts";

/** Units recognized as the word after the amount (Hebrew and English). */
const UNITS = new Set([
  // Hebrew
  "גרם", "ג'", "ג", "גר'", "קילו", "ק\"ג", "קג", "מ\"ל", "מל", "ליטר", "ל'",
  "כף", "כפות", "כפית", "כפיות", "כוס", "כוסות", "קורט", "קמצוץ", "שן", "שיני", "שיניים",
  "פחית", "פחיות", "קופסה", "קופסת", "קופסאות", "חבילה", "חבילת", "חבילות", "צרור", "צרורות",
  "פרוסה", "פרוסות", "יחידה", "יחידות", "חופן", "חופנים", "ענף", "ענפי", "ענפים", "גבעול", "גבעולי", "צנצנת", "שקית", "מקל", "מקלות",
  // English
  "g", "gram", "grams", "kg", "mg", "ml", "l", "litre", "liter", "litres", "liters", "dl", "cl",
  "tsp", "teaspoon", "teaspoons", "tbsp", "tablespoon", "tablespoons", "cup", "cups", "oz", "lb", "lbs",
  "pinch", "pinches", "clove", "cloves", "can", "cans", "tin", "tins", "bunch", "bunches", "handful",
  "slice", "slices", "piece", "pieces", "pack", "packs", "jar", "jars", "sprig", "sprigs", "stick", "sticks", "thumb",
]);

/** Amount words written out ("חצי כוס חלב", "half a cup"). */
const WORD_AMOUNTS: Record<string, string> = {
  "חצי": "1/2", "רבע": "1/4", "שליש": "1/3", "אחד": "1", "אחת": "1", "שתי": "2", "שני": "2", "שניים": "2", "שתיים": "2",
  "שלוש": "3", "שלושה": "3", "ארבע": "4", "ארבעה": "4", "חמש": "5", "חמישה": "5",
  "half": "1/2", "quarter": "1/4", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5",
};

const QTY = /^(\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?(?:\s+\d+\/\d+)?|\d+\/\d+|[½¼¾⅓⅔])(?:\s*(?=[^\d\s])|\s+|$)/;

const OPTIONAL = /\((?:optional|אופציונלי|אופציונאלי|לא חובה|רשות)\)|,?\s*(?:optional|אופציונלי|אופציונאלי|לא חובה)$/i;

/**
 * Parse one pasted line such as "200 גרם קמח", "3 שיני שום, כתושות", "חצי כוס חלב",
 * "פטרוזיליה (אופציונלי)", "200 g spaghetti" or "salt".
 */
export function parseIngredientLine(line: string): RecipeIngredient | null {
  let s = line.trim().replace(/^[-*•]\s*/, "").replace(/[‎‏]/g, "");
  if (!s) return null;
  let optional = false;
  s = s.replace(OPTIONAL, () => {
    optional = true;
    return "";
  }).trim();

  let quantity = "";
  const q = s.match(QTY);
  if (q) {
    quantity = q[1].trim();
    s = s.slice(q[0].length).trim();
  } else {
    const first = s.split(/\s+/)[0]?.toLowerCase();
    if (first && WORD_AMOUNTS[first] && s.split(/\s+/).length > 1) {
      quantity = WORD_AMOUNTS[first];
      s = s.slice(s.indexOf(" ") + 1).trim().replace(/^(?:a|an)\s+/i, "");
    }
  }

  let unit = "";
  const words = s.split(/\s+/);
  const firstWord = words[0]?.toLowerCase().replace(/\.$/, "");
  if (firstWord && UNITS.has(firstWord) && words.length > 1) {
    unit = words[0].replace(/\.$/, "");
    s = words.slice(1).join(" ");
  }
  s = s.replace(/^(?:of\s+|של\s+)/i, "");

  let note = "";
  const comma = s.indexOf(",");
  if (comma > 0) {
    note = s.slice(comma + 1).trim();
    s = s.slice(0, comma).trim();
  }
  const paren = s.match(/^(.*?)\s*\((.*)\)$/);
  if (paren) {
    s = paren[1];
    note = [paren[2], note].filter(Boolean).join(", ");
  }

  return s ? { name: s.toLowerCase(), quantity, unit, note, optional } : null;
}
