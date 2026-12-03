// Y9 Python — Lesson 7 (SRT: targeted practice + the containment protocol) deck, Station Zero, Chapter 7: Last Stand.
// Follows _presentations/ppt-guidelines.md §9 and this folder's README.md (rules + feedback log).
//
//   node build_L7.cjs   (needs `npm install -g pptxgenjs`)
//
// Output: L7_Last_Stand_2.pptx beside this file. Activity: Y9/Python/L7_Targeted_Practice/2_Last_Stand.html.
// An SRT lesson: the page gives each student three repairs (their weakest assessment sections) and an optional fourth, in four small steps
// each, then three story choices with a function call and a short program at the student's level (Trap it), and the ending plays at the docking time the
// teacher sets on the hub (MTP Decisions 19–20). The deck teaches only what Trap it needs (calling a function), and
// its LAST slide is the evacuation code, EVACUATE, for students who aren't signed in (Decision 19).
// L7_Last_Stand.pptx is the first version's deck (one class finished with it); its builder is in git before 2026-12-03.
// Station state L7 (everything at once): Lesson 6 ended on the breach.

const path = require('path');
const { createDeck } = require('./sz_kit.cjs');
const R = require('./sz_slides.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L7_Last_Stand_2.pptx');
const K = createDeck({ hub: { card: 'Last Stand — Targeted Practice', year: 'Year 9', topic: 'Python',
    live: 'As the lesson starts, press Live, then Leaderboard.',
    liveNote: '4 As the lesson starts, press Live, check the class and assignment at the top, then press Leaderboard and show it on the board (Esc closes it).',
    extra: { t: [{ text: 'Set this to ' }, { text: '5 minutes before the lesson ends', options: { bold: true, color: 'D8A73D' } }, { text: '.' }],
      img: 'dock.png', ratio: 372 / 52, alt: 'The Live view’s “Rescue ship docks at” time box and Set button',
      note: 'Still in Live, type the time in "Rescue ship docks at" and press Set: 5 minutes before the lesson ends (lesson ends 10:50, set 10:45). Every signed-in page counts down the last 10 minutes, then plays the ending at that time.' } },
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
    ['🛠', 'Part 1 · Repairs', 'Three topics to practise, one small step at a time.'],
    ['🎯', 'Part 2 · Trap it', 'Three choices, before the ship docks.'],
    ['🚀', 'Part 3 · The ship docks', 'At a time your teacher sets. Ready or not.'],
  ];
  const cw = 3.91, cg = 0.2, cy = 1.75, ch = 3.6;
  cards.forEach(([icon, head, body], i) => {
    const x = M + i * (cw + cg);
    box(s, { x, y: cy, w: cw, h: ch, fill: P.panel, line: P.line, r: 0.08 });
    text(s, icon, { x, y: cy + 0.3, w: cw, h: 0.9, fontSize: 40, align: 'center', valign: 'middle' });
    text(s, head, { x: x + 0.25, y: cy + 1.3, w: cw - 0.5, h: 0.6, fontFace: HEAD, fontSize: 24, bold: true, color: P.gold, align: 'center' });
    text(s, body, { x: x + 0.3, y: cy + 2.0, w: cw - 0.6, h: 1.4, fontSize: 21, align: 'center', valign: 'top' });
  });
  R.banner(K, s, [{ text: 'Your choices decide the ending, ', options: { bold: true, color: P.gold } },
    { text: 'not your score.' }], 5.6, 0.85, 24);
  addIcon(s, 'info');
  s.addNotes(`One minute. The page's tabs are the same three parts, with Extensions before the Debrief.
Part 1, Repairs (about 25 minutes): the page reads each student's assessment marks and gives them their three weakest topics, plus an optional fourth. Each has four steps: See it, Fix it, Fill the gaps, Build it. Each step opens the next, so nobody can skip ahead. No results on this computer (not signed in)? They pick the 3 topics they found hardest.
Part 2, Trap it (about 10 minutes): three story choices, then a short program. It opens after three repairs, or with the code on the Part 2 slide.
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

function partCard({ section, part, title, log, steps, note, time, notes }) {
  const s = newSlide('SZ_COVER', section);
  K.coverTitle(s, [K.kickerRun(`CHAPTER 7  ·  PART ${part}`), K.bigRun(title, 48)], { x: M, y: 0.6, w: 6, h: 1.45 });
  K.terminal(s, log,
    { x: M, y: 2.35, w: 5.7, size: 20, story: true, label: 'WARDEN', h: 3.05 });
  const x = 6.75, w = 5.98;
  box(s, { x, y: 1.55, w, h: 4.85, fill: P.panel, line: P.line, r: 0.08 });
  text(s, 'YOUR TASK', { x: x + 0.35, y: 1.8, w: 3, h: 0.3, fontSize: 13, bold: true, color: P.dim, charSpacing: 2 });
  text(s, [{ text: 'Open ' }, { text: ACTIVITY, options: { bold: true, color: P.gold } }, { text: ' from Google Classroom' }],
    { x: x + 0.35, y: 2.15, w: w - 0.7, h: 1.2, fontSize: 24, valign: 'middle' });
  steps.forEach((t, i) => {
    const y = 3.4 + i * 0.5;
    box(s, { x: x + 0.35, y, w: 0.6, h: 0.42, fill: P.charcoal, line: P.gold, r: 0.06 });
    text(s, String(i + 1), { x: x + 0.35, y, w: 0.6, h: 0.42, fontFace: HEAD, fontSize: 20, bold: true, color: P.gold, align: 'center', valign: 'middle' });
    text(s, t, { x: x + 1.15, y, w: w - 1.5, h: 0.42, fontSize: 20, valign: 'middle' });
  });
  text(s, note,
    { x: x + 0.35, y: 5.5, w: w - 0.7, h: 0.7, fontSize: 21, valign: 'middle' });
  K.chip(s, `⏱  ${time}`, { x: x + w - 1.65, y: 1.78, w: 1.4, fill: P.charcoal, line: P.gold, color: P.gold, size: 14 });
  addIcon(s, 'practice');
  s.addNotes(notes);
}
partCard({
  section: A, part: 1, title: 'Repairs', time: '≈25 MIN',
  log: ['Damage scan complete.', '', 'Your weakest systems', 'are offline.', '', 'Repair them.'],
  steps: ['See it', 'Fix it', 'Fill the gaps', 'Build it'],
  note: [{ text: 'Do three repairs. ', options: { bold: true, color: P.gold } }, { text: 'Stop when I say.' }],
  notes: `Students open "${ACTIVITY}" from Google Classroom (Y9 › Python › Lesson 7). The intro report plays first: the breach, then a card for each crew member saying who they still have and what it means.
Each student gets their own topics, the weakest from their assessment. Every step has one short instruction; a hint appears after two wrong checks, and after four a box lets you open the next step (the usual teacher password).
Circulate. Point stuck students at "The example you watched", beside the task.
Finished three? Trap it opens, and repair 4 is optional. The extensions come after Trap it.
The screen effects (frost, then sparks and smoke) build with time in the lesson, never with mistakes.
At about 25 minutes, stop the class for the next slide, whatever they've finished: an unfinished repair changes nothing in the story.`,
});

// ════════════════════════════════════════════════════════════════════════════
//  Before Part 2 — a mid-activity stop. Trap it needs one idea: a function runs when it's called.
// ════════════════════════════════════════════════════════════════════════════
const B = 'Before Part 2';
const FLASH = ['def flash():', '    print("LIGHT ON")', '', 'print("POWER UP")', 'flash()', 'flash()'];
function flashSlide(reveal) {
  const s = newSlide('SZ_DARK', B, reveal ? 'Calling a function — answer' : 'Calling a function');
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
  const t = K.terminal(s, ['POWER UP', 'LIGHT ON', 'LIGHT ON'], { x: rx, y: 1.65, w: rw, size: 22, label: 'OUTPUT' });
  text(s, '← nothing runs yet', { x: M + 3.0, y: cp.ys[0] - cp.lh / 2, w: 3.5, h: cp.lh, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
  text(s, '← runs it', { x: M + 2.2, y: cp.ys[4] - cp.lh / 2, w: 3.5, h: cp.lh, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
  const by = 1.65 + t.h + 0.3;
  box(s, { x: rx, y: by, w: rw, h: 1.5, fill: P.charcoal, line: P.gold, lw: 2, r: 0.08 });
  text(s, [{ text: 'Each call runs it once. ', options: { bold: true, color: P.gold } },
    { text: 'Two calls, so it prints twice.' }], { x: rx + 0.35, y: by, w: rw - 0.7, h: 1.5, fontSize: 22, valign: 'middle' });
  K.isys(s, { term: 'Function', fact: 'named chunk of code', check: 'What is a named chunk of code?',
    say: 'A function is a named chunk of code: def makes one, and nothing in it runs yet.' });
  K.isys(s, { term: 'Call', fact: 'runs the function', check: 'What runs a function?', reverse: 'What does a call do?',
    say: 'A call runs the function: each flash() at the bottom runs it.' });
  addIcon(s, 'feedback');
  return s;
}
flashSlide(false).addNotes(`The mid-activity stop: everyone looks up, whatever they're on. Trap it asks them to call a function that's already written, so this is all they need.
Boards up after a minute.`);
flashSlide(true).addNotes(`Trace it in running order. Line 1 only defines flash: nothing prints (the assessment's commonest slip was thinking a def runs at once). Line 4 is the first line that runs: POWER UP. Lines 5 and 6 call flash(), and each call prints LIGHT ON.
Ask: "What if I delete the last two lines?" (Only POWER UP prints: the function is never called.)`);

partCard({
  section: B, part: 2, title: 'Trap it', time: '≈10 MIN', steps: ['Choose the bait', 'Choose the trap', 'Radio the ship'],
  log: ['It hunts warmth.', '', 'Lure it into a trap,', 'then decide when the ship docks.'],
  note: [{ text: 'Locked? ', options: { bold: true, color: P.gold } },
    { text: 'Open 📻 Enter a code and type ' }, { text: 'CONTAIN', options: { bold: true, color: P.gold } }],
  notes: `Everyone moves on to Trap it. Students who finished three repairs already have it open; CONTAIN opens it for the rest (they can go back to their repairs afterwards).
Three choices: the bait (the crew's heat or your own), the trap (airlock or nest; the card shows what each one needs) and the ship (dock now or keep it back). The code is one function call, then a short program. The program has three levels, picked from each student's assessment; after three wrong checks they can ask for more help.
The better last choice: read the report above it. If the trap is failing and the ship doesn't know about the creature, keep it back. Don't tell them that.
Fast finishers: the Extensions tab opens after the radio program. It has a harder task on each topic they repaired, then a loop inside a function, one Tab at a time (two tasks).
The ending doesn't play yet. It plays for everyone at the same time, when the ship docks, so set the docking time on the hub (or use the evacuation slide).`,
});

// ════════════════════════════════════════════════════════════════════════════
//  Feedback: a bug with no message (a function that's never called)
// ════════════════════════════════════════════════════════════════════════════
{
  const s = newSlide('SZ_DARK', 'Feedback', 'The bug with no error message');
  const code = ['def alarm():', '    print("RED ALERT")', '', 'print("Ready")'];
  const cp = codePanel(s, code, { x: M, y: 1.65, w: 6.9, size: 22, lh: 0.5 });
  K.terminal(s, ['Ready'], { x: 7.75, y: 1.65, w: 4.98, size: 18, lh: 0.36, label: 'IT RUNS: NO ALARM' });
  R.banner(K, s, [{ text: 'The alarm is never called. ', options: { bold: true, color: P.gold } },
    { text: 'Add alarm() at the bottom.' }], Math.max(4.6, 1.65 + cp.h + 0.3), 1.0, 24);
  K.isys(s, { term: 'Logic error', fact: 'runs, but wrong output', check: 'Which error runs, but gives the wrong output?', reverse: 'What happens with a logic error?',
    say: 'A logic error runs, but wrong output comes out: the alarm never sounds.' });
  addIcon(s, 'feedback');
  s.addNotes(`After the activity.
Ask: "Python gave no error. How do we know it's wrong?" Compare the output with what we meant: the alarm should print RED ALERT.
Lines 1 and 2 only make the function. Nothing calls it, so it never runs. The fix: alarm() at the bottom, at the left edge.
No message doesn't mean it works.`);
}

// ════════════════════════════════════════════════════════════════════════════
//  Plenary, then the evacuation code: the LAST slide (MTP Decision 19)
// ════════════════════════════════════════════════════════════════════════════
R.plenarySlide(K, {
  section: 'Plenary', lesson: LESSON_Q,
  tasks: ['Name one system you repaired today, and what you got wrong before.',
    'Write a function blink() that prints ON. Call it twice.'],
  notes: `Exit task on whiteboards or a sticky note, after the ending has played.
1. Their own answer to the lesson question: the page's Debrief asks the same.
2. def blink(): / (1 Tab) print("ON") / then blink() twice at the left edge, below the def.
In the roll call, pointing at a person shows which of the student's decisions led to their state (green good, red bad).
The story: "Who made it?" Take a few roll calls: different crews, different endings, all from their choices since Lesson 1.`,
});

K.beat('L7');   // the lights go out: the evacuation
{
  const s = newSlide('SZ_COVER', 'Evacuation');
  K.coverTitle(s, [K.kickerRun('ALL CREW  ·  EVACUATION'), K.bigRun('Evacuation code', 44)], { x: M, y: 0.6, w: 10, h: 1.45 });
  box(s, { x: M, y: 2.3, w: 12.13, h: 2.4, fill: P.charcoal, line: P.gold, lw: 3, r: 0.1 });
  text(s, 'EVACUATE', { x: M, y: 2.3, w: 12.13, h: 2.4, fontFace: MONO, fontSize: 96, bold: true, color: P.gold, align: 'center', valign: 'middle', charSpacing: 12 });
  text(s, [{ text: 'Not counting down? ', options: { bold: true, color: P.gold } },
    { text: 'Open 📻 Enter a code on the page and type it.' }],
    { x: M, y: 5.0, w: 12.13, h: 0.9, fontSize: 26, color: P.off, align: 'center', valign: 'middle' });
  addIcon(s, 'recall');
  s.addNotes(`Show this about 10 minutes before you want the ending (about 15 minutes before the bell), only if the countdown hasn't started on its own.
With the hub: set 🚀 Rescue ship docks at… in the Live view instead (about 5 minutes before the bell). Every signed-in page counts down its last 10 minutes and plays the ending at that time; you don't need this slide.
Without it (students not signed in through Classroom): typing EVACUATE in the page's 📻 Enter a code box (under the stage tabs) starts the same 10-minute countdown on that computer.
FALLBACK (don't show this): typing TOUCHDOWN in the same box plays the ending at once, whatever the docking time says. Use it if you run out of time, or if the time was set wrong.
At zero the ship docks whatever they've done: no trap set counts as a failing trap. Leave about 2 minutes to read the ending and roll call, then log out.`);
}

K.write(OUT);
