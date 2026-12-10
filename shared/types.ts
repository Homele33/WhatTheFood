export interface RecipeIngredient {
  name: string;
  quantity: string;
  unit: string;
  note: string;
  optional: boolean;
}

export interface RecipeSummary {
  id: number;
  title: string;
  description: string;
  prepMin: number | null;
  cookMin: number | null;
  tags: string[];
  ingredientCount: number;
  /** Changes whenever the photo does (for cache-busting its URL); null when there's no photo. */
  photoVersion: string | null;
}

export interface Recipe {
  id: number;
  title: string;
  description: string;
  instructions: string;
  servings: number | null;
  prepMin: number | null;
  cookMin: number | null;
  sourceUrl: string;
  tags: string[];
  ingredients: RecipeIngredient[];
  photoVersion: string | null;
  createdAt: string;
  updatedAt: string;
}

/** What the editor sends on create/update (the photo has its own endpoint). */
export type RecipeInput = Omit<Recipe, "id" | "createdAt" | "updatedAt" | "photoVersion">;

export interface Ingredient {
  id: number;
  name: string;
  isStaple: boolean;
  recipeCount: number;
}

export interface Tag {
  name: string;
  recipeCount: number;
}

export interface MatchResult {
  recipe: RecipeSummary;
  required: number;
  have: number;
  missing: string[];
  /** 0..1 share of required ingredients on hand */
  coverage: number;
}

export interface MatchResponse {
  cookNow: MatchResult[];
  almost: MatchResult[];
}

export interface ShoppingItem {
  id: number;
  name: string;
  checked: boolean;
  /** The recipe it was added for, if any (null once that recipe is deleted). */
  recipeId: number | null;
  recipeTitle: string | null;
}

// ---------- People and quests ----------

export interface Person {
  id: number;
  name: string;
}

export interface PersonSummary extends Person {
  level: number;
  xp: number;
}

export interface Progress {
  xp: number;
  level: number;
  /** XP earned inside the current level, and what the level needs in all. */
  levelXp: number;
  levelNeed: number;
  /** Days in a row (ending today or yesterday) with something cooked or a quest done. */
  streak: number;
}

export type QuestKind = "cook" | "kitchen" | "almost" | "explore" | "photo" | "host";

export type StepKey = "updateKitchen" | "haveAll" | "gather" | "listIt" | "buyIt" | "cookIt" | "cookDouble" | "addPhoto";

export interface QuestStep {
  key: StepKey;
  done: boolean;
  /** Ingredient names the step is about (what to gather, list or buy). */
  names: string[];
}

export interface Quest {
  id: number;
  kind: QuestKind;
  xp: number;
  done: boolean;
  recipe: { id: number; title: string; servings: number | null; hasPhoto: boolean } | null;
  steps: QuestStep[];
}

export interface TodayResponse {
  person: Person;
  day: string;
  progress: Progress;
  quests: Quest[];
}
