---
name: y7-computational-thinking-mtp
description: "Y7 Computational Thinking: 8-lesson medium-term plan based on the department's Drive unit, matched to the KS3 programme of study and the Ofsted research review, with each lesson's knowledge, interactive tasks and the pop-art look."
metadata:
  type: project
---

# Y7 Computational Thinking: Medium Term Plan

**Status (2026-12-04):** draft for Nick to review. Only the style demo is built:
`_drafts/Y7_Computational_Thinking/demo.html`.

**Scope:** 8 × 1-hour lessons, the first Computer Science unit in Y7. (The Drive unit has 7; Nick
agreed the extra lesson to make room for searching and sorting, 2026-12-04.)
**Prior learning:** assume none. KS1–2 should have covered algorithms and decomposition but very rarely
has (Nick, 2026-12-04), so every idea is taught from the beginning.
**Topic question:** How can we use computers to solve problems?

**Source:** the department's Drive unit (its plan, decks 1–7 and task sheets). Nick asked for this
unit to be based on it: keep the varied exercises, move them to interactive pages, and change
whatever proves the knowledge better. It doesn't need to be a copy.

## The unit at a glance

| # | Lesson question | From the Drive unit | KS3 match |
|---|---|---|---|
| 1 | Why do programmers use decomposition? | Decomposition | Groundwork |
| 2 | How does pattern recognition help a programmer? | Pattern recognition | Groundwork |
| 3 | How can abstraction be used to solve a problem? | Abstraction | **Computational abstractions** |
| 4 | What is an algorithm? | Algorithms | Groundwork |
| 5 | How do computers make decisions? | Logical thinking (taught as logic) | **Simple Boolean logic** |
| 6 | How do computers search and sort? | New | **Key algorithms; comparing them** |
| 7 | How do we know a program works? | Evaluation + assessment | Evaluating |
| 8 | How could automation and AI affect us? | Automation + SRT | Responsible use (partly) |

"Groundwork" is listed under KS1–2 in the national curriculum. Students need it before the KS3 content
makes sense, so it gets full lessons.

## Flags: what doesn't match

### KS3 programme of study
1. **Some of the Drive unit is listed under KS1–2** (what an algorithm is, decomposition, selection).
   This isn't a reason to cut or rush it: see Prior learning.
2. **Searching and sorting are missing.** KS3 asks for "several key algorithms… [for example, ones
   for sorting and searching]" and for comparing "alternative algorithms for the same problem".
   No Y7–Y9 page on the hub teaches either. Lesson 6 teaches both (Nick, 2026-12-04).
3. **Abstraction stops at "removing detail".** KS3 asks students to "design, use and evaluate"
   abstractions that "model the state and behaviour" of real things. Lesson 3 adds this.
4. **Automation and jobs isn't named at KS3.** It is in the Ofsted review's list of computational
   thinking ideas, so it stays, but it is the first thing to cut if time is short.

### Ofsted research review (May 2022)
5. **Transfer claims.** The review warns against "exaggerated claims" that computational thinking
   builds problem-solving skills for other subjects. Drop "decomposition can be applied to any
   problem in any subject" and "any walk of life". Every lesson ends on a computing example.
6. **Jam on toast.** The review says unplugged algorithm activities "can be ambiguous", and uses a
   sandwich as its example of an unplugged activity. Keep it as a short hook where the ambiguity is the point.

### Accuracy
7. **Pattern recognition comes before decomposition** but is defined using "decomposed problems".
8. **"IPOD"** isn't a standard term. Use input, process, output; a decision is selection.
9. **"IF statements require some form of input"** is wrong. They need a condition.
10. **`=` is used for "equal to"** next to `!=`. Use `==`, as Y8 Python does.
11. **"Valid / invalid" test data** leaves out boundary data, which GCSE (J277) needs.
12. **Evaluation is defined as testing.** Testing asks "does it work?"; evaluating asks "how well
    does it do its job?"
13. **Automation is one-sided** (computers "do not need to be paid") and never mentions AI.
14. **Task 3 of Pattern recognition has students writing Python**, which Y8 Unit 1 teaches from scratch.

### Coming up
15. The revised national curriculum is due by spring 2027, for first teaching in September 2028. The
    government says it will include how computers "can be trained using data". Lesson 8 starts on
    this. Re-check the whole unit when it is published.

### The old assessment and SRT deck (read 2026-12-04)
16. **The Form** can't be opened, but its responses sheet (325 students, January 2026, out of 24) shows
    every question and answer. It has definition MCQs, supermarket and theme-park abstraction questions,
    a missing `input` word, writing a `print`, ordering a supermarket decomposition, `4 > 5`, symbol
    questions, an `if` output question and ordering a cheese-on-toast flowchart.
    - **Weak spots in the sample:** "logical thinking" is often taken to be "finding a problem in a
      program and fixing it"; `print` syntax (missing `print`, missing brackets or quotes); the order of
      the decomposition boxes; "4 > 5" answered "Yes" or "Less than".
    - **"6 ? 6 = True" expects `=`.** That conflicts with flag 10: the new assessment uses `==`.
    - Writing `print` and `input` is Y8 Python Unit 1 content (flag 14). The new assessment tests reading
      code, not writing it.
17. **The SRT Extensions deck** repeats the Form's ideas. It has errors to avoid when reusing it:
    "Looking for similarities…" appears twice in the keyword match, so Evaluation has no definition;
    `num = input("Enter a number)` has a missing quote and compares a string with 6, so it crashes;
    "4 = 4" uses `=` for "equal to". Its cat game (abstract, decompose, flowchart) suits a ★ extension in
    Lesson 7 or the SRT.
18. **Not read:** the city drawing (Decomposition Task 3, a Google Drawing). The Lesson 1 ★ extension
    doesn't depend on it.

## Lessons

Every lesson has two taught parts, each followed by tasks and a ★ extension. Part 2 opens with an
unlock word. ISYS phrases are in **bold**.

### Lesson 1: Decomposition (page built 2026-12-04)
**Know:** **Decomposition … breaking a problem down.** Small parts are easier to solve. Programmers build
the parts separately, then join them together. A decomposition diagram puts the problem at the top, its
parts below, and their jobs below those; a part that is still too big is broken down again.
**Do:** complete a decomposition diagram; break a part down again if it is still too big.
Page: `Y7/Computational_Thinking/L1_Decomposition/1_Decomposition.html`. Unlock word for Part 2: **kick off**.
Built like the Y8 Data Representation pages (Nick, 2026-12-04): one task per tab, each tab locked until the
one before is passed, "Step n of m" ladders whose help fades, emoji on every box, and the decomposition
diagram drawn as a hierarchy throughout.
1. **Key ideas:** 4 in a row from a pool of 7.
2. **Parts and jobs:** birthday party (part names and an example job given) → sports day (names only) →
   football match (students name the parts from the organiser's notes).
3. **Levels (Part 2):** on the racing game's diagram: click the parts, click one part's jobs, find 2 jobs under
   the wrong part, find the job still too big, then drag its smaller jobs into a new level.
4. **No help:** build the quiz app's diagram (no hints), then put 4 smaller jobs under the 2 jobs they belong to.
5. **City builder:** their own city-building game diagram with a fourth level. A scored task since 2026-12-08 (Nick: the lesson was too short without it), before the plenary. The page checks each box, not the idea: every part must name something in a city-building game (a wide word list: roads, money, people, the screen, sounds…), every job and smaller job must say what to do and what to (an action word plus another word: "Draw the roads", "Take £100"). Always gold when it passes, like a code task. The diagram goes in the work evidence for the teacher to judge.
6. **Plenary:** 5 in a row from both parts.

★ Part 1: their own diagram for a school trip (not scored; its check doesn't use the word lists). The city builder (Task 5) is built the same way. Both have "Stuck?" question hints; the city builder also shows a made-up game screen (map, money and people counters, build buttons) and a second hint with example parts, because on its own it was too abstract for Y7 (Nick, 2026-12-04). The game screen is a drawn picture with 4 numbered labels explained under it, not an emoji grid (2026-12-05). Students grow both diagrams themselves: + Part (up to 4), + Job under any part, + Smaller job under any job, × to remove what they added; at least 3 parts with 2 jobs each, and a job broken down needs 2+ smaller jobs (Nick, 2026-12-05).

🎮 **Think Town** (after the plenary, not scored; built 2026-12-07, prototype in `_drafts/Y7_Computational_Thinking/think_town_prototype.html`). The unit's end-of-lesson game, like Y8's Rush games but a board game.
- **Each lesson adds a district.** The loop has 28 squares round a town hall. Lesson 1's squares are all Decomposition (pink). Each later lesson adds its district, newest first after the town hall, sharing the squares equally: Lesson 2 is yellow then pink. The town in the middle has one building per lesson; buildings for later lessons are scaffolding.
- **Answer right to roll.** Right answers earn coins: 10, ×2 from 3 in a row, ×3 from 5 in a row. A 3+ streak rolls 2 dice and keeps the best. The dice are big and animated, and the lower die is struck out.
- **Laps:** every lap past the town hall earns +20 coins. A lap with every open district's badge earns +70, and the badges reset.
- **Wrong answers** lose the streak, never coins. The page then waits 5 s with the answer and why on screen.
- **No speed bonus, reading bar or read-aloud** (Nick removed them).
- **Special squares:** Chest, Double, Free roll, Shield, Roadworks, Shortcut (pay 20 to jump 5).
- **Players:** each student picks a character (person, cat, dog, robot, owl, rocket) and one of 8 colours, once, at the start.
- **Live leaderboard:** coins go to the hub's Live leaderboard as "Think Town".
- **Questions:** every other question is a key idea, using Task 1 and 5's own questions; the definition and the reason come up twice as often. The first question of a game is always "What is decomposition?" (Nick, 2026-12-07). The other questions apply the idea on a diagram: wrong part, too big, not this problem, missing part, where does it go, break it down.
- **Ghosts (still to build):** other players appear on your board as faint ghosts of their character, with no names. A wrong answer is never linked to a character: it shows only as a ✗ count on its square. Ghosts need a way for the hub to pass anonymous positions to students' pages, which doesn't exist yet. Until then Lesson 1 has no ghosts and no Ghost swap square.

### Lesson 2: Pattern recognition
**Know:** **Pattern recognition … spotting similarities.** When two problems are alike, a programmer can
reuse a solution.
**Do:** find what two problems share; use one piece of code to predict another.
1. **Two days:** match the steps that are alike.
2. **Rock concert:** find which jobs from the football match can be reused, and which are new.
3. **Code patterns:** see two lines of code and what they print, then work out a third. No writing code
   from nothing.
4. **Fill the code** (Task 5): four programs with gaps.
5. **Reuse a program** (Task 6, added 2026-12-15; Nick: the lesson was light on content). From the Drive unit's Code
   Assembly sheet (Task 3, question 5): a working program that asks a question with `input` and replies, and
   blocks to turn it into a new one (film bot, age bot, two questions), then their own bot typed into gaps. Each
   finished program runs on the page. It is adapting a program, not writing one from nothing, so flag 14 still
   holds; the sheet's variable sums and adding two inputs (which needs `int`) stay in Y8.

★ Part 1: write a third day that shares two steps. ★ Part 2: a longer code pattern.

### Lesson 3: Abstraction (demo built)
**Know:** **Abstraction … removing unnecessary detail.** What is unnecessary depends on the program's
purpose. **Simulation … a model of something real.** A model stores what is true now (its state) and
has rules for what happens next (its behaviour).
**Do:** choose what to keep for a purpose; use a model; judge what it gets wrong.
1. **Three in a row:** quick questions; a wrong answer starts a new set.
2. **Racing game:** sort 12 details into Keep and Remove.
3. **Same detail, different game:** choose again for a mechanic simulator.
4. **Canteen queue (not in the demo):** run a simple model, predict the queue, then say which missing
   detail makes it wrong.

★ Part 1: school simulator. ★ Part 2: a game that needs weather.
**Deck hook:** draw a cat in ten seconds.

### Lesson 4: Algorithms and flowcharts
**Know:** **Algorithm … step-by-step instructions.** Steps must be precise and in order. Flowchart symbols:
terminal, process, input/output. Decisions wait for Lesson 5.
**Do:** put steps in order, fix a vague step, complete and follow a flowchart.
1. **Robot toast:** a robot follows the student's steps exactly. Find the step that goes wrong.
2. **Symbols:** place each step of a ticket machine in the right shape.
3. **Follow it:** work out what a flowchart outputs for three inputs.

★ Part 1: instructions for leaving the room. ★ Part 2: a flowchart for the area of a rectangle.

### Lesson 5: Logic and decisions
**Know:** **Logic … working out if something is True or False.** **Condition … a True/False test.**
**Selection … choosing what to do from a condition.** A flowchart shows a decision as a diamond; code uses `if … else`.
AND needs both conditions to be true, OR needs at least one, NOT swaps the answer.
**Do:** work out conditions; follow a decision; combine conditions with AND, OR and NOT.
1. **True or False:** the old spreadsheet task, with new questions after a mistake.
2. **Matilda's breakfast:** complete the flowchart, then follow it for three mornings.
3. **Theme park gate (Part 2):** use AND, OR and NOT to let the right people on each ride.

★ Part 1: predict what short `if … else` programs print. ★ Part 2: a ride rule using both AND and OR.

AND, OR and NOT are met here first (Nick, 2026-12-04). Y8 Data Representation Lesson 4 comes back to them
as logic gates.

**Logical thinking is kept but taught better** (Nick, 2026-12-04: keep it if KS3 or the research has it).
KS3 has "simple Boolean logic [for example, AND, OR and NOT]", and the curriculum's aims name "logic"
beside abstraction and algorithms. The old definition, "deciding on an action based on a condition",
is selection, and students mixed it up with debugging. So the lesson teaches **logic** (True/False and
AND/OR/NOT) and **selection** (acting on the answer) as two words, and a hinge question puts "finding a
problem in a program and fixing it" beside them as the wrong answer.

### Lesson 6: Searching and sorting
Searching and sorting share a lesson (Nick, 2026-12-04). Part 1 searches; Part 2 sorts, which binary search
needs: "binary search only works on a sorted list, so how does a list get sorted?"

**Know:** **Linear search … checks one by one.** **Binary search … halves the list.** Binary search only
works on a sorted list, and usually needs far fewer checks on a long one. **Bubble sort … swaps
neighbours.** It compares each pair, swaps them if they are the wrong way round, and repeats until a
pass makes no swaps.
**Do:** carry out both searches and a bubble sort; choose the right algorithm and say why.
1. **Find the player:** open lockers one at a time, counting the checks.
2. **Halve it:** search a sorted row from the middle, dropping the half that can't hold the answer.
3. **Bubble sort (Part 2):** sort a row of player cards by clicking pairs to swap. The page counts
   comparisons and swaps, and a wrong swap or a missed one costs the attempt.
4. **Which algorithm?** Choose for four situations: unsorted list, very short list, long sorted list,
   and a list that must be sorted first.

★ Part 1: best and worst cases for linear search. ★ Part 2: how many passes for a list in reverse order?
Merge and insertion sort are left for GCSE.

### Lesson 7: Testing, evaluation and assessment
**Know:** **Boundary data … at the edge.** Test data can be normal, boundary or invalid.
**Do:** choose test data; find a bug; evaluate a program against its purpose.
1. **Sort the test data** for a program that accepts 1 to 5.
2. **Bug hunt:** type values into a broken program until one proves the bug.

★ Erroneous data (the wrong type, such as "cheese").
**Assessment (25 minutes):** a hub page. Each section starts with very easy questions and tests only
what was taught. Scores go to Classroom like every other page.

### Lesson 8: Automation, AI and SRT
**Know:** **Automation … machines doing tasks.** Some AI learns patterns from examples, so poor examples
give poor answers. Automation helps some people and costs others.
**Do:** explain who gains and who loses; improve on the assessment's weakest areas.
1. **Train the sorter:** give a machine examples, find its mistake, then add better examples.
2. **Jobs:** choose which parts of a job could be automated, rather than yes or no for the whole job.
3. **SRT:** practice on each student's weakest sections.

★ Is automation a good thing? Argue both sides.

## Look

Pop art with neo-brutalist panels (the /ui-ux-pro-max match for this look): turquoise, pink, yellow, halftone dots,
stars, lightning bolts, thick black outlines and hard offset shadows. Buttons press into their shadow when clicked.
- **Covers** keep the full pop-art background. The words sit in a petal cloud.
- **Teaching slides** have a flat turquoise or pink title band and an aqua `#DDF6F3` page (Nick chose aqua over blush, rose, sky and lilac, 2026-12-04), with dots only
  where there is no text.
- **Pages and headers:** activity pages have a turquoise header with halftone dots on the right only (never behind text).
- **Boxes** are petal pink `#FFE9F0`, never white: text always sits on a pastel. Nick tried cream, rose,
  candy and several greens and chose petal only, with no green boxes (2026-12-04). Card piles on the page
  use the aqua page colour with a dashed border, so they stand apart from the petal boxes.
- **Text** is charcoal `#1E1E24`. Coloured text uses dark pink `#B0124F` or dark teal `#00695F` (both
  5.2:1 or better on aqua and petal). Bright pink `#FF5C93`, turquoise `#2DD4C4` and yellow `#FFD93D` are fills only.
- **Fonts:** Titan One for headings, Lexend for everything else. Both are Google fonts.

- **No word-parts boxes** (abs·tract·ion and similar). Nick, 2026-12-04: old and no longer needed. Use a
  plain definition and an example.

## Build notes
- Pages: `Y7/Computational_Thinking/L<n>_Name/`, from `_templates/Y8.html`. Add a pink topic accent to
  `shared.css`.
- Decks: `_presentations/Y7_Computational_Thinking/`, built with the unit's own kit `ct_kit.cjs` (the demo's slide template; ppt-guidelines.md §9). Copy `build_L1.cjs` for each lesson. Lesson 1 deck built 2026-12-04.
- Think Town in each later lesson: copy Lesson 1's 🎮 tab. Add the lesson's district, and its questions with every other one a key idea for that lesson. Keep the earlier districts' questions in the pool. The district comes first after the town hall.
  Question types per district (Lesson 2 What comes next?, 3 Keep or remove?, 4 Which shape?, 5 True or false?, 6 How many checks?). Each lesson can also add one rule that uses its idea; these are rough ideas for Nick to agree: patterns in where the specials are, junctions, planning moves as steps, gates with conditions, finding a buried chest by binary search.
- Show me questions (Nick, 2026-12-05): check the lesson's definition and its process (what you do next), not sorting examples. The pupils sort examples in the tasks. Lesson 1: "What is decomposition?" and "A job is still too big… what do you do?"
- Recap & Recall "Last lesson" questions (Nick, 2026-12-15): ask what last lesson's key term means and/or what it is for (why programmers use it), never the details of one example or diagram (Lesson 2's football "which is a Level 2 part?" was too specific). The Everyday question stays.
- An example before the first Show me (Nick, 2026-12-15): the definition slide is followed by a worked example slide, then the Show me questions, even if two Show me slides end up back to back (Lesson 2: "Alike, not the same" moved up).

## Decisions (2026-12-17, after teaching L2)
- **Pattern recognition: feedback aimed at where a Y7 class got stuck** (commit `7f629bd`). The class's work evidence showed four sticking points. Almost everyone put the alike concert jobs in New, because the details differ. About half thought quotes are printed, or that a sum in quotes still gets worked out. Fill the code was the biggest time sink, mostly on capitals, brackets and spaces inside quotes. The Age bot's word order caught most of the class. Each wrong answer now names its own misconception (`miss`, `gapHint`, `sortHint`, `buildHint` in `checkers.js`). The concert sort shows a worked example first, and Key ideas says that pattern recognition is not decomposition. The marking stays as strict as Python: `"8+1"` is still wrong, but the hint says why.
- **Nick on the approach:** he likes analysing how a class engages with the materials, then fixing the pain points and friction. In future it must not expose student personal data (see memory `feedback_class_analysis_no_personal_data`).

## Questions for Nick
None open. Nick approved the look and the Lesson 1 build (2026-12-04).
