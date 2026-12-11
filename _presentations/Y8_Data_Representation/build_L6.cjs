// Y8 Data Representation · Lesson 6 — Representing Sound.
// Builds L6_Sound.pptx. Follows ../ppt-guidelines.md §9, using the shared slide kit from ../Y9_Python
// (sz_kit.cjs + sz_slides.cjs) with no story layer (station 'none'), Google fonts, and this unit's parts in dr_kit.cjs.
// The deck teaches what the activity page asks, in its order:
//   Y8/Data_Representation/L6_Sound/1_Sound.html
// Sound is a wave (amplitude) → sampling (heights 0–7 in 3 bits, 4 2 1) → sample rate → bit depth → quality or size.
// Waves are drawn as shapes (wave, staircase), never pictures. The real wave is a thin dashed line, the stored sound a
// thick solid one, so colour is never the only difference. Heights and keywords use the page's words.
// ISYS: Sample rate … samples per second · Bit depth … bits per sample (the page's keyword lines, word for word).
// Sound Lab is not mentioned: it is a hidden extra on the page, like L5's Pixel Lab.
//
//   node build_L6.cjs   → L6_Sound.pptx

const path = require('path');
const { createDeck } = require('../Y9_Python/sz_kit.cjs');
const S = require('../Y9_Python/sz_slides.cjs');

const ACTIVITY = 'Representing Sound';
const K = createDeck({
  light: require('./dr_theme.cjs'),
  hub: { card: ACTIVITY, year: 'Year 8', topic: 'Data Representation' },
  title: 'Representing Sound',
  footerText: 'Y8 DATA REPRESENTATION · LESSON 6',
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
const { youDoSlide, taskSlide, recallQuestions } = require('./dr_kit.cjs')(K, S, { activity: ACTIVITY });

const TOPIC = 'How do computers represent and process different types of data using binary?';
const LESSON = 'How can we represent sound in binary?';

const ISYS_RATE = { term: 'Sample rate', fact: 'samples per second', check: 'What is the number of samples per second called?',
  reverse: 'What does sample rate mean?', say: 'Sample rate is samples per second: how many times a second the wave is measured.' };
const ISYS_DEPTH = { term: 'Bit depth', fact: 'bits per sample', check: 'What is the number of bits per sample called?',
  reverse: 'What does bit depth mean for sound?', say: 'For sound, bit depth is bits per sample: how many bits each sample\'s height uses.' };

// ── Drawing waves ───────────────────────────────────────────────────────────
const WIRE = '475569';   // slate, the unit's line colour on the pale blue (dr_theme.cjs wire)
const bin3 = (n) => n.toString(2).padStart(3, '0');

// A line through [x, y] points (inches on the slide).
function poly(s, pts, { color = P.gold, width = 3.5, dash } = {}) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.max(0.01, Math.max(...xs) - x0), h = Math.max(0.01, Math.max(...ys) - y0);
  s.addShape(K.pres.shapes.CUSTOM_GEOMETRY, { x: x0, y: y0, w, h, fill: { type: 'none' },
    line: { color, width, ...(dash ? { dashType: dash } : {}) },
    points: pts.map(([x, y], i) => (i ? { x: x - x0, y: y - y0 } : { x: x - x0, y: y - y0, moveTo: true })) });
}
function vline(s, x, y1, y2, { color = WIRE, width = 1.25, dash = 'dash' } = {}) {
  s.addShape(K.pres.shapes.LINE, { x, y: y1, w: 0, h: y2 - y1, line: { color, width, dashType: dash } });
}
function hline(s, x1, x2, y, { color = WIRE, width = 0.75, dash } = {}) {
  s.addShape(K.pres.shapes.LINE, { x: x1, y, w: x2 - x1, h: 0, line: { color, width, ...(dash ? { dashType: dash } : {}) } });
}
function dot(s, x, y, d = 0.2, fill = P.gold) {
  s.addShape(K.pres.shapes.OVAL, { x: x - d / 2, y: y - d / 2, w: d, h: d, fill: { color: fill }, line: { color: P.charcoal, width: 1.25 } });
}

// A graph: a panel with a height scale (0..top) down the left. t runs 0..1 across, v 0..top up.
// o.labels: the scale's labels (default 0..top); false for none.
function graph(s, o) {
  const g = { ...o, px: (t) => o.x + t * o.w, py: (v) => o.y + o.h - (v / o.top) * o.h };
  K.box(s, { x: o.x - 0.12, y: o.y - 0.12, w: o.w + 0.24, h: o.h + 0.24, fill: P.code, line: P.line, lw: 1, r: 0.04 });
  const labels = o.labels === undefined ? Array.from({ length: o.top + 1 }, (_, v) => String(v)) : o.labels;
  for (let v = 0; v <= o.top; v++) {
    if (o.grid !== false) hline(s, o.x, o.x + o.w, g.py(v), { color: P.line, width: 0.5 });
    if (labels) K.text(s, labels[v], { x: o.x - 0.2 - (o.lw || 0.45), y: g.py(v) - 0.19, w: o.lw || 0.45, h: 0.38,
      fontFace: MONO, fontSize: o.ls || 18, bold: true, color: P.muted, align: 'right', valign: 'middle' });
  }
  return g;
}
// The real wave, a thin dashed line: f(t) gives the height for t in 0..1.
function realWave(s, g, f, { color = WIRE, width = 2, dash = 'dash', n = 120 } = {}) {
  poly(s, Array.from({ length: n + 1 }, (_, i) => [g.px(i / n), g.py(f(i / n))]), { color, width, dash });
}
// The stored sound: each sample held until the next one (a staircase), a thick solid line.
function staircase(s, g, vals, { color = P.gold, width = 3.5 } = {}) {
  const n = vals.length, pts = [];
  vals.forEach((v, k) => { pts.push([g.px(k / n), g.py(v)], [g.px((k + 1) / n), g.py(v)]); });
  poly(s, pts, { color, width });
}
// A smooth curve through whole-number samples at the middle of n equal slots (checkers.js curveThrough).
function curveThrough(vals, per = 12) {
  const p = [vals[0] - (vals[1] - vals[0]), ...vals, vals.at(-1) + (vals.at(-1) - vals.at(-2))];
  const pts = [];
  for (let seg = 0; seg <= vals.length; seg++) {
    const [a, b, c, d] = [p[Math.max(0, seg - 1)], p[seg], p[seg + 1], p[Math.min(p.length - 1, seg + 2)]];
    for (let k = 0; k < per; k++) {
      const t = k / per, x = seg - 0.5 + t;
      if (x < 0 || x > vals.length) continue;
      pts.push([x, 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t)]);
    }
  }
  return pts;
}
function curve(s, g, vals, o) {
  // Points off the scale are left out (no flat line along the edge).
  poly(s, curveThrough(vals).filter(([, y]) => y >= 0 && y <= g.top).map(([x, y]) => [g.px(x / vals.length), g.py(y)]), o);
}
const slotT = (k, n) => (k + 0.5) / n;   // the middle of slot k of n

// One smooth wave for the sample rate and bit depth slides (0..1 high).
const WAVE = (t) => 0.5 + 0.42 * (Math.sin(2 * Math.PI * 2 * t + 0.4) + 0.3 * Math.sin(2 * Math.PI * 4 * t + 1.1)) / 1.3;
// Samples of WAVE: n per second, rounded to the 2^bits heights a sample can have (0..1).
const sampled = (n, bits = 0) => Array.from({ length: n }, (_, k) => {
  const v = WAVE(slotT(k, n));
  if (!bits) return v;
  const top = 2 ** bits - 1;
  return Math.round(v * top) / top;
});

// A sound wave of a given loudness (amplitude 0..1), centred on the middle line.
function loudWave(s, x, y, w, h, amp, { label, cycles = 4 } = {}) {
  K.box(s, { x, y, w, h, fill: P.code, line: P.line, lw: 1, r: 0.04 });
  hline(s, x + 0.1, x + w - 0.1, y + h / 2, { color: P.line, width: 0.75 });
  const n = 160, pts = [];
  for (let i = 0; i <= n; i++) pts.push([x + 0.1 + (i / n) * (w - 0.2), y + h / 2 - amp * (h / 2 - 0.1) * Math.sin(2 * Math.PI * cycles * i / n)]);
  poly(s, pts, { color: P.gold, width: 3.5 });
  if (label) K.text(s, label, { x: x + 0.12, y: y + 0.06, w: 0.6, h: 0.45, fontFace: MONO, fontSize: 24, bold: true, color: P.off, valign: 'middle' });
}

const label = (s, t, x, y = 1.35, w = 4) => K.text(s, t, { x, y, w, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });

// The routine's steps along the bottom, each appearing on the click that does it (as build_L5.cjs).
function buildStrip(s, steps, at) {
  const y = 6.08, h = 0.62, iw = 12.13 / steps.length, bd = 0.36;
  steps.forEach((t, i) => K.onClick(s, at[i], () => {
    K.box(s, { x: M + 0.05 + i * iw, y: y + 0.05, w: iw - 0.1, h: h - 0.1, fill: P.panel, line: P.gold, lw: 2.5, r: 0.08 });
    K.badge(s, i + 1, M + 0.2 + i * iw, y + (h - bd) / 2, bd);
    K.text(s, t, { x: M + 0.68 + i * iw, y, w: iw - 0.75, h, fontSize: 18, valign: 'middle' });
  }));
}
// The 4 2 1 headings for a 3-bit code (Lesson 1's headings, three of them).
function code421(s, x, y, code, { cw = 0.62, size = 26 } = {}) {
  [4, 2, 1].forEach((hd, i) => {
    K.text(s, String(hd), { x: x + i * cw, y, w: cw, h: 0.42, fontFace: MONO, fontSize: 18, bold: true, color: P.muted, align: 'center', valign: 'middle' });
    K.box(s, { x: x + i * cw + 0.04, y: y + 0.45, w: cw - 0.08, h: 0.62, fill: P.code, line: code[i] === '1' ? P.gold : P.line, lw: code[i] === '1' ? 2.5 : 1, r: 0.05 });
    K.text(s, code[i], { x: x + i * cw, y: y + 0.45, w: cw, h: 0.62, fontFace: MONO, fontSize: size, bold: true, color: P.off, align: 'center', valign: 'middle' });
  });
}

// ═══════════════ THE DECK ═══════════════

// 1–2 · Recap & Recall: one card from four lessons, each a different method. Binary → denary with 4 2 1 and
// bit depth (a 2 for each bit) both come back today.
const RECALL = recallQuestions([
  { pill: 'LAST LESSON', type: 'write', q: '3 bits per pixel: how many colours?', a: '8', why: 'A 2 for each bit: 2 × 2 × 2 = 8' },
  { pill: 'LESSON 4', type: 'mcq', q: 'What does 1 OR 0 give?', opts: ['0', '1', '2'], optsMono: true, a: 'B — 1', why: 'OR gives 1 when either input is 1' },
  { pill: 'LESSON 2', type: 'write', q: 'Add 0011 + 0010', a: '0101', why: '3 + 2 = 5' },
  { pill: 'LESSON 1', type: 'write', q: 'Convert 0110 to denary', a: '6', why: '4 + 2 = 6' },
]);
S.recallStarter(K, { section: 'Recap & Recall', questions: RECALL, time: '4 MIN',
  notes: 'Do Now, no notes. Q1 last lesson (bit depth), Q2 Lesson 4 (logic), Q3 Lesson 2 (adding), Q4 Lesson 1 (binary to denary). '
    + 'Q2 is multiple choice so everyone commits. Bit depth and binary to denary both come back today.' });
S.recallAnswers(K, { section: 'Recap & Recall', questions: RECALL,
  notes: 'Q1: anyone with 6 did 3 × 2: write a 2 for each bit, 2 × 2 × 2. Q2: anyone with 0 is thinking AND. '
    + 'Q3: the answer stays in binary, all 4 bits. Q4: 8 4 2 1 over the bits, 4 + 2.' });

// 3–4 · Title, questions
{
  const s = K.newSlide('SZ_COVER', 'Intro');
  K.coverTitle(s, [K.kickerRun('YEAR 8 · DATA REPRESENTATION · LESSON 6'), K.bigRun('Sound', 60),
    { text: 'A wave stored in 1s and 0s', options: { fontFace: HEAD, fontSize: 28, color: P.muted, paraSpaceBefore: 6 } }],
  { x: M + 0.1, y: 2.3, w: 7.4, h: 2.5 });
  const g = { x: 8.4, y: 2.1, w: 4.2, h: 2.6, top: 7, px: (t) => 8.4 + t * 4.2, py: (v) => 2.1 + 2.6 - (v / 7) * 2.6 };
  const vals = [4, 6, 7, 5, 2, 1, 2, 4];
  curve(s, g, vals, { color: P.muted, width: 2 });
  staircase(s, g, vals, { color: P.gold, width: 3.5 });
  s.addNotes('Lesson 6, the last new lesson of the unit. Numbers, text and pictures are all binary. Today: sound. '
    + 'Headphones on for the activity: almost every step has something to listen to.');
}
S.questionsSlide(K, { section: 'Intro', topic: TOPIC, lesson: LESSON,
  notes: 'Same topic question as every lesson; today\'s lesson question underneath. A sound is a smooth wave, but a computer can '
    + 'only store numbers in binary. By the end you can say how it does it, and what makes the file bigger.' });

// 5–7 · Sound is a wave (Task 1)
{
  const s = K.newSlide('SZ_DARK', 'Sound is a wave', 'Sound is a wave');
  const rows = [[0.95, 'Loud'], [0.4, 'Quiet'], [0, 'Silence']];
  rows.forEach(([amp, word], k) => {
    const y = 1.5 + k * 1.3;
    loudWave(s, M, y, 8.2, 1.1, amp);
    K.onClick(s, 1, () => K.text(s, word, { x: M + 8.5, y, w: 3, h: 1.1, fontSize: 26, bold: true, color: P.off, valign: 'middle' }));
  });
  K.onClick(s, 2, () => S.banner(K, s, [{ text: 'Amplitude: ', options: { bold: true, color: P.gold } },
    { text: 'the height of a sound wave. Taller is louder.' }], 5.5, 0.9, 24));
  K.addIcon(s, 'info');
  s.addNotes('Sound travels as a wave: the air goes up and down very fast. Three waves. Ask: which one is the loudest sound? '
    + 'Click 1: the tallest wave is the loudest, a smaller wave is quieter, a flat line is silence. '
    + 'Click 2: the height of the wave has a name, amplitude. On the page they listen to sounds and match each one to its wave.');
}
{
  const s = K.newSlide('SZ_DARK', 'Sound is a wave', 'Which is the quietest?');
  const amps = [0.55, 0.8, 0.25];
  amps.forEach((a, k) => {
    const x = M + k * 4.14;
    loudWave(s, x, 1.7, 3.84, 2.6, a, { label: 'ABC'[k], cycles: 3 });
    K.onClick(s, 1, () => K.text(s, k === 2 ? '✓ Smallest wave' : '✗', { x, y: 4.45, w: 3.84, h: 0.45, fontSize: 20, bold: k === 2,
      color: k === 2 ? P.ok : P.muted, align: 'center', valign: 'middle' }));
  });
  S.banner(K, s, [{ text: 'On your board: ', options: { bold: true, color: P.gold } }, { text: 'which wave is the quietest sound? Write A, B or C.' }], 5.3, 0.85, 22);
  K.timer(s, '1 MIN');
  S.modeChip(K, s, 'YOU DO', true);
  K.addIcon(s, 'practice');
  s.addNotes('Boards up together on 3, 2, 1. Click 1: C, the smallest wave. B is the loudest. Anyone who chose B thinks big means quiet: '
    + 'taller is louder.');
}
taskSlide({ section: 'Sound is a wave', time: '5 MIN',
  tasks: [[1, 'Sound is a wave', 'listen to sounds and match each one to its wave']],
  note: 'Headphones on. Play every sound before you answer.',
  notes: 'Task 1. Step 1: three sounds, three waves: match them by loudness. Step 2: sounds that change as they play (gets louder, '
    + 'gets quieter): match the wave\'s shape. Step 3: drag the words to explain. Task 2 stays locked until Task 1 is passed.' });

// 8–13 · Sampling (Task 2)
// I do: read sample heights off a wave, then write each one in 3 bits (heights 0–7, 4 2 1). Not the page's waves
// (the page's are random per student).
const READ = [3, 6, 7, 5, 2, 1, 2, 5];
{
  const s = K.newSlide('SZ_DARK', 'Sampling', 'Measuring the wave');
  const g = graph(s, { x: M + 0.75, y: 1.55, w: 8.4, h: 3.0, top: 7 });
  curve(s, g, READ, { color: P.gold, width: 3 });
  K.onClick(s, 1, () => READ.forEach((v, k) => vline(s, g.px(slotT(k, 8)), g.y - 0.05, g.y + g.h + 0.05)));
  K.onClick(s, 2, () => READ.forEach((v, k) => dot(s, g.px(slotT(k, 8)), g.py(v))));
  K.onClick(s, 3, () => READ.forEach((v, k) => K.text(s, String(v), { x: g.px(slotT(k, 8)) - 0.45, y: 4.75, w: 0.9, h: 0.45,
    fontFace: MONO, fontSize: 24, bold: true, color: P.off, align: 'center', valign: 'middle' })));
  K.onClick(s, 4, () => READ.forEach((v, k) => K.text(s, bin3(v), { x: g.px(slotT(k, 8)) - 0.5, y: 5.2, w: 1.0, h: 0.45,
    fontFace: MONO, fontSize: 22, bold: true, color: P.gold, align: 'center', valign: 'middle' })));
  K.onClick(s, 2, () => {
    K.box(s, { x: 10.45, y: 1.55, w: 2.28, h: 3.0, fill: P.code, line: P.gold, lw: 2, r: 0.08 });
    K.text(s, [{ text: 'Sample', options: { bold: true, color: P.gold, breakLine: true } },
      { text: 'one measurement of the height of the wave' }], { x: 10.6, y: 1.65, w: 2.0, h: 2.8, fontSize: 20, valign: 'middle' });
  });
  buildStrip(s, ['Up the line to the wave', 'Across to the scale', 'Write the height in 3 bits'], [1, 3, 4]);
  S.modeChip(K, s, 'I DO');
  K.addIcon(s, 'info');
  s.addNotes('I do. A computer can\'t store a smooth wave, only numbers. So it measures the height of the wave again and again, '
    + 'at regular times. Click 1: the dotted lines are the times it measures. Click 2: each measurement is a sample. '
    + 'Click 3: go up each line to the dot, then across to the scale: 3, 6, 7, 5, 2, 1, 2, 5. '
    + 'Click 4: each height in binary. Heights 0 to 7 fit in 3 bits, with 4 2 1 as the headings: 3 is 2 + 1, 011; 6 is 4 + 2, 110. '
    + 'Those 1s and 0s are the sound.');
}
const YOU_READ = [1, 5, 6, 3];
for (const reveal of [false, true]) {
  const s = K.newSlide('SZ_DARK', 'Sampling', reveal ? 'Store the samples — answers' : 'Store the samples');
  const g = graph(s, { x: M + 0.75, y: 1.55, w: 5.6, h: 3.3, top: 7 });
  curve(s, g, YOU_READ, { color: P.gold, width: 3 });
  YOU_READ.forEach((v, k) => {
    const x = g.px(slotT(k, 4));
    vline(s, x, g.y - 0.05, g.y + g.h + 0.05);
    dot(s, x, g.py(v));
    K.text(s, String(k + 1), { x: x - 0.3, y: g.y + g.h + 0.15, w: 0.6, h: 0.4, fontSize: 18, bold: true, color: P.muted, align: 'center', valign: 'middle' });
  });
  K.text(s, 'Sample', { x: g.x - 0.8, y: g.y + g.h + 0.15, w: 1.6, h: 0.4, fontSize: 18, bold: true, color: P.muted, align: 'left', valign: 'middle' });
  YOU_READ.forEach((v, k) => {
    const y = 1.55 + k * 0.85, given = k === 0;
    K.box(s, { x: 7.75, y, w: 4.98, h: 0.72, fill: P.panel, line: P.line, r: 0.06 });
    K.text(s, `Sample ${k + 1}`, { x: 7.95, y, w: 1.7, h: 0.72, fontSize: 20, bold: true, color: P.off, valign: 'middle' });
    const shown = given || reveal;
    K.text(s, shown ? `${v} = ${bin3(v)}` : '?', { x: 9.7, y, w: 2.9, h: 0.72, fontFace: MONO, fontSize: 28, bold: true,
      color: given ? P.off : (reveal ? P.ok : P.gold), valign: 'middle' });
  });
  S.banner(K, s, reveal ? [{ text: 'Height first, then 4 2 1: ', options: { bold: true, color: P.gold } }, { text: 'every sample in 3 bits.' }]
    : [{ text: 'On your board: ', options: { bold: true, color: P.gold } }, { text: 'samples 2, 3 and 4 in 3 bits. Sample 1 is done.' }], 5.55, 0.85, 22);
  if (!reveal) { K.timer(s, '2 MIN'); S.modeChip(K, s, 'YOU DO', true); }
  K.addIcon(s, reveal ? 'feedback' : 'practice');
  s.addNotes(reveal ? 'Sample 2: 5 = 4 + 1, 101. Sample 3: 6 = 4 + 2, 110. Sample 4: 3 = 2 + 1, 011. Anyone with 11 for 3 left out the 0: '
    + 'every sample has all 3 bits.'
    : 'Boards. Up the dotted line to the dot, across to the scale, then 4 2 1. Write the height and the bits.');
}
// The computer plays it back: codes → heights → points → joined up.
const PLAY = ['100', '110', '111', '110', '100', '010', '001', '010'];
{
  const s = K.newSlide('SZ_DARK', 'Sampling', 'From binary back to sound');
  const g = graph(s, { x: M + 0.75, y: 2.35, w: 8.4, h: 2.6, top: 7, ls: 16 });
  PLAY.forEach((c, k) => {
    const x = g.px(slotT(k, 8)), v = parseInt(c, 2);
    K.text(s, c, { x: x - 0.5, y: 1.45, w: 1.0, h: 0.42, fontFace: MONO, fontSize: 22, bold: true, color: P.gold, align: 'center', valign: 'middle' });
    K.onClick(s, 1, () => K.text(s, String(v), { x: x - 0.45, y: 1.85, w: 0.9, h: 0.4, fontFace: MONO, fontSize: 22, bold: true, color: P.off, align: 'center', valign: 'middle' }));
    K.onClick(s, 2, () => dot(s, x, g.py(v)));
  });
  K.onClick(s, 3, () => curve(s, g, PLAY.map((c) => parseInt(c, 2)), { color: P.gold, width: 3 }));
  buildStrip(s, ['Turn each code into denary', 'Mark that height', 'Join them up and play'], [1, 2, 3]);
  S.modeChip(K, s, 'I DO');
  K.addIcon(s, 'info');
  s.addNotes('I do. Now the other way: this is what your computer does when it plays a sound. It opens on the codes. '
    + 'Click 1: each code into denary with 4 2 1: 100 is 4, 110 is 6, 111 is 7. Click 2: mark each height in its sample\'s column. '
    + 'Click 3: join them up: that is the wave the speaker plays. On the page they do this and then play their own samples.');
}
taskSlide({ section: 'Sampling', time: '8 MIN',
  tasks: [[2, 'Sampling', 'read the height of each sample, store it in binary, then play binary back']],
  note: 'Sample 1 is done for you on screen each time: watch it first.',
  notes: 'Task 2. Step 1: read the heights of 8 samples. Step 2: heights and 3 bits. Step 3: the other way, codes to heights: they tap '
    + 'each height, then play their samples as a sound. Each step models sample 1 first.' });

// 14–16 · Sample rate (Task 3)
{
  const s = K.newSlide('SZ_DARK', 'Sample rate', 'More samples every second');
  const real = (t) => WAVE(t) * 7;
  [[5, 'A', M + 0.75], [14, 'B', M + 6.95]].forEach(([n, L, x], k) => {
    const draw = () => {
      const g = graph(s, { x, y: 1.85, w: 5.0, h: 2.6, top: 7, labels: false });
      realWave(s, g, real);
      staircase(s, g, sampled(n).map((v) => v * 7));
      sampled(n).forEach((v, i) => dot(s, g.px(slotT(i, n)), g.py(v * 7), 0.16));
      K.text(s, `${L}   ${n} samples in 1 second`, { x: x - 0.12, y: 1.3, w: 5.3, h: 0.42, fontSize: 20, bold: true, color: P.off, valign: 'middle' });
    };
    k ? K.onClick(s, 1, draw) : draw();
  });
  // Key: line style as well as colour (rule 1).
  const ky = 4.72;
  poly(s, [[M + 0.75, ky + 0.2], [M + 1.55, ky + 0.2]], { color: WIRE, width: 2, dash: 'dash' });
  K.text(s, 'The real wave', { x: M + 1.7, y: ky, w: 2.6, h: 0.4, fontSize: 18, color: P.off, valign: 'middle' });
  poly(s, [[M + 4.4, ky + 0.2], [M + 5.2, ky + 0.2]], { color: P.gold, width: 3.5 });
  K.text(s, 'What the computer stores', { x: M + 5.35, y: ky, w: 4, h: 0.4, fontSize: 18, color: P.off, valign: 'middle' });
  K.onClick(s, 2, () => S.banner(K, s, [{ text: 'Sample rate: ', options: { bold: true, color: P.gold } },
    { text: 'samples per second. Higher is closer to the real wave.' }], 5.3, 0.9, 24));
  K.isys(s, ISYS_RATE);
  K.addIcon(s, 'info');
  s.addNotes('The same wave, 1 second of it. A takes 5 samples in that second. Each sample is held until the next one, so the stored '
    + 'sound is a staircase. Ask: does it look like the real wave? Click 1: B takes 14 samples in the same second: much closer. '
    + 'Click 2: the number of samples per second is the sample rate. Higher sounds better. A CD takes 44,100 samples every second.');
}
{
  const s = K.newSlide('SZ_DARK', 'Sample rate', 'Highest sample rate?');
  const counts = [6, 11, 4];
  counts.forEach((n, k) => {
    const x = M + 0.15 + k * 4.14, g = graph(s, { x, y: 2.05, w: 3.55, h: 2.1, top: 7, labels: false, grid: false });
    realWave(s, g, (t) => WAVE(t) * 7);
    staircase(s, g, sampled(n).map((v) => v * 7));
    K.text(s, 'ABC'[k], { x: x - 0.12, y: 1.4, w: 3.8, h: 0.5, fontFace: MONO, fontSize: 26, bold: true, color: P.off, align: 'center', valign: 'middle' });
    K.onClick(s, 1, () => K.text(s, (k === 1 ? '✓ ' : '✗ ') + `${n} samples a second`, { x: x - 0.12, y: 4.4, w: 3.8, h: 0.45, fontSize: 18,
      bold: k === 1, color: k === 1 ? P.ok : P.muted, align: 'center', valign: 'middle' }));
  });
  S.banner(K, s, [{ text: 'On your board: ', options: { bold: true, color: P.gold } }, { text: 'each graph is 1 second. Which has the highest sample rate?' }], 5.3, 0.85, 22);
  K.timer(s, '1 MIN');
  S.modeChip(K, s, 'YOU DO', true);
  K.addIcon(s, 'practice');
  s.addNotes('Boards up on 3, 2, 1. Count the steps in each staircase: each step is one sample. Click 1: B, 11 samples in a second, and '
    + 'it is the closest to the real wave. C has only 4.');
}
taskSlide({ section: 'Sample rate', time: '6 MIN',
  tasks: [[3, 'Sample rate', 'count the samples in a second, then put recordings in order by ear']],
  note: 'Headphones on. Listen for the high sounds and a buzzy edge.',
  notes: 'Task 3. Step 1: count the dots on two graphs and say which rebuild is closer; they hear the tune at a low and a high sample rate. '
    + 'Steps 2 and 3: three recordings of a tune, then a voice: put them in order of sample rate by ear.' });

// 17–20 · Bit depth (Task 4)
{
  const s = K.newSlide('SZ_DARK', 'Bit depth', 'More bits, more heights');
  const real = (t) => WAVE(t);
  [1, 2, 3].forEach((b, k) => {
    const draw = () => {
      const top = 2 ** b - 1, x = M + 0.95 + k * 4.14;
      const labels = Array.from({ length: top + 1 }, (_, v) => v.toString(2).padStart(b, '0'));
      const g = graph(s, { x, y: 1.95, w: 2.75, h: 2.6, top, labels, lw: 0.55, ls: b === 3 ? 16 : 18 });
      realWave(s, g, (t) => real(t) * top);
      staircase(s, g, sampled(12, b).map((v) => v * top));
      K.text(s, `${b} bit${b > 1 ? 's' : ''} · ${2 ** b} heights`, { x: x - 0.75, y: 1.35, w: 3.6, h: 0.45, fontSize: 20, bold: true, color: P.off, align: 'center', valign: 'middle' });
      // The rule, taught directly: one 2 for each bit, timesed together (Nick, 2026-12-11).
      K.text(s, (b > 1 ? `${Array(b).fill(2).join(' × ')} = ${2 ** b}` : '2'), { x: x - 0.75, y: 4.62, w: 3.6, h: 0.42, fontFace: MONO, fontSize: 20, bold: true, color: P.gold, align: 'center', valign: 'middle' });
    };
    k ? K.onClick(s, k, draw) : draw();
  });
  K.onClick(s, 3, () => S.banner(K, s, [{ text: 'Bit depth: ', options: { bold: true, color: P.gold } },
    { text: 'bits per sample. Heights: a 2 for each bit, timesed together.' }], 5.15, 0.9, 24));
  K.isys(s, ISYS_DEPTH);
  K.addIcon(s, 'info');
  s.addNotes('Last lesson, bit depth was bits per pixel. For sound it is bits per sample: how many bits each height uses. '
    + '1 bit: two codes, 0 and 1, so a sample can only be at the bottom or the top. Count the heights on the left: two. '
    + 'Click 1: 2 bits, four codes, four heights: 2 × 2, closer. Click 2: ask first, how many heights with 3 bits? A 2 for each bit: 2 × 2 × 2 = 8, as with colours. '
    + 'Click 3: the keyword and the rule (not bits × 2: 3 bits is not 6). More heights means each sample is closer to the real height: more accurate, so it sounds better.');
}
// Card 3 is one sample's code in a box, as on the page (bitcount / lev steps).
const DEPTH_YOU = [
  { q: '3 bits\nper sample', a: '8 heights', why: '2 × 2 × 2 = 8' },
  { q: '5 bits\nper sample', a: '32 heights', why: '2 × 2 × 2 × 2 × 2 = 32' },
  { q: ' ', a: '4 bits', why: 'Count the bits in the box' },
];
function oneSample(s) {
  const x = M + 2 * 4.14;
  K.text(s, 'One sample', { x, y: 1.85, w: 3.84, h: 0.45, fontSize: 20, bold: true, color: P.off, align: 'center', valign: 'middle' });
  K.box(s, { x: x + 0.97, y: 2.35, w: 1.9, h: 0.68, fill: P.code, line: P.gold, lw: 2, r: 0.05 });
  K.text(s, '1011', { x: x + 0.97, y: 2.35, w: 1.9, h: 0.68, fontFace: MONO, fontSize: 32, bold: true, color: P.off, align: 'center', valign: 'middle' });
}
oneSample(youDoSlide({ section: 'Bit depth', items: DEPTH_YOU, qSize: 28, time: '2 MIN',
  prompt: 'A 2 for each bit, then times them. How many heights for cards 1 and 2? What is the bit depth of card 3?',
  notes: 'Boards. Card 3 turns it round: count the bits in the one sample. Some will write 11 (reading 1011 as a number): bit depth counts bits. '
    + 'Write a 2 for each bit, then times them.' }));
oneSample(youDoSlide({ section: 'Bit depth', title: 'Your turn — answers', items: DEPTH_YOU, qSize: 28, reveal: true,
  takeaway: [{ text: 'A 2 for each bit, ', options: { bold: true, color: P.gold } }, { text: 'then times them: 5 bits = 2 × 2 × 2 × 2 × 2 = 32.' }],
  notes: 'Anyone with 10 for card 2 did 5 × 2: write the 2s out, 2 × 2 × 2 × 2 × 2. Same rule as colours last lesson.' }));
taskSlide({ section: 'Bit depth', time: '8 MIN',
  tasks: [[4, 'Bit depth', 'count the heights, use the rule, then put recordings in order by ear']],
  note: 'Each box is one sample. Count the 0s and 1s in one box.',
  notes: 'Task 4. Step 1: tap 1 to 4 bits, count the heights and listen. Step 2: count samples and bits per sample. Step 3: the rule, a 2 '
    + 'under every bit, times them (2 to 5 bits). Step 4: bit depth and heights from a sample\'s code. '
    + 'Step 5: three recordings of a voice in order of bit depth, by ear: listen for hiss and crackle.' });

// 21–24 · Quality or size? (Task 5, plenary, Sound Rush)
{
  const s = K.newSlide('SZ_DARK', 'Quality or size?', 'Better quality, bigger file');
  const rows = [[8000, 8], [22050, 16], [44100, 16]];
  const max = 44100 * 16, bw = 6.2;
  K.text(s, 'Samples per second × bits per sample', { x: M, y: 1.35, w: 7, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
  K.text(s, 'Bits for 1 second', { x: M + 6.3, y: 1.35, w: 3, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
  rows.forEach(([r, b], k) => {
    const y = 1.9 + k * 1.05, bits = r * b;
    const draw = () => {
      K.text(s, `${r.toLocaleString('en-GB')} × ${b}`, { x: M, y, w: 3.2, h: 0.8, fontFace: MONO, fontSize: 26, bold: true, color: P.off, valign: 'middle' });
      K.box(s, { x: M + 3.3, y: y + 0.12, w: Math.max(0.12, (bits / max) * bw), h: 0.56, fill: P.gold, r: 0.04 });
      K.text(s, bits.toLocaleString('en-GB'), { x: M + 3.45 + (bits / max) * bw, y, w: 2.6, h: 0.8, fontFace: MONO, fontSize: 24, bold: true, color: P.off, valign: 'middle' });
      if (r === 44100) K.text(s, 'CD', { x: M + 3.4, y, w: 1, h: 0.8, fontSize: 20, bold: true, color: P.charcoal, valign: 'middle' });
    };
    k ? K.onClick(s, k, draw) : draw();
  });
  K.onClick(s, 3, () => S.banner(K, s, [{ text: 'Better quality always means a bigger file. ', options: { bold: true, color: P.gold } },
    { text: 'A stream needs small files so it doesn\'t buffer.' }], 5.2, 0.95, 22));
  K.addIcon(s, 'info');
  s.addNotes('Every sample needs its own bits. So 1 second of sound is the samples per second times the bits per sample. '
    + '8,000 samples of 8 bits: 64,000 bits. Click 1: a higher sample rate and bit depth: sounds better, but over five times the bits. '
    + 'Click 2: CD quality, over ten times. Click 3: the trade-off. A stream on a slow connection has to download while you listen: '
    + 'if the file is too big it stops to buffer. So pick the lowest settings that still sound good enough for the job.');
}
const ab = (a, b) => [`A  ${a}`, `B  ${b}`].map((l) => l.padEnd(15).replace(/ /g, ' ')).join('\n');
const SIZE_YOU = [
  { q: ab('8,000 × 8', '8,000 × 16'), a: 'B', why: 'More bits per sample' },
  { q: ab('44,100 × 16', '22,050 × 16'), a: 'A', why: 'More samples per second' },
  { q: ab('11,025 × 16', '44,100 × 8'), a: 'B', why: '352,800 bits, not 176,400' },
];
youDoSlide({ section: 'Quality or size?', title: 'Which file is bigger?', items: SIZE_YOU, qSize: 22, time: '2 MIN',
  prompt: 'samples per second × bits per sample. Which file is bigger, A or B? Card 3 is the hard one.',
  notes: 'Boards: A or B. Cards 1 and 2 change one thing each. Card 3 changes both: B has 4 times the samples and half the bits, '
    + 'so B is bigger. Calculators are fine for card 3.' });
youDoSlide({ section: 'Quality or size?', title: 'Which file is bigger? — answers', items: SIZE_YOU, qSize: 22, reveal: true,
  takeaway: [{ text: 'Every sample needs its own bits: ', options: { bold: true, color: P.gold } }, { text: 'samples per second × bits per sample.' }],
  notes: 'Card 3: 11,025 × 16 = 176,400 bits; 44,100 × 8 = 352,800 bits. Then ask: which would you pick for a podcast on a weak phone '
    + 'signal? The smallest one where every word is still clear. That is the last step of Task 5.' });
taskSlide({ section: 'Quality or size?', time: '15 MIN',
  tasks: [[5, 'Quality or size?', 'move the sliders and listen, then pick the lowest settings for a job'], [6, 'Plenary', '5 in a row'],
    ['★', 'Sound Rush', 'beat your best score']],
  notes: 'Task 5: the sliders change sample rate and bit depth while it plays, with the file size; they fill in the table, pick the '
    + 'smallest recording that is good enough for a podcast or a music stream, then drag words to explain. Task 6: 5 in a row; one wrong '
    + 'answer starts it again. Sound Rush is the extension: sound questions first, then the rest of the unit joins in. '
    + 'Best scores show on the hub\'s Live leaderboard. The game does not change their grade.' });

// 25 · Plenary
{
  const s = S.plenarySlide(K, { section: 'Plenary', lesson: LESSON,
    tasks: ['A sample is stored as 101. What height is it?', 'Why does a higher sample rate mean a bigger file?'],
    notes: 'Exit task on boards, then click for each answer. 1: 4 + 1 = 5. 2: more samples every second, and every sample needs its own bits. '
      + 'Then the lesson question aloud: the computer measures the wave\'s height again and again (samples), and stores each height in binary.' });
  K.onClick(s, 1, () => K.text(s, [{ text: '5', options: { color: P.ok } }, { text: '   4 + 1', options: { color: P.muted, fontSize: 20 } }],
    { x: M + 0.7, y: 3.75, w: 8, h: 0.55, fontFace: MONO, fontSize: 26, bold: true, valign: 'middle' }));
  K.onClick(s, 2, () => K.text(s, 'More samples every second, and every sample needs its own bits.',
    { x: M + 0.7, y: 5.0, w: 11, h: 0.5, fontSize: 22, bold: true, color: P.ok, valign: 'middle' }));
  K.onClick(s, 3, () => S.banner(K, s, [{ text: 'Answer: ', options: { bold: true, color: P.gold } },
    { text: 'measure the wave\'s height again and again, and store each sample in binary.' }], 5.65, 0.85, 22));
}

// DECK_OUT writes somewhere else (e.g. a preview while the deck is open in PowerPoint).
K.write(process.env.DECK_OUT || path.join(__dirname, 'L6_Sound.pptx'));
