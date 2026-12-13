---
name: new-lesson
description: Build a whole lesson in one go: its interactive activity page (via /new-chapter or /new-activity), its tests, then its PowerPoint deck (via /lesson-deck) built from the finished page, then an audit. Use when asked to make, build or prepare a lesson with both the activity and the slides/deck/PowerPoint. For only a page use /new-activity or /new-chapter; for only a deck use /lesson-deck.
argument-hint: <unit, e.g. Y9_Python | Y10_BTEC | Y8_Python> <lesson number> [lesson name]
---

# New lesson (page + deck)

Build lesson `$ARGUMENTS`: the activity page first, then the deck from it. This skill only
sets the order. Every rule lives in the skills it calls, so follow each one in full and don't
restate or shortcut its rules here.

## 0. Work out the lesson

- **Y11 J277 revision only: confirm the ISYS phrases first** (Nick, 2026-12-13), before reading
  or building anything else. Take the lesson's proposed phrases (3 is a target: more where critical foundation or very often tested knowledge needs it) from the ISYS table in
  `_presentations/Y11_J277_Revision/README.md` (term … fact, each 1–4 words, the J277 keyword as
  the term), write out each one's Check and Reverse questions (`ppt-guidelines.md` §10), and ask
  Nick to confirm or change them. Build nothing until he has; then put his wording in the README
  table and use it word for word on the page and in the deck. Other year groups: skip this step.
- Find the unit's MTP in `Knowledge Base/` (`project_*_mtp.md`) and read the lesson's section.
  If there's no MTP section for the lesson, or the unit or lesson number is missing, ask in one
  question before building anything.
- Design from the MTP, not from earlier versions. Don't read removed or older versions of the
  lesson (git history, `git show` of deleted files, old decks, the department's Drive folder or
  slides) for content or ideas. If the folder or deck already exists, say so and ask before
  reading it.
- Pick the page skill:
  - Y9 Python (Station Zero) → `/new-chapter <n>`
  - everything else → `/new-activity <path> "<title>"`, with the path from the MTP's build
    notes or the unit's existing folders (Y10 BTEC: lesson-level, see `Y10/CLAUDE.md`)
- Show the user a short plan (page path, deck file, what each covers) and go on unless they
  object.

## 1. Page

- Run the page skill. With `/new-activity`, write the content from the MTP section rather than
  leaving `FILL IN`s, following `/audit-activity`'s rules.
- Run `/test-page <page>` and fix what fails.
- Y10 (and any page with real product images): list the images it needs and offer to find them
  with `/find-images <page>`, so the checkpoint shows the page with its pictures.

## 2. Checkpoint

Stop and give the user the URL to open (`node test-server.mjs` →
`http://localhost:3000/<path>`). The deck has to teach what the finished page asks, in the same
order and with the same code, so wait until they've looked at the page and are happy with it
before building the deck. If they ask for changes, make them and re-run `/test-page` first.

## 3. Deck

- Run `/lesson-deck <unit> <n>`, building from the page as it is now (it reads the page and
  the MTP section itself).
- ISYS: the lesson's 1–3 ISYS phrases (`ppt-guidelines.md` §10) are worded identically on the
  page and the deck, and each one's Check and Reverse questions (printed by the build) read as
  natural questions with one answer.
- Check the deck against the page: every code sample, term and question the page's
  Predict/Run/Investigate (or Task 1…) stages need is on a slide before students meet it, and
  nothing on the slides contradicts the page.

## 4. Finish

- Run `/audit-activity <page>` and fix what fails.
- Report, in this order:
  - the page path and URL
  - the deck file
  - the test results
  - the audit result
  - what's left for the user: `/story-stills <page>` for Y9 Station Zero, any Y10 images
    still to supply (`/find-images <page>`), any `FILL IN`s
- Commit only if asked (`/deploy` does it).
