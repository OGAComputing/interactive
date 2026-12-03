// Y9 Python — Lesson 7 (SRT: targeted practice + the containment protocol) deck, Station Zero, Chapter 7: Last Stand.
// Follows _presentations/ppt-guidelines.md §9 and this folder's README.md (rules + feedback log).
//
//   node build_L7.cjs   (needs `npm install -g pptxgenjs`)
//
// Output: L7_Last_Stand.pptx beside this file. Activity: Y9/Python/L7_Targeted_Practice/1_Targeted_Practice.html.
// An SRT lesson: the page routes each student to their weakest assessment sections (Part 1, Repairs: Task A
// walked through, Task B on their own), then everyone does a short PRIMM on one function with a loop inside
// (Part 2, the containment protocol), and the ending plays at the docking time the teacher sets on the hub
// (MTP Decisions 19–20). So the deck teaches only what Part 2's Predict needs (a mid-activity stop), and its
// LAST slide is the evacuation code, EVACUATE, for students who aren't signed in (Decision 19).
// Station state L7 (everything at once): Lesson 6 ended on the breach.

const path = require('path');
const { createDeck } = require('./sz_kit.cjs');
const R = require('./sz_slides.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L7_Last_Stand.pptx');
const K = createDeck({ hub: { card: 'Last Stand — Targeted Practice', year: 'Year 9', topic: 'Python' },
  title: 'Station Zero — Y9 Python Lesson 7: Last Stand',
  footerText: 'STATION ZERO  ·  Y9 PYTHON  ·  LESSON 7', station: 'L7' });
const { P, M, HEAD, MONO, newSlide, addIcon, text, box, codePanel } = K;

const LESSON_Q = 'What can I now fix that I got wrong last lesson?';
const ACTIVITY = 'Last Stand — Targeted Practice';

// ════════════════════════════════════════════════════════════════════════════
//  1–2. Recap & Recall: two of the assessment's gaps as multiple choice (calling a function: print(beep) was
//  the common slip; what while does: if was), then two easy ones everyone can write (Nick, 2026-12-03: no
//  answer given away in the question, a spot-the-error, and a missing word instead of another loop count).
// ════════════════════════════════════════════════════════════════════════════
const RR = [
  { pill: 'LESSON 5', q: 'Which line calls the function beep?', type: 'mcq', optsMono: true,
    opts: ['print(beep)', 'beep()', 'def beep():'], a: 'B — beep()', why: 'its name and brackets, on its own line' },
  { pill: 'LESSON 3', q: 'Which word makes code repeat?', type: 'mcq', optsMono: true,
    opts: ['if', 'def', 'while'], a: 'C — while', why: 'if checks once; def makes a function' },
  { pill: 'LESSON 1', q: 'Spot the error. What is missing?', type: 'write',
    code: ['print("Door open)'], a: 'A quote mark "', why: 'text needs one at each end' },
  { pill: 'LESSON 4', q: 'What word is missing?', type: 'write',
    code: ['____ i in range(4):', '    print("Hi")'], a: 'for', why: 'a for loop repeats a set number of times', aMono: true },
];
R.recallStarter(K, { section: 'Recap & Recall', questions: RR, time: '4 MIN', notes: `DO NOW — 4 minutes, silent, no notes. Mini-whiteboards or books.
Q1 and Q2 are gaps the assessment showed across the year group: calling a function (print(beep) was the common wrong answer) and what while does (many chose if).
Q1–2 are multiple choice; Q3 is the easy one, spot the missing quote mark; Q4 needs one word.
Confidence 1–3 next to each answer.` });

R.recallAnswers(K, { section: 'Recap & Recall', questions: RR, notes: `Self-mark. Hands up for "confident and wrong" on each.
Q1: a call is the function's name and brackets: beep(). print(beep) prints something odd about the function and never runs it; def beep(): defines it.
Q2: while repeats its code while its condition is True. if checks once; def makes a function.
Q3: the text starts with a quote mark but never ends with one: print("Door open"). Python stops with a SyntaxError.
Q4: for. "i in range(4)" is the clue: it's a for loop, and it prints Hi 4 times.` });

// ════════════════════════════════════════════════════════════════════════════
//  Title, questions, how today works
// ════════════════════════════════════════════════════════════════════════════
R.titleSlide(K, {
  section: 'Title', kicker: 'Y9 PYTHON  ·  LESSON 7  ·  LAST STAND', title: 'Station Zero', subtitle: 'Chapter 7 — Last Stand',
  status: ['DOCKING CLAMPS .. HIJACKED', 'ORBIT ........... FALLING',
    [{ text: 'SYSTEMS ......... ' }, { text: 'DAMAGED', color: P.gold, bold: true }], 'RESCUE SHIP ..... INBOUND', [{ text: '> _' }]],
  notes: `Say it, don't show it:
"The breach. The docking clamps fired on their own: the creature living in Hale's body has taken them, and it's trying to reach the rescue ship. If it gets aboard, it reaches Earth. The station is falling towards the storm, and you're hurt."
"Today is the last chapter. You repair what's broken, then you trap it, before the ship docks."`,
});

R.questionsSlide(K, {
  section: 'Title', topic: 'How do we write programs that make decisions, repeat and reuse code?', lesson: LESSON_Q,
  notes: `Topic question = the whole unit; today closes it.
Lesson question: each of you gets practice on the sections YOU found hardest in the assessment. The page works that out from your marks. We come back to this question at the end.`,
});

{
  const s = newSlide('SZ_DARK', 'How it works', 'How today works');
  const cards = [
    ['🛠', 'Part 1 · Repairs', 'Your weakest sections. Task A walks you through, Task B on your own.'],
    ['P R I M M', 'Part 2 · Containment', 'One program. Trap it before the ship docks.'],
    ['🚀', 'Part 3 · The ship docks', 'At a time your teacher sets. Ready or not.'],
  ];
  const cw = 3.91, cg = 0.2, cy = 1.75, ch = 3.6;
  cards.forEach(([icon, head, body], i) => {
    const x = M + i * (cw + cg);
    box(s, { x, y: cy, w: cw, h: ch, fill: P.panel, line: P.line, r: 0.08 });
    text(s, icon, { x, y: cy + 0.3, w: cw, h: 0.9, fontSize: i === 1 ? 30 : 40, bold: i === 1, fontFace: i === 1 ? HEAD : undefined,
      color: i === 1 ? P.gold : undefined, align: 'center', valign: 'middle' });
    text(s, head, { x: x + 0.25, y: cy + 1.3, w: cw - 0.5, h: 0.6, fontFace: HEAD, fontSize: 24, bold: true, color: P.gold, align: 'center' });
    text(s, body, { x: x + 0.3, y: cy + 2.0, w: cw - 0.6, h: 1.4, fontSize: 21, align: 'center', valign: 'top' });
  });
  R.banner(K, s, [{ text: 'Your choices decide the ending, ', options: { bold: true, color: P.gold } },
    { text: 'not your score.' }], 5.6, 0.85, 24);
  addIcon(s, 'info');
  s.addNotes(`One minute. The page shows the same three parts above its tabs.
Part 1, Repairs (about 25 minutes): the page reads each student's assessment marks and lists their 3–4 weakest topics as damaged systems. Each has Task A (a worked example to follow) then Task B (the same idea on their own). No results on this computer (not signed in)? The page says "Damage scan failed" and they pick 2–4 topics they found hard.
Part 2, the containment protocol (about 20 minutes): a short PRIMM on one function with a loop inside, with three story calls. It is open from the start; you'll call "move on" (next slides).
Part 3: the rescue ship docks at the time set on the hub's Live view (🚀 Rescue ship docks at…, about 5 minutes before the bell). The last 10 minutes count down on every screen; at the time, the ending plays whatever each student has done.
The score never changes the story: only their choices since Lesson 1, and today's three calls.`);
}

// ════════════════════════════════════════════════════════════════════════════
//  Story so far, then Part 1 (drawn by hand: chapterTask's P-R-I-M-M strip doesn't fit the repairs)
// ════════════════════════════════════════════════════════════════════════════
const A = 'Last Stand';
R.storySoFarSlide(K, {
  section: A, title: 'Last Stand', logLabel: 'WARDEN',
  log: ['The creature in Hale’s body took the docking clamps.', 'If it reaches the rescue ship, it reaches Earth.', 'The station is falling towards the storm.'],
  notes: `Read it aloud in 20 seconds. True for everyone, whether or not they pressed Transmit last lesson: the page's intro retells the breach and shows each student which crew they still have.`,
});

{
  const s = newSlide('SZ_COVER', A);
  K.coverTitle(s, [K.kickerRun('CHAPTER 7  ·  PART 1'), K.bigRun('Repairs', 48)], { x: M, y: 0.6, w: 6, h: 1.45 });
  K.terminal(s, ['Damage scan complete.', '', 'Your weakest systems', 'are offline.', '', 'Repair them.'],
    { x: M, y: 2.35, w: 5.7, size: 20, story: true, label: 'WARDEN', h: 3.05 });
  const x = 6.75, w = 5.98;
  box(s, { x, y: 1.55, w, h: 4.85, fill: P.panel, line: P.line, r: 0.08 });
  text(s, 'YOUR TASK', { x: x + 0.35, y: 1.8, w: 3, h: 0.3, fontSize: 13, bold: true, color: P.dim, charSpacing: 2 });
  text(s, [{ text: 'Open ' }, { text: ACTIVITY, options: { bold: true, color: P.gold } }, { text: ' from Google Classroom' }],
    { x: x + 0.35, y: 2.15, w: w - 0.7, h: 1.2, fontSize: 24, valign: 'middle' });
  [['A', 'Walked through: follow the example'], ['B', 'The same idea, on your own']].forEach(([l, t], i) => {
    const y = 3.55 + i * 0.85;
    box(s, { x: x + 0.35, y, w: 0.75, h: 0.7, fill: P.charcoal, line: P.gold, r: 0.06 });
    text(s, l, { x: x + 0.35, y, w: 0.75, h: 0.7, fontFace: HEAD, fontSize: 26, bold: true, color: P.gold, align: 'center', valign: 'middle' });
    text(s, t, { x: x + 1.3, y, w: w - 1.65, h: 0.7, fontSize: 20, valign: 'middle' });
  });
  text(s, [{ text: 'Then the next system. ', options: { bold: true, color: P.gold } }, { text: 'Stop when I say.' }],
    { x: x + 0.35, y: 5.35, w: w - 0.7, h: 0.8, fontSize: 21, valign: 'middle' });
  K.chip(s, '⏱  ≈25 MIN', { x: x + w - 1.65, y: 1.78, w: 1.4, fill: P.charcoal, line: P.gold, color: P.gold, size: 14 });
  addIcon(s, 'practice');
  s.addNotes(`Students open "${ACTIVITY}" from Google Classroom (Y9 › Python › Lesson 7). The intro report plays first: the breach, then a card for each crew member saying who they still have and what it means.
The repair list is each student's own: their 3–4 lowest-scoring topics from the assessment (errors, casting, str(), elif, while, for/range, turtle, functions, functions with loops). Task A is a worked example to follow; Task B is the same idea on their own. Passing Task B brings that room online, with a one-line report.
Circulate. Point stuck students at Task A's example, not at the answer.
The screen effects (frost, then sparks and smoke) build with time in the lesson, never with mistakes.
At about 25 minutes, stop the class for the next slide, whatever they've finished: an unfinished repair changes nothing in the story.`);
}

// ════════════════════════════════════════════════════════════════════════════
//  Before Part 2 — a mid-activity stop. Part 2's protocol is a function with a loop inside, called once.
//  Lesson 5 met that shape once (Modify 4), so one board question on a new program, then the answer.
// ════════════════════════════════════════════════════════════════════════════
const B = 'Before Part 2';
const FLASH = ['def flash():', '    for i in range(2):', '        print("LIGHT ON")', '    print("LIGHTS OUT")', '', 'print("POWER UP")', 'flash()'];
function flashSlide(reveal) {
  const s = newSlide('SZ_DARK', B, reveal ? 'A loop inside a function — answer' : 'A loop inside a function');
  const cp = codePanel(s, FLASH, { x: M, y: 1.65, w: 6.6, size: 22, lh: 0.5 });
  const rx = 7.45, rw = 5.28;
  if (!reveal) {
    box(s, { x: rx, y: 1.65, w: rw, h: 1.3, fill: P.charcoal, line: P.gold, lw: 2, r: 0.08 });
    text(s, [{ text: 'On your board: ', options: { bold: true, color: P.gold } }, { text: 'what does it print?' }],
      { x: rx + 0.35, y: 1.65, w: rw - 0.7, h: 1.3, fontSize: 25, valign: 'middle' });
    K.timer(s, '1 MIN');
    addIcon(s, 'practice');
    return s;
  }
  const t = K.terminal(s, ['POWER UP', 'LIGHT ON', 'LIGHT ON', 'LIGHTS OUT'], { x: rx, y: 1.65, w: rw, size: 22, label: 'OUTPUT' });
  text(s, '← nothing runs yet', { x: M + 3.0, y: cp.ys[0] - cp.lh / 2, w: 3.5, h: cp.lh, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
  text(s, '← runs it all', { x: M + 2.2, y: cp.ys[6] - cp.lh / 2, w: 3.5, h: cp.lh, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
  const by = 1.65 + t.h + 0.3;
  box(s, { x: rx, y: by, w: rw, h: 1.5, fill: P.charcoal, line: P.gold, lw: 2, r: 0.08 });
  text(s, [{ text: 'The indent decides. ', options: { bold: true, color: P.gold } },
    { text: 'In the loop: twice. Under the def only: once.' }], { x: rx + 0.35, y: by, w: rw - 0.7, h: 1.5, fontSize: 22, valign: 'middle' });
  K.isys(s, { term: 'Function', fact: 'named chunk of code', check: 'What is a named chunk of code?',
    say: 'A function is a named chunk of code: def makes one, and nothing in it runs yet.' });
  K.isys(s, { term: 'Call', fact: 'runs the function', check: 'What runs a function?', reverse: 'What does a call do?',
    say: 'A call runs the function: flash() on the last line runs all of it.' });
  addIcon(s, 'feedback');
  return s;
}
flashSlide(false).addNotes(`The mid-activity stop: everyone looks up, whatever they're on. Part 2's program has exactly this shape, so this is what its Predict needs.
A function with a loop inside: LIGHT ON is indented twice (inside the loop), LIGHTS OUT once (inside the function, after the loop). POWER UP is at the left edge.
Boards up after a minute.`);
flashSlide(true).addNotes(`Trace it in running order. Line 1 only defines flash: nothing prints (the assessment's commonest slip was thinking a def runs at once). Line 6 is the first line that runs: POWER UP. Line 7 calls flash(): the loop prints LIGHT ON twice, then LIGHTS OUT once, after the loop.
Ask: "What would change if LIGHTS OUT were indented twice?" (it prints after each LIGHT ON: twice). Hold that thought: it's the bug in Investigate.`);

R.chapterSlide(K, {
  section: B, kicker: 'CHAPTER 7  ·  PART 2', title: 'Containment', activity: ACTIVITY, time: '≈20 MIN', logLabel: 'WARDEN',
  log: ['It hunts warmth.', '', 'Lure it into a trap,', 'seal the door,', '', 'then decide when the ship docks.'],
  note: [{ text: 'Click Predict on the page. ', options: { bold: true, color: P.gold } },
    { text: 'Three calls: in Investigate, Modify and Make. Your choices decide the ending.' }],
  notes: `Everyone clicks P Predict (or "Start the containment protocol →"), even with a repair unfinished.
Predict (3 questions on seal_door(): a for loop of 3 BOLT LOCKED inside a function, then DOOR SEALED once; CONTAINMENT PROTOCOL prints first) → Run (which line ran three times?) → Investigate (step 1: the CRISIS — bait it with the crew's heat or your own; then a second call: 6 bolts. Step 2: Break it — DOOR SEALED indented into the loop, a logic error with no message) → Modify (the TRAP: airlock or seal it in its nest; each only holds if earlier choices back it up, and the card shows what it needs. Then 5 bolts) → Make (the DOCKING CALL: dock now or hold the ship off, and a docking script: two functions, a for loop countdown, input(), if / else).
The better call in Make: read the report above it. If the trap is failing and the ship wasn't warned, hold it off. Don't tell them that.
Fast finishers: the Make extension (a real 5-4-3-2-1 countdown), then the debrief.
If a student reaches the ending early, it stays: the clock doesn't change it.`,
});

// ════════════════════════════════════════════════════════════════════════════
//  Feedback: Investigate's bug, a logic error (no message)
// ════════════════════════════════════════════════════════════════════════════
{
  const s = newSlide('SZ_DARK', 'Feedback', 'The bug with no error message');
  const code = ['def seal_door():', '    for i in range(3):', '        print("BOLT LOCKED")', '        print("DOOR SEALED")', '', 'seal_door()'];
  const cp = codePanel(s, code, { x: M, y: 1.65, w: 6.9, size: 22, lh: 0.5, hl: [4] });
  K.terminal(s, ['BOLT LOCKED', 'DOOR SEALED', 'BOLT LOCKED', 'DOOR SEALED', 'BOLT LOCKED', 'DOOR SEALED'],
    { x: 7.75, y: 1.65, w: 4.98, size: 18, lh: 0.36, label: 'IT RUNS: WRONG OUTPUT' });
  R.banner(K, s, [{ text: 'One indent too many: ', options: { bold: true, color: P.gold } },
    { text: 'DOOR SEALED went into the loop. Move it back under the def.' }], Math.max(5.05, 1.65 + cp.h + 0.3), 1.2, 24);
  K.isys(s, { term: 'Logic error', fact: 'runs, but wrong output', check: 'Which error runs, but gives the wrong output?', reverse: 'What happens with a logic error?',
    say: 'A logic error runs, but wrong output comes out: the door sealed three times, not once.' });
  addIcon(s, 'feedback');
  s.addNotes(`After the activity (or at the move-on point for Part 3). This was the Break it step in Investigate.
Ask: "Python gave no error. How do we know it's wrong?" Compare the output with what we meant: the door should seal ONCE, after all three bolts.
The highlighted line is indented twice, so it's inside the loop and runs every time round. The fix: take one indent off, so it lines up with the for (inside the function, after the loop).
Last lesson's two kinds of error: this is the logic one. No message doesn't mean it works.`);
}

// ════════════════════════════════════════════════════════════════════════════
//  Plenary, then the evacuation code: the LAST slide (MTP Decision 19)
// ════════════════════════════════════════════════════════════════════════════
R.plenarySlide(K, {
  section: 'Plenary', lesson: LESSON_Q,
  tasks: ['Name one system you repaired today, and what you got wrong before.',
    'Write a function blink() that prints ON 3 times, then OFF once. Call it.'],
  notes: `Exit task on whiteboards or a sticky note, after the ending has played.
1. Their own answer to the lesson question: the page's Debrief asks the same.
2. def blink(): / (4 spaces) for i in range(3): / (8 spaces) print("ON") / (4 spaces) print("OFF") / then blink() at the left edge, below the def. Check: OFF indented once, not twice.
The story: "Who made it?" Take a few roll calls: different crews, different endings, all from their choices since Lesson 1.`,
});

K.beat('L7');   // the lights go out: the evacuation
{
  const s = newSlide('SZ_COVER', 'Evacuation');
  K.coverTitle(s, [K.kickerRun('ALL CREW  ·  EVACUATION'), K.bigRun('Evacuation code', 44)], { x: M, y: 0.6, w: 10, h: 1.45 });
  box(s, { x: M, y: 2.3, w: 12.13, h: 2.4, fill: P.charcoal, line: P.gold, lw: 3, r: 0.1 });
  text(s, 'EVACUATE', { x: M, y: 2.3, w: 12.13, h: 2.4, fontFace: MONO, fontSize: 96, bold: true, color: P.gold, align: 'center', valign: 'middle', charSpacing: 12 });
  text(s, [{ text: 'Not counting down? ', options: { bold: true, color: P.gold } },
    { text: 'Open 📻 Evacuation code on the page and type it.' }],
    { x: M, y: 5.0, w: 12.13, h: 0.9, fontSize: 26, color: P.off, align: 'center', valign: 'middle' });
  addIcon(s, 'recall');
  s.addNotes(`Show this about 10 minutes before you want the ending (about 15 minutes before the bell), only if the countdown hasn't started on its own.
With the hub: set 🚀 Rescue ship docks at… in the Live view instead (about 5 minutes before the bell). Every signed-in page counts down its last 10 minutes and plays the ending at that time; you don't need this slide.
Without it (students not signed in through Classroom): typing EVACUATE in the page's 📻 Evacuation code box (under the stage tabs) starts the same 10-minute countdown on that computer.
At zero the ship docks whatever they've done: no trap set counts as a failing trap. Leave about 2 minutes to read the ending and roll call, then log out.`);
}

K.write(OUT);
