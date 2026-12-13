# Y11 J277 revision ("Exam Room") lesson decks

PowerPoint decks for the Y11 J277 revision series (`Knowledge Base/project_y11_j277_revision_plan.md`): 33 one-hour
lessons, three a week, hour 2 always a skills lesson. **Code is OCR exam reference language only, never Python** (Nick, 2026-12-13): students read and write it, and the
pages run and mark it with `pseudocode-transpiler.js`. Every deck follows [`../ppt-guidelines.md`](../ppt-guidelines.md)
§9 (slide order, pillar icons, readability) and §10 (ISYS), and is built **from its finished lesson page**, so the
deck teaches exactly what the page asks, in its order.

- **Kit:** the shared slide kit from `../Y9_Python/` (`sz_kit.cjs` parts, `sz_slides.cjs` recipes: Recap & Recall,
  questions, plenary) with no story layer, plus this unit's slide types in `xr_kit.cjs`.
- **Look** (`xr_theme.cjs`): a marked exam script. Pale sage paper `#EDF2EA`, dark green-black ink `#15231F`,
  highlighter-yellow fills `#F2D14B` (never text), deep teal `#0B5F66` for coloured text (the page's warm-up colour);
  title and task cards dark slate green. Archivo headings, Atkinson Hyperlegible body, Source Code Pro code (Google
  fonts; `install_fonts.ps1` installs them for renders). Unlike every other unit's look (§9 Unit theme variants).
- **Spec colour:** build with `require('./xr_theme.cjs').forArea('<PAPER.area>')` and pass `area: T.area` to `xr_kit`:
  every slide gets a band in the spec area's colour (two halves on a revisit), coloured text takes the area's dark
  shade, and `X.specBadge(s)` puts "1.3 Networks" on the title slide. The colours come from
  `Y11/J277_Revision/spec-colours.css`, the same file the page and the hub's Live view use; never copy them.
- **Timing:** every slide's notes start with its minutes in the hour ("Minutes 12–14."); the timer chip is how long
  its task runs.

## Files

| File | What it is |
|---|---|
| `xr_theme.cjs` | Fonts, the dark palette the builders draw in, and the light colours `write()` turns teaching slides into |
| `xr_kit.cjs` | The unit's slide types (below) |
| `build_template.cjs` → `J277_Deck_Template.pptx` | One example of every slide type, in the order of both hours, each labelled with its recipe |
| `build_L<n>.cjs` → `L<n>_<Name>.pptx` | A lesson's deck (copy the template's slides you need; the deck's name matches its lesson folder) |
| `install_fonts.ps1` | Installs the three fonts for the current user (once per machine) |
| `publish_to_drive.cjs` + `drive.json` | Uploads lesson decks to Drive as Google Slides (see Publishing to Drive) |

Build: `node build_template.cjs` (needs `npm install -g pptxgenjs`). Check: render with LibreOffice
(`"C:\Program Files\LibreOffice\program\soffice.exe" --headless --convert-to pdf <deck>.pptx`, then `pdftoppm`),
`DECK_SHOW_HIDDEN=1` for the hidden slides, `DECK_CLICK=n` for a slide after click n, and
`python ../audit_readability.py <deck>.pptx`.

## Slide types (`xr_kit.cjs`)

| Recipe | Pillar | What it is |
|---|---|---|
| `knowSlide` | New information | The chunk's knowledge as the page's card: 2–3 points with the mark-earning words highlighted (`==words==`), a picture beside it, the exam trap on a click. ISYS phrases go here |
| `marksSlide` | New information (I do) or Feedback (stop) | How the marks go: an exam question, an answer written line by line (one click each), the examiner's ✓ / NE / ✗ in the margin, the total, then the rule. The I do uses a **fresh question, never one on the page**; the stop slide uses the page's question, with a made-up answer showing the slips most of the class made |
| `boardsSlide` | Deliberate practice | Hinge question on mini-whiteboards: four options, ✓ and ✗ and the reason on a click. Vary the right letter |
| `taskSlide` | Deliberate practice | Open this tab: the steps, the timer |
| `workedSlide` | New information (I do) | Skills: a worked example in OCR exam reference language, its tests (input → output) on clicks, sub-goal strip |
| `traceSlide` | Deliberate practice / Feedback | Skills: an OCR pseudocode listing with line numbers beside a trace table, blank, then filled (`reveal`) |
| `timedSlide` | Deliberate practice | One exam question against the clock, exam conditions |
| `plenary` | Recap & Recall | The lesson question as an exit task (answers on clicks), then the Spec check and ★ Exam Rush |

## The topic hour (an Exam Room page)

| Minutes | Slides | Pillar | What happens |
|---|---|---|---|
| (before) | hidden 0: assign on the hub · hidden 1: ISYS list | — | Teacher only |
| 0–4 | Recap & Recall | Recap & Recall | Do now on paper: four 1-mark exam questions, one from each of four earlier lessons (two at least 3 weeks back), one multiple choice |
| 4–5 | Recap & Recall — answers | Recap & Recall | Self-mark; wrong ones go on their revision list |
| 5–6 | Title · questions | Clarity | Topic question (every lesson): *How do I turn what I know into marks in the J277 exams?* Lesson question: today's pools |
| 6–12 | Task: tab 1, the warm-up | Deliberate practice | A pre-test: they try first, then read the cards that open |
| 12–14 | `knowSlide` | New information | The card's key words; **ISYS 1** |
| 14–16 | `marksSlide` (I do) | New information | One fresh exam question answered line by line, the examiner's marks, the rule |
| 16–17 | `boardsSlide` | Deliberate practice | Hinge on boards; reteach from the card if many miss it |
| 17–25 | Task: tab 1, the exam questions | Deliberate practice | From memory (cards folded); first go is the exam mark |
| 25–27 | `marksSlide` (stop) | Feedback | The mark most of the class dropped, on a made-up answer |
| 27–45 | The same five chunk slides for tab 2 | | **ISYS 2** on its `knowSlide`; warm-up 5 min |
| 45–47 | `knowSlide` (Put it together) | New information | How the pools combine (point, then effect); ISYS 3 if the lesson has one |
| 47–55 | Task: tab 3 | Deliberate practice | The combined Explain question |
| 55–60 | `plenary` | Recap & Recall | Exit task on boards, then Spec check reds; early finishers ★ Exam Rush |

**Revisit lessons** (L22, L24, L25, L27) use the same shape: each chunk is a different area, and the Recap & Recall
leans on the lessons being revisited. **Mini papers** (L28, L31): Recap & Recall, questions, one task slide (the
paper, 45 min), a stop slide for each of the three most-dropped marks, plenary. **Your reds** (L30, L33): Recap &
Recall, questions, task, a stop slide halfway, plenary.

## The skills hour (a programming page)

| Minutes | Slides | Pillar | What happens |
|---|---|---|---|
| 0–4 | Recap & Recall | Recap & Recall | One "what does this print?" (an ERL listing), one skill from an earlier skills lesson, two topic questions |
| 4–5 | answers | Recap & Recall | |
| 5–7 | Title · questions | Clarity | |
| 7–15 | `workedSlide` (I do) | New information | Write the program live in OCR pseudocode in the page's editor, thinking aloud, and run it on its tests. **ISYS** on the rule the code relies on |
| 15–20 | `traceSlide` (we do) | Deliberate practice | First row together, then on paper |
| 20–25 | `traceSlide` (answers) + `boardsSlide` | Feedback / practice | Marked row by row; a hinge on the new construct |
| 25–50 | Task: complete → fix → write | Deliberate practice | Each test passed is a mark. Stop once (about minute 37) with a `marksSlide` (stop) on the most common failed test |
| 50–57 | `timedSlide` | Deliberate practice | One Section B-style question, exam conditions, marked by its tests |
| 57–60 | `plenary` | Recap & Recall | The most common failed test, exit task |

## Recap & Recall

Four cards from four different earlier lessons, at least two from 3+ weeks back once the series allows; each a real
1-mark exam question; at least one multiple choice; no two cards on the same method; no card that gives its answer
away (§7). Pills name the lesson ("Lesson 4", "Last lesson"). Lesson 1 has no earlier lesson: its cards come from Y10.

## ISYS phrases (proposed, for Nick to approve before each deck is built)

Each lesson has 1–3 (§10): the J277 keyword and a plain fact of 1–4 words, worded the same on the slide and the page.
Check and Reverse default to "What is *fact*?" / "What does *term* mean?"; ★ marks a fact that needs its own questions.

| Lesson | Phrases |
|---|---|
| L1 1.1 | CPU … processes instructions ★ · Cache … small fast CPU memory · Clock speed … cycles per second |
| L2 Programming 1 | Casting … changing the data type · MOD … the remainder · DIV … whole-number division |
| L3 1.2a | RAM … volatile main memory · Virtual memory … storage used as RAM · Secondary storage … long-term non-volatile storage |
| L4 1.2b | Hexadecimal … base 16 · Overflow … too many bits ★ · Left shift … multiplies by 2 ★ |
| L5 Programming 2 | Selection … choosing which code runs · Trace table … variable values each line |
| L6 1.2b | Colour depth … bits per pixel · Sample rate … samples per second · Compression … making files smaller |
| L7 1.3a | LAN … network on one site · Bandwidth … data per second |
| L8 Programming 3 | Iteration … repeating code · Count-controlled loop … repeats set times ★ |
| L9 1.3b | Protocol … rules for communication · Packet … small piece of data |
| L10 1.4 | Malware … harmful software · Phishing … fake messages for details · Firewall … blocks unwanted traffic ★ |
| L11 SQL 1 | Record … one row · Field … one column · Query … a request for data |
| L12 1.5 | Operating system … manages the hardware ★ · Utility software … keeps the computer running ★ · Defragmentation … reorders files on disk ★ |
| L13 1.6 | Open source … source code shared · Proprietary … source code kept private |
| L14 Programming 4 | Concatenation … joining strings · Substring … part of a string |
| L15 2.1 | Abstraction … removing unnecessary detail · Decomposition … breaking into parts |
| L16 2.2 | Integer … whole number · Real … decimal number · Boolean … True or False |
| L17 Programming 5 | Array … fixed list of items · Index … position in an array |
| L18 2.3 | Validation … checks data is sensible ★ · Authentication … confirms who you are ★ · Boundary data … edge of the range |
| L19 2.4 | AND … both must be true ★ · OR … either can be true ★ · Truth table … every input and output |
| L20 Programming 6 | Function … returns a value ★ · Procedure … returns no value ★ · Parameter … value passed in |
| L21 2.5 | Compiler … translates the whole program ★ · Interpreter … translates line by line ★ |
| L22–L27 | Revisits and Robust code: the earlier lessons' phrases again, Check and Reverse only; L23 adds File … data kept after closing; L26 adds Syntax error … breaks the language's rules ★ · Logic error … runs, wrong result ★ |
| L28–L33 | The phrases behind the most-dropped marks (chosen once the mini paper is marked) |

## Publishing to Drive

Lesson decks are published as Google Slides to Key Stage 4 › [GCSE Computer Science (J277)](https://drive.google.com/drive/folders/1tB2z1zvDdrRbsTKgzYzZYA-L5KmYXm4c) › Exam Room revision (made by the first publish). `node publish_to_drive.cjs` rebuilds every `build_L<n>.cjs` deck, uploads each deck whose slides changed to a folder named after it, and writes its Slides ID into `../lesson-slides.json` under `Y11/J277_Revision/<deck>`, so the hub's Assign button attaches it to the lesson's Classroom post (every lesson is posted that way). **A deck's name must match its lesson folder.** The template deck is never published. Google Slides has all three fonts, so the published decks need no installing. Commit `drive.json` and `lesson-slides.json`. Edits made in Slides would be lost on a republish, so the publisher stops if a deck was edited there: move the edit into the builder, then run with `--discard-slides-edits`. Sign-in setup is shared with Y10 (`../Y10_BTEC_CDM/README.md`).

## Feedback

(Dated entries go here once lessons are taught: `/log-feedback`.)
