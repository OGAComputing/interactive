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
// Pixel Lab (free play) and Pixel Rush (game) are extensions, not scored. Pixel Rush starts with this lesson only,
// then brings in logic gates (L4), hex (L3), binary adding (L2) and binary ↔ denary (L1).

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

// ═══════════════ LOGIC GATES (Lesson 4, for Pixel Rush) ═══════════════
export const GATE_NAMES = ['AND', 'OR', 'NOT'];
export const arity = g => (g === 'NOT' ? 1 : 2);
export function gate(g, a, b) {
  if (g === 'AND') return a & b;
  if (g === 'OR') return a | b;
  if (g === 'NOT') return 1 - a;
  throw new Error('Unknown gate ' + g);
}
export const RULES = {
  AND: 'Output 1 only when both inputs are 1.',
  OR:  'Output 1 when the inputs have at least one 1.',
  NOT: 'One input. The output is the opposite of the input.',
};
// Every row of a truth table, in order: 2 inputs → 00, 01, 10, 11 (counting up in binary, A on the left).
export function inputRows(n) {
  return Array.from({ length: 1 << n }, (_, r) => Array.from({ length: n }, (_, k) => (r >> (n - 1 - k)) & 1));
}
export const gateColumn = g => inputRows(arity(g)).map(([a, b]) => gate(g, a, b)).join('');
export function tableWorking(g) {
  return inputRows(arity(g)).map(([a, b]) => (g === 'NOT' ? `NOT ${a} = ${1 - a}` : `${a} ${g} ${b} = ${gate(g, a, b)}`)).join(', ') + '.';
}

// Symbols and two-gate circuits, copied from Lesson 4 (the page draws them; 'sym' and 'circ' questions).
export const SHAPES = {
  AND: 'flat back, round front (a D shape)',
  OR:  'curved back, pointed front',
  NOT: 'a triangle with a small circle on its tip',
};
// Each slot is a gate box; its inputs are input letters or earlier slots, listed so every slot's inputs come first.
export const LAYOUTS = {
  notIn:  { inputs: ['A', 'B'],      slots: { g1: ['A'], g2: ['g1', 'B'] },      out: 'g2' },
  notOut: { inputs: ['A', 'B'],      slots: { g1: ['A', 'B'], g2: ['g1'] },      out: 'g2' },
  three:  { inputs: ['A', 'B', 'C'], slots: { g1: ['A', 'B'], g2: ['g1', 'C'] }, out: 'g2' },
};
const isSlot = src => /^g\d$/.test(src);
const envFor = (id, row) => Object.fromEntries(LAYOUTS[id].inputs.map((x, k) => [x, row[k]]));
function slotValues(id, build, env) {
  const vals = {};
  for (const [g, ins] of Object.entries(LAYOUTS[id].slots)) vals[g] = gate(build[g], ...ins.map(src => (isSlot(src) ? vals[src] : env[src])));
  return vals;
}
// One slot's value on every row (the output slot by default), e.g. '0100'.
export const circuitColumn = (id, build, slot = LAYOUTS[id].out) =>
  inputRows(LAYOUTS[id].inputs.length).map(r => slotValues(id, build, envFor(id, r))[slot]).join('');
// The circuit written out, with brackets round every inner gate: "(NOT A) AND B".
export function exprString(id, build, slot = LAYOUTS[id].out, top = true) {
  const ins = LAYOUTS[id].slots[slot];
  const part = src => (isSlot(src) ? exprString(id, build, src, false) : src);
  const s = ins.length === 1 ? `NOT ${part(ins[0])}` : `${part(ins[0])} ${build[slot]} ${part(ins[1])}`;
  return top ? s : `(${s})`;
}
// The last gate written with the first gate's output called P: "P AND B", "NOT P".
function outWithP(id, build) {
  const L = LAYOUTS[id], ins = L.slots[L.out];
  const part = src => (src === 'g1' ? 'P' : src);
  return ins.length === 1 ? `NOT ${part(ins[0])}` : `${part(ins[0])} ${build[L.out]} ${part(ins[1])}`;
}
function circWorking(item) {
  const { layout: id, build } = item;
  return `The first gate is ${build.g1} and the second is ${build.g2}, so Q = ${exprString(id, build)}. `
    + `P = ${exprString(id, build, 'g1')} gives ${circuitColumn(id, build, 'g1')}. Then Q = ${outWithP(id, build)} gives ${circuitColumn(id, build)}.`;
}

// ═══════════════ BINARY, HEX AND ADDING (Lessons 1–3, for Pixel Rush) ═══════════════
// Copied from the earlier pages (activities keep their own logic).
export const HEADINGS4 = [8, 4, 2, 1];
export const HEADINGS8 = [128, 64, 32, 16, 8, 4, 2, 1];
export const HEX_DIGITS = '0123456789ABCDEF';
export const toBinary = (n, width = 0) => n.toString(2).padStart(width, '0');
export const toDenary = bits => [...String(bits)].reduce((sum, b) => sum * 2 + (b === '1' ? 1 : 0), 0);
export const hexDigit = n => HEX_DIGITS[n];
export const toHex = n => hexDigit(n >> 4) + hexDigit(n & 15);
const hi = n => n >> 4;
const lo = n => n & 15;
export const cleanBits = s => String(s ?? '').replace(/\s+/g, '');
export const cleanNumber = s => String(s ?? '').trim();
export const cleanHex = s => String(s ?? '').replace(/\s+/g, '').toUpperCase();
export const isBits = s => /^[01]+$/.test(s);
export const isHex = s => /^[0-9A-F]+$/.test(s);
export const ones = n => toBinary(n).split('').filter(b => b === '1').length;

function nibbleSum(n) {
  const parts = HEADINGS4.filter(h => n & h);
  if (!parts.length) return '0';
  return parts.length === 1 ? `${parts[0]}` : `${parts.join(' + ')} = ${n}`;
}
function nibbleWorking(n) {
  const tail = n >= 10 ? `, and ${n} is ${hexDigit(n)} in hex` : `, which is ${n} in hex too`;
  return `${toBinary(n, 4)}: ${nibbleSum(n)}${tail}.`;
}
function b2hWorking(n) {
  const b = toBinary(n, 8);
  const one = k => `${toBinary(k, 4)} = ${nibbleSum(k)}${k >= 10 ? ` = ${hexDigit(k)}` : ''}`;
  return `Split into ${b.slice(0, 4)} ${b.slice(4)}. ${one(hi(n))}. ${one(lo(n))}. Join: ${toHex(n)}.`;
}
function h2bWorking(n) {
  const one = k => {
    const d = k >= 10 ? `${hexDigit(k)} = ${k}` : `${k}`;
    const parts = HEADINGS4.filter(h => k & h);
    return `${d} = ${parts.length ? parts.join(' + ') : '0'} → ${toBinary(k, 4)}`;
  };
  return `${one(hi(n))}. ${one(lo(n))}. Join: ${toBinary(n, 8)}.`;
}

export function addColumns(a, b, width) {
  const A = toBinary(a, width), B = toBinary(b, width);
  const cols = new Array(width);
  let c = 0;
  for (let k = width - 1; k >= 0; k--) {
    const x = +A[k], y = +B[k], s = x + y + c;
    cols[k] = { x, y, c, write: s % 2 };
    c = s >> 1;
  }
  return { A, B, cols, final: c };
}
export const carryCount = (a, b, width) => {
  const r = addColumns(a, b, width);
  return r.cols.filter(col => col.c).length + r.final;
};
export const addAnswer = (a, b, width) => toBinary(a + b, a + b >= 1 << width ? width + 1 : width);
function addWorking(a, b, width) {
  const r = addColumns(a, b, width);
  const steps = [];
  for (let k = width - 1; k >= 0; k--) {
    const { x, y, c } = r.cols[k], s = x + y + c;
    const sum = `${[x, y, ...(c ? [c] : [])].join(' + ')} = ${s}`;
    steps.push(`${k === width - 1 ? 'Right column' : 'Next'}: ${sum}: write ${s % 2}${s >= 2 ? ', carry 1' : ''}`);
  }
  const fin = r.final ? ' The final carry becomes a new bit on the left.' : '';
  return `${steps.join('. ')}.${fin} Answer: ${addAnswer(a, b, width)} (${a} + ${b} = ${a + b}).`;
}
function b2dWorking(n, width) {
  const bits = toBinary(n, width);
  const used = (width === 8 ? HEADINGS8 : HEADINGS4).filter((_, k) => bits[k] === '1');
  return `${bits} has a 1 under ${used.join(', ')}. ${used.join(' + ')} = ${n}.`;
}
function d2bWorking(n, width) {
  let left = n;
  const steps = (width === 8 ? HEADINGS8 : HEADINGS4).map(h => {
    if (h <= left) { left -= h; return `${h} fits: 1, ${left} left`; }
    return `${h} doesn't fit: 0`;
  });
  return `${n}: ${steps.join('. ')}. So ${n} = ${toBinary(n, width)}.`;
}

// ═══════════════ TYPED QUESTIONS (Pixel Rush, and two in the plenary) ═══════════════
// This lesson: 'txt' ASCII code → letter, 'dep' bit depth → colours, 'cod' pixel codes → colours, 'rgb3' three bytes → hex.
// Logic: 'trio' three one-gate sums, 'trio2' two-gate sums, 'col' a gate's output column, 'name' which gate made it,
// 'sym' name the gate from its symbol, 'circ' a two-gate circuit drawn with symbols only: Q for each row.
// Hex: 'nib2h', 'h2nib', 'b2h', 'h2b'. Adding: 'add4', 'add8'. Denary: 'b2d4', 'b2d8', 'd2b4', 'd2b8'.
export const isNew = t => ['txt', 'dep', 'cod', 'rgb3'].includes(t);
export const isLogic = t => ['trio', 'trio2', 'col', 'name', 'sym', 'circ'].includes(t);
export const typeWidth = t => (t === 'nib2h' || t === 'h2nib' || t.endsWith('4') ? 4 : 8);
const isAdd = t => t.startsWith('add');

// One logic sum: { f: 'g', g, a, b } a single gate; 'notOf' NOT (a g b); 'notIn' (NOT a) g b; 'two' (a g b) g2 c.
export function sumValue(s) {
  if (s.f === 'g') return gate(s.g, s.a, s.b);
  if (s.f === 'notOf') return 1 - gate(s.g, s.a, s.b);
  if (s.f === 'notIn') return gate(s.g, 1 - s.a, s.b);
  return gate(s.g2, gate(s.g, s.a, s.b), s.c);
}
export function sumText(s) {
  if (s.f === 'g') return s.g === 'NOT' ? `NOT ${s.a}` : `${s.a} ${s.g} ${s.b}`;
  if (s.f === 'notOf') return `NOT (${s.a} ${s.g} ${s.b})`;
  if (s.f === 'notIn') return `(NOT ${s.a}) ${s.g} ${s.b}`;
  return `(${s.a} ${s.g} ${s.b}) ${s.g2} ${s.c}`;
}
function sumWorking(s) {
  const v = sumValue(s);
  if (s.f === 'g') return `${sumText(s)} = ${v}`;
  if (s.f === 'notOf') { const i = gate(s.g, s.a, s.b); return `${s.a} ${s.g} ${s.b} = ${i}, NOT ${i} = ${v}`; }
  if (s.f === 'notIn') return `NOT ${s.a} = ${1 - s.a}, ${1 - s.a} ${s.g} ${s.b} = ${v}`;
  const i = gate(s.g, s.a, s.b);
  return `${s.a} ${s.g} ${s.b} = ${i}, ${i} ${s.g2} ${s.c} = ${v}`;
}

export function itemAnswer(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'txt') return String.fromCharCode(item.n);
  if (t === 'dep' || t === 'cod') return String(2 ** item.n);
  if (t === 'rgb3') return hexCode(item.bytes);
  if (t.startsWith('trio')) return item.sums.map(sumValue).join('');
  if (t === 'col') return gateColumn(item.g);
  if (t === 'circ') return circuitColumn(item.layout, item.build);
  if (t === 'name' || t === 'sym') return item.g;
  if (t === 'b2h') return toHex(item.n);
  if (t === 'nib2h') return hexDigit(item.n);
  if (isAdd(t)) return addAnswer(item.a, item.b, w);
  if (t.startsWith('b2d')) return String(item.n);
  return toBinary(item.n, w);   // h2b, h2nib, d2b
}
export function itemShown(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'txt') return toBinary(item.n, 8);
  if (t === 'dep') return `${item.n} bit${item.n > 1 ? 's' : ''} per pixel`;
  if (t === 'cod') return item.codes.join(' ');
  if (t === 'rgb3') return item.bytes.map(b => toBinary(b, 8)).join(' ');
  if (t.startsWith('trio')) return item.sums.map(sumText).join('  ·  ');
  if (t === 'col') return item.g === 'NOT' ? 'NOT A' : `A ${item.g} B`;
  if (t === 'name') return `Q = ${gateColumn(item.g)}`;
  if (t === 'circ') return exprString(item.layout, item.build);
  if (t === 'sym') return `Symbol: ${SHAPES[item.g]}`;
  if (t === 'h2b') return toHex(item.n);
  if (t === 'h2nib') return hexDigit(item.n);
  if (isAdd(t)) return `${toBinary(item.a, w)} + ${toBinary(item.b, w)}`;
  if (t.startsWith('d2b')) return String(item.n);
  return toBinary(item.n, w);   // b2h, nib2h, b2d
}
export const textType = t => ['txt', 'rgb3', 'b2h', 'nib2h', 'name', 'sym'].includes(t);
export function itemRows(item) {
  if (item.type === 'col' || item.type === 'name') return inputRows(arity(item.g));
  if (item.type === 'circ') return inputRows(LAYOUTS[item.layout].inputs.length);
  return null;
}

// 'ok' | 'wrong' | 'format'. A wrongly shaped answer isn't marked wrong.
export function checkTyped(item, text) {
  const t = item.type, want = itemAnswer(item);
  const v = String(text ?? '').replace(/[\s,#]+/g, '').toUpperCase();
  const is = re => (!re.test(v) ? 'format' : v === want ? 'ok' : 'wrong');
  if (t === 'txt') return is(/^[A-Z]$/);
  if (t === 'name' || t === 'sym') return is(/^(AND|OR|NOT)$/);
  if (t === 'b2h' || t === 'nib2h' || t === 'rgb3') return is(new RegExp(`^[0-9A-F]{${want.length}}$`));
  if (t === 'dep' || t === 'cod' || t.startsWith('b2d')) return !/^\d+$/.test(v) ? 'format' : String(+v) === want ? 'ok' : 'wrong';
  if (isAdd(t)) {
    const w = typeWidth(t);
    if (!isBits(v) || v.length < w || v.length > w + 1) return 'format';
    return toDenary(v) === item.a + item.b ? 'ok' : 'wrong';
  }
  return is(new RegExp(`^[01]{${want.length}}$`));
}

export function formatHint(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'txt') return 'Type one letter, A to Z.';
  if (t === 'dep' || t === 'cod' || t.startsWith('b2d')) return 'Type a number, using the digits 0–9.';
  if (t === 'rgb3') return 'Type 6 hex digits, two for each colour, like FF8800.';
  if (t.startsWith('trio')) return 'Type 3 bits, one answer for each sum, left to right, like 101.';
  if (t === 'col' || t === 'circ') return `Type ${itemAnswer(item).length} bits: the output for each row, top to bottom.`;
  if (t === 'name' || t === 'sym') return 'Type the gate\'s name: AND, OR or NOT.';
  if (t === 'b2h') return 'Type two hex digits, one for each group of 4 bits (0–9 or A–F), like B5.';
  if (t === 'nib2h') return 'Type one hex digit: 0–9 or A–F.';
  if (isAdd(t)) return `Type the answer in bits (1s and 0s): ${w} bits, or ${w + 1} if there is a final carry.`;
  return `Type exactly ${itemAnswer(item).length} bits (1s and 0s), leading 0s included.`;
}

export function itemWorking(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'txt') return `${b2dWorking(item.n, 8)} In the ASCII table, ${item.n} is ${itemAnswer(item)}.`;
  if (t === 'dep' || t === 'cod') {
    const steps = range(1, item.n).map(k => 2 ** k).join(', ');
    return `${t === 'cod' ? `Each code has ${item.n} bits. ` : ''}Double for every bit: ${steps}.`;
  }
  if (t === 'rgb3') return item.bytes.map(b => `${toBinary(b, 8)} = ${toHex(b)}`).join('. ') + '.';
  if (t.startsWith('trio')) return item.sums.map(sumWorking).join('. ') + '.';
  if (t === 'col') return `${item.g}: ${RULES[item.g]} ${tableWorking(item.g)}`;
  if (t === 'name') return `${gateColumn(item.g)} is ${item.g}: ${RULES[item.g]}`;
  if (t === 'sym') return `${item.g}: ${SHAPES[item.g]}. ${RULES[item.g]}`;
  if (t === 'circ') return circWorking(item);
  if (t === 'b2h') return b2hWorking(item.n);
  if (t === 'h2b') return h2bWorking(item.n);
  if (t === 'nib2h') return nibbleWorking(item.n);
  if (isAdd(t)) return addWorking(item.a, item.b, w);
  if (t.startsWith('b2d')) return b2dWorking(item.n, w);
  if (t.startsWith('d2b')) return d2bWorking(item.n, w);
  const parts = HEADINGS4.filter(h => item.n & h);
  return `${item.n >= 10 ? `${hexDigit(item.n)} = ${item.n} = ` : `${item.n} = `}${parts.length ? parts.join(' + ') : '0'} → ${toBinary(item.n, 4)}.`;
}

// ═══════════════ PIXEL RUSH (extension game, not scored) ═══════════════
// Builds over the unit: the first couple of minutes are this lesson only, then the earlier lessons join in, newest first.
const pairs = (as, bs, keep) => as.flatMap(a => bs.filter(b => keep(a, b)).map(b => [a, b]));
const n4 = range(1, 15);
const busy4 = (a, b) => ones(a) + ones(b) >= 3;
const letterByte = n => lo(n) > 0 && (hi(n) >= 10 || lo(n) >= 10);
export const GAME_POOLS = {
  nibAny:    range(1, 15),
  anyLetter: range(16, 255).filter(letterByte),
  add4easy:  pairs(n4, n4, (a, b) => busy4(a, b) && a + b <= 15 && carryCount(a, b, 4) <= 1),
  add4:      pairs(n4, n4, (a, b) => busy4(a, b) && carryCount(a, b, 4) >= 2),
  add8:      pairs(range(20, 230), range(20, 230), (a, b) =>
               a + b <= 255 && ones(a) >= 3 && ones(b) >= 3 && carryCount(a, b, 8) >= 2 && carryCount(a, b, 8) <= 4),
  b2d4:      range(3, 15).filter(n => ones(n) >= 2),
  d2b4:      range(5, 14).filter(n => ones(n) >= 2),
  b2d8:      range(33, 120).filter(n => ones(n) >= 3 && ones(n) <= 5),
  d2b8:      range(20, 120).filter(n => ones(n) >= 3 && ones(n) <= 5),
};

// Seconds per question type.
export const TYPE_TIME = {
  dep: 18, cod: 22, txt: 45, rgb3: 75,
  sym: 12, name: 15, trio: 20, col: 20, trio2: 30, circ: 40,
  nib2h: 20, h2nib: 25, b2d4: 25, d2b4: 30, add4: 35,
  b2h: 35, h2b: 40, b2d8: 45, d2b8: 50, add8: 60,
};
export const GAME_LEVELS = [
  { from: 0,  name: 'Level 1', base: 100, opener: ['dep', 'txt', 'cod'], mix: ['dep', 'cod', 'txt'] },
  { from: 8,  name: 'Level 2', base: 120, intro: 'Level 2: logic gates from last lesson join in',
    mix: ['txt', 'dep', 'trio', 'col', 'sym', 'name'] },
  { from: 16, name: 'Level 3', base: 150, intro: 'Level 3: hex joins in',
    mix: ['txt', 'cod', 'trio', 'nib2h:nibAny', 'h2nib:nibAny'] },
  { from: 24, name: 'Level 4', base: 180, intro: 'Level 4: binary adding joins in. Watch the carries!',
    mix: ['txt', 'cod', 'trio2', 'circ', 'b2h:anyLetter', 'add4:add4easy'] },
  { from: 32, name: 'Level 5', base: 200, intro: 'Level 5: binary ↔ denary joins in',
    mix: ['txt', 'dep', 'trio2', 'circ', 'h2b:anyLetter', 'add4:add4', 'b2d4:b2d4', 'd2b4:d2b4'] },
  { from: 40, name: 'Level 6', base: 240, intro: 'Level 6: everything, 8 bits, and it speeds up',
    mix: ['txt', 'rgb3', 'trio2', 'circ', 'b2h:anyLetter', 'h2b:anyLetter', 'add8:add8', 'b2d8:b2d8', 'd2b8:d2b8'] },
];
export const GAME_LIVES = 3;

export function gameLevel(i) {
  let lvl = GAME_LEVELS[0];
  for (const l of GAME_LEVELS) if (i >= l.from) lvl = l;
  return lvl;
}

// Seconds for question i of this type. At the last level the time shrinks by 8% every 5 questions, to 60% at most.
export function gameTime(i, type) {
  const lvl = gameLevel(i), t = TYPE_TIME[type];
  if (lvl !== GAME_LEVELS.at(-1)) return t;
  return Math.round(t * Math.max(0.6, 1 - 0.08 * Math.floor((i - lvl.from) / 5)));
}

const bitPick = rnd => (rnd() < 0.5 ? 0 : 1);
function oneSum(rnd, two) {
  if (!two) {
    const g = pick(GATE_NAMES, rnd);
    return { f: 'g', g, a: bitPick(rnd), b: bitPick(rnd) };
  }
  return { f: pick(['notOf', 'notIn', 'two'], rnd), g: pick(['AND', 'OR'], rnd), g2: pick(['AND', 'OR'], rnd),
    a: bitPick(rnd), b: bitPick(rnd), c: bitPick(rnd) };
}
function typedItem(type, rnd) {
  if (type === 'txt') return { type, n: pick(range(65, 90), rnd) };
  if (type === 'dep') return { type, n: pick(range(1, 5), rnd) };   // 5 bits at most: Y8 doubling stays easy
  if (type === 'cod') {
    const n = pick(range(2, 5), rnd);
    return { type, n, codes: shuffled(range(0, 2 ** n - 1), rnd).slice(0, 4).map(v => toBinary(v, n)) };
  }
  if (type === 'rgb3') return { type, bytes: shuffled(EASY.slice(0, 6), rnd).slice(0, 3) };
  if (type.startsWith('trio')) {
    // Not all three answers the same, so "000" or "111" never works as a guess.
    for (;;) {
      const sums = [0, 1, 2].map(() => oneSum(rnd, type === 'trio2'));
      if (new Set(sums.map(sumValue)).size > 1) return { type, sums };
    }
  }
  if (type === 'circ') {
    const layout = pick(Object.keys(LAYOUTS), rnd);
    const build = Object.fromEntries(Object.entries(LAYOUTS[layout].slots).map(([g, ins]) => [g, ins.length === 1 ? 'NOT' : pick(['AND', 'OR'], rnd)]));
    return { type, layout, build };
  }
  return { type, g: pick(GATE_NAMES, rnd) };   // col, name, sym
}

function rawQ(seed, i, salt) {
  const lvl = gameLevel(i);
  const rnd = seededRandom(`${seed}|rush|${i}|${salt}`);
  const entry = lvl.opener && i - lvl.from < lvl.opener.length ? lvl.opener[i - lvl.from] : pick(lvl.mix, rnd);
  const [type, pool] = entry.split(':');
  let q;
  if (isNew(type) || isLogic(type)) q = typedItem(type, rnd);
  else {
    const v = pick(GAME_POOLS[pool], rnd);
    q = Array.isArray(v) ? { type, a: v[0], b: v[1], n: v[0] + v[1] } : { type, n: v };
  }
  return { i, ...q, level: lvl.name, time: gameTime(i, type) };
}

// Question i of a run. The same seed (a class code) always gives the same questions;
// two in a row are never the same kind of question.
export function gameQuestion(seed, i) {
  let prev = null;
  for (let k = 0; k <= i; k++) {
    for (let salt = 0; ; salt++) {
      const q = rawQ(seed, k, salt);
      if (!prev || q.type !== prev.type) { prev = q; break; }
    }
  }
  return prev;
}

// Streak multiplier: x1, then x2 from 3 in a row, x3 from 6, x4 from 10.
export function multiplier(streak) {
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

// A right answer: the level's base points plus a speed bonus (up to the base again,
// in proportion to the time left), times the streak multiplier.
export function gamePoints(i, secondsLeft, limit, streak) {
  const { base } = gameLevel(i);
  const speed = Math.round(base * Math.max(0, Math.min(1, secondsLeft / limit)));
  return (base + speed) * multiplier(streak);
}

export const RANKS = [
  [0, 'Trainee'], [1000, 'Bit Flipper'], [3000, 'Pixel Painter'], [6000, 'Code Breaker'],
  [12000, 'Colour Ninja'], [25000, 'Pixel Legend'], [50000, 'Pixel Boss'],
];

export function rankFor(score) {
  let r = RANKS[0][1];
  for (const [min, name] of RANKS) if (score >= min) r = name;
  return r;
}

export const GAME_BADGES = [
  ['first',    '🎖 First Run',     'Finish a run'],
  ['streak5',  '🔥 On a Roll',     '5 right in a row'],
  ['streak10', '⚡ Unstoppable',   '10 right in a row'],
  ['logic',    '🔌 Gates Join In', 'Reach Level 2, where logic gates join in'],
  ['hex',      '🔣 Hex Joins In',  'Reach Level 3, where hex joins in'],
  ['unit',     '🧩 Whole Unit',    'Reach Level 6: everything, in 8 bits'],
  ['speed',    '🏎 Lightning',     '5 right in under 5 seconds each, in one run'],
  ['perfect',  '💎 Flawless 20',   'The first 20 questions all right'],
  ['score10k', '🏛 10,000 Club',   '10,000+ points in one run'],
];

// run = { played, maxStreak, fast, perfect, score }: the badges this run earned.
export function runBadges(run) {
  return {
    first: true,
    streak5: run.maxStreak >= 5,
    streak10: run.maxStreak >= 10,
    logic: run.played > GAME_LEVELS[1].from,
    hex: run.played > GAME_LEVELS[2].from,
    unit: run.played > GAME_LEVELS[5].from,
    speed: run.fast >= 5,
    perfect: run.played >= 20 && run.perfect,
    score10k: run.score >= 10000,
  };
}

// A class challenge code: letters and digits only, upper case, at most 8.
export const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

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
