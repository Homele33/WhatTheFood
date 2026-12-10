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

On the phone, use the computer's name instead of its IP: `http://<hostname>.local:5174` (run `hostname` to see the name). This needs Avahi running on the computer, and keeps working when the router hands out a new IP.

### Start it when the computer boots

Run the built app as a systemd user service. Adjust `WorkingDirectory` if the project lives somewhere else; the `node` path is mise's shim, so it survives Node upgrades.

```bash
mkdir -p ~/.config/systemd/user && cat > ~/.config/systemd/user/whatthefood.service <<'EOF'
[Unit]
Description=WhatTheFood recipe app
After=network-online.target

[Service]
WorkingDirectory=%h/Projects/WhatTheFood
Environment=NODE_ENV=production
Environment=WTF_PORT=5174
ExecStart=%h/.local/share/mise/shims/node server/index.ts
Restart=on-failure

[Install]
WantedBy=default.target
EOF
```

```bash
systemctl --user daemon-reload && systemctl --user enable --now whatthefood
loginctl enable-linger   # start at boot, not only after you log in
```

The service serves `dist/`, so after changing the code:

```bash
npm run build && systemctl --user restart whatthefood
```

`systemctl --user status whatthefood` shows whether it's running and its recent output; `systemctl --user disable --now whatthefood` stops it starting at boot. While it runs it holds port 5174, so stop it before running `npm start` yourself (`npm run dev` uses other ports and is fine).

## Where the data lives

Everything (recipes, their photos, the pantry, the shopping list, people and their quests) is in one SQLite file, `data/recipes.db`. To back up, copy that file.

## People

Everyone in the household picks who they are on their own phone or laptop the first time they open the app ("Who's in the kitchen?"); the device remembers it. Tap your sign at the end of the top bar to see your day, or "Not you?" there to switch. There are no passwords: anyone on the home Wi-Fi can be anyone, as with the rest of the app.

Recipes, the kitchen and the shopping list are shared. XP, levels, streaks and quests belong to each person.

## Pages

- **Today**: your level, streak and the day's quests, planned from the recipe box the first time you open it each day: *Cook* something you can make now, *Kitchen* (tick what you have), *Almost* (list, buy and cook a recipe one or two items short), *Explore* a recipe you've never cooked, *Host* (cook one at double the servings) and *Snapshot* (add a photo). Steps tick themselves from what you really do; a quest pays its XP when its last step happens, and every cook earns a little on top.
- **Recipes**: search by name, ingredient or step, filter by tags, or press "Surprise me" for a random recipe from the current list.
- **What can I cook?**: tick the ingredients you have. Results are split into *Cook now* and *Almost there*, with the missing items listed to buy and a button that puts them on the shopping list. "Always on hand" items (salt, oil, …) count as owned. Use Edit to change them, and "Fix names" to rename or merge duplicate ingredients.
- **Shopping list**: take it to the shop. Ticking an item bought adds it to your kitchen, so *What can I cook?* counts it right away.
- **Recipe**: shows which ingredients you're missing. The − / + on the servings sign scales every amount. Cooking times in the steps ("10 דקות") are buttons that start a timer.
- **Cook mode** ("Start cooking"): one step at a time in big type, with the screen kept on. Reaching the end logs the cook for whoever is using the device (so does "I cooked this" on the recipe). Over plain `http://` from a phone the browser has no Wake Lock, so the app plays a tiny silent video instead to keep the screen awake.
- **New / Edit recipe**: ingredient names autocomplete from existing ones, so matching stays consistent. Use "Paste a list" to add lines like `200 g spaghetti`. Add one photo per recipe from the camera or gallery; it's shrunk before upload.

## Development

- `npm test`: unit tests for matching, search, merging, the shopping list, photos, people, quests and levels, the ingredient-line parser, scaling amounts and finding cooking times (Hebrew and English)
- Interface text lives in `web/src/i18n.tsx`; styles use logical properties (`margin-inline-start`, …) so both directions work.
- Search is substring-based (SQLite FTS5 trigram index), so a Hebrew word is found even with a prefix such as ו/ה/ב/ל attached, and vowel points are ignored.
- `npm run typecheck`
- Stack: Node 26 (runs `.ts` directly), Hono, built-in `node:sqlite`, and Vite + React
