---
name: watch-it
description: Make "▶ Watch it" walkthroughs for a software step card (Photoshop, Premiere Pro, any app): short looping animations, under each subgoal heading, of a drawn copy of the app where a cursor clicks, drags and types through the steps, played by the shared watch-it.js. Measured from Nick's screen recordings of the school PCs. Use when asked to make, add, fix or extend Watch it clips, step-by-step animations, GIF-style demos or walkthroughs of software steps on a lesson page.
argument-hint: <page> [step group ...]
---

# "▶ Watch it" walkthroughs

Nick's model (2026-12-04): students follow a software step card on the hub page, and each subgoal heading
has a **▶ Watch it** button that plays that group of steps, like a short GIF, right under the heading. It is
a **drawing** of the app in HTML (never a screenshot, a screen recording or a video), so it is small, sharp at
any size, and shows the student's own artist name. The first set: Y9 Creative Media L1, Task 3 (Photoshop 2024).
Copy from it: `Y9/Creative_Media/L1_What_Is_Creative_Media/1_What_Is_Creative_Media.html`, the
`Task 3: "Watch it" walkthroughs` script and the `.psw` styles.

`$ARGUMENTS`: the page, and optionally which step groups to do. Work from the repo root.

## How it fits together

- **`watch-it.js`** (shared file, repo root): the player. It sizes the drawing, moves the cursor, shows click
  rings, drag trails and key caps, writes the caption ("Step n …"), lights up the step on the card, and has
  Back / Play / Forward and the zoom button. **Don't copy any of it into a page**; change it there and every page
  gets it. It is loaded as a plain `<script src="../../../watch-it.js">` and called with `WatchIt.mount({...})`
  (its header comment is the API).
- **The page** owns only the drawing: `start()` (the state before the first clip), `draw(live, S)` (state →
  HTML), optional `move()` (a drag in between two states), `settle()`, the clips, and CSS under its own stage
  class (`.psw` for Photoshop). Positions are on the grid of the screen recording, drawn as percentages, and
  sizes use `calc(var(--u) * px)`, where `--u` is one grid pixel.
- **Clips** run in teaching order and carry on from each other: a clip starts from the state every earlier clip
  ended in, so any step can be shown on its own. One clip per subgoal heading (`data-clip` on its button).

Fixed by Nick, keep them (the player already does):
- **Small enough to fit:** never taller than the window (room left for the controls), at most 720 px wide.
- **Half and half with the app:** students put the browser on half the screen beside Photoshop. In a window
  under 1000 px wide the drawing zooms in and follows the cursor, so menus stay readable; a button swaps to
  the whole screen. So keep every action's `at` on the thing being clicked: the camera aims at it.
- Plays at once, like a GIF, and loops; with reduced motion it waits for Play and doesn't slide.
- The cursor's label says what the hand does ("Click", "Hold and drag", "Let go"), not the gold ring alone.
- Nothing is marked or saved: it's a demo to copy.

## 1. Get the recordings

Ask Nick for a screen recording of each step group, done **on a school PC** (the student accounts' version,
layout, fonts and menus differ from a staff laptop), at the size students use, the app window not maximised.
Recordings stay out of the repo (they show a staff account and students' work): keep them in the scratchpad.

## 2. Measure the layout

Pull frames (`ffmpeg -i Words.mp4 -vf fps=2 frames/%03d.png`) and read them. Write every position into a
layout file, one per app: `_drafts/<Unit>/<app>_reference/layout.md` (Photoshop's is
`_drafts/Y9_Creative_Media/ps_reference/layout.md`; copy its shape). Record, in the recording's pixels:
the window size (the grid), menu bar items, toolbar icons, panels and their tabs, every menu that opens (its
box, row heights, separators, greyed items, shortcuts), dialogs, and what changes on screen after each click.
Measure; don't draw from memory of the app: Nick checks these against the real thing.

## 3. Draw the app

In the page, after its other scripts: helpers that place boxes and text on the grid (L1's `B`, `T`, `pc`,
`fs`), the menus as data (`MENUS`: items, row heights, separators, greyed `~`, submenus ` ›`), then `draw(live,
S)` from a state object (`screen`, `menu`, `dlg`, `layers`, `sel`, `tool`, …). Real results where they matter:
L1's canvas is the real photo, mask and texture layers blended by the browser (CSS `mask`, `mix-blend-mode`),
and a Color Lookup is a CSS filter. Use the student's own artist name (`oga_y9cm_artist`) where the app shows it.
Images come from the page's IMG-DATA block (`Y10/inline_images.py`); keep the page under 1 MB.

## 4. Write the clips

Each action: `{ at: [x, y], click | dbl | drag (+ corner) | key: 'Enter', step: n, cap: 'HTML', set(S), wait }`.
- `step` is the number of the step on the card it belongs to; `cap` is one short line, the app's words in
  **bold** (menu paths as `<b>File › Save As…</b>`), matching the card's wording.
- Open a menu with one action and pick from it with the next (`pick('file', 'Save As…')` finds the row).
- Typing: one action per letter (L1's `typed()`), so Back / Forward skip the word as one step.
- A drag needs `move` on the page, so the picture follows the cursor.
- Pace: 750 ms to move, then `wait` (default 900 ms). Hold on a result for 1.5–2.5 s.

## 5. Check it

- Unit tests: `npx vitest run` (the page's checkers).
- The page's spec in `tests/`: each Watch it button opens its clip right under its heading, Play steps through,
  Forward reaches the clip's last caption and lights up the right step, the button closes it; and the size and
  zoom test (copy L1's: fits a 1280 × 720 window; at 683 px wide the zoom button shows and the drawing zooms).
- Look at it: screenshot each clip at full width and at 683 px wide (half a 1366 px screen) part-way through, and
  compare with the recording's frames. Fix positions in the layout file first, then the drawing.
- Nick checks it against the recording before it goes live; log what he changes in the unit MTP's Decisions.
