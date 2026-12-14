---
name: lesson-deck
description: Build or update a PowerPoint lesson deck with the approved pptxgenjs build system (Five Pillars slide order, Station Zero recipes for Y9 Python), then render it to images and check it. Use when asked to make, build, update or fix a lesson deck, slides or PowerPoint for a lesson in this repo.
argument-hint: <unit, e.g. Y9_Python> <lesson number> [what to change]
---

# Lesson deck

Build or update the deck for `$ARGUMENTS`.

## Read first

- `_presentations/ppt-guidelines.md` — all of it; §9 is the approved build system (slide order,
  pillar icons, palette, fonts, ≥ 18 pt body, icon rules).
- For Y9 Python: `_presentations/Y9_Python/README.md` — files, slide order, the recipes in
  `sz_slides.cjs`, station state per chapter, and the **Rules and feedback log** (every rule
  there applies).
- The lesson's activity page and its MTP section, so the deck teaches exactly what Predict,
  Run and Investigate need, in the same order and with the same code.

## New unit: choose the look first

Before the first deck of a unit that has no theme yet (`ppt-guidelines.md` §9, "Unit theme variants"):

1. See what is taken: `python contact_sheet.py <one deck from each unit>.pptx --slides <a teaching slide>`
   (in `_presentations/`) and read every unit's entry in §9.
2. Write three themes, each with its **visual thesis** (§9: Google typefaces, palette, layout system, one
   signature device tied to the subject): one **safe** (the subject's own conventions), one **bold**, one
   **wildcard**. None reuses another unit's fonts, background hue or device, and none uses a **banned look**.
   Check each palette against the Readability standard before building.
3. Build each as a two-slide preview in the scratchpad: the cover and one real teaching slide from Lesson 1, with
   the Y9 kit (`createDeck({ palette, fonts, light })`) or a copy of the nearest unit kit. Install the fonts for
   the render (copy a unit's `install_fonts.ps1`). Run `audit_readability.py` on each.
4. Put the three on one contact sheet with the existing units' slides from step 1, show Nick, and build what he
   picks (or mixes). Record the theme and its thesis as a new entry in §9.

## Build

- **Plan around the pictures:** before writing the slide list, sort the pictures the lesson has into usable and
  not usable (§9, "Plan around the pictures") and plan the slides around the usable ones; draw a diagram in the
  build script where there is none, never a stock picture of something nearby.
- New lesson: copy the latest `build_L<n>.cjs` to `build_L<n+1>.cjs`; change the output name,
  footer, `createDeck({ station: 'L<n+1>' })` and content; keep the slide order. One recipe call
  per slide, with speaker notes. Draw by hand only when no recipe fits, using `sz_kit.cjs`
  parts (`varBox`, `codePanel`, `terminal`, `badge`, `arrow`).
- Y10 BTEC Component 1: read `_presentations/Y10_BTEC_CDM/README.md` and `Y10/CLAUDE.md`; copy
  `build_template.cjs` to `build_L<n>.cjs`, keep only the recipes the lesson needs, and send Nick the
  "Images to supply" list the build prints before filling the slides. One deck per lesson, even in a
  double.
- Other units: follow §9 of `ppt-guidelines.md` and copy the nearest existing build script.
- **ISYS (I Say, You Say), every lesson:** pick 1–3 key terms, definitions or short rules
  (`ppt-guidelines.md` §10), each side 1–4 words, and call `K.isys(slide, { term, fact, say })` on
  each slide where the moment happens. Word them the same on every slide and on the activity page.
  The term is the exam keyword (Computing: the J277 glossary in the Question-Engine repo), the fact a
  plain definition of what it **is**, at the students' reading age. Read both questions aloud
  ("What is *fact*?" → term, "What does *term* mean?" → fact); if either is not a natural question
  with one answer (a verb or clause fact, an ambiguous one), pass `check:` / `reverse:` questions.
  Show Nick each phrase with its Check and Reverse questions before building if he hasn't chosen them.
- Build: `node build_L<n>.cjs` in the unit folder (needs `npm install -g pptxgenjs`). If it
  can't save, the deck is open in PowerPoint: ask the user to close it.

## Check

- Render: `soffice --headless --convert-to pdf <deck>.pptx`, then turn pages into images
  (`pdftoppm -png -r 80`, or Python `pypdfium2`) and look at every slide.
- **The look** (§9 "Checking the look", "Banned looks"): `python contact_sheet.py <deck>.pptx` first, and look
  at the whole deck at once: layouts change with the job (no run of one slide repeated), every title readable at
  thumbnail size, the unit's signature device on every slide, nothing centred but the cover. `audit_load.py`
  flags `same` and `centred`, `audit_readability.py` flags `generic` fonts (expected on Y9 Python only) and
  `leak` (TODO, FILL IN, `undefined` left on a slide). Fix each or say why it stays.
- Check against the feedback log: whole lines of code, labels right beside what they label,
  ≤ 3 text areas, no split attention, no redundancy (nothing on screen that you will say), story
  only on title / story-so-far / chapter cards / plenary, damage only in the frame.
- **Expertise reversal:** check the support against what the class already knows (the MTP and
  earlier decks). No full worked example, labels or step prompts for anything taught and secured in
  an earlier lesson; keep them for what is new. See `ppt-guidelines.md` §5.
- **Cognitive load pass (every deck, before publishing; Nick, 2026-12-13):** follow "Checking a deck" in
  `ppt-guidelines.md` §5. First `python audit_load.py <deck>.pptx --table --detail` (in `_presentations/`): fix each
  flag or say why it stays. Then the judgement checklist, slide by slide on the render (one idea, short points,
  signalling, picture, modality, redundancy, segmenting, worked example then problem, expertise reversal, define
  before use, coherence). Too much for one slide → split it, don't shrink it. Report the flags and what the pass changed.
- **Define before use:** read the slides in order. No technical term or concept appears on a slide
  (labels, prompts, hinge options, task steps) before the slide that introduces or defines it. The
  lesson-question slide may pose it; speaker notes don't count. Move the defining slide earlier, or
  reword the earlier slide in plain words.
- **Hinge questions:** vary the right letter (Y10 `choice` needs `answer:`; never mostly A), make
  the options the categories just taught, and use a fresh example, not the one on the teaching slide.
- **Y10 Recap & Recall:** four questions from four different earlier lessons (at least two from a
  while ago), four options each, and no question that gives its answer away: read each question
  for the answer itself or a word from its definition ("the main group…" → primary). See
  `Y10/CLAUDE.md`.
- **ISYS:** the phrase and dot are on the ISYS slides only (bottom right, by the slide number) and overlap
  nothing; the hidden ISYS slide (render the hidden slides with `DECK_SHOW_HIDDEN=1`) lists every phrase, on a
  slide of its own: with `createDeck({ hub })` the hub setup steps are a separate hidden slide before it;
  each phrase is worded the same everywhere it appears in the deck and on the page; the Check and
  Reverse lines read naturally.
- Y10 decks: check in PowerPoint itself with `render_slides.ps1` (the README says how).
- Fix and rebuild until clean. Report the slide list (number · recipe · one-line purpose).

## Publish (any unit with a `publish_to_drive.cjs`: Y10 BTEC, Y9 Python, Y8 Data Representation)

Once the deck is clean, run `node publish_to_drive.cjs L<n>_<Name>.pptx` in the unit folder
(`_presentations/Y10_BTEC_CDM/`, `_presentations/Y9_Python/` or `_presentations/Y8_Data_Representation/`). It rebuilds the deck from its builder, then uploads it (and its `resources/<deck name>/`) to the unit's
Drive folder as Google Slides (Y9 and Y8 also record it in `lesson-slides.json`). Report the Slides and folder links it prints. If it says the OAuth
client is missing, point the user to "Publishing to Drive" in `Y10_BTEC_CDM/README.md`.

If the user gives feedback on a deck, also run `/log-feedback`.
