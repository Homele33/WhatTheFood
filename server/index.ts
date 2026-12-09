import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { openDb } from "./db.ts";
import { createApi } from "./api.ts";

const port = Number(process.env.WTF_PORT ?? 5174);
const db = openDb();
const app = new Hono();

app.route("/api", createApi(db));

// In production, serve the built frontend from dist/ (the client-side router handles every other path).
const dist = join(import.meta.dirname, "..", "dist");
if (process.env.NODE_ENV === "production" && existsSync(dist)) {
  app.use("/*", serveStatic({ root: relative(process.cwd(), dist) }));
  const indexHtml = readFileSync(join(dist, "index.html"), "utf8");
  app.get("*", (c) => c.html(indexHtml));
}

serve({ fetch: app.fetch, port, hostname: "0.0.0.0" }, (info) => {
  console.log(`WhatTheFood API listening on http://localhost:${info.port}`);
});
