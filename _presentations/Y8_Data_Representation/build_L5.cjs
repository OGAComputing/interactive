// Y8 Data Representation · Lesson 5 — Representing Text and Images.
// Builds L5_Text_And_Images.pptx. Follows ../ppt-guidelines.md §9, using the shared slide kit from
// ../Y9_Python (sz_kit.cjs + sz_slides.cjs) with no story layer (station 'none'), Google fonts, and this
// unit's parts in dr_kit.cjs. The deck teaches what the activity page asks, in its order:
//   Y8/Data_Representation/L5_Text_And_Images/1_Text_And_Images.html
// Text (ASCII) → pixels → bit depth → full colour as hex → quality or size.
// Pixels use the page's colours (checkers.js PAL), each with its colour's first letter on it, so colour is
// never the only clue. Examples are fresh: the page's own worked examples (A = 01000001, 10101111 = AF) are not reused.
// ISYS (Nick, 2026-12-04): ASCII … codes for every character · Pixel … tiny square of colour · Bit depth … bits per pixel.
// Worded the same on the page's keyword lines, hover definitions and plenary.
// Pixel Lab is not mentioned: it is a hidden optional extra on the page (Nick, 2026-12-04).
//
//   node build_L5.cjs   → L5_Text_And_Images.pptx

const path = require('path');
const { createDeck } = require('../Y9_Python/sz_kit.cjs');
const S = require('../Y9_Python/sz_slides.cjs');

const ACTIVITY = 'Representing Text and Images';
const K = createDeck({
  light: require('./dr_theme.cjs'),
  hub: { card: ACTIVITY, year: 'Year 8', topic: 'Data Representation' },
  title: 'Representing Text and Images',
  footerText: 'Y8 DATA REPRESENTATION · LESSON 5',
  fonts: { head: 'Lora', body: 'Lato', mono: 'Ubuntu Mono' },
  // Data Representation look: deep indigo with a sky-blue accent (as build_L1.cjs), not charcoal and gold.
  palette: {
    charcoal: '1E1B4B', deep: '17153B', panel: '2E2A6E', teacherBox: '2E2A6E', code: '15133A', line: '453F95',
    gold: '38BDF8', off: 'F5F5FF', muted: 'B8B5E6', dim: '8B87C9', ok: '4ADE80', red: 'FB7185',
    ink: '1E1B4B', paper: 'EEF2FF', card: 'FFFFFF', cardLine: 'C7D2FE', inkMuted: '4B4891',
    pillBg: 'E0E7FF', pillInk: '3730A3', paperDim: '6B68A8', hlBg: '2A2766', outBg: '100E2E', lt2: 'E0E7FF',
  },
});
const { P, M, HEAD, MONO } = K;
const { headRow, cellRow, litColumns, strip, youDoSlide, taskSlide, recallQuestions } = require('./dr_kit.cjs')(K, S, { activity: ACTIVITY });

const TOPIC = 'How do computers represent and process different types of data using binary?';
const LESSON = 'How can we represent text and images in binary?';

const ISYS_ASCII = { term: 'ASCII', fact: 'codes for every character', check: 'What gives codes for every character?',
  reverse: 'What does ASCII give?', say: 'ASCII is codes for every character: each letter, digit and symbol has its own number.' };
const ISYS_PIXEL = { term: 'Pixel', fact: 'tiny square of colour', check: 'What is a tiny square of colour in a picture called?',
  reverse: 'What is a pixel?', say: 'A pixel is a tiny square of colour, and a picture is made of lots of them.' };
const ISYS_DEPTH = { term: 'Bit depth', fact: 'bits per pixel', check: 'What is the number of bits per pixel called?',
  reverse: 'What does bit depth mean?', say: 'Bit depth is bits per pixel: how many bits each pixel\'s code uses.' };

// ── Pixels ──────────────────────────────────────────────────────────────────
// The page's colours (checkers.js PAL). Pure white and white text would be recoloured by the light theme
// (FFFFFF is a palette colour), so they are drawn as FEFEFE.
const PAL = {
  W: { name: 'White', hex: 'FEFEFE' }, B: { name: 'Blue', hex: '2563EB' }, R: { name: 'Red', hex: 'DC2626' },
  Y: { name: 'Yellow', hex: 'FACC15' }, G: { name: 'Green', hex: '15803D' }, O: { name: 'Orange', hex: 'FB923C' },
  P: { name: 'Pink', hex: 'F9A8D4' }, N: { name: 'Navy', hex: '1E3A8A' },
};
const DARK = ['B', 'R', 'G', 'N'];
const EDGE = '475569';   // slate pixel edges, 7:1 on the pale blue (dr_theme.cjs wire)
const ON_DARK = 'FEFEFE', ON_LIGHT = '1E1B4B';

// One pixel: a colour from PAL (its first letter on it) or a plain hex fill (no letter).
function pixel(s, x, y, w, c, { letter = true, size = 16 } = {}) {
  const pal = PAL[c];
  s.addShape(K.pres.shapes.RECTANGLE, { x, y, w, h: w, fill: { color: pal ? pal.hex : c }, line: { color: pal ? EDGE : c, width: 0.75 } });   // a plain fill has no grid lines
  if (pal && letter) K.text(s, c, { x, y, w, h: w, fontSize: size, bold: true, color: DARK.includes(c) ? ON_DARK : ON_LIGHT, align: 'center', valign: 'middle' });
}
// A picture: rows of PAL letters (or hex fills). o.at: { row: click } draws a row on that click.
function picture(s, grid, o) {
  grid.forEach((row, y) => {
    const draw = () => [...row].forEach((c, x) => pixel(s, o.x + x * o.cell, o.y + y * o.cell, o.cell, c, o));
    o.at?.[y] ? K.onClick(s, o.at[y], draw) : draw();
  });
}
// An empty grid, for a picture or codes still to come.
function emptyGrid(s, n, x0, y0, cell) {
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++)
    K.box(s, { x: x0 + x * cell, y: y0 + y * cell, w: cell, h: cell, fill: P.code, line: P.line, lw: 1 });
}
// A grid of codes, one per pixel. o.at: { row: click }.
function codeGrid(s, codes, o) {
  codes.forEach((row, y) => {
    const draw = () => row.forEach((code, x) => K.text(s, code, { x: o.x + x * o.cell, y: o.y + y * o.cell, w: o.cell, h: o.cell,
      fontFace: MONO, fontSize: o.size || 22, bold: true, color: o.color || P.off, align: 'center', valign: 'middle' }));
    o.at?.[y] ? K.onClick(s, o.at[y], draw) : draw();
  });
}
// The colour key: one row per code (code, swatch with its letter, name).
function colourKey(s, key, x, y, { rh = 0.62, label = 'Key' } = {}) {
  K.text(s, label, { x, y: y - 0.45, w: 2.6, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
  key.forEach(([code, c], i) => {
    const yy = y + i * rh;
    K.text(s, code, { x, y: yy, w: 0.75, h: rh - 0.1, fontFace: MONO, fontSize: 24, bold: true, color: P.off, valign: 'middle' });
    pixel(s, x + 0.8, yy + 0.04, rh - 0.18, c, { size: 14 });
    K.text(s, PAL[c].name, { x: x + 0.8 + rh, y: yy, w: 1.5, h: rh - 0.1, fontSize: 20, color: P.off, valign: 'middle' });
  });
}
// One pixel's code in a box.
function codeBox(s, code, x, y, w, h, size) {
  K.box(s, { x, y, w, h, fill: P.code, line: P.gold, lw: 2, r: 0.05 });
  K.text(s, code, { x, y, w, h, fontFace: MONO, fontSize: size, bold: true, color: P.off, align: 'center', valign: 'middle' });
}
// A picture's rows of digits ('0110') → codes of `depth` bits, and → PAL letters through a key.
const toCodes = (rows, depth) => rows.map((r) => [...r].map((d) => (+d).toString(2).padStart(depth, '0')));
const toColours = (rows, cols) => rows.map((r) => [...r].map((d) => cols[+d]).join(''));

// The routine's steps along the bottom, each appearing on the click that does it (dr_kit's strip shows them all from
// the start, which was too much on a full slide: Nick, 2026-12-04).
function buildStrip(s, steps, at) {
  const y = 6.08, h = 0.62, iw = 12.13 / steps.length, bd = 0.36;
  steps.forEach((t, i) => K.onClick(s, at[i], () => {
    K.box(s, { x: M + 0.05 + i * iw, y: y + 0.05, w: iw - 0.1, h: h - 0.1, fill: P.panel, line: P.gold, lw: 2.5, r: 0.08 });
    K.badge(s, i + 1, M + 0.2 + i * iw, y + (h - bd) / 2, bd);
    K.text(s, t, { x: M + 0.68 + i * iw, y, w: iw - 0.75, h, fontSize: 18, valign: 'middle' });
  }));
}
const label = (s, t, x) => K.text(s, t, { x, y: 1.35, w: 3, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });

// A sunset at any size and bit depth (like the page's Task 3 slider): darker sky at the top, a sun, dark ground.
const SUNSET = {
  1: ['1E3A8A', 'FACC15'],
  2: ['1E3A8A', 'DC2626', 'FB923C', 'FACC15'],
  3: ['1E3A8A', '3B3F9A', '7C3AED', 'BE185D', 'DC2626', 'F97316', 'FDBA74', 'FACC15'],
};
function sunset(n, depth) {
  const cols = SUNSET[depth], lv = cols.length;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => {
    const fx = (x + 0.5) / n, fy = (y + 0.5) / n;
    if (fy > 0.8) return cols[0];
    const sun = Math.hypot(fx - 0.5, fy - 0.52) < 0.24;
    const v = sun ? 0.999 : Math.min(0.92, 0.08 + fy * 0.95);
    return cols[Math.min(lv - 1, Math.floor(v * lv))];
  }));
}

// ═══════════════ THE DECK ═══════════════

// 1–2 · Recap & Recall: one card from each lesson so far, each a different method. Hex, binary and the 8 4 2 1
// headings all come back today (ASCII codes, hex colour codes).
const RECALL = recallQuestions([
  { pill: 'LAST LESSON', type: 'mcq', q: 'What does 1 AND 0 give?', opts: ['0', '1', '2'], optsMono: true, a: 'A — 0', why: 'AND gives 1 only when both inputs are 1' },
  { pill: 'LESSON 3', type: 'write', q: 'Convert 1110 to one hex digit', a: 'E', why: '8 + 4 + 2 = 14 = E' },
  { pill: 'LESSON 2', type: 'write', q: 'Add 0100 + 0011', a: '0111', why: '4 + 3 = 7' },
  { pill: 'LESSON 1', type: 'write', q: 'Convert 5 to 4-bit binary', a: '0101', why: '4 + 1: every bit shown' },
]);
S.recallStarter(K, { section: 'Recap & Recall', questions: RECALL, time: '4 MIN',
  notes: 'Do Now, no notes. Q1 last lesson (logic), Q2 Lesson 3 (hex), Q3 Lesson 2 (adding), Q4 Lesson 1 the other way round '
    + '(denary → binary). Q1 is multiple choice so everyone commits. Binary to denary and hex both come back today.' });
S.recallAnswers(K, { section: 'Recap & Recall', questions: RECALL,
  notes: 'Q1: anyone with 1 is thinking OR. Q2: 8 4 2 1 over the bits, 14, count on from A = 10. Q3: the answer stays in binary. '
    + 'Q4: insist on all 4 bits, 0101, not 101.' });

// 3–4 · Title, questions
{
  const s = K.newSlide('SZ_COVER', 'Intro');
  K.coverTitle(s, [K.kickerRun('YEAR 8 · DATA REPRESENTATION · LESSON 5'), K.bigRun('Text and Images', 60),
    { text: 'Letters and pictures made of 1s and 0s', options: { fontFace: HEAD, fontSize: 28, color: P.muted, paraSpaceBefore: 6 } }],
  { x: M + 0.1, y: 2.3, w: 7.6, h: 2.5 });
  picture(s, toColours(['01010', '11111', '11111', '01110', '00100'], 'WR'), { x: 8.9, y: 2.2, cell: 0.62, letter: false });
  s.addNotes('Lesson 5. So far the unit has been numbers: binary, adding, hex and logic. Today: how a computer stores the '
    + 'letters you type and the pictures you see, using the same 1s and 0s. The heart is a picture made of 25 squares.');
}
S.questionsSlide(K, { section: 'Intro', topic: TOPIC, lesson: LESSON,
  notes: 'Same topic question as every lesson in the unit; today\'s lesson question underneath. Everything on a computer is '
    + 'binary, so a letter and a picture both have to become 1s and 0s. By the end you can do it both ways.' });

// 5–9 · Text (Task 1)
{
  const s = K.newSlide('SZ_DARK', 'Text', 'Every character has a code');
  const rows = [['H', 72], ['i', 105], ['!', 33], ['h', 104]];
  const cx = [M, M + 2.2, M + 4.4];
  ['Character', 'Number', 'Code in binary'].forEach((h, i) => K.text(s, h, { x: cx[i], y: 1.5, w: i === 2 ? 4 : 2, h: 0.42,
    fontSize: 18, bold: true, color: P.gold, valign: 'middle' }));
  rows.forEach(([c, n], k) => {
    const y = 2.0 + k * 0.78;
    const draw = () => {
      K.box(s, { x: M, y, w: 8.3, h: 0.66, fill: P.panel, line: P.line, r: 0.06 });
      K.text(s, c, { x: cx[0] + 0.2, y, w: 1.5, h: 0.66, fontFace: MONO, fontSize: 30, bold: true, color: P.off, valign: 'middle' });
      K.text(s, String(n), { x: cx[1], y, w: 2, h: 0.66, fontFace: MONO, fontSize: 28, bold: true, color: P.off, valign: 'middle' });
      K.text(s, n.toString(2).padStart(8, '0'), { x: cx[2], y, w: 3.8, h: 0.66, fontFace: MONO, fontSize: 28, bold: true, color: P.gold, valign: 'middle' });
    };
    k === 3 ? K.onClick(s, 1, draw) : draw();
  });
  K.onClick(s, 1, () => {
    K.box(s, { x: 9.3, y: 2.0, w: 3.43, h: 2.95, fill: P.code, line: P.gold, lw: 2, r: 0.08 });
    K.text(s, [{ text: 'Capitals matter', options: { bold: true, color: P.gold, breakLine: true } },
      { text: 'H is 72, h is 104: a different code.' }], { x: 9.5, y: 2.1, w: 3.1, h: 2.75, fontSize: 22, valign: 'middle' });
  });
  K.onClick(s, 2, () => S.banner(K, s, [{ text: 'ASCII: ', options: { bold: true, color: P.gold } },
    { text: 'codes for every character. Each code is 8 bits.' }], 5.35, 0.95, 24));
  K.isys(s, ISYS_ASCII);
  K.addIcon(s, 'info');
  s.addNotes('Text is stored as numbers. Every character, a letter, a digit, a space or a symbol, has its own number, and the computer '
    + 'stores the number in binary. The list everyone agrees on is called ASCII. Read the rows: H is 72, i is 105, ! is 33. '
    + 'Click 1: small h is 104, not 72. Capitals and small letters have different codes. Click 2: the keyword. Every code is 8 bits, '
    + 'so we need 8 headings: 128 64 32 16 8 4 2 1, doubling as you go left, as in Lesson 1.');
}
{
  // Built up one step per click (Nick, 2026-12-04: everything on screen at once was overwhelming). It opens on the
  // code alone; each click adds one step of the routine, and that step's label joins the strip at the bottom.
  const s = K.newSlide('SZ_DARK', 'Text', 'From a code to a letter');
  const g = { x: M + 0.7, y: 1.65, heads: [128, 64, 32, 16, 8, 4, 2, 1], cw: 1.2, ch: 0.78, gap: 0.12, size: 28 };
  cellRow(s, g, g.y + g.ch + 0.12, '', [...'01010000']);
  K.onClick(s, 1, () => headRow(s, g));
  K.onClick(s, 2, () => {
    litColumns(s, g, [1, 3]);
    K.text(s, '64 + 16 = 80', { x: M + 0.7, y: 3.45, w: 10.4, h: 0.6, fontFace: MONO, fontSize: 30, bold: true, color: P.gold, align: 'center', valign: 'middle' });
  });
  // Part of the ASCII table: 75 to 87 (K to W), on click 3; 80 is ringed on click 4.
  const first = 75, cw = 0.88, gx = 0.055;
  K.onClick(s, 3, () => {
    K.text(s, 'Part of the ASCII table', { x: M, y: 4.1, w: 6, h: 0.38, fontSize: 18, bold: true, color: P.muted, valign: 'middle' });
    for (let k = 0; k < 13; k++) {
      const n = first + k, x = M + k * (cw + gx), y = 4.5;
      K.box(s, { x, y, w: cw, h: 1.15, fill: P.panel, line: P.line, r: 0.05 });
      K.text(s, String.fromCharCode(n), { x, y: y + 0.05, w: cw, h: 0.6, fontFace: MONO, fontSize: 26, bold: true, color: P.off, align: 'center', valign: 'middle' });
      K.text(s, String(n), { x, y: y + 0.62, w: cw, h: 0.45, fontSize: 18, color: P.muted, align: 'center', valign: 'middle' });
    }
  });
  K.onClick(s, 4, () => s.addShape(K.pres.shapes.ROUNDED_RECTANGLE, { x: M + 5 * (cw + gx) - 0.04, y: 4.46, w: cw + 0.08, h: 1.23,
    fill: { type: 'none' }, line: { color: P.gold, width: 3.5 }, rectRadius: 0.06 }));
  buildStrip(s, ['Headings over the bits', 'Add the headings with a 1', 'Find it in the table'], [1, 2, 3]);
  S.modeChip(K, s, 'I DO');
  K.addIcon(s, 'info');
  s.addNotes('I do. It opens on the code alone: 01010000, 8 bits. Ask: how do we turn binary into denary? (Headings.) '
    + 'Click 1: the headings, 128 64 32 16 8 4 2 1, doubling as you go left, every bit under one. '
    + 'Click 2: the 1s are under 64 and 16, so 64 + 16 = 80. Click 3: part of the ASCII table. Ask: which letter is 80? '
    + 'Click 4: P. On the page the whole table is there for them, and the first step lights up the 1s.');
}
// Three easy capitals with the ASCII table on the slide (Nick, 2026-12-04).
const TEXT_YOU = [
  { q: '01000001', a: '65 → A', why: '64 + 1 = 65' },
  { q: '01000100', a: '68 → D', why: '64 + 4 = 68' },
  { q: '01000101', a: '69 → E', why: '64 + 4 + 1 = 69' },
];
// The capital letters, A to Z, in two rows of 13.
function capitalsTable(s) {
  const cw = 0.88, gx = 0.0575;
  for (let k = 0; k < 26; k++) {
    const x = M + (k % 13) * (cw + gx), y = 5.55 + Math.floor(k / 13) * 0.66;
    K.box(s, { x, y, w: cw, h: 0.58, fill: P.panel, line: P.line, r: 0.05 });
    K.text(s, [{ text: String.fromCharCode(65 + k), options: { bold: true, color: P.off, fontSize: 20 } },
      { text: ' ' + (65 + k), options: { color: P.muted, fontSize: 18 } }], { x, y, w: cw, h: 0.58, fontFace: MONO, align: 'center', valign: 'middle' });
  }
}
capitalsTable(youDoSlide({ section: 'Text', items: TEXT_YOU, qSize: 38, time: '3 MIN', bannerY: 4.62, bannerH: 0.75,
  prompt: 'add up the headings, then find the letter in the table.',
  notes: 'Boards, one card at a time or all three. Headings over the bits first: 128 64 32 16 8 4 2 1. Every capital letter starts with 64. '
    + 'The ASCII table is on the slide.' }));
capitalsTable(youDoSlide({ section: 'Text', title: 'Your turn — answers', items: TEXT_YOU, qSize: 38, reveal: true, bannerY: 4.62, bannerH: 0.75,
  takeaway: [{ text: 'Add the headings, ', options: { bold: true, color: P.gold } }, { text: 'then look the number up.' }],
  notes: 'A, D, E. On the page they start with capitals too; small letters come in at step 3, where the case matters.' }));
taskSlide({ section: 'Text', time: '8 MIN',
  tasks: [[1, 'Text in binary', 'turn ASCII codes back into characters, then a whole word']],
  note: 'Got one wrong? The same question comes back: fix the empty boxes.',
  notes: 'Task 1. Step 1 lights up the 1s and has a worked example; step 2 they find the 1s; step 3 brings in small letters and '
    + 'punctuation; step 4 is a three-letter word. The ★ extension goes the other way, text to binary. Bring the class back once most are on step 4.' });

// 10–15 · Pixels (Task 2)
{
  const s = K.newSlide('SZ_DARK', 'Pixels', 'A picture is made of pixels');
  const rows = ['00100', '01110', '11111', '01110', '00100'];
  const cell = 0.72, x0 = M, y0 = 1.6;
  picture(s, toColours(rows, 'WB'), { x: x0, y: y0, cell });
  K.onClick(s, 1, () => rows.forEach((r, y) => K.text(s, r, { x: x0 + 5 * cell + 0.25, y: y0 + y * cell, w: 1.8, h: cell,
    fontFace: MONO, fontSize: 26, bold: true, color: P.gold, valign: 'middle' })));
  colourKey(s, [['0', 'W'], ['1', 'B']], 8.2, 2.1);
  K.onClick(s, 2, () => S.banner(K, s, [{ text: 'Pixel: ', options: { bold: true, color: P.gold } },
    { text: 'a tiny square of colour. Each one has a binary code.' }], 5.45, 0.95, 24));
  K.isys(s, ISYS_PIXEL);
  K.addIcon(s, 'info');
  s.addNotes('Zoom right in on any picture on a screen and it is a grid of tiny squares, each one colour. This diamond has 25. '
    + 'Click 1: each pixel has a code. With two colours one bit is enough: 0 is white, 1 is blue, the key says so. '
    + 'Read the top row: white, white, blue, white, white: 00100. Click 2: the keyword. Change a code and you change that pixel\'s colour.');
}
// Codes → picture, then picture → codes. Both open on one grid; the key comes next, then the other grid row by row.
// None of these pictures are on the page (checkers.js PICTURES).
const TREE = ['0110', '1131', '1111', '0220'];
{
  const s = K.newSlide('SZ_DARK', 'Pixels', 'Two bits: four colours');
  const cell = 0.92;
  label(s, 'Codes', M);
  emptyGrid(s, 4, M, 1.8, cell);
  codeGrid(s, toCodes(TREE, 2), { x: M, y: 1.8, cell, size: 24 });
  K.onClick(s, 1, () => colourKey(s, [['00', 'W'], ['01', 'G'], ['10', 'O'], ['11', 'R']], 4.85, 2.25));
  K.onClick(s, 2, () => { label(s, 'Picture', 8.6); emptyGrid(s, 4, 8.6, 1.8, cell); });
  picture(s, toColours(TREE, 'WGOR'), { x: 8.6, y: 1.8, cell, at: { 0: 2, 1: 3, 2: 4, 3: 5 } });
  buildStrip(s, ['Read a code', 'Find it in the key', 'Colour the pixel'], [1, 1, 2]);
  S.modeChip(K, s, 'I DO');
  K.addIcon(s, 'info');
  s.addNotes('I do. It opens on the codes alone. Ask: how many different codes can you see? (Four: 00, 01, 10 and 11.) '
    + 'Click 1: the key, one colour for each code. Click 2: row 1: 00 white, 01 green, 01 green, 00 white. '
    + 'Clicks 3 to 5: one row each, pointing at the key each time. It\'s an apple tree.');
}
const LOLLY = ['0110', '0220', '0220', '0330'];
{
  const s = K.newSlide('SZ_DARK', 'Pixels', 'From a picture to binary');
  const cell = 0.92;
  label(s, 'Picture', M);
  picture(s, toColours(LOLLY, 'WPBO'), { x: M, y: 1.8, cell });
  K.onClick(s, 1, () => colourKey(s, [['00', 'W'], ['01', 'P'], ['10', 'B'], ['11', 'O']], 4.85, 2.25));
  K.onClick(s, 2, () => { label(s, 'Codes', 8.6); emptyGrid(s, 4, 8.6, 1.8, cell); });
  codeGrid(s, toCodes(LOLLY, 2), { x: 8.6, y: 1.8, cell, size: 24, at: { 0: 3, 1: 4, 2: 5, 3: 6 } });
  buildStrip(s, ['Find the colour in the key', 'Write its code', 'Next pixel'], [1, 2, 3]);
  S.modeChip(K, s, 'WE DO');
  K.addIcon(s, 'practice');
  s.addNotes('We do: now the other way, said aloud, nothing to write. It opens on the picture, an ice lolly. Click 1: the key. '
    + 'Click 2: the empty grid for the codes. The class says each row before its click. Click 3: white, pink, pink, white: 00 01 01 00. '
    + 'Clicks 4 and 5: 00 10 10 00, twice. Click 6: 00 11 11 00. On the page, step 4 does this and the picture builds as they type.');
}
// You do: nothing to draw (Nick, 2026-12-04: students only have a black pen, and a grid of shaded squares is too slow
// on a whiteboard). Each answer is a letter or one row of codes.
// 1 · Which picture do these codes make? A letter. The wrong pictures are the usual mistakes: rows read bottom to top,
//     and the key's colours swapped.
//     Three of them (Nick, 2026-12-04: he liked the first): 1 bit, then two with 2 bits. None are on the page.
const flipRows = (rows) => [...rows].reverse();
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));
const swap = (rows, a, b) => rows.map((r) => [...r].map((d) => (d === a ? b : d === b ? a : d)).join(''));
const SHAPE_L = ['1000', '1000', '1000', '1111'], FLAG = ['3111', '3222', '3000', '3000'], DUCK = ['0012', '0010', '1110', '3333'];
const WHICH = [
  { rows: SHAPE_L, depth: 1, cols: 'YN', answer: 'C', opts: [
    [flipRows(SHAPE_L), 'Rows read bottom to top'], [swap(SHAPE_L, '0', '1'), 'Colours swapped'], [SHAPE_L, 'Top row first, 1 is navy']],
    ask: 'One bit per pixel, so two colours: 0 yellow, 1 navy.',
    tell: 'C. A is upside down: someone read the bottom row first. B has the colours swapped: someone read the key the wrong way round.' },
  { rows: FLAG, depth: 2, cols: 'WRYN', answer: 'B', opts: [
    [flipRows(FLAG), 'Rows read bottom to top'], [FLAG, 'Every code matches'], [swap(FLAG, '1', '2'), '01 and 10 swapped']],
    ask: 'Two bits per pixel now, so four colours. Tip: check the top row first, then the second.',
    tell: 'B, a flag. A is upside down. C mixed up 01 and 10: the order of the bits matters.' },
  { rows: DUCK, depth: 2, cols: 'WYOB', answer: 'A', opts: [
    [DUCK, 'Every code matches'], [mirror(DUCK), 'Rows read right to left'], [swap(DUCK, '1', '2'), '01 and 10 swapped']],
    ask: 'Two bits again. All three look alike, so read the top row carefully: 00 00 01 10.',
    tell: 'A, a duck on water. B is back to front: the rows were read right to left. C mixed up 01 and 10, so the beak and the duck changed colour.' },
];
WHICH.forEach((w, n) => [false, true].forEach((reveal) => {
  const s = K.newSlide('SZ_DARK', 'Pixels', `Which picture? ${n + 1} of ${WHICH.length}${reveal ? ' — answer' : ''}`);
  const cell = 0.6, pc = 0.62;
  label(s, 'Codes', M);
  emptyGrid(s, 4, M, 1.8, cell);
  codeGrid(s, toCodes(w.rows, w.depth), { x: M, y: 1.8, cell, size: w.depth === 1 ? 22 : 20 });
  // The key under the codes, two colours to a column.
  const key = [...w.cols].map((c, v) => [v.toString(2).padStart(w.depth, '0'), c]);
  colourKey(s, key.slice(0, 2), M, 4.95, { rh: 0.45 });
  if (key.length > 2) colourKey(s, key.slice(2), M + 2.75, 4.95, { rh: 0.45, label: '' });
  w.opts.forEach(([rows, why], k) => {
    const x = 4.35 + k * 2.85, y = 1.8, letter = 'ABC'[k], ok = letter === w.answer;
    K.text(s, letter, { x, y: y - 0.62, w: 4 * pc, h: 0.45, fontFace: MONO, fontSize: 26, bold: true, color: P.off, align: 'center', valign: 'middle' });
    picture(s, toColours(rows, w.cols), { x, y, cell: pc, size: 14 });
    if (!reveal) return;
    if (ok) s.addShape(K.pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.12, y: y - 0.12, w: 4 * pc + 0.24, h: 4 * pc + 0.24,
      fill: { type: 'none' }, line: { color: P.ok, width: 4 }, rectRadius: 0.08 });
    K.text(s, (ok ? '✓ ' : '✗ ') + why, { x: x - 0.25, y: y + 4 * pc + 0.2, w: 4 * pc + 0.5, h: 0.4, fontSize: 18, bold: ok,
      color: ok ? P.ok : P.muted, align: 'center', valign: 'middle' });
  });
  S.banner(K, s, reveal ? [{ text: 'Read the codes like a book: ', options: { bold: true, color: P.gold } }, { text: 'top row first, left to right.' }]
    : [{ text: 'On your board: ', options: { bold: true, color: P.gold } }, { text: 'which picture do the codes make? Write A, B or C.' }], 6.0, 0.75, 22);
  if (!reveal) { K.timer(s, '1 MIN'); S.modeChip(K, s, 'YOU DO', true); }
  K.addIcon(s, reveal ? 'feedback' : 'practice');
  s.addNotes(reveal ? w.tell + ' Ask anyone who chose a wrong one what they did.' : 'Boards up together on 3, 2, 1. ' + w.ask);
}));
// 2 · Picture to binary: write the codes for two rows (a row is 4 codes of 2 bits, easy to write with one pen).
const BURGER = ['1221', '0303', '3333', '2222'];
const BURGER_KEY = [['00', 'G'], ['01', 'W'], ['10', 'O'], ['11', 'R']];
const ROW_ASK = [0, 1];
for (const reveal of [false, true]) {
  const s = K.newSlide('SZ_DARK', 'Pixels', reveal ? 'Write the codes — answers' : 'Write the codes');
  const cell = 0.85, x0 = M + 1.05, y0 = 1.75;
  BURGER.forEach((_, y) => K.text(s, `Row ${y + 1}`, { x: M, y: y0 + y * cell, w: 1.0, h: cell, fontSize: 18,
    bold: ROW_ASK.includes(y), color: ROW_ASK.includes(y) ? P.gold : P.muted, valign: 'middle' }));
  picture(s, toColours(BURGER, 'GWOR'), { x: x0, y: y0, cell });
  colourKey(s, BURGER_KEY, 5.45, 2.2);
  ROW_ASK.forEach((r, k) => {
    const y = 1.75 + k * 1.75;
    K.box(s, { x: 8.3, y, w: 4.43, h: 1.5, fill: P.panel, line: P.line, r: 0.08 });
    K.text(s, `Row ${r + 1}`, { x: 8.5, y: y + 0.1, w: 3, h: 0.45, fontSize: 20, bold: true, color: P.gold, valign: 'middle' });
    K.text(s, reveal ? toCodes([BURGER[r]], 2)[0].join(' ') : '?', { x: 8.3, y: y + 0.55, w: 4.43, h: 0.8, fontFace: MONO, fontSize: 32, bold: true,
      color: reveal ? P.ok : P.gold, align: 'center', valign: 'middle' });
  });
  S.banner(K, s, reveal ? [{ text: 'One code for each pixel: ', options: { bold: true, color: P.gold } }, { text: '4 pixels in a row, 4 codes.' }]
    : [{ text: 'On your board: ', options: { bold: true, color: P.gold } }, { text: 'write the codes for row 1 and row 2.' }], 5.6, 0.85, 22);
  if (!reveal) { K.timer(s, '2 MIN'); S.modeChip(K, s, 'YOU DO', true); }
  K.addIcon(s, reveal ? 'feedback' : 'practice');
  s.addNotes(reveal ? 'A burger. Row 1: white, orange, orange, white: 01 10 10 01. Row 2: green, red, green, red: 00 11 00 11. '
    + 'Anyone with 00 for white didn\'t check the key: here 00 is green.'
    : 'Boards. Leave a space between codes so each pixel\'s 2 bits are easy to see.');
}
taskSlide({ section: 'Pixels', time: '10 MIN',
  tasks: [[2, 'Play with pixels', 'flip bits to match a picture, draw one from its codes, then turn one into binary']],
  note: 'Tap a bit to flip it and watch the picture change. The binary string shows every code.',
  notes: 'Task 2. Steps 1–2: flip bits until the picture matches the target (1 bit, then 2 bits); the binary string underneath '
    + 'changes as they flip. Step 3: read the codes and paint the picture (drag to paint). Step 4: picture to binary, the picture '
    + 'builds as they type. Task 3 stays locked until Task 2 is passed.' });

// 16–19 · Bit depth (Task 3)
{
  const s = K.newSlide('SZ_DARK', 'Bit depth', 'More bits, more colours');
  const ys = [2.0, 2.95, 3.9];
  [['Bits per pixel', M], ['Codes one pixel can have', M + 2.1], ['Colours', 10.75]].forEach(([h, x]) => K.text(s, h, { x, y: 1.5, w: x === M ? 2 : 4, h: 0.4,
    fontSize: 18, bold: true, color: P.gold, valign: 'middle' }));
  [1, 2, 3].forEach((b, k) => {
    const draw = () => {
      K.box(s, { x: M, y: ys[k], w: 12.13, h: 0.8, fill: P.panel, line: P.line, r: 0.06 });
      K.text(s, `${b} bit${b > 1 ? 's' : ''}`, { x: M + 0.2, y: ys[k], w: 1.8, h: 0.8, fontSize: 24, bold: true, color: P.off, valign: 'middle' });
      // A box round each code: one box is one pixel (Nick, 2026-12-04).
      const cw = 0.2 * b + 0.24;
      for (let v = 0; v < 2 ** b; v++) codeBox(s, v.toString(2).padStart(b, '0'), M + 2.1 + v * (cw + 0.1), ys[k] + 0.12, cw, 0.56, 24);
      K.text(s, String(2 ** b), { x: 10.75, y: ys[k], w: 0.9, h: 0.8, fontFace: MONO, fontSize: 30, bold: true, color: P.gold, valign: 'middle' });
      if (k) K.text(s, '×2', { x: 11.75, y: ys[k], w: 0.9, h: 0.8, fontSize: 20, bold: true, color: P.muted, valign: 'middle' });
    };
    k ? K.onClick(s, k, draw) : draw();
  });
  K.onClick(s, 3, () => S.banner(K, s, [{ text: 'Bit depth: ', options: { bold: true, color: P.gold } },
    { text: 'bits per pixel. Every extra bit doubles the colours.' }], 5.0, 0.95, 24));
  K.isys(s, ISYS_DEPTH);
  K.addIcon(s, 'info');
  s.addNotes('The number of bits each pixel\'s code uses has a name: bit depth. 1 bit: two codes, so two colours. '
    + 'Click 1: 2 bits, four codes, four colours. Click 2: 3 bits, eight codes. Ask before the click: how many codes with 3 bits? '
    + 'Each extra bit doubles them: the codes so far with a 0 in front, then all of them again with a 1 in front. '
    + 'Click 3: the keyword and the rule. So 4 bits gives 16, 5 bits 32.');
}
// Card 3 is one pixel's code, in a box labelled as a pixel (drawn by onePixel).
const DEPTH_YOU = [
  { q: '3 bits\nper pixel', a: '8 colours', why: '2 → 4 → 8' },
  { q: '4 bits\nper pixel', a: '16 colours', why: '2 → 4 → 8 → 16' },
  { q: ' ', a: '5 bits', why: 'Count the bits in the box' },
];
function onePixel(s) {
  const x = M + 2 * 4.14;
  K.text(s, 'One pixel', { x, y: 1.85, w: 3.84, h: 0.45, fontSize: 20, bold: true, color: P.off, align: 'center', valign: 'middle' });
  codeBox(s, '01101', x + 0.97, 2.35, 1.9, 0.68, 32);
}
onePixel(youDoSlide({ section: 'Bit depth', items: DEPTH_YOU, qSize: 28, time: '2 MIN',
  prompt: '2 bits per pixel = 4 colours. How many colours for cards 1 and 2? What is the bit depth of card 3?',
  notes: 'Boards. Card 3 turns it round: count the bits in the code. Some will write 13 (reading 01101 as a number): bit depth counts bits. The example on the banner is the starting point: double it for each extra bit.' }));
onePixel(youDoSlide({ section: 'Bit depth', title: 'Your turn — answers', items: DEPTH_YOU, qSize: 28, reveal: true,
  takeaway: [{ text: '2 bits per pixel = 4 colours. ', options: { bold: true, color: P.gold } }, { text: 'Then double for every extra bit.' }],
  notes: 'Anyone with 6 for card 1 added 2 each time: it doubles. The page asks up to 5 bits.' }));
taskSlide({ section: 'Bit depth', time: '6 MIN',
  tasks: [[3, 'Bit depth', 'move the slider and count the colours, then work out more']],
  notes: 'Task 3. Step 1: the slider changes the sunset\'s bit depth, 1 to 4 bits; they count the colours. Step 2: how many colours '
    + 'for three bit depths up to 5. Step 3: read a row of codes and say the bit depth.' });

// 20–24 · Full colour (Task 4)
{
  const s = K.newSlide('SZ_DARK', 'Full colour', 'Red, green and blue light');
  const rows = [['Red', '11111111'], ['Green', '11111111'], ['Blue', '00000000']];
  rows.forEach(([name, bits], k) => {
    const y = 1.75 + k * 1.05;
    K.text(s, name, { x: M, y, w: 1.6, h: 0.82, fontSize: 24, bold: true, color: P.off, valign: 'middle' });
    [...bits].forEach((b, i) => {
      const x = M + 1.7 + i * 0.86;
      K.box(s, { x, y, w: 0.76, h: 0.82, fill: P.code, line: P.line, r: 0.06 });
      K.text(s, b, { x, y, w: 0.76, h: 0.82, fontFace: MONO, fontSize: 30, bold: true, color: b === '1' ? P.gold : P.off, align: 'center', valign: 'middle' });
    });
    K.text(s, bits === '11111111' ? 'fully on' : 'off', { x: M + 8.7, y, w: 1.6, h: 0.82, fontSize: 20, color: P.muted, valign: 'middle' });
  });
  K.onClick(s, 1, () => {
    pixel(s, 10.55, 1.75, 2.0, 'FACC15');
    K.text(s, 'Yellow', { x: 10.55, y: 3.8, w: 2.0, h: 0.45, fontSize: 20, bold: true, color: P.off, align: 'center', valign: 'middle' });
  });
  K.onClick(s, 2, () => S.banner(K, s, [{ text: 'Full colour: ', options: { bold: true, color: P.gold } },
    { text: 'three 8-bit codes for each pixel: red, green and blue.' }], 5.15, 0.95, 24));
  K.addIcon(s, 'info');
  s.addNotes('A screen makes every colour by mixing red, green and blue light. A full-colour pixel has 8 bits for each: '
    + '00000000 is that light off, 11111111 fully on, and everything between is in between. Ask: red and green fully on, '
    + 'blue off: what colour? Click 1: yellow. Click 2: so a full-colour pixel has three 8-bit codes. '
    + 'On the page they flip the bits and watch the pixel change.');
}
{
  // Hex is a ★ extension (Nick, 2026-12-04: the lesson was too long), so its three slides are hidden, there if wanted.
  const s = K.newSlide('SZ_DARK', 'Full colour', 'A colour as hex');
  s.hidden = !process.env.DECK_SHOW_HIDDEN;
  K.text(s, [{ text: 'Red ', options: { color: P.muted, fontFace: 'Lato', fontSize: 22 } }, { text: '1111 1111     ' },
    { text: 'Green ', options: { color: P.muted, fontFace: 'Lato', fontSize: 22 } }, { text: '1010 0101', options: { color: P.gold } }, { text: '     ' },
    { text: 'Blue ', options: { color: P.muted, fontFace: 'Lato', fontSize: 22 } }, { text: '0000 0000' }],
    { x: M, y: 1.45, w: 12.13, h: 0.6, fontFace: MONO, fontSize: 28, bold: true, color: P.off, valign: 'middle' });
  K.onClick(s, 1, () => K.text(s, 'Green, in two groups of 4 bits', { x: M, y: 2.15, w: 7, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' }));
  const groups = [['1010', [0, 2], '8 + 2 = 10 → A'], ['0101', [1, 3], '4 + 1 = 5 → 5']];
  groups.forEach(([bits, ones, sum], k) => {
    const g = { x: M + k * 4.05, y: 2.65, heads: [8, 4, 2, 1], cw: 0.78, ch: 0.72, gap: 0.1, size: 26 };
    K.onClick(s, 1, () => cellRow(s, g, g.y + g.ch + 0.1, '', [...bits]));
    K.onClick(s, 2, () => { headRow(s, g); litColumns(s, g, ones); });
    K.onClick(s, 3, () => K.text(s, sum, { x: g.x - 0.2, y: 4.3, w: 3.9, h: 0.55, fontFace: MONO, fontSize: 24, bold: true, color: P.gold, align: 'center', valign: 'middle' }));
  });
  K.onClick(s, 4, () => {
    K.box(s, { x: 8.75, y: 2.15, w: 3.98, h: 2.75, fill: P.code, line: P.gold, lw: 2, r: 0.08 });
    K.text(s, 'FF A5 00', { x: 8.75, y: 2.25, w: 3.98, h: 0.8, fontFace: MONO, fontSize: 36, bold: true, color: P.off, align: 'center', valign: 'middle' });
    pixel(s, 10.1, 3.1, 1.25, 'FFA500');
    K.text(s, 'Orange', { x: 8.75, y: 4.38, w: 3.98, h: 0.45, fontSize: 20, bold: true, color: P.off, align: 'center', valign: 'middle' });
  });
  buildStrip(s, ['Split into groups of 4', '8 4 2 1 on each group', 'A hex digit for each'], [1, 2, 3]);
  S.modeChip(K, s, 'I DO');
  K.addIcon(s, 'info');
  s.addNotes('I do. It opens on one pixel\'s three codes. Colours on websites are written in hex, two digits for each code, as in Lesson 3. '
    + 'We\'ll do green. Click 1: split it into two groups of 4 bits. Click 2: 8 4 2 1 over each group, the 1s outlined. '
    + 'Click 3: 8 + 2 = 10, which is A; 4 + 1 = 5. Red is 15 and 15, FF; blue is all 0s, 00. Click 4: FF A5 00, orange. '
    + 'On the page the hex digits table is there for 10 to 15.');
}
const HEX_YOU = [
  { q: '1111 0000', a: 'F0', why: '15 → F, then 0' },
  { q: '0011 1100', a: '3C', why: '2 + 1 = 3, 8 + 4 = 12 → C' },
  { q: '1100 1011', a: 'CB', why: '12 → C, 8 + 2 + 1 = 11 → B' },
];
const hexYou = youDoSlide({ section: 'Full colour', items: HEX_YOU, qSize: 38, time: '3 MIN',
  prompt: 'turn each code into two hex digits. Use 8 4 2 1 on each group.',
  notes: 'Boards. 10 is A, 11 B, 12 C, 13 D, 14 E, 15 F: write them on the board if the class needs them.' });
const hexAnswers = youDoSlide({ section: 'Full colour', title: 'Your turn — answers', items: HEX_YOU, qSize: 38, reveal: true,
  takeaway: [{ text: '8 bits, two hex digits: ', options: { bold: true, color: P.gold } }, { text: 'one for each group of 4.' }],
  notes: 'Anyone with 315 or 1112 for cards 2 and 3 wrote the denary numbers: each group becomes ONE hex digit.' });
hexYou.hidden = hexAnswers.hidden = !process.env.DECK_SHOW_HIDDEN;
taskSlide({ section: 'Full colour', time: '5 MIN',
  tasks: [[4, 'Full colour', 'mix colours from red, green and blue light']],
  note: '★ Extension: write your colours in hex. The first one has a worked example.',
  notes: 'Task 4. Steps 1–2: flip bits to mix a target colour (close enough counts). Then the task is passed. The ★ extensions are hex: one code first, split under 8 4 2 1, '
    + 'with a worked example. then all three. The three hidden slides before this one teach it if you want them.' });

// 25–28 · Quality or size? (Tasks 5 and 6)
{
  const s = K.newSlide('SZ_DARK', 'Quality or size?', 'Better quality, bigger file');
  const shots = [[4, 1], [8, 2], [16, 3]];
  shots.forEach(([n, d], k) => {
    const x = M + k * 4.2, side = 3.2;
    const draw = () => {
      picture(s, sunset(n, d), { x: x + 0.3, y: 1.55, cell: side / n, letter: false });
      K.text(s, `${n} × ${n} pixels · ${d} bit${d > 1 ? 's' : ''}`, { x, y: 4.85, w: 3.8, h: 0.42, fontSize: 20, bold: true, color: P.off, align: 'center', valign: 'middle' });
      K.text(s, `${n * n * d} bits`, { x, y: 5.27, w: 3.8, h: 0.42, fontFace: MONO, fontSize: 22, bold: true, color: P.gold, align: 'center', valign: 'middle' });
    };
    k ? K.onClick(s, k, draw) : draw();
  });
  K.onClick(s, 3, () => S.banner(K, s, [{ text: 'More pixels or more bits per pixel: ', options: { bold: true, color: P.gold } },
    { text: 'better quality, bigger file.' }], 5.9, 0.85, 24));
  K.addIcon(s, 'info');
  s.addNotes('The same sunset three times. 16 pixels with 1 bit each: two colours, blocky, 16 bits. Click 1: more pixels and 2 bits: '
    + 'better, 128 bits. Click 2: 256 pixels with 3 bits: much better, 768 bits. Every pixel needs its own code, so the file is the number '
    + 'of pixels times the bits per pixel. Click 3: the trade-off. Ask: when would you want the small file? (Sending it, a slow connection.)');
}
// Padded to one width, so the A and B lines start level.
const ab = (a, b) => [`A  ${a}`, `B  ${b}`].map((l) => l.padEnd(17).replace(/ /g, '\u00a0')).join('\n');
const SIZE_YOU = [
  { q: ab('8×8 · 1 bit', '8×8 · 2 bits'), a: 'B', why: 'More bits per pixel' },
  { q: ab('16×16 · 2 bits', '8×8 · 2 bits'), a: 'A', why: 'More pixels' },
  { q: ab('4×4 · 3 bits', '16×16 · 1 bit'), a: 'B', why: '256 bits, not 48' },
];
youDoSlide({ section: 'Quality or size?', title: 'Which file is bigger?', items: SIZE_YOU, qSize: 22, time: '2 MIN',
  prompt: 'which file is bigger, A or B? Card 3 is the hard one.',
  notes: 'Boards: A or B. Cards 1 and 2 change one thing each. Card 3 changes both: work out pixels × bits per pixel for each.' });
youDoSlide({ section: 'Quality or size?', title: 'Which file is bigger? — answers', items: SIZE_YOU, qSize: 22, reveal: true,
  takeaway: [{ text: 'Every pixel needs its own code: ', options: { bold: true, color: P.gold } }, { text: 'pixels × bits per pixel.' }],
  notes: 'Card 3: 4 × 4 = 16 pixels × 3 bits = 48 bits; 16 × 16 = 256 pixels × 1 bit = 256 bits. Lots more pixels beats a few more bits.' });
taskSlide({ section: 'Quality or size?', time: '18 MIN',
  tasks: [[5, 'Quality or size?', 'try the sliders, put files in order, then explain why'], [6, 'Plenary', '5 in a row'],
    ['★', 'Pixel Rush', 'the class challenge: type code PIXEL5']],
  notes: 'Task 5: the sliders change the pixels and bit depth; they fill in what happens to quality and file size, order three files, '
    + 'then drag words to explain why. Task 6: 5 in a row; one wrong answer starts it again. Pixel Rush is the extension: write a class '
    + 'code on the board (PIXEL5, or any code up to 8 letters and digits). The first couple of minutes are this lesson only, then logic, '
    + 'hex, adding and denary join in. Best scores show on the hub\'s Live leaderboard. The game does not change their grade.' });

// 29 · Plenary
{
  const s = S.plenarySlide(K, { section: 'Plenary', lesson: LESSON,
    tasks: ['What character is 01000010? (A is 65)', 'Why does a higher bit depth mean a bigger file?'],
    notes: 'Exit task on boards, then click for each answer. 1: 64 + 2 = 66, B. 2: bit depth is bits per pixel, so every pixel\'s code '
      + 'gets longer. Then the lesson question aloud: text is stored as ASCII codes for every character; a picture is pixels, each with a '
      + 'binary code for its colour.' });
  K.onClick(s, 1, () => K.text(s, [{ text: '66 → B', options: { color: P.ok } }, { text: '   64 + 2', options: { color: P.muted, fontSize: 20 } }],
    { x: M + 0.7, y: 3.75, w: 8, h: 0.55, fontFace: MONO, fontSize: 26, bold: true, valign: 'middle' }));
  K.onClick(s, 2, () => K.text(s, 'More bits for every pixel, and every pixel needs its own code.',
    { x: M + 0.7, y: 5.0, w: 11, h: 0.5, fontSize: 22, bold: true, color: P.ok, valign: 'middle' }));
  K.onClick(s, 3, () => S.banner(K, s, [{ text: 'Answer: ', options: { bold: true, color: P.gold } },
    { text: 'text as ASCII codes; a picture as a binary code for every pixel.' }], 5.65, 0.85, 22));
}

// DECK_OUT writes somewhere else (e.g. a preview while the deck is open in PowerPoint).
K.write(process.env.DECK_OUT || path.join(__dirname, 'L5_Text_And_Images.pptx'));
