---
name: WhatTheFood
description: A Hebrew-first household recipe box that answers "what can we cook with what's in the kitchen?", dressed as a shuk stall.
colors:
  pink: "#ff3da5"
  pink-deep: "#b80e66"
  pink-soft: "#ffd0e8"
  green: "#27c653"
  green-deep: "#12682c"
  orange: "#ff7a1a"
  orange-deep: "#9e3c08"
  orange-soft: "#ffdcc2"
  kraft: "#ead9bc"
  kraft-deep: "#dcc59f"
  card: "#d2ae78"
  card-deep: "#bf9a62"
  paper: "#f6ebd6"
  field: "#fffaf0"
  line: "#c6aa7c"
  ink: "#1a1a1a"
  ink-lift: "#2d2a25"
  ink-soft: "#55462f"
  placeholder: "#7d6c52"
  on-ink: "#ffffff"
  on-ink-soft: "#f3e9d6"
typography:
  display:
    fontFamily: "Hand Digits, Gveret Levin, Assistant Variable, system-ui, sans-serif"
    fontSize: "clamp(3rem, 8vw, 5.2rem)"
    fontWeight: 800
    lineHeight: 0.95
  headline:
    fontFamily: "Hand Digits, Gveret Levin, Assistant Variable, system-ui, sans-serif"
    fontSize: "clamp(3rem, 6vw, 4.4rem)"
    fontWeight: 800
    lineHeight: 1.05
  title:
    fontFamily: "Hand Digits, Gveret Levin, Assistant Variable, system-ui, sans-serif"
    fontSize: "2.3rem"
    fontWeight: 800
    lineHeight: 1.05
  stamp:
    fontFamily: "Hand Digits, Gveret Levin, Assistant Variable, system-ui, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 800
    lineHeight: 1.15
  sign:
    fontFamily: "Hand Digits, Gveret Levin, Assistant Variable, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 800
    lineHeight: 1.1
  body:
    fontFamily: "Assistant Variable, Assistant, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  step:
    fontFamily: "Assistant Variable, Assistant, system-ui, sans-serif"
    fontSize: "1.18rem"
    fontWeight: 400
    lineHeight: 1.65
  row-title:
    fontFamily: "Assistant Variable, Assistant, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 800
    lineHeight: 1.25
  label:
    fontFamily: "Assistant Variable, Assistant, system-ui, sans-serif"
    fontSize: "0.98rem"
    fontWeight: 800
  meta:
    fontFamily: "Assistant Variable, Assistant, system-ui, sans-serif"
    fontSize: "0.88rem"
    fontWeight: 600
rounded:
  sign: "4px 10px 5px 12px / 11px 4px 10px 5px"
  nib: "6px"
  tool: "8px"
  field: "12px"
  panel: "16px"
  pill: "999px"
spacing:
  xs: "0.35rem"
  sm: "0.6rem"
  md: "1rem"
  lg: "1.4rem"
  xl: "2.5rem"
  gutter: "clamp(1rem, 4vw, 3rem)"
  split: "clamp(1.5rem, 4vw, 3.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.field}"
    padding: "0.55rem 1.15rem"
    height: "2.9rem"
  button-primary-hover:
    backgroundColor: "#000000"
    textColor: "{colors.on-ink}"
  button-secondary:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.55rem 1.15rem"
    height: "2.9rem"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.55rem 1.15rem"
    height: "2.9rem"
  button-quiet-hover:
    backgroundColor: "{colors.kraft-deep}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.85rem"
  chip-hover:
    backgroundColor: "{colors.kraft-deep}"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
  chip-need:
    backgroundColor: "{colors.orange-soft}"
    textColor: "{colors.orange-deep}"
    rounded: "{rounded.pill}"
    padding: "0.1rem 0.65rem"
  sign:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.sign}"
    padding: "0.3rem 1rem 0.4rem"
    height: "2.9rem"
  sign-on:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ink}"
  sign-staple:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "0.3rem 0.85rem"
    height: "2.3rem"
  stamp-ready:
    backgroundColor: "{colors.green}"
    textColor: "{colors.ink}"
    typography: "{typography.stamp}"
    rounded: "{rounded.sign}"
    padding: "0.1rem 0.7rem 0.2rem"
  stamp-almost:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.ink}"
    typography: "{typography.stamp}"
    rounded: "{rounded.sign}"
    padding: "0.1rem 0.7rem 0.2rem"
  step-number:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    size: "2.6rem"
  panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "clamp(1.1rem, 3vw, 1.9rem)"
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.6rem 0.8rem"
  input-search:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.7rem 1.1rem"
    height: "3.5rem"
  topbar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-ink}"
    padding: "0.7rem clamp(1rem, 4vw, 3rem)"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.on-ink-soft}"
    rounded: "{rounded.sign}"
    padding: "0.45rem 0.95rem"
  nav-link-hover:
    backgroundColor: "{colors.ink-lift}"
    textColor: "{colors.on-ink}"
  nav-link-active:
    backgroundColor: "{colors.green}"
    textColor: "{colors.ink}"
---

# Design System: WhatTheFood

## Overview

**Creative North Star: "The Shuk Stall"**

The kitchen is laid out like a market stall at the shuk. The ground is kraft paper, every ingredient is a hand-lettered cardboard sign propped at a slight angle, the answers sit on a sheet of butcher's paper, and every action is a slab of marker black. You walk up hungry, tap the signs for what's in the fridge, and the stall tells you what you can cook right now and the one or two things you still need to buy. The system deliberately refuses the white-card recipe grid with a single green accent: recipes are rows on paper, not tiles on white.

Colour is not decoration here; each bright has one job. Fluoro pink means "in your kitchen", marker green means "ready to cook", orange means "to buy". Everything else is the stall's own material: kraft, cardboard, paper, ink. Hand-lettering (Gveret Levin) is the sign-writer's voice and is used only where a stallholder would write with a marker: headings, ingredient signs and counts. Everything read in bulk, above all ingredients and steps that must hold up at arm's length on a kitchen counter, is set in Assistant at a generous 18px base.

The fun is in response, not in obstacles. A tapped sign pops with a wobble and turns pink; the result counts re-stamp onto the paper. Motion lives between 150 and 350ms, overshoot belongs only to signs and stamps, nothing loops, and reduced motion switches all of it off. The interface is Hebrew-first and right-to-left, built on logical properties so the English switch mirrors it without a separate layout.

**Key Characteristics:**
- Warm, matte, paper-and-cardboard palette with three fluorescent marker brights, each carrying one meaning.
- Hand-lettered display and sign type over a plain, highly legible body face; digits always come from the body face.
- Cut-cardboard signs with four irregular silhouettes and small alternating tilts.
- Marker-black slabs for primary actions, the top bar and selected filters.
- Depth from warm brown shadows that follow each cut edge; no grey shadows, no glass.
- Short, purposeful motion: sign pop, count re-stamp, dice roll; nothing ambient.

## Colors

A kraft-paper stall in four warm neutrals plus marker black, lit by three fluorescent marker colours that each mean exactly one thing.

### Primary
- **Fluoro Pink** (#ff3da5): "In your kitchen". The fill of a pressed pantry sign, the have-mark beside an ingredient you own, and the stall's marker highlight (the "the" in the wordmark, hover underlines on recipe titles, text selection, the focus ring inside the top bar).
- **Deep Fuchsia** (#b80e66): pink's working shade for small controls on light ground: native accent colour, caret, checkbox fill, and the tinted shadow under a pressed sign.
- **Pink Wash** (#ffd0e8): a pale tint of pink, kept for "in your kitchen" surfaces only.

### Secondary
- **Marker Green** (#27c653): "Ready to cook". The Cook now count badge and the green stamps on fully cookable recipes. It also marks the current page in the top bar, as a tilted green sign: the one place it stands for "you are here".
- **Bottle Green** (#12682c): green as readable text on paper, for the "you have everything" note on a recipe.

### Tertiary
- **Shuk Orange** (#ff7a1a): "To buy". The Almost count badge, the orange stamps on recipes missing a few items, and the slider thumb that sets how many missing items to allow.
- **Burnt Orange** (#9e3c08): orange as readable text and stroke: the buy label, missing ingredient names, the dashed rings and dashed chips of things still to buy.
- **Apricot Wash** (#ffdcc2): the fill of buy-list chips.

### Neutral
- **Kraft** (#ead9bc): the page ground everywhere, and the sticky save bar.
- **Deep Kraft** (#dcc59f): hover wash for quiet buttons, links, chips and tool icons; the dashed dividers between ingredient lines.
- **Cardboard** (#d2ae78): the sign material: unpressed pantry signs, time tags, recipe facts, step numbers and the slider's value tag.
- **Deep Cardboard** (#bf9a62): scrollbar thumb; the darker edge of the material.
- **Butcher Paper** (#f6ebd6): every reading panel (recipe list, results, ingredients, ingredient editor) and the "always on hand" staple signs.
- **Fresh Sheet** (#fffaf0): the lightest surface; text fields and secondary buttons only.
- **Pencil Rule** (#c6aa7c): 2px dashed dividers inside and between sections.
- **Marker Black** (#1a1a1a): all text, every border, the top bar, primary buttons, selected chips and the have-dots.
- **Lifted Black** (#2d2a25): hover state on the black top bar.
- **Brown Ink** (#55462f): secondary text: hints, descriptions, quantities, tag outlines.
- **Faded Ink** (#7d6c52): placeholder text in search and filter fields.
- **Slab White** (#ffffff) and **Bar Cream** (#f3e9d6): text on marker black; white for active and primary text, cream for resting top-bar links.

### Named Rules
**The Three Jobs Rule.** Pink means in your kitchen, green means ready to cook, orange means to buy. A bright may only appear where it carries its meaning (pink also serves as the stall's highlighter for wordmark, hover underline, selection and top-bar focus). Never use a bright for generic success, warning or decoration.

**The Marker Black Slab Rule.** The strongest action on any surface is a marker-black slab with white text. Black is the only fill for primary buttons, the dice button, selected tag filters and the top bar; brights never become button fills.

## Typography

**Display Font:** Gveret Levin (with Assistant Variable, system-ui), digits supplied by the "Hand Digits" face
**Body Font:** Assistant Variable (with Assistant, system-ui, sans-serif)

**Character:** A loose Hebrew marker hand on cardboard against a clear humanist sans on paper. The hand shouts the sign; the sans does the reading.

### Hierarchy
- **Display** (800, clamp(3rem, 8vw, 5.2rem), 0.95): the recipe title on the recipe page.
- **Headline** (800, clamp(3rem, 6vw, 4.4rem), 1.05): page titles such as the pantry heading and the editor heading; empty-state titles run clamp(2.6rem, 7vw, 4rem).
- **Title** (800, 2–2.4rem, 1.05): section heads (Ingredients, Method, Cook now, Almost, Always on hand), recipe names in the list (2.1rem), the wordmark (2.3rem) and the ingredient-editor legend.
- **Stamp** (800, 1.9rem, 1.15): have/required count stamps; step numbers (1.8rem), the list count (1.7rem), facts (1.55rem) and time tags (1.45rem) sit in the same hand band.
- **Sign** (800, 1.6rem, 1.1): ingredient names on pantry signs.
- **Body** (400, 18px root, 1.55): everything read in bulk; descriptions cap at 60ch, the lede at 55ch and 1.25rem.
- **Step** (400, 1.18rem, 1.65): recipe method steps, max 62ch. Ingredient lines run 1.08rem with quantities at 0.98rem in tabular numerals.
- **Row Title** (800, 1.3rem, 1.25): recipe names inside the results panel.
- **Label** (800, 0.98rem): field labels, buttons and nav links (buttons inherit the 18px base at 800).
- **Meta** (600, 0.88rem): tag pills and time in recipe meta lines; hints run 0.95rem at 400.

### Named Rules
**The Sign-Writer Rule.** Gveret Levin is used only where a stallholder would write with a marker: headings, ingredient signs, counts, stamps and the wordmark. Ingredient lists, steps, descriptions, form fields, buttons and staple signs are always Assistant.

**The Borrowed Digits Rule.** Gveret Levin's numerals read as Hebrew letters (7 as ד, 9 as פ), so every hand stack starts with "Hand Digits", an Assistant face limited to U+0030–0039. Hand contexts ask for weight 800 with font-synthesis-weight off: the letters stay Gveret's single weight and the digits come out as bold marker numerals.

## Layout

The root font size is 18px and every page sits in a 76rem column, padded by a fluid gutter (clamp(1rem, 4vw, 3rem)) on both inline sides and 5rem below. Layout is written in logical properties throughout (inline-start, inline-end, padding-inline, inset-inline), so RTL Hebrew and LTR English share one stylesheet.

- **Cook page:** a two-column split (1.1fr signs on the start side, 1fr results on the end side) with a fluid gap (clamp(1.5rem, 4vw, 3.5rem)). The paper results panel is sticky at 1rem from the top. Below 880px it stacks to one column, the results panel becomes static, and a black jump pill sticks to the bottom of the viewport carrying the Cook now and Almost counts.
- **Sign wall:** a wrapping flex row with 0.7rem by 0.6rem gaps; signs size to their words.
- **Recipe list:** one paper panel containing an auto-fill grid of rows (columns min 26rem), rows separated by dashed rules; the time tag stands at the end edge of every row.
- **Recipe page:** header capped at 52rem; body splits 0.85fr ingredients (min 17rem) and 1.4fr steps, stacking below 780px.
- **Editor:** a 58rem column; ingredient rows are a six-column grid that restacks to three columns below 720px with the name field promoted to full width; the save bar is sticky to the bottom on kraft.
- **Top bar:** wordmark, nav and language switch on one row; below 640px the nav drops to its own full-width row.

Spacing is rem-based and loose rather than a strict scale; the recurring steps are 0.35rem, 0.6rem, 1rem, 1.4rem and 2.5rem, with the fluid gutter and split values for page edges and column gaps.

## Elevation & Depth

A hybrid of tonal layering and warm, low shadows. Surfaces layer kraft (ground) under paper (panels) under fresh sheet (fields); only two things cast shadows: paper panels, which lift slightly off the kraft, and cardboard, whose shadow follows its own cut edge. Shadows are always warm brown, never neutral grey.

### Shadow Vocabulary
- **Paper lift** (`box-shadow: 0 1px 0 rgb(90 60 20 / 0.18), 0 10px 22px -14px rgb(70 45 10 / 0.55)`): every paper panel at rest, and secondary buttons on hover.
- **Cardboard edge** (`filter: drop-shadow(0 3px 3px rgb(70 45 10 / 0.45))`): signs, time tags and facts; a filter, not a box-shadow, so it traces the cut silhouette.
- **Pressed pink edge** (`filter: drop-shadow(0 3px 3px rgb(184 14 102 / 0.55))`): a pressed pantry sign; the shadow takes the sign's new colour.
- **Save-bar fade** (`.sticky-actions::before`: a 2.5rem gradient from kraft to transparent above the bar): the sticky editor save bar; content dissolves into it instead of being sliced at its edge.
- **Focus ring** (`outline: 3px solid #1a1a1a; outline-offset: 3px`): every focusable element; pink inside the black top bar. Fields use a double ring instead (`box-shadow: 0 0 0 3px #fffaf0, 0 0 0 6px #1a1a1a`).

### Named Rules
**The Shadow Follows the Cut Rule.** Cardboard depth comes from a drop-shadow filter on the sign itself, never a rectangular box-shadow, so the shadow keeps the sign's torn silhouette.

**The Warm Shadow Rule.** Every shadow is tinted from the kraft family (rgb 70 45 10 or 90 60 20) or from the element's own colour. No grey or black ambient shadows.

## Shapes

The form language is cut, not rounded. Cardboard (signs, time tags, facts, step numbers, the slider value tag) is drawn as a clipped fill layer using one of four hand-cut quadrilaterals, no two corners alike, and the cuts and tilts cycle by position (-1.4deg, 1.2deg, -0.5deg, 2deg) so a wall of signs never repeats. Stamps and nav pills borrow an irregular "torn" radius (4px 10px 5px 12px / 11px 4px 10px 5px) for the same hand-made edge without clipping.

Working surfaces are calmer: fields and buttons are gently rounded (12px), paper panels slightly more (16px), tag chips, count badges and the jump pill are full pills, and have/need markers are circles. Small tools take 6–8px. Borders are 2px marker black on fields, buttons and chips (2.5px on the main search). Dashed strokes carry meaning: a dashed orange ring or chip is something to buy, a dashed rule divides content on paper, and a dashed outline marks a sign in staple-editing mode.

Icons are one stroke family: a 24px grid, 2.2px round-capped strokes in currentColor, sized at 1.1em beside text.

### Named Rules
**The Four Cuts Rule.** Cardboard is always one of the four cut polygons on a clipped ::before layer, tilted a degree or two. Never a plain rectangle, never a rounded rectangle.

**The Dashed Means Missing Rule.** A solid fill is something you have; a dashed stroke is something you don't have yet. Have-dots are solid black, need-dots and need-marks are dashed burnt orange.

## Components

### Buttons
Marker slabs: heavy, confident, a little playful on hover.
- **Shape:** gently rounded (12px), 2px marker-black border, min height 2.9rem, weight 800.
- **Primary:** marker black with white text; the dice button ("Surprise me", "Pick one I can cook") is the same slab with a dice icon at 1.35em, and grows to 3.5rem tall beside the main search.
- **Hover / Focus:** tilts -1deg and lifts 1px with the paper-lift shadow over 200ms ease-out; primary deepens to pure black. Press snaps down (translateY 1px, scale 0.97) in 60ms. Focus is the 3px black outline. The dice turns -20deg on hover and tumbles a full turn (340ms) while a random pick resolves; the result lands only after the roll.
- **Secondary:** fresh sheet with a black border and black text.
- **Quiet:** borderless and transparent at weight 600; deep-kraft wash on hover, no lift.
- **Link button:** inline underlined text (2px underline), deep-kraft wash on hover; used for clear, copy list, edit and done.

### Chips
- **Tag filter:** transparent pill with a 2px black border, weight 700, the recipe count in hand digits beside the name. Hover washes deep kraft; selected turns marker black with white text and tilts -2deg on hover.
- **Buy chip:** apricot wash with a 1.5px dashed burnt-orange border and burnt-orange text, smaller (0.92rem); not interactive.
- **Meta tag:** a quiet 1.5px brown-ink outline pill at 0.88rem.
- **Editor tag:** a black pill with white text and an x icon, inside a bordered field.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** butcher paper on kraft.
- **Shadow Strategy:** paper lift (see Elevation & Depth).
- **Border:** none; inner sections divide with 2px dashed pencil rules.
- **Internal Padding:** clamp(1.1rem, 3vw, 1.9rem) on the results panel, about 1.3rem on the ingredients and editor panels.

Recipes are never cards: they are rows on one paper sheet, the title in hand at 2.1rem with a pink underline on hover, the description and tags below, and a cardboard time tag at the end edge that straightens and grows slightly on hover.

### Inputs / Fields
- **Style:** fresh sheet, 2px marker-black border, 12px radius, faded-ink placeholder. The main search is 3.5rem tall at 1.2rem/600 with the search icon on the inline-start side. The recipe title field is set in the hand face at 2rem.
- **Focus:** no outline; a double ring of fresh sheet then marker black (3px + 3px).
- **Slider:** a 6px black track with an orange thumb ringed in black; the chosen number sits on a small cardboard tag in hand digits; the thumb scales 1.2 while dragged.

### Navigation
- **Style:** a marker-black bar across the top: the wordmark in hand lettering at 2.3rem in white with "the" in fluoro pink, nav links in cream at weight 800, and an underlined text language switch pushed to the inline end.
- **States:** hover lifts the link to a lighter black with white text; the current page is a marker-green sign with black text tilted -2deg.
- **Mobile:** below 640px the nav takes its own row and its four links spread edge to edge at 0.9rem; "New recipe" shrinks to its + icon so they fit at 375px.

### Pantry Sign (signature)
The heart of the stall: one cardboard sign per ingredient, hand-lettered at 1.6rem, at least 2.9rem tall. Tapping it presses it: the fill turns fluoro pink, a check icon appears before the name, its drop shadow turns fuchsia, and it pops (320ms: swings to three times its tilt the other way at 1.16 scale, settles back through 0.97). Hover straightens the sign and lifts it 2px at 1.04 scale on the overshoot curve; press squashes it to 0.95. Staples ("always on hand") are smaller paper signs in Assistant at 1rem/700, flat and untilted, disabled until edit mode, where every sign loses its fill and shows a dashed black outline.

### Count Stamp (signature)
A have/required count ("5/7") in hand digits at 1.9rem on a green (cookable) or orange (almost) block with the torn radius, tilted 3deg or -3deg, at the end edge of each result row. It stamps in (340ms: from 1.5 scale and transparent to rest, overshoot curve) and is keyed on its count, so every pantry change re-stamps it; the Cook now and Almost badges in the section heads and the jump pill re-stamp the same way. Below the title a row of 12px coverage dots shows each required ingredient: solid black for have, dashed burnt orange for need.

### Step Numbers
Method steps are numbered by 2.6rem cardboard squares in hand digits (1.8rem), alternating cuts and tilting -3deg and 3deg, beside 1.18rem body text.

### Snapshot (recipe photo)
A photo is a print taped to the stall: a fresh-white border (0.45rem, deeper at the bottom like an instant print), the high paper lift, a 2.2deg tilt and a strip of translucent masking tape across the top edge. On the recipe page it stands at the end side of the header (up to 22rem) and moves above the title on phones; recipe rows carry a small 5.5rem version at the start edge, tilting alternately and straightening on hover. Photos never appear in cook mode.

### Timer
Cooking times inside steps are inline pills (2px black border, fresh sheet, weight 800) with a stopwatch icon; tapping one starts a timer and the pill turns marker black with the countdown in tabular digits. Running timers stack in a tray at the bottom end corner as black torn-radius slabs with the countdown in hand digits at 1.9rem, the recipe and step label in cream, and +1 / x tools. When a timer runs out it turns shuk orange and wobbles (the one repeating motion in the app, and only until dismissed; off under reduced motion) while the phone beeps and buzzes.

### Shopping List
Rows on one paper panel like the recipe list: each item in hand lettering at 1.85rem behind a dashed burnt-orange ring (to buy). Ticking it fills the ring fluoro pink (now in your kitchen) and strikes the name through in pink. Bought items gather in a second, unlifted dashed panel below with a pink count badge. The nav tab carries an orange count badge of items still to buy.

### Cook Mode
A full-screen page without the top bar: exit, title and an Ingredients button across the top, a row of progress segments (pink for the current step), then a single step in Assistant at clamp(1.7rem, 5.2vw, 3rem) under a cardboard "step 3 of 7" tag, and two 4.4rem buttons at the bottom (next is the black slab). Next sits on the reading direction's forward side, so it is on the left in Hebrew. Ingredients open as a paper bottom sheet with tick-off rows.

## Do's and Don'ts

### Do:
- **Do** give every bright one job: fluoro pink (#ff3da5) for in your kitchen, marker green (#27c653) for ready to cook, shuk orange (#ff7a1a) for to buy.
- **Do** make the strongest action a marker-black slab (#1a1a1a) with white text and a 12px radius.
- **Do** build cardboard from a clipped ::before fill (one of the four cut polygons) plus a drop-shadow filter on the host, cycling cut and tilt by position.
- **Do** set every hand-lettered run with the "Hand Digits" face first in the stack, weight 800 and font-synthesis-weight off.
- **Do** keep reading text large: 18px body, 1.18rem steps at 1.65 line height and max 62ch, 1.08rem ingredient lines.
- **Do** divide content on paper with 2px dashed pencil rules (#c6aa7c) rather than boxes.
- **Do** write layout in logical properties so Hebrew RTL and English LTR share one stylesheet.
- **Do** keep motion between 150 and 350ms on ease-out (cubic-bezier(0.22, 1, 0.36, 1)), and switch off every animation and transition under prefers-reduced-motion.
- **Do** key count stamps on their values so a changed count re-stamps.

### Don't:
- **Don't** lay recipes out as a grid of white cards with one green accent; recipes are rows on a paper panel.
- **Don't** set ingredient lists, steps, descriptions, form fields or buttons in Gveret Levin.
- **Don't** let Gveret Levin render digits; its 7 and 9 read as Hebrew letters.
- **Don't** use pink, green or orange for generic success, warning, decoration or button fills.
- **Don't** draw cardboard as a plain or rounded rectangle, or shade it with a rectangular box-shadow.
- **Don't** use grey or black ambient shadows; shadows are warm brown or take the element's own colour.
- **Don't** use the overshoot curve (cubic-bezier(0.34, 1.56, 0.64, 1)) on anything but signs, time tags and stamps.
- **Don't** loop any animation or add ambient motion. The one exception is a timer that has run out: it wobbles until dismissed.
- **Don't** use a surface lighter than fresh sheet (#fffaf0); pure white appears only as text on marker black.
