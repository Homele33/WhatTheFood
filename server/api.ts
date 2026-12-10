import { Hono } from "hono";
import type { DatabaseSync } from "node:sqlite";
import type { RecipeInput } from "../shared/types.ts";
import * as repo from "./repo.ts";

const tagList = (s?: string) => (s ? s.split(",").map((t) => t.trim()).filter(Boolean) : []);

function idParam(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new repo.NotFound();
  return id;
}

export function createApi(db: DatabaseSync) {
  const api = new Hono();

  api.onError((err, c) => {
    if (err instanceof repo.AppError) {
      const status = err instanceof repo.NotFound ? 404 : err instanceof repo.Conflict ? 409 : 400;
      return c.json({ error: err.message, code: err.code }, status);
    }
    if (err instanceof SyntaxError) return c.json({ error: "Invalid JSON", code: "invalid_json" }, 400);
    console.error(err);
    return c.json({ error: "Server error", code: "server_error" }, 500);
  });

  api.get("/recipes", (c) => c.json(repo.listRecipes(db, { q: c.req.query("q"), tags: tagList(c.req.query("tags")) })));

  // Registered before /recipes/:id so "random" isn't read as an id.
  api.get("/recipes/random", (c) =>
    c.json({
      id: repo.randomRecipeId(db, {
        q: c.req.query("q"),
        tags: tagList(c.req.query("tags")),
        cookable: c.req.query("cookable") === "1",
      }),
    }),
  );

  api.get("/recipes/:id", (c) => c.json(repo.getRecipe(db, idParam(c.req.param("id")))));

  api.post("/recipes", async (c) => {
    const id = repo.saveRecipe(db, await c.req.json<RecipeInput>());
    return c.json(repo.getRecipe(db, id), 201);
  });

  api.put("/recipes/:id", async (c) => {
    const id = repo.saveRecipe(db, await c.req.json<RecipeInput>(), idParam(c.req.param("id")));
    return c.json(repo.getRecipe(db, id));
  });

  api.delete("/recipes/:id", (c) => {
    repo.deleteRecipe(db, idParam(c.req.param("id")));
    return c.body(null, 204);
  });

  api.get("/ingredients", (c) => c.json(repo.listIngredients(db)));

  // Registered before /ingredients/:id for the same reason as /recipes/random.
  api.post("/ingredients/merge", async (c) => {
    const body = await c.req.json<{ from?: unknown; into?: unknown }>();
    if (!Array.isArray(body.from) || !Number.isInteger(body.into)) throw new repo.BadInput("merge_needs_two");
    repo.mergeIngredients(db, body.from.map(Number), Number(body.into));
    return c.json(repo.listIngredients(db));
  });

  api.patch("/ingredients/:id", async (c) => {
    repo.updateIngredient(db, idParam(c.req.param("id")), await c.req.json());
    return c.json(repo.listIngredients(db));
  });

  api.get("/tags", (c) => c.json(repo.listTags(db)));

  api.get("/pantry", (c) => c.json(repo.getPantry(db)));

  api.put("/pantry", async (c) => {
    const ids = await c.req.json<unknown>();
    if (!Array.isArray(ids)) throw new repo.BadInput("bad_pantry");
    repo.setPantry(db, ids.map(Number));
    return c.json(repo.getPantry(db));
  });

  api.get("/list", (c) => c.json(repo.listShopping(db)));

  api.post("/list", async (c) => {
    const body = await c.req.json<{ names?: unknown; recipeId?: unknown }>();
    if (!Array.isArray(body.names)) throw new repo.BadInput("bad_list");
    repo.addShopping(db, body.names.map(String), Number.isInteger(body.recipeId) ? Number(body.recipeId) : null);
    return c.json(repo.listShopping(db));
  });

  api.patch("/list/:id", async (c) => {
    const body = await c.req.json<{ checked?: unknown }>();
    repo.setShoppingChecked(db, idParam(c.req.param("id")), body.checked === true);
    return c.json(repo.listShopping(db));
  });

  api.delete("/list/:id", (c) => {
    repo.deleteShopping(db, idParam(c.req.param("id")));
    return c.json(repo.listShopping(db));
  });

  api.delete("/list", (c) => {
    if (c.req.query("checked") !== "1") throw new repo.BadInput("bad_list");
    repo.clearBought(db);
    return c.json(repo.listShopping(db));
  });

  api.get("/match", (c) => {
    const n = Number(c.req.query("maxMissing") ?? 2);
    return c.json(repo.match(db, Number.isFinite(n) ? Math.min(Math.max(Math.floor(n), 0), 20) : 2));
  });

  return api;
}
