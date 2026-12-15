// Y7 Computational Thinking, Lesson 2: Pattern recognition. Teaches what the activity page asks, in its order:
//   Y7/Computational_Thinking/L2_Pattern_Recognition/1_Pattern_Recognition.html
// Plan: Knowledge Base/project_y7_computational_thinking_mtp.md (Lesson 2). Run make_art.cjs first (art/*.png).
// The teaching examples are fresh (a school week, sports day and a swimming gala); the page's own examples
// (Mia, Ben, the rock concert) are left for the tasks.
//
//   node build_L2.cjs   → L2_Pattern_Recognition.pptx

const path = require('path');
const { createDeck } = require('./ct_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L2_Pattern_Recognition.pptx');
const TOPIC = 'How can we use computers to solve problems?';
const LESSON = 'How does pattern recognition help a programmer?';

const K = createDeck({ lesson: 2, title: 'Lesson 2: Pattern recognition', setup: [
  'Assign "Pattern recognition" from the hub (Year 7 › Computational Thinking › Lesson 2), so scores and evidence come back to Classroom.',
  'The unlock word for Part 2 is ENCORE. Show it on the Part 2 task slide; tell anyone who was absent.',
  'Mini whiteboards and pens on desks: four Show me questions and the plenary.',
  'Timings: recap 4 min, question and road 2, Part 1 teaching 6, Part 1 tasks 12, Part 2 teaching 12, Part 2 tasks 21, plenary 3.',
] });

// ── Recap & Recall: Lesson 1's key term, its meaning and its purpose only (Nick, 2026-12-15: not the details of
// an example such as the football diagram), plus one everyday question that is easy to guess and sets up today's
// idea (same steps, new details).
const RECALL = [
  { tag: 'Last lesson', q: 'What is decomposition?',
    options: ['Spotting what is the same', 'Breaking a problem down', 'Writing a program', 'Testing a program'], a: 1 },
  { tag: 'Everyday', q: 'You can make a cheese sandwich. Now you want a ham one. What do you do?',
    options: ['Learn sandwiches from nothing', 'Buy a new kitchen', 'Same steps, new filling', 'Give up'], a: 2 },
  { tag: 'Last lesson', q: 'Why do programmers break a problem down?',
    options: ['Small parts are easier to solve', 'The computer does all the work', 'It makes the problem harder', 'So there is no need to plan'], a: 0 },
  { tag: 'Last lesson', q: 'After breaking a problem down, what do programmers do with the parts?',
    options: ['Delete the smallest parts', 'Throw the problem away', 'Swap them for new ones', 'Build each, then join them'], a: 3 },
];
K.recall({ questions: RECALL,
  notes: 'Three questions from Lesson 1 (what decomposition is and why programmers use it) and one from everyday life. Everyone writes four letters.' });
K.recall({ questions: RECALL, answers: true,
  notes: 'Tick or fix. Then ask about question 2: why not learn sandwiches from nothing? (You already know the steps; only the filling changes.) Today we give that a name.' });

K.cover({ line: 'Pattern recognition', notes: 'Lesson 2 of 8.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'The topic question runs through all eight lessons. Today\'s question comes back in the plenary.' });

K.road({ stops: [['Decomposition', 'Breaking problems down'], ['Patterns', 'Spotting similarities'], ['Abstraction', 'Removing detail'],
  ['Algorithms', 'Step-by-step instructions'], ['Decisions', 'How computers decide'], ['Search and sort', 'Finding and ordering'],
  ['Testing', 'How do we know it works?'], ['Automation and AI', 'How could it affect us?']],
  notes: 'Last lesson we broke problems down. Today: spotting what problems have in common.' });

// ── Part 1: what pattern recognition is; alike, not the same ──
const sDef = K.teach({ title: 'What is pattern recognition?',
  def: [{ text: 'Pattern recognition', options: { bold: true } }, { text: ' … spotting similarities.' }],
  points: ['When two problems are alike, a programmer can reuse a solution.', 'Reusing saves time: it already works.'],
  example: { tag: 'Example', text: 'Two games both keep a score. The score code from one game can be reused in the other.' },
  notes: `Read the definition together. A similarity is something two things share.
Reuse a solution: use it again for a new problem, like the sandwich in the starter. Ask: why does that save time? (The work is done, and it has already been tested.)
The example: lots of games keep a score, so programmers write the score code once and reuse it.` });
K.isys(sDef, { term: 'Pattern recognition', fact: 'spotting similarities',
  check: 'What do we call spotting similarities?', reverse: 'What does pattern recognition mean?',
  say: 'Pattern recognition is spotting similarities between problems.' });

K.compare({ title: 'Alike, not the same', lead: 'An example: Monday and Saturday. Alike steps: only a detail changes. Watch.',
  heads: ['Monday', 'Saturday', 'One step for both'], gN: 5,
  rows: [
    { l: { t: '⏰ Wake up at 7', d: '7' }, r: { t: '⏰ Wake up at 9', d: '9' }, g: 'Get up', n: 1 },
    { l: { t: '🥣 Eat cereal', d: 'cereal' }, r: { t: '🥞 Eat pancakes', d: 'pancakes' }, g: 'Eat breakfast', n: 2 },
    { l: { t: '🏊 Swim at 4', d: '4' }, r: { t: '🏊 Swim at 10', d: '10' }, g: 'Go swimming', n: 3 },
    { l: '📝 Do homework', r: null, n: 4 },
  ],
  notes: `The example of pattern recognition, before the first check (Nick, 2026-12-15). One row a click. Ask before each click: which Saturday step is like this one?
1–3: the steps are alike. They are not word for word the same: the shaded words are the detail that changes (a time, a food). That is still a pattern.
4: Monday has homework; Saturday has nothing like it. No match, so it is not part of the pattern.
5: one step that fits both days: it leaves the detail out. Step 3 of Task 2 asks for this.` });

K.hinge({ title: 'Show me: what does it mean?', question: 'What is pattern recognition?',
  options: ['Breaking a problem down', 'Fixing a broken program', 'Drawing a pattern on screen', 'Spotting similarities'], answer: 'D',
  notes: 'Whiteboards: one letter. Answer D: pattern recognition is spotting similarities. A is decomposition, from last lesson. Then the reverse out loud: what do we call spotting similarities?' });

K.hinge({ title: 'Show me: which are alike?', question: 'Which two steps are alike?',
  options: ['Feed the cat / Wake up at 8', 'Eat toast / Play football', 'Go to bed at 9 / Go to bed at 10', 'Brush teeth / Do homework'], answer: 'C',
  notes: 'Whiteboards: one letter. Answer C: only the time changes. The others are two different jobs. Ask: what one step fits both? (Go to bed.)' });

K.task({ title: 'Your task: Part 1', mins: 12,
  steps: [['Task 1', 'Key ideas. Get 4 in a row.'], ['Task 2', 'Two days. Link the alike steps.']],
  extra: 'Finished? Do the ★ Third day: write Mia\'s Sunday.',
  notes: 'Task 2 opens only when Task 1 is passed. Task 2 has three steps: Mia\'s days, Ben\'s days, then one step that fits both of Ben\'s days. A wrong check costs a wait (5, 10, then 15 seconds), so reading beats guessing. Students who finish write Mia\'s Sunday (★, not scored) while they wait for Part 2.' });

// ── Part 2: reuse a plan; code patterns ──
K.compare({ title: 'Same pattern, new details', pink: true, lead: 'A swimming gala is like sports day. Reuse the plan, change the details.',
  heads: ['Sports day', 'Swimming gala'],
  rows: [
    { l: { t: '🏃 Pick the runners', d: 'runners' }, r: { t: '🏊 Pick the swimmers', d: 'swimmers' }, n: 1 },
    { l: { t: '🎽 Hand out running bibs', d: 'running bibs' }, r: { t: '🧢 Hand out swim caps', d: 'swim caps' }, n: 2 },
    { l: { t: '🌱 Check the track is safe', d: 'track' }, r: { t: '🌊 Check the pool is safe', d: 'pool' }, n: 3 },
    { l: null, r: '🛟 Hire a lifeguard', n: 4 },
  ],
  notes: `One row a click. Ask before each click: which sports day job is this like?
1–3: the same job with new details. The organiser reuses the plan and changes the details.
4: a lifeguard is new: sports day has nothing like it.
On the page, a rock concert gets the same treatment, with last lesson's football match.` });

K.hinge({ title: 'Show me: same pattern?', question: 'Football: "Hand out the kits". Which school play job follows the same pattern?',
  options: ['Learn the lines', 'Hand out the costumes', 'Build the stage', 'Sell the snacks'], answer: 'B',
  notes: 'Whiteboards: one letter. Answer B: kits and costumes are both what you wear; only the detail changes.' });

K.code({ title: 'Code has patterns too', lead: 'print( ) shows something on the screen. Spot what changes.',
  rows: [['print("Hello Ella")', 'Hello Ella'], ['print("Hello Kai")', 'Hello Kai']],
  ask: { code: 'print("Hello Priya")', out: 'Hello Priya', n: 1 }, mark: ['Ella', 'Kai', 'Priya'],
  side: { tag: 'Remember', points: ['Words in quotes are printed as they are.', 'The quotes are not printed.'] },
  notes: `We read code first and spot its pattern; later we reuse it. print( ) shows what is inside the brackets on the screen.
Point at the shaded part: the name is the only thing that changes. Ask: what will the last line print? Whiteboards, then click.
Common wrong answer: "Hello Priya" with the quotes. The quotes tell Python where the words start and end; they are not printed.` });

K.code({ title: 'Quotes or no quotes?', pink: true, lead: 'Look closely: what is different?',
  rows: [['print(2 + 5)', '7'], ['print("2 + 5")', '2 + 5']],
  ask: { code: 'print(8 + 1)', out: '9', n: 1 },
  side: { tag: 'Remember', points: ['No quotes: Python works it out.', 'Quotes: printed exactly as written.'] },
  notes: `The two lines differ only by the quotes. Without them, Python does the sum. With them, it prints the words as they are.
Ask: what will print(8 + 1) print? Click: 9. Then ask: and print("8 + 1")? (8 + 1)` });

K.code({ title: 'Commas and repeats', lead: 'Two more patterns you will meet on the page.',
  rows: [['print("Lap", 1)', 'Lap 1'], ['print("Lap", 2)', 'Lap 2'], ['print("ha" * 2)', 'haha']],
  ask: { code: 'print("ha" * 3)', out: 'hahaha', n: 1 },
  side: { tag: 'Remember', points: ['A comma prints a space between.', '* 3 prints it 3 times, no spaces.'] },
  notes: `A comma joins two things with one space: Lap 1. The number has no quotes because it is a number.
* repeats the words in quotes. Ask: what does print("ha" * 3) print? Click: hahaha, with no spaces.` });

K.hinge({ title: 'Show me: which line?', question: 'Which line prints  Round 3 ?', mono: true,
  options: ['print("Round", 3)', 'print(Round, 3)', 'print("Round 3", 3)', 'print("Round" * 3)'], answer: 'A',
  notes: 'Whiteboards: one letter. Answer A. B: no quotes round Round, so Python does not know it is words. C prints Round 3 3. D prints RoundRoundRound.' });

K.code({ title: 'Fill the code', pink: true, lead: 'Now work backwards: what code prints this?',
  rows: [['print("Hi Sam")', 'Hi Sam'], ['print("Hi Ava")', 'Hi Ava']],
  ask: { code: 'print("Hi Leo")', out: 'Hi Leo', n: 1, gap: true },
  side: { tag: 'Remember', points: ['Capitals matter: print, not Print.', 'Keep the quotes and brackets.'] },
  notes: `Task 5 on the page: programs with gaps in the code. Ask: what goes in the gap? Whiteboards, then click.
Python is fussy: Print with a capital, or a missing quote, does not work. The page marks those wrong too, but spaces don't matter.` });

K.code({ title: 'A program can ask a question', lead: 'input( ) asks, then saves the answer.',
  rows: [['name = input("Name? ")', 'Name? Bob'], ['print("Hello", name)', 'Hello Bob']],
  side: { tag: 'How it works', points: ['Line 1 saves the answer as name.', 'Line 2 prints the saved answer.', 'No quotes round name.'] },
  notes: `New: input( ). Act it out: you are the computer. Ask a student "Name?", write the answer on a board labelled name, then read it back: Hello …
Ask: what would it print for Priya? (Hello Priya.) And what if name had quotes round it? (Hello name: quotes print the word itself.)` });

K.code({ title: 'Reuse the program', pink: true, lead: 'Same pattern, new details: now it asks about a film.',
  rows: [['name = input("Name? ")', 'Name? Bob'], ['print("Hello", name)', 'Hello Bob'], ['film = input("Film? ")', 'Film? Shrek']],
  ask: { code: 'print("I like", film)', out: 'I like Shrek', n: 1, gap: true },
  side: { tag: 'Remember', points: ['Keep the pattern.', 'Change the details.'] },
  notes: `The first two lines are the program that already works. The last two reuse it. Ask: what code prints I like Shrek? Whiteboards, then click.
Common wrong answer: print("I like", name). The answer is saved as film this time. This is Task 6: reuse a program that works, so you don't start from nothing.` });

K.task({ title: 'Your task: Part 2', mins: 21, unlock: 'encore',
  steps: [['Task 3', 'Rock concert. Reuse the football match.'], ['Task 4', 'Code patterns. Predict the next line.'], ['Task 5', 'Fill the code.'], ['Task 6', 'Reuse a program. Build your own bot.'], ['Task 7', 'Plenary. Get 5 in a row.']],
  extra: 'Finished? Play Think Town.',
  notes: 'Type the unlock word on the Rock concert tab: encore. Task 3: match the football parts to the concert\'s, sort the concert jobs (like a football job, or new), then match each job to the football job it is like. Task 4: a wrong answer shows why, waits, then gives a new version of the same step. Task 5: four programs with gaps; capitals and quotes matter. Task 6: turn a working program into a new one with blocks of code, run it, then type their own. Think Town now has a Pattern recognition district.' });

// ── Plenary ──
K.plenary({ lesson: LESSON, asks: ['What is pattern recognition?', 'How does it help a programmer?'],
  notes: 'Answers: pattern recognition is spotting similarities; when two problems are alike, a programmer can reuse a solution, which saves time. Next lesson: abstraction, removing detail that is not needed.' });

K.write(OUT);
