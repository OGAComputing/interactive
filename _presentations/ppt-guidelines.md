# PowerPoint Slide Guidelines — Y8 Python Unit 1

Use this document when creating lesson slides for Year 8 Python Unit 1.
It covers the school's pedagogical framework, lesson structure, cognitive load principles, and design constraints.

**Sections 1, 2, 4–7, 9 and 10 apply to every lesson deck** (any year, any unit). Section 9 is the approved build system: slide order, palette, fonts, sizes and icon rules. Section 10 is ISYS (I Say, You Say).

---

## 1. The Five Pillars

Every slide belongs to exactly one pillar. Display the pillar's icon in the **top-right corner** of the slide so students always know what mode they are in.

| Pillar | Purpose |
|--------|---------|
| **Recap and Recall** | Retrieval of knowledge from earlier in the unit (or prior units) — especially knowledge being built on in today's lesson |
| **Clarity of Learning Intentions** | Two questions: the **topic question** (spans the whole unit) and the **lesson question** (specific to this lesson) |
| **New Information** | Direct teaching and live modelling of the declarative and procedural knowledge required for the lesson |
| **Deliberate Practice** | Students apply the new information in a structured task |
| **Feedback** | Students receive feedback on their work — from the teacher, a peer, or the activity itself |

---

## 2. Typical Lesson Flow

A lesson moves through the pillars roughly in this order, but **New Information → Deliberate Practice → Feedback can repeat multiple times** within a single lesson if the lesson introduces more than one concept:

1. Recap and Recall
2. Clarity of Learning Intentions (topic question + lesson question)
3. New Information
4. Deliberate Practice
5. Feedback
6. *(Repeat 3–5 as needed)*

---

## 3. Y8 Python Unit 1 — Lesson Sequence

6 × 1-hour lessons (4 teaching + 1 assessment + 1 DIRT).

| Lesson | Focus | Core concepts |
|--------|-------|---------------|
| 1 | Output & sequence | `print()`, strings, quotes, syntax errors, debugging recipe |
| 2 | Variables & input | Assignment, `input()`, string concatenation, tracing |
| 3 | Data types & casting | `int` vs `str`, `int()`, arithmetic, type errors |
| 4 | Selection | `if`/`else` (binary only), conditions, indentation, `==` vs `=` |
| 5 | Assessment | Reading, tracing, spot-and-fix, one short write task |
| 6 | DIRT + creative Make | Act on feedback; own selection program |

Each teaching lesson (1–4) runs a **complete PRIMM cycle**: Predict → Run → Investigate → Modify → Make. The New Information pillar covers the declarative and procedural knowledge; Deliberate Practice covers Predict through Modify; Make is the culminating owned task.

---

## 4. Teaching Approach (inform slide design)

- **Live coding, not slide code**: new code is demonstrated by typing live in the IDE — slides frame the activity, they do not replace the coding. Avoid putting large code blocks on slides; use the editor instead.
- **Reading before writing**: students read and trace code before they write any. Slides should prompt tracing (e.g. "what will this output?") rather than asking students to produce code cold.
- **Variation theory**: hold most of a program constant, vary one thing. Slide prompts should highlight what has changed, not restate everything.
- **Planted bugs**: every Investigate step contains a deliberate bug. The slide's role is to direct attention to the error message, not to explain it — let the debugging recipe do that.
- **Debugging recipe**: introduced in Lesson 1, reinforced every lesson. Keep it visible (e.g. as a persistent footer or a standing reference slide).

---

## 5. Cognitive Load — Design Principles

### Avoid these traps

| Trap | What it looks like | Fix |
|------|--------------------|-----|
| **Split attention effect** | Code on one slide, explanation on the next; labels separated from the thing they label | Integrate explanation *into* the code (inline comments or callout arrows); keep related elements together on the same slide |
| **Redundancy effect** | Reading text aloud word-for-word while it is on screen; restating in text what a diagram already shows | Put on the slide only what you *won't* say — key terms, a diagram, a short prompt. Say the rest. |
| **Expertise reversal effect** | Support that helps novices gets in the way once students know the material: a full worked example of something they can already do, labels on syntax they have mastered, step-by-step prompts for a routine task | Fade support when retrieval shows the class is secure, not by lesson number. Drop labels and sub-goal prompts for anything already mastered; swap a full worked example for a completion problem or a straight "you do". Keep full support for whatever is new this lesson. |
| **Transient information** | A long explanation on one animated slide or spoken in one go, so earlier steps are gone before the last one lands | Leave each step on screen as the next one builds (e.g. a strip of steps along the bottom) so students can look back. |

### Lean into these

| Strategy | How to apply |
|----------|-------------|
| **Dual coding** | Pair a concept with a visual — a variable as a labelled box, execution as a numbered arrow, an error trace diagram. Visual and text together, not text alone. |
| **Modality** | Explain a diagram or code *out loud* while students look at it, rather than adding on-screen text beside it. Eyes take in the picture while ears take the explanation. |
| **Segmenting** | Build complex slides up on click, one part at a time (code → screen → memory), so students only see the step being explained. Pause between segments for a quick check. |
| **Signalling** | Point attention at what matters: highlight the line being discussed, colour-match a label to the part it names, dim what is not in play yet. |
| **Worked examples** | Show a complete, annotated piece of code before asking students to write. Use **faded guidance** across the unit: full example (L1) → partially complete (L2–3) → prompt only (L4). Fading is the fix for the expertise reversal effect: move on to the next stage when the class shows it is secure, not just because the lesson number has changed. |
| **Sub-goal labels** | Name the steps: *"Step 1: ask for input. Step 2: cast it. Step 3: do the maths."* These become the cognitive hooks students reuse when writing their own code. |
| **Notional machine** | Use explicit tracing — a table of variable values at each line — to build a shared mental model of execution. Slides can show a blank trace table; completing it is the deliberate practice. |
| **One idea at a time** (element interactivity) | A teaching slide teaches one idea: at most 2–3 new terms that must be held together. Too much for one slide → split it, don't shrink it. |
| **Pre-training** (define before use) | A term is taught before any slide uses it: in a label, a hinge option, a task step or a worked example. |
| **Coherence** | Nothing on screen that isn't needed for this idea: no decorative pictures, no story art on teaching slides, no extra parts in a diagram. |

### Checking a deck (every deck, every unit, before it is published)

Nick, 2026-12-13. Two parts: a measured audit, then a judgement pass slide by slide. Report both.

**1 · Measured:** `python audit_load.py <deck>.pptx --table --detail` (in this folder). It reads each slide's pillar
icon to know which slides teach, and flags: more than 3 points or 40 words on a teaching slide before any click (70
on other slides); a point over 2 lines or a banner (trap, rule, hinge answer) over 1, wrapped with the real fonts;
more than 2 highlighted phrases in a point, or a point almost all highlighted; more than 3 new key terms on a
slide; a term used before the slide that teaches it; a caption repeating the points; a point the notes repeat
word for word; text shrunk to fit; code over 6 lines; anything that leaves the slide on a click. A flag is a slide
to look at, not a verdict: fix it or say why it stays.

**2 · Judgement** (render the deck and look at each slide; the `--table` numbers help):

| Check | Passes when |
|---|---|
| One idea | Each teaching slide teaches one idea; the title names it |
| Short points | Points of one or two lines; banners one line; the rest is in the notes and said |
| Signalling | One or two highlighted phrases per point: the words that earn the mark. What is highlighted is what the notes say to point at |
| Picture | Shows only what the words name, beside them (spatial contiguity), with no caption repeating the card |
| Modality | The picture or code is explained aloud, not with on-screen text beside it |
| Redundancy | Nothing on screen that the teacher will read out (ISYS phrases excepted) |
| Segmenting | A slide with several parts builds on clicks, with a check between; earlier parts stay on screen |
| Worked example, then problem | Every "you do" has an "I do" of the same shape just before it, on a fresh example, on screen (not only spoken) |
| Expertise reversal | Full support only for what is new; secured content gets a completion problem or a straight "you do" (MTP and earlier decks) |
| Define before use | No term on a slide before the slide that teaches it (lesson question and Recap & Recall excepted) |
| Coherence | No decorative art or extra diagram parts on teaching slides |


---

## 6. Slide Design Constraints

- **Maximum 3 text areas or bullet points per slide** — usually 2. Everything else is spoken.
- Short phrases, not sentences. If a bullet needs a subordinate clause, it probably belongs in what you say, not on the slide.
- Code on slides: only when the code is the object of attention (e.g. a Predict prompt). Keep it short — 4–6 lines maximum. Use a monospace font and syntax highlighting if possible.
- Diagrams and visuals are preferred over text wherever dual coding applies.
- Avoid decorative images that carry no meaning — they add visual noise without reducing cognitive load.

---

## 7. Slide Types Reference

| Slide type | Pillar | What it contains |
|------------|--------|-----------------|
| Retrieval starter | Recap and Recall | 2–3 short retrieval questions (no answers on screen yet); a timer |
| Retrieval reveal | Recap and Recall | Answers revealed; brief discussion prompt |

**Recap and Recall — question design rules:**

- Questions must draw on knowledge from previous lessons in the unit (or prior units where that knowledge is being built on today). Do not recap content from the current lesson.
- **At least one question must be highly guessable** — a true/false, a fill-in-the-blank with a strong contextual cue, or a multiple-choice option. If every question is open-ended, students who feel uncertain will write nothing ("?" or "idk") and the retrieval practice is lost. A guessable question forces a committed answer from every student and gives you something to correct.
- Open-ended questions are fine alongside guessable ones, but should be short and concrete (e.g. "What does `print()` do?" not "Explain how Python programs work").
- **No two questions practise the same method** (Nick, 2026-11-27). Binary → hex and binary → denary both start with 8 4 2 1 over the bits, so together they are one question twice; turn one round (denary → binary) or swap it for another lesson's skill.
- **"Last lesson" questions in a concept unit test the key term, not an example** (Nick, 2026-12-15, Y7 Computational Thinking). Ask what last lesson's term means and/or why we use it ("Why do programmers break a problem down?"), not a detail of one worked example ("Which of these is a Level 2 part of the football match diagram?").
- Avoid questions that reward vague answers. "What did we learn last lesson?" invites nothing. "What is the word for a named storage location in a program?" does not.
| Learning intentions | Clarity of Learning Intentions | Topic question (unit-level); lesson question (today) |
| Declarative knowledge | New Information | Key term + visual or analogy; max 2 bullets |
| Live coding frame | New Information | Task prompt for the live demo ("watch what happens when…"); no code — code goes in the IDE |
| Predict prompt | Deliberate Practice | Short program (4–6 lines); "What will this output?" or "What value is in the variable after line 3?" |
| Trace table | Deliberate Practice | Blank table: columns = variables, rows = line numbers; students complete on paper or mini-whiteboards |
| Task slide | Deliberate Practice | One clearly stated task; link or filename for the interactive activity; no additional explanation |
| Feedback / reveal | Feedback | Expected output or worked answer; common mistake called out |
| Debugging recipe (reference) | — | Persistent reference slide shown during Investigate phases: *Read the last line → find the line number → read that line aloud → compare to what you meant* |

---

## 8. Unit-Level Questions (Clarity of Learning Intentions)

**Topic question (appears every lesson):**
> *How do we write programs that take input, process it, and produce the right output?*

**Lesson questions (replace each lesson):**

| Lesson | Lesson question |
|--------|----------------|
| 1 | How do we get a program to display information? |
| 2 | How do we store and use information in a program? |
| 3 | Why does the type of a value matter, and how do we change it? |
| 4 | How do we make a program choose between two options? |
| 5 | What have I learned about Python? |
| 6 | What did I get wrong, and how do I fix it? |

---

## 9. Approved Build System (all lesson decks and MTPs)

Use this for every lesson deck unless Nick says otherwise.

### Standard slide order

1. **Recap & Recall starter** — retrieval questions from last lesson **and** further back. Tag each question with a pill label showing its source lesson (e.g. "Last lesson", "Lesson 2"). Recap & Recall icon.
2. **Recap & Recall answers** — same layout, reveals the answers. Recap & Recall icon. It stays on the light background (see **Readability standard** below); the "— answers" title and the green correct marks make it look different from the starter.
3. **Title slide.**
4. **Topic Question** (unit-level, muted) + **Lesson Question** (this lesson, in a highlighted card). Clarity icon.
5. **Lesson content slides.**
6. **Plenary** — revisits the same Lesson Question as an exit task. Recap & Recall icon.

### Pillar icons (colour-coded)

| Pillar | Colour | File |
|---|---|---|
| Clarity of Learning Intentions | pink | `ClarityOfLearningIntentions.png` |
| New Information | yellow | `NewInformation.png` |
| Deliberate Practice | teal | `DeliberatePractice.png` |
| Recap & Recall | orange | `RecapAndRecall.png` |
| Feedback | blue | `Feedback.png` |

The PNGs are in `C:\Users\n.houlton_grange.out\Pictures\`.

### Design system

- **Reference template:** `component3_example_deck.pptx` (made in Claude web).
- **Build tool:** pptxgenjs. Pipeline: `node build_deck.js` → `validate.py` → `soffice --headless --convert-to pdf` → `pdftoppm -jpeg -r 150` for per-slide visual QA.
- **Layout:** `LAYOUT_WIDE` (13.33 × 7.5 in).
- **Palette:** cream background `#FAF6EC`, charcoal text `#1E1E24`, gold `#D8A73D` for fills and borders only, dark gold `#8A5A00` for gold-coloured text. The full set of colours is in **Readability standard** below.
- **Fonts:** each unit's own Google fonts (see **Unit theme variants**). Cambria / Calibri / Consolas are the Y9 Python kit's defaults and stay for Y9 Python only; any other deck built with that kit passes its own `fonts`, never the Office defaults (`audit_readability.py` flags them as `generic`).

### Readability standard: colour and type (every deck, every unit)

Nick, 2026-11-30, after comparing the dark and cream versions of the Y9 L5 Functions deck. **Every new or rebuilt deck uses dark text on a cream background.** This applies to every unit theme, which keeps its own accent colours and story but sits on the cream base. Grounds: dark-on-light (positive polarity) is read and proofread more accurately by readers of all ages (Piepenbrock, Mayr & Buchner 2013/2014); the British Dyslexia Association style guide asks for dark text on cream or pastel, not white or black, and no pattern behind text; warm backgrounds read faster than cool ones for readers with and without dyslexia (Rello & Bigham 2017); italics slow dyslexic readers, while plain sans-serif and monospaced fonts help (Rello & Baeza-Yates 2013/2016); and tightly packed letters hurt dyslexic readers (Zorzi et al. 2012).

**Backgrounds**
- Slide background: cream `#FAF6EC`. Never pure white, and never a dark slide background (the answers slide included).
- Cards and code panels: `#F1EADB` / `#EFEAE0` with a thin border.
- No texture, image or gradient behind text. Decoration (a story's frame damage, ornaments) stays at the outer edge and never runs under content.
- Output and terminal panels may stay dark (`#16161A`, or `#0E1512` for story terminals) because they show a screen. Keep them small, with text ≥ 7:1 (light grey `#E8E6E3` 14.5:1, phosphor green `#7EE2A8` 11.8:1).

**Contrast**
- All text has a contrast ratio of at least **4.5:1** against what it sits on. That covers labels, kickers, footers, timer chips, syntax colours and "dimmed" text; borders and icons need ≥ 3:1.
- Bright gold `#D8A73D` and other light accents (Okabe-Ito orange `#E69F00`, sky blue `#56B4E9`) score about 2:1 on cream, so they are **never used for text on a light background**. Use them as fills with charcoal text on top (7.5:1) or as borders.
- To show that something is not in play, or that an option is wrong, use a highlight band, a ✗ or a strike-through, not grey text. Dimmed text must still reach 4.5:1.

**Light colours for text (checked on all three light backgrounds; the lowest is shown)**

| Use | Colour | Contrast |
|---|---|---|
| Body text | charcoal `#1E1E24` | 13.8:1 |
| Muted text (topic question, captions) | `#55524C` | 6.5:1 |
| Gold-coloured text (lead-ins, labels) | dark gold `#8A5A00` | 4.9:1 |
| Correct / success | green `#1B6E35` | 5.3:1 |
| Error messages | red `#B3261E` | 5.5:1 |
| Code: strings (`str`) | dark orange `#8C4400` | 5.1:1 on a highlight band |
| Code: numbers (`int`) | dark blue `#0A5585` | 5.7:1 on a highlight band |
| Code: keywords (`def`, `if`, `for`) | purple `#6B2C91` | 7.3:1 |
| Code: function names | blue `#1D4ED8` | 5.6:1 |
| Code: comments | `#5F5B53` | 5.6:1 |

The string and number colours are darker shades of the activities' memory-view hues, so orange still means `str` and blue still means `int`. They are dark enough to stay above 4.5:1 on a highlighted line as well as on the code panel.

**Highlighted lines of code** (the band showing which line runs, a fixed highlighted line). On a light code panel, any tint pale enough for code to stay readable on it is only about 1.2:1 against the panel, so the tint alone can't be seen. Every highlight has a **3pt dark-gold border `#6E4700`** (6.8:1 on the code panel), with a 25% gold tint inside as an extra cue. Shapes and lines that carry meaning need at least 3:1 (WCAG 1.4.11).

**Type**
- No italics in student-facing text: use **bold** for emphasis (speaker notes may use italics).
- No narrow or condensed fonts (such as Anaheim) for anything students read; use the deck's normal body font.
- Body text left-aligned, line spacing about 1.2–1.5. ALL CAPS only for short labels, never for sentences.

**How the decks are seen** (Nick, 2026-11-30). Never printed and never projected. The teacher shows the deck on a large TV at the front, and screen-share software puts the same slides on each student's own monitor in front of them. Most students therefore read the slides at desk distance (about 50–70 cm), which is how the research behind this standard was done: Rello & Bigham (background colours) and Rello & Baeza-Yates (fonts) on computer screens, and the polarity studies on monitors, including "glance-like" reading (Dobres et al. 2017, where dark text on a light background read best in dim and bright rooms alike). The exception is Zorzi et al. (letter spacing), which used printed text. What follows from this:
- **Size:** 18pt body text is comfortable on a desk monitor (a display rule of thumb, AVIXA DISCAS: readable up to about 150–200 × the text's height, so on a 22–24″ monitor 18pt reads to about 1 m and 16pt to about 0.9 m). The front TV is for pointing at together, not for reading from the back of the room.
- **Contrast:** TVs and monitors hold their contrast (unlike projectors), so the 4.5:1 floor, which was written for screens, applies as it stands. A big bright TV in a dim room causes glare, so the cream background is better than white.
- **Screen sharing compresses the picture:** thin lines, small text and subtle colour differences are the first things to blur, which is another reason for rules 1 and 2.
- **Students can't zoom or recolour a broadcast screen.** The copy attached to the Classroom post is the one they can adjust, which is why rule 3 matters.

**Rule 1 · Colour is never the only signal** (WCAG 1.4.1). About 1 boy in 12 has red–green colour blindness. Whatever colour marks, something else marks too:
- Correct answers carry ✓ (wrong ones ✗) as well as green; a highlighted option is also bold.
- Shapes or lines that tell things apart by colour (the gold "just ran" and green "runs next" boxes on Which line runs next?) also differ in line style (solid vs dashed) or carry a label. Green outlines and jump arrows are dashed; the gold current-line band is solid and shaded. A thick border shows *that* a line is marked, but not *which kind* of mark it is: dark gold and dark green look alike to a red–green colour-blind reader.
- Instructions never name a colour: "The shaded line has just run", not "The gold line has just run" (speaker notes too, as the teacher reads them aloud).

**Rule 2 · No small capitals.** Labels, kickers and pills ("Topic question", "Your task", "Next line", "Choose A, B or C") are written in sentence case at 16pt or more. Capitals take away the word shapes readers rely on, and the British Dyslexia Association advises against them; small text is also the first to blur when the screen is shared. Program output and code in Consolas keep their own case.

**Rule 3 · The deck works as a document** (the copy attached to the Classroom post, opened with zoom or a screen reader):
- Every slide has a title in the title placeholder, unique within the deck (screen readers list slides by title). Chapter cards and story slides need one too: "Chapter 5: The Drone — the task", "The story so far: The Drone".
- Every picture has alt text, or is decorative (station frame art); code is always real text, never a picture.
- The title is the first thing on the slide in reading order (reading order is drawing order), ahead of the content.

**QA check:** run `python audit_readability.py <deck>.pptx` (in this folder) on every built deck. It checks contrast, dark backgrounds, italics, small text, small capitals, narrow fonts, colour-only signals, alt text, titles and reading order. It judges each text box by its centre point, so also look at the rendered slides: text spilling out of its box is the usual miss, and gold or orange text on cream the usual colour failure.
- **Design around Google fonts** (Nick, 2026-11-03): decks are taught from Google Slides, so any new deck, kit or theme variant uses fonts from Google Fonts (they show in Slides as they do in PowerPoint). Don't pick a Windows-only font such as Bahnschrift or Segoe UI: Slides swaps it for another. Measure character widths for any `fit: 'shrink'` sizing from the Google font's own file.
- **Minimum font sizes:** body, bullet and card text **≥ 18pt**; callout banners and Turn & Talk prompts ~19–25pt; labels, kickers, pills and timer chips **≥ 16pt in sentence case** (Readability standard, rule 2; they were 12–14pt capitals until 2026-11-30). Only teacher-facing text (the footer, the ISYS phrase, the story status line) may be smaller.

### Icon rendering rules

- Source PNGs may have an opaque white background, and simple colour-keying leaves a halo. The correct fix: detect the non-white pixels → find the circle's bounding box → compute the true centre and radius geometrically → build a fresh alpha mask from that geometry (4× supersample, then downsample for a clean 1px anti-aliased edge). This keeps the inner white glyph opaque and gives a crisp, single-colour circle with no fringe.
- **Never add a drop shadow to icons.** They must sit flat.
- **Z-order:** call `addIcon()` *after* any background shapes that would otherwise cover it. pptxgenjs draws in the order shapes are added and has no z-index option.

### Unit theme variants

A unit with a story layer can restyle the deck to match it, but keeps the slide order, pillar icons, fonts, minimum sizes, Section 5–6 rules and the **Readability standard** above.

**Every unit must look different from the others** (Nick, 2026-11-30: decks that drift towards one look are boring for students and teacher). The readability standard fixes the *rules* (light teaching slides, 4.5:1, sentence-case labels, no italics or narrow fonts), not the *look*: each unit keeps its own background tint, accent hues, typefaces and story layer. When a new unit is themed, compare it with the existing ones side by side before building.

**A visual thesis for every unit** (Nick, 2026-12-14, taken from the `frontend-slides` skill). A unit's theme names four things, and its entry below records them:
1. **Typefaces:** a heading and a body font from Google Fonts (plus a mono for code), none of them an Office default, and not a pair another unit uses.
2. **A committed palette:** one background tint, one ink, one or two accents, chosen for the subject; no other unit's background hue.
3. **A layout system:** where the title, the content and the picture sit, and the shapes it uses (square corners and heavy rules; thick outlines and hard shadows; exam paper). Recognisable from a thumbnail.
4. **One signature device,** tied to the subject or the story, that no other unit uses: Y10's print rules, Y9 Creative Media's ticket stubs and equaliser, Y7's halftone dots and offset shadows, Y11's highlighter and examiner's marks, Y9 Python's station damage at the frame. It sits in the furniture (title band, frame, footer, card edges), never on the teaching content, so it costs no attention (Coherence, §5).

**Pick the look from previews, not a description.** Before the first deck of a new unit, build three two-slide previews (the cover and one real teaching slide from Lesson 1): one **safe** (the subject's own conventions), one **bold**, one **wildcard**. Each states its visual thesis. Put them on a contact sheet beside one teaching slide from every existing unit (`contact_sheet.py`, below) and let Nick choose or mix. `/lesson-deck` has the steps.

**Banned looks** (the generic "AI deck"; a slide that does one of these is redesigned, not kept):
- Office or web default fonts for anything students read: Calibri, Cambria, Arial, Aptos, Times New Roman, Segoe UI, Inter, Roboto (Y9 Python's Cambria / Calibri excepted, above).
- Everything centred: centre a cover title or one big statement, never a slide of points (`audit_load.py` flags `centred`).
- The same slide over and over: a lesson of title-plus-boxes slides with one layout. Vary the layout with the job: a diagram slide, a worked example, a hinge, a task card (`audit_load.py` flags 3 in a row as `same`).
- Rows of identical cards as the answer to every slide, and a card around text that needs none.
- Decoration that means nothing: drop shadows, glows, glass or gradients that don't belong to the unit's layout system; stock clip-art and 3D illustrations; icons beside every point.
- The generic AI palette: indigo `#6366F1` or purple-to-blue gradients on white.
- Build text left on a slide: TODO, FILL IN, recipe or helper names, `undefined`, `{{…}}` (`audit_readability.py` flags `leak`).

**Checking the look** (every deck, with the readability and cognitive load checks): `python contact_sheet.py <deck>.pptx` puts every slide on one page as a thumbnail. Look at it before the slides one by one: the deck should have a rhythm (layouts change with the job, the dark cards mark moments), every title should be readable at that size, and the unit's signature device should show on every slide. `audit_load.py --table` gives each slide's layout a letter, and its summary counts the different layouts.

**Plan around the pictures.** Before writing the slide list, sort the pictures the lesson has (supplied, found or drawn) into usable and not usable: sharp enough at full slide width, says the one thing the slide is about, leaves room for its words. Plan the slides around the usable ones, rather than adding pictures to a finished text plan. Where no good picture exists, a diagram, shape or pattern drawn in the build script is a first-class answer (§5, Dual coding), never a stock photo of something nearby.

Since 2026-11-30 the Y9 kit's `write()` turns every teaching slide light with the unit's own light palette (`createDeck({ light })`, applied by `theme_light.py`); story slides (title, chapter card, story so far, the hidden teacher slide) stay dark, as they hold little text in large type. Rules 1–3 are built into the kits through `deck_rules.cjs`.

- **Y10 BTEC Creative Media — Component 1, *Front Page*** (`_presentations/Y10_BTEC_CDM/`): an editorial / magazine look, chosen so these decks don't resemble the Computing ones. **This variant changes the fonts and palette** (Nick's decision, 2026-10-23): Barlow Bold headlines (Oswald until 2026-11-30: too narrow, §9), Lato body, upright Lora quotes (Google fonts, since 2026-11-03: the decks are published as Google Slides); paper / ink / one print red; square corners and heavy rules. Slide order, pillar icons and minimum sizes stay. Start from that folder's `README.md` and `C1_Deck_Template.pptx`; recipes are in `c1_kit.cjs`.

- **Y9 Creative Media taster, *Tour Ticket*** (`_presentations/Y9_Creative_Media/`): blush `#FCEEF3` with plum ink `#2B1036`, hot pink and coral ticket stubs (fills only; pink text is `#A3125F`), an equaliser in the footer. Montserrat headings / Lato body (Trebuchet MS until 2026-12-04: it looked dated; Montserrat is installed per user on this PC for renders). Recipes are in `cm_kit.cjs`; copy `build_L1.cjs`.

- **Y7 Computational Thinking, *Pop Art*** (`_presentations/Y7_Computational_Thinking/`): built from the approved slide template in `_drafts/Y7_Computational_Thinking/demo.html` (Nick, 2026-12-04). Aqua `#DDF6F3` teaching slides under a turquoise or pink title band (a yellow slash and white halftone dots at the right, behind the pillar icon only), petal-pink `#FFE9F0` panels with thick charcoal outlines and hard offset shadows, charcoal ink; dark pink `#B0124F` and dark teal `#00695F` are the only coloured text. Titan One headings / Lexend body (`install_fonts.ps1` installs both for renders). The cover is full pop art with the title in a petal cloud. Decomposition diagrams use `tree()`, with the same level key down the left as the activity pages. Recipes are in `ct_kit.cjs`, art in `art/` (drawn by `make_art.cjs`); copy `build_L1.cjs`.

- **Y11 J277 revision, *Exam Room*** (`_presentations/Y11_J277_Revision/`, 2026-12-12): a marked exam script. Pale sage `#EDF2EA` with dark green-black ink `#15231F`, highlighter-yellow fills `#F2D14B` (never text), deep teal `#0B5F66` for coloured text; title and task cards dark slate green. Archivo / Atkinson Hyperlegible / Source Code Pro (`install_fonts.ps1`). Built with the Y9 kit (`createDeck({ ...require('./xr_theme.cjs') })`) and the unit's slide types in `xr_kit.cjs` (`knowSlide`, `marksSlide` with the examiner's ✓ / NE / ✗, `boardsSlide`, `workedSlide` a worked example in OCR exam reference language with its tests (never Python), `traceSlide`, `timedSlide`); every slide's notes start with its minutes in the hour. Copy slides from `build_template.cjs`; the README has both hours minute by minute.

- **Y8 Data Representation** (`_presentations/Y8_Data_Representation/`): **not charcoal and gold** (Nick, 2026-11-03: don't reuse the black and amber look). Teaching slides are cool pastel blue `#EAF1FB` with indigo ink `#1E1B4B`, a sky-blue accent (fills `#38BDF8`, text `#075985`) and pastel lavender `#ECE9FA` cards (`dr_theme.cjs`); the title and task cards stay deep indigo. Lora / Lato / Ubuntu Mono. Built with the Y9 kit (`createDeck({ palette, fonts, station: 'none' })`); the palette is in `build_L1.cjs`, so copy it for later lessons. Slide order, pillar icons and minimum sizes stay. **Signature device: none yet** (2026-12-14): its slides are pastel boxes throughout, so pick one with Nick before the next Y8 deck.

- **Christmas one-off (Y8 and Y9), *Fairy Lights*** (`_presentations/Seasonal_Christmas/`, 2026-12-14): a copy of the Tour Ticket kit (`xmas_kit.cjs`) dressed for Christmas; Nick relaxed the readability rules for this one-off (snow and decorations welcome), but teaching slides stay light. Warm snow `#FBF7F0`, pine ink `#14281D`, red `#C8102E` and pine green `#1E6B3A` stubs with white text, gold `#E3B23C` fills only; Titan One headings (the page's display font) / Lato body. Signature device: fairy lights along the top edge and a snowdrift on a pine band along the bottom; the cover, unlock and teacher slides are night blue with falling snow. Pictures and decorations come from `make_pictures.py`. Not a unit look: don't reuse it for a unit.

- **Y9 Python — *Station Zero*** (survival horror, `Y9/Python/`): teaching slides are warm cream with charcoal ink and the station damage at the frame edge; the title, chapter cards and story-so-far slides stay charcoal (the switch to dark marks a story moment). Gold is used as the station's hazard/warning colour (dark gold `#8A5A00` as text), and a dim phosphor green (Consolas) is kept for story text only: chapter cards and terminal logs. Alarm red appears **only** on error messages. The Recap & Recall starter stays light (off-white) so the answers slide can be the dark one. The story appears in two places only, as in the activities: a chapter card before the task and a cliffhanger at the end. Content slides carry no decorative horror imagery. Code uses Consolas, coloured like the activities' memory view: strings in Okabe-Ito orange (`str`), numbers in sky blue (`int`), so slides and activities use the same type colours.
  - **Start from `_presentations/Y9_Python/README.md` and `Y9_Python_Deck_Template.pptx`** (one example of every slide type, with guidance in the speaker notes). The README holds the unit's rules and the running feedback log; the template's rules slides are generated from it.
  - Slide types are functions in `sz_slides.cjs`, drawing parts in `sz_kit.cjs`. A lesson deck is one builder script (`build_L1.cjs` is Lesson 1); copy it for a new lesson. On Windows, call `soffice.exe --headless --convert-to pdf` directly — the pptx skill's `soffice.py` wrapper uses Unix sockets and fails.

---

## 10. ISYS (I Say, You Say) — every lesson deck

Nick's directive, 2026-11-18. Every lesson has **at least one and at most three** ISYS moments. Nick can allow a lesson a fourth (Y8 Data Representation L4 Logic Gates, 2026-11-27: Logic gate, AND gate, OR gate, Truth table); the builder then passes `createDeck({ isysMax: 4 })`.

**Choosing what to flag**
- The 1–3 most important pieces of **declarative** knowledge in the lesson: key vocabulary, definitions, facts or short rules ("Bit … one binary digit", "Condition … a True/False test"). **Y11 J277 revision:** 3 is a target, not a limit: critical foundation knowledge or a point the exams test very often may take a lesson past 3 (Nick, 2026-12-13; `Knowledge Base/j277_isys_evidence.md`).
- Term and fact are each **1–4 words**, with exactly one correct answer, and **worded identically** every time they appear in the lesson: slides, notes, questions, worksheets and the activity page. If a slide says it differently, change the slide.
- Never flag reasoning, explanations, "why" questions or multi-step processes. In a procedural lesson (tracing, writing code, converting numbers) flag the term or rule the procedure relies on ("Selection … choosing which code runs"), not the steps.
- **Plain words, exam keyword** (Nick, 2026-11-19): the term is the subject's exam keyword where there is one (for Computing, check the OCR J277 glossary in the Question-Engine repo, `knowledge/ocr-j277/*.organiser.yaml`), and the fact is a short definition a student that age can say back, never an abstract one ("Variable … stores data", not "named storage location"). The fact says what the thing **is**; what it does goes in the Say line ("Indentation … lines moved inwards"). Drop details that are only syntax (`==`, `range(n)`) rather than flag them.
- **Read the Check and Reverse questions aloud before keeping a phrase** (Nick, 2026-11-19). Each must sound like a real question with exactly one answer. The defaults, "What is *fact*?" → *term* and "What does *term* mean?" → *fact*, only work when the fact is a noun phrase ("a whole number"). When it is a verb or a clause ("stores data", "takes it in") or the default is ambiguous ("What is 4 bits?"), write the questions: `check: 'What stores data?'`, `reverse: 'What does a variable do?'`. The answers stay the term and the fact, word for word.

**Marking the slide: the phrase and the ISYS dot** (Nick, 2026-11-18)
- In the bottom-right corner: the phrase ("Bit … one binary digit"), then a small filled dot (0.08″) just left of the slide number, both small and in the slide number's own colour. Students read it as part of the footer; teachers learn to look for it.
- Only on slides where an ISYS moment happens. Never on any other slide, and never over content (keep that corner of the footer row clear).
- The same mark in every deck (all units use it), so teachers recognise it anywhere.
- On an animated slide, tie a phrase to the click where you teach it (`click: k`; Y9/Y8 kit). The corner then swaps with the animation, showing only the phrase being taught now (Nick, 2026-11-19).
- Flag a phrase where it is taught, not on a later slide (an answers slide, the next example): once the class has already used the word, the ISYS feels like a repeat (Y9 L5 Call, 2026-11-19). If the corner would give away a click reveal, tie the phrase to that click. When the slide is named after the term (an "AND: both must be true" slide), show the phrase as the slide opens, not on the slide's last click: there it comes too late to say as the idea is introduced (Y8 L4 AND and OR, 2026-11-30). Y10's kit has no click animations, so `click:` stops its build.

**Teacher script** (in that slide's speaker notes, exactly this format):

```
ISYS:
- Say: "[full sentence containing the phrase]"
- I say, you say: "[term]" … "[definition/fact]"
- Check (in 3, 2, 1): "What is [definition/fact]?" → "[term]"      (or the phrase's own check question)
- Reverse (in 3, 2, 1): "What does [term] mean?" → "[definition/fact]"   (or its own reverse question)
```

**Lesson summary: a hidden teacher slide** (Nick, 2026-11-18). Slide 1 of every deck is hidden (it never shows in the slideshow) and lists the lesson's ISYS phrases: term … fact, the slide it's on, the Say line, Check and Reverse. Its notes start with the same list. Slides are numbered from 0, so the hidden slide is 0 and Recap & Recall is still slide 1 in PowerPoint.

**Hub setup on its own hidden slide** (Nick, 2026-11-30). A deck whose lesson is assigned from the hub (`createDeck({ hub })`, Y9 Python and Y8 Data Representation) has two hidden slides at the front, one topic each: slide 0 "Before the lesson: assign it on the hub" (the four steps with screenshots, the settings-cog and open-from-Classroom lines, the steps in its notes), then slide 1 the ISYS list. Never squeeze the two onto one slide. PowerPoint can't number from below 0, so in these decks Recap & Recall is slide 2; the ISYS list's slide numbers still match what PowerPoint shows.

**How to build it**: both kits have `K.isys(slide, { term, fact, say, check?, reverse? })` (shared code in `_presentations/isys.cjs`). It draws the phrase and the dot, writes the script into the notes, and fills the hidden teacher slide when the deck is written (`DECK_SHOW_HIDDEN=1` builds it visible, to render and check it). The build fails if the deck has no phrase or more than three, a term or fact is over 4 words, one term gets two different facts, the Say line doesn't contain both word for word, a Check question contains its answer (the term) or a Reverse question its answer (the fact), or one term is asked two different ways. Every build prints each phrase's Check and Reverse questions: read them aloud. Deck templates pass `createDeck({ template: true })` and show one example.
