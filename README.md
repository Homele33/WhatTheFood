# WhatTheFood

A personal recipe box that runs on your own machine. Add recipes with ingredients and tags, tick what's in your kitchen, and see what you can cook now and what you're one or two ingredients away from.

Hebrew-first: the interface is in Hebrew and right-to-left by default, with an English switch in the top bar (the choice is remembered). Recipes can be written in either language.

## Run it

```bash
npm install
npm run seed      # optional: adds 9 Hebrew sample recipes to an empty database
npm run dev       # http://localhost:5173 (hot reload)
```

For everyday use, build once and serve everything from one port:

```bash
npm run build
npm start         # http://localhost:5174, also reachable from your phone on the same Wi-Fi
```

Set `WTF_PORT` to change the port and `WTF_DB` to use a different database file.

## Where the data lives

All recipes are in one SQLite file, `data/recipes.db`. To back up, copy that file.

## Pages

- **Recipes**: search by name, ingredient or step, filter by tags, or press "Surprise me" for a random recipe from the current list.
- **What can I cook?**: tick the ingredients you have. Results are split into *Cook now* and *Almost there*, with the missing items listed to buy. "Always on hand" items (salt, oil, …) count as owned. Use Edit to change them.
- **Recipe**: shows which ingredients you're missing.
- **New / Edit recipe**: ingredient names autocomplete from existing ones, so matching stays consistent. Use "Paste a list" to add lines like `200 g spaghetti`.

## Development

- `npm test`: unit tests for matching, search and the ingredient-line parser (Hebrew and English)
- Interface text lives in `web/src/i18n.tsx`; styles use logical properties (`margin-inline-start`, …) so both directions work.
- Search is substring-based (SQLite FTS5 trigram index), so a Hebrew word is found even with a prefix such as ו/ה/ב/ל attached, and vowel points are ignored.
- `npm run typecheck`
- Stack: Node 26 (runs `.ts` directly), Hono, built-in `node:sqlite`, and Vite + React
