/** Pure "what can I cook" logic — no database access, so it is easy to test. */

export interface RecipeNeeds {
  recipeId: number;
  /** Required (non-optional) ingredients of the recipe. */
  required: { id: number; name: string }[];
}

export interface RawMatch {
  recipeId: number;
  required: number;
  have: number;
  missing: string[];
  coverage: number;
}

/**
 * Score every recipe against the ingredients on hand.
 * Returns recipes missing at most `maxMissing` required ingredients,
 * sorted by fewest missing, then highest coverage.
 */
export function matchRecipes(needs: RecipeNeeds[], owned: ReadonlySet<number>, maxMissing: number): RawMatch[] {
  const out: RawMatch[] = [];
  for (const { recipeId, required } of needs) {
    const missing = required.filter((i) => !owned.has(i.id)).map((i) => i.name);
    if (missing.length > maxMissing) continue;
    const have = required.length - missing.length;
    out.push({
      recipeId,
      required: required.length,
      have,
      missing: missing.sort((a, b) => a.localeCompare(b)),
      coverage: required.length === 0 ? 1 : have / required.length,
    });
  }
  return out.sort((a, b) => a.missing.length - b.missing.length || b.coverage - a.coverage || a.recipeId - b.recipeId);
}
