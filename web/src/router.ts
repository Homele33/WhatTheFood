import { useEffect, useState } from "react";

export type Route =
  | { name: "recipes"; q: string; tags: string[] }
  | { name: "cook" }
  | { name: "ingredients" }
  | { name: "list" }
  | { name: "recipe"; id: number; x: number }
  | { name: "cookMode"; id: number; x: number }
  | { name: "edit"; id: number }
  | { name: "new" }
  | { name: "today" }
  | { name: "quest"; id: number }
  | { name: "who" }
  | { name: "notFound" };

export function parseHash(hash: string): Route {
  const [path, query = ""] = hash.replace(/^#/, "").split("?");
  const parts = path.split("/").filter(Boolean);
  const params = new URLSearchParams(query);
  if (parts.length === 0) {
    return { name: "recipes", q: params.get("q") ?? "", tags: (params.get("tags") ?? "").split(",").filter(Boolean) };
  }
  if (parts[0] === "cook" && parts.length === 1) return { name: "cook" };
  if (parts[0] === "new" && parts.length === 1) return { name: "new" };
  if (parts[0] === "ingredients" && parts.length === 1) return { name: "ingredients" };
  if (parts[0] === "list" && parts.length === 1) return { name: "list" };
  if (parts[0] === "today" && parts.length === 1) return { name: "today" };
  if (parts[0] === "who" && parts.length === 1) return { name: "who" };
  if (parts[0] === "quest" && parts.length === 2 && /^\d+$/.test(parts[1])) return { name: "quest", id: Number(parts[1]) };
  if (parts[0] === "recipe" && /^\d+$/.test(parts[1] ?? "")) {
    const id = Number(parts[1]);
    if (parts.length === 2) return { name: "recipe", id, x: scaleParam(params.get("x")) };
    if (parts.length === 3 && parts[2] === "edit") return { name: "edit", id };
    if (parts.length === 3 && parts[2] === "cook") return { name: "cookMode", id, x: scaleParam(params.get("x")) };
  }
  return { name: "notFound" };
}

/** The ?x= scale factor: a positive number, 1 when missing or unreadable. */
function scaleParam(raw: string | null): number {
  const x = Number(raw);
  return raw && Number.isFinite(x) && x > 0 ? Math.min(x, 50) : 1;
}

const scaleQuery = (x = 1) => (x === 1 ? "" : `?x=${Math.round(x * 1000) / 1000}`);

export function useRoute(): Route {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const onChange = () => setHash(location.hash);
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);
  return parseHash(hash);
}

export const go = (hash: string) => {
  location.hash = hash;
};

/** Update the URL without adding a history entry or re-rendering the route. */
export const replaceHash = (hash: string) => history.replaceState(null, "", hash || "#/");

export const href = {
  recipes: (q = "", tags: string[] = []) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (tags.length) p.set("tags", tags.join(","));
    const s = p.toString().replace(/%2C/g, ",");
    return s ? `#/?${s}` : "#/";
  },
  cook: () => "#/cook",
  ingredients: () => "#/ingredients",
  list: () => "#/list",
  recipe: (id: number, x?: number) => `#/recipe/${id}${scaleQuery(x)}`,
  cookMode: (id: number, x?: number) => `#/recipe/${id}/cook${scaleQuery(x)}`,
  edit: (id: number) => `#/recipe/${id}/edit`,
  new: () => "#/new",
  today: () => "#/today",
  quest: (id: number) => `#/quest/${id}`,
  who: () => "#/who",
};
