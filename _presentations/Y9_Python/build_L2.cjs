// Y9 Python — Lesson 2 (Selection) deck, Station Zero theme, Chapter 2: Proximity.
// Follows _presentations/ppt-guidelines.md §9 and this folder's README.md (rules + feedback log).
//
//   node build_L2.cjs   (needs `npm install -g pptxgenjs`)
//
// Output: L2_Selection.pptx beside this file. Activity: Y9/Python/L2_Selection/1_Proximity_PRIMM.html.
// Teaching order (from the Y8 Lesson 5 Selection deck): conditions first (True or False), then if / else as two
// animated runs of one program (two I do models, "Watch it run": True, then False), a We do on a new
// if / else with ordinary values ("Which line runs next?"), then "What is printed?" on three more
// programs (You do + answers). Since 2026-11-04 this replaces the
// labelled "if and else" slide and the "What is printed?" I do / We do (README: no anatomy slides, short
// questions after the animated example). Then an indentation I do (the activity's Investigate step 2
// indents print("Scan complete") into the else), int() and the activity. Since 2026-10-22 the class stops
// before Modify for = / == and elif (both first appear there), and the indentation You do is feedback after
// the activity, so Predict starts sooner. elif first appears in the activity at Modification 2 (code given),
// so the elif slides prepare for Modify, not Investigate.

const path = require('path');
const { createDeck } = require('./sz_kit.cjs');
const R = require('./sz_slides.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L2_Selection.pptx');
const K = createDeck({ hub: { card: 'Proximity — Selection', year: 'Year 9', topic: 'Python' },
  title: 'Station Zero — Y9 Python Lesson 2: Selection',
  footerText: 'STATION ZERO  ·  Y9 PYTHON  ·  LESSON 2' });
const { P, HEAD, MONO, M, newSlide, addIcon, text, box, arrow, pyRuns, codePanel, varBox, badge, onClick } = K;

const LESSON_Q = 'How do we make a program choose which lines to run?';

// ════════════════════════════════════════════════════════════════════════════
//  1–2. Recap & Recall (Lesson 1 = Wake Up: input, variables, +; plus = from Year 8)
//  Most students didn't reach Lesson 1's Life Support round (casting), so nothing here needs str() or
//  int(). Q4 is the casting item: input() gives text, which today's int() slide then fixes.
// ════════════════════════════════════════════════════════════════════════════
const RR = [
  { pill: 'Y8 · LESSON 2', q: 'Which line stores 70 in score?', type: 'mcq',
    opts: ['score = 70', 'score == 70', '70 = score'],
    a: 'A — score = 70', why: '== does something else: you’ll see it today' },
  { pill: 'LAST LESSON', q: 'What does this print?', type: 'mcq',
    code: ['x = "5" + "5"', 'print(x)'], opts: ['10', '55', '5 5'],
    a: 'B — 55', why: 'two strings, so + joins them' },
  { pill: 'LAST LESSON', q: 'Line 2 crashes. Which error?', type: 'write',
    code: ['name = input("Name? ")', 'print("Hi " + Name)'], a: 'NameError', why: 'Name (capital N) was never stored' },
  { pill: 'LAST LESSON', q: 'They type 14. What is printed?', type: 'write',
    code: ['age = input("Age? ")', 'print(age + age)'], a: '1414', why: 'input() gives text, so + joins', aMono: true },
];
R.recallStarter(K, { section: 'Recap & Recall', questions: RR, notes: `DO NOW — 5 minutes, silent, no notes. Mini-whiteboards or books.
Q1 is from Year 8 (variables); Q2–4 are from last lesson, Wake Up (joining, the NameError bug, input()).
Q1–2 are multiple choice (everyone commits to an answer). Q3–4 need a written answer.
Confidence rating 1–3 next to each answer — confident-but-wrong is the one most worth correcting.` });

R.recallAnswers(K, { section: 'Recap & Recall', questions: RR, notes: `Reveal and self-mark. Hands up for "confident and wrong" on each.
Q1: = STORES. Don't explain == yet — just say "keep that question in your head, we answer it today".
Q2: "5" and "5" are strings (orange), so + joins them: 55. No space appears because there's no space inside the quotes.
Q3: Python is case-sensitive: name and Name are different boxes, and Name was never stored. NameError — the Break it bug from Wake Up.
Q4: input() always gives back text, even when you type a number: age holds "14", so + JOINS it to itself: 1414, not 28. Don't fix it yet — "we'll see how to turn it into a number before the activity".` });

// ════════════════════════════════════════════════════════════════════════════
//  3–4. Title, questions
// ════════════════════════════════════════════════════════════════════════════
// Station state: Lesson 1 ended on the amber motion alarm (L2), so the story picks up there as a beat.
K.beat('L2');
R.titleSlide(K, {
  section: 'Title', kicker: 'Y9 PYTHON  ·  LESSON 2  ·  SELECTION', title: 'Station Zero', subtitle: 'Chapter 2 — Proximity',
  status: ['SENSOR OPS ..... EMPTY', 'PROXIMITY ...... OFFLINE', 'MOTION ......... DETECTED',
    [{ text: 'TAG ............ ' }, { text: 'HALE', color: P.gold, bold: true }], [{ text: '> _' }]],
  notes: `Recap the story out loud — don't put it on screen:
"Last lesson the crew locator picked up a tag nobody searched for: HALE. Hale's pod was opened from the inside, and the bio-scan says whatever is wearing his tag is not human. It's heading for Sensor Ops — and that's where you are now. The room is empty, but there's frost on the floor and a vent cover hangs open. The proximity sensors that could tell you how close it is are offline."
Today we rebuild them. A sensor has to DECIDE what to say, depending on the distance — that's selection.
In Slide Show this slide fades in through black and the amber alarm creeps in: let it finish before you speak.`,
});

R.questionsSlide(K, {
  section: 'Title', topic: 'How do we write programs that make decisions, repeat and reuse code?', lesson: LESSON_Q,
  notes: `Topic question = the whole unit. Today is the "make decisions" part.
Lesson question = today. You did if / else in Year 8, but it was a year ago, so we start from the beginning: conditions first.
We come back to this question in the plenary.`,
});

// ════════════════════════════════════════════════════════════════════════════
//  Conditions first
// ════════════════════════════════════════════════════════════════════════════
const C = 'Conditions';

// 5. Sequence vs selection (one-off diagram). Selection uses L3 slide 5's flowchart geometry, so the two lessons
// match: the program runs straight down (line before → condition → False → next line) and True goes out to
// the right, rejoining below. The else's lines sit on the False path, under the diamond.
{
  const s = newSlide('SZ_DARK', C, 'Sequence and selection');
  K.isys(s, { term: "Selection", fact: "choosing which code runs", say: "Selection is choosing which code runs, using if." });
  const lab = (t, x, color = P.dim) => text(s, t, { x, y: 1.55, w: 5.6, h: 0.3, fontSize: 13, bold: true, color, charSpacing: 2 });
  const NH = 0.6, DW = 2.6, DH = 1.2, BW = 2.2, GAP = 0.5;
  const node = (t, x, y, w, line = P.line) => {
    box(s, { x, y, w, h: NH, fill: P.panel, line, lw: line === P.line ? 1.25 : 2, r: 0.08 });
    text(s, t, { x, y, w, h: NH, fontSize: 20, color: P.off, align: 'center', valign: 'middle' });
  };
  const seg = (x1, y1, x2, y2, color, w = 2.25) => s.addShape(K.pres.shapes.LINE,   // a plain line, no head
    { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), line: { color, width: w } });
  // Left: sequence, on the same trunk as the selection's
  lab('SO FAR: SEQUENCE', M);
  const lx = M + 1.55;
  ['Line 1', 'Line 2', 'Line 3'].forEach((t, i) => {
    const y = 1.95 + i * 1.25;
    node(t, lx - 1.2, y, 2.4);
    if (i < 2) arrow(s, lx, y + NH, lx, y + 1.25);
  });
  text(s, 'Every line runs, in order', { x: M, y: 6.0, w: 5.6, h: 0.5, fontSize: 22, color: P.muted, align: 'center' });
  s.addShape(K.pres.shapes.LINE, { x: 6.45, y: 1.6, w: 0, h: 4.9, line: { color: P.line, width: 1 } });
  // Right: selection (appears on click)
  onClick(s, 1, () => {
    const ox = 6.85, cx = ox + 1.55, TOP = 1.95, DY = 2.8, FY = DY + DH + 0.45, NEXT = FY + NH + 0.45;
    const cy = DY + DH / 2, bx = cx + DW / 2 + GAP, bmid = bx + BW / 2, jy = (FY + NH + NEXT) / 2;
    lab('TODAY: SELECTION (if / else)', ox, P.gold);
    node('Line before', cx - 1.2, TOP, 2.4);
    arrow(s, cx, TOP + NH, cx, DY);
    s.addShape(K.pres.shapes.DIAMOND, { x: cx - DW / 2, y: DY, w: DW, h: DH, fill: { color: P.code }, line: { color: P.gold, width: 2 } });
    text(s, [{ text: 'condition', options: { bold: true } }, { text: '\nTrue or False?', options: { color: P.muted, fontSize: 15 } }],
      { x: cx - DW / 2 + 0.4, y: DY, w: DW - 0.8, h: DH, fontSize: 19, align: 'center', valign: 'middle' });
    // False: straight down, through the False path, to the next line
    arrow(s, cx, DY + DH, cx, FY);
    text(s, 'False', { x: cx + 0.12, y: DY + DH + 0.04, w: 1, h: 0.4, fontSize: 18, bold: true, color: P.muted });
    node('False path', cx - 1.2, FY, 2.4);
    arrow(s, cx, FY + NH, cx, NEXT);
    node('Next line', cx - 1.2, NEXT, 2.4);
    // True: out to the right, then back in below the False path
    arrow(s, cx + DW / 2, cy, bx, cy, P.ok);
    text(s, 'True', { x: cx + DW / 2 - 0.05, y: cy + 0.05, w: GAP + 0.1, h: 0.4, fontSize: 18, bold: true, color: P.ok, align: 'center' });
    node('True path', bx, cy - NH / 2, BW, P.ok);
    seg(bmid, cy + NH / 2, bmid, jy, P.muted);
    arrow(s, bmid, jy, cx, jy, P.muted);
    text(s, 'Only ONE path runs, then they join up', { x: ox, y: 6.0, w: 5.88, h: 0.5, fontSize: 22, color: P.gold,
      bold: true, align: 'center' });
  });
  addIcon(s, 'info');
  s.addNotes(`So far every program has been a SEQUENCE: every line runs, top to bottom.
Click: SELECTION. The program asks a question — a condition — and the answer is True or False. Trace it with your finger: False goes straight down, True goes out to the right. Only one path runs, then they join up and the program carries on.
Next lesson's loop uses this same flowchart, so keep the shape: down for False, right for True.
Ask: "Where would a proximity sensor need this?" (Close → alarm; far → all clear.)`);
}

// 6. A condition is a True/False test (one-off: operator key + two examples)
{
  const s = newSlide('SZ_DARK', C, 'A condition is a True/False test');
  K.isys(s, { term: "Condition", fact: "a True/False test", say: "A condition is a True/False test: Python checks it and gets True or False." });
  text(s, 'COMPARISON OPERATORS', { x: M, y: 1.6, w: 5, h: 0.3, fontSize: 13, bold: true, color: P.dim, charSpacing: 2 });
  const ops = [['==', 'is equal to'], ['<', 'is less than'], ['>', 'is more than'], ['<=', 'is less than or equal to'],
    ['>=', 'is more than or equal to']];
  ops.forEach(([op, say], i) => {
    const y = 2.0 + i * 0.76;
    box(s, { x: M, y, w: 1.15, h: 0.62, fill: P.code, line: P.line, r: 0.08 });
    text(s, op, { x: M, y, w: 1.15, h: 0.62, fontFace: MONO, fontSize: 28, bold: true, align: 'center', valign: 'middle' });
    text(s, say, { x: M + 1.4, y, w: 4.3, h: 0.62, fontSize: 22, valign: 'middle' });
  });
  text(s, 'TRUE OR FALSE?', { x: 7.0, y: 1.6, w: 5, h: 0.3, fontSize: 13, bold: true, color: P.dim, charSpacing: 2 });
  [['85 >= 50', true, 'Is 85 more than or equal to 50? Yes'], ['30 >= 50', false, 'Is 30 more than or equal to 50? No']]
    .forEach(([expr, val, say], i) => {
      const y = 2.0 + i * 1.95;
      box(s, { x: 7.0, y, w: 3.4, h: 1.0, fill: P.code, line: P.line, r: 0.08 });
      s.addText(pyRuns(expr, 36), { isTextBox: true, x: 7.0, y, w: 3.4, h: 1.0, margin: 0, align: 'center', valign: 'middle' });
      onClick(s, i + 1, () => {
        arrow(s, 10.5, y + 0.5, 11.05, y + 0.5);
        R.boolChip(K, s, val, 11.15, y + 0.2, 1.55, 0.6, 26);
        text(s, say, { x: 7.0, y: y + 1.1, w: 5.7, h: 0.45, fontSize: 18, italic: true, color: P.muted });
      });
    });
  R.banner(K, s, [{ text: 'A condition asks a yes / no question. ', options: { bold: true, color: P.gold } },
    { text: 'Python’s answer is True or False.' }], 5.95, 0.8, 22);
  addIcon(s, 'info');
  s.addNotes(`Read each operator as words: ">=" is "more than or equal to". Students mix up < and > — "the open side faces the bigger number".
Before each click, ask the class "True or False?" and get a show of hands.
Click 1: 85 >= 50 → True. Click 2: 30 >= 50 → False.
== is TWO equals signs: it ASKS "are these equal?". One = STORES (Do Now Q1). We'll come back to that.`);
}

// 7–8. True or False? practice + answers
const TF = [{ expr: '8 > 3', value: true }, { expr: '4 >= 4', value: true }, { expr: '10 < 2', value: false },
  { expr: '7 == 7', value: true }, { expr: '5 > 5', value: false }, { expr: '9 <= 6', value: false }];
R.trueFalseSlide(K, {
  section: C, items: TF,
  takeaway: [{ text: 'On your board: ', options: { bold: true, color: P.gold } }, { text: 'write T or F for all six. Boards up together.' }],
  notes: `Silent, 2 minutes. Boards up on 3-2-1.
Number 5 (5 > 5) and number 2 (4 >= 4) are the boundary ones — look for who gets those right.`,
});
R.trueFalseSlide(K, {
  section: C, items: TF, reveal: true,
  takeaway: [{ text: 'Watch out: ', options: { bold: true, color: P.gold } },
    { text: '5 > 5', options: { fontFace: MONO, bold: true } }, { text: ' is False, but ' },
    { text: '4 >= 4', options: { fontFace: MONO, bold: true } }, { text: ' is True. The = in >= lets it be equal.' }],
  notes: `Go through any the class split on.
The boundary is where programs go wrong: > leaves the number itself out; >= lets it in. The activity tests exactly this (a distance of exactly 20).`,
});

// 9–10. Watch it run (one-off, animated, as L3's "Watch it run"): the same program twice, both modelled (I do):
// True, then False (on a toned-down alarm edge). Since 2026-11-17 the False run is a model too, not a We do
// (Nick: one model where the condition is True and one where it is False, as L3 / L4 model their loops).
// A gold bar steps through the code one line per click, the distance box fills, the condition is worked out
// beside the if line, a gold arrow shows each jump over a block, and the output builds up. The skipped
// block is never lit. Uses onClick's `until` to fade the bar out when it moves on.
// No anatomy slide first (README, 2026-11-04): point at the shape before click 1 instead.
const SENSOR = (v) => [`distance = ${v}`, 'if distance >= 50:', '    print("All clear")', 'else:', '    print("Too close")',
  'print("Scan complete")'];
function watchIf(o) {
  const s = newSlide('SZ_DARK', C, o.title);
  const cx = 1.35, cw = 7.05, vx = 8.75;
  const cp = codePanel(s, o.code || SENSOR(o.value), { x: cx, y: 1.7, w: cw, size: 22, lh: 0.62 });
  K.varBox(s, { name: o.name || 'distance', type: 'int', value: '', x: vx, y: 1.95, w: 2.4, h: 1.0 });
  const out = { x: vx, y: 3.3, w: 12.73 - vx, lh: 0.45 };
  K.terminal(s, ['', ''], { x: out.x, y: out.y, w: out.w, size: 22, lh: out.lh, label: 'OUTPUT' });
  const lineTop = (n) => cp.ys[n - 1] - cp.lh / 2;
  let outRow = 0;
  o.steps.forEach((st, i) => {
    const k = i + 1, last = k === o.steps.length;
    onClick(s, k, () => s.addShape(K.pres.shapes.RECTANGLE, { x: cx + 0.06, y: lineTop(st.line), w: cw - 0.12, h: cp.lh,
      fill: { color: P.gold, transparency: 82 }, line: { color: P.gold, width: 2 } }), last ? undefined : k + 1);
    onClick(s, k, () => {         // what this line does: it stays, so the whole path is on screen at the end
      if (st.mem) text(s, st.mem, { x: vx + 0.1, y: 2.15, w: 2.2, h: 0.75, fontFace: MONO, fontSize: 32, color: P.off,
        align: 'center', valign: 'middle' });
      if (st.check) {
        s.addText([{ text: '→ ', options: { color: P.gold, bold: true, fontFace: MONO, fontSize: 22 } }, ...pyRuns(st.check[0], 22)],
          { isTextBox: true, x: 5.4, y: lineTop(2), w: 1.9, h: cp.lh, margin: 0, valign: 'middle' });
        R.boolChip(K, s, st.check[1], 7.3, cp.ys[1] - 0.25, 1.0, 0.5, 20);
      }
      if (st.from) {                // a jump over a block: round the left of the code, down to this line
        const lx = cx - 0.4, y1 = cp.ys[st.from - 1], y2 = cp.ys[st.line - 1];
        s.addShape(K.pres.shapes.LINE, { x: lx, y: y1, w: cx - lx, h: 0, line: { color: P.gold, width: 2.5 } });
        s.addShape(K.pres.shapes.LINE, { x: lx, y: y1, w: 0, h: y2 - y1, line: { color: P.gold, width: 2.5 } });
        arrow(s, lx, y2, cx, y2, P.gold);
      }
      if (st.out) text(s, st.out, { x: out.x + 0.25, y: out.y + 0.25 + 0.35 + outRow++ * out.lh, w: out.w - 0.5, h: out.lh,
        fontFace: MONO, fontSize: 22, valign: 'middle' });
    });
  });
  if (o.prompt) R.banner(K, s, o.prompt, 6.05, 0.7, 22);   // a We do's board prompt: the takeaway covers it at the end
  onClick(s, o.steps.length + 1, () => R.banner(K, s, o.takeaway, 6.05, 0.7, 22));
  R.modeChip(K, s, o.mode || 'I DO');
  addIcon(s, o.mode === 'WE DO' ? 'practice' : 'info');
  s.addNotes(o.notes);
}

watchIf({
  title: 'Watch it run: True', value: 85,
  steps: [{ line: 1, mem: '85' }, { line: 2, check: ['85 >= 50', true] }, { line: 3, out: 'All clear' },
    { line: 6, from: 3, out: 'Scan complete' }],
  takeaway: [{ text: 'True: ', options: { bold: true, color: P.ok } }, { text: 'line 3 runs. Lines 4 and 5 are skipped.' }],
  notes: `I DO — one line per click. Students just watch; you narrate every click in the same words.
Before click 1, point at the shape: if, a condition, a colon. The indented line under it runs only if the condition is True. else has no condition, just a colon, and its indented line runs only if it's False. Line 6 isn't indented.
1 "distance = 85: put 85 in the box."
2 "Check: swap distance for what's in the box. Is 85 >= 50? True."
3 "True, so line 3 runs: All clear."
4 The gold arrow: "That's the end of the if's lines, so Python JUMPS over the else and its line. Line 6 isn't indented, so it runs: Scan complete."
5 The takeaway. Ask: "Did line 5 run?" (No: it never lit up.)`,
});

K.station('L2', { edgeFade: 70 });   // this slide only: a fainter amber edge
watchIf({
  title: 'Watch it run: False', value: 30,
  steps: [{ line: 1, mem: '30' }, { line: 2, check: ['30 >= 50', false] }, { line: 5, from: 2, out: 'Too close' },
    { line: 6, out: 'Scan complete' }],
  takeaway: [{ text: 'False: ', options: { bold: true, color: P.gold } }, { text: 'line 5 runs, line 3 is skipped. ' },
    { text: 'Never both, never neither.', options: { bold: true } }],
  notes: `I DO, the second model — the same program with one change: distance is 30. Students just watch; narrate every click in the SAME words as the True run, so the only thing that changes is the path.
Before click 1: "Same program. Only line 1 is different. Watch which line runs after line 2."
1 "distance = 30: put 30 in the box."
2 "Check: swap distance for what's in the box. Is 30 >= 50? False."
3 The gold arrow: "False, so Python JUMPS over line 3, to the else's line. Line 5 runs: Too close."
4 "Line 6 isn't indented, so it runs every time: Scan complete."
5 The takeaway. Ask: "Did line 3 run?" (No: it never lit up.) Then compare the two runs: exactly one of lines 3 and 5 runs, every time; lines 1, 2 and 6 run whatever distance is.
Ask: "What would it print if distance were exactly 50?" (All clear, Scan complete: 50 >= 50 is True.) The activity's Predict asks this.`,
});

// We do: a new program with ordinary values (not a boundary), so the class applies the two models rather than
// repeating them. Boards before each click: the line that runs next (Nick, 2026-11-17).
watchIf({
  title: 'Which line runs next?', mode: 'WE DO', name: 'oxygen',
  code: ['oxygen = 12', 'if oxygen > 40:', '    print("Air OK")', 'else:', '    print("Find a mask")', 'print("Check done")'],
  prompt: [{ text: 'Before each click: ', options: { bold: true, color: P.gold } },
    { text: 'on your board, the number of the line that runs next.' }],
  steps: [{ line: 1, mem: '12' }, { line: 2, check: ['12 > 40', false] }, { line: 5, from: 2, out: 'Find a mask' },
    { line: 6, out: 'Check done' }],
  takeaway: [{ text: 'False: ', options: { bold: true, color: P.gold } }, { text: 'the else’s line runs. Then line 6, every time.' }],
  notes: `WE DO — a new program, ordinary numbers, nothing on the boundary: the class applies the two models they just watched. Students do the narrating: before each click, boards up (3-2-1) with the number of the line that runs next, and someone says what it does. THEN click to check.
The alarm edge stays toned down, so the class can focus.
Before click 1: "Which line runs first?" (1 — easy start, everyone gets it.)
1 Line 1: "oxygen = 12: put 12 in the box." Boards: what runs next? (2)
2 Line 2: "Swap oxygen for 12. Is 12 > 40? False." Boards: what runs next? This is the one to check: 5, NOT 3.
3 Line 5, the gold arrow: "False, so Python jumps over line 3 to the else's line: Find a mask." Boards: next? (6)
4 Line 6: "Not indented, so it runs every time: Check done."
5 The takeaway. Follow-up on boards: "Change line 1 to oxygen = 90. What is printed now?" (Air OK, Check done.)
If most boards said 3 at step 2, go back to "Watch it run: False" before the You do.`,
});
K.station('L2');

// ════════════════════════════════════════════════════════════════════════════
//  Practice: what is printed? (You do + answers). The animated runs are two I do models (True, then False);
//  the "Which line runs next?" We do after them was cut as superfluous (Nick, 2026-11-04).
// ════════════════════════════════════════════════════════════════════════════
const R1 = 'Practice';

const YOU_1 = [
  { code: ['if 9 < 12:', '    print("Low")', 'else:', '    print("High")'], output: ['Low'],
    why: [{ text: '9 < 12', options: { fontFace: MONO, bold: true } }, { text: ' is True' }] },
  { code: ['if 20 > 20:', '    print("Alarm")', 'else:', '    print("Quiet")'], output: ['Quiet'],
    why: [{ text: '20 > 20', options: { fontFace: MONO, bold: true } }, { text: ' is False' }] },
  { code: ['if 4 >= 4:', '    print("Ready")', 'else:', '    print("Wait")'], output: ['Ready'],
    why: [{ text: '4 >= 4', options: { fontFace: MONO, bold: true } }, { text: ' is True' }] },
];
R.whatPrintedGridSlide(K, {
  section: R1, items: YOU_1,
  notes: `YOU DO — silent, on your own, 3 minutes. Boards up together at the end.
Students who are stuck: True or False? Then which line runs? Then what is printed? (the same steps as Watch it run).
Number 2 is the boundary trap (20 > 20).`,
});
R.whatPrintedGridSlide(K, {
  section: R1, items: YOU_1, reveal: true,
  notes: `Check boards. Most common mistakes:
2: "Alarm" — 20 is not MORE than 20, so it's False.
3: "Wait" — >= lets 4 equal 4, so it's True.
Anyone who wrote both messages for a program: exactly one of them runs.
If most of the class got 2 or 3 wrong, do one more together before moving on.`,
});

// ════════════════════════════════════════════════════════════════════════════
//  Indentation: the activity's Investigate step 2 (its You do is feedback after the activity)
// ════════════════════════════════════════════════════════════════════════════
const R2 = 'Indentation';
const STEPS_2 = ['Look in the box', 'True or False?', 'Which lines run?', 'What is printed?'];

// Indentation decides the block: the activity's Investigate step 2 (indent print("Scan complete") into the else).
const sIndent = R.whatPrintedSlide(K, {
  section: R2, mode: 'I DO', title: 'Spaces decide what is inside the else', size: 21,
  code: ['distance = 85', 'if distance >= 50:', '    print("All clear")', 'else:', '    print("Too close")', '    print("Scan complete")'],
  memory: { line: 1, name: 'distance', type: 'int', value: '85' },
  conds: [{ line: 2, expr: '85 >= 50', result: true }], runs: [3], skipped: [5, 6],
  output: ['All clear'], steps: STEPS_2,
  notes: `I DO — the Watch it run program with one change: line 6 now has 4 spaces in front. Point at the spaces before you start.
Click 1 — box: 85. Click 2 — 85 >= 50 is True.
Click 3 — Which lines run? "Line 3. Line 6 is indented under else, so it's INSIDE the else now, and it's skipped with line 5."
Click 4 — All clear, and that's all: Scan complete is gone.
Ask: "What would it print if distance were 10?" (Too close, Scan complete: the else block runs, both of its lines.)
This is exactly Investigate step 2 in today's activity (run it with 85, then 10). Students get stuck on the spaces: line 6 must line up exactly with line 5. Press Tab once; don't mix Tab and spaces.`,
});
K.isys(sIndent, { term: "Indentation", fact: "lines moved inwards", check: "What are lines moved inwards?", say: "Indentation is lines moved inwards; it shows which lines are inside the if." });

// ════════════════════════════════════════════════════════════════════════════
//  input() gives text → int() (casting, moved here from Lesson 1's Life Support round)
//  The activity's very first program starts distance = int(input(…)), so this comes right before it.
// ════════════════════════════════════════════════════════════════════════════
const verb = (t) => ({ text: t, options: { bold: true, color: P.gold } });
const code = (t) => ({ text: t, options: { fontFace: MONO, color: P.off } });
R.runLinesSlide(K, {
  section: 'Numbers from input', title: 'input() gives text. int() makes it a number.', codeSize: 21,
  lines: [
    { code: 'dist = input("Dist? ")',
      say: [verb('Asks'), { text: ' and ' }, verb('stores'), { text: ' what was typed, as ' }, { text: 'text', options: { bold: true, color: P.str } },
        { text: ', even though it looks like a number' }],
      screen: [[{ text: 'Dist? ' }, { text: '30', color: P.str, bold: true }]],
      screenNote: 'The user typed 30',
      memory: [{ name: 'dist', type: 'str', value: '"30"' }],
      memoryNote: 'Text: can’t compare with 50' },
    { code: 'dist = int(input("Dist? "))',
      say: [verb('Asks'), { text: ', then ' }, code('int()'), { text: ' turns the text into a ' }, { text: 'whole number', options: { bold: true, color: P.int } },
        { text: ' before = stores it' }],
      screen: [[{ text: 'Dist? ' }, { text: '30', color: P.str, bold: true }]],
      screenNote: 'The same 30 typed',
      memory: [{ name: 'dist', type: 'int', value: '30' }],
      memoryNote: 'A number: 30 >= 50 works' },
  ],
  notes: `Casting is new for most of the class this year: it was in Lesson 1's second round (Life Support), which most students didn't reach.
Link to Do Now Q4: age + age gave 1414 because input() gives TEXT.
6 clicks: each line, then what's on screen, then what's in memory. The screen is the same both times: the difference is only in memory.
Line 1: the box is orange (str) and holds "30" in quotes. An if can't compare that with 50: Python gives a TypeError (they'll do exactly this in Investigate's Break it step).
Line 2: read it inside-out with your finger: input() asks, int() converts, = stores. The box is now an int: 30, no quotes.
If someone types a word, like thirty, int() can't convert it: ValueError. The activity's "Remind me" card on the bug step says the same.`,
});

// ════════════════════════════════════════════════════════════════════════════
//  The activity, feedback, plenary
// ════════════════════════════════════════════════════════════════════════════
const A = 'Proximity';
// Story so far: right before the chapter card that sends the class to the activity (Nick, 2026-11-04).
R.storySoFarSlide(K, {
  section: A, title: 'Proximity', logLabel: 'SENSOR OPS',
  log: ['Hale’s tag is walking the station: not human.', 'It was heading for Sensor Ops. So are you.',
    'The proximity sensors are offline.'],
  notes: `Read it aloud in 20 seconds, then into the chapter card and the activity. The story so far, for anyone who missed Lesson 1.
It leaves out Lesson 1's choices (the door, Pod 5): they differ from student to student, and the activity's own "Previously…" recap covers them.
Link it: a proximity sensor has to choose what to say — that's what you'll program now.`,
});

R.chapterSlide(K, {
  section: A, kicker: 'CHAPTER 2', title: 'Proximity', activity: 'Proximity', time: '≈30 MIN', logLabel: 'SENSOR OPS',
  log: ['The room is empty.', '', 'Frost on the floor.', 'A vent cover hangs open', 'above the console.'],
  note: [{ text: 'Three calls this time: ', options: { bold: true, color: P.gold } },
    { text: 'in Investigate, Modify and Make. They change the story, not your score.' }],
  notes: `Students open "Proximity — Selection" from Google Classroom (Y9 › Python › Lesson 2).
Predict, Run and Investigate all use one plain if / else sensor program (>= 50 → All clear, else IT'S RIGHT BEHIND YOU, then Scan complete).
Predict (5 questions: 30, when does Scan complete run, 85, exactly 50, 49) → Run (85, 50, 5) → Investigate (4 steps: change 50 to 20; indent print("Scan complete") into the else and run 85, then 10; move it back and change >= to > at exactly 20; then Break it: int() removed → TypeError) → Modify (4 steps: 1 the lockdown choice; 2 the first elif, a Movement detected band for 20 to 49, code given; 3 a Proximity alert band for 10 to 19, no code; 4 Send alert? y/n with ==) → Make (radiation scanner, plus the power choice).
Each ⚡ Check types its test numbers into the program for the student ("typed for you"). The boundary values are the same every time, but the others change from check to check, so students can't hard-code an answer.
The three calls: Investigate step 1 opens with the CRISIS — frost is spreading across Pods 3 and 5, and the heaters can save one. Whoever isn't heated (Chen or Patel) goes critical, and their heart rate falls on every report until the lockdown (Modify 1) and power (Make) calls save them, or don't. There's no right answer to the crisis: let students argue about it. Step 1's task only appears once they've picked.
Students whose Wake Up choices left Patel critical see that on the crisis card: heating Pod 5 saves him.
Stop the class for the next 3 slides (about 5 minutes) when the first students reach Modify: = / == and elif are both new there. Early finishers of Investigate can start Modification 1 (the lockdown call), which needs neither.
Circulate. Investigate step 2 (indenting) is where most students get stuck: line 6 must line up exactly with line 5, so press Tab once and don't mix Tab and spaces. The page shows dots for the spaces, and Reset to original puts the code back.
During Investigate, point students back to the debugging recipe (Lesson 1) before they press Get help.
Anyone who missed Lesson 1, or didn't finish Wake Up: the activity's "Previously…" recap tells them all of it (Hale's pod, his last log, the tag that isn't human). They don't need to go back to Lesson 1. Life Support is now an optional bonus round, not needed for today.`,
});

// ════════════════════════════════════════════════════════════════════════════
//  Before Modify — a mid-activity stop. elif and == first appear in Modify (Modifications 2–4), so they're
//  taught here, when the class reaches Modify, not before Predict.
// ════════════════════════════════════════════════════════════════════════════
const B = 'Before Modify';
{
  const s = newSlide('SZ_DARK', B, '= stores. == asks.');
  const rows = [
    { code: 'distance = 30', head: 'STORES', say: 'puts 30 in the box', color: P.gold },
    { code: 'distance == 30', head: 'ASKS', say: 'is it 30?  →  True or False', color: P.int },
  ];
  rows.forEach((r, i) => {
    const y = 1.85 + i * 1.6;
    codePanel(s, [r.code], { x: M, y, w: 4.6, size: 28, nums: false, h: 1.05 });
    arrow(s, M + 4.75, y + 0.52, M + 5.35, y + 0.52);
    text(s, [{ text: r.head, options: { bold: true, color: r.color, fontFace: HEAD, fontSize: 26 } },
      { text: '\n' + r.say, options: { color: P.off, fontSize: 22 } }], { x: M + 5.55, y: y - 0.1, w: 3.6, h: 1.25, valign: 'middle' });
    if (i === 0) varBox(s, { x: 9.95, y: y + 0.08, w: 2.6, name: 'distance', type: 'int', value: '30' });
    else R.boolChip(K, s, true, 9.95, y + 0.2, 1.5, 0.65, 26);
  });
  R.banner(K, s, [{ text: 'An if must use ==. ', options: { bold: true, color: P.gold } }, { text: 'This crashes:   ' },
    { text: 'if distance = 30:', options: { fontFace: MONO } }, { text: '  →  ' },
    { text: 'SyntaxError', options: { fontFace: MONO, bold: true, color: P.red } }], 5.25, 1.05, 24);
  addIcon(s, 'info');
  s.addNotes(`The mid-activity stop: everyone looks up. This is the answer to Do Now Q1's "keep that in your head".
One = STORES: it puts 30 in the box called distance. Nothing is printed, nothing is asked.
Two == ASKS: "is what's in distance equal to 30?" The answer is True or False, so it can go in an if.
Using one = in an if is a SyntaxError — Python won't even start. They'll need == in Modify 4 of today's activity (answer == "y").`);
}

// ════════════════════════════════════════════════════════════════════════════
//  elif — a third path
// ════════════════════════════════════════════════════════════════════════════
const E = B;
const STEPS_E = ['Look in the box', 'Check from the top', 'Which lines run?', 'What is printed?'];
const ELIF_CODE = (v) => [`battery = ${v}`, 'if battery >= 70:', '    print("Full")', 'elif battery >= 30:', '    print("Low")',
  'else:', '    print("Critical")'];

R.whatPrintedSlide(K, {
  section: E, mode: 'I DO', title: 'elif: a third path',
  code: ELIF_CODE(35), size: 22, lh: 0.55, stripY: 6.12,
  memory: { line: 1, name: 'battery', type: 'int', value: '35' },
  conds: [{ line: 2, expr: '35 >= 70', result: false }, { line: 4, expr: '35 >= 30', result: true }],
  runs: [5], skipped: [3, 7], output: ['Low'], steps: STEPS_E,
  notes: `elif means "else if": another condition, checked only if the ones above it were False.
Click 1 — box: 35.
Click 2 — the if: 35 >= 70? False, so Python moves down to the elif.
Click 3 — the elif: 35 >= 30? True. Stop checking.
Click 4 — only the elif block runs. Click 5 — Low.
else still has no condition: it runs only when NONE of the conditions were True.
In the activity, elif first appears in Modification 2: the sensor gets a middle band (elif distance >= 20: → Movement detected), with the code given. Predict, Run and Investigate are if / else only.`,
});

R.whatPrintedSlide(K, {
  section: E, mode: 'I DO', title: 'The first True one wins',
  code: ELIF_CODE(80), size: 22, lh: 0.55, stripY: 6.12,
  memory: { line: 1, name: 'battery', type: 'int', value: '80' },
  conds: [{ line: 2, expr: '80 >= 70', result: true }, { line: 4, expr: '80 >= 30', result: true }],
  runs: [3], skipped: [5, 7], output: ['Full'], steps: STEPS_E,
  notes: `Same program, battery = 80.
Click 1 — box: 80. Click 2 — 80 >= 70 is True, so the elif is NOT CHECKED, even though 80 >= 30 is also True.
Click 3 — only the if block runs. Click 4 — Full, and only Full.
This is the big one: Python checks from the top and stops at the FIRST True condition. So the order of the conditions matters — they'll need that in Modification 3, where the new Proximity alert band (10 to 19) has to go after the Movement detected one.`,
});

R.chapterSlide(K, {
  section: A, kicker: 'CHAPTER 2  ·  BACK IN', title: 'Proximity', activity: 'Proximity', time: '≈15 MIN', logLabel: 'SENSOR OPS',
  log: ['The sensor sees two things:', 'clear, or too close.', '', 'It needs a third.'],
  note: [{ text: 'Carry on from where you were. ', options: { bold: true, color: P.gold } },
    { text: 'elif comes in Modification 2, with the code given.' }],
  notes: `Back to the activity. Leave this up while students work.
Modification 2 gives the first elif (a Movement detected band for 20 to 49). Modification 3 has no code: the Proximity alert band (10 to 19) goes after it, because the first True one wins. Modification 4 is Send alert? y/n, with ==.
Fast finishers: the Make extension (SCANNER FAULT below 0, EVACUATE from 500).`,
});

// ════════════════════════════════════════════════════════════════════════════
//  Feedback after the activity: the indentation You do (indentation from Investigate step 2, == from Modification 4)
// ════════════════════════════════════════════════════════════════════════════
const F = 'Feedback';
const YOU_2 = [
  { code: ['level = 3', 'if level > 2:', '    print("Locked")', 'else:', '    print("Open")'], output: ['Locked'],
    why: [{ text: '3 > 2', options: { fontFace: MONO, bold: true } }, { text: ' is True' }] },
  { code: ['power = 50', 'if power >= 50:', '    print("Systems on")', 'else:', '    print("Backup")', '    print("Done")'],
    output: ['Systems on'],
    why: [{ text: '50 >= 50', options: { fontFace: MONO, bold: true } }, { text: ' is True' }] },
  { code: ['answer = "n"', 'if answer == "y":', '    print("Sent")', 'else:', '    print("Cancelled")', 'print("Done")'],
    output: ['Cancelled', 'Done'],
    why: [{ text: '"n" == "y"', options: { fontFace: MONO, bold: true } }, { text: ' is False' }] },
];
R.whatPrintedGridSlide(K, {
  section: F, items: YOU_2, title: 'What is printed? Round 2',   // a title of its own (Rule 3): round 1 is before the activity
  notes: `YOU DO, after the activity — silent, on your own, 3 minutes. Boards up together.
Stuck? Four steps on the strip: look in the box, True or False, which lines run, what is printed.
Number 2 has an indented last line: look at the spaces (Investigate step 2).
Number 3 compares text: "n" is not equal to "y" (Modification 4).`,
});
R.whatPrintedGridSlide(K, {
  section: F, items: YOU_2, reveal: true, title: 'What is printed? Round 2 — answers',
  notes: `Check boards.
1: 3 > 2, True → Locked. Nothing after the else, so that's all.
2: 50 >= 50 is True (boundary) → Systems on, and NOT Done: Done is indented, so it's inside the else block and is skipped.
3: "n" == "y" is False → Cancelled, then Done. Text needs its quotes when you compare it: answer == y (no quotes) would be a NameError.`,
});

R.errorFeedbackSlide(K, {
  section: F, title: 'input() gives text, so convert it',
  code: ['distance = input("Distance: ")', 'if distance >= 50:'], hl: [2],
  error: [[{ text: 'TypeError: ', color: P.red, bold: true },
    { text: "'>=' not supported between instances of 'str' and 'int'", color: P.red }]],
  memory: { name: 'distance', type: 'str', value: '"30"' },
  takeaway: [{ text: 'Python points at line 2, but the fix is on line 1:', options: { bold: true, color: P.gold } },
    { text: '\ndistance = int(input("Distance: "))', options: { fontFace: MONO } }],
  notes: `Whole-class feedback after the activity — this was the Break it step in Investigate.
Ask: "Which line did Python point to?" (2) "What's in the box?" (the text "30", orange: a str) "Why can't >= compare it with 50?" (text and a number).
The error shows on the line that USES the value, but the fix is on the line that STORED it. Same rule as last lesson: input() always gives text.`,
});

K.beat('L3'); // the cliffhanger: lights out, then red alarm and hazard stripes (Chapter 3: Locked In)
R.plenarySlide(K, {
  section: 'Plenary', lesson: LESSON_Q,
  tasks: ['Write if / elif / else for temp: 30 or more → Hot, 15 or more → Warm, else Cold.',
    'Fix this line, and say why it crashed:'],
  code: 'if answer = "y":',
  cliff: [{ text: 'AIRLOCK: SEALED · ACCESS CODE CHANGED · BY: ' }, { text: 'WARDEN', color: P.gold, bold: true }],
  notes: `Exit task on whiteboards or a sticky note.
1. if temp >= 30: print("Hot") / elif temp >= 15: print("Warm") / else: print("Cold"). Follow-up question: what does yours print when temp = 15? (Warm: 15 >= 15 is True.) Any order that works is fine — check they didn't put >= 15 first (then 30 would print Warm).
2. if answer == "y": — one = stores, an if needs == to ask. It's a SyntaxError.
Close the story: "For one frame, the sensors catch it: a figure in Hale's overalls, moving wrong. Then the airlock seals, and WARDEN changes the access code. Next lesson: you're locked in."
Quick hands-up: "Whose crew member is still critical?" (Only students whose lockdown left the Cryo Bay open AND sent power to the sensors.) Their crew member can still be saved later: the rescue ship has to be fast.
In Slide Show this slide fades in through black and the red alarm creeps in by itself: Chapter 3's state, which Lesson 3's deck opens with.`,
});

K.write(OUT);
