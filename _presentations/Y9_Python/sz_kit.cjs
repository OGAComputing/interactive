// Station Zero slide kit — shared by every Y9 Python deck builder (lesson decks and the template).
// Follows _presentations/ppt-guidelines.md §9. README.md in this folder holds the rules and feedback log.
//
//   const { createDeck } = require('./sz_kit.cjs');
//   const K = createDeck({ title, footerText });
//   const s = K.newSlide('SZ_DARK', 'Section', 'Slide title');   // layouts: SZ_DARK, SZ_LIGHT, SZ_COVER
//   …
//   K.write('Deck.pptx');

const path = require('path');
// Falls back to the global npm folder, so `npm install -g pptxgenjs` is enough (jszip comes with it).
const requireGlobal = (name) => {
  try { return require(name); } catch {
    const root = require('child_process').execSync('npm root -g').toString().trim();
    try { return require(path.join(root, name)); } catch { return require(path.join(root, 'pptxgenjs', 'node_modules', name)); }
  }
};
const pptxgen = requireGlobal('pptxgenjs');

// Rules 2 and 3 of ppt-guidelines.md §9 (sentence-case labels, cover titles, unique titles, dashed green lines):
// shared with the Y10 kit in ../deck_rules.cjs.
const { isCapsLabel, caseLabel, placeTitles, uniqueTitles: uniqueTitlesIn } = require('../deck_rules.cjs');

// fonts: { head, body, mono } to swap the typefaces (other units use Google fonts; Y9 keeps Cambria / Calibri / Consolas).
// palette: overrides any of P's colours below, so another unit can have its own look (Y9 keeps the defaults).
// template: true for the deck template only (it shows one ISYS example; a lesson needs 1–3 phrases, see ../isys.cjs).
// isysMax: 4 only where Nick has allowed a lesson a fourth phrase (ppt-guidelines.md §10).
// hub: { card, year, topic } adds a hidden slide "Before the lesson: assign it on the hub" before the ISYS slide, with
//   screenshots of the hub's buttons (hub/*.png, from the hub's ?demo mode). card = the lesson card's title on the hub
//   (activities.json), e.g. { card: 'The Drone — Functions', year: 'Year 9', topic: 'Python' }.
//   Optional, for a lesson that needs more (L7): live / liveNote reword step 4 (slide / notes), and
//   extra: { t, img, ratio, alt, note } adds a step 5.
// light: overrides any of the light theme's colours (L below), so a unit has its own light look.
function createDeck({ title, footerText, author = 'Nicholas Houlton', station: startState = 'none', fonts = {}, palette = {}, light = {}, template = false, isysMax = 3, hub = null }) {
// ── Palette ─────────────────────────────────────────────────────────────────
// Approved: charcoal / gold / off-white. Station Zero adds phosphor green (story text only)
// and alarm red (error messages only).
const P = {
  charcoal: '1E1E24', deep: '141418', panel: '2A2A32', code: '111115', line: '3A3A44',
  gold: 'D8A73D', off: 'F5F5F3', muted: 'A9A9B4', dim: '6E6E7A',
  str: 'E69F00', int: '56B4E9', fn: 'E8C878',
  green: '7FD99A', termBg: '0D1310', termLine: '2C4434',
  red: 'FF6B6B', ok: '7FD99A',
  ink: '1E1E24', paper: 'F5F5F3', card: 'FFFFFF', cardLine: 'D6D5D0', inkMuted: '55555F',
  pillBg: 'EDE6D3', pillInk: '7A5A12', paperDim: '8A8A93', hlBg: '2B2618', outBg: '0A0A0D', lt2: 'E9E8E4',
  // The hidden teacher slides' boxes: lighter than panel, with a gold edge, so they show on a projector (Nick, 2026-12-05).
  teacherBox: '34343F',
  ...palette,
};
const HEAD = fonts.head || 'Cambria', BODY = fonts.body || 'Calibri', MONO = fonts.mono || 'Consolas';
// ── Light theme (ppt-guidelines.md §9) ─────────────────────────────────────
// Builders draw in the dark palette P; write() then turns every teaching slide light with these colours
// (../theme_light.py), by role. Story slides (SZ_COVER: title, chapter card, story so far, the hidden teacher
// slide) stay dark. A unit passes its own light colours, so each keeps its own look: Y9 warm cream and hazard
// gold, Y8 pastel blue and indigo. Every text colour here reaches 4.5:1 on bg, card and code. Code panels are a cool
// slate, so code stands out from the warm cream as it did on the dark slides (Nick, 2026-12-01).
// DECK_THEME=dark builds the old all-dark deck (for comparison only).
const L = {
  bg: 'FAF6EC', card: 'F1EADB', code: 'DFE4EA', hl: 'F6E3B0', lineFill: 'C9BFA8',
  ink: '1E1E24', muted: '55524C', dim: '5F5B53', accentText: '8A5A00', accentLine: '8A5A00', border: '6E4700',
  str: '8C4400', int: '0A5585', fn: '6B2C91', ok: '1B6E35', red: 'B3261E', line: 'A39880',
  ...light,
};
const THEME = {
  name: 'Station Zero',
  headFontFace: HEAD, bodyFontFace: BODY,
  colors: {
    dk1: P.charcoal, lt1: P.off, dk2: P.deep, lt2: P.lt2,
    accent1: P.gold, accent2: P.str, accent3: P.int, accent4: P.green, accent5: P.red, accent6: P.muted,
    hlink: P.int, folHlink: P.muted,
  },
};

const W = 13.333, M = 0.6;
const ICON = {
  clarity: 'ClarityOfLearningIntentions', info: 'NewInformation', practice: 'DeliberatePractice',
  recall: 'RecapAndRecall', feedback: 'Feedback',
};
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };

// ── Layouts ─────────────────────────────────────────────────────────────────
const footer = (color) => ([
  { text: { text: caseLabel(footerText), options: {
    x: M, y: 6.98, w: 6, h: 0.3, fontFace: BODY, fontSize: 12, color, margin: 0 } } },
]);
const titlePh = (color) => ({ placeholder: { options: {
  name: 'title', type: 'title', x: M, y: 0.45, w: 10.3, h: 0.85,
  fontFace: HEAD, fontSize: 36, bold: true, color, align: 'left', valign: 'middle', margin: 0 }, text: '' } });

pres.defineSlideMaster({
  title: 'SZ_DARK', background: { color: P.charcoal },
  objects: [...footer(P.dim), titlePh(P.off)],
  slideNumber: { x: 12.2, y: 6.98, w: 0.55, h: 0.3, fontFace: BODY, fontSize: 12, color: P.dim, align: 'right' },
});
pres.defineSlideMaster({
  title: 'SZ_LIGHT', background: { color: P.paper },
  objects: [...footer(P.paperDim), titlePh(P.ink)],
  slideNumber: { x: 12.2, y: 6.98, w: 0.55, h: 0.3, fontFace: BODY, fontSize: 12, color: P.paperDim, align: 'right' },
});
// Cover slides draw their own big title, but it still goes in the title placeholder (Rule 3: screen readers
// and the Slides outline list slides by title): coverTitle() moves the placeholder to where the slide wants it.
pres.defineSlideMaster({ title: 'SZ_COVER', background: { color: P.deep }, objects: [titlePh(P.off)] });

// ── Station state ───────────────────────────────────────────────────────────
// The slides decay with the story (README.md, "Station state"). Damage is drawn only in the frame:
// edges, corners and the status line above the title. It sits under everything else on the slide,
// so code, terminals and memory boxes always stay clean. Art: station/*.png (make_station_art.py).
// hud: status-line items; a function gets i = slides since this state began (e.g. a falling O2 level).
const STATION = {
  none: {},
  L1:  { frost: true, dot: 'C8E4FF', hud: ['CRYO BAY', 'TEMP −41°C', 'POWER 12%', 'CREW AWAKE 1/5'] },
  L1b: { frost: true, dot: P.str, hud: ['LIFE SUPPORT', (i) => `O2 ${Math.max(9, 94 - i * 3)}%`, 'POWER 31%', 'CREW AWAKE 1/5'] },
  L2:  { edge: 'amber', dot: P.str, hud: ['SENSOR OPS', 'MOTION DETECTED', 'BIO-SCAN: NOT HUMAN'] },
  L3:  { edge: 'red', hazard: true, dot: P.red, hud: ['LOCKDOWN', 'AIRLOCK CYCLING', 'WARDEN: NO RESPONSE'] },
  L4:  { static: true, dot: P.int, hud: ['NAV BEACON', 'SIGNAL WEAK ▂▁▃▁', 'RESCUE SHIP: NO REPLY'] },
  L5:  { cracks: true, edge: 'red_thin', dot: P.red, hud: ['HULL BREACH · DECK 2', 'DRONE ONLINE', 'O2 VENTING'] },
  L6:  { dot: P.gold, hud: ['SYSTEMS CHECK', 'DIAGNOSTIC MODE'] },
  L7:  { cracks: true, edge: 'red', static: true, dot: P.red, hud: ['LAST STAND', 'SYSTEMS DAMAGED', 'RESCUE SHIP DOCKING'] },
};
let state = {}, stateSlide = 0, beatFrom = null;
const beatSlides = [];
// Switch state for the slides that follow. overrides change single layers, e.g. station('L7', { static: false })
// as each system is repaired, or tone the alarm edge down with { edgeFade: 0–100 } (% see-through).
function station(name, overrides = {}) {
  if (!STATION[name]) throw new Error(`Unknown station state "${name}" (${Object.keys(STATION).join(', ')})`);
  state = { ...STATION[name], ...overrides };
  stateSlide = 0;
}
// A story beat: the next slide fades in through black, then whatever damage is new creeps in by itself.
function beat(name, overrides) { const before = state; station(name, overrides); beatFrom = before; }
function drawStation(s, master) {
  const light = master === 'SZ_LIGHT';
  const layers = [['frost', state.frost && !light], ['edge_' + state.edge, !!state.edge], ['hazard', state.hazard],
    ['static', state.static && !light], ['cracks', state.cracks]];
  const isNew = (f) => !!beatFrom && (f.startsWith('edge_') ? f !== 'edge_' + beatFrom.edge : !beatFrom[f]);
  layers.filter(([, on]) => on).forEach(([f]) => s.addImage({ path: path.join(__dirname, 'station', f + '.png'),
    x: 0, y: 0, w: W, h: 7.5, objectName: (isNew(f) ? 'auto · ' : '') + 'station ' + f, altText: '',
    transparency: f.startsWith('edge_') ? state.edgeFade : undefined }));
  if (state.hud) {
    const items = state.hud.map((h) => (typeof h === 'function' ? h(stateSlide) : h));
    s.addText([{ text: '●  ', options: { color: state.dot || P.dim } },
      { text: items.join('   ·   '), options: { color: light ? P.paperDim : P.dim } }],
    { isTextBox: true, x: M, y: 0.08, w: 11.2, h: 0.26, margin: 0, fontFace: MONO, fontSize: 11, charSpacing: 1,
      valign: 'middle', objectName: 'station status' });
  }
  if (beatFrom) { beatSlides.push(slideNo); beatFrom = null; }
  stateSlide++;
}
station(startState);

// ── Helpers ─────────────────────────────────────────────────────────────────
let slideNo = 0;
const sections = new Set(), masterOf = new WeakMap(), sectionOf = new WeakMap();
function newSlide(master, section, title) {
  if (!sections.has(section)) { pres.addSection({ title: section }); sections.add(section); }
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  masterOf.set(s, master);
  sectionOf.set(s, section);
  slideNo++;
  drawStation(s, master);
  if (title) s.addText(title, { placeholder: 'title' });
  return s;
}
// The hidden teacher slides come first, before any builder slide, so slide numbers and story beats line up
// (numbered from 0, see ../isys.cjs). With createDeck({ hub }), slide 0 is "Before the lesson: assign it on the hub"
// (drawn by setupSlide() below) and slide 1 the ISYS list; without it, the ISYS list is slide 0.
// One topic per slide (Nick, 2026-11-30): the two used to share one slide and were squeezed.
pres.addSection({ title: 'Teacher (hidden)' }); sections.add('Teacher (hidden)');
function hiddenSlide() {
  const s = pres.addSlide({ masterName: 'SZ_COVER', sectionTitle: 'Teacher (hidden)' });
  s.hidden = !process.env.DECK_SHOW_HIDDEN;   // DECK_SHOW_HIDDEN=1 shows it, to render and check it
  slideNo++;
  masterOf.set(s, 'SZ_COVER');
  return s;
}
const hubSlide = hub ? hiddenSlide() : null;
const teacherSlide = hiddenSlide();   // ISYS phrases, filled in by write()

// Click animation: everything draw() adds to the slide fades in on click k (1, 2, 3 …), and fades out
// again on click `until` if given (a moving highlight, a value that gets replaced).
// pptxgenjs can't write animations, so this only names the shapes "click<k>[ hide<until>]"; write() adds the timing XML.
// DECK_CLICK=n (checking only) builds every slide as it looks after click n, so a render shows that state.
function onClick(s, k, draw, until) {
  const at = +process.env.DECK_CLICK;
  if (at && (k > at || (until && until <= at))) return;
  const orig = { addText: s.addText, addShape: s.addShape, addImage: s.addImage };
  const tag = (o = {}) => ({ ...o, objectName: `click${k}` + (until ? ` hide${until}` : '')
    + (o.objectName ? ' · ' + o.objectName : '') });
  s.addText = (t, o) => orig.addText.call(s, t, tag(o));
  s.addShape = (type, o) => orig.addShape.call(s, type, tag(o));
  s.addImage = (o) => orig.addImage.call(s, tag(o));
  try { draw(); } finally { Object.assign(s, orig); }
}

// Pillar icon: always added last-ish (after any background shapes), flat, no shadow.
// pos is optional ({ x, y, d }); the default is the standard top-right spot.
function addIcon(s, kind, pos = {}) {
  const d = pos.d || 0.8;
  s.addImage({ path: path.join(__dirname, 'icons', ICON[kind] + '.png'), x: pos.x ?? 12.0, y: pos.y ?? 0.42, w: d, h: d,
    altText: { clarity: 'Clarity of learning intentions', info: 'New information', practice: 'Deliberate practice',
      recall: 'Recap and recall', feedback: 'Feedback' }[kind] });
}
// A short label (letter-spaced, or under 16pt, in capitals) is drawn at 16pt+ in sentence case (Rule 2).
// Bigger capitals in the story (WARDEN shouting) and anything monospace are left alone.
function text(s, t, o) {
  if (isCapsLabel(t) && !/mono|consolas|courier/i.test(o.fontFace || BODY) && (o.charSpacing || (o.fontSize || 18) < 16)) {
    t = caseLabel(t);
    o = { ...o, fontSize: Math.max(16, o.fontSize || 16), charSpacing: 0 };
  }
  s.addText(t, { isTextBox: true, margin: 0, fontFace: BODY, color: P.off, ...o });
}
// The slide's title, drawn where a cover slide wants it (Rule 3): runs = [{ text, options }] (a kicker line, the big
// title, a subtitle), rect = { x, y, w, h }. Must come straight after newSlide(), so it is first in reading order.
// The title must differ from every other slide's: 'Chapter 5 / The Drone' and 'Chapter 5 · Back in / The Drone'.
const titleAt = new Map();   // slide number (1-based) → rect
function coverTitle(s, runs, rect) {
  const n = pres.slides.indexOf(s) + 1;
  s.addText(runs.map((r, i) => ({ text: caseLabel(r.text), options: { breakLine: i < runs.length - 1, ...r.options } })),   // a run may say breakLine: false
    { placeholder: 'title', valign: 'top' });
  titleAt.set(n, rect);
}
function box(s, o) {
  s.addShape(o.r ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, {
    x: o.x, y: o.y, w: o.w, h: o.h, fill: { color: o.fill },
    line: o.line ? { color: o.line, width: o.lw || 1.25 } : { type: 'none' },
    rectRadius: o.r || undefined, objectName: o.name,
  });
}
function chip(s, label, o) { // small uppercase label / pill
  box(s, { x: o.x, y: o.y, w: o.w, h: o.h || 0.36, fill: o.fill, r: 0.18, line: o.line });
  text(s, label, { x: o.x, y: o.y, w: o.w, h: o.h || 0.36, fontSize: o.size || 13, bold: true,
    color: o.color, align: 'center', valign: 'middle', charSpacing: o.cs ?? 1 });
}
function timer(s, label, dark = true) {
  chip(s, '⏱  ' + label, { x: 10.35, y: 0.62, w: 1.4, fill: dark ? P.charcoal : P.paper,
    line: dark ? P.gold : P.ink, color: dark ? P.gold : P.ink, size: 14 });
}
// A line can't have a negative width or height (PowerPoint reports the file as corrupt), so an arrow
// pointing left or up is drawn from its top-left corner and flipped.
function arrow(s, x1, y1, x2, y2, color = P.muted) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: x2 < x1, flipV: y2 < y1, line: { color, width: 2.25, endArrowType: 'triangle' } });
}

// Python syntax colouring → pptxgenjs runs. Strings = str colour, numbers = int colour.
// Keywords (if, elif, else …) and comparison operators (>=, == …) are bold, so a condition stands out.
const BUILTINS = new Set(['print', 'input', 'int', 'str', 'range']);
const KEYWORDS = new Set(['if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'True', 'False', 'import',
  // OCR exam reference language (Y11 J277 decks)
  'then', 'endif', 'endwhile', 'function', 'endfunction', 'procedure', 'endprocedure', 'endswitch', 'MOD', 'DIV']);
function pyRuns(src, size, base = P.off) {
  const runs = [];
  const re = /("[^"\n]*"?|'[^'\n]*'?)|(\b\d+\b)|([A-Za-z_]\w*)|(\s+)|(>=|<=|==|!=|<|>)|(.)/g;
  let m;
  while ((m = re.exec(src))) {
    let color = base, bold = false;
    if (m[1]) color = P.str;
    else if (m[2]) color = P.int;
    else if (m[3] && BUILTINS.has(m[3])) color = P.fn;
    else if (m[3] && KEYWORDS.has(m[3])) bold = true;
    else if (m[5]) bold = true;
    else if (m[6]) color = P.muted;
    runs.push({ text: m[0], options: { color, bold, fontFace: MONO, fontSize: size } });
  }
  return runs;
}
// Code panel: one text box per line so annotations can line up with lines exactly.
// Returns the y-centre of each line.
function codePanel(s, lines, o) {
  const size = o.size || 22, lh = o.lh || size * 1.65 / 72, padY = 0.22, gut = o.nums === false ? 0 : 0.5;
  const h = o.h || lines.length * lh + padY * 2;
  box(s, { x: o.x, y: o.y, w: o.w, h, fill: P.code, line: P.line, r: 0.08, name: o.name || 'code' });
  const ys = [];
  lines.forEach((ln, i) => {
    const y = o.y + padY + i * lh;
    if (o.hl && o.hl.includes(i + 1)) box(s, { x: o.x + 0.06, y, w: o.w - 0.12, h: lh, fill: P.hlBg });
    if (gut) text(s, String(i + (o.first || 1)), { x: o.x + 0.12, y, w: 0.3, h: lh, fontFace: MONO, fontSize: size - 4,
      color: P.dim, align: 'right', valign: 'middle' });
    s.addText(pyRuns(ln, size), { isTextBox: true, x: o.x + 0.2 + gut, y, w: o.w - 0.3 - gut, h: lh,
      margin: 0, valign: 'middle' });
    ys.push(y + lh / 2);
  });
  return { ys, h, lh };
}
// Terminal panel (program output, or story text in phosphor green).
function terminal(s, lines, o) {
  const size = o.size || 20, lh = o.lh || size * 1.6 / 72, pad = 0.25;
  const story = o.story;
  // o.h is a minimum: a longer story log stretches the panel instead of spilling out below it
  const h = Math.max(o.h || 0, lines.length * lh + pad * 2 + (o.label ? 0.35 : 0));
  box(s, { x: o.x, y: o.y, w: o.w, h, fill: story ? P.termBg : P.outBg, line: story ? P.termLine : P.line, r: 0.08,
    name: o.name || 'terminal' });
  let y = o.y + pad;
  if (o.label) {
    text(s, o.label, { x: o.x + 0.25, y: y - 0.05, w: o.w - 0.5, h: 0.3, fontSize: 12, bold: true,
      color: story ? P.green : P.muted, charSpacing: 2 });
    y += 0.35;
  }
  const ys = [];
  lines.forEach((ln) => {
    const runs = (Array.isArray(ln) ? ln : [{ text: ln }]).map(r => ({ text: r.text, options: {
      fontFace: MONO, fontSize: size, color: r.color || (story ? P.green : P.off), bold: !!r.bold } }));
    s.addText(runs, { isTextBox: true, x: o.x + 0.25, y, w: o.w - 0.5, h: lh, margin: 0, valign: 'middle' });
    ys.push(y + lh / 2);
    y += lh;
  });
  return { ys, h };
}
// Variable box, styled like the activities' memory view: label chip "name · type" in the
// type's colour, value inside. Strings show their quotes.
function varBox(s, o) {
  const c = o.type === 'str' ? P.str : o.type === 'int' ? P.int : P.muted;
  const w = o.w || 2.2, h = o.h || 0.95;
  box(s, { x: o.x, y: o.y, w, h, fill: P.code, line: c, lw: 2, r: 0.06 });
  const lab = o.name ? `${o.name}  ·  ${o.type}` : o.type;
  const lw = Math.max(0.9, lab.length * 0.11 + 0.3);
  box(s, { x: o.x + 0.15, y: o.y - 0.2, w: lw, h: 0.38, fill: c, r: 0.05 });
  text(s, lab, { x: o.x + 0.15, y: o.y - 0.2, w: lw, h: 0.38, fontFace: MONO, fontSize: 14, bold: true,
    color: P.code, align: 'center', valign: 'middle' });
  text(s, o.value, { x: o.x + 0.1, y: o.y + 0.2, w: w - 0.2, h: h - 0.25, fontFace: MONO, fontSize: o.size || 26,
    color: P.off, align: 'center', valign: 'middle' });
}
function badge(s, n, x, y, d = 0.48, fill = P.gold, color = P.charcoal) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: 'none' } });
  text(s, String(n), { x, y, w: d, h: d, fontSize: d > 0.45 ? 20 : 16, bold: true, color, align: 'center', valign: 'middle',
    fontFace: HEAD });
}

pres.title = title;
pres.author = author;

// Recap & Recall: 2×2 question cards. reveal = the dark answers version (same layout).
const CARD = { w: 5.92, h: 2.5, xs: [M, M + 5.92 + 0.3], ys: [1.75, 1.75 + 2.5 + 0.15] };
function recallCards(s, questions, reveal) {
  questions.forEach((q, i) => {
    const x = CARD.xs[i % 2], y = CARD.ys[Math.floor(i / 2)];
    box(s, { x, y, w: CARD.w, h: CARD.h, r: 0.08, fill: reveal ? P.panel : P.card, line: reveal ? P.line : P.cardLine,
      name: `q${i + 1}` });
    const ink = reveal ? P.off : P.ink;
    badge(s, i + 1, x + 0.25, y + 0.22, 0.42, reveal ? P.gold : P.ink, reveal ? P.charcoal : P.paper);
    chip(s, q.pill, { x: x + 0.8, y: y + 0.25, w: 1.75, h: 0.34, size: 12, fill: reveal ? P.charcoal : P.pillBg,
      color: reveal ? P.gold : P.pillInk, line: reveal ? P.gold : undefined });
    chip(s, q.type === 'mcq' ? 'CHOOSE A, B OR C' : 'WRITE IT', { x: x + 2.65, y: y + 0.25, w: 1.95, h: 0.34, size: 12,
      fill: reveal ? P.charcoal : P.paper, color: reveal ? P.muted : P.inkMuted, line: reveal ? P.line : P.cardLine });
    // lines: 2 for a two-line question (Y11 exam questions); the body moves down to make room.
    const qh = q.lines === 2 ? 0.8 : 0.45;
    text(s, q.q, { x: x + 0.25, y: y + 0.7, w: CARD.w - 0.5, h: qh, fontSize: 20, bold: true, color: ink, ...(q.lines === 2 && { valign: 'top' }) });
    // body: code and/or options
    let by = y + 0.7 + qh;
    // hint: one line of help under the question, on the starter only (the answers slide puts the answer there).
    // Nick added the first one by hand in Slides (Y8 L2 Q1, 2026-11-17); keep hints here so a republish keeps them.
    if (q.hint && !reveal) text(s, q.hint, { x: x + 0.25, y: by, w: CARD.w - 0.5, h: 0.4, fontSize: 20, color: ink });
    // a write-it card with 3+ code lines has no room for the answer underneath: code on the left, answer beside it
    const side = q.type === 'write' && (q.code?.length || 0) >= 3;
    const codeW = q.type === 'mcq' && q.code?.length ? 2.5 : side ? 3.1 : CARD.w - 0.5;
    if (q.code?.length) {
      const lh = 0.33;
      box(s, { x: x + 0.25, y: by, w: codeW, h: q.code.length * lh + 0.2, fill: P.code, r: 0.06 });
      q.code.forEach((ln, j) => s.addText(pyRuns(ln, 18), { isTextBox: true, x: x + 0.4, y: by + 0.1 + j * lh,
        w: codeW - 0.3, h: lh, margin: 0, valign: 'middle' }));
    }
    if (q.type === 'mcq') {
      const ox = q.code?.length ? x + 3.0 : x + 0.25, oy = by;
      q.opts.forEach((o, j) => {
        const right = reveal && q.a.startsWith('ABC'[j]);
        // the right answer carries a tick as well as green (Rule 1)
        text(s, [{ text: (right ? '✓ ' : '') + 'ABC'[j] + '   ', options: { bold: true, color: right ? P.ok : (reveal ? P.gold : P.pillInk) } },
          { text: o, options: { color: right ? P.ok : (reveal ? P.muted : P.ink), bold: right,
            fontFace: q.optsMono ? MONO : BODY } }],
          { x: right ? ox - 0.28 : ox, y: oy + j * 0.36, w: (q.code?.length ? 0.75 : 3.3) + (right ? 0.28 : 0), h: 0.36,
            fontSize: 18, valign: 'middle' });
      });
    }
    if (reveal && side) {
      text(s, [{ text: '✓ ', options: { bold: true, color: P.ok, fontSize: 22 } },
        { text: q.a, options: { bold: true, color: P.ok, fontSize: 22, fontFace: q.aMono ? MONO : BODY, breakLine: true } },
        { text: q.why, options: { color: P.muted, fontSize: 18, fontFace: q.whyMono ? MONO : BODY } }],
        { x: x + 3.55, y: by, w: CARD.w - 3.75, h: q.code.length * 0.33 + 0.2, valign: 'middle' });
    } else if (reveal && q.type === 'write') {
      const ay = by + (q.code?.length || 0) * 0.33 + (q.code?.length ? 0.28 : 0.05);
      text(s, [{ text: '✓ ', options: { bold: true, color: P.ok, fontSize: 22 } }, { text: q.a, options: { bold: true, color: P.ok, fontSize: 22,
        fontFace: q.aMono ? MONO : BODY } }, { text: '  ' + q.why, options: { color: P.muted, fontSize: 16,   // 16: room for the ✓ on one line
        fontFace: q.whyMono ? MONO : BODY } }],
        { x: x + 0.25, y: ay, w: CARD.w - 0.5, h: q.lines === 2 ? 0.85 : 0.4, valign: q.lines === 2 ? 'top' : 'middle' });
    }
    if (reveal && q.type === 'mcq') {
      const wx = q.code?.length ? x + 3.85 : x + 3.65;
      text(s, q.why, { x: wx, y: by, w: x + CARD.w - 0.2 - wx, h: 1.08, fontSize: 18,
        color: P.muted, valign: 'middle' });
    }
  });
}

// The kicker and the chapter name together are the slide's title ('Chapter 5 · Back in / The Drone'), so the
// chapter card and its "back in" card have different titles.
const kickerRun = (t) => ({ text: t, options: { fontFace: BODY, fontSize: 16, bold: true, color: P.gold } });
const bigRun = (t, size) => ({ text: t, options: { fontFace: HEAD, fontSize: size, bold: true, color: P.off, paraSpaceBefore: 4 } });
function chapterTask(s, o) {
  coverTitle(s, [kickerRun(o.kicker), bigRun(o.title, 48)], { x: M, y: 0.6, w: 6, h: 1.45 });
  terminal(s, o.log, { x: M, y: 2.35, w: 5.7, size: 20, story: true, label: o.logLabel, h: 3.05 });
  // task card
  const x = 6.75, w = 5.98;
  box(s, { x, y: 1.55, w, h: 4.85, fill: P.panel, line: P.line, r: 0.08 });
  text(s, 'YOUR TASK', { x: x + 0.35, y: 1.8, w: 3, h: 0.3, fontSize: 13, bold: true, color: P.dim, charSpacing: 2 });
  text(s, [{ text: 'Open ' }, { text: o.activity, options: { bold: true, color: P.gold } },
    { text: ' from Google Classroom' }], { x: x + 0.35, y: 2.15, w: w - 0.7, h: 0.9, fontSize: 26, valign: 'middle' });
  const stages = [['P', 'Predict'], ['R', 'Run'], ['I', 'Investigate'], ['M', 'Modify'], ['M', 'Make']];
  const pw = 1.0, pg = 0.07;
  stages.forEach(([l, n], i) => {
    const px = x + 0.35 + i * (pw + pg);
    box(s, { x: px, y: 3.35, w: pw, h: 0.75, fill: P.charcoal, line: P.gold, r: 0.06 });
    text(s, l, { x: px, y: 3.35, w: pw, h: 0.75, fontFace: HEAD, fontSize: 28, bold: true, color: P.gold,
      align: 'center', valign: 'middle' });
    text(s, n, { x: px - 0.1, y: 4.15, w: pw + 0.2, h: 0.3, fontSize: 16, color: P.muted, align: 'center' });
  });
  text(s, o.note, { x: x + 0.35, y: 4.75, w: w - 0.7, h: 1.4, fontSize: 19, color: P.off, valign: 'middle' });
  chip(s, '⏱  ' + o.time, { x: x + w - 1.65, y: 1.78, w: 1.4, fill: P.charcoal, line: P.gold, color: P.gold, size: 14 });
  addIcon(s, 'practice');
}

// o: { x?, y, cols: ['Line', …variables…, 'Output'], colW, rows: [[…], …] } (x: the left margin by default)
function traceTable(s, o) {
  const x = o.x ?? M, y = o.y ?? 4.2, cws = o.colW, rh = 0.52, head = o.cols, vals = o.rows, last = head.length - 1;
  const isVar = (i) => i > 0 && i < last;
  const opt = (t, o = {}) => ({ text: t, options: { fontFace: o.mono ? MONO : BODY, fontSize: 20, color: o.color || P.off,
    bold: !!o.bold, fill: { color: o.fill || P.charcoal }, align: o.align || 'center', valign: 'middle',
    border: { type: 'solid', color: P.line, pt: 1 } } });
  const rows = [head.map((h, i) => opt(h, { bold: true, fill: P.panel, color: isVar(i) ? P.int : P.gold, mono: isVar(i) })),
    ...vals.map(r => r.map((v, i) => i === 0 ? opt(v, { color: P.muted })
      : i === last ? opt(v, { mono: true, align: 'left', color: P.gold })
      : opt(v, { mono: true, color: P.int, bold: true })))];
  s.addTable(rows, { x, y, w: cws.reduce((a, b) => a + b), colW: cws, rowH: rh, margin: [0.04, 0.15, 0.04, 0.15] });
}

// ISYS (I Say, You Say): ppt-guidelines.md §10. isys(s, { term, fact, say }) on each slide where the moment
// happens. The dot sits just left of the slide number, in its colour: a teacher looks for it, students don't.
// The phrase sits in the bottom-right corner, ending just before the dot, both in the slide number's colour.
const isysLib = require('../isys.cjs');
const ISYS = isysLib(pres, {
  teacherSlide,
  mark(s, label, { from = 0, until, dot = true } = {}) {
    const color = masterOf.get(s) === 'SZ_LIGHT' ? P.paperDim : P.dim;
    const draw = () => text(s, label, { x: 4.7, y: 6.98, w: 7.5, h: 0.3, fontSize: label.length > 60 ? 11 : 12, color, align: 'right',
      valign: 'middle', objectName: 'isys phrase' });
    if (from || until) onClick(s, from, draw, until); else draw();   // a phrase tied to a click (see ../isys.cjs)
    if (dot) s.addShape(pres.shapes.OVAL, { x: 12.3, y: 7.09, w: 0.08, h: 0.08, fill: { color }, line: { type: 'none' }, objectName: 'isys' });
  },
  teacher(s, phrases) {
    coverTitle(s, [kickerRun('Teacher only · Hidden slide: it does not show in the slideshow'),
      bigRun('ISYS: I say, you say', 36)], { x: M, y: 0.45, w: 12, h: 1.15 });
    text(s, 'On each ISYS slide: the phrase and a dot by the slide number. The full script is in that slide’s notes.',
      { x: M, y: 1.65, w: 12, h: 0.4, fontSize: 16, color: P.muted });
    // Four phrases (a lesson Nick allowed one more, isysMax) need smaller text, with Check and Reverse on their own lines.
    const four = phrases.length > 3;
    const top = four ? 2.15 : 2.3, avail = 4.95;
    const rh = Math.min(1.6, avail / Math.max(1, phrases.length)), hh = four ? 0.4 : 0.5;
    phrases.forEach((m, i) => {
      const y = top + i * rh;
      box(s, { x: M, y, w: 12.13, h: rh - 0.12, fill: P.teacherBox, line: P.gold, lw: 1.5, r: 0.06 });
      text(s, [{ text: m.term, options: { color: P.gold, bold: true } }, { text: '  …  ' + m.fact, options: { color: P.off, bold: true } },
        { text: `     slide ${m.n}`, options: { color: P.dim, fontSize: four ? 14 : 16 } }],
      { x: M + 0.25, y: y + 0.08, w: 11.6, h: hh, fontSize: four ? 20 : 24, valign: 'middle' });
      const script = four
        ? `Say: "${m.say}"\nCheck (3, 2, 1): "${m.check}" → ${m.term}\nReverse: "${m.reverse}" → ${m.fact}`
        : `Say: "${m.say}"\nCheck (3, 2, 1): "${m.check}" → ${m.term}     Reverse: "${m.reverse}" → ${m.fact}`;
      text(s, script, { x: M + 0.25, y: y + 0.1 + hh, w: 11.6, h: Math.max(0.3, rh - hh - 0.25), fontSize: four ? 12 : 14, color: P.muted, valign: 'top' });
    });
  },
});

// "Before the lesson: assign it on the hub" (createDeck({ hub })): hidden slide 0, four steps down the slide, each
// with a screenshot of the real button (hub/*.png, from index.html?demo: made-up classes, no student data).
// Refresh the screenshots when the hub's header changes: _drafts/readable_decks/teacher_setup/shoot_hub.cjs.
const HUB_URL = 'ogacomputing.github.io/interactive';
function setupSlide(s) {
  coverTitle(s, [kickerRun('Teacher only · Hidden slide: it does not show in the slideshow'),
    bigRun('Before the lesson: assign it on the hub', 36)], { x: M, y: 0.45, w: 12, h: 1.15 });
  text(s, [{ text: HUB_URL, options: { hyperlink: { url: `https://${HUB_URL}/` } } }],
    { x: M, y: 1.65, w: 12, h: 0.45, fontSize: 22, bold: true, color: P.gold, valign: 'middle' });
  const steps = [
    { t: [{ text: 'Open the hub (address above) and sign in.' }], img: 'signin.png', ratio: 470 / 90, alt: 'The hub’s “Sign in to Assign to Classroom” button' },
    { t: [{ text: 'Choose your class. Leave the topic on Automatic.' }], img: 'class.png', ratio: 910 / 90,
      alt: 'The class box with a class chosen, and the topic box on “Automatic (by lesson)”' },
    { t: [{ text: `${hub.year} › ${hub.topic}: press Assign on ` }, { text: hub.card, options: { bold: true, color: P.gold } }, { text: '.' }] },
    { t: [{ text: hub.live || 'In the lesson, Live shows each student’s progress.' }], img: 'live.png', ratio: 265 / 90,
      alt: 'The hub’s Live button and settings cog' },
    ...(hub.extra ? [hub.extra] : []),
  ];
  const top = 2.35, rh = 3.92 / steps.length, ix = 7.0, iwMax = M + 12.13 - ix;
  steps.forEach((st, i) => {
    const y = top + i * rh;
    box(s, { x: M, y, w: 12.13, h: rh - 0.14, fill: P.teacherBox, line: P.gold, lw: 1.5, r: 0.06 });
    badge(s, i + 1, M + 0.2, y + (rh - 0.14 - 0.48) / 2, 0.48);
    text(s, st.t, { x: M + 0.9, y, w: ix - M - 1.1, h: rh - 0.14, fontSize: steps.length > 4 ? 18 : 20, color: P.off, valign: 'middle' });
    if (st.img) {
      const ih = 0.52, iw = Math.min(ih * st.ratio, iwMax - 0.2), h = iw / st.ratio;
      s.addImage({ path: path.join(__dirname, 'hub', st.img), x: ix, y: y + (rh - 0.14 - h) / 2, w: iw, h, altText: st.alt });
    }
  });
  text(s, [{ text: 'Settings cog: tick “Attach lesson slides” to add this deck to the post.', options: { breakLine: true } },
    { text: 'Students open the activity from Google Classroom, not from the hub: only then is their score sent.' }],
  { x: M, y: top + 3.92 + 0.02, w: 12.13, h: 0.75, fontSize: 16, color: P.muted, valign: 'top' });
  s.addNotes([
    'BEFORE THE LESSON (hub setup):',
    `1 Open https://${HUB_URL}/ and sign in with your school Google account.`,
    '2 Choose the class. Leave the topic box on Automatic: the post goes under the unit’s topic.',
    `3 ${hub.year} tab > ${hub.topic} > "${hub.card}" > Assign to <your class>. An "Assigned!" message confirms it.`,
    hub.liveNote || '4 In the lesson, Live shows each student’s task and score (Esc closes it).',
    ...(hub.extra ? [`5 ${hub.extra.note}`] : []),
    'Settings cog: tick "Attach lesson slides" to add this deck to the Classroom post. Scores reach Classroom as draft grades each time you open the hub; "Sync grades now" rechecks them.',
    'Students open the activity from Google Classroom, not from the hub: only then is their score sent.',
  ].join('\n'));
}
if (hubSlide) setupSlide(hubSlide);
function isys(s, o) { ISYS.add(s, o); }

// Template deck only: a one-line note in the footer row saying which recipe this is (see README.md).
function templateNote(s, t, light = false) {
  text(s, t, { x: 4.6, y: 6.95, w: 7.45, h: 0.35, fontSize: 13, italic: true, bold: true,
    color: light ? P.pillInk : P.gold, align: 'right', valign: 'middle' });
}

// The dark palette's colours by role → the light theme's (see L). Needs python with lxml (as the audit does).
function lightTheme(out) {
  const spec = {
    fill: { [P.charcoal]: L.bg, [P.deep]: L.bg, [P.paper]: L.bg, [P.card]: L.card, [P.lt2]: L.card, [P.panel]: L.card,
      [P.code]: L.code, [P.hlBg]: L.hl, [P.line]: L.lineFill, [P.pillBg]: L.hl, [P.ok]: L.ok,
      // Wires drawn as thin filled bars (Y8 L4 circuits): pale on a light slide, so as dark as a line (Nick, 2026-11-30)
      [P.muted]: L.dim },
    keepDark: [P.outBg, P.termBg],
    text: { [P.off]: L.ink, FFFFFF: L.ink, [P.muted]: L.muted, [P.dim]: L.dim, [P.paperDim]: L.dim, [P.inkMuted]: L.muted,
      [P.gold]: L.accentText, [P.pillInk]: L.accentText, [P.str]: L.str, [P.int]: L.int, [P.fn]: L.fn, [P.ok]: L.ok,
      [P.red]: L.red, [P.green]: L.ok },
    line: { [P.line]: L.line, [P.cardLine]: L.line, [P.gold]: L.accentLine, [P.muted]: L.dim, [P.dim]: L.dim, [P.off]: L.ink,
      [P.str]: L.str, [P.int]: L.int, [P.ok]: L.ok, [P.red]: L.red, [P.green]: L.ok },
    lighter: { [P.dim]: P.muted, [P.paperDim]: P.muted },   // text on a dark panel or a story slide
    ink: L.ink, inkOnDark: P.off,
    band: { colour: P.gold, alpha: 25000, border: L.border }, hlFill: P.hlBg,
    darkLayouts: ['SZ_COVER'],
    hide: 'station (frost|static|cracks)', soften: 'station edge',
  };
  const fs = require('fs'), os = require('os');
  const specFile = path.join(os.tmpdir(), `theme_${process.pid}.json`);
  fs.writeFileSync(specFile, JSON.stringify(spec));
  try {
    require('child_process').execFileSync(process.env.PYTHON || 'python', [path.join(__dirname, '..', 'theme_light.py'), out, specFile],
      { stdio: 'inherit' });
  } finally { fs.unlinkSync(specFile); }
}

const uniqueTitles = () => uniqueTitlesIn(pres, sectionOf);

async function write(out, theme = THEME) {
  ISYS.finish({ template, max: isysMax });
  uniqueTitles();
  await pres.writeFile({ fileName: out });
  await placeTitles(out, titleAt, [P.ok, P.green]);
  await addClickAnimations(out, beatSlides);
  require('fs').writeFileSync(out, await isysLib.numberFromZero(require('fs').readFileSync(out)));
  if (process.env.DECK_THEME !== 'dark') lightTheme(out);
  if (process.env.APPLY_THEME) {
    const { applyTheme } = require(process.env.APPLY_THEME);
    await applyTheme(out, theme);
  }
  console.log(`Wrote ${out} (${slideNo} slides)`);
}

return { pres, P, THEME, HEAD, BODY, MONO, W, M, newSlide, coverTitle, kickerRun, bigRun, caseLabel, addIcon, text, box, chip, timer, arrow, pyRuns,
  codePanel, terminal, varBox, badge, recallCards, chapterTask, traceTable, templateNote, isys, onClick, station, beat,
  STATES: Object.keys(STATION), write };
}

// Adds a fade-in on click for every shape named "click<k>" (see onClick): click 1 shows all the
// click1 shapes together, then click 2, and so on; "hide<j>" in a name also fades it out on click j. Shapes named "auto…" (new station damage on a
// story beat) fade in by themselves as the slide opens, before any click. Beat slides (1-based
// numbers in beats) also get a slow fade-through-black transition: the lights go out.
// "click0 hide<j>" (onClick(s, 0, draw, j)) is on screen as the slide opens and fades out on click j.
async function addClickAnimations(file, beats = []) {
  const fs = require('fs');
  const JSZip = requireGlobal('jszip');
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const slides = Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f));
  for (const f of slides) {
    let xml = await zip.file(f).async('string');
    // pptxgenjs gives the slide-number placeholder a fixed id (25), which clashes with the 25th shape on a
    // busy slide, and PowerPoint then reports the file as corrupt. Give any repeated id a fresh one.
    const seen = new Set();
    let next = Math.max(0, ...[...xml.matchAll(/<p:cNvPr id="(\d+)"/g)].map((m) => +m[1]));
    xml = xml.replace(/<p:cNvPr id="(\d+)" name="([^"]*)"/g, (all, idv, name) => {
      if (!seen.has(idv)) { seen.add(idv); return all; }
      return `<p:cNvPr id="${++next}" name="${name}"`;
    });
    zip.file(f, xml);
    const isBeat = beats.includes(+f.match(/slide(\d+)\.xml$/)[1]);
    const groups = new Map();   // click number → [shape id, 'in' | 'out']; 0 = auto (plays as the slide opens)
    const textIds = new Set(), exitTextIds = new Set();
    const put = (k, spid, dir) => { if (!groups.has(k)) groups.set(k, []); groups.get(k).push([spid, dir]); };
    for (const m of xml.matchAll(/<p:(sp|pic|cxnSp)>\s*<p:nv\w+Pr>\s*<p:cNvPr id="(\d+)" name="(?:click(\d+)(?: hide(\d+))?|(auto))[^"]*"[\s\S]*?<\/p:\1>/g)) {
      const hasText = m[1] === 'sp' && m[0].includes('<p:txBody>');
      const shown = !m[5] && m[3] === '0';   // "click0 hide<j>": on screen from the start, fades out on click j
      if (!shown) put(m[5] ? 0 : +m[3], m[2], 'in');
      if (hasText && !shown) textIds.add(m[2]);
      if (m[4]) { put(+m[4], m[2], 'out'); if (hasText) exitTextIds.add(m[2]); }
    }
    if (!groups.size && !isBeat) continue;
    let id = 2;
    const exit = (spid, node, dur) => {
      const g = exitTextIds.has(spid) ? ' grpId="1"' : '';
      return `<p:par><p:cTn id="${++id}" presetID="10" presetClass="exit" presetSubtype="0" fill="hold"${g} nodeType="${node}">`
        + '<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
        + `<p:animEffect transition="out" filter="fade"><p:cBhvr><p:cTn id="${++id}" dur="${dur}"/>`
        + `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect>`
        + `<p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="${dur - 1}"/></p:stCondLst></p:cTn>`
        + `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>`
        + '<p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par>';
    };
    const effect = (spid, node, delay, dur) => {
      const g = textIds.has(spid) ? ' grpId="0"' : '';
      return `<p:par><p:cTn id="${++id}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold"${g} nodeType="${node}">`
        + `<p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>`
        + `<p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>`
        + `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr>`
        + '<p:to><p:strVal val="visible"/></p:to></p:set>'
        + `<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${++id}" dur="${dur}"/>`
        + `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>`;
    };
    const clicks = [...groups.keys()].sort((a, b) => a - b).map((k) => {
      const outer = ++id, inner = ++id, auto = k === 0;
      const fx = groups.get(k).map(([spid, dir], i) => {
        const node = i > 0 ? 'withEffect' : auto ? 'afterEffect' : 'clickEffect';
        return dir === 'out' ? exit(spid, node, 300) : effect(spid, node, auto ? 700 : 0, auto ? 2000 : 500);
      }).join('');
      const start = '<p:cond delay="indefinite"/>' + (auto ? '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>' : '');
      return `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst>${start}</p:stCondLst><p:childTnLst>`
        + `<p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${fx}`
        + '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>';
    }).join('');
    const bld = [...textIds].map((spid) => `<p:bldP spid="${spid}" grpId="0" animBg="1"/>`).join('')
      + [...exitTextIds].map((spid) => `<p:bldP spid="${spid}" grpId="1" animBg="1"/>`).join('');
    const timing = !groups.size ? '' : '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
      + '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>' + clicks
      + '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
      + '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
      + '</p:childTnLst></p:cTn></p:par></p:tnLst>' + (bld ? `<p:bldLst>${bld}</p:bldLst>` : '') + '</p:timing>';
    const add = (isBeat ? '<p:transition spd="slow"><p:fade thruBlk="1"/></p:transition>' : '') + timing;
    xml = xml.includes('<p:extLst>') && xml.lastIndexOf('<p:extLst>') > xml.lastIndexOf('</p:cSld>')
      ? xml.replace(/<p:extLst>(?![\s\S]*<p:extLst>)/, add + '<p:extLst>')
      : xml.replace('</p:sld>', add + '</p:sld>');
    zip.file(f, xml);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

module.exports = { createDeck };
