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

-- ---------- People and quests ----------
-- The household's people. Each device picks who it is (kept in the browser) and sends it as the
-- x-wtf-person header. Recipes, the pantry and the shopping list stay shared; XP and quests are per person.
CREATE TABLE IF NOT EXISTS people (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- What each person did, for quest steps and streaks. day is the household's local date (YYYY-MM-DD).
CREATE TABLE IF NOT EXISTS activity (
  id         INTEGER PRIMARY KEY,
  person_id  INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL CHECK (kind IN ('cook', 'photo', 'pantry')),
  recipe_id  INTEGER REFERENCES recipes(id) ON DELETE SET NULL,
  scale      REAL NOT NULL DEFAULT 1,
  day        TEXT NOT NULL,
  at         TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_activity_person_day ON activity(person_id, day);

-- A person's quests for one day, planned the first time they open it.
CREATE TABLE IF NOT EXISTS quests (
  id         INTEGER PRIMARY KEY,
  person_id  INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  day        TEXT NOT NULL,
  kind       TEXT NOT NULL,
  recipe_id  INTEGER REFERENCES recipes(id) ON DELETE CASCADE,
  missing    TEXT NOT NULL DEFAULT '[]',
  xp         INTEGER NOT NULL,
  done_at    TEXT,
  UNIQUE (person_id, day, kind)
);

-- Every XP award. A finished quest pays once (quest_id is unique); cooking anything pays a little too.
CREATE TABLE IF NOT EXISTS xp_log (
  id         INTEGER PRIMARY KEY,
  person_id  INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  amount     INTEGER NOT NULL,
  reason     TEXT NOT NULL,
  quest_id   INTEGER UNIQUE REFERENCES quests(id) ON DELETE SET NULL,
  day        TEXT NOT NULL,
  at         TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_xp_person ON xp_log(person_id);
