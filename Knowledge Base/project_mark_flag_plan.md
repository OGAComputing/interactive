# "I think this deserves a mark": plan

Status: **built 2026-12-12, OFF.** Everything is in place to connect to the trust's Google Cloud project when
it exists: the page's flag (`exam-room.js`, hidden while `FLAG_URL` in `Y11/J277_Revision/flag-config.js` is
empty), the published mark schemes (`Y11/J277_Revision/mark-schemes.json`) and the web app
(`_teacher/mark-flag/`, refusing everything until its `FLAG_ON` property is 1). Before switching on: DPIA
sign-off, the Cloud project with billing, the model (Phase 2), then `_teacher/mark-flag/README.md`.
First pages: the Y11 J277 revision lessons ("Exam Room", `Knowledge Base/project_y11_j277_revision_plan.md`).

## Goal

The revision pages mark written answers with keyword rules (`exam-room-marking.js`). However well tested, those
rules will sometimes refuse a fair answer, and a student who knows they were right loses trust in the page.
The flag lets them ask for a second opinion on one answer: an AI examiner compares it with the mark scheme, and
if it agrees, the mark is given straight away. Every judgement is kept, so the same answer never needs asking
twice, and Nick reviews them to teach the page's own rules the wordings it missed.

## Decisions

| Decision | Choice |
| --- | --- |
| AI service (2026-12-11) | Google's, to stay inside the trust's Google agreements: Gemini through **Vertex AI** in a trust Google Cloud project (or the paid Gemini API). Never the free AI Studio key (its data may be used for training), never a non-Google service |
| A "yes" (2026-12-11) | Gives the mark straight away: it goes into the student's best marks and score. The **First go** exam mark doesn't change |
| Gold (2026-12-12) | A "yes" on words unchanged since the first check of the attempt counts as full marks first time (gold) |
| Limit (2026-12-13) | **Like a cricket review:** a flag the examiner upholds is kept; one it doesn't is lost. **2 lost flags per student per area** (a tab of questions, the scheme's `area`) and a **ceiling of 6 flags per area** in all, upheld or not, so a lenient AI can't make flags free; both checked on the page and again on the server |
| Store (2026-12-11) | A Google Sheet in a **trust shared drive** (2026-12-12; not a Doc: Apps Script reads and filters a Sheet's rows directly). Every judged answer kept, right and wrong: the history |
| Cloud project (2026-12-12) | To be decided. Everything is built to connect to it, and starts switched off |
| What can be flagged (2026-12-11) | **Only short written answers marked by keyword rules** (`short` and `explain`). Programming and SQL never: they are checked by running them (see below) |
| Guard rails (2026-12-13) | **The AI never writes words a student sees.** It replies with fixed fields only: verdict, mark point ids, a reason code (`ISSUES` in `Code.gs`) and a quote. The page turns the code into its own sentence (`FLAG_ISSUES` in `flag-config.js`), shows the quote only if it is the student's own words, and names the missing mark point only once the scheme shows every point. Only answers Nick has reviewed go to the AI as examples. Offensive answers are refused before any AI call and not stored, as are answers Google's safety filters block (filters on as a backstop; dangerous content only at "high", since J277 teaches malware and attacks). Chosen over safety filters alone (they miss rude-but-not-harmful text) and prompt guidance alone (it can't reliably beat prompt injection) |
| Nick's review | Answers he accepts become accept rules in the lesson's `checkers.js` with a test. An answer he overturns is "no" from then on; marks already given are never taken back |

## What can and can't be flagged

The flag is for **knowledge answers in words**: State, Identify, Give, Describe, Explain (`short`, `explain`).
Here a fair answer can use wording the rules didn't expect, and judging "does this say the same as the mark
point?" is what an AI examiner does well.

Not flaggable, and why:

| Question | Engine kind | How it is handled instead |
| --- | --- | --- |
| Tick boxes, grids, gaps, match the reason, tables of words or numbers, trace tables, truth tables, sorts | `tick`, `grid`, `gaps`, `pairs`, `table` | Exact answers: nothing to argue. The mark scheme shown after a check explains them |
| You be the marker, spot the slips | `marker`, `slips` | Exam technique with exact answers |
| **Programming** (write or complete an algorithm, OCR ERL or Python; Paper 2 Section B) | `code` (planned) | **Run it.** The student's code runs in the browser (`pseudocode-editor.js` / `pyodide-runner.js`) on the question's test inputs; each mark point is a test ("inputs the score", "outputs the total") or a structure check ("uses a loop"). A student who thinks it's right sees which test failed, with the input, the expected and their output. Correctness is decided by tests, not by anyone's opinion of the code, so an AI adds nothing and could be talked into a wrong answer |
| **SQL** (write or refine a query) | `refine` (planned) | **Run it.** The query runs on a small sample database in the browser (Python's `sqlite3` in Pyodide: the `sqlite3` package file has to be added to `pyodide/`), and its result rows are compared with the expected ones, so `SELECT *` or a different but right `WHERE` is judged on what it returns. A wrong query shows its rows beside the expected rows |
| Identify the error, write the refined line | `refine` (planned) | As programming: the fixed program or query is run |
| Discuss [8] | `extended` (planned) | Levelled by the student against the band descriptors, never auto-marked; nothing to flag |

`dataProblems` will refuse `flag: true` on any kind but `short` and `explain`, so a lesson can't switch it on
for code by mistake.

## How it works

### On the page (`exam-room.js`)

1. After a check of a `short` / `explain` part that lost marks, each answer space that didn't get full marks
   shows **"I think this deserves a mark"** (with how many flags are left in this lesson, e.g. "2 left"). Not
   during the 10 s cooldown, and not on a space whose words haven't changed since its last flag.
2. Pressing it sends (with the student's Google ID token, as Y9 Python L7's cohort bands do):
   `{ page, part, box, answer, version }`: never a name, a mark scheme or a score.
3. While waiting: "Asking an examiner…" (a few seconds). Then one of:
   - **Upheld:** "An examiner agrees: this earns [mark point]." The mark is added, the margin gets a ✓ marked
     "flag", the score is sent to Classroom as usual (`submitGrade`), and the evidence file records it.
   - **Not upheld:** a reason built by the page from fixed parts: the student's own quoted words, the reason
     code's sentence and (once the scheme shows every point) the mark point needed, e.g. "“stores data” makes
     the point but doesn't explain it: add why, or what it leads to. The mark scheme needs: …". The flag is used.
   - **Can't check now** (service off, over the daily cap, no network): says so, and the flag is **not** used.
4. Must fail silently: a flag that fails never blocks the page, the check button or the score.

### On the server (Apps Script web app, like `_teacher/assessment-collector/`)

1. **Check the student:** the ID token with Google (`tokeninfo`), a trust school's domain, the page is a
   flaggable lesson. The account is kept only as a keyed hash (HMAC with a secret in Script Properties), for
   counting flags; no names or emails are stored.
2. **Check the limit:** fewer than 2 lost flags and 6 flags in all for this hashed account in this area, and under the daily cap.
3. **Find the mark scheme itself.** It never trusts one sent by a page (a changed scheme in a student's browser
   could put wrong "yes" answers in the store for everyone). The build writes the schemes of every flaggable
   part to `Y11/J277_Revision/mark-schemes.json` (published with the site); a test fails if it is out of date.
4. **Look in the store** (normalised: lower case, no punctuation, word stems, numbers kept):
   - the same answer to the same space already judged → that verdict, no AI call, no cost;
   - similar ones (most words shared) are **not** reused as verdicts ("not" changes the meaning), but the 5
     closest that Nick has reviewed go to the AI as examples, so it judges consistently (unreviewed answers
     never do: one student's words never reach the prompt for another's).
5. **Ask Gemini** (temperature 0, a fixed JSON reply): the question, the mark points not yet earned in that
   space, the scheme's "do not accept" lines, the examples, and the answer, clearly marked as the candidate's
   words to judge, never instructions. The reply: `{ verdict, credit: [ids], quote, issue: code, missing: id }`,
   no free text. Offensive answers are refused before this step (`offensive`), and a reply Google's filters
   block counts as "doesn't answer the question"; neither is stored.
6. **Check the reply before believing it:** `mark_point` must be one the space hadn't earned and the space
   could earn (`only` spaces, an expansion only after its point); `quote` must be words that really are in
   the answer; anything else counts as "not upheld".
7. **Store and answer:** a row in the Sheet, then the verdict to the page.

### The Sheet

One row per judged answer: date, page, part, space, answer, normalised answer, verdict, mark point, issue, missing,
quote, model, times seen, Nick's verdict (blank until reviewed). A second tab counts flags per hashed account
per page (for the limit), and a third the calls per day (for the cap and the cost).

### Nick's review

A filtered view of rows with no "Nick's verdict" yet. For each: agree, or overturn. Agreed "yes" answers are
folded into the lesson's `checkers.js` (an accept rule, and the answer as a test in `checkers.test.js`), so
the page's own marking gives that mark next time without a flag. An overturned "yes" becomes "no" for anyone
who writes it later; marks already given stay. Overturned verdicts also go to the AI as examples.

## Data protection (for the DPIA)

- **Sent to Google:** the question, its mark scheme and the student's answer. No name, email, class, school or
  score. Before anything is sent or stored, email addresses and long numbers (phone numbers) are removed and
  the answer is capped at 300 characters.
- **Vertex AI under the trust's Google Cloud terms:** not used to train models. A UK region (`europe-west2`,
  London) keeps the processing in the UK. The trust should also check Vertex's own short-term logging for abuse
  monitoring, and ask for it to be switched off (zero data retention) if the DPIA needs it.
- **Retention.** Anonymous data is not personal data under UK GDPR, so the answer rows themselves have no
  retention limit: they are kept as the history that keeps verdicts consistent. Three things keep them
  anonymous, and are what the DPIA should record:
  1. **Answer rows hold no identity at all:** no account, hash, class, school or date finer than the day. They
     can't be linked back to a student, even by the trust.
  2. **Flag counts are pseudonymous, so they are personal data:** a keyed hash of the Google account number
     (the trust holds the key, so it could link a hash to an account). They are kept only for the limit and
     deleted nightly after 60 days (`purge`).
  3. **Free text could still identify someone** (a name, or "my dad works at…"). Removing addresses and numbers
     catches some; students are told not to write names; and Nick's review deletes any row that identifies
     anyone. With that, keeping the rows indefinitely is reasonable; a long stop (e.g. review once a year and
     delete rows no longer useful) is a tidy extra if the DPO wants one.
  4. **Cost rows hold no identity and no answer** (2026-12-13): lesson, part, question type, trigger, source,
     tokens and pence, by day. Kept, like the answer rows.
- **Off switches:** the `FLAG_ON` script property (the web app), `FLAG_URL` (the page), or archiving the
  deployment.

## Costs

About 1,500 tokens in and up to 300 out per call (Gemini 3 counts its thinking as output: set thinking low).
Estimate 2026-12-11; check Google's pricing page before deciding:

| Model | Per call | Per 1,000 calls |
| --- | --- | --- |
| Gemini 3.1 Flash-Lite ($0.25 / $1.50 per million tokens) | about $0.0008 | about £0.65 |
| A full Flash model (about $1.50 / $7.50 from Jan 2027) | about $0.0045 | about £3.50 |

**Typical (the figure for the DPIA, 2026-12-13):** about 3 flags per student per lesson (the button only appears on
answers that lost marks, and 2 wrong flags close an area), so 120 students × 13 lessons is about **4,700 flags a
year**, plus 1–2 automatic checks of unrecognised open-list answers per student per lesson (2026-12-13), so about
**6,000–8,000 requests**, of which perhaps a third are answered from the store as the history grows: about
**4,000–6,000 AI calls**, roughly **£3–4** a year on Flash-Lite or **£15–20** on Flash. Check against the pilot's Calls tab. (Worst case, every
student using all 6 flags in every area: about 46,800 a year, £30 / £165; not in the DPIA.) Answers already judged cost nothing. Apps Script and the Sheet are free within Workspace
limits. A budget alert on the Cloud project, and the script's own daily cap (1,000 calls, 2026-12-13: about 65p a day on Flash-Lite, £3.50 on Flash) as a hard stop.

### Cost tracking (built in from the start, 2026-12-13)

Nick: costs must be tracked from day one, by what drives them, at least question type and topic. The web app
logs **every request** to a **Costs** tab: date and month, lesson, spec area (`1.3a`), tab (`area`), part, its spec
topics, question type (`short` / `explain`), open or closed list, trigger (student `flag` or `auto` check), where
the verdict came from (`ai`, `store` = same words judged before (free), `refused`, `blocked`, `unreadable`, `error`,
`busy`), the tokens Google billed (in, out, thinking: Gemini's `usageMetadata`) and the cost in pence
(`CONFIG.prices`, to check against Google's price list when switching on). No account, no answer text.
`buildCostReport` (nightly, or from the editor) rewrites a **Cost report** tab: totals by month, spec area, lesson
and tab, question type × open/closed, trigger, source, spec topic and the 25 dearest parts, each with requests,
billed AI calls, free store answers, tokens, pence and pence per AI call. A second daily stop joins the call cap:
`dailyBudgetPence` (200p). The Cloud project's own billing report stays the true figure; the tab says where it goes.

## Phases

1. **Mark schemes out (built 2026-12-12):** `mark-schemes.mjs` writes `mark-schemes.json` from the lessons
   in `series.js`; `mark-schemes.test.js` fails if it is out of date. `flag: false` turns a part off;
   `dataProblems` refuses `flag: true` on anything but `short` / `explain`.
2. **Choose the model, offline (to do, needs the Cloud project):** run both models on every lesson's
   real-answer tests (the answers in `checkers.test.js`, with the marks an examiner would give) and count how
   often each agrees. Pick the cheapest that agrees on nearly all; record the result here.
3. **The web app (built 2026-12-12):** `_teacher/mark-flag/Code.gs` (ID token, limits, daily cap, store
   lookup, Gemini on Vertex, reply checks, Sheet, nightly purge, `testGemini()`), `appsscript.json`, README;
   pure parts tested in `flag.test.js`.
4. **The page (built 2026-12-12):** `exam-room.js` (the button, "Asking an examiner…", the verdict, the mark
   added on "yes", gold, failing silently), `Classroom.askMarkFlag` in `classroom.js`, the ID-token meta on the
   J277 pages and template; marking in `exam-room-marking.test.js`, the page in `tests/j277-revision.spec.js`
   with the web app faked.
5. **Pilot (to do):** one revision lesson, Grange only. Nick reviews verdicts after lessons, as time allows (2026-12-13: not a requirement, nothing waits for it); widen
   once the "yes" verdicts he overturns are rare.

## Open questions

- The trust Cloud project and who owns its billing.
- The model (Phase 2).
- (Settled 2026-12-13, Nick: an open-list answer the rules don't recognise is sent to the AI by the page itself,
  using no flag, up to 4 a tab (`auto: true`, `CONFIG.autoPerArea`, its own `auto` column in Counts); at most 2
  open-list parts a tab. The AI may give `other` there. NR counts 0 until judged.)
