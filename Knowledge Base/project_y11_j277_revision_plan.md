# Y11 J277 revision series ("Exam Room"): plan and question types

Started 2026-12-11, for teaching from January 2027. Y11 have been through the whole J277 spec at least twice, so
these lessons only practise answering the exam: the questions copy the paper's style, and the marking copies
the mark scheme's.

- **Engine:** `Y11/J277_Revision/exam-room.js` (draws the page), `exam-room-marking.js` (pure marking, tested
  by `exam-room-marking.test.js`), `exam-room.css` (the look). A lesson is a short page shell plus a data-only
  `checkers.js`.
- **Template:** `_templates/J277_Revision_Y11.html` + `_templates/J277_Revision_checkers.js` (one documented
  example of every kind) + `_templates/J277_Revision_checkers.test.js`.
- **Prototype:** `Y11/J277_Revision/L4_Networks_and_Topologies/` (1.3a), `hidden:` from the hub until approved.
  UI test: `tests/j277-revision.spec.js`.
- **Content source:** the Question-Engine repo's organisers, `knowledge/ocr-j277/<area>.organiser.yaml` (facts,
  glossary) and `<area>.targets.yaml` (what each spec point requires). Only content in the organiser is asked.
  The Question-Engine is source material only: the pages never load it, and its generated questions aren't used.
- **Mark schemes:** the PDFs in the Question-Engine's `sources/PDF/J277` (J277 2022–2025, specimens, J276
  legacy), read with `_teacher/j277-mark-schemes/ms_format.py`, never `pdftotext`, which drops the bold and
  underlining that carry meaning (see Bold, underlining and refusals below).

## What the papers ask (evidence)

Read from the 2022–2026 J277/01 and /02 papers and the 2022–2025 mark schemes plus the specimens (10 papers,
in the Question-Engine's `sources/PDF/J277`).

| Command word | Stems | | Tariff | Items |
|---|---|---|---|---|
| Identify | 56 | | [1] | 83 |
| Complete | 56 | | [2] | 101 |
| Write | 40 | | [3] | 55 |
| Give | 40 | | [4] | 71 |
| Describe | 38 | | [5] | 10 |
| Tick | 37 | | [6] | 19 |
| State | 26 | | [7] | 2 |
| Explain | 25 | | [8] | 6 |
| Show | 14 | | | |
| Draw / Define / Discuss / Convert / Justify / Refine / Calculate | 3–7 each | | | |

So most marks come from short 1–4 mark items, and **Complete** (tables, descriptions, algorithms, trace and
truth tables) is as common as Identify. Mark schemes give 1 mark per point to a max, with "…" expansions for
Describe/Explain, and refuse vague answers in the Guidance column ("Speed, cheaper on its own is NE",
"do not accept faster", "just poor security is NE"). The 6–8 mark questions are levels of response.
NE is the usual note (about 25 "is NE" lines across the 2022–2025 schemes); TV is rare (about 5: "Secure
room/device is TV", "Less reliable is TV on its own", "'More efficient' / 'Faster' by itself is TV").

## Question types

**Exam-style** (`style: 'exam'`; at least half of every page's marks, checked by `dataProblems`):

| # | Paper question type | Engine kind | Marked by | Status |
|---|---|---|---|---|
| 1 | Tick one box / tick two boxes | `tick` | exact; too many ticks = 0, as on the paper | built |
| 2 | Tick one box in each row (true/false, RAM/ROM, which law, valid IP, which test type) | `grid` | exact, 1 per row | built |
| 3 | Complete the description using the words in the box | `gaps` | exact, 1 per gap | built |
| 4 | Complete the table (conversions, protocol for each task, registers, data types, test data) | `table` | accepted answers / numbers with tolerance, 1 per box | built |
| 5 | Calculate / Convert, show your working (file sizes, binary, hex, shifts) | `table` with `{ working }` and `{ num }` cells | working must be a calculation giving the value (method mark), then the answer | built |
| 6 | Complete the trace table | `table`, `markBy: 'row'` | 1 per fully right row | built |
| 7 | Show the stages of a bubble / merge sort, binary search | `table` (one row per pass) | exact per row | built |
| 8 | Complete the truth table | `table` | exact | built |
| 9 | State / Identify / Give / Define (1 mark each) | `short` | mark points by keyword rules, each point once, examiner's NE/TV refusals | built |
| 10 | Describe / Explain, point + expansion ([2]–[6]) | `explain` | point, then an expansion of the same point; NE note when the reason is missing | built |
| 11 | Benefit and drawback, advantage and disadvantage | `short`/`explain` with labelled spaces (`only`) | a space earns only its own points | built |
| 12 | Identify … Justify your choice | a `tick` part, then an `explain` part | as 1 and 10 | built (two parts) |
| 13 | Complete the binary addition (column by column, with carries) | `columns` | per column, as Y8's Carry Rush | planned |
| 14 | Draw / complete a logic circuit; identify the gate | `logic` | pick gates into slots, checked by its truth table | planned |
| 15 | Write / complete an algorithm in OCR ERL (Paper 2 Section B) | `code` | `pseudocode-editor.js` runs it on test inputs; each mark point is a test or a pattern ("inputs score", "uses a loop"). Never AI-judged or flaggable: a failed test shows its input, expected and actual output | planned |
| 16 | Identify the errors and write the refined line / Refine / Rewrite the SQL | `refine` | click the wrong line, type the fix, run it; SQL runs on a sample database (Pyodide `sqlite3`) and its rows are compared with the expected rows. Never AI-judged or flaggable | planned |
| 17 | Discuss … [8] (any Paper 1 area; usually 1.6, June 2026 star vs mesh) | `extended` | not auto-marked: a planning frame checks each strand is covered (legal/ethical, benefits, drawbacks, recommendation); the student levels it against the band descriptors; completion-scored, never gold | planned |

**Exam technique** (`style: 'technique'`):

| # | Type | Engine kind | Status |
|---|---|---|---|
| 18 | You be the marker: a candidate's answer and the mark scheme; Mark / No mark for each piece and the scheme line that decides it, with the examiner's reason | `marker` | built |
| 19 | Spot the slips: find the wrong sentences in a candidate's answer, then pick each fix (Y10's `spot`) | `slips` | built |
| 20 | Make it worth 2: pick the ending that earns the expansion mark (others repeat or are too vague) | `tick` with a `why` per option | built |
| 21 | Fix the slips: change any line of the answer (Y10's `fix`), for a topic's second visit | `fix` | planned |
| 22 | Command word sort: what does this stem need: a word, a point + reason, working, both sides? | `grid` | built (use grid) |
| 23 | Rank three answers to the same question by marks | `grid` | built (use grid) |

**Warm-up** (`style: 'warmup'`, made from a chunk's `warmup` list): `tick`, `grid`, `gaps` and

| # | Type | Engine kind | Status |
|---|---|---|---|
| 24 | Match the reason: each point to the reason that follows from it, reasons plus decoys in a bank (teaches point + expansion before an Explain) | `pairs` | built |

Each warm-up part has a knowledge card (`card: { title, body, trap }`) shown once it is checked, and `feeds`:
the exam parts it teaches for. Warm-ups are left out of the exam mark, the exam share and the Spec check.

## A lesson

One lesson per organiser area, built backwards: write the exam questions first, list the knowledge each mark
needs, then split it into pools. Each pool is a **chunk** (a tab):

1. **Warm-up on that pool:** try each part first; a check shows its knowledge card (the words that earn the
   marks highlighted, plus the NE/TV trap).
2. **Exam questions on only that pool,** opened when the warm-up is done. The warm-up's cards fold away while
   they are to do, so the first go is from memory, as in the exam. After a first check, "Open the cards"
   brings them back, and a lost mark shows **You needed:** links to the cards that teach it.
3. Repeat for each pool (A, then B, …), with a technique sheet (marker, slips, make it worth 2) in the chunk
   whose marks are most often dropped.
4. **Put it together:** a last chunk (`combines: ['A', 'B']`) whose questions need several pools at once (the
   Explain [4]–[6]), opened once its own warm-up and those of the chunks it combines are done. Their cards fold
   again until it has had a first check. It ends with a ★ question.
5. **Spec check tab:** first-time exam marks per organiser topic, RAG-rated (Secure 80%+, Nearly 50%+, Revise),
   which becomes the student's revision list.

`dataProblems` checks the coverage: every core exam or technique part must be fed by a warm-up card in its own
chunk or an earlier one. A chunk may be put in a later lesson part (`part: 2` + `UNLOCK`), but the prototype is
one open page.

### Bold, underlining and refusals (audit 2026-12-12)

OCR's conventions (every J277 scheme from 2023, "Subject specific marking instructions"): an **underlined**
word or phrase must be in the answer exactly; a **bold** one needs that concept, in any wording.

- Mark point and expansion text keeps them as markup: `**bold**`, `__underlined__`. Each bold concept gets a
  `key` rule, which must match as well as an `accept` rule; underlined words are checked from the text
  (whole words, exactly). `dataProblems` fails bold without `key`, and `key` without bold. The page shows
  them in the mark scheme with a line saying what each means, and the flag's examiner is told the convention.
- Bold is everywhere on both papers. Underlining is mostly Paper 2: identifiers and code that must be exact
  (`__message__`, `__while tickets > 0__`), stressed words and headings. Only underlining in a mark point is
  an exact-word rule; in the Guidance column or a heading it is emphasis. Paper 1 underlines almost nothing.
  `ms_format.py` tells real underlines from cell borders (an underline hugs its words): a first pass that
  didn't took the borders under a cell's last line for underlining.
- Every refusal names its `src`: the guidance line, quoted, or `'ours'`. It carries NE or TV only when that
  line does (checked); a "do not accept" line has no note, so the space gets a cross. `'ours'` hints never
  carry NE/TV and are not shown as mark scheme or sent to the flag. Open parts name the scheme they follow
  (`src: '2025/01 Q4(d)'`).
- L4 audit: the first build read the schemes as plain text and gave TV to "small", "cheaper", "expensive",
  "internet/Wi-Fi" and "faster/better", none from a scheme. Now: speed/cheaper on a star NE (2024/01 Q2c(ii)),
  less secure NE (2025/01 Q4d), "reduce interference" NE (J276 Nov 2020 Q2c(ii)), faster on a mesh and
  internet speed "do not accept" (2025/01 Q4b(ii), Q4c(ii)); the rest became our hints. Bold added to 12 mark
  points; mark points the schemes credit but L4 missed were added (star: faster data transmission; mesh:
  scalable; cloud: control over security / access / backup, where in the world, misuse).

### Open and closed lists: "e.g." in the scheme (2026-12-13)

Read across the 10 J277 schemes, "e.g." follows a pattern: (1) **open list**, "1 mark each to max N e.g.", where
the points are examples and any valid answer of the kind earns, often with a fit rule ("Read whole benefit and
award a valid benefit", "must be clearly RAM"); (2) **by example**, "// by example" (~40 lines): an abstract point
earned in general words or as an instance from the scenario; (3) alternative methods, a fixed set; (4) code, where
"e.g." shows one form and the logic is marked; (5) "Do not accept … (e.g. …)"; (6) 8-mark levels of response.

- Every `short` / `explain` part says which it is (`dataProblems` checks): `open: false` (closed: "Mark any two
  correct points", "1 mark per bullet") or `open: { category, fit }`; a space may set its own (Benefit / Drawback).
  A mark point the scheme writes "// by example" has `byExample: true`, with the instance rules in `accept`.
- On an open list, an answer of 3+ words that matches no point, refusal or repeat is **NR, not recognised**: amber
  (dashed bar, no cross), 0 marks, the note "Not on our list, but the mark scheme accepts any valid … Check yours:
  [fit]", then "ask your teacher" while the flag is off. The scheme gets an "e.g. Any other valid …" row.
- The flag's examiner is told the points are examples, and may give the reserved point `other` (and `other.0` for
  its expansion) on an open space only. Answers Nick agrees with go into the accept rules, so NR stays rare.
- L4 retagged: q1a (2025/01 Q4a) and q5a (2025/01 Q4c(ii)) closed; q1c, q3a, q3b, q7a, q8a, q9a open. Points the
  schemes list that L4 missed added: mesh lower latency / larger area (repeaters); cloud limited storage, ownership,
  login details, training; q8a "remove obstructions" tagged by example. Ours: star "easier to find a fault".
- Nick (2026-12-13): when the rules are unsure (NR), the page asks the examiner **by itself**, and it uses no flag:
  `AUTO_CHECKS_PER_AREA` (4) automatic checks per student per tab (`CONFIG.autoPerArea` in the web app, which
  accepts `auto` only on an open space). A "yes" gives the mark at once, as a flag does; a "no" turns the amber box
  into a cross with the page's reason; past the cap, or if the check can't run, it stays amber with the flag button.
  NR counts 0 until then. Off, like the flag, while `FLAG_URL` is empty.
- And the number of open lists is limited per topic: at most `MAX_OPEN_PER_CHUNK` (2) open-list parts in a tab
  (`dataProblems`), so most of a topic's marks stay on closed lists. L4 has at most 2 in any tab.

### Marks and score

- Every part shows **[n]**; a check puts the marks in the margin like an examiner: ✓ per mark, **NE** (not
  enough), **TV** (too vague), **REP** (repeat), and the earned mark circled beside [n].
- Open answers show the mark scheme after a check: the points earned at once, every point after a second check
  or full marks (with the do-not-accept notes).
- **First go** in the header is the exam mark (first check of each part, never reset). The score is 80% for
  best marks and 20% for marks on the first check of an attempt (Try for Gold starts a new attempt, after
  every question is done). Nothing ever goes down.
- House guards kept: a check needs a real attempt, 10 s cooldown after a wrong one, more than half wrong
  says how many but not which (grid, gaps, table, marker), slips flagging marks only the flagged sentences.

### How many lessons (checked 2026-12-12)

From the second week of January to J277/01 (**Mon 10 May 2027, am**; J277/02 is Wed 19 May pm), on Outwood
Grange's term dates (February half term 13–21 Feb, Easter 26 Mar–11 Apr, May bank holiday Mon 3 May):

- Teaching weeks w/c 11 Jan to w/c 3 May: **14**, two of them short (Good Friday 26 Mar, bank holiday 3 May).
- Less 2 weeks of mocks and 1 week going over them: **11 weeks × 3 = 33 lessons**, or **31–32** if a lesson
  falls on Good Friday or the bank holiday.
- Paper 2 comes after Paper 1, so these lessons cover both papers.

### The series: 33 one-hour lessons in 11 weeks (planned 2026-12-12)

Every week has the same three hours:

- **Hour 1: topic lesson** (an Exam Room page, spec order).
- **Hour 2: skills lesson.** Hands-on practice of what Paper 2 Section B asks them to *do*: write, complete and
  fix programs, trace them, write SQL. Every week, so the skill is built up, not crammed.
- **Hour 3: topic lesson.**

The big topics come round again about five weeks after their first visit (weeks 8–9), and the last two weeks are
exam practice. Weeks are teaching weeks. The school's March mocks run **Fri 26 Feb – Fri 12 Mar 2027** (no date
yet for Computer Science), so weeks 1–6 are w/c 11 Jan – w/c 22 Feb (a mock may take a Fri 26 Feb lesson), the
mocks are w/c 1 and 8 Mar, the review week is w/c 15 Mar, and weeks 7–11 are w/c 22 Mar (short: Good Friday), 12, 19
and 26 Apr and 3 May. The revisits (weeks 8–9) fall after the mock review. If a lesson falls on the 3 May bank
holiday, drop that week's hour 3.

| Week | Hour 1: topic | Hour 2: skills | Hour 3: topic |
|---|---|---|---|
| 1 | L1 · 1.1 Systems architecture | L2 · Programming 1: input, output, variables, casting, arithmetic (incl. MOD, DIV) | L3 · 1.2a Memory and storage |
| 2 | L4 · 1.2b Binary, hex, shifts, binary addition | L5 · Programming 2: selection; **trace tables 1** (sequence and selection) | L6 · 1.2b Characters, images, sound, compression, file sizes |
| 3 | L7 · 1.3a Networks and topologies | L8 · Programming 3: count- and condition-controlled loops; **trace tables 2** (loops) | L9 · 1.3b Wired and wireless, protocols, layers |
| 4 | L10 · 1.4 Network security | L11 · **SQL 1**: SELECT, FROM, WHERE, wildcards, AND / OR | L12 · 1.5 Systems software |
| 5 | L13 · 1.6 Ethical, legal, cultural, environmental | L14 · Programming 4: string handling (length, substrings, case, ASCII); trace | L15 · 2.1 Computational thinking, searching and sorting (stages by hand) |
| 6 | L16 · 2.2 Data types, operators, programming constructs | L17 · Programming 5: 1D and 2D arrays, searching an array; **trace tables 3** (arrays) | L18 · 2.3 Robust programs: defensive design, testing, errors |
| 7 | L19 · 2.4 Boolean logic: truth tables, circuits | L20 · Programming 6: sub programs (functions, procedures, parameters, return, scope), random numbers | L21 · 2.5 Languages, translators, IDEs |
| 8 | L22 · **Networks again** (1.3a + 1.3b together) | L23 · Programming 7: files (open, read, write, close) and records; **SQL 2** (complete and refine queries) | L24 · **Architecture and memory again** (1.1 + 1.2a) |
| 9 | L25 · **Data representation again** (1.2b) | L26 · Robust code: validation, authentication, find and fix errors; **trace tables 4** (finding errors, test data) | L27 · **Security and impacts again** (1.4 + 1.6, the 8-mark Discuss) |
| 10 | L28 · Paper 1 mini paper 1 | L29 · Section B practice 1: write an algorithm, timed | L30 · Your reds 1 |
| 11 | L31 · Paper 1 mini paper 2 | L32 · Section B practice 2: a mixed Section B, timed | L33 · Your reds 2 |

Paper 2 topics that are skills (searching and sorting stages, logic, data representation calculations) are
practised in their own topic lessons (L4, L6, L15, L19), and come back in Exam Rush and the revisits.

### The hour: topic lesson (Exam Room page)

Every lesson has a deck (`_presentations/Y11_J277_Revision/`, README there: the slides minute by minute), built
from its finished page, with Recap & Recall, the questions slide, 1–3 ISYS phrases and a plenary (ppt-guidelines §9–10).

| Minutes | What | Deck |
|---|---|---|
| 0–5 | Recap & Recall: four 1-mark exam questions from four earlier lessons (two from 3+ weeks back), then self-marked | Recap & Recall, answers |
| 5–6 | Topic question and lesson question | Title, questions |
| 6–12 | Chunk 1 warm-up: try first, then read the cards (a pre-test) | Task slide |
| 12–17 | Teacher: the card's key words (**ISYS**), one fresh exam question answered line by line with the examiner's marks, a hinge on boards | `knowSlide`, `marksSlide` (I do), `boardsSlide` |
| 17–25 | Chunk 1 exam questions, from memory | Task slide |
| 25–27 | Stop: the mark most of the class dropped, on a made-up answer | `marksSlide` (stop) |
| 27–45 | Chunk 2, the same way (**ISYS 2**) | The same five slides |
| 45–55 | Put it together: how the pools combine, then the combined Explain [4]–[6] | `knowSlide`, task slide |
| 55–60 | Plenary on boards; Spec check reds; early finishers play Exam Rush | `plenary` |

A lesson has two pools of knowledge (rarely three) plus Put it together, so it fits the hour. The 1.3a
prototype has four pools and is too long for an hour: split it, or cut it to two pools, before it is taught.

### The hour: skills lesson (a programming page)

| Minutes | What | Deck |
|---|---|---|
| 0–5 | Recap & Recall: a "what does this print?" (ERL), an earlier skill, two topic questions | Recap & Recall, answers |
| 5–7 | Topic question and lesson question | Title, questions |
| 7–15 | Worked example: the teacher writes one program live in OCR pseudocode, thinking aloud, and runs it on its tests (**ISYS** on the rule it uses) | `workedSlide` |
| 15–25 | Trace it: an exam-style trace table of an ERL listing (1 mark per fully right row), first row together; answers; a hinge | `traceSlide` ×2, `boardsSlide` |
| 25–50 | Practise, step by step: complete the code, then fix the errors, then write it from a Section B-style description. Each runs on test inputs; each test is a mark point. One stop (~37) on the most common failed test | Task slide, `marksSlide` (stop) |
| 50–57 | One exam question under time, marked by its tests | `timedSlide` |
| 57–60 | Plenary; early finishers get a ★ harder version | `plenary` |

**No Python** (Nick, 2026-12-13): students read and write **OCR exam reference language** only, as the exam prints
it. The pages run and mark it with `pseudocode-transpiler.js` / `pseudocode-editor.js` (`runPseudocode(ta, { inputs })`
runs a test's inputs). Before the lessons that need them, the transpiler needs `random(a, b)` (L20) and `ASC()` /
`CHR()` (L14), which it doesn't support yet. Code is never AI-judged and never flagged: it passes or fails its tests, and a failed
test shows its input, the expected output and theirs. SQL runs on a small sample database in the browser and
its result rows are compared with the expected ones.

**Revisit lessons** (L22, L24, L25, L27) cover two areas at once, in new scenarios. Their questions combine the
areas: the chunk model's "Put it together", across topics. They use the second-visit question types: Fix the
slips (change the answer, not just find the slips), harder Explain [6]s, and **an 8-mark Discuss on their own
areas** (L22 networks, e.g. star vs mesh; L24 architecture and memory; L25 data representation; L27 security and
impacts). The 8-marker can be on any Paper 1 area, usually 1.6, so it is practised on several, not only ethics;
each mini paper (L28, L31) has one, one of them on an area other than 1.6.
Exam Rush in a revisit draws on everything before it.

**Trace tables** (L5, L8, L17, L26): an OCR ERL listing beside a `table` with `markBy: 'row'`. The first time,
a card teaches the method: one line at a time, write a value only when it changes, the output column, where the
loop jumps back. They build up from sequence and selection, to loops, to arrays, to finding errors with a trace
and choosing normal / boundary / erroneous test data. Trace tables stay out of Exam Rush, because a row means
nothing without its algorithm.

**Your reds** (L30, L33): one page made from the Paper 1 lessons' questions, chosen for each student from their
own Spec check (the first-go marks every earlier lesson saved in this browser): their reds first, then ambers.
**Mini papers** (L28, L31): mixed Paper 1 questions in paper order, against a clock, marked as usual.
**Section B practice** (L29, L32): Paper 2 Section B questions in order, timed, marked by tests.

**Engine work, by the week it's first needed:**

| Needed for | Week | What |
|---|---|---|
| L2 | 1 | **The skills page**: an OCR pseudocode editor whose tasks run on test inputs (each test a mark point), with complete / fix / write steps, a Do now, and the exam question at the end. Built on `pseudocode-editor.js` (the transpiler) and `pyodide-runner.js`; plus an ERL listing style with line numbers |
| L5 | 2 | Trace tables beside an ERL listing (`table`, `markBy: 'row'`, already built) on the skills page |
| L11 | 4 | **SQL**: queries run on a sample database (Pyodide `sqlite3`: the package file to add to `pyodide/`), rows compared with the expected ones |
| L19 | 7 | `logic`: pick gates into a circuit, checked by its truth table |
| L22 | 8 | `extended`: the 8-mark Discuss, levelled against the band descriptors (first used in L22, the first revisit; then L24, L25, L27 and the mini papers) |
| L28–L33 | 10 | mini paper and Section B practice (timed, paper order), Your reds (built from the other lessons' saved marks) |

The 1.3a prototype (now `L4_Networks_and_Topologies`) becomes L7, and its folder is renamed before it is
first posted (it is still hidden, so no links break). `series.js` lists the topic lessons' folders in this order.

## Writing a lesson

1. Read the area's organiser and targets in the Question-Engine, and the matching items in the mark schemes
   with `python _teacher/j277-mark-schemes/ms_format.py "<scheme>.pdf" --find "4 (c)"` (keeps bold and underlining).
2. Copy the template pair into `Y11/J277_Revision/L<n>_<Name>/`; fill PAPER, SPEC (one line per organiser
   topic) and GLOSSARY (organiser glossary).
3. Write our own questions in the paper's style; never copy a paper's question. Then the warm-ups: for each
   exam part, what must a student know to get every mark? Put that on cards, one pool per chunk, each warm-up
   part naming the parts it `feeds`.
4. Write mark points from the real scheme: alternatives with `/`, its **bold** and __underlined__ words as
   markup (a `key` rule per bold concept), the part's `src`, and the Guidance column's refusals in `refuse`,
   each with its quoted `src` and NE/TV only where the line says so. A refusal of our own is `src: 'ours'`.
5. In `checkers.test.js`, try 5–10 realistic answers per open part (good, vague, wrong-box, repeat). Keyword
   marking is only as fair as these tests: a right answer that scores 0 is the worst failure here.

## Design (ui-ux-pro-max, 2026-12-11)

Each question is a sheet of exam paper on a dark desk: Arial on the sheet as on the real paper, number and
part labels in the left margin, [n] on the right, dotted answer lines, square tick boxes, a "box" of words, and
an examiner's margin for the marks. Candidates' answers are in Comic Neue (handwriting). Light mode is a white
sheet on a grey desk. Tokens meet 4.5:1 in both themes; 44 px targets; visible focus; no colour-only meaning
(ticks, words and NE/TV labels with every colour); reduced motion turns off the pops; the tabs work with the
arrow keys. The skill's own picks (a product-review layout, children's fonts) did not fit a Y11 exam page and
were not used.

**Restyled 2026-12-13** to match the decks (Nick): a marked exam script. Light: sage desk `#dbe5d6`, pale sage
sheet `#f7faf4`, green-black ink, teal `#0b5f66` buttons and selected tab, highlighter yellow for the warm-ups,
the cards' key words and gold (warm-up text dark amber `#6b5000`). Dark: slate-green desk and sheet, teal
`#5cc8d0` buttons, highlighter-yellow warm-ups. Every text colour ≥ 5:1 on sheet, field and desk. Dotted answer
lines now sit under the writing (they ran through it), and the sticky header no longer slides under the sheets.

## Open questions for Nick

- Exam Rush (the early-finisher game) and the mark flag: designs below, waiting for Nick's go-ahead.

## Exam Rush (early-finisher game, built 2026-12-11)

The ★ Exam Rush tab opens once every core question has full marks (teacher mode: always). Quick-fire 1-mark
exam items against the clock, Data Rush style: 3 lives, a streak multiplier (×2 at 3, ×3 at 6, ×4 at 10),
100 + up to 100 speed points, examiner ranks (Candidate → Chair of examiners), best saved, and the "Exam Rush"
board in the hub's Live view. Not scored for Classroom. A wrong answer or time-out shows the right answer;
the run ends with a "To revise" table of the missed items.

Items (`exam-rush-items.js`, pure, tested): the lesson's own tick (one box), grid rows, gaps (the gap's sentence,
other bank words as choices), match the reason (decoys as choices), table text cells, plus its `RUSH` extras
(aim for 40+ in all). Open answers, the marker and the slips never come in. Each round has every item of this
lesson once plus about a third as many from earlier lessons (folders before it in `series.js`), so later lessons
keep revising earlier ones. Time per item is set by its length (7–20 s), and shrinks as the run goes on.

## Planned: "I think this deserves a mark" flag

Full plan: `Knowledge Base/project_mark_flag_plan.md` (how it works, what can be flagged, data protection,
costs, phases). Built 2026-12-12 and switched off until the trust's Cloud project exists. In short: students may flag a keyword-marked written answer (`short`, `explain`) up to 3 times
a lesson; Google's AI (Gemini on Vertex AI) compares it with the mark scheme, and a "yes" gives the mark
straight away. Judged answers and their history are kept in a Sheet for Nick to review. Programming and SQL
are never flagged: they are marked by running them on tests (`code`, `refine`).

## Decisions

- **2026-12-13 · Y11 Recap & Recall: no multiple choice.** Nick: each card tests a knowledge point as a written exam
  question worth 1 or 2 marks (marks shown; the answers slide gives the scheme's words for each mark).

- **2026-12-13 · Examiners' reports as the evidence for lost marks.** OCR's J277 examiners' reports, 2022–2026, both
  papers (2022–25 from ocr.org.uk, 2026 from Nick), are tagged in `_teacher/j277-mark-schemes/examiner_report_tags.csv`:
  310 findings, each keyed to its question and spec point (joined from `past_paper_tags.csv`), with a kind (lost,
  misconception, technique, strong) and an error type; `er_summary.py` lists them by spec point. Findings are paraphrased
  (the site is public); the PDFs stay in Question-Engine `sources/PDF/J277/Examiners Reports/`. Use: exam traps on cards,
  refusal notes, "the mark most students drop" stop slides, You be the marker / Spot the slips answers, and emphasis
  beside the past-paper counts. Never to predict what will come up. Each trap and stop slide cites its source: a card's
  `trapSrc` and a stop slide's `src` are `'ER 2024/01 Q6b'` (a row of the table; `trap-sources.test.js` checks the page,
  `xr_kit.cjs` the deck when it builds), `'MS …'` (scheme guidance), `'live'` (stop slides: what the Live view showed) or
  `'ours'`; an ER trap shows "Seen in OCR's <year> examiners' report." L1 applied it: the stop slide is the PC "counts"
  slip (2024 Q6(b)), the CU card has the "doesn't execute" trap (2022 Q2), the embedded card asks for a second point
  (2024 Q7(a)), and q2(b) refuses "counts" with its own note.

- **2026-12-13 · L1 feedback (Nick, trying the page).** (1) Gap fills and Match the reason take drag and drop as well as
  click-then-place (mouse or touch; a filled gap's word drags to another gap). (2) Never two gaps side by side: at least
  one connecting word between them for context (`dataProblems` refuses it). (3) "von Neumann" with a small v mid-sentence
  (the usual convention; capital only at the start of a sentence or heading), and say "von Neumann architecture".
  (4) You be the marker: students also pick the numbered scheme line that decides each piece (the line that earns it, or
  the one that refuses it; `line` on each mark point, an array where two lines both decide it); a piece is right only
  with its line. (5) A closed Explain answer that names the right characteristic ("cache size") without saying why now
  earns the point and the "now say why" note, not a hint pointing elsewhere.

- **2026-12-13 · "e.g." schemes: open lists marked amber, not wrong.** Nick asked how to mark "e.g." questions with a
  broad range of right answers. Each written part is tagged open or closed from its scheme's words; an unknown
  answer on an open list is "not recognised" (amber, 0 marks) with the scheme's fit rule to check against, and the
  flag's AI can credit it as `other`. Details above; L4 retagged first. Then Nick: the examiner checks an NR
  answer automatically, using no flag, and open lists are limited per topic (2 a tab, 4 automatic checks a tab).
- **2026-12-13 · L3 ISYS: four storage characteristics** (capacity, speed, durability, cost), not all six.

- **2026-12-13 · Past papers guide emphasis, not exclusion.** Nick: 12 papers are too few to say anything definitely
  will or won't come up (bandwidth could), so the counts only choose ISYS phrases and how much practice a point
  gets; every spec point is still taught. The 8-mark Discuss can be on any Paper 1 area (usually 1.6; June 2026 was
  star vs mesh), so every revisit lesson ends with one on its own areas, and one mini paper's is not on 1.6. The
  `extended` question type moves from week 9 (L27) to week 8 (L22).

- **2026-12-13 · ISYS phrases from the past papers.** Nick: each lesson's phrases are the area's foundation (what
  its other points need), then its most-tested points. All 12 J277 papers (sample, June 2022–2026; 960 marks) tagged
  by knowledge point (`_teacher/j277-mark-schemes/past_paper_tags.csv`, `isys_counts.py`); results and proposals in
  `Knowledge Base/j277_isys_evidence.md`, table in the deck README. Nick reviews; `/new-lesson` confirms each lesson's.

- **2026-12-13 · A colour per spec area.** Nick: see at a glance which spec area a class is on. Each area (1.1–2.5,
  plus skills) has a colour in `Y11/J277_Revision/spec-colours.css`, the one source: a dark shade for light
  backgrounds and a light shade for dark ones, all ≥4.5:1 (`spec-colours.test.js`). The page takes it from
  `PAPER.area` (header band, accent, big "1.3 Networks" badge), the deck from `xr_theme.forArea()` (a band across
  every slide, badge on the title slide), the hub's Live view from the page's checkers (Exam Room skin, heading
  "Exam Room · 1.3 Networks"). A revisit shows both colours, half each; mini papers neutral; skills hours ink.
  March mocks: Fri 26 Feb – Fri 12 Mar 2027 (school's dates; CS day not yet known).

- **2026-12-13 · OCR pseudocode only, no Python.** Students read and write OCR exam reference language; questions are
  set and marked with the repo's pseudocode transpiler. Lessons after Paper 1 (10 May, until Paper 2 on 19 May) are
  part of the series, planned nearer the time. J277/01 Mon 10 May 2027 am and J277/02 Wed 19 May 2027 pm confirmed
  on OCR's final June 2027 timetable; the mock dates are the school's and not yet known.

- **2026-12-12 · Decks for every lesson.** Same rules as the other units (Recap & Recall, questions, ISYS, plenary),
  built into the minutes of both hours. Kit, look and template in `_presentations/Y11_J277_Revision/`; ISYS phrases
  proposed there for Nick to approve. In a topic hour the teacher teaches *after* the warm-up (it is a pre-test) and
  models a fresh exam question, never one on the page. The stop slide uses a made-up answer with the expected slip:
  the Live view can't yet show which mark was dropped most.

- 2026-12-11: series planned; engine, template and the 1.3a prototype built (not yet taught).
- 2026-12-11: Nick: the warm-up should teach the core knowledge the worksheet's questions need, and be chunked
  (warm-up on A, questions on A; then B; then questions combining them). Rebuilt as chunks with knowledge
  cards, `feeds` coverage, folded cards on the first go, "You needed" links and the `pairs` kind.
- 2026-12-11: warm-ups stay out of the first-go exam mark. No unlock words: one open page; an early-finisher
  game wanted (Exam Rush, planned). Students may flag a mark, checked by AI with a limit, judged answers
  stored (planned). Series in spec order.
- 2026-12-11: Exam Rush built (above). The flag's AI is to be Google's (trust compliance); judged answers and
  their history kept in a Sheet.
- 2026-12-11: a flag the AI upholds gives the mark straight away (best marks, not first go). Costs estimated
  above; Nick to decide on the model and the trust Cloud project.
- 2026-12-11: full flag plan written (`project_mark_flag_plan.md`). Programming and SQL are outside it: tested
  by running them, never by AI or keyword rules.
- 2026-12-12: Nick: bold and underlined words in OCR schemes carry meaning, and the NE/TV notes must be the
  scheme's. Schemes now read with `ms_format.py`; mark points keep bold (`key`) and underlining; every refusal
  cites its scheme line or is marked ours (no NE/TV); L4 audited (above).
- 2026-12-12: an upheld flag on unchanged words counts as gold. Flag store in a trust shared drive. Flag built,
  switched off. Lesson count: 31–33 lessons to Paper 1 (above).
- 2026-12-12: Nick: spread the topics out, build in trace table lessons and cycle back to the big areas such as
  networks. Series planned as 33 lessons: 2 topic + 1 skills lesson a week, four revisit lessons in weeks 8–9,
  Paper 1 practice in weeks 10–11 (table above).
- 2026-12-12: Nick: plan the lessons as three 1-hour lessons a week; hour 2 is always practising programming,
  SQL or a skill like it. Series re-planned: topic / skills / topic each week; a minute plan for each kind of
  hour; the skills page (Python on tests, ERL listings, trace tables) is needed for week 1.
