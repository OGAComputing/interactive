# Y10 BTEC Creative Digital Media — repository setup plan

Started 2026-10-23. Scope: Component 1 (Exploring Media Products) first.
Tick items off as they're done. **You** = teacher, **Claude** = Claude Code in this repo.

## Stage 1 — Prove Drive video works (do this first)

Everything in Component 1 depends on students watching media clips, so test the delivery method before building lessons.

- [x] **You:** pick a short test clip that you own (not a colleague's file, not one with pupils in it) and upload it to a school Drive folder, e.g. `BTEC CDM Media/`.
- [x] **You:** share the **folder** with the school domain as Viewer (not "Anyone with the link"). Files added later inherit it. Done 2026-11-02: a shared-drive folder, https://drive.google.com/drive/folders/1qs5P8Jj3ZcRDurJtcHiJc8iUX75fa3ey (Outwood domain: reader).
- [x] **You:** check that student accounts are covered by that domain share. Staff are `grange.outwood.com`; a share to `outwood.com` may or may not include student accounts.
- [x] **Claude:** push the probe page `_drafts/Drive_Video_Probe.html`. It takes the file ID from the address, so no ID is committed.
- [x] **You:** on a student account on a school PC, open
      `https://<pages-site>/_drafts/Drive_Video_Probe.html?id=<FILE_ID>&t=8` and record, for each box:
  - A: plain embed — plays / sign-in prompt / "request access"?
  - B: embed with `?t=8` — starts at 8 s?
  - C: embed with `#t=8` — starts at 8 s?
  - D: "Open in Drive" link with `?t=8` — opens at 8 s? (Already confirmed on a staff account.)
- [x] **You (optional):** if students also use Chromebooks or iPads, try the probe on one. Not needed: school PCs only.
- [x] **Decide** from the results:
  - Embeds play and start time works → embed with a start time, plus a fallback link.
  - Embeds play, start time doesn't → embed, and write "watch from 0:45" in the task.
  - Embeds blocked (third-party cookies) → links that open in a new tab at the start time.

**Result (2026-10-23):** all four worked on a student account on a school PC with `WebserverSetup.mp4` (owned by the teacher, shared with the `outwood.com` domain), including the start time in both embed forms.
**Decision:** embed `https://drive.google.com/file/d/<id>/preview?t=<seconds>` (the `?t=` form, which matches Drive's own share links), with an "Open in Drive" fallback link `…/view?t=<seconds>` underneath.

What stays impossible either way: the page can't pause the clip, stop it at an end time, or tell whether it was watched. Trim clips to the part students need.

## Stage 2 — Bring the web project across

From https://claude.ai/project/019eb0ea-1cb5-7755-86dc-0a7dc4d466d2:

- [x] **You:** copy the project instructions. (There were none.)
- [x] **You:** copy the project memory, or ask Claude there: *"List every preference, convention and piece of feedback you've learned in this project, as bullet points."*
- [x] **You:** download the knowledge files that matter for Component 1: the Pearson specification, the Component 1 assessment guidance, the authorised assignment brief, the marking grids, the existing 42-lesson Component 1 MTP, and any exemplars.
- [x] **You:** paste the text into this chat and put the files in `Knowledge Base/BTEC_CDM/`. In: spec (Issue 4), C1 sample PSA, C1/C2 marking grids, teacher guide, Pearson's sample two-year planner. There was no earlier C1 MTP (the web project's plan was the Component 3 mock), so Claude drafted one.
- [x] **Claude:** sort out what applies to Component 1 and what was specific to the Component 3 mock.

## Stage 3 — Folder structure and rules

- [x] **Claude:** create `Y10/CLAUDE.md` with the BTEC preferences from Stage 2, the house rules that do and don't apply (PRIMM and Python rules don't), and Pearson's rules on feedback during assessed work.
- [x] **Claude:** create the course folder, `Y10/Component_1/L<week>.<lesson>_<Name>/…` (week.lesson numbering as in Classroom; the hub supports it since 2026-11-02).
- [x] **Claude:** create `Y10/media.md`: one row per clip with title, Drive file ID, start/end times, and the lessons that use it. Lessons read IDs from here, so a re-uploaded clip is fixed in one place.
- [x] **Claude:** add a memory rule: BTEC-only feedback goes in `Y10/CLAUDE.md`, not auto-memory.

## Stage 4 — Tests and repo rules

- [x] **Claude:** add `'Y10'` to `ACTIVITY_ROOTS` in `activity-dependencies.test.js` (it currently skips Y10, so Y10 pages would go unchecked).
- [x] **Claude:** add a test that every `<iframe>` in an activity points only at `https://drive.google.com/file/d/<id>/preview` and nothing else. The current external-resource check only looks at scripts, stylesheets and fonts, so iframes aren't checked at all.
- [x] **Claude:** add a test that every Drive embed has a matching "Open in Drive" fallback link.
- [x] **Claude:** update the root `CLAUDE.md` "No external files" rule to name the one exception (school-only Drive video embeds and links).
- [x] **Claude:** add a Y10 topic accent to `shared.css` if wanted. Done 2026-11-02 as a whole Year 10 "Front Page" theme (paper, ink, print red), matching the decks.
- [x] **Claude:** check the hub shows Year 10 correctly (`build-manifest.yml` already maps `Y10` → "Year 10").

## Stage 5 — Templates and first lesson

- [x] **Claude:** add a `_templates/BTEC_Y10.html` starter (based on `Y8.html`/`Y11.html`) with a ready-made video block: embed, fallback link, "watch from–to" note, analysis questions underneath.
- [x] **Claude:** build a Component 1 deck style, distinct from the Computing decks but keeping the §9 slide order and pillar icons: the "Front Page" kit and template deck in `_presentations/Y10_BTEC_CDM/` (2026-10-23).
- [ ] **You:** look through `C1_Deck_Template.pptx` in PowerPoint and say what to change.
- [x] **Claude:** draft the Component 1 lesson sequence → `Knowledge Base/project_y10_btec_cdm_c1_mtp.md` (2026-11-02, May 2027 series).
- [ ] **You:** agree the MTP draft and answer its "To confirm" list (term dates, kit, PSA theme).
- [ ] **Claude + You:** build Lesson 1: activity page, deck (`/lesson-deck`), any printable resources. Run `/audit-activity`, then `/deploy`.
- [ ] **You:** teach it, then `/log-feedback`.

## Notes

- **Copyright:** keep clips school-only and short. UK fair dealing for teaching (CDPA s32) covers illustration for instruction, not public posting.
- **Assessed work:** activities used during the assessed Component 1 tasks must not give hints or auto-feedback on the assessed content.
- **Ownership:** clips in a colleague's Drive vanish if they delete them or leave. Keep course media in a shared drive or a folder you own.
