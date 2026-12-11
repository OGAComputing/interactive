// ═══════════════ DATA RUSH: QUESTIONS AND SCORING ═══════════════
// The one question bank behind every Y8 Data Representation Rush game (Carry Rush L2, Hex Rush L3,
// Logic Rush L4, Pixel Rush L5, Sound Rush L6). Pure functions, no DOM: tested by data-rush-questions.test.js.
// The game itself (screens, input, saving, the Live view) is data-rush.js.
//
// Each lesson's checkers.js exports RUSH = { name, key, blurb, ranks, levels }, and the page passes it to mountRush().
// levels: [{ from, base, mix, opener?, intro?, badge?, path?, time? }]
//   from    the first question (0-based) at this level        base   points for a right answer, before bonuses
//   mix     'type' or 'type:pool' entries, one picked at random per question (listed twice = twice as often)
//   opener  entries asked in this order at the start of the level, before the mix
//   intro   the toast when the level starts                    badge  [id, name, how]: earned by reaching it
//   path    its chip in the menu's "how a run builds up" row   time   seconds for every question (else TYPE_TIME)

// ── Random numbers (seeded, so the same seed always gives the same run) ──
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

// ═══════════════ BINARY, HEX AND DENARY (Lessons 1 and 3) ═══════════════
export const HEADINGS4 = [8, 4, 2, 1];
export const HEADINGS8 = [128, 64, 32, 16, 8, 4, 2, 1];
export const HEX_DIGITS = '0123456789ABCDEF';
export const toBinary = (n, width = 0) => n.toString(2).padStart(width, '0');
export const toDenary = bits => [...String(bits)].reduce((sum, b) => sum * 2 + (b === '1' ? 1 : 0), 0);
export const hexDigit = n => HEX_DIGITS[n];
export const toHex = n => hexDigit(n >> 4) + hexDigit(n & 15);
const hi = n => n >> 4;
const lo = n => n & 15;
export const ones = n => toBinary(n).split('').filter(b => b === '1').length;
const isBits = s => /^[01]+$/.test(s);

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
function h2nibWorking(n) {
  const parts = HEADINGS4.filter(h => n & h);
  return `${n >= 10 ? `${hexDigit(n)} = ${n} = ` : `${n} = `}${parts.length ? parts.join(' + ') : '0'} → ${toBinary(n, 4)}.`;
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

// ═══════════════ BINARY ADDING (Lesson 2) ═══════════════
// carryIn[k]: the carry written above column k (from the column on its right). final: the carry out of the left column.
export function addColumns(a, b, width) {
  const A = toBinary(a, width), B = toBinary(b, width);
  const carryIn = new Array(width).fill(0);
  const cols = new Array(width);
  let c = 0;
  for (let k = width - 1; k >= 0; k--) {
    const x = +A[k], y = +B[k], s = x + y + c;
    carryIn[k] = c;
    cols[k] = { x, y, c, write: s % 2 };
    c = s >> 1;
  }
  return { A, B, carryIn, cols, final: c };
}
// Carries made while adding (the final carry included).
export const carryCount = (a, b, width) => {
  const r = addColumns(a, b, width);
  return r.carryIn.filter(Boolean).length + r.final;
};
// A column where 1 + 1 + carry 1 = 1, carry 1.
export const hasTriple = (a, b, width) => addColumns(a, b, width).cols.some(col => col.x + col.y + col.c === 3);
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

// ═══════════════ LOGIC GATES (Lesson 4) ═══════════════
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
export const SHAPES = {
  AND: 'flat back, round front (a D shape)',
  OR:  'curved back, pointed front',
  NOT: 'a triangle with a small circle on its tip',
};
// Every row of a truth table, in order: 2 inputs → 00, 01, 10, 11 (counting up in binary, A on the left).
export function inputRows(n) {
  return Array.from({ length: 1 << n }, (_, r) => Array.from({ length: n }, (_, k) => (r >> (n - 1 - k)) & 1));
}
export const gateColumn = g => inputRows(arity(g)).map(([a, b]) => gate(g, a, b)).join('');
function tableWorking(g) {
  return inputRows(arity(g)).map(([a, b]) => (g === 'NOT' ? `NOT ${a} = ${1 - a}` : `${a} ${g} ${b} = ${gate(g, a, b)}`)).join(', ') + '.';
}
// Two-gate circuits. Each slot is a gate box; its inputs are input letters or earlier slots.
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
function circWorking(item, named) {
  const { layout: id, build } = item;
  const names = named ? `The first gate is ${build.g1} and the second is ${build.g2}, so Q = ${exprString(id, build)}. ` : '';
  return `${names}P = ${exprString(id, build, 'g1')} gives ${circuitColumn(id, build, 'g1')}. Then Q = ${outWithP(id, build)} gives ${circuitColumn(id, build)}.`;
}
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

// ═══════════════ TEXT, IMAGES AND SOUND (Lessons 5 and 6) ═══════════════
// Easy bytes for a colour code: both hex digits the same.
const EASY = [0xFF, 0xCC, 0xAA, 0xBB, 0xDD, 0xEE, 0x99, 0x66, 0x33, 0x00];
export const hexCode = bytes => bytes.map(toHex).join('');
// File size questions: [the change, answer].
export const EFF_ITEMS = [
  ['Higher sample rate', 'BIGGER'], ['Lower sample rate', 'SMALLER'],
  ['Higher bit depth', 'BIGGER'], ['Lower bit depth', 'SMALLER'],
  ['More samples per second', 'BIGGER'], ['Fewer bits per sample', 'SMALLER'],
];

// Pictures, as in Lesson 5's Task 2: the same pictures and colours. Each digit is a colour number, 0 the background.
// Colour names start with different letters: the letter is drawn on each pixel, so colour is never the only clue.
export const PX_PAL = {
  W: ['White', '#FFFFFF'], B: ['Blue', '#2563EB'], R: ['Red', '#DC2626'], Y: ['Yellow', '#FACC15'],
  G: ['Green', '#15803D'], O: ['Orange', '#FB923C'], P: ['Pink', '#F9A8D4'], N: ['Navy', '#1E3A8A'],
};
export const pxDark = id => 'BRGN'.includes(id);
const PICS = {
  1: [   // 1 bit per pixel: 5 × 5
    ['01010', '11111', '11111', '01110', '00100'], ['01010', '01010', '00000', '10001', '01110'],
    ['00100', '01110', '10101', '00100', '00100'], ['00100', '01110', '11111', '01010', '01010'],
    ['10001', '01010', '00100', '01010', '10001'],
  ],
  2: [   // 2 bits per pixel: 4 × 4, every one uses all four colours
    ['0110', '1221', '0110', '0330'], ['0100', '0110', '2222', '3333'], ['0110', '1111', '2332', '2332'],
    ['0110', '1211', '0330', '0330'], ['1111', '1212', '1111', '0330'],
  ],
};
// A picture, its key (the code for each colour, shuffled, sorted by code) and the colour of every pixel.
function pictureItem(depth, rnd) {
  const pic = pick(PICS[depth], rnd);
  const strong = depth === 1 ? ['B', 'R', 'G', 'N'] : ['B', 'R', 'Y', 'G', 'O', 'P', 'N'];
  const cols = ['W', ...shuffled(strong, rnd)].slice(0, 2 ** depth);
  const codes = depth === 1 ? ['0', '1'] : shuffled(range(0, 3), rnd).map(v => toBinary(v, 2));
  const key = cols.map((col, k) => ({ col, code: codes[k] })).sort((a, b) => a.code.localeCompare(b.code));
  return { depth, key, grid: pic.map(r => [...r].map(d => cols[+d])) };
}
export const pxCodeOf = (item, col) => item.key.find(k => k.col === col).code;
const rowCodes = (item, y) => item.grid[y].map(c => pxCodeOf(item, c));
const rowLetters = (grid, y) => grid[y].join(' ');

// ═══════════════ QUESTION TYPES ═══════════════
// Binary ↔ denary (L1): 'b2d4', 'b2d8', 'd2b4', 'd2b8'. Adding (L2): 'add4', 'add6', 'add8' (answered in columns).
// Hex (L3): 'nib2h', 'h2nib', 'b2h', 'h2b'.
// Logic (L4): 'trio' three one-gate sums, 'trio2' three two-gate sums, 'col' a gate's output column,
//   'col2' a two-gate circuit's column (written out), 'name' which gate made a column, 'sym' name the gate
//   from its symbol, 'circ' a two-gate circuit drawn with symbols only: Q for each row.
// Text and images (L5): 'txt' ASCII code → letter, 'dep' bit depth → colours, 'cod' pixel codes → colours, 'rgb3' → hex,
//   'pix' a picture's marked row → its binary, 'pdec' a picture's codes → which of 3 pictures (drawn, with a key).
// Sound (L6): 'lev' bit depth → heights, 'smp' a 3-bit sample → its height, 'eff' a change → bigger or smaller file.
export const TYPES = ['b2d4', 'b2d8', 'd2b4', 'd2b8', 'add4', 'add6', 'add8', 'nib2h', 'h2nib', 'b2h', 'h2b',
  'trio', 'trio2', 'col', 'col2', 'name', 'sym', 'circ', 'txt', 'dep', 'cod', 'rgb3', 'pix', 'pdec', 'lev', 'smp', 'eff'];
export const isLogic = t => ['trio', 'trio2', 'col', 'col2', 'name', 'sym', 'circ'].includes(t);
export const isAdd = t => t.startsWith('add');
export const typeWidth = t => (t === 'nib2h' || t === 'h2nib' || t.endsWith('4') ? 4 : t.endsWith('6') ? 6 : 8);

// How the student answers: 'choice' (one button per answer), 'sum' (the columns of the sum) or 'typed'.
export const answerMode = t => (['name', 'sym', 'eff', 'pdec'].includes(t) ? 'choice' : isAdd(t) ? 'sum' : 'typed');
// The buttons of a 'choice' question: [value, label].
export function choices(item) {
  if (item.type === 'eff') return [['BIGGER', 'Bigger'], ['SMALLER', 'Smaller']];
  if (item.type === 'pdec') return [...'ABC'].map(v => [v, 'Picture ' + v]);
  return GATE_NAMES.map(g => [g, g]);
}
// Typed answers with letters in them (the rest get a number keypad on a tablet).
export const textType = t => ['txt', 'rgb3', 'b2h', 'nib2h'].includes(t);

// The question, above what is shown.
export const ASK = {
  b2d4:  'Convert to denary:',
  b2d8:  'Convert to denary:',
  d2b4:  'Convert to binary (4 bits):',
  d2b8:  'Convert to binary (8 bits):',
  add4:  'Add these binary numbers:',
  add6:  'Add these binary numbers:',
  add8:  'Add these binary numbers:',
  nib2h: 'Turn these 4 bits into one hex digit:',
  h2nib: 'Turn this hex digit into 4 bits:',
  b2h:   'Convert to hex:',
  h2b:   'Convert to binary (8 bits):',
  trio:  'Work out each one. Type the 3 answers in order:',
  trio2: 'Work out each one (brackets first). Type the 3 answers in order:',
  col:   'Type the output for each row, top to bottom:',
  col2:  'Type Q for each row, top to bottom:',
  name:  'Which gate makes this table?',
  sym:   'Which gate is this?',
  circ:  'Trace the circuit. Type Q for each row, top to bottom:',
  txt:   'Which letter is this ASCII code?',
  dep:   'How many colours can this picture have?',
  cod:   'These are pixel codes from a picture. How many colours can it have?',
  rgb3:  'Write this colour (red, green, blue) as a hex code:',
  pix:   'Turn the row marked ▶ into binary. Use the key:',
  pdec:  'Which picture do these codes make? Use the key:',
  lev:   'A sound has this bit depth. How many different heights can a sample have?',
  smp:   'This sample is stored in 3 bits. What is its height in denary?',
  eff:   'What does this change do to the file size?',
};

export function itemAnswer(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'lev' || t === 'dep' || t === 'cod') return String(2 ** item.n);
  if (t === 'smp') return String(item.n);
  if (t === 'eff') return EFF_ITEMS[item.n][1];
  if (t === 'txt') return String.fromCharCode(item.n);
  if (t === 'rgb3') return hexCode(item.bytes);
  if (t === 'pix') return rowCodes(item, item.row).join('');
  if (t === 'pdec') return item.right;
  if (t.startsWith('trio')) return item.sums.map(sumValue).join('');
  if (t === 'col') return gateColumn(item.g);
  if (t === 'col2' || t === 'circ') return circuitColumn(item.layout, item.build);
  if (t === 'name' || t === 'sym') return item.g;
  if (t === 'b2h') return toHex(item.n);
  if (t === 'nib2h') return hexDigit(item.n);
  if (isAdd(t)) return addAnswer(item.a, item.b, w);
  if (t.startsWith('b2d')) return String(item.n);
  return toBinary(item.n, w);   // h2b, h2nib, d2b
}

// What the question shows, as plain text (the game draws some as pictures; the end-of-run list uses this).
export function itemShown(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'lev') return `${item.n} bit${item.n > 1 ? 's' : ''} per sample`;
  if (t === 'smp') return toBinary(item.n, 3);
  if (t === 'eff') return EFF_ITEMS[item.n][0];
  if (t === 'txt') return toBinary(item.n, 8);
  if (t === 'dep') return `${item.n} bit${item.n > 1 ? 's' : ''} per pixel`;
  if (t === 'cod') return item.codes.join(' ');
  if (t === 'rgb3') return item.bytes.map(b => toBinary(b, 8)).join(' ');
  if (t === 'pix') return `Row ${item.row + 1}: ${rowLetters(item.grid, item.row)}`;
  if (t === 'pdec') return item.grid.map((_, y) => rowCodes(item, y).join(' ')).join(' / ');
  if (t.startsWith('trio')) return item.sums.map(sumText).join('  ·  ');
  if (t === 'col') return item.g === 'NOT' ? 'NOT A' : `A ${item.g} B`;
  if (t === 'name') return `Q = ${gateColumn(item.g)}`;
  if (t === 'col2' || t === 'circ') return exprString(item.layout, item.build);
  if (t === 'sym') return `Symbol: ${SHAPES[item.g]}`;
  if (t === 'h2b') return toHex(item.n);
  if (t === 'h2nib') return hexDigit(item.n);
  if (isAdd(t)) return `${toBinary(item.a, w)} + ${toBinary(item.b, w)}`;
  if (t.startsWith('d2b')) return String(item.n);
  return toBinary(item.n, w);   // b2h, nib2h, b2d
}

// Rows of the question's truth table (column questions), so the game can draw the inputs above the answer.
export function itemRows(item) {
  if (item.type === 'col' || item.type === 'name') return inputRows(arity(item.g));
  if (item.type === 'col2' || item.type === 'circ') return inputRows(LAYOUTS[item.layout].inputs.length);
  return null;
}

// 'ok' | 'wrong' | 'format'. A wrongly shaped answer (115 for B5, 3 bits for a 4-row table) isn't marked wrong.
export function checkTyped(item, text) {
  const t = item.type, want = itemAnswer(item);
  const v = String(text ?? '').replace(/[\s,#]+/g, '').toUpperCase();
  const is = re => (!re.test(v) ? 'format' : v === want ? 'ok' : 'wrong');
  if (t === 'eff') return !/^(B|S|BIGGER|SMALLER)$/.test(v) ? 'format' : v[0] === want[0] ? 'ok' : 'wrong';
  if (t === 'txt') return is(/^[A-Z]$/);
  if (t === 'pdec') return is(/^[ABC]$/);
  if (t === 'name' || t === 'sym') return is(/^(AND|OR|NOT)$/);
  if (t === 'b2h' || t === 'nib2h' || t === 'rgb3') return is(new RegExp(`^[0-9A-F]{${want.length}}$`));
  if (['lev', 'smp', 'dep', 'cod'].includes(t) || t.startsWith('b2d')) return !/^\d+$/.test(v) ? 'format' : String(+v) === want ? 'ok' : 'wrong';
  if (isAdd(t)) {
    // width bits, or one more for a final carry. Dropping the final carry gives the wrong value, so it's wrong.
    const w = typeWidth(t);
    if (!isBits(v) || v.length < w || v.length > w + 1) return 'format';
    return toDenary(v) === item.a + item.b ? 'ok' : 'wrong';
  }
  return is(new RegExp(`^[01]{${want.length}}$`));
}

export function formatHint(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'eff') return 'Choose Bigger or Smaller.';
  if (t === 'name' || t === 'sym') return 'Choose the gate: AND, OR or NOT.';
  if (t === 'txt') return 'Type one letter, A to Z.';
  if (t === 'pdec') return 'Choose picture A, B or C.';
  if (t === 'pix') return `Type ${itemAnswer(item).length} bits: ${item.depth === 1 ? 'one' : 'two'} for each pixel, left to right.`;
  if (['lev', 'smp', 'dep', 'cod'].includes(t) || t.startsWith('b2d')) return 'Type a denary number, using the digits 0–9.';
  if (t === 'rgb3') return 'Type 6 hex digits, two for each colour, like FF8800.';
  if (t.startsWith('trio')) return 'Type 3 bits, one answer for each sum, left to right, like 101.';
  if (t === 'col' || t === 'col2' || t === 'circ') return `Type ${itemAnswer(item).length} bits: the output for each row, top to bottom.`;
  if (t === 'b2h') return 'Type two hex digits, one for each group of 4 bits (0–9 or A–F), like B5.';
  if (t === 'nib2h') return 'Type one hex digit: 0–9 or A–F.';
  if (t === 'h2b') return 'Type 8 bits (1s and 0s): 4 for each hex digit, leading 0s included.';
  if (isAdd(t)) return 'Fill every column under the sum: write 0 where a column makes 0. The box on the far left is only for a final carry.';
  if (t.startsWith('d2b')) return `Type exactly ${w} bits: one 1 or 0 for each heading.`;
  return 'Type 4 bits (1s and 0s), leading 0s included.';
}

export function itemWorking(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'lev' || t === 'dep' || t === 'cod') {
    const steps = range(1, item.n).map(k => 2 ** k).join(', ');
    return `${t === 'cod' ? `Each code has ${item.n} bits. ` : ''}Double for every bit: ${steps}.`;
  }
  if (t === 'smp') {
    const parts = [4, 2, 1].filter(h => item.n & h);
    return `${toBinary(item.n, 3)}: ${parts.join(' + ')} = ${item.n}, so the sample's height is ${item.n}.`;
  }
  if (t === 'eff') {
    const [what, a] = EFF_ITEMS[item.n];
    return `${what}: ${a === 'BIGGER' ? 'more bits every second, so a bigger file' : 'fewer bits every second, so a smaller file'}.`;
  }
  if (t === 'txt') return `${b2dWorking(item.n, 8)} In the ASCII table, ${item.n} is ${itemAnswer(item)}.`;
  if (t === 'rgb3') return item.bytes.map(b => `${toBinary(b, 8)} = ${toHex(b)}`).join('. ') + '.';
  if (t === 'pix') {
    const names = item.grid[item.row].map(c => `${PX_PAL[c][0]} = ${pxCodeOf(item, c)}`);
    return `Left to right: ${names.join(', ')}. So the row is ${itemAnswer(item)}.`;
  }
  if (t === 'pdec') {
    return `Look up every code in the key. ${item.grid.map((_, y) => `Row ${y + 1}: ${rowLetters(item.grid, y)}`).join('. ')}. That is picture ${item.right}.`;
  }
  if (t.startsWith('trio')) return item.sums.map(sumWorking).join('. ') + '.';
  if (t === 'col') return `${item.g}: ${RULES[item.g]} ${tableWorking(item.g)}`;
  if (t === 'name') return `${gateColumn(item.g)} is ${item.g}: ${RULES[item.g]}`;
  if (t === 'sym') return `${item.g}: ${SHAPES[item.g]}. ${RULES[item.g]}`;
  if (t === 'col2') return circWorking(item, false);
  if (t === 'circ') return circWorking(item, true);
  if (t === 'b2h') return b2hWorking(item.n);
  if (t === 'h2b') return h2bWorking(item.n);
  if (t === 'nib2h') return nibbleWorking(item.n);
  if (isAdd(t)) return addWorking(item.a, item.b, w);
  if (t.startsWith('b2d')) return b2dWorking(item.n, w);
  if (t.startsWith('d2b')) return d2bWorking(item.n, w);
  return h2nibWorking(item.n);
}

// ═══════════════ POOLS ═══════════════
const pairs = (as, bs, keep) => as.flatMap(a => bs.filter(b => keep(a, b)).map(b => [a, b]));
const n4 = range(1, 15);
const busy4 = (a, b) => ones(a) + ones(b) >= 3;   // never too easy to read off
const fits4 = (a, b) => a + b <= 15;
const plain = ([a, b]) => !hasTriple(a, b, 4);   // carries with 1 + 1 only
const carry4 = pairs(n4, n4, (a, b) => busy4(a, b) && fits4(a, b) && carryCount(a, b, 4) >= 2);
const over4 = pairs(n4, n4, (a, b) => busy4(a, b) && a + b >= 16 && carryCount(a, b, 4) >= 2);
const letterByte = n => lo(n) > 0 && (hi(n) >= 10 || lo(n) >= 10);   // at least one hex letter
export const POOLS = {
  nibAny:    range(1, 15),
  anyLetter: range(16, 255).filter(letterByte),
  // Adding, in the order Carry Rush brings them in.
  nocarry4:  pairs(n4, n4, (a, b) => busy4(a, b) && (a & b) === 0),                    // no column has two 1s
  carry2:    [...pairs(n4, n4, (a, b) => busy4(a, b) && fits4(a, b) && carryCount(a, b, 4) === 1), ...carry4.filter(plain)],
  over2:     over4.filter(plain),                                                        // + a final carry
  triple4:   pairs(n4, n4, (a, b) => busy4(a, b) && fits4(a, b) && hasTriple(a, b, 4)),  // 1 + 1 + 1
  over4,
  add4easy:  pairs(n4, n4, (a, b) => busy4(a, b) && fits4(a, b) && carryCount(a, b, 4) <= 1),
  add4:      pairs(n4, n4, (a, b) => busy4(a, b) && carryCount(a, b, 4) >= 2),          // some have a final carry
  add6:      pairs(range(8, 63), range(8, 63), (a, b) => a + b <= 63 && ones(a) >= 2 && ones(b) >= 2 && carryCount(a, b, 6) >= 2),
  add8:      pairs(range(20, 230), range(20, 230), (a, b) =>
               a + b <= 255 && ones(a) >= 3 && ones(b) >= 3 && carryCount(a, b, 8) >= 2 && carryCount(a, b, 8) <= 4),
  over8:     pairs(range(129, 250), range(129, 250), (a, b) => a + b >= 256 && ones(a) >= 3 && ones(b) >= 3 && carryCount(a, b, 8) <= 5),
  b2d4:      range(3, 15).filter(n => ones(n) >= 2),
  d2b4:      range(5, 14).filter(n => ones(n) >= 2),
  b2d8:      range(33, 120).filter(n => ones(n) >= 3 && ones(n) <= 5),   // 8-bit denary stops at 120, as in Lesson 1
  d2b8:      range(20, 120).filter(n => ones(n) >= 3 && ones(n) <= 5),
};
// The pool a type uses when its mix entry names none.
const DEFAULT_POOL = {
  nib2h: 'nibAny', h2nib: 'nibAny', b2h: 'anyLetter', h2b: 'anyLetter',
  add4: 'add4', add6: 'add6', add8: 'add8', b2d4: 'b2d4', b2d8: 'b2d8', d2b4: 'd2b4', d2b8: 'd2b8',
};

// Seconds per question type (a level's time overrides it).
export const TYPE_TIME = {
  eff: 12, sym: 12, name: 15, lev: 18, smp: 18, dep: 18, cod: 22, trio: 20, col: 20, trio2: 30, col2: 35, circ: 40,
  txt: 45, rgb3: 75, pix: 35, pdec: 40, nib2h: 20, h2nib: 25, b2d4: 25, d2b4: 30, b2h: 35, h2b: 40, b2d8: 45, d2b8: 50,
  add4: 40, add6: 45, add8: 60,
};

const bitPick = rnd => (rnd() < 0.5 ? 0 : 1);
function oneSum(rnd, two) {
  if (!two) return { f: 'g', g: pick(GATE_NAMES, rnd), a: bitPick(rnd), b: bitPick(rnd) };
  return { f: pick(['notOf', 'notIn', 'two'], rnd), g: pick(['AND', 'OR'], rnd), g2: pick(['AND', 'OR'], rnd),
    a: bitPick(rnd), b: bitPick(rnd), c: bitPick(rnd) };
}
// One question of a type, from a pool where the type uses one.
export function makeItem(type, pool, rnd) {
  if (DEFAULT_POOL[type]) {
    const v = pick(POOLS[pool || DEFAULT_POOL[type]], rnd);
    return Array.isArray(v) ? { type, a: v[0], b: v[1], n: v[0] + v[1] } : { type, n: v };
  }
  if (type === 'lev') return { type, n: pick(range(1, 5), rnd) };   // 5 bits at most: Y8 doubling stays easy
  if (type === 'smp') return { type, n: pick(range(1, 7), rnd) };
  if (type === 'eff') return { type, n: Math.floor(rnd() * EFF_ITEMS.length) };
  if (type === 'txt') return { type, n: pick(range(65, 90), rnd) };
  if (type === 'dep') return { type, n: pick(range(1, 5), rnd) };
  if (type === 'cod') {
    const n = pick(range(2, 5), rnd);
    return { type, n, codes: shuffled(range(0, 2 ** n - 1), rnd).slice(0, 4).map(v => toBinary(v, n)) };
  }
  if (type === 'rgb3') return { type, bytes: shuffled(EASY.slice(0, 6), rnd).slice(0, 3) };
  if (type === 'pix') {
    const p = pictureItem(rnd() < 1 / 3 ? 1 : 2, rnd);
    // A row with two colours or more, so it is never all one code.
    const rows = range(0, p.grid.length - 1).filter(y => new Set(p.grid[y]).size > 1);
    return { type, ...p, row: pick(rows, rnd) };
  }
  if (type === 'pdec') {
    // The wrong pictures: one pixel a different colour (a code misread), and two colours swapped (the key misread).
    const p = pictureItem(2, rnd);
    const oneOff = p.grid.map(r => r.slice());
    const y = Math.floor(rnd() * 4), x = Math.floor(rnd() * 4);
    oneOff[y][x] = pick(p.key.map(k => k.col).filter(c => c !== oneOff[y][x]), rnd);
    const [a, b] = shuffled(p.key.map(k => k.col).filter(c => c !== 'W'), rnd);
    const swapped = p.grid.map(r => r.map(c => (c === a ? b : c === b ? a : c)));
    const order = shuffled([0, 1, 2], rnd);
    const pics = [p.grid, oneOff, swapped];
    return { type, ...p, opts: order.map(k => pics[k]), right: 'ABC'[order.indexOf(0)] };
  }
  if (type.startsWith('trio')) {
    // Not all three answers the same, so "000" or "111" never works as a guess.
    for (;;) {
      const sums = [0, 1, 2].map(() => oneSum(rnd, type === 'trio2'));
      if (new Set(sums.map(sumValue)).size > 1) return { type, sums };
    }
  }
  if (type === 'circ' || type === 'col2') {
    const layout = pick(Object.keys(LAYOUTS), rnd);
    const build = Object.fromEntries(Object.entries(LAYOUTS[layout].slots).map(([g, ins]) => [g, ins.length === 1 ? 'NOT' : pick(['AND', 'OR'], rnd)]));
    return { type, layout, build };
  }
  if (['col', 'name', 'sym'].includes(type)) return { type, g: pick(GATE_NAMES, rnd) };
  throw new Error('Unknown question type ' + type);
}

// ═══════════════ A RUN ═══════════════
export const GAME_LIVES = 3;
const entryType = e => e.split(':')[0];
// The question types a game uses, in the order they first appear.
export const gameTypes = levels => [...new Set(levels.flatMap(l => [...(l.opener || []), ...l.mix].map(entryType)))];

export function gameLevel(levels, i) {
  let k = 0;
  levels.forEach((l, j) => { if (i >= l.from) k = j; });
  return { ...levels[k], index: k, name: `Level ${k + 1}` };
}

// Seconds for question i of this type. At the last level the time shrinks by 8% every 5 questions, to 60% at most.
export function gameTime(levels, i, type) {
  const lvl = gameLevel(levels, i), t = lvl.time ?? TYPE_TIME[type];
  if (lvl.index !== levels.length - 1) return t;
  return Math.round(t * Math.max(0.6, 1 - 0.08 * Math.floor((i - lvl.from) / 5)));
}

function rawQ(levels, seed, i, salt) {
  const lvl = gameLevel(levels, i);
  const rnd = seededRandom(`${seed}|rush|${i}|${salt}`);
  const entry = lvl.opener && i - lvl.from < lvl.opener.length ? lvl.opener[i - lvl.from] : pick(lvl.mix, rnd);
  const [type, pool] = entry.split(':');
  return { i, ...makeItem(type, pool, rnd), level: lvl.name, time: gameTime(levels, i, type) };
}

// Question i of a run: the same seed always gives the same questions. Two in a row are never the same kind
// of question, or, in a level with only one kind (Carry Rush), never the same question.
export function gameQuestion(levels, seed, i) {
  let prev = null;
  for (let k = 0; k <= i; k++) {
    const lvl = gameLevel(levels, k);
    const oneKind = new Set([...(lvl.opener || []), ...lvl.mix].map(entryType)).size === 1;
    for (let salt = 0; ; salt++) {
      const q = rawQ(levels, seed, k, salt);
      const same = prev && (oneKind ? q.type === prev.type && itemShown(q) === itemShown(prev) : q.type === prev.type);
      if (!same || salt > 50) { prev = q; break; }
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
export function gamePoints(levels, i, secondsLeft, limit, streak) {
  const { base } = gameLevel(levels, i);
  const speed = Math.round(base * Math.max(0, Math.min(1, secondsLeft / limit)));
  return (base + speed) * multiplier(streak);
}

// Ranks: every game has the same steps; each names its own six ranks above Trainee.
export const RANK_SCORES = [0, 1000, 3000, 6000, 12000, 25000, 50000];
export const rankList = names => RANK_SCORES.map((min, k) => [min, k ? names[k - 1] : 'Trainee']);
export function rankFor(names, score) {
  let r = 'Trainee';
  for (const [min, name] of rankList(names)) if (score >= min) r = name;
  return r;
}

// Badges: the same ones in every game, the game's own "reach this level" badges, and Overflow in a game with adding.
const hasAdding = levels => gameTypes(levels).some(isAdd);
export function gameBadges(levels) {
  return [
    ['first',    '🎖 First Run',     'Finish a run'],
    ['streak5',  '🔥 On a Roll',     '5 right in a row'],
    ['streak10', '⚡ Unstoppable',   '10 right in a row'],
    ...levels.filter(l => l.badge).map(l => l.badge),
    ...(hasAdding(levels) ? [['overflow', '🚀 Overflow', 'Get a sum with a final carry right']] : []),
    ['speed',    '🏎 Lightning',     '5 right in under 5 seconds each, in one run'],
    ['perfect',  '💎 Flawless 20',   'The first 20 questions all right'],
    ['score10k', '🏛 10,000 Club',   '10,000+ points in one run'],
  ];
}
// run = { played, maxStreak, fast, perfect, overflow, score }: the badges this run earned, by id.
export function runBadges(levels, run) {
  const earned = {
    first: true,
    streak5: run.maxStreak >= 5,
    streak10: run.maxStreak >= 10,
    speed: run.fast >= 5,
    perfect: run.played >= 20 && run.perfect,
    score10k: run.score >= 10000,
  };
  for (const l of levels) if (l.badge) earned[l.badge[0]] = run.played > l.from;
  if (hasAdding(levels)) earned.overflow = run.overflow > 0;
  return earned;
}
