PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS recipes (
  id            INTEGER PRIMARY KEY,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  instructions  TEXT NOT NULL DEFAULT '',
  servings      INTEGER,
  prep_min      INTEGER,
  cook_min      INTEGER,
  source_url    TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ingredients (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  is_staple  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  recipe_id      INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id  INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  position       INTEGER NOT NULL DEFAULT 0,
  quantity       TEXT NOT NULL DEFAULT '',
  unit           TEXT NOT NULL DEFAULT '',
  note           TEXT NOT NULL DEFAULT '',
  optional       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (recipe_id, ingredient_id)
);
CREATE INDEX IF NOT EXISTS idx_ri_ingredient ON recipe_ingredients(ingredient_id);

CREATE TABLE IF NOT EXISTS tags (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE COLLATE NOCASE
);

CREATE TABLE IF NOT EXISTS recipe_tags (
  recipe_id  INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  tag_id     INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (recipe_id, tag_id)
);
CREATE INDEX IF NOT EXISTS idx_rt_tag ON recipe_tags(tag_id);

CREATE TABLE IF NOT EXISTS pantry (
  ingredient_id  INTEGER PRIMARY KEY REFERENCES ingredients(id) ON DELETE CASCADE
);

-- Kept apart from recipes so listing recipes never reads image bytes.
CREATE TABLE IF NOT EXISTS recipe_photos (
  recipe_id   INTEGER PRIMARY KEY REFERENCES recipes(id) ON DELETE CASCADE,
  mime        TEXT NOT NULL,
  data        BLOB NOT NULL,
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y%m%d%H%M%f', 'now'))
);

-- The shopping list is kept by name, not ingredient id: it may hold things no recipe uses
-- ("נייר טואלט"), and cleaning up unused ingredients must not take items off it.
CREATE TABLE IF NOT EXISTS shopping_items (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  checked    INTEGER NOT NULL DEFAULT 0,
  recipe_id  INTEGER REFERENCES recipes(id) ON DELETE SET NULL,
  added_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- The search index (recipes_fts) is created and migrated in db.ts.
