import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(import.meta.dirname, "..");

/** Bump when the search index layout changes; openDb then rebuilds it. */
const SEARCH_VERSION = 2;

export function openDb(path = process.env.WTF_DB ?? join(root, "data", "recipes.db")): DatabaseSync {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(readFileSync(join(import.meta.dirname, "schema.sql"), "utf8"));
  migrateSearch(db);
  return db;
}

/**
 * Search index: one row per recipe (rowid = recipes.id) with a title column and a body column
 * holding everything else. The trigram tokenizer makes LIKE '%…%' substring search fast, which
 * works for Hebrew (where prefixes such as ו/ה/ב/ל attach to words) as well as English.
 */
function migrateSearch(db: DatabaseSync) {
  const { user_version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
  if (user_version >= SEARCH_VERSION) return;
  tx(db, () => {
    db.exec("DROP TABLE IF EXISTS recipes_fts");
    db.exec("CREATE VIRTUAL TABLE recipes_fts USING fts5(title, body, tokenize = 'trigram remove_diacritics 1')");
    db.exec(`
      INSERT INTO recipes_fts (rowid, title, body)
      SELECT r.id, r.title,
        r.description || ' ' || r.instructions || ' ' ||
        coalesce((SELECT group_concat(i.name || ' ' || ri.note, ' ') FROM recipe_ingredients ri
                  JOIN ingredients i ON i.id = ri.ingredient_id WHERE ri.recipe_id = r.id), '') || ' ' ||
        coalesce((SELECT group_concat(t.name, ' ') FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
                  WHERE rt.recipe_id = r.id), '')
      FROM recipes r`);
    db.exec(`PRAGMA user_version = ${SEARCH_VERSION}`);
  });
  // Stored text is normalized the same way as queries (see searchText in repo.ts).
  const rows = db.prepare("SELECT rowid, title, body FROM recipes_fts").all() as { rowid: number; title: string; body: string }[];
  const upd = db.prepare("UPDATE recipes_fts SET title = ?, body = ? WHERE rowid = ?");
  for (const r of rows) upd.run(searchText(r.title), searchText(r.body), r.rowid);
}

/** Lowercase, drop Hebrew vowel points / cantillation, collapse whitespace. */
export const searchText = (s: string) =>
  s.toLowerCase().replace(/[֑-ׇ]/g, "").replace(/\s+/g, " ").trim();

/** Run fn inside a transaction; rolls back on throw. */
export function tx<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN");
  try {
    const out = fn();
    db.exec("COMMIT");
    return out;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
