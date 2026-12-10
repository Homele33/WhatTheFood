import type {
  Ingredient, MatchResponse, Person, PersonSummary, Recipe, RecipeInput, RecipeSummary, ShoppingItem, Tag, TodayResponse,
} from "../../shared/types.ts";

/** Who this device is. Sent with every request, so what you do counts for you. */
let personId: number | null = null;
export const setPersonHeader = (id: number | null) => {
  personId = id;
};

/** Fired after anything that can move a quest along, so progress is fetched again. */
export const PROGRESS_EVENT = "wtf:progress";
const progressed = <T>(p: Promise<T>) =>
  p.then((v) => {
    dispatchEvent(new Event(PROGRESS_EVENT));
    return v;
  });

async function req<T>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      ...(init?.json !== undefined ? { "content-type": "application/json" } : (init?.headers as Record<string, string>)),
      ...(personId !== null ? { "x-wtf-person": String(personId) } : {}),
    },
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.code ?? "server_error", body?.error ?? `Request failed (${res.status})`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const qs = (params: Record<string, string | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
};

/** Fired with the new list after every shopping-list call, so the nav count stays current. */
export const LIST_EVENT = "wtf:list";
const listed = (p: Promise<ShoppingItem[]>) =>
  p.then((items) => {
    dispatchEvent(new CustomEvent<ShoppingItem[]>(LIST_EVENT, { detail: items }));
    return items;
  });

export const api = {
  recipes: (q?: string, tags: string[] = []) => req<RecipeSummary[]>(`/recipes${qs({ q, tags: tags.join(",") })}`),
  random: (opts: { q?: string; tags?: string[]; cookable?: boolean }) =>
    req<{ id: number }>(`/recipes/random${qs({ q: opts.q, tags: opts.tags?.join(","), cookable: opts.cookable ? "1" : undefined })}`),
  recipe: (id: number) => req<Recipe>(`/recipes/${id}`),
  createRecipe: (r: RecipeInput) => req<Recipe>("/recipes", { method: "POST", json: r }),
  updateRecipe: (id: number, r: RecipeInput) => req<Recipe>(`/recipes/${id}`, { method: "PUT", json: r }),
  deleteRecipe: (id: number) => req<void>(`/recipes/${id}`, { method: "DELETE" }),
  putPhoto: (id: number, photo: Blob) =>
    progressed(req<Recipe>(`/recipes/${id}/photo`, { method: "PUT", body: photo, headers: { "content-type": photo.type || "image/jpeg" } })),
  deletePhoto: (id: number) => req<Recipe>(`/recipes/${id}/photo`, { method: "DELETE" }),
  ingredients: () => req<Ingredient[]>("/ingredients"),
  updateIngredient: (id: number, patch: { name?: string; isStaple?: boolean }) =>
    req<Ingredient[]>(`/ingredients/${id}`, { method: "PATCH", json: patch }),
  mergeIngredients: (from: number[], into: number) => req<Ingredient[]>("/ingredients/merge", { method: "POST", json: { from, into } }),
  tags: () => req<Tag[]>("/tags"),
  pantry: () => req<number[]>("/pantry"),
  setPantry: (ids: number[]) => progressed(req<number[]>("/pantry", { method: "PUT", json: ids })),
  match: (maxMissing: number) => req<MatchResponse>(`/match?maxMissing=${maxMissing}`),
  list: () => listed(req<ShoppingItem[]>("/list")),
  addToList: (names: string[], recipeId?: number) => progressed(listed(req<ShoppingItem[]>("/list", { method: "POST", json: { names, recipeId } }))),
  checkItem: (id: number, checked: boolean) => progressed(listed(req<ShoppingItem[]>(`/list/${id}`, { method: "PATCH", json: { checked } }))),
  removeItem: (id: number) => listed(req<ShoppingItem[]>(`/list/${id}`, { method: "DELETE" })),
  clearBought: () => listed(req<ShoppingItem[]>("/list?checked=1", { method: "DELETE" })),
  people: () => req<PersonSummary[]>("/people"),
  addPerson: (name: string) => req<Person>("/people", { method: "POST", json: { name } }),
  renamePerson: (id: number, name: string) => req<Person>(`/people/${id}`, { method: "PATCH", json: { name } }),
  deletePerson: (id: number) => req<void>(`/people/${id}`, { method: "DELETE" }),
  today: () => req<TodayResponse>("/today"),
  cooked: (recipeId: number, scale: number) => progressed(req<void>("/cooked", { method: "POST", json: { recipeId, scale } })),
};
