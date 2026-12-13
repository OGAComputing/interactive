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
| `knowSlide` | New information | The chunk's knowledge as the page's card: 2–3 points with the mark-earning words highlighted (`==words==`), a picture beside it, the exam trap on a click. `reveal: true` brings each later point (and its part of the picture, `a.at(i, fn)`) on a click, for a list of separate ideas. ISYS phrases go here |
| `marksSlide` | New information (I do) or Feedback (stop) | How the marks go: an exam question and a student's whole answer, unmarked (as on `markItSlide`); the teacher says how many marks they think it gets, then each click marks a line (✓ / NE / ✗ in the margin, the earning words highlighted); the total and the rule on the last click. The I do uses a **fresh question, never one on the page**; the stop slide uses the page's question, with a made-up answer showing the slips most of the class made |
| `markItSlide` | Deliberate practice (you do) | You mark it on boards: a made-up student's answer, unmarked; students write the mark out of N **and the words that earned it**. Click 1: the examiner's ✓ / NE / ✗, the earning words highlighted, the total; click 2: the rule. Only after a `marksSlide` I do has modelled the marking; it replaces the later I do slides. Fresh question; vary the score across the deck (0, part, full) and make one 0 sound good |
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
| 0–4 | Recap & Recall | Recap & Recall | Do now on paper: four written exam questions (1 or 2 marks each, no multiple choice), one from each of four earlier lessons (two at least 3 weeks back) |
| 4–5 | Recap & Recall — answers | Recap & Recall | Self-mark; wrong ones go on their revision list |
| 5–6 | Title · questions | Clarity | Topic question (every lesson): *How do I turn what I know into marks in the J277 exams?* Lesson question: today's pools |
| 6–12 | Task: tab 1, the warm-up | Deliberate practice | A pre-test: they try first, then read the cards that open |
| 12–14 | `knowSlide` | New information | The card's key words; **ISYS 1** |
| 14–16 | `marksSlide` (I do) | New information | One fresh exam question with a whole answer; the teacher thinks aloud how many marks, then marks it line by line; the rule |
| 16–17 | `boardsSlide` | Deliberate practice | Hinge on boards; reteach from the card if many miss it |
| 17–25 | Task: tab 1, the exam questions | Deliberate practice | From memory (cards folded); first go is the exam mark |
| 25–27 | `marksSlide` (stop) | Feedback | The mark most of the class dropped, on a made-up answer |
| 27–45 | The same five chunk slides for tab 2 | | **ISYS 2** on its `knowSlide`; warm-up 5 min; `markItSlide` (you mark it) in place of the I do |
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

Four cards from four different earlier lessons, at least two from 3+ weeks back once the series allows. **No multiple
choice** (Nick, 2026-12-13): each card tests a knowledge point as a written exam question worth **1 or 2 marks**
(State / Give / Identify [1], Describe or a point + expansion [2]), with its marks shown and the answers slide giving
the mark scheme's words for each mark. No two cards on the same method; no card that gives its answer away (§7). Pills name the lesson ("Lesson 4", "Last lesson"). Lesson 1 has no earlier lesson: its cards come from Y10.

## ISYS phrases (from the past papers, for Nick to review before each deck is built)

Each lesson aims for **3** (a target, not a limit: Nick, 2026-12-13): critical foundation knowledge or a point the
exams test very often (most series, or many marks) may take it to 4 or 5. Each is the J277 keyword and a plain fact of 1–4 words, worded the same on the slide and the page.
Chosen from the 12 J277 papers (sample, June 2022–2026): first the area's **foundation** (what its other points
need), then the **most-tested points** (series, then marks). The evidence, counts and what changed are in
`Knowledge Base/j277_isys_evidence.md`. Check and Reverse default to "What is *fact*?" / "What does *term* mean?";
★ marks a fact that needs its own questions; **+** marks a phrase past the target of 3.

| Lesson | Phrases |
|---|---|
| L1 1.1 | CPU … fetches, decodes, executes instructions · Program counter … address of next instruction · Embedded system … computer inside a device ★ |
| L2 Programming 1 | Variable … named value that changes ★ · MOD … the remainder · Casting … changing the data type |
| L3 1.2a | Volatile … lost when power off · ROM … stores start-up instructions · Characteristics … capacity, speed, durability, cost ★ · + Storage types … magnetic, optical, solid state ★ |
| L4 1.2b | Binary … base 2 · Left shift … ×2 each place ★ · Nibble … 4 bits · + Hexadecimal … base 16 · + Kilobyte … 1000 bytes |
| L5 Programming 2 | Selection … chooses which code runs · Trace table … tracks variable values |
| L6 1.2b | Character set … every character's binary code ★ · Sample rate … samples per second · Bit depth … bits per sample · + Metadata … data about the file · + Lossy compression … permanently removes data |
| L7 1.3a | LAN … network on one site · Star topology … all connect to a switch ★ · Mesh topology … devices connect to each other ★ · + The cloud … storage on remote servers |
| L8 Programming 3 | Iteration … repeating code · Count-controlled loop … repeats set times ★ · Condition-controlled loop … repeats until a condition ★ |
| L9 1.3b | Protocol … rules for communication · IP address … identifies a device on a network ★ · MAC address … unique hardware address |
| L10 1.4 | Malware … malicious software · Firewall … prevents unauthorised access · Penetration testing … finds weaknesses first ★ |
| L11 SQL 1 | Field … one column · Record … one row · WHERE … picks the records ★ |
| L12 1.5 | Operating system … manages the hardware ★ · Utility software … housekeeping and maintenance tasks · Defragmentation … moves file parts together ★ |
| L13 1.6 | Ethical issue … is it right? ★ · Data Protection Act … protects personal data · Computer Misuse Act … unauthorised access is illegal ★ · + Copyright Act … protects creators' work |
| L14 Programming 4 | Concatenation … joining strings · Substring … part of a string · .length … number of characters |
| L15 2.1 | Abstraction … removing unnecessary detail · Binary search … needs sorted data · Bubble sort … swaps adjacent pairs ★ · + Decomposition … breaking into smaller parts · + Merge sort … split, then merge in order ★ |
| L16 2.2 | Integer … whole number · Real … decimal number · Three constructs … sequence, selection, iteration ★ · + Boolean … True or False |
| L17 Programming 5 | Array … fixed list, one data type ★ · Index … position, starting at 0 ★ · + 2D array … rows and columns |
| L18 2.3 | Validation … checks input is sensible · Boundary data … edge of the valid range · Logic error … runs, wrong result ★ · + Erroneous data … should be rejected ★ |
| L19 2.4 | AND … both inputs 1 ★ · OR … either input 1 ★ · NOT … flips the input ★ |
| L20 Programming 6 | Function … returns a value ★ · Procedure … returns no value ★ · Parameter … value passed in |
| L21 2.5 | High-level language … English-like, needs translating ★ · IDE … tools for writing code · Compiler … translates all at once ★ · + Interpreter … translates line by line ★ |
| L22–L27 | Revisits: the earlier lessons' phrases again, Check and Reverse only; L23 adds File … data kept after closing; L26 adds Syntax error … breaks the language's rules ★ · Maintainability … easy to read and change ★ · Authentication … confirms who you are ★ |
| L28–L33 | The phrases behind the most-dropped marks (chosen once the mini paper is marked) |

## Publishing to Drive

Lesson decks are published as Google Slides to Key Stage 4 › [GCSE Computer Science (J277)](https://drive.google.com/drive/folders/1tB2z1zvDdrRbsTKgzYzZYA-L5KmYXm4c) › Exam Room revision (made by the first publish). `node publish_to_drive.cjs` rebuilds every `build_L<n>.cjs` deck, uploads each deck whose slides changed to a folder named after it, and writes its Slides ID into `../lesson-slides.json` under `Y11/J277_Revision/<deck>`, so the hub's Assign button attaches it to the lesson's Classroom post (every lesson is posted that way). **A deck's name must match its lesson folder.** The template deck is never published. Google Slides has all three fonts, so the published decks need no installing. Commit `drive.json` and `lesson-slides.json`. Edits made in Slides would be lost on a republish, so the publisher stops if a deck was edited there: move the edit into the builder, then run with `--discard-slides-edits`. Sign-in setup is shared with Y10 (`../Y10_BTEC_CDM/README.md`).

## Feedback

(Dated entries go here once lessons are taught: `/log-feedback`.)

- **2026-12-13 · Cognitive load: one idea per knowledge slide** (Nick, on L1's "The CPU and its registers": too dense
  even for revision). A knowledge slide teaches one idea: at most 2–3 new terms, 2 short points (one line or two each),
  one or two highlighted phrases per point (when everything is highlighted, nothing is). The picture shows only what the
  words name (no extra parts), and has no captions that repeat the card. Banners (trap, rule, hinge answer) are one line;
  the rest goes in the notes and is said. Split a slide rather than squeeze it: L1's became "The fetch-execute cycle"
  and "Two registers". Every deck gets a cognitive load pass, slide by slide, before it is published.
- **2026-12-13 · Reveal a list of separate ideas, don't split it** (Nick, on L1's "Three things that make a CPU faster").
  Three independent factors (clock speed, cache size, cores) stay on one slide but arrive one per click, each with its row
  of the picture, a check before the next click, the trap last; one or two highlights per point. Reveal suits ideas that
  don't depend on each other; ideas that must be held together to make sense still get split into slides. The cognitive
  load pass is `audit_load.py` plus the checklist in `../ppt-guidelines.md` §5.
- **2026-12-13 · Students mark it, after the first I do** (Nick, on L1's "How the marks go" slides). The first marks
  slide in a lesson stays an I do (`marksSlide`): students have to see the marking before they can do it. Later ones
  become `markItSlide`: a made-up answer worth anything from 0 to full marks, and students write on boards the mark
  and the words that earned it. Vary the score across the deck and make one 0 sound good. L1: CU and ALU (I do, 2/2),
  clock speed (1/2), the right CPU (0/2, then the full answer modelled aloud).
  The I do matches it (Nick, same day): the whole answer is on screen from the start, the teacher says how many marks
  they think it gets and why, then marks it a line a click. Stop slides work the same way.
