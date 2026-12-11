// Decomposition (Y7 Computational Thinking L1): pure checking logic, no DOM.
//
// One task per tab; each tab opens when the one before it is passed (Y8 Data Representation style).
// Tasks (all scored):
//   0  Key ideas        4 in a row from a pool; one wrong answer explains, then starts a new set
//   1  Parts and jobs   ladder, the help fades: birthday party (part names + an example job each),
//                       sports day (part names only), football match (name the parts yourself)
//   2  Levels           (Part 2, unlock word) ladder on the racing game's hierarchy: click the parts, click
//                       one part's jobs, find the 2 jobs in the wrong place, find the job still too big,
//                       then break it down into a new level
//   3  No help          quiz app: build the hierarchy (names + jobs), then add a third level under the right jobs
//   4  Plenary          5 in a row from both parts (shown as Task 6, after the City builder)
//   5  City builder     the student's own diagram for a city-building game (shown as Task 5): checked by
//                       cityBoxes below; always gold when it passes, since trying again is part of the task
// Extension (not scored): ★ School trip (after Task 2): the student types their own hierarchy into blank boxes.
// (Task indexes are kept from when the City builder was an extension, so saved progress still lines up.)
// 🎮 Think Town (not scored, after the plenary): a board game whose questions mix the key ideas with diagrams.

export const TASK_COUNT = 6;
export const CITY_TASK = 5;
export const UNLOCK_WORDS = ['kickoff', 'outwood'];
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
// progress[i] (0–1) is how far through task i the student is: every step or chain answer counts,
// so the score climbs as they go, not only when a whole task is finished (Nick, 2026-12-07).
export function calcScore(done, first, progress = []) {
  let n = 0;
  done.forEach((d, i) => { n += d ? 1 : Math.min(Math.max(progress[i] || 0, 0), 1); });
  const mastered = done.filter((d, i) => d && first[i]).length;
  return Math.round(n / TASK_COUNT * 80 + mastered / TASK_COUNT * 20);
}
// Steps in each task: chain answers (Tasks 1 and 5) or ladder steps (Tasks 2–4).
// The City builder has one step: a diagram that passes the check.
export const taskSteps = task => CHAINS[task]?.len ?? LADDERS[task]?.length ?? 1;
export const cooldownSeconds = strikes => COOLDOWNS[Math.min(Math.max(strikes, 1), COOLDOWNS.length) - 1];
export const isUnlockWord = w => UNLOCK_WORDS.includes(String(w).toLowerCase().replace(/[^a-z]/g, ''));

// ═══════════════ CHAINS: key ideas (Task 1) and plenary (Task 5) ═══════════════
// Correct answers are not usually the longest option (house rule; checked in the tests).
const Q = {
  def: { q: 'What is decomposition?', a: 'Breaking a problem into smaller parts',
    w: ['Removing details that are not needed', 'Making a problem bigger and harder', 'Doing the whole problem all at once'],
    why: 'Decomposition is breaking a problem down into smaller parts.' },
  why: { q: 'Why do programmers break a problem down?', a: 'Small parts are easier to solve',
    w: ['Big problems need fewer people', 'Computers can only read short lists', 'It makes the finished program longer'],
    why: 'A small part is easier to understand and solve than one huge problem.' },
  easy: { q: 'Which is easier to solve?', a: 'One small part of a problem',
    w: ['The whole problem at once', 'A problem with more parts added', 'A problem nobody has split up'],
    why: 'Small parts are easier to solve. That is the point of decomposition.' },
  join: { q: 'The parts have all been built. What happens next?', a: 'They are joined together',
    w: ['They are all thrown away', 'The problem is started again', 'Each part becomes its own app'],
    why: 'Programmers build the parts separately, then join them together to solve the whole problem.' },
  ex: { q: 'Which one is an example of decomposition?', a: 'Splitting a game into menus and levels',
    w: ['Playing one level of a game again', 'Buying a new game with more levels', 'Giving a game a score out of ten'],
    why: 'Splitting the game into menus and levels breaks it into smaller parts that can be made one at a time.' },
  part: { q: 'A school trip is broken down. Which is one of its parts?', a: 'Booking the coach',
    w: ['The whole school trip', 'Going on a holiday', 'A different school'],
    why: 'Booking the coach is one smaller job inside the trip. "The whole school trip" is the problem itself, not a part.' },
  team: { q: 'A team is making an app. How does decomposition help them?', a: 'Each person builds one part',
    w: ['Everyone types the same line', 'The app needs no testing now', 'One person does all the work'],
    why: 'Once the app is broken into parts, different people can build different parts at the same time.' },
  big: { q: 'One job is still too big to solve. What should you do?', a: 'Break that job down again',
    w: ['Leave it out of the program', 'Give it to the computer to fix', 'Start the whole problem again'],
    why: 'If a job is still too big, decompose it again: give it smaller jobs on the level below.' },
  top: { q: 'What goes at the top of a decomposition diagram?', a: 'The whole problem',
    w: ['The smallest job', 'The first job to do', 'The person in charge'],
    why: 'The whole problem goes at the top. Its parts go on the level below.' },
  bottom: { q: 'Where do the smallest jobs go in a decomposition diagram?', a: 'On the bottom level',
    w: ['On the very top level', 'Beside the whole problem', 'In a separate list'],
    why: 'Each level down breaks things into smaller pieces, so the smallest jobs are at the bottom.' },
  toobig: { q: 'How can you tell a job is still too big?', a: 'It has lots of jobs inside it',
    w: ['It has the longest name', 'It is on the bottom level', 'It was the last one written'],
    why: 'A job that is really several jobs (like building a whole city track) needs breaking down again.' },
  under: { q: '"Lay out the roads" sits under "Build the whole city track". What does that tell you?', a: 'It is one part of that job',
    w: ['It must be done before that job', 'It is a bigger job than that one', 'It belongs to a different game'],
    why: 'A box under another box is one of its smaller parts.' },
};
export const CHAINS = {
  0: { len: 4, pool: ['def', 'why', 'easy', 'join', 'ex', 'part', 'team'] },
  4: { len: 5, pool: ['def', 'why', 'join', 'team', 'big', 'top', 'bottom', 'toobig', 'under'] },
};
export const chainQuestion = id => ({ id, ...Q[id] });
export const drawChain = (task, seed, round) => shuffle(CHAINS[task].pool, seed, `chain${task}:${round}`).slice(0, CHAINS[task].len);
export const chainOptions = (q, seed, round) => shuffle([q.a, ...q.w], seed, 'opts' + q.id + round);
export const allChainQuestions = () => Object.keys(Q).map(chainQuestion);

// ═══════════════ HIERARCHIES ═══════════════
// A problem: { top, parts: [{ id, name, jobs: [{ id, t, hint, subs?: [{ id, t }] }] }] }
export const PARTY = { top: 'Plan a birthday party', icon: '🎂', parts: [
  { id: 'food', icon: '🍕', name: 'Food', jobs: [
    { id: 'cake', icon: '🎂', t: 'Bake the birthday cake', hint: 'Who eats it?' },
    { id: 'drinks', icon: '🥤', t: 'Buy the drinks', hint: 'Is it something to eat or drink?' },
    { id: 'pizza', icon: '🍕', t: 'Order the pizza', hint: 'Is it something to eat?' }] },
  { id: 'guests', icon: '👥', name: 'Guests', jobs: [
    { id: 'invites', icon: '✉️', t: 'Send the invitations', hint: 'Who are invitations for?' },
    { id: 'who', icon: '📝', t: 'Choose who to invite', hint: 'Is this about the people coming?' },
    { id: 'reply', icon: '✅', t: 'Check who is coming', hint: 'Is this about the people coming?' }] },
  { id: 'games', icon: '🎲', name: 'Games', jobs: [
    { id: 'parcel', icon: '🎁', t: 'Wrap the parcel for pass the parcel', hint: 'Pass the parcel is something you play.' },
    { id: 'hunt', icon: '🔍', t: 'Hide clues for the treasure hunt', hint: 'A treasure hunt is something you play.' },
    { id: 'prize', icon: '🏆', t: 'Choose a prize for the winner', hint: 'Who wins a prize?' }] },
] };
export const SPORTS = { top: 'Run the school sports day', icon: '🏃', parts: [
  { id: 'races', icon: '⏱️', name: 'Races', jobs: [
    { id: 'order', icon: '📋', t: 'Plan the order of the races', hint: 'What is being put in order?' },
    { id: 'runners', icon: '🏃', t: 'Pick who runs in each race', hint: 'Who runs in a race?' },
    { id: 'time', icon: '⏱️', t: 'Time the 100 m race', hint: 'Is the 100 m a race?' }] },
  { id: 'kit', icon: '🎽', name: 'Equipment', jobs: [
    { id: 'hurdles', icon: '🚧', t: 'Get the hurdles out', hint: 'Are hurdles a thing you need?' },
    { id: 'beanbags', icon: '🫘', t: 'Find enough beanbags', hint: 'Are beanbags a thing you need?' },
    { id: 'cones', icon: '🔶', t: 'Put out the cones', hint: 'Are cones a thing you need?' }] },
  { id: 'prizes', icon: '🏅', name: 'Prizes', jobs: [
    { id: 'medals', icon: '🥇', t: 'Buy the medals', hint: 'What do winners get?' },
    { id: 'certs', icon: '📜', t: 'Print the certificates', hint: 'What do winners get?' },
    { id: 'trophy', icon: '🏆', t: 'Engrave the trophy', hint: 'What does the winning team get?' }] },
] };
export const FOOTBALL = { top: 'Organise the school football match', icon: '⚽', parts: [
  { id: 'teams', icon: '👕', name: 'Teams', jobs: [
    { id: 'players', icon: '🧍', t: 'Pick the players', hint: 'Who plays in a team?' },
    { id: 'captain', icon: '⭐', t: 'Choose a captain', hint: 'What is a captain in charge of?' },
    { id: 'kits', icon: '👕', t: 'Hand out the kits', hint: 'Who wears the kits?' }] },
  { id: 'pitch', icon: '🥅', name: 'Pitch', jobs: [
    { id: 'lines', icon: '📏', t: 'Mark out the lines', hint: 'Where are the lines painted?' },
    { id: 'nets', icon: '🥅', t: 'Put up the nets', hint: 'Where do the goals stand?' },
    { id: 'grass', icon: '🌱', t: 'Check the grass is safe', hint: 'Where is the grass?' }] },
  { id: 'fans', icon: '📣', name: 'Fans', jobs: [
    { id: 'posters', icon: '🪧', t: 'Put posters up round school', hint: 'Who reads the posters?' },
    { id: 'tickets', icon: '🎟️', t: 'Sell tickets at lunch', hint: 'Who buys a ticket?' },
    { id: 'seats', icon: '🪑', t: 'Set out chairs to watch from', hint: 'Who sits and watches?' }] },
] };
export const FOOTBALL_NOTES = [
  'People need to know it\'s happening, so posters must go up round school, and tickets will be sold at lunch.',
  'The lines need marking out and the nets putting up.',
  'Each of the two teams needs its players picked and a captain chosen.',
  'Don\'t forget chairs for people to watch from, and kits for both teams.',
  'Someone must check the grass is safe to play on.',
];
export const RACING = { top: 'Make a racing game', icon: '🏁', parts: [
  { id: 'cars', icon: '🏎️', name: 'Cars', jobs: [
    { id: 'speed', icon: '💨', t: 'Set how fast each car can go' },
    { id: 'steer', icon: '🕹️', t: 'Make the car turn left and right' },
    { id: 'paint', icon: '🎨', t: 'Let players change the car\'s colour' }] },
  { id: 'tracks', icon: '🛣️', name: 'Tracks', jobs: [
    { id: 'city', icon: '🏙️', t: 'Build the whole city track' },
    { id: 'laps', icon: '🔢', t: 'Choose how many laps a race has' },
    { id: 'line', icon: '🏁', t: 'Draw the start and finish line' }] },
  { id: 'chars', icon: '🧑‍🚀', name: 'Characters', jobs: [
    { id: 'face', icon: '🙂', t: 'Design each driver\'s face' },
    { id: 'voice', icon: '📢', t: 'Record what the drivers shout' },
    { id: 'pick', icon: '👆', t: 'Let players pick who to race as' }] },
  { id: 'power', icon: '⚡', name: 'Power-ups', jobs: [
    { id: 'boost', icon: '🚀', t: 'Add a speed boost pad' },
    { id: 'shield', icon: '🛡️', t: 'Add a shield that blocks hits' },
    { id: 'magnet', icon: '🧲', t: 'Add a magnet that pulls in coins' }] },
] };
export const CITY_SUBS = [
  { id: 'roads', icon: '🛣️', t: 'Lay out the roads', belongs: true },
  { id: 'buildings', icon: '🏢', t: 'Place the buildings', belongs: true },
  { id: 'lights', icon: '🚦', t: 'Add the traffic lights', belongs: true },
  { id: 'helmet', icon: '⛑️', t: 'Pick the drivers\' helmets', belongs: false, hint: 'That belongs to Characters, not the city track.' },
  { id: 'topspeed', icon: '💨', t: 'Set each car\'s top speed', belongs: false, hint: 'That belongs to Cars, not the city track.' },
  { id: 'magnet2', icon: '🧲', t: 'Choose what a magnet does', belongs: false, hint: 'That belongs to Power-ups, not the city track.' },
];
// Each job names its part (question / score / screen) and no other, so Y7s can see where it goes
// (Nick, 2026-12-07: "Store the right answers", "Show the score at the end" and "Show each question" fitted two parts).
export const QUIZ = { top: 'Make a quiz app', icon: '📱', parts: [
  { id: 'questions', icon: '❓', name: 'Questions', jobs: [
    { id: 'write', icon: '✍️', t: 'Write the questions', subs: [{ id: 'topic', icon: '📚', t: 'Choose a topic for the questions' }, { id: 'ten', icon: '🔟', t: 'Write 10 questions on that topic' }] },
    { id: 'answers', icon: '🔑', t: 'Give each question its right answer' },
    { id: 'random', icon: '🔀', t: 'Mix up the order of the questions' }] },
  { id: 'scores', icon: '🔢', name: 'Scores', jobs: [
    { id: 'point', icon: '➕', t: 'Add 1 to the score' },
    { id: 'show', icon: '📊', t: 'Work out the final score' },
    { id: 'best', icon: '💾', t: 'Save the best score' }] },
  { id: 'screens', icon: '🖥️', name: 'Screens', jobs: [
    { id: 'start', icon: '🎬', t: 'Draw the start screen', subs: [{ id: 'title', icon: '🔤', t: 'Put the quiz title on the start screen' }, { id: 'go', icon: '▶️', t: 'Put a Start button on the start screen' }] },
    { id: 'each', icon: '🏁', t: 'Draw the end screen' },
    { id: 'again', icon: '🎨', t: 'Pick a colour for every screen' }] },
] };

export const jobsOf = prob => prob.parts.flatMap(p => p.jobs.map(j => ({ ...j, part: p.id })));
export const partOfJob = (prob, jobId) => prob.parts.find(p => p.jobs.some(j => j.id === jobId))?.id;

// The ladders. Each step names its problem and how much help it gives.
//   names: part names written in (true) or placed by the student (false)
//   examples: one job already in each part, as a worked example
//   hints: a wrong card shows a hint
//   levels: the diagram shows "Level 1 · the problem" etc. down its side
export const LADDERS = {
  1: [
    { kind: 'build', prob: 'PARTY', names: true, examples: true, hints: true, levels: true,
      help: 'The part names are written for you, and each part has an example job. Put each job under its part.' },
    { kind: 'build', prob: 'SPORTS', names: true, examples: false, hints: true, levels: true,
      help: 'No examples now. Put each job under its part.' },
    { kind: 'build', prob: 'FOOTBALL', names: false, examples: false, hints: true, levels: false, notes: true,
      help: 'Now you name the parts. Read the organiser\'s notes, put a name card on each part, then put each job under it.' },
  ],
  2: [
    // model: a box already clicked for the student, as a worked example (many got stuck on this first click step)
    { kind: 'click', prob: 'RACING', levels: true, model: 'p:cars', ask: 'Click the 4 boxes on Level 2: the parts of the game. We have clicked the first one for you.', want: 'parts',
      help: '"Cars" is on the Level 2 row (read the labels down the left side). The other 3 parts are on the same row as it.' },
    { kind: 'click', prob: 'RACING', levels: true, ask: 'Click every job that is one part of "Tracks".', want: 'jobs:tracks',
      help: 'The jobs for a part sit under it, on the level below.' },
    { kind: 'click', prob: 'RACING', levels: false, swap: [['shield', 'cars'], ['face', 'tracks']], ask: 'Two jobs are under the wrong part. Click them both.', want: 'swapped',
      help: 'Read each job. Does it belong to the part above it?' },
    { kind: 'click', prob: 'RACING', levels: false, ask: 'Every job here is one small thing to program, except one: it is really lots of jobs. Click that job.', want: 'city',
      help: 'For each job, ask: could I program this in one go? The too-big one needs lots of things built, placed and added.' },
    { kind: 'sub', prob: 'RACING', levels: true, job: 'city',
      help: 'Break "Build the whole city track" down again. Drag its 3 smaller jobs into the new level under it. 3 of the cards don\'t belong there.' },
  ],
  3: [
    { kind: 'build', prob: 'QUIZ', names: false, examples: false, hints: false, levels: false,
      help: 'Put a name card on each part, then put each job under its part. Look for the word in each job: question, score or screen.' },
    { kind: 'subs', prob: 'QUIZ', levels: true,
      help: 'Two jobs were still too big, so each now has a new level under it. Drag each smaller job under the job it belongs to.' },
  ],
};
export const PROBLEMS = { PARTY, SPORTS, FOOTBALL, RACING, QUIZ };

// ── Judges ──
// build: cols [{ label: partId|null, jobs: [jobId] }]. The parts can go in any order: a job is right when it
// sits under its own part's name. Fixed (given) names are passed in as labels.
export function checkBuild(prob, cols) {
  const right = [], wrong = [], noName = [];
  cols.forEach((c, i) => {
    if (!c.label && c.jobs.length) noName.push(i);
    for (const j of c.jobs) (c.label && partOfJob(prob, j) === c.label ? right : wrong).push(j);
  });
  const placed = cols.flatMap(c => c.jobs);
  const labels = cols.map(c => c.label).filter(Boolean);
  const allPlaced = jobsOf(prob).every(j => placed.includes(j.id)) && labels.length === prob.parts.length;
  return { right, wrong, noName, allPlaced, allRight: allPlaced && right.length === jobsOf(prob).length };
}

// The boxes a click step wants.
export function clickAnswer(step) {
  const prob = PROBLEMS[step.prob];
  if (step.want === 'parts') return prob.parts.map(p => 'p:' + p.id);
  if (step.want.startsWith('jobs:')) return prob.parts.find(p => p.id === step.want.slice(5)).jobs.map(j => j.id);
  if (step.want === 'swapped') return step.swap.map(([j]) => j);
  return [step.want];
}
// The racing tree as drawn for a click step. A "swap" moves each named job into the wrong part,
// so exactly those jobs are out of place.
export function drawnTree(step) {
  const prob = PROBLEMS[step.prob];
  const parts = prob.parts.map(p => ({ ...p, jobs: p.jobs.slice() }));
  for (const [jobId, to] of step.swap || []) {
    const from = parts.find(p => p.jobs.some(j => j.id === jobId));
    const job = from.jobs.find(j => j.id === jobId);
    from.jobs = from.jobs.filter(j => j !== job);
    parts.find(p => p.id === to).jobs.splice(1, 0, job);   // second in the list, so it isn't always last
  }
  return { top: prob.top, icon: prob.icon, parts };
}
export function checkClick(step, picked) {
  const want = clickAnswer(step);
  const right = picked.filter(id => want.includes(id));
  const wrong = picked.filter(id => !want.includes(id));
  const missing = want.filter(id => !picked.includes(id));
  return { right, wrong, missing, allRight: !wrong.length && !missing.length, need: want.length };
}

// sub: the cards dropped under the city track.
export function checkSub(dropped) {
  const right = dropped.filter(id => CITY_SUBS.find(c => c.id === id)?.belongs);
  const wrong = dropped.filter(id => !CITY_SUBS.find(c => c.id === id)?.belongs);
  const missing = CITY_SUBS.filter(c => c.belongs && !dropped.includes(c.id)).map(c => c.id);
  return { right, wrong, missing, allRight: !wrong.length && !missing.length };
}

// subs: place = { subId: jobId it was dropped under }. Right when under its own job.
export const quizSubs = () => jobsOf(QUIZ).flatMap(j => (j.subs || []).map(s => ({ ...s, job: j.id })));
export function checkSubs(place) {
  const subs = quizSubs();
  const right = [], wrong = [];
  for (const s of subs) if (place[s.id]) (place[s.id] === s.job ? right : wrong).push(s.id);
  return { right, wrong, allPlaced: subs.every(s => place[s.id]), allRight: right.length === subs.length };
}

// ═══════════════ Extensions: the student's own diagram ═══════════════
// The student grows the diagram: parts (Level 2), jobs under any part (Level 3) and smaller jobs under any job
// (Level 4). tree = { parts: [{ t, jobs: [{ t, subs: [t] }] }] }. Each box has a path: p0, p0j1, p0j1s0.
export const OWN_TREES = {
  trip: { top: 'A class trip to the museum', icon: '🏛️', minParts: 3, minJobs: 2, needSubs: false },
  city: { top: 'Make a city-building game', icon: '🏗️', minParts: 3, minJobs: 2, needSubs: true, words: true },
};
export const OWN_MAX = { parts: 4, jobs: 5, subs: 4 };   // 4 parts still fit across the page
export const ownStart = t => ({ parts: Array.from({ length: t.minParts }, () => ({ t: '', jobs: Array.from({ length: t.minJobs }, () => ({ t: '', subs: [] })) })) });
// A saved tree, or a fresh one if the save is missing or in an older shape.
export function ownTree(saved, t) {
  const ok = saved && Array.isArray(saved.parts) && saved.parts.every(p => p && Array.isArray(p.jobs) && p.jobs.every(j => j && Array.isArray(j.subs)));
  return ok ? saved : ownStart(t);
}
export function ownBoxes(tree) {
  const out = [];
  tree.parts.forEach((p, a) => {
    out.push([`p${a}`, p.t]);
    p.jobs.forEach((j, b) => {
      out.push([`p${a}j${b}`, j.t]);
      j.subs.forEach((s, c) => out.push([`p${a}j${b}s${c}`, s]));
    });
  });
  return out;
}
const mashed = s => {
  const t = String(s).toLowerCase(), w = t.match(/[a-z']+/g) || [];
  return !w.length || w.join('').length < 3 || /(.)\1{3,}/.test(t) || w.some(x => x.length > 3 && !/[aeiouy]/.test(x));
};
// Every box needs real words, no two boxes the same, enough parts and jobs, and a job broken down has 2+ smaller jobs.
export function checkOwnTree(tree, t) {
  const boxes = ownBoxes(tree);
  const empty = boxes.filter(([, s]) => !String(s || '').trim()).map(([k]) => k);
  if (empty.length) return { ok: false, msg: `Fill in every box, or remove the ones you don't need: ${empty.length} ${empty.length === 1 ? 'is' : 'are'} still empty.`, bad: empty };
  const bad = boxes.filter(([, s]) => mashed(s)).map(([k]) => k);
  if (bad.length) return { ok: false, msg: 'Use real words in every box.', bad };
  const norm = s => String(s).toLowerCase().replace(/[^a-z]/g, '');
  const dup = boxes.filter(([k, s]) => boxes.some(([o, x]) => o !== k && norm(x) === norm(s))).map(([k]) => k);
  if (dup.length) return { ok: false, msg: 'Each box needs something different.', bad: dup };
  if (t.words) { const w = cityWords(tree); if (!w.ok) return w; }   // each box first, then the diagram's shape
  if (tree.parts.length < t.minParts) return { ok: false, msg: `Your diagram needs at least ${t.minParts} parts.`, bad: [] };
  const thin = tree.parts.map((p, a) => (p.jobs.length < t.minJobs ? `p${a}` : null)).filter(Boolean);
  if (thin.length) return { ok: false, msg: `Every part needs at least ${t.minJobs} jobs under it.`, bad: thin };
  const lone = [];
  tree.parts.forEach((p, a) => p.jobs.forEach((j, b) => { if (j.subs.length === 1) lone.push(`p${a}j${b}s0`); }));
  if (lone.length) return { ok: false, msg: 'A job broken down needs at least 2 smaller jobs. Add another, or remove the one on its own.', bad: lone };
  if (t.needSubs && !tree.parts.some(p => p.jobs.some(j => j.subs.length >= 2)))
    return { ok: false, msg: 'Break one job down again: press "+ Smaller job" under your biggest job.', bad: [] };
  return { ok: true, msg: '', bad: [] };
}

// ── The City builder: real parts and real jobs, without judging the ideas ──
// A part must name something in a city-building game (a wide list, so most sensible parts pass); a job
// (or smaller job) must say what to do and what to do it to: an action word plus another word.
// Sensible-but-silly answers still get through: the diagram goes in the evidence for the teacher.
const CITY_WORDS = new Set(`road street avenue lane path pavement car bus taxi lorry truck van bike cycle vehicle traffic jam junction
  crossing roundabout signal parking park garage bridge tunnel rail railway train tram station airport port harbour boat ship
  house home flat apartment building build builder construction crane digger shop store market supermarket mall school college
  university library museum stadium cinema theatre hospital doctor police fire firefighter ambulance church office factory
  industry farm garden tree forest grass river lake sea beach water pipe sewer electric electricity power energy plant wind solar
  rubbish bin waste recycling pollution crime health happy happiness unhappy mood people person citizen resident population worker
  job jobs work wage family child adult visitor tourist customer money cash coin budget price cost tax bank income profit spend
  pay bill loan debt economy trade resource material wood stone brick steel food land plot ground grid tile square zone area
  district neighbourhood city town village map world terrain hill weather rain snow sun sky season day night time clock date
  calendar year screen menu button toolbar bar panel window icon sound music noise effect graphic picture image sprite animation
  colour color light lamp sign decoration statue save load setting option control mouse keyboard camera view zoom player game
  score level goal mission challenge reward achievement unlock upgrade disaster flood earthquake emergency event service
  transport delivery supply demand stat statistic info information number chart graph report news message tutorial help guide
  layout design plan border edge wall fence gate`.split(/\s+/).filter(Boolean));
const ACTIONS = new Set(`add build place put draw show display take give pay charge spend earn collect count check test choose pick
  select click press tap move drive walk spawn create make set change update keep store save load remove delete destroy demolish
  knock clear fill plan design decide work calculate subtract increase decrease raise lower grow shrink open close start stop end
  finish play pause reset win lose warn tell alert flash colour color paint write type name label list sort find search track follow
  measure time wait repeat connect join link plug power light clean fix repair upgrade unlock buy sell rent hire move travel park
  block steer turn zoom scroll drag drop rotate cost price tax borrow lend get send receive record remember appear disappear hide
  spread catch burn flood protect defend train teach learn heal feed live arrive leave enter exit go come run jump help use allow
  prevent limit generate produce deliver transport carry unload plant water cut dig lay mark highlight play animate sound beep
  ring announce reward score level spawn manage organise organize control run handle bring fetch return share split divide
  multiply total sum work out happen begin` .split(/\s+/).filter(Boolean));
const IRREGULAR = { built: 'build', made: 'make', took: 'take', taken: 'take', gave: 'give', given: 'give', drew: 'draw', drawn: 'draw',
  shown: 'show', paid: 'pay', spent: 'spend', put: 'put', set: 'set', cut: 'cut', kept: 'keep', sold: 'sell', bought: 'buy',
  lost: 'lose', won: 'win', went: 'go', ran: 'run', chose: 'choose', chosen: 'choose', found: 'find', told: 'tell', got: 'get',
  sent: 'send', brought: 'bring', grew: 'grow', grown: 'grow', drove: 'drive', driven: 'drive', wrote: 'write', written: 'write',
  people: 'people', children: 'child', buses: 'bus', happiness: 'happy', cities: 'city', lorries: 'lorry', factories: 'factory',
  libraries: 'library', batteries: 'battery' };
const STOP = new Set('a an the to of for and or in on at it its them they this that these those with from by is are be as all each every some any new up down out off into onto so then when if can will my your their his her our me you we i not no do does more less much many very too also only just'.split(' '));
// The forms a word could be the plural, -ing or -ed of: "roads" → road, "making" → make, "stopped" → stop.
function stems(w) {
  const out = new Set([w]);
  if (IRREGULAR[w]) out.add(IRREGULAR[w]);
  const cut = (suf, add = '') => { if (w.length > suf.length + 2 && w.endsWith(suf)) out.add(w.slice(0, -suf.length) + add); };
  cut('ies', 'y'); cut('es'); cut('s'); cut('ing'); cut('ing', 'e'); cut('ed'); cut('ed', 'e'); cut('ied', 'y'); cut("'s");
  for (const x of [...out]) if (/([b-df-hj-np-tv-z])\1$/.test(x)) out.add(x.slice(0, -1));   // stopping → stopp → stop
  return [...out];
}
const words = s => String(s).toLowerCase().match(/[a-z']+|£?\d+%?/g) || [];
const isA = (set, w) => stems(w).some(x => set.has(x));
export const isCityPart = s => words(s).some(w => isA(CITY_WORDS, w));
// A job: an action word, and something else that says what it acts on ("Draw the roads", "Take £100").
export function isJob(s) {
  const ws = words(s), k = ws.findIndex(w => isA(ACTIONS, w));
  return k >= 0 && ws.some((w, i) => i !== k && !STOP.has(w) && (w.length > 1 || /\d/.test(w)));
}
function cityWords(tree) {
  for (const [k, s] of ownBoxes(tree)) {
    const part = !k.includes('j');
    if (part && !isCityPart(s))
      return { ok: false, bad: [k], msg: `"${String(s).trim()}" isn't something in a city-building game. Name a part the game needs, like Roads, Money or Buildings.` };
    if (!part && !isJob(s))
      return { ok: false, bad: [k], msg: `"${String(s).trim()}" isn't a job yet. Say what to do and what to do it to, like "Draw the roads" or "Take £100 from the money".` };
  }
  return { ok: true, msg: '', bad: [] };
}

// ═══════════════ 🎮 THINK TOWN (extension game, not scored) ═══════════════
// A board game round the town hall. Answer right to roll; coins are the score (the hub's Live leaderboard ranks them).
// Lesson 1 opens the Decomposition district only; each later lesson adds a district, newest first after the town hall.
// Every other question is a key idea (what decomposition is, why we use it), using Task 1 and 5's own questions,
// and the first question of a game is always "What is decomposition?". The rest apply it on a diagram.
export const TT_SQUARES = 28;                       // a 10 × 6 loop; square 0 is the town hall
export const TT_LAP = 20, TT_FULL = 50;             // coins for passing the town hall; extra with every badge
export const TT_WAIT = 5;                           // seconds a wrong answer waits, with the answer and why on screen
export const TT_RECENT = 6;                         // no question comes back within this many turns
export const TT_SPECIAL = { 3: 'shortcut', 8: 'chest', 10: 'roadworks', 12: 'double', 16: 'free', 20: 'shield', 23: 'chest', 25: 'roadworks' };
export const TT_SHORTCUT = { cost: 20, jump: 5 };

// Key ideas: Task 1 and 5's questions; the definition and the reason come up twice as often as the rest.
export const TT_KEY = ['def', 'def', 'why', 'why', 'easy', 'join', 'ex', 'team', 'big', 'top', 'bottom', 'toobig', 'under'];

// Applying it. kind: tap (tap a job in the diagram), col (tap the part a job goes under), mc (pick an option; a = index).
const WRONG = 'One job is under the wrong part. Tap it.', BIG = 'One job is still too big to program in one go. Tap it.',
  ODD = 'One job isn\'t part of this problem at all. Tap it.', WHERE = 'Tap the part this job goes under.', MISSING = 'What is the missing part called?';
export const TT_APPLY = {
  w1: { kind: 'tap', tag: 'Wrong part', text: WRONG, a: 'Sell tickets at break', why: 'Selling tickets goes under Tickets.',
    tree: ['School disco', [['Music', ['Make a playlist', 'Test the speakers']], ['Food', ['Buy the crisps', 'Sell tickets at break']], ['Tickets', ['Print the tickets', 'Count the money']]]] },
  w2: { kind: 'tap', tag: 'Wrong part', text: WRONG, a: 'Bake the cakes', why: 'Baking cakes goes under Food.',
    tree: ['Sports day', [['Races', ['Mark out the track', 'Bake the cakes']], ['Prizes', ['Buy the medals', 'Write the certificates']], ['Food', ['Make sandwiches', 'Fill the water jugs']]]] },
  w3: { kind: 'tap', tag: 'Wrong part', text: WRONG, a: 'Make the jump sound', why: 'A sound goes under Sounds.',
    tree: ['A platform game', [['Player', ['Make the player jump', 'Make the jump sound']], ['Levels', ['Draw the platforms', 'Add the exit door']], ['Sounds', ['Play the music', 'Make the coin sound']]]] },
  w4: { kind: 'tap', tag: 'Wrong part', text: WRONG, a: 'Feed the fish', why: 'Feeding the fish is looking after the pets.',
    tree: ['A pet shop game', [['Pets', ['Draw the puppies', 'Make pets get hungry']], ['Shop', ['Feed the fish', 'Set the prices']], ['Money', ['Take the payment', 'Show the takings']]]] },
  b1: { kind: 'tap', tag: 'Too big?', text: BIG, a: 'Build all 20 levels', why: '20 levels is a big job: it needs smaller jobs under it.',
    tree: ['A racing game', [['Cars', ['Draw the car', 'Make the car turn']], ['Track', ['Add a finish line', 'Build all 20 levels']], ['Score', ['Count the laps', 'Show the time']]]] },
  b2: { kind: 'tap', tag: 'Too big?', text: BIG, a: 'Make the whole online shop', why: 'A whole shop has lots of jobs: break it down again.',
    tree: ['School website', [['Pages', ['Write the home page', 'Make the whole online shop']], ['News', ['Add a news post', 'Show the date']], ['Contact', ['Add the phone number', 'Add a map']]]] },
  b3: { kind: 'tap', tag: 'Too big?', text: BIG, a: 'Run the whole party', why: 'That\'s the whole problem again, not one job.',
    tree: ['A sleepover', [['Food', ['Order the pizza', 'Run the whole party']], ['Films', ['Pick a film', 'Set up the TV']], ['Beds', ['Blow up the mattress', 'Find spare pillows']]]] },
  b4: { kind: 'tap', tag: 'Too big?', text: BIG, a: 'Make every enemy', why: 'Every enemy is lots of jobs: each one needs breaking down.',
    tree: ['A space game', [['Ship', ['Draw the ship', 'Make it fire']], ['Enemies', ['Make every enemy', 'Make aliens appear']], ['Score', ['Add points', 'Save the high score']]]] },
  o1: { kind: 'tap', tag: 'Not this problem', text: ODD, a: 'Mark the homework', why: 'Marking homework has nothing to do with a school play.',
    tree: ['A school play', [['Actors', ['Hold auditions', 'Learn the lines']], ['Stage', ['Paint the scenery', 'Mark the homework']], ['Tickets', ['Print the tickets', 'Sell them at lunch']]]] },
  o2: { kind: 'tap', tag: 'Not this problem', text: ODD, a: 'Feed the class hamster', why: 'A hamster isn\'t part of making a quiz app.',
    tree: ['A quiz app', [['Questions', ['Write 10 questions', 'Feed the class hamster']], ['Scoring', ['Add 1 when right', 'Show the total']], ['Screens', ['Draw the start screen', 'Draw the end screen']]]] },
  o3: { kind: 'tap', tag: 'Not this problem', text: ODD, a: 'Paint the classroom', why: 'Painting a room isn\'t part of a football match.',
    tree: ['A football match', [['Pitch', ['Mark the lines', 'Put up the nets']], ['Players', ['Pick the team', 'Paint the classroom']], ['Fans', ['Sell the tickets', 'Open the snack bar']]]] },
  m1: { kind: 'mc', tag: 'Missing part', text: MISSING, opts: ['Food', 'Music', 'Travel'], a: 0, why: 'Lunches and allergies are both about food.',
    tree: ['A class trip', [['Travel', ['Book the coach', 'Plan the route']], ['?', ['Order packed lunches', 'Check allergies']], ['Money', ['Collect payments', 'Buy the tickets']]]] },
  m2: { kind: 'mc', tag: 'Missing part', text: MISSING, opts: ['Enemies', 'Weapons', 'Food'], a: 0, why: 'Both jobs are about the enemies.',
    tree: ['A space game', [['Ship', ['Draw the ship', 'Make it fire']], ['?', ['Make aliens appear', 'Make aliens chase you']], ['Score', ['Add points', 'Save the high score']]]] },
  m3: { kind: 'mc', tag: 'Missing part', text: MISSING, opts: ['Prizes', 'Races', 'Tickets'], a: 1, why: 'Both jobs are about the races.',
    tree: ['Sports day', [['?', ['Mark out the track', 'Start the races']], ['Prizes', ['Buy the medals', 'Write the certificates']], ['Food', ['Make sandwiches', 'Fill the water jugs']]]] },
  c1: { kind: 'col', tag: 'Where does it go?', text: WHERE, job: 'Count the right answers', a: 1, why: 'Counting right answers is part of Scoring.',
    tree: ['A quiz app', [['Questions', ['Write the questions']], ['Scoring', ['Add 1 when right']], ['Screens', ['Draw the start screen']]]] },
  c2: { kind: 'col', tag: 'Where does it go?', text: WHERE, job: 'Draw the start button', a: 2, why: 'A button is something on a screen.',
    tree: ['A quiz app', [['Questions', ['Write the questions']], ['Scoring', ['Add 1 when right']], ['Screens', ['Draw the end screen']]]] },
  c3: { kind: 'col', tag: 'Where does it go?', text: WHERE, job: 'Book the referee', a: 0, why: 'The referee is needed for the match itself.',
    tree: ['A football match', [['Match day', ['Mark the pitch']], ['Players', ['Pick the team']], ['Fans', ['Sell the tickets']]]] },
  c4: { kind: 'col', tag: 'Where does it go?', text: WHERE, job: 'Hire a DJ', a: 0, why: 'A DJ plays the music.',
    tree: ['School disco', [['Music', ['Make a playlist']], ['Food', ['Buy the crisps']], ['Tickets', ['Print the tickets']]]] },
  d1: { kind: 'mc', tag: 'Break it down', text: 'Which two smaller jobs go under "Make the car move"?', opts: ['Speed up and steer', 'Draw a track and a tree', 'Save the score and quit'], a: 0, why: 'Speeding up and steering are both about moving.' },
  d2: { kind: 'mc', tag: 'Break it down', text: 'Which two smaller jobs go under "Plan the party food"?', opts: ['Send invites, book a hall', 'Buy snacks, order a cake', 'Make a playlist, get a DJ'], a: 1, why: 'Snacks and cake are both food.' },
  d3: { kind: 'mc', tag: 'Break it down', text: 'Which two smaller jobs go under "Sell the tickets"?', opts: ['Paint the set, add lights', 'Learn lines, try costumes', 'Print them, take money'], a: 2, why: 'Printing tickets and taking the money are both part of selling them.' },
};

const KEY_TAG = 'Key idea';
// A question by id ('k:def' or an application id). Options are shuffled per student, so a reload shows the same order.
export function ttQuestion(id, seed) {
  if (id.startsWith('k:')) {
    const q = chainQuestion(id.slice(2)), opts = shuffle([q.a, ...q.w], seed, 'tt' + id);
    return { id, kind: 'mc', tag: KEY_TAG, text: q.q, opts, a: opts.indexOf(q.a), why: q.why };
  }
  const q = TT_APPLY[id];
  if (q.kind !== 'mc') return { id, ...q };
  const opts = shuffle(q.opts, seed, 'tt' + id);
  return { id, ...q, opts, a: opts.indexOf(q.opts[q.a]) };
}
// Turn 0 asks the definition; odd turns ask a key idea, even turns apply it. Nothing from the last TT_RECENT turns.
export function ttPick(turn, recent, rand) {
  if (turn === 0) return 'k:def';
  const pool = turn % 2 ? TT_KEY.map(k => 'k:' + k) : Object.keys(TT_APPLY);
  const left = pool.filter(id => !recent.includes(id));
  const from = left.length ? left : pool;
  return from[Math.floor(rand() * from.length)];
}
export const ttIsRight = (q, given) => (q.kind === 'tap' ? String(given) === q.a : Number(given) === q.a);
export const ttAnswerText = q => (q.kind === 'tap' ? q.a : q.kind === 'col' ? q.tree[1][q.a][0] : q.opts[q.a]);
// 10 coins a right answer; ×2 from 3 in a row, ×3 from 5 in a row; a Double square doubles it again.
export const ttMultiplier = streak => (streak >= 5 ? 3 : streak >= 3 ? 2 : 1);
export const ttPay = (streak, double) => 10 * ttMultiplier(streak) * (double ? 2 : 1);
export const ttLapCoins = full => (full ? TT_LAP + TT_FULL : TT_LAP);
// Moving n squares from pos: where you end up and how many times you pass the town hall.
export function ttMove(pos, n) {
  const to = (pos + n) % TT_SQUARES;
  return { to, laps: Math.floor((pos + n) / TT_SQUARES) };
}
export const ttStart = () => ({ pos: 0, coins: 0, streak: 0, turn: 0, laps: 0, badge: false, double: false, shield: false, recent: [], q: null, wrong: null });

// ── Ghosts: the other players, anonymously (Knowledge Base/project_think_town_ghosts_plan.md) ──
// Each page sends three live fields; the teacher's Live view (hub-ghosts.js) gathers them and
// writes an anonymous snapshot on a file shared with the class, which every page reads.
export const TT_GHOST_WRONG = 5;   // a player's last 5 wrong-answer squares count towards the ✗s
export const ttNewTag = rand => Array.from({ length: 3 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(rand() * 36)]).join('');
// The live fields: tt = square.laps.badge.streak, ttMe = character.colour.tag (indexes), ttX = wrong squares.
export function ttLiveFields(t, ch, co) {
  return {
    tt: `${t.pos}.${t.laps}.${t.badge ? 1 : 0}.${t.streak}`,
    ttMe: `${ch}.${co}.${t.tag}`,
    ttX: (t.wx || []).slice(-TT_GHOST_WRONG).join('.'),
  };
}
// The snapshot's appProperties → { players: [{ tag, sq, ch, co }], wrong: { square: count }, events: [{ id, ch, co, t }] }.
// Your own ghost (myTag) is left out, and anything malformed is skipped. t: b = badge, l = lap, s = 5 in a row.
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
