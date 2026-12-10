/**
 * Ingredient amounts are free text ("200", "1 1/2", "½", "2-3", "חצי"→"1/2" from the parser).
 * These helpers read the common forms as numbers so a recipe can be scaled, and write the
 * result back the way a cook would: whole grams, friendly fractions for spoons and cups.
 */

const GLYPHS: Record<string, number> = { "½": 1 / 2, "¼": 1 / 4, "¾": 3 / 4, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 1 / 8 };

/** Units measured by weight or volume: rounded to whole numbers, not fractions. */
const METRIC = new Set([
  "g", "gram", "grams", "kg", "mg", "ml", "l", "litre", "liter", "litres", "liters", "dl", "cl",
  "גרם", "ג'", "ג", "גר'", "קילו", "ק\"ג", "קג", "מ\"ל", "מל", "ליטר", "ל'",
]);
const BIG_METRIC = new Set(["kg", "l", "litre", "liter", "litres", "liters", "קילו", "ק\"ג", "קג", "ליטר", "ל'"]);

function parseNumber(s: string): number | null {
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/))) return Number(m[3]) ? Number(m[1]) + Number(m[2]) / Number(m[3]) : null;
  if ((m = s.match(/^(\d+)\/(\d+)$/))) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : null;
  if ((m = s.match(/^(\d+)?\s*([½¼¾⅓⅔⅛])$/))) return Number(m[1] ?? 0) + GLYPHS[m[2]];
  if ((m = s.match(/^\d+(?:[.,]\d+)?$/))) return Number(s.replace(",", "."));
  return null;
}

/** "2-3" → {min: 2, max: 3}; "1 1/2" → {min: 1.5, max: 1.5}; anything else → null. */
export function parseQty(raw: string): { min: number; max: number } | null {
  const s = raw.trim();
  if (!s) return null;
  const parts = s.split(/\s*[-–]\s*/);
  if (parts.length > 2) return null;
  const nums = parts.map(parseNumber);
  if (nums.some((n) => n === null)) return null;
  const [min, max = min] = nums as number[];
  return { min, max };
}

const FRACTIONS: [number, string][] = [[0, ""], [1 / 8, "⅛"], [1 / 4, "¼"], [1 / 3, "⅓"], [1 / 2, "½"], [2 / 3, "⅔"], [3 / 4, "¾"], [1, ""]];

const trimDecimal = (n: number) => String(Math.round(n * 10) / 10);

export function formatQty(n: number, unit = ""): string {
  const u = unit.trim().toLowerCase();
  if (METRIC.has(u)) {
    if (BIG_METRIC.has(u) && n < 10) return trimDecimal(n);
    if (n >= 100) return String(Math.round(n / 5) * 5);
    return n >= 10 ? String(Math.round(n)) : trimDecimal(n);
  }
  if (n >= 10) return String(Math.round(n));
  let whole = Math.floor(n);
  const [value, glyph] = FRACTIONS.reduce((best, f) => (Math.abs(f[0] - (n - whole)) < Math.abs(best[0] - (n - whole)) ? f : best));
  if (value === 1) whole += 1;
  if (whole === 0 && !glyph) return "⅛"; // never scale a pinch down to nothing
  return `${whole || ""}${glyph}`;
}

/** The amount for `factor` times the recipe, or the original text when it can't be read. */
export function scaleQty(raw: string, factor: number, unit = ""): string {
  if (factor === 1) return raw;
  const q = parseQty(raw);
  if (!q) return raw;
  const lo = formatQty(q.min * factor, unit), hi = formatQty(q.max * factor, unit);
  return lo === hi ? lo : `${lo}-${hi}`;
}
