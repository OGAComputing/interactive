// Representing Text and Images (Y8 Data Representation L5): pure checking logic, no DOM.
// Task 1 starts guided (a worked example, the 1s lit up, the sum laid out) because 8-bit conversion is hard for Y8.
//
// Tasks (all scored):
//   0  Text in binary       ASCII: 8-bit code → denary → character (★ character → 8-bit code)
//   1  Play with pixels     flip bits and watch the picture change, then draw a picture from its codes (★ encode one)
//   2  Bit depth            try bit depths on a picture and count the colours, then work them out by doubling
//   3  Full colour          flip the bits of a pixel's red, green and blue codes, (★ write it as a hex colour code)
//   4  Quality or size?     change pixels and bit depth, see quality and file size, then explain why
//   5  Plenary              5 in a row
// Pixel Lab (free play) and Pixel Rush (game) are extensions, not scored. Pixel Rush (../data-rush.js) starts with this lesson only,
// then brings in logic gates (L4), hex (L3), binary adding (L2) and binary ↔ denary (L1).

// Binary and hex conversions come from the unit's shared question bank (Pixel Rush uses it too).
import { toBinary, toDenary, toHex } from '../data-rush-questions.js';
export { toBinary, toDenary, toHex };

export const TASK_COUNT = 6;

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

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

// ═══════════════ PICTURES ═══════════════
// Colour names start with different letters: the letter is drawn on the pixel, so colour is never the only clue.
export const PAL = [
  { id: 'W', name: 'White',  hex: '#FFFFFF' }, { id: 'B', name: 'Blue',   hex: '#2563EB' },
  { id: 'R', name: 'Red',    hex: '#DC2626' }, { id: 'Y', name: 'Yellow', hex: '#FACC15' },
  { id: 'G', name: 'Green',  hex: '#15803D' }, { id: 'O', name: 'Orange', hex: '#FB923C' },
  { id: 'P', name: 'Pink',   hex: '#F9A8D4' }, { id: 'N', name: 'Navy',   hex: '#1E3A8A' },
];
export const colour = id => PAL.find(c => c.id === id);
export const isDark = id => ['B', 'R', 'G', 'N'].includes(id);

// Each digit is a colour number: 0 is the background. size 4 pictures are for flipping bits, size 5 for drawing.
export const PICTURES = {
  one: [
    ['01010', '11111', '11111', '01110', '00100'],   // heart
    ['01010', '01010', '00000', '10001', '01110'],   // smile
    ['00100', '01110', '10101', '00100', '00100'],   // arrow
    ['00100', '01110', '11111', '01010', '01010'],   // house
    ['10001', '01010', '00100', '01010', '10001'],   // cross
  ],
  four: [
    ['0110', '1221', '0110', '0330'],   // flower
    ['0100', '0110', '2222', '3333'],   // boat
    ['0110', '1111', '2332', '2332'],   // house
    ['0110', '1211', '0330', '0330'],   // mushroom
    ['1111', '1212', '1111', '0330'],   // robot
  ],
  five: [
    ['01010', '12221', '01210', '00300', '03330'],   // flower
    ['00100', '00110', '00100', '22222', '33333'],   // boat
    ['00100', '01110', '11111', '02320', '02320'],   // house
    ['01110', '11111', '02220', '00200', '33333'],   // ice cream
  ],
};

// A picture question: its colours, the code for each colour (shuffled per student) and the colour of every pixel.
function pictureQ(set, depth, rnd) {
  const pic = pick(PICTURES[set], rnd);
  const strong = depth === 1 ? ['B', 'R', 'G', 'N'] : ['B', 'R', 'Y', 'G', 'O', 'P', 'N'];
  const n = 2 ** depth;
  const cols = ['W', ...shuffled(strong, rnd)].slice(0, n);
  const codes = depth === 1 ? ['0', '1'] : shuffled(range(0, n - 1), rnd).map(v => v.toString(2).padStart(depth, '0'));
  const colkey = cols.map((c, k) => ({ code: codes[k], col: c })).sort((a, b) => a.code.localeCompare(b.code));
  return { depth, colkey, grid: pic.map(r => [...r].map(d => cols[+d])) };
}
export const codeFor = (q, col) => q.colkey.find(k => k.col === col).code;
export const colFor = (q, code) => q.colkey.find(k => k.code === code)?.col;
export const rowCodes = q => q.grid.map(r => r.map(c => codeFor(q, c)));
// The code of pixel r, c from the student's flipped bits (a bit not touched yet is 0).
export const flippedCode = (q, d, r, c) => Array.from({ length: q.depth }, (_, b) => d.bits?.[`${r}_${c}_${b}`] || '0').join('');

// Settings of one picture: n × n pixels, each with `depth` bits.
export const fileBits = s => s.n * s.n * s.depth;

// ═══════════════ FULL COLOUR ═══════════════
export const MIXES = {
  one: [
    { id: 'red', name: 'pure red', rgb: [1, 0, 0] }, { id: 'green', name: 'pure green', rgb: [0, 1, 0] },
    { id: 'blue', name: 'pure blue', rgb: [0, 0, 1] },
  ],
  two: [
    { id: 'yellow', name: 'yellow', rgb: [1, 1, 0], tip: 'red and green' },
    { id: 'pink', name: 'bright pink', rgb: [1, 0, 1], tip: 'red and blue' },
    { id: 'turquoise', name: 'turquoise', rgb: [0, 1, 1], tip: 'green and blue' },
  ],
};
export const CHANNELS = ['Red', 'Green', 'Blue'];
export const byteFromBits = (d, k) => Array.from({ length: 8 }, (_, b) => d.bits?.[`${k}_${b}`] || '0').join('');
// Close enough counts: a byte near 255 is "on", one near 0 is "off" (the small bits hardly change the colour).
const channelOk = (n, on) => (on ? n >= 192 : n < 64);

// ═══════════════ LADDERS ═══════════════
// One question at a time, as in Lessons 1–4. keep: a wrong answer brings the same question back with the right answers
// kept, the wrong ones emptied and a hint; prove: after fixing it, one more like it. ext: a ★ extension after the
// task is passed. fold: the method box folds away.
export const LADDERS = {
  0: [
    { kind: 'ascii', set: 'guided', heads: true, guide: true, upper: true, help: 'Follow the example. The 1s are lit up for you: add their headings, then find the number in the ASCII table.' },
    { kind: 'ascii', set: 'letter', heads: true, upper: true, help: 'Now you find the 1s. Add up the headings that have a 1 under them, then find that number in the ASCII table.' },
    { kind: 'ascii', set: 'mixed', heads: true, keep: true, prove: true, help: 'Now small letters and punctuation too. Capitals matter: A is 65 but a is 97, so type each character exactly as it is in the table, capital or small.' },
    { kind: 'ascii', set: 'word', heads: true, upper: true, keep: true, prove: true, fold: true, help: 'Three codes make a word. Do one code at a time.' },
    { kind: 'encode', set: 'short', keep: true, ext: true, help: 'Now go the other way. Find each character in the ASCII table, then turn its number into 8 bits.' },
  ],
  1: [
    { kind: 'flip', set: 'one', depth: 1, keep: true, help: 'Every pixel has one bit. Tap a bit to flip it and watch your picture change. Make it match the target.' },
    { kind: 'flip', set: 'four', depth: 2, keep: true, help: 'Now every pixel has two bits, so there are four colours. Flip the bits to match the target.' },
    { kind: 'paint', set: 'five', depth: 2, keep: true, prove: true, fold: true, help: 'You are the computer now. Read the codes and draw the picture: pick a colour, then tap or drag over the pixels.' },
    { kind: 'pixcode', set: 'four', depth: 2, keep: true, prove: true, fold: true, help: 'Now turn a picture into binary. Each pixel has 2 bits: find its colour in the key and type its code. Your picture builds as you type.' },
  ],
  2: [
    { kind: 'depthplay', keep: true, help: 'Move the slider to each of its 4 stops (or tap 1, 2, 3, 4) and count the colours in the strip. It stops at 4 bits, so use the pattern for 5.' },
    // Broken down after the L5 lesson (Nick, 2026-12-07): count bits per pixel first, then see why a bit doubles the codes.
    { kind: 'bitcount', keep: true, prove: true, fold: true, help: 'Each box is one pixel. Count the boxes to get the pixels. Then count the 0s and 1s inside just ONE box: that is the bits per pixel.' },
    { kind: 'build', keep: true, fold: true, help: 'See why one more bit doubles the colours. Watch the first column being done, then do the same for the other 2-bit codes: copy it with a 0 in front, then with a 1 in front. Then count your codes.' },
    { kind: 'colours', keep: true, prove: true, fold: true, help: 'Go down the ladder. Each row has one more bit than the row above, so it has double the colours of the row above.' },
    { kind: 'codes', fold: true, help: 'Each box is one pixel. Count the bits in one box: that is the bit depth. Then work out the colours.' },
  ],
  3: [
    { kind: 'mix', set: 'one', keep: true, help: 'One pixel has three 8-bit codes: red, green and blue light. 11111111 is fully on, 00000000 is off. Flip bits and watch the pixel.' },
    { kind: 'mix', set: 'two', keep: true, help: 'Mix two colours of light. Try flipping the bit on the far left of a code, then the one on the far right. Which changes the colour more?' },
    { kind: 'rgb', given: 2, guide: true, ext: true, help: 'Follow the example. Two codes are done. The last one is split into two groups of 4 bits for you: use 8 4 2 1 on each group, then turn each number into a hex digit.' },
    { kind: 'rgb', given: 0, keep: true, fold: true, ext: true, help: 'Now all three codes. Each one is split into two groups of 4 bits: use 8 4 2 1 on each group, and the hex digits table for 10 to 15.' },
    { kind: 'rgb', given: 0, hard: true, keep: true, ext: true, help: 'The same, with any codes.' },
  ],
  4: [
    { kind: 'effect', keep: true, help: 'Play with the two sliders. Watch how good the picture looks and how big the file is, then fill in the table.' },
    { kind: 'order', help: 'Which file is smallest? Think about how many pixels there are and how many bits each one needs.' },
    { kind: 'why', fold: true, help: 'Drag the words into the gaps to explain why. Two words are not needed.' },
  ],
};
export const STEP_COUNT = Object.fromEntries(Object.entries(LADDERS).map(([t, steps]) => [t, steps.filter(st => !st.ext).length]));
export const isExtStep = (task, step) => !!LADDERS[task][step]?.ext;

const WORDS = {
  guided: [...'BDHP'],   // two 1s each: 64 + one more heading
  letter: [...'CFGJKLMNQRSTUVW'],
  word:   ['RAM', 'CPU', 'APP', 'NET', 'BUG', 'WEB', 'KEY', 'TAB', 'ZIP', 'BIT'],
  mixed:  ['Hi!', 'Go!', 'No!', 'Ok?', 'Yes', 'Wow', 'Bye', 'Me?'],
  short:  ['OK', 'GO', 'UP', 'NO', 'HI', 'ME'],
};
export const LAB_PIXELS = [4, 8, 16, 32, 64];
export const LAB_DEPTHS = [1, 2, 3, 4, 5, 6];

const EFFECTS = [
  { text: 'More pixels', quality: 'Better', size: 'Bigger' },
  { text: 'Fewer pixels', quality: 'Worse', size: 'Smaller' },
  { text: 'Higher bit depth', quality: 'Better', size: 'Bigger' },
  { text: 'Lower bit depth', quality: 'Worse', size: 'Smaller' },
];
const ORDERS = [
  [{ n: 8, depth: 1 }, { n: 8, depth: 4 }, { n: 32, depth: 4 }],
  [{ n: 8, depth: 2 }, { n: 16, depth: 2 }, { n: 16, depth: 5 }],
  [{ n: 16, depth: 1 }, { n: 32, depth: 1 }, { n: 32, depth: 4 }],
  [{ n: 8, depth: 3 }, { n: 32, depth: 3 }, { n: 32, depth: 6 }],
];
const ORDER_WORDS = ['Smallest', 'Middle', 'Biggest'];
const WHYS = [
  { id: 'depth', text: 'A higher bit depth gives every pixel more ___, so there are more ___ to choose from. The picture looks better, but the file is ___.',
    a: ['bits', 'colours', 'bigger'], extra: ['letters', 'smaller'] },
  { id: 'pixels', text: 'More pixels means the picture can show more ___. But every pixel needs its own binary ___, so the file is ___.',
    a: ['detail', 'code', 'bigger'], extra: ['sound', 'smaller'] },
  { id: 'small', text: 'A lower bit depth gives every pixel fewer ___. There are fewer ___ to choose from, so the picture looks worse, but the file is ___.',
    a: ['bits', 'colours', 'smaller'], extra: ['letters', 'bigger'] },
];

// Easy bytes: both hex digits the same, so students can check them at a glance.
const EASY = [0xFF, 0xCC, 0xAA, 0xBB, 0xDD, 0xEE, 0x99, 0x66, 0x33, 0x00];
const letterish = n => /[A-F]/.test(toHex(n));
const bin8 = ch => toBinary(ch.charCodeAt(0), 8);

// want: { part: [answer, shape] } for typed boxes; slots: { part: answer } for drag and drop.
function makeQuestion(task, step, s, rnd) {
  const base = { ...s, task: +task, step };
  const want = {};
  if (s.kind === 'ascii' || s.kind === 'encode') {
    const chars = [...pick(WORDS[s.set], rnd)];
    chars.forEach((ch, k) => {
      want['n' + k] = [String(ch.charCodeAt(0)), 'num'];
      if (s.kind === 'ascii') want['c' + k] = [ch, s.upper ? 'letter' : 'char'];
      else want['b' + k] = [bin8(ch), 'bits8'];
    });
    return { ...base, chars, codes: chars.map(bin8), want, key: chars.join('') };
  }
  if (['flip', 'paint', 'pixcode'].includes(s.kind)) {
    const p = pictureQ(s.set, s.depth, rnd);
    const q = { ...base, ...p, want, key: JSON.stringify(p) };
    if (s.kind === 'pixcode') rowCodes(q).forEach((r, k) => { want['r' + k] = [r.join(''), 'bits' + r.join('').length]; });
    return q;
  }
  if (s.kind === 'depthplay') {
    for (const d of [1, 2, 3, 4, 5]) want['d' + d] = [String(2 ** d), 'num'];
    return { ...base, depths: [1, 2, 3, 4, 5], want, key: 'depthplay' };
  }
  if (s.kind === 'bitcount') {
    // Three pictures, each with its own bit depth; pixels never equal bits, so the two can't be mixed up unnoticed.
    const ws = shuffled([1, 2, 3, 4, 5], rnd).slice(0, 3);
    const pics = ws.map((w, k) => {
      const n = pick([3, 4, 5].filter(x => x !== w), rnd);
      let codes;
      do codes = Array.from({ length: n }, () => toBinary(Math.floor(rnd() * 2 ** w), w));
      while (new Set(codes).size < Math.min(2, n));
      want['n' + k] = [String(n), 'num'];
      want['w' + k] = [String(w), 'num'];
      return { n, w, codes };
    });
    return { ...base, pics, want, key: pics.map(p => p.codes.join(' ')).join('|') };
  }
  if (s.kind === 'build') {
    const src = shuffled(['00', '01', '10', '11'], rnd);
    // The first column is done for them, step by step on screen, as the model (Nick, 2026-12-08: students stuck here).
    src.forEach((c, k) => { if (k) { want['z' + k] = ['0' + c, 'bits3']; want['o' + k] = ['1' + c, 'bits3']; } });
    want.col = ['8', 'num'];
    return { ...base, src, want, key: src.join() };
  }
  if (s.kind === 'colours') {
    // In order, so each row doubles the one above it (the step's ladder); which row is given varies.
    const depths = shuffled([2, 3, 4, 5], rnd).slice(0, 3).sort((a, b) => a - b);
    depths.forEach((d, k) => { want['c' + k] = [String(2 ** d), 'num']; });
    return { ...base, depths, want, key: depths.join() };
  }
  if (s.kind === 'codes') {
    const w = pick([2, 3, 4, 5], rnd);
    const codes = shuffled(range(0, 2 ** w - 1), rnd).slice(0, 4).map(v => toBinary(v, w));
    want.dep = [String(w), 'num'];
    want.col = [String(2 ** w), 'num'];
    return { ...base, w, codes, want, key: String(w) };
  }
  if (s.kind === 'mix') {
    const t = pick(MIXES[s.set], rnd);
    return { ...base, target: t, want, key: t.id };
  }
  if (s.kind === 'rgb') {
    let bytes;
    do {
      bytes = s.hard ? [0, 1, 2].map(() => 16 + Math.floor(rnd() * 240)) : shuffled(EASY, rnd).slice(0, 3);
    } while (!(s.given || s.hard ? bytes.every(letterish) : bytes.filter(letterish).length >= 2));
    const ask = s.given ? [Math.floor(rnd() * 3)] : [0, 1, 2];
    ask.forEach(k => { want['h' + k] = [toHex(bytes[k]), 'hex2']; });
    return { ...base, bytes, ask, want, key: bytes.join() };
  }
  if (s.kind === 'effect') {
    const rows = shuffled(EFFECTS, rnd);
    const slots = {};
    rows.forEach((r, k) => { slots['q' + k] = r.quality; slots['f' + k] = r.size; });
    return { ...base, rows, slots, want, key: 'effect' };
  }
  if (s.kind === 'order') {
    const set = pick(ORDERS, rnd);
    const items = shuffled(set.map((x, k) => ({ ...x, a: ORDER_WORDS[k] })), rnd);
    return { ...base, items, slots: Object.fromEntries(items.map((x, k) => ['s' + k, x.a])), want, key: String(ORDERS.indexOf(set)) };
  }
  const w = pick(WHYS, rnd);
  return { ...base, why: w, chips: shuffled([...w.a, ...w.extra], rnd), slots: Object.fromEntries(w.a.map((x, k) => ['s' + k, x])), want, key: w.id };
}

export function ladderQuestion(task, step, seed, retry = 0) {
  const s = LADDERS[task][step];
  // A new question is never the one the student has just had (when there is another one to give).
  const prev = retry > 0 ? ladderQuestion(task, step, seed, retry - 1).key : null;
  let q;
  for (let t = 0; t < 40; t++) {
    q = makeQuestion(task, step, s, seededRandom(`${seed}|L${task}|${step}|${retry}|${t}`));
    if (q.key !== prev) return q;
  }
  return q;
}

// ── Marking ──
// d = { txt, slots, bits, px }: typed boxes, drag and drop boxes, flipped bits, painted pixels.
function clean(text, shape) {
  const t = String(text ?? '');
  if (shape === 'char') return t.trim();
  if (shape === 'letter' || shape === 'hex2') return t.replace(/\s+/g, '').toUpperCase();
  const n = t.replace(/[\s,]+/g, '');
  return shape === 'num' && /^\d+$/.test(n) ? String(+n) : n;
}
function shapeOk(v, shape) {
  if (shape === 'num') return /^\d+$/.test(v);
  if (shape === 'char' || shape === 'letter') return [...v].length === 1;
  if (shape === 'hex2') return /^[0-9A-F]{2}$/.test(v);
  return new RegExp(`^[01]{${+shape.slice(4)}}$`).test(v);
}

export function checkLadder(q, d) {
  const results = {};
  for (const [k, [a, shape]] of Object.entries(q.want)) results[k] = clean(d.txt?.[k], shape) === a;
  for (const [k, a] of Object.entries(q.slots || {})) results[k] = d.slots?.[k] === a;
  if (q.kind === 'flip') q.grid.forEach((r, y) => r.forEach((c, x) => { results[`p${y}_${x}`] = colFor(q, flippedCode(q, d, y, x)) === c; }));
  if (q.kind === 'paint') q.grid.forEach((r, y) => r.forEach((c, x) => { results[`p${y}_${x}`] = d.px?.[`${y}_${x}`] === c; }));
  if (q.kind === 'mix') q.target.rgb.forEach((on, k) => { results['b' + k] = channelOk(toDenary(byteFromBits(d, k)), on); });
  return { ok: Object.values(results).every(Boolean), results };
}

// Answers in the wrong shape aren't marked wrong: the student is told what's missing and tries again.
const SHAPE_HINT = {
  num: 'Type a number in every number box first.', char: 'Type one character in every character box first.',
  letter: 'Type one letter in every letter box first.', hex2: 'Type two hex digits for each colour (0–9 or A–F), like B5.',
};
// Character boxes with the right letter in the wrong case (capital for small, or small for capital).
// These aren't marked wrong: the student gets a reminder and another go.
export function caseSlips(q, d) {
  return Object.entries(q.want).filter(([k, [a, shape]]) => {
    const v = clean(d.txt?.[k], shape);
    return shape === 'char' && v !== a && v.toLowerCase() === a.toLowerCase();
  }).map(([k]) => k);
}
export function shapeHint(q, d) {
  for (const [k, [a, shape]] of Object.entries(q.want)) {
    const v = clean(d.txt?.[k], shape);
    if (!shapeOk(v, shape)) return SHAPE_HINT[shape] || `Type ${shape.slice(4)} bits (1s and 0s) in every binary box first.`;
  }
  const slips = caseSlips(q, d);
  if (slips.length) {
    const which = slips.map(k => +k.slice(1) + 1).join(slips.length > 2 ? ', ' : ' and ');
    return `Capitals matter! Character ${which}: right letter, wrong case. A capital and a small letter have different codes `
      + "(A is 65, a is 97), so check the number in the ASCII table again. This one doesn't count as a wrong answer.";
  }
  if (Object.keys(q.slots || {}).some(k => !d.slots?.[k])) return 'Drag an answer into every box first.';
  if (q.kind === 'paint' && q.grid.some((r, y) => r.some((_, x) => !d.px?.[`${y}_${x}`]))) return 'Colour in every pixel first.';
  return '';
}

// The usual bit-depth mistake: bits × 2 (3 bits → 6) instead of doubling the colours each time.
export function timesTwoSlip(q, d) {
  if (q.kind !== 'colours') return 0;
  return q.depths.find((x, k) => x > 2 && clean(d?.txt?.['c' + k], 'num') === String(x * 2)) || 0;
}

// How to fix a question that comes back. Never the answer.
// Bits per pixel mixed up with pixels, or with every bit in the picture: 'pixels', 'total' or ''.
export function bitcountSlip(q, d) {
  if (q.kind !== 'bitcount') return '';
  const got = k => clean(d?.txt?.['w' + k], 'num');
  if (q.pics.some((p, k) => got(k) === String(p.n))) return 'pixels';
  if (q.pics.some((p, k) => got(k) === String(p.n * p.w))) return 'total';
  return '';
}

export function fixHint(q, d) {
  const slip = bitcountSlip(q, d);
  if (slip === 'total') return 'That is every bit in the whole picture. Bits per pixel means the bits in just ONE box.';
  if (slip === 'pixels') return 'That is how many pixels (boxes) there are. For bits per pixel, count the 0s and 1s inside one box.';
  const x = timesTwoSlip(q, d);
  if (x) return `Careful: ${x} bits is not ${x} × 2 = ${x * 2} colours. Find the row above, then double its colours. Do that for each row.`;
  return {
    ascii: 'Add up the headings with a 1 under them (128 64 32 16 8 4 2 1), then find that number in the ASCII table.',
    encode: 'Find the number in the ASCII table, then start at 128: does it fit? Write 1 and take it away, or write 0.',
    flip: 'The pixels with a red edge are the wrong colour. Find the colour you need in the key and copy its code.',
    paint: 'The wrong pixels are empty again. Read each code and find it in the key.',
    pixcode: 'Go along the row one pixel at a time: find its colour in the key and write its 2 bits. Check your picture against the one you are copying.',
    depthplay: 'Count the colours in the strip again. For 5 bits, double the 4-bit answer.',
    bitcount: 'Each box is one pixel: count the boxes for pixels. For bits per pixel, count the 0s and 1s in one box.',
    build: 'Do what the first column does: copy the 2-bit code above, with a 0 in front in the middle row and a 1 in front in the bottom row. Then count every code, the first column too.',
    colours: 'Find the row above the red box and double its colours. One more bit = double the colours.',
    mix: `11111111 turns a colour fully on and 00000000 turns it off.${q.target?.tip ? ` Mix ${q.target.tip}.` : ''}`,
    rgb: 'Split each code into two groups of 4 bits. Use 8 4 2 1 on each group, then turn 10–15 into A–F.',
    effect: 'Change one slider at a time. What happened to the picture, and what happened to the file size?',
  }[q.kind] || '';
}

export function workingFor(q) {
  if (q.kind === 'ascii') return q.chars.map((ch, k) => `${q.codes[k]} = ${ch.charCodeAt(0)} = ${ch}`).join('. ') + '.';
  if (q.kind === 'encode') return q.chars.map((ch, k) => `${ch} = ${ch.charCodeAt(0)} = ${q.codes[k]}`).join('. ') + '.';
  if (q.kind === 'flip') return 'You changed the picture just by changing its binary.';
  if (q.kind === 'paint') return 'That is what a computer does to show a picture: it reads each code and lights up a pixel.';
  if (q.kind === 'pixcode') return 'You turned a picture into binary.';
  if (q.kind === 'depthplay') return 'Every extra bit doubles the number of colours: 2, 4, 8, 16, 32.';
  if (q.kind === 'bitcount') return q.pics.map((p, k) => `Picture ${'ABC'[k]}: ${p.n} pixels, ${p.w} bit${p.w > 1 ? 's' : ''} per pixel`).join('. ') + '.';
  if (q.kind === 'build') return `0 in front: ${q.src.map(c => '0' + c).join(' ')}. 1 in front: ${q.src.map(c => '1' + c).join(' ')}. That is 8 codes, so 3 bits per pixel = 8 colours: double the 4 from 2 bits.`;
  if (q.kind === 'colours') return q.depths.map(d => `${d} bits = ${2 ** d} colours`).join('. ') + '.';
  if (q.kind === 'codes') return `Each code has ${q.w} bits, so the bit depth is ${q.w}. Doubling from 2 gives ${2 ** q.w} colours.`;
  if (q.kind === 'mix') return `${q.target.name[0].toUpperCase()}${q.target.name.slice(1)}: ${CHANNELS.map((c, k) => `${c.toLowerCase()} ${q.target.rgb[k] ? 'on' : 'off'}`).join(', ')}.`;
  if (q.kind === 'rgb') return q.ask.map(k => `${toBinary(q.bytes[k], 8)} = ${toHex(q.bytes[k])}`).join('. ') + `. The colour code is ${hexCode(q.bytes)}.`;
  if (q.kind === 'effect') return 'More pixels or a higher bit depth: better quality, but a bigger file.';
  if (q.kind === 'order') return 'More pixels, or more bits per pixel, means a bigger file.';
  let k = 0;
  return q.why.text.replace(/___/g, () => q.why.a[k++]);
}
export const hexCode = bytes => bytes.map(toHex).join('');

export function cooldownSeconds(wrongInARow) {
  return [5, 10, 15][Math.min(Math.max(wrongInARow, 1), 3) - 1];
}

// ═══════════════ PLENARY (Task 6) ═══════════════
export const PLENARY_LENGTH = 5;
export const PLENARY_POOL = [
  { id: 'ascii', q: 'What does ASCII do?', a: 'a', opts: [
    ['a', 'Gives codes for every character'], ['b', 'Turns a picture into lots of tiny pixels'],
    ['c', 'Makes a text file smaller to send'], ['d', 'Adds two binary numbers together']],
    why: 'ASCII is codes for every character, so text can be stored as 1s and 0s.' },
  { id: 'caps', q: 'Do A and a have the same ASCII code?', a: 'b', opts: [
    ['a', 'Yes, they are the same letter'], ['b', 'No, each one has its own code'],
    ['c', 'Yes, but only in a short message'], ['d', 'No, small letters have no code']],
    why: 'Every character has its own code: A is 65 and a is 97.' },
  { id: 'pixel', q: 'What is a pixel?', a: 'c', opts: [
    ['a', 'The whole picture on the screen'], ['b', 'The code for one letter in a message'],
    ['c', 'A tiny square of colour'], ['d', 'A colour made from three bits']],
    why: 'A pixel is a tiny square of colour, and each one has a binary code for its colour.' },
  { id: 'depth', q: 'What is bit depth?', a: 'd', opts: [
    ['a', 'The number of pixels in a picture'], ['b', 'The number of bits in a whole file'],
    ['c', 'The number of pictures in a file'], ['d', 'The number of bits per pixel']],
    why: 'Bit depth is bits per pixel. More bits means more colours.' },
  { id: 'extra', q: 'You add one more bit to every pixel. What happens to the number of colours?', a: 'a', opts: [
    ['a', 'It doubles'], ['b', 'It halves'], ['c', 'It goes up by 1'], ['d', 'It stays the same']],
    why: 'Every extra bit doubles the number of colours: 2, 4, 8, 16…' },
  // The lesson never says "byte": say "8-bit code" (Nick, 2026-12-04: the class hasn't been taught bytes).
  { id: 'size', q: 'What do more pixels do to a picture?', a: 'd', opts: [
    ['a', 'Worse quality, smaller file'], ['b', 'Better quality, smaller file'],
    ['c', 'Worse quality, bigger file'], ['d', 'Better quality, bigger file']],
    why: 'More pixels show more detail, but every pixel needs its own code, so the file is bigger.' },
];
export const plenaryQuestion = id => PLENARY_POOL.find(q => q.id === id);
export function optionOrder(item, seed, attempt) {
  return shuffled(item.opts.map(o => o[0]), seededRandom(`${seed}|${item.id}|${attempt}`));
}
// 3 key-idea questions, a character to decode and a bit depth to work out, shuffled.
export function drawPlenary(seed, attempt) {
  const rnd = seededRandom(`${seed}|plenary|${attempt}`);
  const mcq = shuffled(PLENARY_POOL.map(q => q.id), rnd).slice(0, 3).map(id => ({ type: 'mcq', id }));
  return shuffled([...mcq, { type: 'txt', n: pick(range(65, 90), rnd) }, { type: 'dep', n: pick(range(2, 5), rnd) }], rnd);
}

// ═══════════════ PIXEL RUSH (extension game, not scored) ═══════════════
// The game and its questions are shared by the whole unit (../data-rush.js); these are this lesson's settings.
// It builds over the unit: the first couple of minutes are this lesson only, then the earlier lessons join in, newest first.
export const RUSH = {
  name: 'Pixel Rush',
  key: 'y8_datarep_l5_pixel_rush',
  blurb: 'Text and image questions are coming at you, then the rest of the unit joins in.',
  ranks: ['Bit Flipper', 'Pixel Painter', 'Code Breaker', 'Colour Ninja', 'Pixel Legend', 'Pixel Boss'],
  levels: [
    { from: 0,  base: 100, path: 'Text and images', opener: ['dep', 'txt', 'cod'], mix: ['dep', 'cod', 'txt'] },
    { from: 8,  base: 120, path: '+ Logic gates', intro: 'Level 2: logic gates from last lesson join in',
      badge: ['logic', '🔌 Gates Join In', 'Reach Level 2, where logic gates join in'],
      mix: ['txt', 'dep', 'trio', 'col', 'sym', 'name'] },
    { from: 16, base: 150, path: '+ Hex', intro: 'Level 3: hex joins in',
      badge: ['hex', '🔣 Hex Joins In', 'Reach Level 3, where hex joins in'],
      mix: ['txt', 'cod', 'trio', 'nib2h:nibAny', 'h2nib:nibAny'] },
    { from: 24, base: 180, path: '+ Binary adding', intro: 'Level 4: binary adding joins in. Watch the carries!',
      mix: ['txt', 'cod', 'trio2', 'circ', 'b2h:anyLetter', 'add4:add4easy'] },
    { from: 32, base: 200, path: '+ Binary ↔ denary', intro: 'Level 5: binary ↔ denary joins in',
      mix: ['txt', 'dep', 'trio2', 'circ', 'h2b:anyLetter', 'add4:add4', 'b2d4:b2d4', 'd2b4:d2b4'] },
    { from: 40, base: 240, path: 'Everything, 8 bits', intro: 'Level 6: everything, 8 bits, and it speeds up',
      badge: ['unit', '🧩 Whole Unit', 'Reach Level 6: everything, in 8 bits'],
      mix: ['txt', 'rgb3', 'trio2', 'circ', 'b2h:anyLetter', 'h2b:anyLetter', 'add8:add8', 'b2d8:b2d8', 'd2b8:d2b8'] },
  ],
};

// ── Hover definitions ── [pattern, meaning]: plain words, 80 characters at most.
export const GLOSSARY = [
  ['ASCII', 'Codes for every character: each one has its own number and binary code.'],
  ['characters?', 'One letter, number, space or symbol, like A, 7 or !'],
  ['punctuation', 'Marks like ! ? , and full stops.'],
  ['bit depths?', 'Bits per pixel: the number of bits each pixel uses.'],
  ['pixels?', 'A tiny square of colour. Lots of them make a picture.'],
  ['hex', 'Short for hexadecimal: numbers written with the digits 0–9 and A–F.'],
  ['denary', 'The everyday number system, with the digits 0–9.'],
  ['binary', 'A number system with only two digits, 0 and 1. Computers use it.'],
  ['bits?', 'One binary digit: a 0 or a 1.'],
  ['file size', 'How much storage space a file takes up.'],
  ['quality', 'How good and clear the picture looks.'],
];
export function glossaryDef(word) {
  return GLOSSARY.find(([p]) => new RegExp(`^(?:${p})$`, 'i').test(word))?.[1];
}
// Questions that test what a word means, or that its meaning would answer: no definitions on these cards.
export const NO_GLOSS = ['ascii', 'caps', 'pixel', 'depth'];
