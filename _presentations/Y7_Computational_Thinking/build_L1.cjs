// Y7 Computational Thinking, Lesson 1: Decomposition. Teaches what the activity page asks, in its order:
//   Y7/Computational_Thinking/L1_Decomposition/1_Decomposition.html
// Plan: Knowledge Base/project_y7_computational_thinking_mtp.md (Lesson 1). Run make_art.cjs first (art/*.png).
//
//   node build_L1.cjs   → L1_Decomposition.pptx

const path = require('path');
const { createDeck } = require('./ct_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L1_Decomposition.pptx');
const TOPIC = 'How can we use computers to solve problems?';
const LESSON = 'Why do programmers use decomposition?';

const K = createDeck({ lesson: 1, title: 'Lesson 1: Decomposition', setup: [
  'Assign "Decomposition" from the hub (Year 7 › Computational Thinking › Lesson 1), so scores and evidence come back to Classroom.',
  'The unlock word for Part 2 is KICK OFF (typed with or without the space). Show it on the Part 2 task slide; tell anyone who was absent.',
  'Mini whiteboards and pens on desks: three Show me questions and the plenary.',
  'Timings: recap 4 min, question and road 2, Part 1 teaching 6, Part 1 tasks 15, Part 2 teaching 7, Part 2 tasks 25 (with the City builder, Task 5), plenary 4.',
] });

// ── Recap & Recall: the first lesson of the unit, and Year 7 arrive knowing no computing (plan, "Prior learning"),
// so these come from everyday life. Every answer is used today: splitting work into jobs, programs, steps, one job each.
const RECALL = [
  { tag: 'School', q: 'A big homework project is due. What is the best way to start?',
    options: ['Do it all tonight', 'Split it into small jobs', 'Copy a friend', 'Wait until the day before'], a: 1 },
  { tag: 'Games', q: 'Which of these is made by a computer program?',
    options: ['A paper map', 'A football', 'A wooden chair', 'A phone game'], a: 3 },
  { tag: 'Cooking', q: 'A recipe is a list of …',
    options: ['steps', 'prices', 'pictures', 'shops'], a: 0 },
  { tag: 'Sport', q: 'Why do players in a football team have different positions?',
    options: ['To make the match last longer', 'So the kit fits', 'So each player has one job', 'To confuse the referee'], a: 2 },
];
K.recall({ questions: RECALL,
  notes: 'Nothing to recall from earlier in the unit yet, and Year 7 have done no computing, so these come from everyday life. Every answer comes back today: splitting a big job into small ones is decomposition. Everyone writes four letters.' });
K.recall({ questions: RECALL, answers: true,
  notes: 'Tick or fix. Then ask: what did questions 1 and 4 have in common? (A big thing is shared out into smaller jobs.) Today we give that a name, and see why programmers do it.' });

K.cover({ line: 'Decomposition', notes: 'Lesson 1 of 8: the first Computer Science unit in Year 7.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'The topic question runs through all eight lessons. Today\'s question comes back in the plenary: students should be able to answer it by the end.' });

K.road({ stops: [['Decomposition', 'Breaking problems down'], ['Patterns', 'Spotting similarities'], ['Abstraction', 'Removing detail'],
  ['Algorithms', 'Step-by-step instructions'], ['Decisions', 'How computers decide'], ['Search and sort', 'Finding and ordering'],
  ['Testing', 'How do we know it works?'], ['Automation and AI', 'How could it affect us?']],
  notes: 'Eight lessons. Today is the first stop. Each lesson adds one way of thinking that programmers use to solve problems.' });

// ── Part 1: what decomposition is, and the diagram ──
const sDef = K.teach({ title: 'What is decomposition?',
  def: [{ text: 'Decomposition', options: { bold: true } }, { text: ' … breaking a problem down.' }],
  points: ['Small parts are easier to solve.', 'Programmers build the parts separately, then join them together.'],
  example: { tag: 'Example', text: 'A games company never makes a whole game at once. One team makes the characters, one the maps, one the music.' },
  notes: `Read the definition together, then the two points. Ask: why would one team making the whole game be slow? (Too much at once; nobody can work at the same time.)
The example: each team builds its part separately; at the end the parts are joined into one game.` });
K.isys(sDef, { term: 'Decomposition', fact: 'breaking a problem down',
  check: 'What do we call breaking a problem down?', reverse: 'What does decomposition mean?',
  say: 'Decomposition is breaking a problem down into smaller parts.' });

const SLEEPOVER = { top: { icon: '🌙', t: 'Plan a sleepover' }, parts: [
  { icon: '🍕', name: 'Food', jobs: [{ icon: '🍿', t: 'Buy popcorn' }, { icon: '🍕', t: 'Make pizzas' }] },
  { icon: '🎬', name: 'Film', jobs: [{ icon: '🎟️', t: 'Choose a film' }, { icon: '📺', t: 'Set up the TV' }] },
  { icon: '🛏️', name: 'Beds', jobs: [{ icon: '💨', t: 'Pump up airbeds' }, { icon: '🧸', t: 'Find sleeping bags' }] },
] };
K.diagram({ title: 'A decomposition diagram', lead: 'Watch: we break a sleepover down.',
  tree: { ...SLEEPOVER, clicks: { top: 1, parts: 2, jobs: 3 } },
  steps: [['The whole problem goes at the top.', 1], ['Split it into a few parts.', 2], ['Put each job under the part it belongs to.', 3]],
  notes: `Three clicks, one per step; the steps stay along the bottom (they are "The method" on the page).
1. The whole problem at the top: Level 1.
2. Ask the class: what are the big areas of a sleepover? Take ideas, then show Food, Film, Beds: Level 2, the parts.
3. Ask: what jobs does Food need? Show them: Level 3, the jobs for each part. Each job sits under the part it belongs to.
Point at the level key: the page shows the same key beside every diagram.` });

K.hinge({ title: 'Show me: what does it mean?', question: 'What is decomposition?',
  options: ['Fixing errors in a program', 'Breaking a problem down', 'Writing the steps in order', 'Removing extra detail'], answer: 'B',
  notes: 'Whiteboards: one letter. Answer B: decomposition is breaking a problem down. Then ask the reverse out loud: what do we call breaking a problem down? The others are real things programmers do, and we meet them later in the unit (steps in order in Lesson 4, removing detail in Lesson 3).' });

K.task({ title: 'Your task: Part 1', mins: 15,
  steps: [['Task 1', 'Key ideas. Get 4 in a row.'], ['Task 2', 'Parts and jobs. 3 diagrams; the help fades.']],
  extra: 'Finished? Do the ★ School trip: your own diagram.',
  notes: 'Task 2 opens only when Task 1 is passed. A wrong check costs a wait (10, 20, then 30 seconds), so reading beats guessing. Students who finish do the ★ School trip while they wait for Part 2.' });

// ── Part 2: levels, and breaking a job down again ──
K.diagram({ title: 'Still too big? Break it down again', pink: true,
  lead: 'A job that is still too big gets smaller jobs on a new level under it.',
  tree: { ...SLEEPOVER, parts: SLEEPOVER.parts.map((p) => (p.name !== 'Food' ? p : { ...p, jobs: [p.jobs[0],
    { ...p.jobs[1], big: true, subs: [{ icon: '🫓', t: 'Make dough' }, { icon: '🍅', t: 'Add toppings' }] }] })),
  clicks: { big: 1, subs: 2 } },
  notes: `The same sleepover. Before clicking, ask: is any job still too big to do in one go? (Look for a job that is really lots of jobs.)
Click 1: Make pizzas is marked. Ask: what would you have to do to make pizzas?
Click 2: its smaller jobs go on a new level, Level 4, joined by a dashed line. Each one is now small enough to do in one go.
Read it level by level: Level 1 the whole problem, Level 2 the parts, Level 3 the jobs, Level 4 the smaller jobs.` });

K.hinge({ title: 'Show me: what next?', question: 'A job is still too big to program in one go. What do you do?',
  options: ['Give it smaller jobs on a new level under it', 'Move it up to the top of the diagram', 'Delete it and start the diagram again', 'Leave it and program it all at once'], answer: 'A',
  notes: 'Whiteboards: one letter. Answer A: a job that is still too big gets smaller jobs on a new level under it. B: the top is only for the whole problem. C: the rest of the diagram is fine, so keep it. D: that is the problem decomposition solves. Next we practise spotting which job is too big.' });

K.hinge({ title: 'Show me: too big?', question: 'Which job is still too big to program in one go?',
  tree: { top: { icon: '🎮', t: 'Make a platform game' }, jobSize: 18, parts: [
    { icon: '🦸', name: 'Hero', jobs: [{ icon: '🦘', t: 'Set the jump height', letter: 'A' }, { icon: '🎨', t: "Pick the hero's colour", letter: 'B' }] },
    { icon: '🗺️', name: 'Worlds', jobs: [{ icon: '🪙', t: 'Add the coins', letter: 'C' }, { icon: '🌍', t: 'Build all the worlds', letter: 'D' }] },
    { icon: '🔊', name: 'Sounds', jobs: [{ icon: '🔈', t: 'Make the jump sound' }, { icon: '🎵', t: 'Add the music' }] }] },
  answer: 'D',
  notes: 'Whiteboards: one letter. Answer D: building all the worlds is really lots of jobs (each world, its platforms, its enemies). Ask: what smaller jobs would go on the new level under it?' });

K.task({ title: 'Your task: Part 2', mins: 25, unlock: 'kick off',
  steps: [['Task 3', 'Levels. Read, fix, then add a level.'], ['Task 4', 'No help. The quiz app.'], ['Task 5', 'City builder. Design your own game.'], ['Task 6', 'Plenary. Get 5 in a row.']],
  extra: 'Finished? Play Think Town.',
  notes: 'Type the unlock word on the Levels tab: kick off. Task 3 is the racing game: click the levels, find two jobs under the wrong part and the job still too big, then break it down. Task 5, the City builder, has a made-up game screen and "Stuck?" hints. The page checks each part is something in a city game and each job says what to do ("Draw the roads"), so it cannot tell a good idea from a silly one: each diagram is in the work evidence.' });

// ── Plenary ──
K.plenary({ lesson: LESSON, asks: ['What is decomposition?', 'Why is a big problem easier to solve in parts?'],
  notes: 'Answers: decomposition is breaking a problem down; small parts are easier to solve, and programmers can build the parts separately and join them together. Next lesson: pattern recognition, spotting what problems have in common.' });

K.write(OUT);
