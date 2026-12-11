# Y8 Data Representation lesson decks

PowerPoint decks for the Y8 Data Representation unit (`Knowledge Base/project_y8_data_representation_mtp.md`). Every deck follows [`../ppt-guidelines.md`](../ppt-guidelines.md) §9.

- **Kit:** the shared slide kit from `../Y9_Python/` (`sz_kit.cjs` parts, `sz_slides.cjs` recipes) with no story layer (`station: 'none'`).
- **Palette:** deep indigo with a sky-blue accent, passed to `createDeck({ palette })`. **Not charcoal and gold** (Nick, 2026-11-03). Copy the `palette` block from `build_L1.cjs` for later lessons.
- **Binary numbers:** always show every bit, 0s included (0110, not 110). Short numbers lined up on the right are confusing (Nick; MTP decision, 2026-11-03).
- **Fonts:** Google fonts, so the decks look the same in Google Slides: Lora (headings), Lato (body), Ubuntu Mono (bits and sums).
- **Unit parts** (`dr_kit.cjs`, shared by every builder): a heading/bit/left column grid, accent outlines round columns, ×2 doubling labels, a three-step sub-goal strip (each step gets an outline on the click that reaches it), You do / answers (`youDoSlide`, `qSize` for whole sums) and task cards (`taskSlide`). Lesson-only slide types stay in their builder: `b2dSlide`/`d2bSlide` (L1), `addSlide` (L2: column addition built one column per click, the column's outline and working fading on the next click, carries above, an optional box on the left for a final carry, works in denary too).

## Files

| File | What it is |
|---|---|
| `dr_kit.cjs` | The unit's drawing parts and slide types (above) |
| `build_L1.cjs` | Builds `L1_Binary_And_Denary.pptx` from the L1 activity page and MTP section |
| `build_L2.cjs` | Builds `L2_Binary_Addition.pptx` from the L2 activity page and MTP section |
| `build_L3.cjs` | Builds `L3_Hexadecimal.pptx` from the L3 activity page and MTP section. Lesson-only slide types: `b2hSlide` (4 or 8 bits → hex in the page's grid: split, 8 4 2 1, denary, hex digit, join) and `h2bSlide` (hex → 8 bits). Never says "nibble" (MTP decision, 2026-11-16) |
| `build_L4.cjs` | Builds `L4_Logic_Gates.pptx` from the L4 activity page and MTP section. Lesson-only parts: `circuit` (the page's circuit layouts, gates and input letters appearing on a click over dashed empty boxes, a bulb that lights), `ttable` (truth table, outputs one row per click), `lifeSlide` (a gate rule as a sentence + a table of situations) and `traceSlide` (circuit + P/Q table) |
| `build_L5.cjs` | Builds `L5_Text_And_Images.pptx` from the L5 activity page and MTP section. Lesson-only parts: `pixel`/`picture` (pixels in the page's colours, each with its colour's first letter, so colour is never the only clue), `codeGrid`, `colourKey` and `sunset` (one picture at any size and bit depth). Never says "byte": red, green and blue are 8-bit codes (MTP decision, 2026-12-04). Pixel Lab is not mentioned: it is a hidden extra on the page |
| `build_L6.cjs` | Builds `L6_Sound.pptx` from the L6 activity page and MTP section. Lesson-only parts: `graph` (a height scale 0–7 or the codes for 1–3 bits), `realWave` (thin dashed), `staircase` (the stored sound, thick solid: each sample held until the next), `curve` (a smooth wave through whole-number samples, as the page's `curveThrough`) and `loudWave` (amplitude). Sound Lab is not mentioned: it is a hidden extra on the page |
| `make_gate_images.cjs` → `gates/` | Draws the AND, OR and NOT symbols as PNGs from the L4 page's own SVG, so slides and page match. Rerun if the page's symbols change |
| `publish_to_drive.cjs` + `drive.json` | Uploads lesson decks to the "Data Representation" Drive folder as Google Slides (see Publishing to Drive) |

## Building

```
npm install -g pptxgenjs          (once)
node build_L1.cjs                 → L1_Binary_And_Denary.pptx
```

Close the `.pptx` in PowerPoint first. To check it: `soffice --headless --convert-to pdf L1_Binary_And_Denary.pptx`, then turn the pages into images with Python `pdfplumber`.

## ISYS (I Say, You Say)

Each lesson flags 1–3 phrases with `K.isys(slide, { term, fact, say })` (`ppt-guidelines.md` §10): the phrase and a dot by the slide number, the teacher script in the notes, the list on a hidden teacher slide (after the hidden hub-setup slide, 2026-11-30). L1: Binary, Bit, 4-bit headings. L2: Carry, 1 + 1, 1 + 1 + 1. L3: Hexadecimal, A, One hex digit. L4: Logic gate, AND gate, OR gate, Truth table (Nick chose them and allowed a fourth by exception, 2026-11-27). L5: ASCII … codes for every character, Pixel … tiny square of colour, Bit depth … bits per pixel (Nick, 2026-12-04; the page's keyword lines, hover definitions and plenary use the same words). L6: Sample rate … samples per second, Bit depth … bits per sample (the page's keyword lines, word for word; "Sample" is not flagged: its definition is over 4 words).

On an animated slide each phrase is tied to the click where it is taught (`click: k`), so the corner never gives away a reveal: L1 slide 6 Binary, then Bit at click 1 · L2 Carry at click 3; 1 + 1 at click 3, 1 + 1 + 1 at click 4 · L3 slide 6 A at click 2, Hexadecimal at click 8 (A … 10 moved there from the answers slide, where it came after the class had already used it).

## Recap & Recall

Build each deck's recall questions with `recallQuestions([...])` from `dr_kit.cjs`. **Every binary → denary or binary → hex question carries the hint "Remember 8 4 2 1 along the top"** under it: `recallQuestions` adds it to any write-it card whose question has a binary number and "denary" or "hex" (e.g. "Convert 1101 to denary"), so new decks get it without asking. A card's own `hint` wins; `hint: ''` leaves it off. Ask binary → denary as a write-it card: an MCQ card has no room for the hint.

## Feedback

- **2026-12-08 · L5 "make the 3-bit codes" modelled on screen (page)** — Students still got stuck most on the step where they write every 3-bit code; Nick had to take over and model it. The first column of their own table is now done for them, one move at a time with a caption (the 2-bit code lights up, is copied into the middle row, a highlighted 0 pops in front; then again with a 1), plays once when the step opens, and has a ▶ Watch the first one again button. The column stays filled as the model, so they do the other three columns and the count. The 1 → 2 bits example highlights the new bit in front in the same way.
- **2026-12-07 · L5 bit depth broken into small steps (page)** — After the slider, many students still couldn't say how many colours 2–5 bits give, even with a doubling ladder and a "not bits × 2" example. They first struggle to count bits per pixel. Task 3 is now five steps: the slider (now with 1–4 stop buttons), count pixels and bits per pixel in three pictures (with hints if they count the boxes or every bit), make every 3-bit code by putting 0 or 1 in front of each 2-bit code (→ 8 colours), the doubling ladder, then bit depth from codes. The deck's bit-depth slides may want the same order: count the bits in one box, then build the codes.
- **2026-12-04 · L5 bit depth: one box = one pixel** — It wasn't clear that each group of bits is one pixel. Every pixel code is now in its own box (page, Pixel Rush and slides), and the questions start from an example: 2 bits per pixel = 4 colours.
- **2026-12-04 · L5 text You do: easy capitals, with the table** — The three codes are now A, D and E (all capitals, two or three 1s each), and the ASCII table for A–Z is on the question and answers slides.
- **2026-12-04 · Whiteboards: nothing to draw** — Students only have a black pen, so a You do that asks them to draw and shade a grid is unrealistic. L5's "Draw it" became "Which picture?" (codes → pick A, B or C; the wrong pictures are rows read bottom to top and colours swapped) and "Write the codes" (picture → the codes for two rows). Whiteboard answers are a letter, a number or one short line of bits.
- **2026-12-04 · L5 "From a code to a letter" built up step by step** — With the headings, the bits, the ASCII table and the three-step strip all on screen from the start, the slide was overwhelming. It now opens on the 8-bit code alone; click 1 adds the headings, click 2 lights the 1s and the sum, click 3 the part of the ASCII table, click 4 rings the letter. Each strip step appears on the click that does it, not before. Do the same for any worked example with several parts: start with the question only.
- **2026-12-01 · L4 NOT example and light circuits** — "Heating on when the room is NOT warm" was clunky aloud; the NOT slide is now street lights ("Is it daytime? No. Are the street lights on? Yes."). The dark gate bodies and lines looked heavy on the pale blue: the light gate images are now a white body with slate lines (`dr_theme.cjs` `wire`, 475569), and wires use the same colour, as in a textbook. The "As A gate" card label became "Gate symbol".
- **2026-11-30 · L4 gate slides: rows as questions, not sentences** — Narrating each row of the kettle table as a sentence gave double negatives ("when there isn't water and the switch is on, it doesn't boil"). The AND, OR and NOT notes now say the rule once with no negatives, then read each row as a checklist ("Has water? No. Switch on? Yes. Does it boil?"), two rows in words and then in bits.
- **2026-11-30 · L4 circuit lines readable on the light slides** — The gate symbols' outlines and wire stubs (and the wires between gates) were pale grey on the light blue, on the trace slides and the You do: white lines drawn for dark slides. Light slides now use `gates/<g>_light.png` (lines in the wire colour, from `make_gate_images.cjs`), the kit's light theme turns `P.muted` wire bars dark, and on a straight middle wire the P label sits above it, not on it. The title slide keeps the white-line symbols.
- **2026-11-30 · L4 Build step 3 from a NOT-first circuit** — The NOT A table (1100) needed A on both inputs (students stuck); without it, NAND/NOR from a table was a two-way guess. Step 3 is now (NOT A) AND B, A AND (NOT B), (NOT A) OR B or A OR (NOT B) from a table, and the "From a truth table to a circuit" we do models a NOT A working column.
- **2026-11-30 · L4 ISYS on the gate slides from the start** — The AND and OR phrases appeared on the slide's last click, with the rule: too late. They now show as the slide opens, so the phrase can be said as the gate is introduced (`lifeSlide` passes no click).
- **2026-11-27 · L4 after the first class: trace before tracing alone** — Higher-ability students stalled at Task 4 (Trace): wrong Q columns were copies of B or P, not P and B put into the second gate. The deck now has a "we do" on the NOT-first circuit ("P and B go into the next gate", one row at a time, boards up for each Q) before the NOT-last one, and the P and Q table headings say what each column is (`P = NOT A`, `Q = P OR B`), as on the page. The You do moved to the NOT-last circuit (AND then NOT).
- **2026-11-27 · L4 recap: 8 4 2 1 on binary → hex too, and no two cards on one method** — Binary → one hex digit starts with the same 8 4 2 1 step, so it gets the hint as well (now automatic in `recallQuestions`). L4 had 1011 → hex and 1010 → denary, effectively the same question, so Q4 became denary → binary (6 → 0110).
- **2026-11-23 · 8 4 2 1 hint is standard** — Nick always tells the class to put 8 4 2 1 at the top for a binary → denary recall question; it gets them off on the right footing. Now automatic (see Recap & Recall above); L3 Q1 gained it.
- **2026-11-19 · ISYS follows the clicks** — After the Y9 L5 lesson (Call flagged a slide after it was taught didn't work): flag a phrase on the slide, and at the click, where it is taught. See ISYS above.
- **2026-11-17 · L2 recap** — Q1 (convert 0101) carries the hint "Remember 8 4 2 1 along the top" (Nick added it in Slides; it now lives in `build_L2.cjs` as the card's `hint`). Edit the builders, not the Slides copies: a publish replaces Slides edits, and the publisher now refuses to while one is there.

## Publishing to Drive

Decks are published as Google Slides to the [Data Representation](https://drive.google.com/drive/folders/1ZPf7_uq6PWK69OaGfLnPw1QVT2v1cRKJ) Drive folder. `node publish_to_drive.cjs` rebuilds every `build_L<n>.cjs` deck, uploads each deck whose slides changed to a folder named after it (`L1_Binary_And_Denary/L1_Binary_And_Denary`), and writes its Slides ID into `../lesson-slides.json` under `Y8/Data_Representation/<deck>`, so the hub's Assign button attaches it to the lesson's Classroom post. **A deck's name must match its lesson folder** (`L2_Binary_Addition.pptx` for `Y8/Data_Representation/L2_Binary_Addition/`). Commit `drive.json` and `lesson-slides.json`. A republish replaces the same Slides file, so posted links keep working, but edits made in Slides would be lost, so the publisher stops (naming the deck) if one was edited in Slides since it was published: move the edit into the builder, then run with `--discard-slides-edits`. `--dry-run` lists what would go up. Sign-in setup is shared with Y10 (see `../Y10_BTEC_CDM/README.md`).
