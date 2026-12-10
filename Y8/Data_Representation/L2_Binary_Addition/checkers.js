// Binary Addition (Y8 Data Representation L2): pure checking logic, no DOM.
//
// Tasks (all scored):
//   0  Add with 4 bits     5 steps; the help fades step by step
//   1  The final carry     3 steps: the answer can be one bit longer
//   2  No help             5 additions in a row (4 bits), nothing on screen
//   3  8 bits              4 steps: add, add, pad to 8 bits and add, add and check in denary
//   4  Plenary             5 in a row: 8-bit additions and key ideas
// Lesson 1 recall and the four rules are done in the deck's starter and modelling, not here.

export const TASK_COUNT = 5;


// ── Random numbers (seeded per student, so a reload shows the same question) ──
export function seededRandom(seed) {
  let s = 0;
  for (const ch of String(seed).toUpperCase()) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  // Mix the bits (MurmurHash3 finaliser), so nearby seeds give unrelated numbers.
  s ^= s >>> 16; s = Math.imul(s, 0x85ebca6b) >>> 0;
  s ^= s >>> 13; s = Math.imul(s, 0xc2b2ae35) >>> 0;
  s ^= s >>> 16;
  if (!s) s = 1;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;  s >>>= 0;
    return s / 4294967296;
  };
  for (let k = 0; k < 4; k++) next();   // warm up
  return next;
}

export function shuffled(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Conversions (Lesson 1) ──
export function toBinary(n, width = 0) {
  return n.toString(2).padStart(width, '0');
}

export function toDenary(bits) {
  return [...String(bits)].reduce((sum, b) => sum * 2 + (b === '1' ? 1 : 0), 0);
}

export const ones = n => toBinary(n).split('').filter(b => b === '1').length;

export const cleanBits = s => String(s ?? '').replace(/\s+/g, '');
export const isBits = s => /^[01]+$/.test(s);
export const cleanNumber = s => String(s ?? '').trim();

// ── Column addition ──
// Works right to left. carryIn[k] is the carry written above column k (0 = leftmost);
// final is the carry out of the leftmost column, which becomes a new bit on the left.
export function addColumns(a, b, width) {
  const A = toBinary(a, width), B = toBinary(b, width);
  const carryIn = new Array(width).fill(0);
  const cols = new Array(width);
  let c = 0;
  for (let k = width - 1; k >= 0; k--) {
    const x = +A[k], y = +B[k];
    carryIn[k] = c;
    const s = x + y + c;
    cols[k] = { x, y, c, write: s % 2, out: s >> 1 };
    c = s >> 1;
  }
  return { A, B, carryIn, cols, final: c, sum: a + b };
}

// Carries made while adding (the final carry included).
export const carryCount = (a, b, width) => {
  const r = addColumns(a, b, width);
  return r.carryIn.filter(Boolean).length + r.final;
};
// A column where 1 + 1 + carry 1 = 1, carry 1.
export const hasTriple = (a, b, width) => addColumns(a, b, width).cols.some(col => col.x + col.y + col.c === 3);

// ── Pools of [a, b] pairs ──
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
function pairs(as, bs, keep) {
  const out = [];
  for (const a of as) for (const b of bs) if (keep(a, b)) out.push([a, b]);
  return out;
}
// No pair is too easy to read off: between them, the two numbers have at least three 1s.
const busy4 = (a, b) => ones(a) + ones(b) >= 3;
const n4 = range(1, 15);
const fits4 = (a, b) => a + b <= 15;

const carry4 = pairs(n4, n4, (a, b) => busy4(a, b) && fits4(a, b) && carryCount(a, b, 4) >= 2);
const over4  = pairs(n4, n4, (a, b) => busy4(a, b) && a + b >= 16 && carryCount(a, b, 4) >= 2);

export const POOLS = {
  nocarry4:  pairs(n4, n4, (a, b) => busy4(a, b) && (a & b) === 0),            // no column has two 1s
  onecarry4: pairs(n4, n4, (a, b) => busy4(a, b) && fits4(a, b) && carryCount(a, b, 4) === 1),
  carry4,
  triple4:   pairs(n4, n4, (a, b) => busy4(a, b) && fits4(a, b) && hasTriple(a, b, 4)),
  over4,                                                                       // a final carry: the answer has 5 bits
  mixed4:    [...carry4.slice(0, over4.length), ...over4.slice(0, carry4.length)], // half with a final carry, half without
  add8:      pairs(range(20, 230), range(20, 230), (a, b) =>
               a + b <= 255 && ones(a) >= 3 && ones(b) >= 3 && carryCount(a, b, 8) >= 2 && carryCount(a, b, 8) <= 4),
  dec8:      pairs(range(17, 99), range(17, 99), (a, b) =>                    // smaller numbers for the first denary check
               ones(a) >= 3 && ones(b) >= 3 && carryCount(a, b, 8) >= 2 && carryCount(a, b, 8) <= 3),
  pad8:      pairs(range(32, 127), range(5, 15), (a, b) =>                     // 6–7 bits + 3–4 bits, padded to 8
               ones(a) >= 3 && ones(b) >= 2 && carryCount(a, b, 8) >= 2),
};

const pairKey = p => `${p[0]}+${p[1]}`;

function pickFrom(pool, seed) {
  const rnd = seededRandom(seed);
  return pool[Math.floor(rnd() * pool.length)];
}

// ── Ladder tasks: one question at a time; a wrong answer gives a new sum at the same step ──
// carry:      'given' = the carries are written in for you; 'write' = the student writes them
// extra:      one more answer box on the left for a final carry (left empty if there isn't one)
// lightFinal: that box is lit up
// pad:        the numbers are shown short; the student writes both as 8 bits first
// dec:        after adding, the student converts all three numbers to denary to check
//             (a box at the end of each row; 'scaffold' also shows each 1's place value under it)
// fold:       the method box is folded away
export const LADDERS = {
  0: [
    { pool: 'nocarry4',  width: 4, carry: 'given', help: 'No column has two 1s, so there are no carries. Add each column, right to left: 0 + 0 = 0, 0 + 1 = 1.' },
    { pool: 'onecarry4', width: 4, carry: 'given', help: 'One column has 1 + 1, so the carry is written in for you. Add it in when you reach its column.' },
    { pool: 'carry4',    width: 4, carry: 'write', help: 'Now you write the carries. When a column makes 2, write 0 and tap the box above the next column on the left.' },
    { pool: 'triple4',   width: 4, carry: 'write', help: 'One column here has three 1s with its carry: 1 + 1 + 1 = 1, carry 1.' },
    { pool: 'carry4',    width: 4, carry: 'write', fold: true, help: 'On your own: carries and answer, right to left. The method is folded away (you can still open it).' },
  ],
  1: [
    { pool: 'over4',  width: 4, carry: 'write', extra: true, lightFinal: true,
      help: 'The leftmost column makes a carry, but there is no column left to put it in. It becomes a new bit on the left (lit up), so the answer has 5 bits.' },
    { pool: 'over4',  width: 4, carry: 'write', extra: true,
      help: 'Same again: the final carry goes in the new box on the left.' },
    { pool: 'mixed4', width: 4, carry: 'write', extra: true,
      help: 'This one might not have a final carry. If it doesn\'t, leave the new box on the left empty.' },
  ],
  3: [
    { pool: 'add8', width: 8, carry: 'write', help: 'Same method, more columns: right to left, writing every carry above the next column.' },
    { pool: 'add8', width: 8, carry: 'write', help: 'Same again with 8 bits.' },
    { pool: 'pad8', width: 8, carry: 'write', pad: true,
      help: 'These numbers are shorter than 8 bits. Write each one as 8 bits by putting 0s on the left, then add.' },
    { pool: 'dec8', width: 8, carry: 'write', dec: 'scaffold',
      help: 'Add, then check in denary, one row at a time. Under every 1 is its place value: add those up and write the total in the box at the end of that row. The two numbers should add up to your answer.' },
    { pool: 'add8', width: 8, carry: 'write', dec: true,
      help: 'Same check, without the place values under the 1s: use the headings at the top. Each row total goes in the box at the end of that row.' },
  ],
};

export const STEP_COUNT = Object.fromEntries(Object.entries(LADDERS).map(([t, steps]) => [t, steps.length]));

export function ladderQuestion(task, step, seed, retry = 0) {
  const s = LADDERS[task][step];
  // A retry never repeats the sum the student just got wrong.
  const prev = retry > 0 ? ladderQuestion(task, step, seed, retry - 1).key : null;
  const [a, b] = pickFrom(POOLS[s.pool].filter(p => pairKey(p) !== prev), `${seed}|L${task}|${step}|${retry}`);
  const r = addColumns(a, b, s.width);
  return { ...s, task, step, a, b, key: `${a}+${b}`, carryIn: r.carryIn, final: r.final, sum: r.sum,
    bitsA: r.A, bitsB: r.B, answer: toBinary(r.sum % (1 << s.width), s.width) };
}

// ── Marking ──
// Each checker returns { ok, results: { part: bool } } so the page can colour each part.
// d = { carries: [..width] ('1' or ''), bits: [..width], extra: '1' or '', rowA, rowB, dec: { a, b, sum } }
export function checkAdd(q, d) {
  const results = {};
  if (q.pad) {
    for (let k = 0; k < q.width; k++) {
      results['ra' + k] = cleanBits(d.rowA?.[k]) === q.bitsA[k];
      results['rb' + k] = cleanBits(d.rowB?.[k]) === q.bitsB[k];
    }
  }
  // An empty carry box means "no carry". The rightmost column never has one.
  if (q.carry === 'write') {
    for (let k = 0; k < q.width - 1; k++) results['c' + k] = (d.carries?.[k] === '1') === (q.carryIn[k] === 1);
  }
  if (q.extra) results.x = (d.extra === '1') === (q.final === 1);
  for (let k = 0; k < q.width; k++) results['s' + k] = d.bits?.[k] === q.answer[k];
  if (q.dec) {
    results.da = cleanNumber(d.dec?.a) === String(q.a);
    results.db = cleanNumber(d.dec?.b) === String(q.b);
    results.ds = cleanNumber(d.dec?.sum) === String(q.sum);
  }
  return { ok: Object.values(results).every(Boolean), results };
}

// The answer as the student should write it: one bit longer when there is a final carry.
export const fullAnswer = (a, b, width) => {
  const r = addColumns(a, b, width);
  return (r.final ? '1' : '') + toBinary(r.sum % (1 << width), width);
};

// A typed answer in a chain. 'format' answers aren't marked wrong:
// the student is told what shape the answer needs and tries again.
export function checkTyped(q, text) {
  const t = cleanBits(text);
  // add: the answer has width bits, or one more when there is a final carry.
  // Dropping the final carry is the mistake this lesson is about: those 4 bits have the wrong value, so it's marked wrong.
  if (!isBits(t) || t.length < q.width || t.length > q.width + 1) return 'format';
  return toDenary(t) === q.a + q.b ? 'ok' : 'wrong';
}

export function formatHint(q) {
  return `Type the answer in bits (1s and 0s): ${q.width} bits, or ${q.width + 1} if there is a final carry.`;
}

// Wait after a wrong answer (wrong answers in a row on this task: 1, 2, 3+), so guessing is slow.
export function cooldownSeconds(wrongInARow) {
  return [5, 10, 15][Math.min(Math.max(wrongInARow, 1), 3) - 1];
}

// ── Working shown after an answer ──
export function columnWorking(x, y, c) {
  const s = x + y + c;
  const sum = `${[x, y, ...(c ? [c] : [])].join(' + ')} = ${s}`;
  return s >= 2 ? `${sum}: write ${s % 2}, carry 1.` : `${sum}: write ${s}, no carry.`;
}

export function addWorking(a, b, width) {
  const r = addColumns(a, b, width);
  const steps = [];
  for (let k = width - 1; k >= 0; k--) {
    const col = r.cols[k];
    const name = k === width - 1 ? 'Right column' : 'Next';
    steps.push(`${name}: ${columnWorking(col.x, col.y, col.c).replace(/\.$/, '')}`);
  }
  const ans = fullAnswer(a, b, width);
  const fin = r.final ? ' The final carry becomes a new bit on the left.' : '';
  return `${steps.join('. ')}.${fin} Answer: ${ans} (${a} + ${b} = ${a + b}).`;
}

export function padWorking(q) {
  return `${toBinary(q.a)} as 8 bits is ${q.bitsA}, and ${toBinary(q.b)} is ${q.bitsB}. ${addWorking(q.a, q.b, 8)}`;
}

export function workingFor(q) {
  if (q.pad) return padWorking(q);
  return addWorking(q.a, q.b, q.width);
}

// ── Checkpoint chains ──
// MCQ item: { id, q, opts: [[key, text] ×4], a: correctKey, why }.

export const NOHELP_LENGTH = 5;

export const PLENARY_LENGTH = 5;
export const PLENARY_POOL = [
  { id: 'lq', q: 'How do I add two binary numbers?', a: 'a', opts: [
    ['a', 'Add columns right to left, carrying 1s'],
    ['b', 'Add columns left to right, never carrying'],
    ['c', 'Write one number straight after the other'],
    ['d', 'Add every digit as if they were denary']],
    why: 'Add each column right to left. A column that makes 2 or 3 carries 1 into the next column on the left.' },
  { id: 'final', q: 'What is 1111 + 0001?', a: 'c', opts: [
    ['a', '0000'],
    ['b', '1112'],
    ['c', '10000'],
    ['d', '11110']],
    why: 'Every column carries, and the final carry becomes a new bit on the left: 10000 (15 + 1 = 16).' },
  { id: 'nine', q: 'Two 8-bit numbers are added. How many bits can the answer have?', a: 'b', opts: [
    ['a', 'Always exactly 8 bits'],
    ['b', 'Up to 9 bits'],
    ['c', 'Up to 16 bits'],
    ['d', 'Only 7 bits or fewer']],
    why: 'A final carry from the leftmost column becomes a new bit, so the answer can be one bit longer: 9 bits.' },
  { id: 'lineup', q: 'You are adding 1101 + 11. What do you do with 11 first?', a: 'a', opts: [
    ['a', 'Write it as 0011, 0s on the left'],
    ['b', 'Write it as 1100, 0s on the right'],
    ['c', 'Add it to the two leftmost bits'],
    ['d', 'Leave it out until the very end']],
    why: 'Pad the shorter number with 0s on the left so the columns line up: 1101 + 0011.' },
  { id: 'triple', q: 'A column has 1 + 1 and a carry of 1. What do you write?', a: 'd', opts: [
    ['a', 'Write 3, no carry'],
    ['b', 'Write 0, carry 1'],
    ['c', 'Write 1, carry 2'],
    ['d', 'Write 1, carry 1']],
    why: '1 + 1 + 1 = 3, which is 11 in binary: write 1 and carry 1.' },
  { id: 'check', q: 'Which denary sum checks that 0110 + 0011 = 1001?', a: 'b', opts: [
    ['a', '6 + 3 = 10'],
    ['b', '6 + 3 = 9'],
    ['c', '4 + 2 = 6'],
    ['d', '6 + 4 = 9']],
    why: '0110 = 6, 0011 = 3 and 1001 = 9. 6 + 3 = 9, so the addition is right.' },
];

export const plenaryQuestion = id => PLENARY_POOL.find(q => q.id === id);

export function optionOrder(item, seed, attempt) {
  return shuffled(item.opts.map(o => o[0]), seededRandom(`${seed}|${item.id}|${attempt}`));
}

// Task 3: 5 additions with 4 bits, all different: 3 with carries, 2 with a final carry.
export function drawNoHelp(seed, attempt) {
  const rnd = seededRandom(`${seed}|nohelp|${attempt}`);
  const inner = shuffled([...POOLS.carry4, ...POOLS.triple4], rnd);
  const picked = [];
  for (const p of inner) if (picked.length < 3 && !picked.some(q => pairKey(q) === pairKey(p))) picked.push(p);
  const over = shuffled(POOLS.over4, rnd).slice(0, 2);
  return shuffled([...picked, ...over].map(([a, b]) => ({ type: 'add', a, b, width: 4 })), rnd);
}

// Task 5 plenary: 3 key-idea questions and 2 eight-bit additions, shuffled.
export function drawPlenary(seed, attempt) {
  const rnd = seededRandom(`${seed}|plenary|${attempt}`);
  const mcq = shuffled(PLENARY_POOL.map(q => q.id), rnd).slice(0, 3).map(id => ({ type: 'mcq', id, pool: 'plenary' }));
  const adds = shuffled(POOLS.add8, rnd).slice(0, 2).map(([a, b]) => ({ type: 'add', a, b, width: 8 }));
  return shuffled([...mcq, ...adds], rnd);
}

// ═══════════════ CARRY RUSH (extension game, not scored) ═══════════════
// The game and its questions are shared by the whole unit (../data-rush.js); these are this lesson's settings.
// The sums grow: no carries, then 1 + 1, then a final carry, then 1 + 1 + 1, then 6 bits and 8 bits.
export const RUSH = {
  name: 'Carry Rush',
  key: 'y8_datarep_l2_carry_rush',
  blurb: 'Sums are coming at you.',
  ranks: ['Adder', 'Carry Cadet', 'Column Captain', 'Binary Boss', 'Overflow Legend', 'Carry Champion'],
  levels: [
    { from: 0,  base: 100, time: 45, path: 'No carries', mix: ['add4:nocarry4'] },
    { from: 5,  base: 100, time: 40, path: '1 + 1', intro: 'Level 2: 1 + 1 = 0, carry 1', mix: ['add4:carry2'] },
    { from: 12, base: 120, time: 40, path: 'A final carry', intro: 'Level 3: watch for a final carry!', mix: ['add4:carry2', 'add4:over2'] },
    { from: 20, base: 140, time: 40, path: '1 + 1 + 1', intro: 'Level 4: 1 + 1 + 1 = 1, carry 1', mix: ['add4:triple4', 'add4:over4'] },
    { from: 28, base: 160, time: 45, path: '6 bits', intro: 'Level 5: 6-bit sums', mix: ['add6:add6'] },
    { from: 36, base: 200, time: 60, path: '8 bits', intro: 'Level 6: 8-bit sums',
      badge: ['eight', '🧮 Eight Columns', 'Reach the 8-bit sums (Level 6)'], mix: ['add8:add8'] },
    { from: 46, base: 250, time: 55, path: '8 bits, faster', intro: 'Level 7: 8-bit final carries, and it speeds up',
      mix: ['add8:add8', 'add8:over8'] },
  ],
};

// ── Hover definitions ──
// [pattern, meaning]: the page dotted-underlines these words in task text and shows the meaning on hover, focus or tap.
// Longer phrases first, so "final carry" wins over "carry". Meanings: plain words, 80 characters at most.
export const GLOSSARY = [
  ['final carry', 'A carry out of the leftmost column. It becomes a new bit on the left.'],
  ['carry|carries|carrying', 'A 1 moved into the next column on the left, when a column adds up to 2 or more.'],
  ['binary', 'A number system with only two digits, 0 and 1. Computers use it.'],
  ['denary', 'The number system we use every day, with ten digits, 0 to 9.'],
  ['bits?', 'One binary digit: a 0 or a 1.'],
  ['headings?', 'The number written above a column. It tells you what that column is worth.'],
  ['convert', 'Change a number from one number system into another.'],
];
export function glossaryDef(word) {
  return GLOSSARY.find(([p]) => new RegExp(`^(?:${p})$`, 'i').test(word))?.[1];
}
// Questions that test what a word means, or that its meaning would answer: no definitions on these cards.
export const NO_GLOSS = ['lq'];
