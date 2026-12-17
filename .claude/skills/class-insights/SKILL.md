---
name: class-insights
description: Find a lesson's pain points from how a class did on a hub assignment, without student personal data reaching Claude. Runs the local anonymiser (_teacher/class-insights/run.mjs) on a Classroom assignment link, reads only the anonymised summary, then suggests changes to the activity page. Use when asked to analyse a class's progress, engagement, answers or pain points on an assignment, or how students got on with a lesson.
---

# Class insights (anonymised)

Analyse how a class did on a hub assignment and fix the page's friction, **without seeing any
student's name, email or roster**. The anonymiser runs on this computer, so names never reach Claude.

## Never

- Open Classroom student lists, submissions or grades in Chrome, or search or read work evidence
  through the Drive / Docs connectors. (A hook in `.claude/settings.local.json`,
  `protect-student-data.mjs`, refuses these. If it refuses something, do not look for a way round it.)
- Open, list, search or copy anything in `~/.oga-insights/keys/`: it links codes to names and is
  for the teacher only. Don't search `~/.oga-insights` as a whole either; read the one summary by path.
- Write a student's name into the repo, an MTP, memory or a reply. Refer to students by code
  (`Student 07`), and only when it helps.

## Steps

1. **Run the export** with the assignment link (any Classroom link with `/c/<course>/a/<work>`):
   `node _teacher/class-insights/run.mjs "<link>"`
   - The first run opens a Google sign-in in the browser (read-only Classroom + Drive); the teacher
     signs in. If it says the Classroom API is not enabled, give them the link it prints.
   - It prints only counts and two paths: the summary `.md` and the key. Note the summary path.
2. **Read the summary** `.md` (only that file). It has the score spread, how far students got,
   per-section first-go and wrong-answer counts, then each student's answers under a code. Free text
   is kept, with every roster name blanked to `[name]`.
   - If the parse looks wrong (0 sections, everyone empty), debug with counts from `run.mjs` only,
     never by printing evidence text.
3. **Read the page**: the linked activity's HTML and its `checkers.js`, so each section maps to a task.
4. **Report the pain points**, biggest first: where most got stuck or went wrong first time, the
   common wrong answers and the misconception behind each, and where students stopped. Give counts
   ("12 of 17"), not names.
5. **Suggest fixes** to the page (targeted feedback, worked examples, reordering), in the house
   style: per-question highlighting, real understanding checks, checker flexibility. Make them only
   when asked; then run `/test-page`, and `/log-feedback` if Nick wants it recorded (no names).

## Files

- `_teacher/class-insights/insights.js`: pure parse / scrub / summary (tested by `insights.test.js`)
- `_teacher/class-insights/run.mjs`: sign-in, Classroom + Drive fetch, writes `~/.oga-insights/`
- `.claude/skills/class-insights/protect-student-data.mjs`: the PreToolUse hook (tested by
  `_teacher/class-insights/protect.test.js`). The hook's settings live in the gitignored
  `.claude/settings.local.json`, so on another computer add them again (see the script's header).
