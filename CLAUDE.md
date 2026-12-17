# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Interactive Computing Education Platform — a static web hub serving self-contained HTML activities for UK secondary school students (Computing Y7, Y8, Y9, Y11, Y13, plus some Religious Studies). Hosted on GitHub Pages. No runtime dependencies and no build step; npm is only used for the tests.

## Architecture

- **`index.html`** — Hub page that fetches `activities.json` and `meta.json` to render activity cards grouped by year, topic and lesson. Its **📡 Live** button (`hub-live.js`, tested by `hub-live.test.js` + `tests/live-view.spec.js`) shows, for one hub-made assignment in any of the teacher's classes, each student's score and task, a leaderboard (a board per game, plus a Top 10 by score for every assignment) and the most improved students (`mostImproved`: places climbed from each student's usual place, averaged over the 2 earlier lessons they have a score in, top half only), checking Drive every 20 s. For an assignment linking to Y9 Python L7 it also shows **🚀 Rescue ship docks at [time]**, which writes the time into the assignment's description; the page reads it with `Classroom.watchCourseWork` and plays its ending then (Station Zero's end of lesson; set it ~5 min before the bell). On a Think Town assignment (Y7) it also relays anonymous **ghosts** (`hub-ghosts.js`, tested by `hub-ghosts.test.js`; plan in `Knowledge Base/project_think_town_ghosts_plan.md`): one file per class in the teacher's Drive, made and shared with the class's Classroom group by itself (the hub's `drive.file` scope), holds each player's square, character and colour, which students' pages read with `Classroom.watchGhosts` (by the ID the hub writes into the assignment's description, else by search); closing the Live view empties it, and it must fail silently. Each page reports how its last read went (`ttG` live field), and the Leaderboard shows the counts as a **Ghost check**, on Think Town assignments only (only those reach `hub-ghosts.js`). Esc closes it, and closing it syncs grades (`syncGrades('changed')`), so the lesson's scores reach Classroom's drafts straight away. The Leaderboard's **Reveal most improved** button (for the end of the lesson) shows the top candidate's name, no numbers, in its own violet (`--lv-mi`) and marks their row. When the linked page's checkers module exports unlock words (`UNLOCK = { 2: 'word' }`, or Y7's `UNLOCK_WORDS`, Part 2), the Leaderboard has a **Show Part n word** button for each (above the board), which puts the word above the board until clicked again; on Progress the same button sits in the toolbar and shows the word itself (`unlockWords` in `hub-live.js`; read from the page itself, so never copy them elsewhere; must fail silently). The eye button on a Progress card hides a student (anxiety) from the whole Live view: Progress, every board, Most improved and the reveal; the list is kept in localStorage `oga_live_hidden`, by Drive permission ID, so it covers every class, and only the header's Hidden button opens it (with their progress, and Show again). **`index.html?demo`** (`hub-demo.js`, `tests/hub-demo.spec.js`) signs in as a made-up teacher with three made-up classes whose lesson moves on as you watch (`?demo=45`: 45 minutes in); it answers every Google request itself, refuses anything that would change Classroom, and keeps its storage under an `oga_demo:` prefix It takes the look of the lesson it is watching: the linked page's year theme and topic accent from `shared.css` (imported into the hub as a CSS layer), or a skin of its own (`SKINS` in `hub-live.js` + `#live-panel[data-skin]` in `index.html`: Station Zero for Y9 Python, the forensic workstation for Y9 Digital Forensics, Think Town's pop-art look for Y7 Computational Thinking)
  **Score history** (`hub-history.js`, tested by `hub-history.test.js`; plan and DPIA in `Knowledge Base/project_assessment_history_plan.md`): after the sign-in grade sync, an opted-in teacher's hub POSTs anonymous score snapshots (no names or IDs, date only, shuffled) to an Apps Script web app bound to the trust Sheet (`COLLECTOR_URL`; `_teacher/assessment-collector/`, deployed by the data owner, a named person), with the teacher's Google ID token, which the script checks with Google. Only an opted-in teacher's sign-in asks for the ID token (localStorage `oga_hist_idtoken` → `response_type: 'token id_token'` + nonce); everyone else's sign-in is unchanged. Pilot: Outwood Grange only (`SCHOOLS` in `hub-history.js` and `CONFIG.schools` in the collector, both `['grange.outwood.com']`; `['outwood.com']` rolls it out to the trust once the DPIA is signed off). Assignments posted before 24 Oct 2026 (before pages saved their score on the evidence file) send the Classroom grade for any submission whose file has no score (`classroomScores`). It does nothing while `COLLECTOR_URL` is empty, never runs in `?demo`, and must fail silently: it may never interrupt the hub or an assessment. Assessment pages put the version sat on the evidence file with `setLive({ ver })`. The collector also equates older versions to the current one (versions sat by 100+), builds **suggested grades** (a **Grades** tab: every version of a test on one scale, the unit's classwork as the anchor, cut at the national GCSE maths %s in `CONFIG.gradeCumulative`; the hub's ⚙ **Suggested grades for this class** puts names to them in the teacher's browser, never in the Live view; its **Overall grade** combines a class's hub assessments and work marked in Classroom by curriculum strand, weighted in `grade-weights.json`) and keeps each school's **bands**: a page with `<meta name="classroom-id-token">` (Y9 Python L7) signs the student in with an ID token too and asks `Classroom.cohortBands(work, ver)` for the scores of their school's top 10% / quarter / half (60+ sittings), never sending the student's score; the hub ⚙ switch "Show students their place in the school" posts links with `&cohort=off`
  The topic box defaults to **Automatic** (`hub-topics.js`, tested by `hub-topics.test.js` + `tests/hub-topics.spec.js`): a unit's first lesson is posted under a Classroom topic named after the hub topic (created if the class hasn't got it); later pages go under that unit's topic if it exists, else the topic of the class's last assignment. A topic picked by hand applies to the next post only
- **`Y7/` … `Y13/`, `RS/`** — Activity folders: `<Year>/<Topic>/[L<n>_Lesson/]file.html`. `Demo/` and `Animations/` hold teacher demos
- **`activities.json`** / **`meta.json`** — Rebuilt by `.github/workflows/build-manifest.yml` (from each page's `<!-- ACTIVITY -->` block) in a `[skip ci]` commit after every push to main; never edit them by hand
- **`.github/workflows/test.yml`** — Runs Vitest and Playwright (6 parallel runners, balanced by `.github/scripts/shard-tests.mjs`: add a new test of 15 s+ to its `slow-tests.json`; only the deploy step queues behind an earlier push), then deploys to GitHub Pages only if both pass. `_presentations/` and `Knowledge Base/` are left out of the published site, so no page may load a file from them
- **Lesson slides on Classroom posts** — the manifest build gives the first page in each lesson folder a `slides` ID, and the hub's Assign button attaches that Google Slides deck to the post. IDs come from `_presentations/lesson-slides.json` (Y9 Python's, Y8 Data Representation's, Y9 Creative Media's, Y7 Computational Thinking's and Y11 J277 Revision's `publish_to_drive.cjs` add their decks; add a line by hand when any other deck goes on Drive; `lesson-slides.test.js` checks each folder exists) and from Y10's `drive.json`
- **`_templates/`** — Starter pages (see Adding a New Activity). **`_teacher/`** — teacher-only tools (setup page, unit guide, Apps Script rescoring). **`_presentations/`** — PowerPoint decks and their build scripts (Y10, Y9 Python, Y8 Data Representation, Y9 Creative Media, Y7 Computational Thinking and Y11 J277 Revision decks are also published to Drive as Google Slides by each unit's `publish_to_drive.cjs`, which shares `drive_publish.cjs`). **`_drafts/`** — work in progress and story/crew image sources. **`Knowledge Base/`** — specs, MTPs (`project_*_mtp.md`) and reference material

### Shared files

Reached by relative path: `../../` from a topic-level page, `../../../` from a lesson-level page.

| File | Purpose | Used by |
|------|---------|---------|
| `shared.css` | Reset, year-group themes (`data-year`), topic accents (`data-topic`), `ac-*` utility classes and animations | Pages built from templates |
| `classroom.js` | Google Classroom sign-in, grade submission, work evidence, teacher mode; sets `data-year`/`data-topic` | Every graded activity |
| `activity-ui.js` | `window.ActivityUI`: completion celebrations, reduced-motion-safe animation, `.ac-toast` | Every graded activity |
| `error-reporter.js` | Shows unexpected page errors in a footer panel (no dev console on student PCs); `window.ErrorReporter?.report(source, err)`. Load as a plain `<script>` **before** `activity-ui.js`. Never reports mistakes in student Python | Opt-in: Y8 + PRIMM templates, Y8 Python Unit 1 |
| `theme-toggle.js` | Light/dark switch: load as a plain `<script>` in `<head>`; sets `html[data-theme]` (dark by default, localStorage `ac-theme`, `?theme=` override). Each page supplies its light palette under `html[data-theme="light"]` (on `body` too, since shared.css re-sets `--code-bg`/`--muted` there) | PRIMM Y8 + Station Zero templates, Y8 Unit 1 PRIMM lessons, Y9 Python |
| `pyodide-runner.js` + `pyodide/` | Runs Python in the browser (`runPython`, `preload`) from the local Pyodide copy | Python and pseudocode pages |
| `code-editor.js` | Python editor widget (`setupEditors`, `runCode`, `setEditorOutput`, `replayRun`) with opt-in `errorHints`, `memoryView`, `stepThrough` | Python pages, PRIMM lessons |
| `python-error-hints.js` | Year-8-friendly error explanations; imported only by `code-editor.js` | (indirect) |
| `pseudocode-transpiler.js` / `pseudocode-editor.js` | OCR pseudocode → Python (procedural subset, file I/O, classes) and its editor (a fork of `code-editor.js`) | Pseudocode pages only |
| `turtle-canvas.js` | Python's `turtle` in the browser: installs a `turtle` module in Pyodide that records every line drawn (`turtleReady`, `readDrawing`), and `attachTurtle(ta)` adds a screen that draws in step with the step-through replay (`code-editor.js`'s `exec-start` / `exec-step` / `exec-done` events). It takes the output panel's place when the code has no `print`/`input`, and sits under the editor row when it has, or when a run prints or fails | Y9 Python L4 |
| `psd-reader.js` | Reads a Photoshop .psd's layers in the browser (`readPsd`): canvas, layers top first, text (words, fonts, sizes, colours), masks (share of the canvas shown), fills, adjustments (Color Lookup preset), enabled layer styles, blend mode, clipping, XMP IDs. Pure, no pixels; `PsdError` messages are student-friendly. Tested by `psd-reader.test.js` on cut-down real school files in `tests/fixtures/psd/` (`shrink_psd.py` makes them) | Y9 Creative Media L1 (Task 5, Check your cover) (planned: L4, L5) |
| `Y8/Data_Representation/data-rush.js` + `data-rush-questions.js` | The unit's one Rush game (Carry, Hex, Logic, Pixel, Sound Rush): `mountRush(host, { ...RUSH, activityTitle, chip, onRunEnd })` builds the menu, game and game-over screens with their own styles. Each question is answered the way its type needs (`answerMode`): typed, a button per answer (gate names, bigger/smaller, which picture: Pixel Rush draws pictures with a colour key, as in L5) or the sum's columns (adding, as in Carry Rush). Saves the best, streak, runs and badges under the lesson's key, puts the best in the header chip and the evidence, and sends it to the Live view as one board per game. Solo runs only; each run's seed is on `#rush` as `data-seed`. The questions, pools, timing, scoring, ranks and badges are pure functions in `data-rush-questions.js` (tested by `data-rush-questions.test.js`); a lesson's `checkers.js` exports only `RUSH` = { name, key, blurb, ranks, levels }, the levels saying which topics join in and when. A new lesson gets its game by adding a `RUSH` and a 🎮 tab with `<div id="rush-host">`. `tests/helpers/rushHelpers.js` starts a run and answers its questions | Y8 Data Representation L2–L6 |
| `Y11/J277_Revision/exam-room.js` + `exam-room-marking.js` + `exam-room.css` | The Y11 J277 revision engine ("Exam Room"): `mountExamRoom({ ...DATA, storageKey, title })` draws a lesson's data-only `checkers.js` (`CHUNKS`: a tab per pool of knowledge, a warm-up whose knowledge cards show after a check, then exam questions opened by it, with the cards folded away until a first go; a last chunk `combines` pools) as sheets of exam paper and marks them like the mark scheme (ticks, NE/TV notes, the scheme shown after a check, each written part tagged `open: false` or, for a scheme's "e.g." list, `open: { category, fit }`, where an unknown answer is amber NR (not recognised, 0 marks) instead of a cross and goes to the flag's AI by itself, using no flag (4 a tab; at most 2 open-list parts a tab), "You needed" links to the card, first-go exam mark, spec-check RAG). Kinds: tick, grid, gaps, pairs, table, short, explain, marker, slips. Once every question is done, the ★ **Exam Rush** tab (`exam-rush.js` + pure `exam-rush-items.js`) opens: quick-fire 1-mark items from the lesson (plus its `RUSH` extras and earlier lessons in `series.js`), 3 lives, the "Exam Rush" Live board; a lost mark on a written answer can be flagged ("I think this deserves a mark", 3 a lesson: Gemini on Vertex AI via `_teacher/mark-flag/`, reading the published `mark-schemes.json`; a "yes" gives the mark; built but **off** while `FLAG_URL` in `flag-config.js` is empty; programming and SQL never, they are marked by running them; plan `Knowledge Base/project_mark_flag_plan.md`); marking is pure and tested in `exam-room-marking.test.js`. Mark points keep the OCR scheme's **bold** (a `key` rule: concept needed) and __underlined__ (exact words) markup, and each refusal cites its scheme line (`src`) or is `'ours'` (never NE/TV); read schemes with `_teacher/j277-mark-schemes/ms_format.py`, not pdftotext. Plan and question types: `Knowledge Base/project_y11_j277_revision_plan.md` | Y11 J277 revision lessons |
| `watch-it.js` | "▶ Watch it" walkthroughs for a software step card: `WatchIt.mount({ list, grid, clips, start, draw, … })` plays short looping animations of a page's own drawing of the app (cursor, clicks, drags, keys, captions, the step lit up on the card) under each subgoal heading; never taller than the window, at most 720 px wide, and in a window under 1000 px (beside the app on half the screen) it zooms in and follows the cursor. Make them with `/watch-it` | Y9 Creative Media L1 (Task 3, Photoshop) |
| `fonts/<family>.css` + `fonts/<family>/` | Self-hosted web fonts: one stylesheet of `@font-face` rules per family, its `.woff2` files and its licence. Link it in `<head>`: `<link rel="stylesheet" href="../../fonts/outfit.css">` | Pages that want a non-system font (now: Baloo 2, Comic Neue, Fredoka, Outfit) |

These are the only files an activity may reference. They are allowed because activities are always served from the hub/GitHub Pages, and the presentation files degrade gracefully when absent (call them with `?.`).

## Running and testing locally

- **Node version:** 26 (LTS), set in `.nvmrc`. CI's `setup-node` reads it (`ci-config.test.js` fails on a hard-coded `node-version:`), so change the version there and nowhere else.
- **Static pages:** open the HTML file directly.
- **Python, pseudocode and module pages** need a server (ES modules and Pyodide don't load from `file://`): `node test-server.mjs` → http://localhost:3000.
- **Unit tests (Vitest, seconds):** `npm run test:unit`. Covers each page's `checkers.js`, the transpiler, error hints, `activity-dependencies.test.js` (every graded page loads `classroom.js` + `activity-ui.js`, loads nothing from another site, and every `fonts/` link exists) and `primm-templates.test.js` (the Y8 and Y9 PRIMM templates keep one module script).
- **E2E (Playwright, slow):** run one spec at a time, `npx playwright test tests/<name>.spec.js`. The suite is CPU-bound because every Python page boots Pyodide; open `stepThrough` pages with `?step=off` unless the test is about stepping.
- **Every new activity with code checks gets three test files:** `checkers.js` (pure exported functions, no DOM) + `checkers.test.js` beside the page, and a lean UI-wiring spec in `tests/` that uses `tests/helpers/activityHelpers.js`. Checker permutations belong in Vitest, not Playwright. `tests/classroom.spec.js` covers `classroom.js` once; don't repeat it per activity.

## Folder Structure

Activities can live at two depths:

```
Y8/Python/Spot_the_Error.html                 ← topic-level (no lesson grouping)
Y8/Python/L1_Variables/1_Spot_the_Error.html  ← lesson-level (grouped under "Lesson 1 — Variables")
```

Lesson folders must start with `L<number>` (e.g. `L1`, `L02`, `L1_Variables`). The hub shows them as subheadings within the topic. One letter may follow the number for an in-between lesson, e.g. `L4R_Revision` → "Lesson 4R", sorted straight after Lesson 4 (`lesson_suffix` in `activities.json`). Courses numbered week.lesson use `L<week>.<lesson>_Name`, e.g. `L1.2_Know_Your_Audience` → "Lesson 1.2" (Y10 BTEC).

**Naming new folders and files:** use underscores, not spaces (`Digital_Forensics`, `L3_While_Loops`). Existing folders with spaces or spec numbers (`Y11/1.3 Networks`) keep their names, because their URLs are posted in Classroom (`classroom.js` strips the spec number when it derives `data-topic`). Number pages in a lesson folder in teaching order (`1_Wake_Up_PRIMM.html`). A lesson folder with one checked page uses `checkers.js`; with several, `checkers_<page>.js` each.

## Adding a New Activity

The `/new-activity` skill does all of this.

1. Copy a template from `_templates/` into the right folder:
   - General: `Y8.html` (Y7–Y9), `Y11.html` (Y11, Y13) · OCR pseudocode: `Pseudocode_Y11.html` · RS: `RS_*.html`
   - Y10 BTEC: `BTEC_Y10.html` + `BTEC_Y10_checkers.js` (lesson-level `../../../`; see `Y10/CLAUDE.md`)
   - Y11 J277 revision (exam questions): `J277_Revision_Y11.html` + `J277_Revision_checkers.js` (lesson-level, in `Y11/J277_Revision/L<n>_Name/`; plan in `Knowledge Base/project_y11_j277_revision_plan.md`)
   - PRIMM Python lesson: `PRIMM_Python_Y8.html`, `PRIMM_Python_Y9.html`, or `PRIMM_Python_Y9_StationZero.html` for the Y9 story chapters (`/new-chapter`)
2. Fix the shared-file paths for the folder depth (templates assume one depth; PRIMM templates are lesson-level `../../../`, the others topic-level `../../`).
3. Fill in the `<!-- ACTIVITY -->` block at the top:
   ```html
   <!-- ACTIVITY
   title:  Activity Title
   type:   Practice or Challenge
   stars:  1-4
   desc:   Short description for the hub card
   color:  teal|amber|red|green|blue|cyan|purple|indigo
   -->
   ```
   Keep `ACTIVITY_TITLE` in the script identical to `title:`. `color:` is required but unused: the hub colours cards by topic. An optional `hidden: <why>` line keeps a replaced page off the hub while its Classroom links still work.
4. Replace every `FILL IN` / `TODO` placeholder; update `TASK_COUNT` to match the tasks.
5. Add the tests (see Running and testing locally).
6. Push to main — the workflow rebuilds `activities.json` and `meta.json`.

## Adding a font

Any font with an open licence may be self-hosted: SIL Open Font License (OFL), Apache 2.0 or the Ubuntu Font Licence, which between them cover every Google Fonts family (check the licence file anyway). Never self-host a commercial font, or one whose licence forbids web embedding.

1. Download the **Latin** `.woff2` files from Google Fonts (one file per style for a variable font; otherwise one per weight/style the page uses) and the family's licence (`ofl/<family>/OFL.txt` in github.com/google/fonts). Keep files to Latin, so each is ~20–35 KB.
2. Put them in `fonts/<family>/` (lower-case, hyphens: `fonts/baloo-2/`) with the licence beside them. The licence must stay with the files.
3. Write `fonts/<family>.css`: one `@font-face` per file with `font-display: swap`, the weight range it covers, and a comment naming the licence. Copy `fonts/comic-neue.css`.
4. In the page, link that stylesheet and use the font with a system fallback after it: `font-family: 'Outfit', 'Segoe UI', sans-serif;`.

## Moving an Activity

Links to activities are already posted in Google Classroom, so a moved activity must keep working at its old URL. The `/move-activity` skill does all of this.

1. `git mv` the HTML (and any `checkers.js` / tests beside it) to the new folder; fix test imports and URLs.
2. Leave a redirect stub at the old path (see `Y9/Databases/Criminal_Database_Investigation.html`). It must contain a `<!-- REDIRECT` comment so the manifest build skips it, and it forwards with `location.replace(newPath + location.search + location.hash)` so `?courseId=…` survives. Add the move to `MOVES` in `tests/redirect-stubs.spec.js`.
3. Add `<meta name="classroom-former-path" content="Y9/Old_Topic/File.html">` to the moved page's `<head>`. `classroom.js` matches Classroom assignments by link URL, so without it, grades from assignments posted with the old link would not be submitted.
4. localStorage progress is per-origin, so it carries over by itself.

## PRIMM Python lessons

Details of the PRIMM templates and the editor's trial features (`errorHints`, `memoryView`, `stepThrough`, teacher-gated skip/reset, Investigate tick-lists and scoring) are in `_templates/CLAUDE.md`; the Station Zero story layer for Y9 Python is in `Y9/Python/CLAUDE.md`. **Read the relevant one before building or changing a PRIMM lesson, a PRIMM template, or `code-editor.js`.**

- **When you change PRIMM logic or markup in one template, make the same change in the others** (`PRIMM_Python_Y8.html`, `PRIMM_Python_Y9.html`, `PRIMM_Python_Y9_StationZero.html`). `primm-templates.test.js` fails if the Y8 and Y9 module scripts differ; the Station Zero one is checked by hand.
- `errorHints` is opt-in; leave it **off for assessments**, where scaffolding the fix would undermine the task.
- Unit plans: `Knowledge Base/project_y8_python_unit1_mtp.md`, `Knowledge Base/project_y9_python_mtp.md`. Lesson decks: `_presentations/` (`/lesson-deck`).

## Year-Group Themes (shared.css)

`classroom.js` sets `data-year` and `data-topic` on `<body>` at load time from the URL path (e.g. `Y11/1.6 Legislation/file.html` → `data-year="11" data-topic="Legislation"`). **Do not set these attributes manually** in new activities. Explicit attributes on `<body>` still take precedence, so older activities are unaffected.

To add a new topic accent, append a `[data-year="…"][data-topic="…"]` rule to `shared.css`. Use its `ac-*` utility classes (buttons, banner, toast, progress bar, code block, `.sr-only`) and animations instead of re-implementing them inline.

## OCR Pseudocode Activities

Start from `_templates/Pseudocode_Y11.html`; it wires up `pseudocode-editor.js`. Its `// ── Mark scheme conventions (OCR J277)` block holds the marking conventions.

- Import from `../../pseudocode-editor.js` (topic-level) or `../../../pseudocode-editor.js` (lesson-level)
- Call `setupEditors('.pseudocode-textarea')` once on load, after any saved-state restore
- Call `preload()` from `pyodide-runner.js` so Pyodide is warm before the first Run click
- Use `runPseudocode(editorEl)` in Run button handlers; check `r.ok` before calling `markDone`
- Call `window.Classroom?.submitGrade(pct, ACTIVITY_TITLE)` inside `markDone` as usual

## Key Conventions

- **Self-contained logic**: each activity's HTML, questions and JS stay inline (plus its own `checkers.js`); the shared files above are the only other files it may reference
- **No external files**: no CDN scripts, stylesheets, fonts or third-party libraries (`activity-dependencies.test.js` fails on any `http(s)://` resource). One exception: school-only Google Drive video, embedded as `drive.google.com/file/d/<id>/preview` with an "Open in Drive" `/view` link beside it (the test enforces both; details in `Y10/CLAUDE.md`)
- **Fonts**: pick a system font stack (`'Segoe UI', system-ui, sans-serif`; `'Cascadia Mono', Consolas, monospace`) or a self-hosted font from `fonts/`, and always end with a system fallback. To add a font, see **Adding a font** below
- **Vanilla JS only**: no frameworks; direct DOM manipulation
- **Hub security** (`Knowledge Base/project_security_hardening.md`): `index.html` has a `<meta>` Content-Security-Policy, so a new Google API or other site the hub calls must be added to its `connect-src` (`tests/hub-security.spec.js` fails on any blocked request); anything a student can write (evidence-file `appProperties`, names) goes through `esc()` before `innerHTML`; the hub refuses to run in a frame; sign-in sends a `state` that `oauth-callback.html` checks
- **Files/folders starting with `_`** are excluded from the manifest (`_drafts/` for WIP, `_templates/` for starters)
- **Folder structure determines metadata**: `Y8/` → "Year 8", topic folder → topic label, `L<n>_Name` → lesson subheading
- **Hub colours**: cards are coloured by topic. Programming topics (folder names matching `python|algorithm|oop|programming|pseudocode|sandbox`) always get a shade of blue; other topics take the next non-blue colour
- **Before finishing an activity**, run `/audit-activity <page>`: it checks these rules plus the house style for scoring, feedback and question design

## Mandatory: Grade submission and work evidence

Every activity **must** call `window.Classroom?.submitGrade(percent, activityName)` whenever a student completes a task — not just at the very end. This single call uploads a **work evidence snapshot** (an HTML report of the student's answers, code and choices) to the student's Google Drive and attaches it to their submission. The file is updated in place, so there is always exactly one attachment.

The score travels on that file as `appProperties.ogaScore` (plus `ogaCourse`/`ogaWork`/`ogaSub`). When a teacher signs in on the hub, presses Sync or closes the Live view, `syncGrades()` in `index.html` reads it and writes the draft grade with the teacher's own token. This works because the hub created the assignment with the same OAuth client. There is no grade proxy or per-teacher setup, so only assignments made with the hub's Assign button get grades.

### Rules for calling `submitGrade`

- Call it inside `markDone()` (or equivalent) with the **current percentage**, not only in `allComplete()`:
  ```js
  const pct = Math.round(completed.filter(Boolean).length / TASK_COUNT * 100);
  window.Classroom?.submitGrade(pct, ACTIVITY_TITLE);
  ```
- The `activityName` string becomes the evidence file name — use the same string throughout the activity.
- `submitGrade` is a no-op without a `?courseId=` param, so it is safe to call unconditionally.
- **Score each part, not only each task:** in a task with several parts (steps, questions, an N-in-a-row chain), every part right adds its share of the task and calls `submitGrade` with the new % straight away (`markPart(i, share)` in `_templates/Y8.html` and `Y11.html`; Y8 Data Representation pages keep it in `state.best`). The share never goes down: a chain restarted by a wrong answer keeps its best run, and a "Try for Gold" retry keeps the finished task's share. The first-attempt 20% stays whole-task only.
- Activities with custom scoring (weighted tasks, the 80 % completion + 20 % first-attempt mastery split in the general templates, PRIMM's `calcScore`) pass the real calculated percentage.
- Do **not** call `submitGrade` from inside `allComplete()` — `markDone` already fires it for the last task. Calling it twice wastes a Drive upload.

### Handing in a file (optional)

`window.Classroom?.attachFile(file, name, onProgress)` uploads a file the student picked (a Photoshop .psd) to their Drive with a resumable upload and attaches it to the submission **after** the work evidence (the hub's score history reads the first attached file). Re-uploading under the same `name` replaces it in place. It never throws: it resolves `{ ok }` or `{ ok: false, reason }` (`turned-in`, `signed-out`, …) for the page to explain. Used by Y9 Creative Media L1's Task 5 (Check your cover).

### Reading an earlier page's answers (optional)

`window.Classroom?.submitResults(obj, name)` saves a small JSON file in the student's Drive and `fetchResults(name)` reads it back on any computer. `readEvidence(activityName)` returns their work evidence for another activity as plain text, or null; it never throws. Y9 Creative Media L2 uses both to find the artist made in L1 (`findArtist`).

### Live fields (optional)

`window.Classroom?.setLive?.({ task: '3/5' }, ACTIVITY_TITLE)` puts small fields on the evidence file (as `ogaL<key>` appProperties) for the hub's Live view. They never change the grade. Call it just **before** `submitGrade` so both go in one upload; on its own it uploads at most once every 20 s. Known keys: `task` (tasks done, shown on each student's card; at `n/n` the card says **✓ Done** in green, and at 100% **★ 100% perfect** in gold; once they are on the end-of-lesson game, its score and place replace the progress bar and the chip shows their %; a page that doesn't send `task` only shows as finished at 100% or with a game score), `board` + `boardLabel` (a game's best score; the hub ranks each label separately, e.g. `'Breach Defence X7'` for a class challenge code; highest wins), and `boardUnit: 'ms'` for a time where lowest wins. Every extension game sends its best this way: the Y8 Data Representation Rush games (one board each, e.g. `'Hex Rush'`) and Breach Defence (Y9 Searching the Computer) after every scoring answer, so the board moves during a run (the run's score once it beats the student's best), and Rapid Response Unit (Y9 Criminal Database, a time) when a run ends.

### The evidence report

`classroom.js` scrapes the live DOM for answers (text inputs, textareas, radio choices, `.code-checker` code, visible pass/fail) 2 s after the last `submitGrade` call. Standard `.q-card` / `.code-checker` / `.card`/`.mc-option` layouts need nothing extra; for custom layouts, put each answer inside a container with a visible heading or label so the scraper can name the question.

## Git

- `pull.rebase` is on for this repo: the manifest bot commits after every push, and rebasing keeps history free of "Merge branch 'main'" commits. `/deploy` runs the related tests, commits, rebases, pushes and watches the deploy.
- `.claude/skills/` is committed (project skills: `/new-lesson`, `/new-activity`, `/new-chapter`, `/audit-activity`, `/move-activity`, `/test-page`, `/deploy`, `/lesson-deck`, `/log-feedback`, `/story-stills`, `/artist-bank`, `/find-images`, `/add-clip`, `/watch-it`); the rest of `.claude/` is personal and ignored.
