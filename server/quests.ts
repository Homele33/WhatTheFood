/** Pure quest, level and streak logic — no database access, so it is easy to test. */
import type { QuestKind, QuestStep } from "../shared/types.ts";

/** The order quests appear in on the Today page. */
export const QUEST_ORDER: QuestKind[] = ["cook", "kitchen", "almost", "explore", "photo", "host"];

/** XP a cook earns outside any quest (once per recipe per day). */
export const COOK_XP = 10;

/** XP needed to go from `level` to the next one: 100, 150, 200, … */
export const levelNeed = (level: number) => 100 + 50 * (level - 1);

export function levelOf(xp: number): { level: number; levelXp: number; levelNeed: number } {
  let level = 1;
  let rest = Math.max(0, Math.floor(xp));
  while (rest >= levelNeed(level)) {
    rest -= levelNeed(level);
    level++;
  }
  return { level, levelXp: rest, levelNeed: levelNeed(level) };
}

/** The local calendar date, YYYY-MM-DD. */
export function localDay(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** Days in a row with activity, ending today, or yesterday when today has none yet. */
export function streakOf(days: Iterable<string>, today: string): number {
  const set = new Set(days);
  let day = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** A recipe as the planner sees it. */
export interface Candidate {
  id: number;
  /** Required ingredients not in the kitchen right now. */
  missing: string[];
  hasPhoto: boolean;
  /** This person has cooked it before. */
  cooked: boolean;
  servings: number | null;
}

export interface PlannedQuest {
  kind: QuestKind;
  recipeId: number | null;
  /** What the recipe was missing when the quest was planned. */
  missing: string[];
  xp: number;
}

/** A small seeded PRNG, so one person's day is planned the same way every time. */
function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353), (h = (h << 13) | (h >>> 19));
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Plan one day's quests from the recipe box. Each recipe is used by at most one quest, and a
 * quest is left out when nothing fits it (an empty box still gets the kitchen quest).
 */
export function planQuests(candidates: Candidate[], seed: string): PlannedQuest[] {
  const rand = seeded(seed);
  const used = new Set<number>();
  const pick = (...pools: Candidate[][]) => {
    for (const pool of pools) {
      const free = pool.filter((c) => !used.has(c.id));
      if (!free.length) continue;
      const c = free[Math.floor(rand() * free.length)];
      used.add(c.id);
      return c;
    }
    return null;
  };
  const cookable = candidates.filter((c) => c.missing.length === 0);
  const out: PlannedQuest[] = [{ kind: "kitchen", recipeId: null, missing: [], xp: 20 }];

  const cook = pick(cookable);
  if (cook) out.push({ kind: "cook", recipeId: cook.id, missing: [], xp: 60 });

  const almost = pick(candidates.filter((c) => c.missing.length >= 1 && c.missing.length <= 2));
  if (almost) out.push({ kind: "almost", recipeId: almost.id, missing: almost.missing, xp: 40 + 10 * almost.missing.length });

  const explore = pick(candidates.filter((c) => !c.cooked && c.missing.length <= 3));
  if (explore) out.push({ kind: "explore", recipeId: explore.id, missing: explore.missing, xp: 80 });

  const host = pick(cookable.filter((c) => c.servings), cookable);
  if (host) out.push({ kind: "host", recipeId: host.id, missing: [], xp: 70 });

  const photo = pick(candidates.filter((c) => !c.hasPhoto && c.cooked), candidates.filter((c) => !c.hasPhoto));
  if (photo) out.push({ kind: "photo", recipeId: photo.id, missing: [], xp: 30 });

  return out.sort((a, b) => QUEST_ORDER.indexOf(a.kind) - QUEST_ORDER.indexOf(b.kind));
}

/** What is true right now, for working out a quest's steps. */
export interface QuestState {
  /** The quest recipe's required ingredients not in the kitchen right now. */
  missingNow: string[];
  /** Names on the shopping list (normalized). */
  listed: ReadonlySet<string>;
  /** Names in the kitchen, staples included (normalized). */
  owned: ReadonlySet<string>;
  /** The biggest scale this person cooked the quest's recipe at today, or null. */
  cookedScale: number | null;
  photoToday: boolean;
  pantryToday: boolean;
}

/**
 * A quest's steps, each ticked by what really happened. Only the last step finishes the quest:
 * the earlier ones are guidance (you may cook without ticking the pantry first).
 */
export function questSteps(kind: QuestKind, planned: string[], s: QuestState): QuestStep[] {
  const step = (key: QuestStep["key"], done: boolean, names: string[] = []): QuestStep => ({ key, done, names });
  const cooked = s.cookedScale !== null;
  switch (kind) {
    case "kitchen":
      return [step("updateKitchen", s.pantryToday)];
    case "cook":
      return [step("haveAll", s.missingNow.length === 0, s.missingNow), step("cookIt", cooked)];
    case "almost": {
      // Name what's still to get; once it's all in, keep naming what was missing.
      const still = planned.filter((n) => !s.owned.has(n));
      const names = still.length ? still : planned;
      return [
        step("listIt", still.every((n) => s.listed.has(n)), names),
        step("buyIt", still.length === 0, names),
        step("cookIt", cooked),
      ];
    }
    case "explore":
      return [step("gather", s.missingNow.length === 0, s.missingNow), step("cookIt", cooked)];
    case "host":
      return [step("haveAll", s.missingNow.length === 0, s.missingNow), step("cookDouble", (s.cookedScale ?? 0) >= 2)];
    case "photo":
      return [step("addPhoto", s.photoToday)];
  }
}
