// Pattern recognition (Y7 Computational Thinking L2): pure checking logic, no DOM.
//
// One task per tab; each tab opens when the one before it is passed (as in Lesson 1).
// Tasks (all scored):
//   0  Key ideas       4 in a row from a pool; one wrong answer explains, then starts a new set
//   1  Two days        ladder: link the steps that are alike (never word for word: a detail changes) in Mia's
//                      days, then Ben's, then give each of Ben's pairs one general step that fits both days
//   2  Rock concert    (Part 2, unlock word) ladder on Lesson 1's football match: match each football part to
//                      the concert's, sort the concert's jobs (like a football job / new), then match each
//                      job to the football job it is like (two from each part)
//   3  Code patterns   ladder of 5: two lines of code and what they print, then work out a third.
//                      A wrong answer explains, waits, and brings a new version of the same step
//   4  Fill the code   4 programs with gaps in the code; fill them from the pattern and what it prints.
//                      Each program solved counts; a wrong check marks each gap and waits
//   5  Reuse a program ladder of 4: a working program that asks a question and replies; rebuild it from blocks
//                      to do something new (film, age, two questions), then type your own. Each one then runs
//   6  Plenary         5 in a row from both parts
// Extension (not scored): ★ Third day (after Task 2).
// 🎮 Think Town (not scored, after the plenary): Lesson 1's board with this lesson's district added.

export const TASK_COUNT = 7;
export const PUZZLE_TASK = 4;
export const UNLOCK_WORDS = ['encore', 'outwood'];   // the first is the slide's word (the hub's Live view shows it)
export const COOLDOWNS = [5, 10, 15];   // never more than 15 s

// ── Random numbers (seeded per student, so a reload shows the same order) ──
export function seededRandom(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(str) {
  let h = 2166136261;
  for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function shuffle(arr, seed, salt = '') {
  const r = seededRandom((seed ^ hash(salt)) >>> 0);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Scoring: 80 for finishing tasks, 20 for getting them right first time ──
// progress[i] (0–1) is how far through task i the student is: every chain answer and ladder step counts.
export function calcScore(done, first, progress = []) {
  let n = 0;
  done.forEach((d, i) => { n += d ? 1 : Math.min(Math.max(progress[i] || 0, 0), 1); });
  const mastered = done.filter((d, i) => d && first[i]).length;
  return Math.round(n / TASK_COUNT * 80 + mastered / TASK_COUNT * 20);
}
export const taskSteps = task => CHAINS[task]?.len ?? LADDERS[task]?.length ?? (task === PUZZLE_TASK ? PUZZLES.length : 1);
export const cooldownSeconds = strikes => COOLDOWNS[Math.min(Math.max(strikes, 1), COOLDOWNS.length) - 1];
export const isUnlockWord = w => UNLOCK_WORDS.includes(String(w).toLowerCase().replace(/[^a-z]/g, ''));

// ═══════════════ CHAINS: key ideas (Task 1) and plenary (Task 7) ═══════════════
// Correct answers are not usually the longest option (house rule; checked in the tests).
const Q = {
  def: { q: 'What is pattern recognition?', a: 'Spotting similarities',
    w: ['Breaking a problem down', 'Fixing a broken program', 'Drawing a pattern on screen'],
    why: 'Pattern recognition is spotting similarities: things that are the same in different problems.' },
  why: { q: 'Two problems are alike. How does that help a programmer?', a: 'They can reuse a solution',
    w: ['They can skip testing it', 'The computer solves them both', 'They need to write more code'],
    why: 'When two problems are alike, a programmer can reuse the solution to one for the other.' },
  reuse: { q: 'What does "reuse a solution" mean?', a: 'Use it again for a new problem',
    w: ['Throw it away and start again', 'Run the same program twice in a row', 'Make it longer every time'],
    why: 'Reusing a solution means using it again, for a new problem that is like the old one.' },
  time: { q: 'Why is reusing a solution useful?', a: 'It saves time',
    w: ['It uses more memory', 'It makes more mistakes', 'It needs a new computer'],
    why: 'The work is already done, so reusing it saves time. It has already been tested too.' },
  ex: { q: 'Which one is pattern recognition?', a: 'Seeing two games both keep score',
    w: ['Splitting one game into its levels', 'Playing the same game every day', 'Giving a game a score out of ten'],
    why: 'Seeing that two games both keep a score is spotting a similarity. Splitting a game into levels is decomposition.' },
  alike: { q: 'Monday: wake up at 7, eat cereal. Saturday: wake up at 9, eat toast. What do they share?', a: 'Wake up, then eat',
    w: ['Nothing: the details differ', 'Eating cereal at 7', 'Waking up at 9'],
    why: 'The details change, but the steps are alike: wake up, then eat. That is a pattern.' },
  diff: { q: 'Pattern recognition looks for…', a: 'What problems have in common',
    w: ['What makes each problem hard', 'The biggest part of a problem', 'Who set the problem'],
    why: 'It looks for what problems have in common, so the same solution can be used for both.' },
  detail: { q: '"Pick the players" and "Pick the bands" follow the same pattern. What changes?', a: 'Only the details',
    w: ['The whole job', 'Nothing at all', 'The order of the jobs'],
    why: 'The pattern "Pick the …" stays the same. Only the detail (players or bands) changes.' },
  concert: { q: 'A rock concert and a football match both need tickets selling. So the organiser can…', a: 'Reuse the ticket plan',
    w: ['Cancel the football match', 'Make two new ticket plans', 'Sell no tickets at all'],
    why: 'Selling tickets is the same job for both, so the plan for one can be reused for the other.' },
  spot: { q: 'How does spotting a pattern in code help you?', a: 'You can predict new code',
    w: ['You can type the code faster', 'The code never has mistakes', 'You never need to run code'],
    why: 'If you know the pattern, you can work out what a new line of code will do before you run it.' },
  code1: { q: 'print("Hi Ali") prints Hi Ali. What does print("Hi Sam") print?', a: 'Hi Sam',
    w: ['"Hi Sam"', 'Hi Ali', 'print Hi Sam'],
    why: 'The words inside the quotes are printed exactly, without the quotes. Only the name changed.' },
  code2: { q: 'print(5 + 1) prints 6. What does print(20 + 1) print?', a: '21',
    w: ['20 + 1', '201', '6'],
    why: 'There are no quotes, so Python works out the sum and prints the answer: 21.' },
  code3: { q: 'print("5 + 1") prints 5 + 1. What does print("20 + 1") print?', a: '20 + 1',
    w: ['21', '"20 + 1"', '201'],
    why: 'Quotes mean "print this exactly as it is written", so Python does not work out the sum.' },
  input: { q: 'pet = input("What is your pet? ") What does this line do?', a: 'Asks, then saves the answer as pet',
    w: ['Prints the word pet on the screen', 'Looks for a picture of your own pet', 'Makes the computer guess your pet'],
    why: 'input( ) asks a question and waits. The answer is saved as pet, so the program can use it later.' },
};
export const CHAINS = {
  0: { len: 4, pool: ['def', 'why', 'reuse', 'time', 'ex', 'alike', 'diff'] },
  6: { len: 5, pool: ['def', 'why', 'time', 'detail', 'concert', 'spot', 'code1', 'code2', 'code3', 'input'] },
};
export const chainQuestion = id => ({ id, ...Q[id] });
export const drawChain = (task, seed, round) => shuffle(CHAINS[task].pool, seed, `chain${task}:${round}`).slice(0, CHAINS[task].len);
export const chainOptions = (q, seed, round) => shuffle([q.a, ...q.w], seed, 'opts' + q.id + round);
export const allChainQuestions = () => Object.keys(Q).map(chainQuestion);

// ═══════════════ TASK 2: TWO DAYS ═══════════════
// A day: { title, icon, steps: [{ id, t, icon, pair? }] }. Steps with the same `pair` are alike.
export const DAYS = {
  monday: { who: 'Mia', title: 'Mia\'s Monday', icon: '📅', steps: [
    { id: 'm1', icon: '⏰', t: 'Wake up at 7', pair: 'wake' },
    { id: 'm2', icon: '🥣', t: 'Eat cereal', pair: 'food' },
    { id: 'm3', icon: '🎹', t: 'Practise the piano' },
    { id: 'm4', icon: '🚶', t: 'Walk to school with Sam', pair: 'walk' },
    { id: 'm5', icon: '🛏️', t: 'Go to bed at 9', pair: 'bed' }] },
  tuesday: { who: 'Mia', title: 'Mia\'s Tuesday', icon: '📅', steps: [
    { id: 't1', icon: '⏰', t: 'Wake up at 8', pair: 'wake' },
    { id: 't2', icon: '🍞', t: 'Eat toast', pair: 'food' },
    { id: 't3', icon: '🐇', t: 'Feed the rabbit' },
    { id: 't4', icon: '🚶', t: 'Walk to school with Gran', pair: 'walk' },
    { id: 't5', icon: '🛏️', t: 'Go to bed at 10', pair: 'bed' }] },
  wednesday: { who: 'Ben', title: 'Ben\'s Wednesday', icon: '🏫', steps: [
    { id: 'w1', icon: '⏰', t: 'Wake up at 7', pair: 'wake' },
    { id: 'w2', icon: '🥣', t: 'Have porridge', pair: 'food' },
    { id: 'w3', icon: '🚌', t: 'Get the bus to school', pair: 'bus' },
    { id: 'w4', icon: '🍽️', t: 'Eat lunch in the canteen', pair: 'lunch' },
    { id: 'w5', icon: '📝', t: 'Do homework' },
    { id: 'w6', icon: '🛏️', t: 'Go to bed at 9', pair: 'bed' }] },
  saturday: { who: 'Ben', title: 'Ben\'s Saturday', icon: '🎉', steps: [
    { id: 's1', icon: '⏰', t: 'Wake up at 10', pair: 'wake' },
    { id: 's2', icon: '🥞', t: 'Have pancakes', pair: 'food' },
    { id: 's3', icon: '🚌', t: 'Get the bus to the shops', pair: 'bus' },
    { id: 's4', icon: '⚽', t: 'Play football' },
    { id: 's5', icon: '🍽️', t: 'Eat lunch at Gran\'s', pair: 'lunch' },
    { id: 's6', icon: '🛏️', t: 'Go to bed at 11', pair: 'bed' }] },
};
// The general step that fits both of Ben's days (step 3), and two that fit neither pair.
export const GENERAL = [
  { id: 'g:wake', t: 'Get up', icon: '⏰', pair: 'wake' },
  { id: 'g:food', t: 'Have breakfast', icon: '🥣', pair: 'food' },
  { id: 'g:bus', t: 'Take the bus', icon: '🚌', pair: 'bus' },
  { id: 'g:lunch', t: 'Have lunch', icon: '🍽️', pair: 'lunch' },
  { id: 'g:bed', t: 'Go to sleep', icon: '🛏️', pair: 'bed' },
  { id: 'g:home', t: 'Do homework', icon: '📝' },
  { id: 'g:sport', t: 'Play a sport', icon: '⚽' },
];
export const pairsOf = (a, b) => DAYS[a].steps.filter(s => s.pair).map(s => s.pair).filter(p => DAYS[b].steps.some(x => x.pair === p));

// links: [[leftId, rightId]]. A link is right when both steps have the same pair.
export function checkPairs(a, b, links) {
  const L = id => DAYS[a].steps.find(s => s.id === id), R = id => DAYS[b].steps.find(s => s.id === id);
  const right = [], wrong = [];
  for (const [l, r] of links) {
    const x = L(l), y = R(r);
    (x?.pair && x.pair === y?.pair ? right : wrong).push([l, r]);
  }
  const need = pairsOf(a, b).length;
  return { right, wrong, need, missing: need - right.length, allRight: !wrong.length && right.length === need };
}

// ═══════════════ TASK 3: ROCK CONCERT ═══════════════
// Lesson 1's football match (its diagram) and the rock concert's jobs, sorted three ways.
export const FOOTBALL = { top: 'Organise the school football match', icon: '⚽', parts: [
  { id: 'teams', icon: '👕', name: 'Teams', jobs: [
    { id: 'players', icon: '🧍', t: 'Pick the players' },
    { id: 'captain', icon: '⭐', t: 'Choose a captain' },
    { id: 'kits', icon: '👕', t: 'Hand out the kits' }] },
  { id: 'pitch', icon: '🥅', name: 'Pitch', jobs: [
    { id: 'lines', icon: '📏', t: 'Mark out the lines' },
    { id: 'nets', icon: '🥅', t: 'Put up the nets' },
    { id: 'grass', icon: '🌱', t: 'Check the grass is safe' }] },
  { id: 'fans', icon: '📣', name: 'Fans', jobs: [
    { id: 'posters', icon: '🪧', t: 'Put posters up round school' },
    { id: 'tickets', icon: '🎟️', t: 'Sell tickets at lunch' },
    { id: 'seats', icon: '🪑', t: 'Set out chairs to watch from' }] },
] };
// The concert's parts: each is like one of the football match's parts.
export const CONCERT_PARTS = [
  { id: 'cp:bands', icon: '🎸', t: 'Bands', like: 'teams' },
  { id: 'cp:stage', icon: '🎤', t: 'Stage', like: 'pitch' },
  { id: 'cp:crowd', icon: '👥', t: 'Audience', like: 'fans' },
  { id: 'cp:prizes', icon: '🏅', t: 'Prizes' },   // spare: neither event has prizes
];
// kind: like (a football job with new details: like = the football job), new. Two from each football part.
export const CONCERT = [
  { id: 'c:bands', icon: '🎸', t: 'Pick the bands', kind: 'like', like: 'players' },
  { id: 'c:shirts', icon: '👚', t: 'Hand out band T-shirts', kind: 'like', like: 'kits' },
  { id: 'c:tape', icon: '📏', t: 'Mark out the stage', kind: 'like', like: 'lines' },
  { id: 'c:stage', icon: '🎤', t: 'Check the stage is safe', kind: 'like', like: 'grass' },
  { id: 'c:posters', icon: '🪧', t: 'Put up concert posters', kind: 'like', like: 'posters' },
  { id: 'c:tickets', icon: '🎟️', t: 'Sell concert tickets', kind: 'like', like: 'tickets' },
  { id: 'c:mics', icon: '🎙️', t: 'Test the microphones', kind: 'new' },
  { id: 'c:tune', icon: '🎵', t: 'Tune the guitars', kind: 'new' },
  { id: 'c:songs', icon: '📋', t: 'Plan the songs', kind: 'new' },
];
export const BINS = [
  { id: 'like', t: 'Like a football job', icon: '🔁', tip: 'Same job, new details' },
  { id: 'new', t: 'New for the concert', icon: '✨', tip: 'Nothing like it at the match' },
];
export const footballJobs = () => FOOTBALL.parts.flatMap(p => p.jobs.map(j => ({ ...j, part: p.id })));
// sort: place = { concertId: binId }
export function checkSort(place) {
  const right = [], wrong = [];
  for (const c of CONCERT) if (place[c.id]) (place[c.id] === c.kind ? right : wrong).push(c.id);
  return { right, wrong, allPlaced: CONCERT.every(c => place[c.id]), allRight: right.length === CONCERT.length };
}
export const likeJobs = () => CONCERT.filter(c => c.kind === 'like');
// What a wrong sort shows: most students put the alike jobs in New because their details differ.
export function sortHint(place) {
  const { wrong } = checkSort(place), kinds = new Set(wrong.map(id => CONCERT.find(c => c.id === id).kind));
  const out = [];
  if (kinds.has('like')) out.push('Some jobs you put in New are like a football job: the same job, with new details. Find each one in the football diagram.');
  if (kinds.has('new')) out.push('Some jobs have nothing like them at the football match. If you can\'t find one like it in the diagram, it is new.');
  return out.join(' ');
}

// ═══════════════ TASK 4: CODE PATTERNS ═══════════════
// Each step makes a fresh version from the student's seed and how many tries they've had, so a wrong
// answer brings the same kind of question with new names and numbers.
// A question: { lines: [[code, output]], ask: code (predict its output) | out (pick the line that prints it),
//   opts, a (the right option), why, miss (what each wrong option shows the student has missed),
//   mark (the part of each line that changes, for the highlighted step) }.
const NAMES = ['Sam', 'Priya', 'Leo', 'Ava', 'Kai', 'Zara', 'Omar', 'Ella', 'Ben', 'Maya', 'Finn', 'Isla'];
const GREET = ['Hello', 'Hi', 'Welcome'];
const WORDS = ['Level', 'Lap', 'Round', 'Day', 'Page'];
const LAUGH = ['ha', 'la', 'ho', 'na'];
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const picks = (r, arr, n) => { const a = arr.slice(), out = []; while (out.length < n) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const QUOTES_HIDDEN = 'The quotes are not printed. They only show Python where the words start and end.';
export const CODE_STEPS = [
  { title: 'Same words, new name', help: 'Yellow = the part that changes.', mark: true,
    make: r => {
      const g = pick(r, GREET), [n1, n2, n3] = picks(r, NAMES, 3);
      return { lines: [[`print("${g} ${n1}")`, `${g} ${n1}`], [`print("${g} ${n2}")`, `${g} ${n2}`]], ask: `print("${g} ${n3}")`, marks: [n1, n2, n3],
        a: `${g} ${n3}`, w: [`"${g} ${n3}"`, `${g} ${n2}`, `print ${g} ${n3}`],
        miss: { [`"${g} ${n3}"`]: QUOTES_HIDDEN, [`${g} ${n2}`]: 'That is what the line before prints. Only the name changes.',
          [`print ${g} ${n3}`]: 'print is the command. It is not shown on the screen.' },
        why: `The words inside the quotes are printed exactly, without the quotes. Only the name changed, so it prints ${g} ${n3}.` };
    } },
  { title: 'Numbers with no quotes', help: 'What did Python do with the numbers?',
    make: r => {
      const b = int(r, 1, 9), [a1, a2] = picks(r, [2, 3, 4, 5, 6, 7, 8, 9], 2), a3 = int(r, 10, 30);
      return { lines: [[`print(${a1} + ${b})`, `${a1 + b}`], [`print(${a2} + ${b})`, `${a2 + b}`]], ask: `print(${a3} + ${b})`,
        a: `${a3 + b}`, w: [`${a3} + ${b}`, `${a3}${b}`, `${a2 + b}`],
        miss: { [`${a3} + ${b}`]: 'There are no quotes, so Python does not print the sum as it is written.',
          [`${a3}${b}`]: 'The + adds the numbers. It does not stick them together.', [`${a2 + b}`]: 'That is the line before\'s answer. Work out the new sum.' },
        why: `There are no quotes, so Python works out the sum and prints the answer: ${a3} + ${b} = ${a3 + b}.` };
    } },
  { title: 'Numbers in quotes', help: 'Careful: look for quotes.',
    make: r => {
      const b = int(r, 1, 9), [a1, a2] = picks(r, [2, 3, 4, 5, 6, 7, 8, 9], 2), a3 = int(r, 10, 30);
      return { lines: [[`print("${a1} + ${b}")`, `${a1} + ${b}`], [`print("${a2} + ${b}")`, `${a2} + ${b}`]], ask: `print("${a3} + ${b}")`,
        a: `${a3} + ${b}`, w: [`${a3 + b}`, `"${a3} + ${b}"`, `${a3}${b}`],
        miss: { [`${a3 + b}`]: 'Look for the quotes! The sum is inside quotes, so Python does not work it out.',
          [`"${a3} + ${b}"`]: QUOTES_HIDDEN, [`${a3}${b}`]: 'Inside quotes, everything is printed as it is written: the spaces and the + too.' },
        why: 'Quotes mean "print this exactly as it is written", so Python does not work out the sum.' };
    } },
  { title: 'Which line?', help: 'Now pick the code.',
    make: r => {
      const w = pick(r, WORDS), n = int(r, 4, 9);
      return { lines: [[`print("${w}", 1)`, `${w} 1`], [`print("${w}", 2)`, `${w} 2`]], out: `${w} ${n}`,
        a: `print("${w}", ${n})`, w: [`print("${w} ${n}", ${n})`, `print(${w}, ${n})`, `print("${w}", 2)`],
        miss: { [`print("${w} ${n}", ${n})`]: `That prints ${w} ${n} ${n}: the number comes out twice.`,
          [`print(${w}, ${n})`]: `A word needs quotes. Without them, Python looks for an answer saved as ${w}.`,
          [`print("${w}", 2)`]: 'That is the line before. Change the number.' },
        why: `The pattern is print("${w}", number). Only the number changes, so ${w} ${n} needs print("${w}", ${n}).` };
    } },
  { title: 'Repeat it', help: '',
    make: r => {
      const s = pick(r, LAUGH), k = int(r, 4, 6);
      return { lines: [[`print("${s}" * 2)`, s.repeat(2)], [`print("${s}" * 3)`, s.repeat(3)]], ask: `print("${s}" * ${k})`,
        a: s.repeat(k), w: [`${s}${k}`, Array(k).fill(s).join(' '), s.repeat(k - 1)],
        miss: { [`${s}${k}`]: `* ${k} prints the words ${k} times. The number itself is not printed.`,
          [Array(k).fill(s).join(' ')]: `There is no space inside "${s}", so the copies join up with no spaces.`,
          [s.repeat(k - 1)]: `Count again: * ${k} makes ${k} copies.` },
        why: `* ${k} prints the words in quotes ${k} times, with no spaces: ${s.repeat(k)}.` };
    } },
];
// A step's question for this student and try. Options are shuffled the same way on a reload.
export function codeQuestion(step, seed, attempt) {
  const r = seededRandom((seed ^ hash(`code${step}:${attempt}`)) >>> 0);
  const q = CODE_STEPS[step].make(r);
  return { ...q, step, opts: shuffle([q.a, ...q.w], seed, `copts${step}:${attempt}`) };
}

// ═══════════════ TASK 6: REUSE A PROGRAM ═══════════════
// From the department's "Code Assembly" sheet: a working program (from) that asks and replies, and blocks to turn it
// into a new one. lines: strings and slots ({ g: the block that goes there }); spare: blocks that don't fit.
export const BUILDS = [
  { id: 'film', title: 'Film bot', icon: '🎬', ask: 'Build a program that asks for a favourite film, then says it likes it.',
    from: { title: 'Name bot', lines: ['name = input("What is your name? ")', 'print("Hello", name)'], answers: ['Bob'],
      notes: ['Asks, then saves the answer as name.', 'Prints Hello, then the saved answer.'] },
    lines: [[{ g: 'film = input("What is your favourite film? ")' }], [{ g: 'print("I like", film)' }]],
    spare: ['print("I like", name)', 'print("I like film")'], answers: ['Star Wars'],
    hints: { 'print("I like", name)': 'This program saves the answer as film, not name.',
      'print("I like film")': 'Inside quotes, film is just a word. The saved answer goes outside the quotes.' },
    why: 'Use the name the answer is saved as, with no quotes.' },
  { id: 'age', title: 'Age bot', icon: '🎂', ask: 'Build a program that asks for an age, then says it is not old.',
    from: { title: 'Film bot', lines: ['film = input("What is your favourite film? ")', 'print("I like", film)'], answers: ['Star Wars'],
      notes: ['Asks, then saves the answer as film.', 'Prints I like, then the saved answer.'] },
    lines: [[{ g: 'age' }, ' = input(', { g: '"How old are you? "' }, ')'], ['print(', { g: 'age' }, ', ', { g: '"is not old!"' }, ')']],
    spare: ['film', '"age"'], answers: ['12'],
    hints: { film: 'film was the old program. This one saves the answer as age.',
      '"age"': 'With quotes, Python prints the word age. The saved answer has no quotes.' },
    why: 'Look at what is printed first: the saved answer, then the words.' },
  { id: 'pet', title: 'Silly sentence bot', icon: '🍕', ask: 'Build a program that asks 2 questions, then uses both answers.',
    from: { title: 'Full name bot', lines: ['first = input("First name? ")', 'last = input("Last name? ")', 'print("Hello", first, last)'], answers: ['Zara', 'Khan'],
      notes: ['Saves the first answer as first.', 'Saves the second answer as last.', 'Prints Hello, then both answers.'] },
    lines: [[{ g: 'animal = input("What animal do you like? ")' }], [{ g: 'food = input("What food do you like? ")' }], [{ g: 'print("My", animal, "eats", food)' }]],
    spare: ['print("My", food, "eats", animal)', 'print("My animal eats food")'], answers: ['cat', 'pizza'],
    hints: { 'print("My animal eats food")': 'Inside quotes, animal and food are just words. The saved answers go outside the quotes.' },
    why: 'Follow the order on the screen: which question comes first?' },
];
const slotsOf = b => b.lines.flat().filter(x => typeof x === 'object');
export const buildCards = b => [...slotsOf(b).map(x => x.g), ...b.spare].map((t, i) => ({ id: 'b' + i, t }));
export const buildCode = b => b.lines.map(l => l.map(x => (typeof x === 'object' ? x.g : x)).join(''));
// place = { cardId: 'z' + slot number }. Compared by text: two blocks can say the same (age, age).
export function checkBuild(b, place) {
  const cards = buildCards(b), slots = slotsOf(b), right = [], wrong = [];
  for (const [id, z] of Object.entries(place)) (cards.find(c => c.id === id)?.t === slots[+z.slice(1)]?.g ? right : wrong).push(id);
  const allPlaced = slots.every((_, i) => Object.values(place).includes('z' + i));
  return { right, wrong, allPlaced, allRight: allPlaced && !wrong.length };
}
// Why a build is wrong: a spare block's own reason if one was used, else the build's why.
export function buildHint(b, place) {
  const cards = buildCards(b), { wrong } = checkBuild(b, place);
  const spare = wrong.map(id => cards.find(c => c.id === id)?.t).find(t => b.hints?.[t]);
  return spare ? b.hints[spare] : b.why;
}
// Runs the only two kinds of line these programs have: x = input("…") and print(words and saved answers).
// Returns what is on the screen so far ([{ t, a? }], a = what was typed) and the question it is waiting on, if any.
export function runProgram(lines, answers) {
  const vars = {}, screen = [];
  let k = 0;
  for (const line of lines) {
    const ask = line.match(/^(\w+) = input\("(.*)"\)$/);
    if (ask) {
      if (k >= answers.length) return { screen, waiting: ask[2] };
      vars[ask[1]] = answers[k];
      screen.push({ t: ask[2], a: answers[k++] });
      continue;
    }
    const args = line.match(/^print\((.*)\)$/)[1].match(/"[^"]*"|\w+/g) || [];
    screen.push({ t: args.map(x => (x[0] === '"' ? x.slice(1, -1) : vars[x])).join(' ') });
  }
  return { screen, waiting: null };
}
// The last step: the student's own bot. v = the name the answer is saved as (typed on both lines: v2), q = question, m = words.
export const ownCode = o => [`${o.v} = input("${o.q} ")`, `print("${o.m}", ${o.v2})`];
const PY_WORDS = ['print', 'input', 'if', 'else', 'elif', 'for', 'while', 'in', 'is', 'and', 'or', 'not', 'def', 'class', 'from', 'import', 'as', 'with', 'try', 'pass', 'return', 'break', 'continue', 'del', 'global', 'lambda', 'None', 'True', 'False'];
const USED = ['name', 'film', 'age', 'first', 'last', 'animal', 'food'];
export function cleanOwn(o) {
  const t = s => String(s ?? '').trim().replace(/\s+/g, ' ');
  return { v: t(o?.v), q: t(o?.q), m: t(o?.m), v2: t(o?.v2) };
}
export function checkOwn(raw) {
  const o = cleanOwn(raw), no = (msg, ...bad) => ({ ok: false, msg, bad });
  const empty = ['v', 'q', 'm', 'v2'].filter(k => !o[k]);
  if (empty.length) return no('Fill in every gap.', ...empty);
  for (const k of ['q', 'm']) if (/["\u201C\u201D]/.test(o[k])) return no('The quotes are already there. Take yours out.', k);
  if (!/^[A-Za-z_]\w*$/.test(o.v)) return no('Save the answer as one word, like pet or game, with no spaces or quotes.', 'v');
  if (PY_WORDS.includes(o.v)) return no(`Python already uses the word ${o.v}. Pick another.`, 'v');
  if (USED.includes(o.v.toLowerCase())) return no(`We have already used ${o.v}. Ask about something new.`, 'v');
  if (mashed(o.q) || o.q.split(' ').length < 2) return no('Ask a real question, like: What game do you play?', 'q');
  if (mashed(o.m)) return no('Print some real words before the answer.', 'm');
  if (o.v2 !== o.v) return no(`The answer is saved as ${o.v}. Type exactly the same word on line 2.`, 'v2');
  return { ok: true, msg: '', bad: [] };
}

// Progress saved before Reuse a program was added (6 tasks, plenary = 5): move the plenary along one.
// Anyone who had already passed the plenary keeps it all: the new task counts as done.
export function upgradeSave(s) {
  if (!Array.isArray(s?.done) || s.done.length !== 6 || !s.cp?.[5]) return s;
  const had = !!(s.done[5] || s.passed?.includes(5));
  const ins = (a, v) => [...a.slice(0, 5), v, a[5]];
  const move = (o, from, to) => { const n = { ...o }; if (from in n) { n[to] = n[from]; delete n[from]; } return n; };
  return { ...s, done: ins(s.done, had), first: ins(s.first, true),
    passed: [...(s.passed || []).map(t => (t === 5 ? 6 : t)), ...(had ? [5] : [])],
    tab: s.tab >= 6 ? s.tab + 1 : s.tab, cp: move(s.cp, 5, 6), best: move(s.best, 5, 6), wait: move(s.wait, 5, 6), log: move(s.log, 6, 7),
    ld: { ...s.ld, 5: { step: 0 } } };
}

// ═══════════════ THE LADDERS ═══════════════
//   pairs: link the alike steps in two days      slots: drop one card beside each row
//   click: click jobs in the football diagram    bins: sort every card into one of the bins
//   code: a code pattern (see CODE_STEPS)     build: make a program from blocks (see BUILDS)     own: type one
export const LADDERS = {
  1: [
    { kind: 'pairs', a: 'monday', b: 'tuesday',
      help: 'Link the steps that are alike. One step each day has no match.' },
    { kind: 'pairs', a: 'wednesday', b: 'saturday',
      help: 'Now Ben. Link the steps that are alike. One step each day has no match.' },
    { kind: 'slots', rows: 'ben',
      help: 'Drag one step that fits both days into each row. 2 cards are spare.' },
  ],
  2: [
    { kind: 'slots', rows: 'parts',
      help: 'Which concert part is like each football part? 1 card is spare.' },
    { kind: 'bins',
      help: 'Is each concert job like a football job, or new?' },
    { kind: 'slots', rows: 'concert',
      help: 'Drag the football job each concert job is like. 3 cards are spare.' },
  ],
  3: CODE_STEPS.map((s, i) => ({ kind: 'code', step: i, help: s.help })),
  5: [...BUILDS.map((b, i) => ({ kind: 'build', build: i })), { kind: 'own' }],
};
// The rows of a slots step: [{ id, left (what the row shows), want (the card that goes beside it) }] and its cards.
export function slotRows(name) {
  if (name === 'ben') {
    const W = DAYS.wednesday.steps, S = DAYS.saturday.steps;
    return pairsOf('wednesday', 'saturday').map(p => ({ id: 'r:' + p, left: [W.find(s => s.pair === p), S.find(s => s.pair === p)], want: 'g:' + p }));
  }
  if (name === 'parts') return FOOTBALL.parts.map(p => ({ id: 'r:' + p.id, left: [{ icon: p.icon, t: p.name }], want: CONCERT_PARTS.find(c => c.like === p.id).id }));
  return likeJobs().map(c => ({ id: c.id, left: [c], want: c.like }));
}
export function slotCards(name) {
  if (name === 'ben') return GENERAL;
  if (name === 'parts') return CONCERT_PARTS;
  return footballJobs();
}
// place = { cardId: rowId }. Each row takes one card.
export function checkSlots(name, place) {
  const rows = slotRows(name), right = [], wrong = [];
  for (const [card, row] of Object.entries(place)) {
    const r = rows.find(x => x.id === row);
    (r && r.want === card ? right : wrong).push(card);
  }
  const allPlaced = rows.every(r => Object.values(place).includes(r.id));
  return { right, wrong, allPlaced, allRight: allPlaced && !wrong.length && right.length === rows.length };
}
// ═══════════════ Extensions ═══════════════
// ★ Third day: the student writes a day (4–6 steps) with at least 2 steps like Mia's other days
// and at least 2 of its own. A step is "like" hers when it names the same thing (waking, eating, bed…).
export const SHARED_WORDS = {
  wake: ['wake', 'woke', 'get up', 'got up', 'alarm'],
  food: ['breakfast', 'cereal', 'toast', 'eat', 'pancake', 'porridge'],
  walk: ['walk', 'school'],
  bed: ['bed', 'sleep'],
};
export const THIRD_MIN = 4, THIRD_MAX = 6;
export function sharedStep(s) {
  const t = String(s).toLowerCase();
  return Object.keys(SHARED_WORDS).find(k => SHARED_WORDS[k].some(w => t.includes(w))) || null;
}
const mashed = s => {
  const t = String(s).toLowerCase(), w = t.match(/[a-z']+/g) || [];
  return !w.length || w.join('').length < 3 || /(.)\1{3,}/.test(t) || w.some(x => x.length > 3 && !/[aeiouy]/.test(x));
};
// steps: [string]. Returns { ok, msg, bad: [index], shared: [index] }.
export function checkThirdDay(steps) {
  const list = steps.map(s => String(s || '').trim());
  const empty = list.map((s, i) => (s ? -1 : i)).filter(i => i >= 0);
  if (empty.length) return { ok: false, msg: `Fill in every step, or remove the ones you don't need: ${empty.length} ${empty.length === 1 ? 'is' : 'are'} empty.`, bad: empty, shared: [] };
  const bad = list.map((s, i) => (mashed(s) || s.split(/\s+/).length < 2 ? i : -1)).filter(i => i >= 0);
  if (bad.length) return { ok: false, msg: 'Each step needs at least 2 real words, like "Feed the dog".', bad, shared: [] };
  const norm = s => s.toLowerCase().replace(/[^a-z]/g, '');
  const dup = list.map((s, i) => (list.some((x, j) => j !== i && norm(x) === norm(s)) ? i : -1)).filter(i => i >= 0);
  if (dup.length) return { ok: false, msg: 'Each step needs to be different.', bad: dup, shared: [] };
  if (list.length < THIRD_MIN) return { ok: false, msg: `Your day needs at least ${THIRD_MIN} steps.`, bad: [], shared: [] };
  const kinds = list.map(sharedStep), shared = kinds.map((k, i) => (k ? i : -1)).filter(i => i >= 0);
  if (new Set(kinds.filter(Boolean)).size < 2) return { ok: false, msg: 'Give it at least 2 steps like Mia\'s other days, like waking up or eating.', bad: [], shared };
  if (list.length - shared.length < 2) return { ok: false, msg: 'Give it at least 2 new steps of its own.', bad: [], shared };
  return { ok: true, msg: '', bad: [], shared };
}

// Task 5, Fill the code: each program follows a pattern; the gaps are code, not sums, and they grow
// from one word to a whole line. A line: an array of strings and gaps ({ g: answer, alt?: [answers] }).
// `then` (the race): one more line for a changed problem, with no output shown.
export const PUZZLES = [
  { id: 'names', title: 'Names in quotes', out: ['Hello Sam', 'Hello Ava', 'Hello Leo', 'Hello Zara', 'Hello Omar'],
    lines: [['print("Hello Sam")'], ['print("Hello Ava")'], ['print("Hello ', { g: 'Leo' }, '")'], ['print(', { g: '"Hello Zara"' }, ')'], [{ g: 'print("Hello Omar")' }]] },
  { id: 'sums', title: 'Sum or words?', out: ['7', '2 + 5', '9', '8 + 1', '3 + 3'],
    lines: [['print(2 + 5)'], ['print("2 + 5")'], ['print(8 + 1)'], [{ g: 'print("8 + 1")' }], ['print(', { g: '"3 + 3"' }, ')']] },
  { id: 'repeat', title: 'Repeat it', out: ['haha', 'hahaha', 'hohoho', 'lalalala', 'nanananana'],
    lines: [['print("ha" * 2)'], ['print("ha" * 3)'], ['print("ho" * ', { g: '3' }, ')'], ['print(', { g: '"la"' }, ' * 4)'], [{ g: 'print("na" * 5)', alt: ['print("nanananana")'] }]] },
  { id: 'laps', title: 'A race', out: ['Lap 1 of 3', 'Lap 2 of 3', 'Lap 3 of 3'],
    lines: [['print("Lap", 1, "of", 3)'], ['print("Lap", 2, ', { g: '"of"' }, ', 3)'], ['print(', { g: '"Lap"' }, ', 3, "of", 3)']],
    then: { ask: 'The race is now 4 laps. Write its last line.', line: [{ g: 'print("Lap", 4, "of", 4)', nums: 'The race now has 4 laps. Which lap is the last one, and out of how many?' }] } },
];
const gapsOf = p => [...p.lines, ...(p.then ? [p.then.line] : [])].flat().filter(x => typeof x === 'object');
export const puzzleGaps = p => gapsOf(p).map(x => x.g);
// Code is compared as Python reads it: spaces outside quotes don't matter, capitals and quotes do.
// ' and curly quotes count as ".
export function normCode(s) {
  return String(s ?? '').replace(/[\u2018\u2019\u201C\u201D']/g, '"').split('"')
    .map((part, i) => (i % 2 ? part.replace(/\s+/g, ' ') : part.replace(/\s+/g, ''))).join('"');
}
// What a wrong gap shows the student has missed: the first rule it breaks, in the order Y7s trip over them.
const count = (s, ch) => s.split(ch).length - 1;
export function gapHint(gap, raw) {
  const want = gap.g, got = String(raw ?? '').trim(), n = normCode(got), quotes = s => count(normCode(s), '"');
  if (!got) return 'This gap is empty.';
  if (/[[\]{}]/.test(got)) return 'print uses round brackets: ( and ).';
  if (got.includes("''")) return "Use one \" at each end, not two '.";
  if (n.toLowerCase() === normCode(want).toLowerCase()) return 'Check the capitals. Python prints them exactly as you type them.';
  if (n.replace(/\s/g, '') === normCode(want).replace(/\s/g, '')) {
    return quotes(got) === quotes(want) ? 'Check the spaces inside the quotes: they are printed exactly as you type them. Match what it prints.' : 'Check the quotes.';
  }
  if (quotes(got) !== quotes(want)) {
    if (!quotes(want)) return 'The quotes are already in the code round this gap. Take yours out.';
    if (!quotes(got) && /\d \+ \d/.test(want)) return 'With no quotes, Python works out the sum. To print the sum as it is written, put it in quotes.';
    return quotes(got) < quotes(want) ? 'Words need a " at each end.' : 'There are too many quotes.';
  }
  if (count(got, '(') !== count(got, ')') || count(got, '(') !== count(want, '(')) return 'Check the brackets: every ( needs a ).';
  if (/,\s*,/.test(got)) return 'There are two commas in a row.';
  if (got.endsWith(',') && !want.endsWith(',')) return 'Take out the comma at the end: it is already in the code.';
  if ((got.match(/\d+/g) || []).join() !== (want.match(/\d+/g) || []).join()) return gap.nums || 'Check the numbers. Look at what this line prints.';
  return 'Compare it with the lines above and what they print.';
}
// [{ gap, line: 'Line 3' | 'Your new line', msg }] for each wrong gap.
export function puzzleHints(p, answers) {
  const where = [...p.lines.flatMap((l, n) => l.filter(x => typeof x === 'object').map(() => `Line ${n + 1}`)),
    ...(p.then ? p.then.line.filter(x => typeof x === 'object').map(() => 'Your new line') : [])];
  const gaps = gapsOf(p);
  return checkPuzzle(p, answers).wrong.map(i => ({ gap: i, line: where[i], msg: gapHint(gaps[i], answers[i]) }));
}
// answers: [string] in gap order.
export function checkPuzzle(p, answers) {
  const wrong = gapsOf(p).map((x, i) => ([x.g, ...(x.alt || [])].some(a => normCode(a) === normCode(answers[i])) ? -1 : i)).filter(i => i >= 0);
  return { ok: !wrong.length, wrong };
}

// ═══════════════ 🎮 THINK TOWN (extension game, not scored) ═══════════════
// Lesson 1's board, with this lesson's district added first after the town hall (yellow), then Lesson 1's (pink).
// The question fits the square you stand on: every other one is a key idea for that district's lesson.
// The first question of a game is always "What is pattern recognition?".
export const TT_SQUARES = 28;
export const TT_LAP = 20, TT_FULL = 50;             // coins for passing the town hall; extra with every badge
export const TT_WAIT = 5;
export const TT_RECENT = 6;
export const TT_SPECIAL = { 3: 'shortcut', 8: 'chest', 10: 'roadworks', 12: 'double', 16: 'free', 20: 'shield', 23: 'chest', 25: 'roadworks' };
export const TT_SHORTCUT = { cost: 20, jump: 5 };
// Districts, newest first: squares 1–14 are Pattern recognition, 15–27 Decomposition. The town hall asks the newest.
export const TT_DISTRICTS = [
  { id: 'pat', lesson: 2, name: 'Pattern recognition', from: 1, to: 14 },
  { id: 'dec', lesson: 1, name: 'Decomposition', from: 15, to: 27 },
];
export const ttDistrict = sq => (TT_DISTRICTS.find(d => sq >= d.from && sq <= d.to) || TT_DISTRICTS[0]).id;

// Lesson 2's key ideas: Task 1 and 5's questions; the definition and the reason twice as often.
export const TT_KEY = ['def', 'def', 'why', 'why', 'reuse', 'time', 'ex', 'alike', 'diff', 'detail', 'spot'];
// Lesson 2: "What comes next?" kind: mc; code: lines shown in a code box; a = index of the right option.
export const TT_APPLY = {
  n1: { tag: 'What comes next?', text: 'What is the next line?', code: ['print("Lap 1")', 'print("Lap 2")', 'print("Lap 3")'], opts: ['print("Lap 4")', 'print("Lap 3")', 'print(Lap 4)'], a: 0, why: 'Only the number changes, going up by 1 each line.' },
  n2: { tag: 'What comes next?', text: 'This code prints 2, 4, 6, 8. What should the next line be?', code: ['print(2)', 'print(4)', 'print(6)', 'print(8)'], opts: ['print(10)', 'print(9)', 'print(12)'], a: 0, why: 'Each number is 2 more than the one before: 8 + 2 = 10.' },
  n3: { tag: 'What comes next?', text: 'print("ha" * 2) prints haha. What does print("ha" * 3) print?', opts: ['hahaha', 'ha3', 'ha ha ha'], a: 0, why: '* 3 prints "ha" 3 times, with no spaces.' },
  n4: { tag: 'What comes next?', text: 'Monday: wake up at 7, eat cereal, walk to school. Tuesday: wake up at 8, eat toast, …?', opts: ['Walk to school', 'Eat cereal again', 'Wake up at 9'], a: 0, why: 'Tuesday follows Monday\'s pattern. Only the details change.' },
  n5: { tag: 'What comes next?', text: 'print("Hi Ali") prints Hi Ali. What does print("Hi Zoe") print?', opts: ['Hi Zoe', '"Hi Zoe"', 'Hi Ali'], a: 0, why: 'Words in quotes are printed as they are, without the quotes.' },
  n6: { tag: 'What comes next?', text: 'print(3 + 1) prints 4. What does print(8 + 1) print?', opts: ['9', '8 + 1', '81'], a: 0, why: 'No quotes, so Python works out the sum.' },
  n7: { tag: 'What comes next?', text: 'print("3 + 1") prints 3 + 1. What does print("8 + 1") print?', opts: ['8 + 1', '9', '"8 + 1"'], a: 0, why: 'In quotes, it is printed exactly as written.' },
  n8: { tag: 'What comes next?', text: 'Which line prints Round 4?', code: ['print("Round", 1)', 'print("Round", 2)'], opts: ['print("Round", 4)', 'print("Round 4", 4)', 'print(Round, 4)'], a: 0, why: 'The pattern is print("Round", number): only the number changes.' },
  n9: { tag: 'What comes next?', text: 'This code prints 5, 10, 15, 20. What does the next line print?', code: ['print(5)', 'print(10)', 'print(15)', 'print(20)'], opts: ['25', '21', '30'], a: 0, why: 'Each number is 5 more than the one before.' },
  n10: { tag: 'What comes next?', text: 'A countdown. What is the next line?', code: ['print(3)', 'print(2)', 'print(1)'], opts: ['print(0)', 'print(4)', 'print(1)'], a: 0, why: 'Each number is 1 less than the one before.' },
  n11: { tag: 'Same pattern', text: 'Football: Teams, Pitch, Fans. Concert: Bands, …, Audience?', opts: ['Stage', 'Prizes', 'Kits'], a: 0, why: 'The stage is like the pitch: it is where it all happens.' },
  n12: { tag: 'Same pattern', text: 'Which job follows the same pattern as "Pick the players"?', opts: ['Pick the singers', 'Tune the guitars', 'Sell the tickets'], a: 0, why: '"Pick the …": only the detail changes.' },
};
// Lesson 1's district: its key ideas and its diagram questions, as Lesson 1 asks them.
const DQ = {
  def: { q: 'What is decomposition?', a: 'Breaking a problem into smaller parts', w: ['Removing details that are not needed', 'Making a problem bigger and harder', 'Doing the whole problem all at once'], why: 'Decomposition is breaking a problem down into smaller parts.' },
  why: { q: 'Why do programmers break a problem down?', a: 'Small parts are easier to solve', w: ['Big problems need fewer people', 'Computers can only read short lists', 'It makes the finished program longer'], why: 'A small part is easier to understand and solve than one huge problem.' },
  join: { q: 'The parts have all been built. What happens next?', a: 'They are joined together', w: ['They are all thrown away', 'The problem is started again', 'Each part becomes its own app'], why: 'Programmers build the parts separately, then join them together to solve the whole problem.' },
  team: { q: 'A team is making an app. How does decomposition help them?', a: 'Each person builds one part', w: ['Everyone types the same line', 'The app needs no testing now', 'One person does all the work'], why: 'Once the app is broken into parts, different people can build different parts at the same time.' },
  big: { q: 'One job is still too big to solve. What should you do?', a: 'Break that job down again', w: ['Leave it out of the program', 'Give it to the computer to fix', 'Start the whole problem again'], why: 'If a job is still too big, decompose it again: give it smaller jobs on the level below.' },
  top: { q: 'What goes at the top of a decomposition diagram?', a: 'The whole problem', w: ['The smallest job', 'The first job to do', 'The person in charge'], why: 'The whole problem goes at the top. Its parts go on the level below.' },
};
export const TT_KEY_DEC = ['def', 'def', 'why', 'why', 'join', 'team', 'big', 'top'];
const WRONG = 'One job is under the wrong part. Tap it.', BIG = 'One job is still too big to program in one go. Tap it.', WHERE = 'Tap the part this job goes under.', MISSING = 'What is the missing part called?';
export const TT_APPLY_DEC = {
  w1: { kind: 'tap', tag: 'Wrong part', text: WRONG, a: 'Sell tickets at break', why: 'Selling tickets goes under Tickets.',
    tree: ['School disco', [['Music', ['Make a playlist', 'Test the speakers']], ['Food', ['Buy the crisps', 'Sell tickets at break']], ['Tickets', ['Print the tickets', 'Count the money']]]] },
  w3: { kind: 'tap', tag: 'Wrong part', text: WRONG, a: 'Make the jump sound', why: 'A sound goes under Sounds.',
    tree: ['A platform game', [['Player', ['Make the player jump', 'Make the jump sound']], ['Levels', ['Draw the platforms', 'Add the exit door']], ['Sounds', ['Play the music', 'Make the coin sound']]]] },
  b1: { kind: 'tap', tag: 'Too big?', text: BIG, a: 'Build all 20 levels', why: '20 levels is a big job: it needs smaller jobs under it.',
    tree: ['A racing game', [['Cars', ['Draw the car', 'Make the car turn']], ['Track', ['Add a finish line', 'Build all 20 levels']], ['Score', ['Count the laps', 'Show the time']]]] },
  b4: { kind: 'tap', tag: 'Too big?', text: BIG, a: 'Make every enemy', why: 'Every enemy is lots of jobs: each one needs breaking down.',
    tree: ['A space game', [['Ship', ['Draw the ship', 'Make it fire']], ['Enemies', ['Make every enemy', 'Make aliens appear']], ['Score', ['Add points', 'Save the high score']]]] },
  m1: { kind: 'mc', tag: 'Missing part', text: MISSING, opts: ['Food', 'Music', 'Travel'], a: 0, why: 'Lunches and allergies are both about food.',
    tree: ['A class trip', [['Travel', ['Book the coach', 'Plan the route']], ['?', ['Order packed lunches', 'Check allergies']], ['Money', ['Collect payments', 'Buy the tickets']]]] },
  m3: { kind: 'mc', tag: 'Missing part', text: MISSING, opts: ['Prizes', 'Races', 'Tickets'], a: 1, why: 'Both jobs are about the races.',
    tree: ['Sports day', [['?', ['Mark out the track', 'Start the races']], ['Prizes', ['Buy the medals', 'Write the certificates']], ['Food', ['Make sandwiches', 'Fill the water jugs']]]] },
  c1: { kind: 'col', tag: 'Where does it go?', text: WHERE, job: 'Count the right answers', a: 1, why: 'Counting right answers is part of Scoring.',
    tree: ['A quiz app', [['Questions', ['Write the questions']], ['Scoring', ['Add 1 when right']], ['Screens', ['Draw the start screen']]]] },
  c4: { kind: 'col', tag: 'Where does it go?', text: WHERE, job: 'Hire a DJ', a: 0, why: 'A DJ plays the music.',
    tree: ['School disco', [['Music', ['Make a playlist']], ['Food', ['Buy the crisps']], ['Tickets', ['Print the tickets']]]] },
  d2: { kind: 'mc', tag: 'Break it down', text: 'Which two smaller jobs go under "Plan the party food"?', opts: ['Send invites, book a hall', 'Buy snacks, order a cake', 'Make a playlist, get a DJ'], a: 1, why: 'Snacks and cake are both food.' },
};

const KEY_TAG = 'Key idea';
// A question by id: 'k:def' (this lesson's key idea), 'dk:def' (Lesson 1's), or an application id.
export function ttQuestion(id, seed) {
  if (id.startsWith('k:') || id.startsWith('dk:')) {
    const dec = id.startsWith('dk:'), q = dec ? { id, ...DQ[id.slice(3)] } : chainQuestion(id.slice(2));
    const opts = shuffle([q.a, ...q.w], seed, 'tt' + id);
    return { id, kind: 'mc', tag: KEY_TAG, district: dec ? 'dec' : 'pat', text: q.q, opts, a: opts.indexOf(q.a), why: q.why };
  }
  const dec = id in TT_APPLY_DEC, q = dec ? TT_APPLY_DEC[id] : { kind: 'mc', ...TT_APPLY[id] };
  const out = { id, district: dec ? 'dec' : 'pat', ...q };
  if (q.kind !== 'mc') return out;
  const opts = shuffle(q.opts, seed, 'tt' + id);
  return { ...out, opts, a: opts.indexOf(q.opts[q.a]) };
}
// Turn 0 asks the definition; odd turns ask a key idea, even turns apply it, from the district you stand on.
export function ttPick(turn, recent, rand, district = 'pat') {
  if (turn === 0) return 'k:def';
  const pool = district === 'dec'
    ? (turn % 2 ? TT_KEY_DEC.map(k => 'dk:' + k) : Object.keys(TT_APPLY_DEC))
    : (turn % 2 ? TT_KEY.map(k => 'k:' + k) : Object.keys(TT_APPLY));
  const left = pool.filter(id => !recent.includes(id));
  const from = left.length ? left : pool;
  return from[Math.floor(rand() * from.length)];
}
export const ttIsRight = (q, given) => (q.kind === 'tap' ? String(given) === q.a : Number(given) === q.a);
export const ttAnswerText = q => (q.kind === 'tap' ? q.a : q.kind === 'col' ? q.tree[1][q.a][0] : q.opts[q.a]);
export const ttMultiplier = streak => (streak >= 5 ? 3 : streak >= 3 ? 2 : 1);
export const ttPay = (streak, double) => 10 * ttMultiplier(streak) * (double ? 2 : 1);
export const ttLapCoins = full => (full ? TT_LAP + TT_FULL : TT_LAP);
export function ttMove(pos, n) {
  const to = (pos + n) % TT_SQUARES;
  return { to, laps: Math.floor((pos + n) / TT_SQUARES) };
}
// badges: { pat, dec }: a right answer on a district's square earns its badge; a lap with every badge pays the most.
export const ttStart = () => ({ pos: 0, coins: 0, streak: 0, turn: 0, laps: 0, badges: {}, double: false, shield: false, recent: [], q: null, wrong: null });
export const ttAllBadges = badges => TT_DISTRICTS.every(d => badges?.[d.id]);

// ── Ghosts (as Lesson 1; Knowledge Base/project_think_town_ghosts_plan.md) ──
// The relay carries one badge bit: here it means "has every badge", so a ghost's news is "got every badge".
export const TT_GHOST_WRONG = 5;
export const ttNewTag = rand => Array.from({ length: 3 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(rand() * 36)]).join('');
export function ttLiveFields(t, ch, co) {
  return {
    tt: `${t.pos}.${t.laps}.${ttAllBadges(t.badges) ? 1 : 0}.${t.streak}`,
    ttMe: `${ch}.${co}.${t.tag}`,
    ttX: (t.wx || []).slice(-TT_GHOST_WRONG).join('.'),
  };
}
export function ttGhostsFrom(props, myTag) {
  const out = { players: [], wrong: {}, events: [] };
  if (!props) return out;
  const sq = v => (/^\d{1,2}$/.test(v) && +v < TT_SQUARES ? +v : null);
  for (let f = 0; f < 10; f++) {
    for (const p of String(props['ogaGP' + f] || '').split(',')) {
      const m = p.match(/^([0-9a-z]{3})\.(\d{1,2})\.(\d)\.(\d)$/);
      if (!m || m[1] === myTag || sq(m[2]) == null || +m[3] > 5) continue;
      out.players.push({ tag: m[1], sq: +m[2], ch: +m[3], co: +m[4] });
    }
  }
  for (const p of String(props.ogaGX || '').split(',')) {
    const [s, n] = p.split(':');
    if (sq(s) != null && /^\d{1,3}$/.test(n) && +n > 0) out.wrong[+s] = +n;
  }
  for (const p of String(props.ogaGE || '').split(',')) {
    const m = p.match(/^([0-9a-z]{1,6})\.(\d)\.(\d)\.([bls])$/);
    if (m && +m[2] <= 5) out.events.push({ id: m[1], ch: +m[2], co: +m[3], t: m[4] });
  }
  return out;
}
