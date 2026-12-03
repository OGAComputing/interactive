# Y9 Python lesson decks (Station Zero)

PowerPoint decks for the Y9 Python unit, themed for the unit's *Station Zero* survival-horror story. Every deck follows the school-wide rules in [`../ppt-guidelines.md`](../ppt-guidelines.md) (§9 is the approved build system), plus the rules and feedback below.

**Start here:** open **`Y9_Python_Deck_Template.pptx`**. It shows one example of every slide type, in lesson order, and each one's speaker notes say when to use it and what to watch for. Its first slides repeat the rules and feedback log from this file.

## Files

| File | What it is |
|---|---|
| `Y9_Python_Deck_Template.pptx` | The template deck: one example of each slide type, with guidance in the speaker notes |
| `L1_Python_Refresh.pptx` | Lesson 1 deck (Wake Up, then Life Support, which is now an optional bonus round) |
| `L2_Selection.pptx` | Lesson 2 deck (Proximity) |
| `L3_While_Loops.pptx` | Lesson 3 deck (Locked In) |
| `L4_For_Loops.pptx` | Lesson 4 deck (Distress Signal) |
| `L5_Functions.pptx` | Lesson 5 deck (The Drone) |
| `L6_Assessment.pptx` | Lesson 6 deck (Systems Check, the assessment) |
| `L7_Last_Stand_2.pptx` | Lesson 7 deck (Last Stand, the SRT lesson). `L7_Last_Stand.pptx` is the first version's, for the class that started it |
| `build_template.cjs` | Builds the template deck (re-reads this README for the rules slides) |
| `build_L1.cjs` | Builds the Lesson 1 deck: copy this file to start a new lesson's deck |
| `build_L2.cjs` | Builds the Lesson 2 deck (draws by hand: the selection flowchart, on L3's geometry, and two animated "Watch it run" models of one if / else, True then False, and a "Which line runs next?" We do on a new one) |
| `build_L3.cjs` | Builds the Lesson 3 deck (draws by hand: the selection/iteration flowcharts, the animated "Watch it run" trace, "Which line runs next?" (We do and You do)) |
| `build_L4.cjs` | Builds the Lesson 4 deck (draws by hand: a beacon display where the turtle draws in step with the animated "Watch it run", the We do / You do with sketched answers, the logic-error feedback) |
| `build_L5.cjs` | Builds the Lesson 5 deck (draws by hand: an animated "Watch it run" of a def and its call (Python learns the name, the call jumps in, then carries on), an animated I do with two functions (the bar jumps between them, an arrow for each jump in and back), a "Which line runs next?" We do on two functions, and the mid-activity stop on a loop inside a function and one function calling another) |
| `build_L6.cjs` | Builds the Lesson 6 deck (draws by hand: how the assessment works, the task card with the seven sections in place of the P-R-I-M-M strip, two kinds of error side by side, and the breach: the cliffhanger for the whole class, MTP Decision 18) |
| `build_L7.cjs` | Builds the Lesson 7 deck (draws by hand: how today works (repairs, trap it, the ship docks), the Part 1 and Part 2 cards, a mid-activity stop on calling a function before Part 2, and the evacuation code EVACUATE as the **last slide**, for students not signed in: MTP Decision 19) |
| `sz_slides.cjs` | The slide types ("recipes"), one function each |
| `sz_kit.cjs` | Drawing parts: palette, layouts, code panels, terminals, variable boxes, badges |
| `publish_to_drive.cjs` + `drive.json` | Uploads lesson decks to the "Y9 Python Unit 1" Drive folder as Google Slides (see Publishing to Drive) |
| `clean_icons.py`, `icons/` | The five pillar icons, edges rebuilt from the circle's geometry |
| `make_station_art.py`, `station/` | The station-state damage layers (frost, alarm edges, hazard stripes, static, cracks) as see-through PNGs |

## Building

```
npm install -g pptxgenjs          (once)
node build_L1.cjs                 → L1_Python_Refresh.pptx
node build_L2.cjs                 → L2_Selection.pptx
node build_L3.cjs                 → L3_While_Loops.pptx
node build_L4.cjs                 → L4_For_Loops.pptx
node build_L5.cjs                 → L5_Functions.pptx
node build_L6.cjs                 → L6_Assessment.pptx
node build_L7.cjs                 → L7_Last_Stand_2.pptx
node build_template.cjs           → Y9_Python_Deck_Template.pptx
```

Close the `.pptx` in PowerPoint first, or the build can't save over it. To check the slides as images: `soffice --headless --convert-to pdf <deck>.pptx`, then `pdftoppm -jpeg -r 80 <deck>.pdf slide`.

A render shows every click at once. To check one moment of an animated slide, build with `DECK_CLICK=<n>` (and `DECK_OUT=<somewhere else>.pptx`): every slide is then built as it looks after click n.

**Animation:** `K.onClick(s, k, draw)` fades in what `draw` adds on click k; `K.onClick(s, k, draw, until)` also fades it out again on click `until`. Use that for a highlight that moves from line to line, or a value in a box that gets replaced (L3 slide 10, "Watch it run").

## Publishing to Drive

Lessons are taught from Google Slides in the [Y9 Python Unit 1](https://drive.google.com/drive/folders/19JnPbF7xfcnIQVQkoz4rG7Uv9Mdqja9E) Drive folder. `node publish_to_drive.cjs` rebuilds every `build_L<n>.cjs` deck, then uploads each deck whose slides changed to a folder named after it (`L3_While_Loops/L3_While_Loops`), converted to Google Slides, and writes its Slides ID into `../lesson-slides.json` so the hub's Assign button attaches it. Commit `drive.json` and `lesson-slides.json`. A republish replaces the contents of the same Slides file, so links in Classroom keep working, but **edits made in Slides are lost**: change the builder instead. `--dry-run` lists what would go up; name a deck to publish only that one; `--force` republishes unchanged files. `/deploy` and `/lesson-deck` run it. Decks in `drive.json`'s `manual` list were put on Drive by hand and are left alone (none now: L1 joined the publisher on 2026-11-19, keeping its two Slides edits). Click animations, exit fades included, and the fonts survive the import (L3 played correctly in Google Slides, 2026-11-04). The script shares `../drive_publish.cjs` and the one-time sign-in setup with Y10 (see `../Y10_BTEC_CDM/README.md`). **Edit the builder, not the Slides copy:** a publish replaces the Slides file's contents, so the publisher stops, naming the deck, if it has been edited in Slides since it was published (move the edit into the builder, then `--discard-slides-edits`).

**Making a new lesson's deck:** copy `build_L1.cjs` to e.g. `build_L2.cjs`, change the output name, footer and content, and keep the slide order. Every slide is one recipe call with its content and speaker notes. Only draw a slide by hand (as L1 does for slides 14–16) when no recipe fits, and use the kit's parts (`varBox`, `codePanel`, `terminal`, `badge`, `arrow`) so it still matches.

## Slide order

1. **Recap & Recall** starter (light) → 2. **answers** (dark) → 3. **Title** → 4. **Topic + lesson question** → 5. lesson content, repeating New Information → Deliberate Practice → Feedback, then **Story so far** and the chapter card just before each activity → 6. **Plenary** (the same lesson question as an exit task).

## Slide types (recipes in `sz_slides.cjs`)

| Recipe | Pillar | Use it for |
|---|---|---|
| `recallStarter` / `recallAnswers` | Recap & Recall | The Do Now and its answers |
| `titleSlide` | — | Chapter title with a station-status readout |
| `questionsSlide` | Clarity | Topic question (muted) + lesson question (highlighted) |
| `runLinesSlide` | New Information | A short program run line by line: each row is the whole line → what's on screen → what's in memory, with one plain sentence under the line. Fades in on click: code → screen → memory (6 clicks for 2 lines) |
| `pairSlide` | New Information | Two lines that differ by one thing (quotes vs no quotes) |
| `storySoFarSlide` | Deliberate Practice | A 3-sentence story recap, the slide just before the chapter card that opens the activity (choice-neutral) |
| `predictSlide` / `predictRevealSlide` | Deliberate Practice / Feedback | Mini-whiteboard Predict, then the output and two common mistakes |
| `traceSlide` | Deliberate Practice / Feedback | Trace table, blank then filled (`reveal`) |
| `turnTalkSlide` | Deliberate Practice | Two short lines to discuss *before* the explanation |
| `debugRecipeSlide` | New Information (reference) | The 4-step debugging recipe, numbered on a real error message |
| `errorFeedbackSlide` | Feedback | A common error after an activity: code, real error, what's in memory, one takeaway |
| `chapterSlide` | Deliberate Practice | Story card + "open this activity" task |
| `plenarySlide` | Recap & Recall | Lesson question again + 2 exit tasks + optional cliffhanger |
| `trueFalseSlide` | Deliberate Practice / Feedback | Six conditions, True or False? on boards, then the answers (`reveal`) |
| `whatPrintedSlide` | New Information (I do) / Deliberate Practice (We do) | A selection worked example, one step per click: what's in the box → each condition → which lines run → what is printed, with the steps in a strip along the bottom |
| `whatPrintedGridSlide` | Deliberate Practice (You do) / Feedback | Three short programs side by side, then their outputs (`reveal`) |

## Station state (the slides decay with the story)

**Intention:** the decks show what is happening to the station, so the story builds week to week and peaks at its beats, without adding anything for students to read. Cognitive load comes first: the damage is drawn underneath everything, only in the frame (edges, corners and a small status line above the title), at low contrast. Code, output and memory boxes always stay clean. If a layer ever competes with the content, turn it off. It is made-up damage, not real corruption: every deck still validates and opens normally.

| State | Chapter | What the frame shows |
|---|---|---|
| `L1` | Wake Up | Frost in the corners · status: cryo bay, −41°C |
| `L1b` | Life Support | Frost · the O2 reading drops a little on every slide |
| `L2` | Proximity | Amber alarm glow at the edges · motion detected |
| `L3` | Locked In | Red alarm glow + hazard stripes top and bottom · lockdown |
| `L4` | Distress Signal | Scanlines and torn static at the edges · signal weak |
| `L5` | The Drone | Hull cracks from the corners, claw marks, a thin red alarm (`edge_red_thin`, 0.35") · hull breach |
| `L6` | Systems Check | Clean (it's the assessment): status line only |
| `L7` | Last Stand | Everything at once; switch layers off as each system is repaired |

- **Week to week:** `createDeck({ station: 'L3', … })` sets the state for the whole deck.
- **Within a lesson:** `K.station('L1b')` switches it for the slides that follow (e.g. part 2 of Lesson 1).
- **A story beat:** `K.beat('L2')` switches it as a beat. In Slide Show the next slide fades in through black (the lights go out), then the new damage fades in by itself over 2 seconds. Use it at most once or twice a lesson, on the story moment itself (e.g. the cliffhanger), so it stays a shock.
- **One layer at a time:** overrides change single layers, e.g. `K.station('L7', { static: false })`. Layers: `frost`, `edge` (`'amber'`/`'red'`/`'red_thin'`), `hazard`, `static`, `cracks`, plus `hud` (the status line) and `dot` (its colour). To tone the alarm edge down for one slide, `K.station('L2', { edgeFade: 70 })` before it (% see-through) and `K.station('L2')` after it (L2 "Watch it run: False"). Light slides (Recap & Recall) skip frost and static.
- The template's last section shows every state and a beat. To change the art, edit `make_station_art.py` and run it. Keep every layer in the frame (`clip_to_frame` does this for frost, cracks and static).

## Rules and feedback log

Add new feedback at the bottom, dated. The **2026-11-30 · Readability** entry replaces the charcoal background in the 2026-10-08 Theme entry. `build_template.cjs` turns this list into the template's rules slides, so keep each entry to one line, starting `- **date · topic** — `.

- **2026-10-08 · Format** — Lesson decks are PowerPoint (.pptx), built with pptxgenjs from these scripts so every deck matches.
- **2026-10-08 · Recap & Recall** — Slide 1 is always Recap & Recall on the previous lesson (in Lesson 1: basic Y8 Python facts), with 4 questions.
- **2026-10-08 · Recap & Recall** — Q1–2 are multiple choice; Q3–4 need a written word or sentence. At least 3 of the 4 are built on code snippets students have already met.
- **2026-10-08 · Code on slides** — Always show the whole line of code, never fragments like `input(…)`. Show what each whole line does instead (`runLinesSlide`).
- **2026-10-08 · Theme** — Survival horror, but readable first: charcoal background, gold for warnings, green "terminal" text for story only, red for error messages only. Body text 18pt or more.
- **2026-10-08 · Story** — The story appears only on the title, chapter cards and the plenary cliffhanger. The premise is spoken from the notes, not written on the slide.
- **2026-10-08 · Cognitive load** — No split attention (labels sit on or beside what they label) and no redundancy (say it or show it, not both). At most 3 text areas per slide.
- **2026-10-08 · Code on slides** — A slide must make sense without the teacher. No brackets, badges or numbers to decode: show each line, then what it puts on screen and in memory, read left to right.
- **2026-10-08 · Animation** — Build worked examples up on click, one part at a time (code → screen → memory), so students only see the step being explained. Use `K.onClick` in any slide type.
- **2026-10-08 · Sequencing** — Reintroduce each idea on its own slide before a slide builds on it (e.g. a variable is a named box, *then* input() fills the box). Reuse the same layout so only the new part changes.
- **2026-10-08 · Station state** — The slides decay with the story: chapter by chapter, and on screen at a story beat. Damage only ever goes in the frame, under the content, so code, output and memory stay clean (`createDeck({ station })`, `K.station`, `K.beat`).
- **2026-10-08 · Station state** — Make the damage clearly visible (first version was too subtle): stronger frost, wider alarm glow, solid hazard stripes, heavier static and cracks. Still frame only.
- **2026-10-14 · Worked examples** — Teach selection conditions first (True or False on their own), then "what is printed?" in two rounds: numbers in the condition, then one variable. Each round is I do (1 example) → We do (1) → You do (3) → answers (`whatPrintedSlide`, `whatPrintedGridSlide`).
- **2026-10-15 · Story** — Before each Predict stage (after the New Information), add a very brief "Story so far" slide: at most 3 short sentences, true for every student whatever their choices (`storySoFarSlide`). Story slides are now the title, these, the chapter cards and the plenary cliffhanger.
- **2026-10-17 · Pacing** — Lesson 1 overran, so casting moved into Lesson 2's deck (an `int()` slide just before the activity). Recap & Recall asks only about what the class covered; chapter cards name every call (three from Lesson 2).
- **2026-10-22 · Split attention** — Labels go right beside what they label: fit the code panel to the code so no label is a long arrow away, and mark the part a label names in the code itself (gold colons, spaces drawn as dots), repeated in the same colour in the label. For if / else, a green band behind the True block and an amber one behind the False block, running on behind each label (L2 slide 9, "if and else").
- **2026-10-22 · Pacing** — Get to Predict fast: before the activity, teach only what Predict, Run and Investigate need. Ideas that first appear in Modify go in a short mid-activity stop when the class reaches Modify (L2: = / == and elif), followed by a "Back in" chapter card; a round's You do can move to feedback after the activity (L2's Round 2: two I dos before, You do after).
- **2026-11-04 · Flowcharts** — Draw selection and iteration as the same flowchart: the program runs straight down (line before → condition → False → next line, under the diamond) and True goes out to the right. The if's True path rejoins below the diamond; the while's goes back up and joins the line above it. Every line meets the next with no gaps (L3 slide 5).
- **2026-11-04 · Animation** — A new kind of loop gets a clean animated trace before any trace table: a bar steps through the code one line per click, the memory box changes, the output builds up, and an arrow shows each jump back to the top (L3 "Watch it run").
- **2026-11-04 · Practice** — After the animated example, no trace tables: they were too complicated and too slow for the class (L3 taught only to the We do trace). Use short questions instead: "Which line runs next?" (the gold line has just run; boards with a line number, one per click), then the You do: the same question on three new loops, each card as on the We do (the gold line, the variable box, a line number to write). Keep the You do to three. Every We do slide says on screen what goes on the board.
- **2026-11-04 · Recap & Recall** — Keep Q3 easy enough that everyone writes something: e.g. a misspelled variable name to correct (`print(scroe)`).
- **2026-11-04 · No anatomy slide** — Don't put a slide of labels down the side of the code (L3's "The shape of a while loop" was cut): it was five text areas describing what the animated run then shows. Point at the shape before the animated example starts. The activity's worked example covers the recipe.
- **2026-11-04 · Station state** — The amber alarm glow reached too far into the slides: it now fades out 0.35" in from the edge (was 0.65"; red is unchanged). On a We do slide where the class must focus, it can be toned down further (`edgeFade`, L2 "Watch it run: False").
- **2026-11-19 · Station state** — The red glow reached too far into the L5 slides: L5 now uses `edge_red_thin`, the same red fading out 0.35" in (like the amber). L3 and L7 keep the full 0.65" red.
- **2026-11-04 · Story so far** — Put the Story so far slide right before the chapter card that sends the class to the website, not before the practice: the story leads straight into the activity. L2's "Which line runs next?" We do was cut: superfluous after the two animated runs.
- **2026-11-05 · Worked examples** — A worked example of a new idea uses only operators the class already knows, so the new idea is the only new thing: L3's "Which line runs next?" We do was the keypad loop with `!=`, which confused students, so it is now an alarm loop with `==`. `!=` is taught after the loop examples, just before the activity that needs it.
- **2026-11-17 · Recap & Recall** — Don't ask what range() gives: it was never taught explicitly. Ask how many times a loop with code on the card repeats (L5 Q1: a three-line while loop, from Lesson 3). No separate "while or for?" slide after the Recap; it's cut from L5. A write-it card with 3+ code lines puts its answer beside the code (sz_kit `recallCards`), since underneath it ran off the card.
- **2026-11-17 · Functions** — After the first animated call, show two functions defined and called in a different order, so the run visibly jumps between them (I do: an arrow in, an arrow back), then a "Which line runs next?" We do on the same shape (L5 slides 6–7). Order the We do easiest first: a call (jump in, as in the I do) → the next line inside a two-line function → back after the call → the next call. "After a def, skip to the first call" was too hard to open on.
- **2026-11-17 · Selection** — Model both paths before practice: two I do "Watch it run" slides on one if / else, the condition True, then False, narrated in the same words so only the path changes (L2 slides 9–10). The False run used to be a We do, before the class had seen a False path modelled. Then a We do on a new if / else with ordinary values (no boundary), boards with the next line number before each click (slide 11).
- **2026-11-18 · ISYS** — Every lesson flags 1–3 I Say, You Say phrases (term … fact, 1–4 words each, worded the same on slides and page) with `K.isys(slide, { term, fact, say })`: the phrase and a dot by the slide number, the script in the notes, the list on a hidden teacher slide 1 (`ppt-guidelines.md` §10).
- **2026-11-18 · Edit the builder, not Slides** — Changes made in the Google Slides copy are lost on the next publish (the ISYS republish replaced Nick's L4 cuts and a Y8 L2 recap hint). The publisher now refuses to replace a deck edited in Slides since it was published; move the edit into the builder, then use `--discard-slides-edits`. L4: no "Meet the turtle" or eight-lines-to-a-loop slide (Nick, 2026-11-12): straight from the questions slide to Watch it run.
- **2026-11-19 · ISYS wording: J277 keyword, plain definition** — Each phrase is the OCR J277 keyword (checked against the Question-Engine J277 glossary) with a definition a Year 9 can say back, not an abstract one ("Variable … stores data", not "named storage location"). Drop Python-only details (range(n), !=) rather than flag them. A while loop repeats *while* True (never "until true": that is REPEAT UNTIL). L5 says Function throughout (never subprogram or procedure), even though ours return nothing. Call … runs the function (it was "its name and brackets" until the L5 lesson below). Phrases now: L1 Variable … stores data, String … text, Integer … a whole number · L2 Selection … choosing which code runs, Condition … True or False, Indentation … lines moved inwards (in for ==, 2026-11-19: indentation matters too much to wait for L4; it comes back there word for word) · L3 Iteration … repeating code, while loop … repeats while True · L4 for loop … set number of times, Indentation … lines moved inwards · L5 Function … named chunk of code, Indentation … lines moved inwards, Call … runs the function (all three on Watch it run).
- **2026-11-19 · L5 ISYS: one slide, three phrases, the corner follows the clicks** — Taught: Function and Indentation were fine; Call on slide 6 (Two commands) didn't work. The word had already been used on slide 5 (click 2: "drone_status() is a CALL"), and "its name and brackets" says what a call looks like, not what it is. Now all three sit on Watch it run and link up (name it, indent it, call it): Function and Indentation before click 1, Call … runs the function at click 2, when the bar lands on the call (Check "What runs a function?", Reverse "What does a call do?"; the name and brackets go in the Say line). `K.isys(s, { …, click: k })` ties a phrase to a click: the corner shows only the current step's phrases and swaps on that click, and the notes say "ISYS (at click k)". Two commands has no ISYS now.
- **2026-11-30 · Readability** — Dark text on a cream background (`#FAF6EC`), not charcoal: dark-on-light reads better for everyone, and cream is the British Dyslexia Association advice (Nick compared the dark and cream L5 decks). Gold `#D8A73D` only as a fill or border; gold text is dark gold `#8A5A00`. Code panels are light, with darker syntax colours (strings `#8C4400`, numbers `#0A5585`; a highlighted line has a 3pt dark-gold `#6E4700` border). Output panels and story terminals may stay dark. Every text colour reaches 4.5:1. No italics or narrow fonts for students. Station damage stays at the frame edge, never under content. Full rules: `ppt-guidelines.md` §9 Readability standard.
- **2026-11-30 · Kit: setup slide, rules 1–3** — Hidden slide 1 now opens with “Before the lesson: assign it on the hub” (four steps with screenshots from the hub’s `?demo`, `hub/*.png`; `createDeck({ hub: { card, year, topic } })`), then the ISYS list. The kit draws capitals labels in sentence case at 16pt+ (names in `KEEP` keep their case), puts cover, chapter and story-so-far titles in the title placeholder (`K.coverTitle`), dashes every green outline and arrow (a turtle drawing is named `drawing` to stay solid), and ticks right answers. Say “the highlighted line”, never “the gold line”.
- **2026-11-30 · Setup and ISYS on separate hidden slides** — The two were squeezed onto one slide. Now hidden slide 0 is “Before the lesson: assign it on the hub” (bigger steps and screenshots, plus the settings-cog and open-from-Classroom lines) and hidden slide 1 the ISYS list, for every deck built with `createDeck({ hub })` (Y9 Python L1–L6, Y8 Data Representation L1–L4). PowerPoint can't number from below 0, so Recap & Recall is now slide 2.
- **2026-12-03 · Recap & Recall** — Read each question for its own answer ("a loop that repeats while…" gave away `while`). Keep the written ones easy: spot the error or fill in the missing word, not rewriting a line with int(). Vary the method: "how many times does the loop run?" has been asked in L4, L5 and L6, so L7 asks for the missing word.
- **2026-12-03 · L7 rebuilt** — The first version was too hard and too big a jump (MTP Decisions 24). The new deck teaches only what the page needs: calling a function, no loop inside one.
