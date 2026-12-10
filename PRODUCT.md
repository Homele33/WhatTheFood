# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A household (the owner plus partner or family) sharing one recipe box. They open it on phones in the kitchen and on a laptop when planning, all on the same home Wi-Fi.

## Product Purpose

A personal recipe box that runs on the household's own machine. It stores recipes with ingredients and tags, and answers the everyday question "what can we cook with what's in the kitchen right now?". Success: someone opens it hungry, ticks what's in the fridge, and is cooking within a minute, or knows exactly the one or two things to buy.

## Positioning

Local and private (one SQLite file on the home machine, no account, no cloud). Matching is by ingredient on hand, with "Cook now" and "Almost there" (missing 1–N items, listed as a shopping list). Hebrew-first, with search that finds Hebrew words even with prefixes (ו/ה/ב/ל) attached.

## Operating Context

- Phone on the kitchen counter while cooking: steps and ingredients read at arm's length, often with wet or busy hands.
- Laptop or phone when planning: browsing, searching, adding and editing recipes.
- "Surprise me" picks a random recipe from the current list; "Pick one I can cook" picks from fully cookable ones.

## Capabilities and Constraints

- Pages: Recipes (search, tag filters, surprise me, photo thumbnails), What can I cook? (tick pantry ingredients, "always on hand" staples, max-missing slider, cook-now / almost-there results that add their missing items to the shopping list), Shopping list (items bought go straight into the pantry; free-text items too; shared through the phone's share sheet), Recipe view (have/need marks per ingredient, a servings stepper that scales every amount, steps whose cooking times start timers), Cook mode (one step at a time in very large type, screen kept awake, scaled ingredients in a sheet), Ingredients (rename and merge duplicate ingredient names), New/Edit recipe (ingredient rows with autocomplete, paste-a-list parser, tags, one photo).
- Kitchen timers run across every page and survive a reload; they ring with a beep, a buzz and a wobble.
- Each recipe may have one photo, shrunk in the browser to about 1600px and kept inside the same SQLite file.
- Stack: Node 26 + Hono + node:sqlite, Vite + React. Styles use logical properties so both directions work.

## Brand Commitments

- Name: WhatTheFood.
- Hebrew is the default language and the interface is right-to-left; English is a switch in the top bar. Recipes may be written in either language.
- The user asked for a redesign that is "more fun, with a little juice", and said nothing visual is sacred beyond Hebrew-first RTL.

## Evidence on Hand

- 9 Hebrew sample recipes in `server/seed-data.ts` (shakshuka, aglio olio, stir-fry, tomato soup, banana pancakes, chickpea curry, and others).
- No stock photos, illustrations, logo files or testimonials exist; recipe photos are the household's own.

## Product Principles

1. Cooking-time legibility beats decoration: ingredients and steps must stay large and clear at arm's length.
2. Fun lives in response and feedback, not in obstacles: motion is brief and purposeful, nothing loops or gets in the way.
3. Hebrew and RTL are first-class, never a mirrored afterthought.
4. Answer "what can we cook?" fast; the pantry-to-result loop is the heart of the app.

## Accessibility & Inclusion

Respect `prefers-reduced-motion`; keep text contrast readable on a phone in kitchen light; keep tap targets comfortable for busy hands.
