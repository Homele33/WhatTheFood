---
version: 1
slug: "web-src-app-tsx"
primary_target: "web/src/App.tsx"
related_targets: ["web/src/styles.css","web/src/pages"]
---

# WhatTheFood app shell (all pages)

Scope: the whole web app (Recipes, What can I cook?, Recipe, New/Edit). Mode: Operate.
Audience: a household on phones in the kitchen and a laptop when planning. Job: tick what's in the kitchen, find something to cook, read it at arm's length.
Constraints: Hebrew-first RTL with English switch; no recipe photos; steps and ingredients stay large and plain; motion brief, never looping; prefers-reduced-motion honoured.
Memorable moment: tapping a pantry sign flips it fluoro pink and the result counts re-stamp.

## Direction contract

THESIS: The kitchen as a shuk stall. Refuses the white-card recipe grid with one green accent.

OWN-WORLD: Kraft ground (#EAD9BC), cardboard signs (#D2AE78), paper panels (#F6EBD6), marker black (#1A1A1A). Fluoro pink = "in your kitchen", marker green = "ready to cook", orange = "to buy". Gveret Levin hand-lettering for headings, ingredient signs and counts only; Assistant for everything read in bulk. Signs are slightly tilted, 4-point torn cardboard; buttons are marker-black slabs.

STORY: Open hungry, tap the signs for what's in the fridge, see what's cookable now and the one or two things to buy, open it, and cook from big clear steps.

FIRST VIEWPORT: Marker-black top bar (wordmark, nav with the active item as a tilted green sign, language switch). Cook page: pantry signs on the start side (hand-lettered heading, filter field, sign wall); a paper panel on the end side with the slider, dice button, Cook now rows with green counts and Almost rows with orange counts and buy lists. Primary action: tapping signs.

FORM: Shuk Stall, candidate 1 of 7 (IMPECCABLE'S PICK), seed: seed:b5894bd8dc042552. Signature interaction: sign flip (pop, wobble, pink) and count re-stamp. Motion grammar: 150–350ms, one overshoot, nothing loops.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
