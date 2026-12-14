// A one-off Christmas lesson (Y8 and Y9, Seasonal/Christmas/Christmas_Card.html): the "Fairy Lights" slide kit, copied
// from the Y9 Creative Media "Tour Ticket" kit (cm_kit.cjs) and dressed for Christmas. Nick, 2026-12-14: Christmas themed,
// with falling snow and decorations; readability rules may bend for this one-off. What still holds: light teaching
// slides with dark ink, text >= 4.5:1, >= 18 pt body, sentence-case labels >= 16 pt, unique titles, alt text.
// Visual thesis: Titan One headings (the page's own display font) / Lato body; warm snow-white background, pine ink,
// Christmas red and pine green ticket stubs, gold fills; signature device: a string of fairy lights along the top edge
// and a snowdrift on a pine band along the bottom (dark slides add falling snow). Pictures and decorations come from
// make_pictures.py (images/, git-ignored).
//
//   const K = require('./xmas_kit.cjs').createDeck({ title: 'Christmas card in Photoshop', setup: [...] });
//   K.recall({ … }); K.cover({ … }); …; K.write('Christmas_Card.pptx');

const fs = require('fs');
const path = require('path');
const { addReveals, imageSize } = require('../Y10_BTEC_CDM/c1_kit.cjs');
const { placeTitles, uniqueTitles } = require('../deck_rules.cjs');
const isysLib = require('../isys.cjs');
const root = require('child_process').execSync('npm root -g').toString().trim();
const pptxgen = require(path.join(root, 'pptxgenjs'));

// pink = Christmas red (fill), coral = pine green (fill), pinkText = red text, gold = fills only (never text on light)
const P = { bg: 'FBF7F0', card: 'FFFDF8', ink: '14281D', muted: '4A554D', pink: 'C8102E', pinkText: 'A50E25', coral: '1E6B3A',
  line: '8E8470', ok: '1B6E35', dark: '0D1B2E', onDark: 'F4F7FB', pinkLt: 'F7D774', gold: 'E3B23C' };
const HEAD = 'Titan One', BODY = 'Lato';
const IMG = (f) => path.join(__dirname, 'images', f);
const W = 13.333, M = 0.6, CW = W - 2 * M;
const ICON = { clarity: ['ClarityOfLearningIntentions', 'Clarity of learning intentions'], info: ['NewInformation', 'New information'],
  practice: ['DeliberatePractice', 'Deliberate practice'], recall: ['RecapAndRecall', 'Recap and recall'], feedback: ['Feedback', 'Feedback'] };

function createDeck({ title, setup = [], author = 'Nicholas Houlton', footer = 'Christmas card in Photoshop  ·  Years 8 and 9' }) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; pres.title = title; pres.author = author;
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  const lights = { image: { path: IMG('deco_lights.png'), x: 0, y: 0, w: W, h: 0.4 } };
  const drift = { image: { path: IMG('deco_drift.png'), x: 0, y: 7.08, w: W, h: 0.42 } };
  const snowfall = { image: { path: IMG('deco_snowfall.png'), x: 0, y: 0, w: W, h: 7.5 } };
  const ph = (color) => ({ placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.45, w: 11.1, h: 0.95, fontFace: HEAD, fontSize: 36,
    bold: false, color, align: 'left', valign: 'middle', margin: 0 }, text: '' } });
  const num = (color) => ({ x: 12.0, y: 6.9, w: 0.75, h: 0.28, fontFace: BODY, fontSize: 12, bold: true, color, align: 'right' });
  const foot = { text: { text: footer, options: { x: M, y: 6.9, w: 5, h: 0.28, fontFace: BODY, fontSize: 12, color: P.muted, margin: 0, valign: 'middle' } } };
  pres.defineSlideMaster({ title: 'CM', background: { color: P.bg }, objects: [lights, drift, foot, ph(P.ink)], slideNumber: num(P.muted) });
  pres.defineSlideMaster({ title: 'CM_COVER', background: { color: P.dark }, objects: [snowfall, lights, ph(P.onDark)] });

  const titleAt = new Map(), sections = new Set();
  function slide(master, section, t) {
    if (!sections.has(section)) { pres.addSection({ title: section }); sections.add(section); }
    const s = pres.addSlide({ masterName: master, sectionTitle: section });
    if (t) s.addText(t, { placeholder: 'title' });
    return s;
  }
  // Click-to-reveal: shapes given at(n) fade in on the nth click (addReveals).
  const at = (n) => (n ? { objectName: `reveal-${n}` } : {});
  const text = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontFace: BODY, fontSize: 20, color: P.ink, valign: 'top', ...o });
  const card = (s, o) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: o.x, y: o.y, w: o.w, h: o.h, rectRadius: o.r ?? 0.14,
    fill: { color: o.fill || P.card }, line: { color: o.line || P.line, width: o.lw || 1.5 }, ...at(o.n) });
  // A ticket: a card with a coloured stub (a number, letter or word) and a perforated edge. Returns the text area.
  function ticket(s, { x, y, w, h, stub, stubW = 0.9, fill = P.pink, n, size = 30 }) {
    card(s, { x, y, w, h, n });
    card(s, { x, y, w: stubW, h, fill, line: fill, n });
    s.addShape(pres.shapes.LINE, { x: x + stubW + 0.08, y: y + 0.12, w: 0, h: h - 0.24, line: { color: P.line, width: 2, dashType: 'sysDot' }, ...at(n) });
    text(s, stub, { x, y, w: stubW, h, fontFace: HEAD, fontSize: size, align: 'center', valign: 'middle', color: fill === P.gold ? P.ink : 'FFFFFF', ...at(n) });
    return { x: x + stubW + 0.28, y, w: w - stubW - 0.45, h };
  }
  // The whole picture, fitted into the box and centred (never cropped).
  function pic(s, img, alt, b, n) {
    const f = IMG(img), px = imageSize(f), r = px.w / px.h;
    const w = Math.min(b.w, b.h * r), h = w / r;
    s.addImage({ path: f, x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h, altText: alt, ...at(n) });
  }
  function timer(s, mins) {
    card(s, { x: 10.2, y: 0.72, w: 1.5, h: 0.42, fill: P.gold, line: P.gold, r: 0.2 });
    text(s, `${mins} min`, { x: 10.2, y: 0.72, w: 1.5, h: 0.42, fontSize: 16, bold: true, align: 'center', valign: 'middle' });
  }
  function done(s, kind, notes) {
    if (kind) s.addImage({ path: path.join(__dirname, '..', 'Y10_BTEC_CDM', 'icons', ICON[kind][0] + '.png'), x: 12.0, y: 0.55, w: 0.75, h: 0.75, altText: ICON[kind][1] });
    if (notes) s.addNotes(notes);
    return s;
  }
  const tone = (i) => (i % 2 ? P.coral : P.pink);

  // Two hidden teacher slides at the front: the setup, then the ISYS list (filled in by write()).
  function teacherHead(s, t) {
    s.hidden = !process.env.DECK_SHOW_HIDDEN;
    s.addText(t, { placeholder: 'title' });
    text(s, 'Teacher only: this slide is hidden and never shows in the slideshow', { x: M, y: 1.35, w: 12, h: 0.35, fontSize: 16, color: P.pinkLt });
  }
  const setupSlide = slide('CM_COVER', 'Teacher (hidden)');
  teacherHead(setupSlide, 'Before the lesson');
  // Each step on its own ticket (the light card keeps the text readable on the dark slide).
  const sh = Math.min(1.1, 5.0 / Math.max(1, setup.length));
  setup.forEach((t, i) => {
    const b = ticket(setupSlide, { x: M, y: 1.95 + i * sh, w: CW, h: sh - 0.15, stub: String(i + 1), stubW: 0.75, size: 26, fill: tone(i) });
    text(setupSlide, t, { x: b.x, y: b.y, w: b.w, h: b.h, fontSize: 19, valign: 'middle' });
  });
  setupSlide.addNotes('BEFORE THE LESSON\n' + setup.map((t, i) => `${i + 1}. ${t}`).join('\n'));
  const teacherSlide = slide('CM_COVER', 'Teacher (hidden)');

  // ── Recipes ───────────────────────────────────────────────────────────────
  // Four questions on tickets, four options each. answers: true shows the right option with a tick.
  function recall({ questions, answers = false, mins = 3, notes }) {
    const s = slide('CM', 'Recap & Recall', answers ? 'Recap & Recall: answers' : 'Recap & Recall');
    text(s, answers ? 'Tick or fix yours.' : 'On your own, no notes. Write one letter for each.', { x: M, y: 1.4, w: 9, h: 0.4, fontSize: 18, color: P.muted });
    const cw = (CW - 0.35) / 2, ch = 2.35;
    questions.forEach((q, i) => {
      const b = ticket(s, { x: M + (i % 2) * (cw + 0.35), y: 1.95 + Math.floor(i / 2) * (ch + 0.2), w: cw, h: ch, stub: String(i + 1), stubW: 0.75, fill: i % 3 ? P.coral : P.pink });
      text(s, q.tag, { x: b.x, y: b.y + 0.14, w: b.w, h: 0.3, fontSize: 16, bold: true, color: P.pinkText });
      text(s, q.q, { x: b.x, y: b.y + 0.48, w: b.w, h: 1.0, fontSize: 19 });
      if (answers) text(s, `✓  ${'ABCD'[q.a]}  ${q.options[q.a]}`, { x: b.x, y: b.y + 1.6, w: b.w, h: 0.6, fontSize: 20, bold: true, color: P.ok });
      else q.options.forEach((o, k) => text(s, [{ text: 'ABCD'[k] + '  ', options: { bold: true, color: P.pinkText } }, { text: o }],
        { x: b.x + (k % 2) * (b.w / 2), y: b.y + 1.5 + Math.floor(k / 2) * 0.38, w: b.w / 2, h: 0.36, fontSize: 18, valign: 'middle' }));
    });
    if (!answers) timer(s, mins);
    return done(s, 'recall', notes);
  }
  function cover({ line, standfirst, img, alt, credit, notes }) {
    const s = slide('CM_COVER', 'Title');
    s.addText([{ text: line, options: { fontSize: 54 } }], { placeholder: 'title' });
    titleAt.set(pres.slides.indexOf(s) + 1, { x: M, y: 1.75, w: 6.0, h: 2.6 });
    text(s, footer, { x: M, y: 1.2, w: 6, h: 0.4, fontSize: 18, bold: true, color: P.pinkLt });
    text(s, standfirst, { x: M, y: 4.55, w: 5.8, h: 1.2, fontSize: 22, color: P.onDark });
    pic(s, img, alt, { x: 6.9, y: 0.75, w: 5.9, h: 5.9 });
    text(s, credit, { x: 6.9, y: 6.75, w: 5.9, h: 0.4, fontSize: 16, color: P.pinkLt, align: 'center' });
    return done(s, null, notes);
  }
  function questions({ topic, lesson: lq, notes }) {
    const s = slide('CM', 'Learning intentions', 'The big questions');
    text(s, 'Topic question', { x: M, y: 1.7, w: 10, h: 0.35, fontSize: 16, bold: true, color: P.muted });
    text(s, topic, { x: M, y: 2.08, w: 11, h: 0.9, fontSize: 24, color: P.muted });
    const b = ticket(s, { x: M, y: 3.3, w: CW, h: 3.1, stub: '?', stubW: 1.5, size: 66 });
    text(s, "Today's question", { x: b.x + 0.1, y: b.y + 0.3, w: b.w, h: 0.35, fontSize: 18, bold: true, color: P.pinkText });
    text(s, lq, { x: b.x + 0.1, y: b.y + 0.75, w: b.w - 0.2, h: 2.1, fontFace: HEAD, fontSize: 34, valign: 'middle' });
    return done(s, 'clarity', notes);
  }
  // 2–3 columns: [{ head, points: [text, …], img?, alt? }], one column per click. foot = a dark band on the last click.
  // A column with img shows the picture (whole, never cropped) under its heading; credit = one small line under the cards.
  function columns({ title: t, lead, cols, foot: f, credit, pillar = 'info', reveal = true, notes }) {
    const s = slide('CM', 'Content', t);
    const pics = cols.some((c) => c.img), ih = pics ? 1.6 : 0;
    text(s, lead, { x: M, y: 1.45, w: pics ? CW : 11, h: pics ? 0.55 : 0.75, fontSize: 22, valign: 'middle' });
    const gap = 0.3, w = (CW - gap * (cols.length - 1)) / cols.length, y = pics ? 2.15 : 2.4, h = f ? 3.35 : credit ? 6.42 - y : 4.2;
    cols.forEach((c, i) => {
      const x = M + i * (w + gap), n = reveal ? i + 1 : 0;
      card(s, { x, y, w, h, n });
      card(s, { x, y, w, h: 0.95, fill: tone(i), line: tone(i), n });
      text(s, c.head, { x: x + 0.25, y, w: w - 0.5, h: 0.95, fontFace: HEAD, fontSize: 24, color: 'FFFFFF', valign: 'middle', ...at(n) });
      if (c.img) pic(s, c.img, c.alt, { x: x + 0.2, y: y + 1.1, w: w - 0.4, h: ih }, n);
      text(s, c.points.map((p, k) => ({ text: p, options: { breakLine: k < c.points.length - 1, paraSpaceAfter: pics ? 6 : 12, bold: pics && !k } })),
        { x: x + 0.25, y: y + 1.15 + (ih && ih + 0.15), w: w - 0.5, h: h - 1.25 - (ih && ih + 0.15), fontSize: f || pics ? 20 : 22, ...at(n) });
    });
    if (credit) text(s, credit, { x: M, y: y + h + 0.08, w: CW, h: 0.32, fontSize: 16, color: P.muted, align: 'center', valign: 'middle' });
    if (f) {
      const n = reveal ? cols.length + 1 : 0;
      card(s, { x: M, y: 5.95, w: CW, h: 0.85, fill: P.dark, line: P.dark, n });
      text(s, f, { x: M + 0.3, y: 5.95, w: CW - 0.6, h: 0.85, fontSize: 20, bold: true, color: P.onDark, valign: 'middle', ...at(n) });
    }
    return done(s, pillar, notes);
  }
  // Hinge question: students show the letter. answer must match "Answer X" in the notes.
  function hinge({ title: t, question, options, answer, notes }) {
    if (!(notes || '').includes(`Answer ${answer}`)) throw new Error(`hinge "${t}": the notes must say Answer ${answer}`);
    const s = slide('CM', 'Content', t);
    text(s, question, { x: M, y: 1.6, w: CW, h: 1.35, fontFace: HEAD, fontSize: 28, valign: 'middle' });
    options.forEach((o, i) => {
      const b = ticket(s, { x: M, y: 3.15 + i * 1.15, w: CW, h: 0.95, stub: 'ABCD'[i], fill: tone(i) });
      text(s, o, { x: b.x, y: b.y, w: b.w, h: b.h, fontSize: 22, valign: 'middle' });
    });
    return done(s, 'feedback', notes);
  }
  // Pictures in a row with captions, one per click after the first. link = the sign between them ('+', '=', '→').
  function pictures({ title: t, lead, pics, foot: f, pillar = 'info', reveal = true, notes }) {
    const s = slide('CM', 'Content', t);
    text(s, lead, { x: M, y: 1.42, w: 11, h: 0.6, fontSize: 22, valign: 'middle' });
    const gap = 0.6, w = Math.min(3.65, (CW - gap * (pics.length - 1)) / pics.length), x0 = M + (CW - w * pics.length - gap * (pics.length - 1)) / 2, y = 2.15;
    pics.forEach((p, i) => {
      const x = x0 + i * (w + gap), n = reveal && i ? i : 0;
      pic(s, p.img, p.alt, { x, y, w, h: w }, n);
      text(s, p.cap, { x: x - 0.2, y: y + w + 0.1, w: w + 0.4, h: 0.4, fontSize: 20, bold: true, align: 'center', ...at(n) });
      if (p.link) text(s, p.link, { x: x - gap, y, w: gap, h: w, fontSize: 32, bold: true, align: 'center', valign: 'middle', color: P.pinkText, ...at(n) });
    });
    if (f) text(s, f, { x: M, y: 6.45, w: CW, h: 0.35, fontSize: 16, color: P.muted, align: 'center', valign: 'middle' });
    return done(s, pillar, notes);
  }
  // A picture with questions beside it, one per click: [[lead, question], …].
  function look({ title: t, img, alt, credit, points, pillar = 'practice', reveal = true, notes }) {
    const s = slide('CM', 'Content', t);
    pic(s, img, alt, { x: M, y: 1.6, w: 4.95, h: 4.95 });
    text(s, credit, { x: M, y: 6.6, w: 4.95, h: 0.32, fontSize: 16, color: P.muted, align: 'center' });
    const x = 6.0, w = W - M - x, h = Math.min(1.5, 4.95 / points.length - 0.2);
    points.forEach(([a, q], i) => {
      const n = reveal ? i + 1 : 0, b = ticket(s, { x, y: 1.6 + i * (h + 0.2), w, h, stub: String(i + 1), fill: tone(i), n });
      text(s, [{ text: a, options: { bold: true, breakLine: true } }, { text: q }], { x: b.x, y: b.y, w: b.w, h, fontSize: 22, valign: 'middle', ...at(n) });
    });
    return done(s, pillar, notes);
  }
  // steps: [[tab on the hub page, what to do], …]; unlock = the word that opens this part's tabs.
  function task({ title: t, steps, extra, unlock, mins, notes }) {
    const s = slide('CM', 'Practice', t);
    const w = unlock ? 8.0 : CW, h = (4.0 - (steps.length - 1) * 0.15) / steps.length, ux = M + w + 0.35, uw = W - M - ux;
    steps.forEach(([a, what], i) => {
      const b = ticket(s, { x: M, y: 1.65 + i * (h + 0.15), w, h, stub: a, stubW: 1.75, size: 20, fill: tone(i) });
      text(s, what, { x: b.x, y: b.y, w: b.w, h, fontSize: 22, valign: 'middle' });
    });
    card(s, { x: M, y: 5.85, w, h: 0.8, line: P.pinkText, lw: 2 });
    text(s, extra, { x: M + 0.25, y: 5.85, w: w - 0.5, h: 0.8, fontSize: 20, bold: true, valign: 'middle' });
    if (unlock) {
      card(s, { x: ux, y: 1.65, w: uw, h: 5.0, fill: P.dark, line: P.dark });
      text(s, 'Unlock word', { x: ux, y: 3.0, w: uw, h: 0.5, fontSize: 22, color: P.pinkLt, align: 'center' });
      text(s, unlock, { x: ux, y: 3.5, w: uw, h: 1.0, fontFace: HEAD, fontSize: 46, color: P.onDark, align: 'center', valign: 'middle' });
    }
    timer(s, mins);
    return done(s, 'practice', notes);
  }
  function plenary({ lesson: lq, ask, starter, notes }) {
    const s = slide('CM', 'Plenary', 'Exit ticket');
    text(s, lq, { x: M, y: 1.6, w: CW, h: 1.4, fontFace: HEAD, fontSize: 30, color: P.pinkText, valign: 'middle' });
    const b = ticket(s, { x: M, y: 3.3, w: CW, h: 3.1, stub: 'Exit', stubW: 1.5, size: 32 });
    text(s, ask, { x: b.x + 0.1, y: b.y + 0.3, w: b.w - 0.2, h: 1.2, fontSize: 24, valign: 'middle' });
    text(s, starter, { x: b.x + 0.1, y: b.y + 1.6, w: b.w - 0.2, h: 1.2, fontSize: 22, bold: true, valign: 'middle' });
    return done(s, 'recall', notes);
  }

  // Photoshop's screen: the page's drawing of Photoshop 2024 (images/ps_screen.png, saved by ps_screen.mjs from Task 1, so the
  // slide and the page match), five areas outlined with a numbered badge, and a ticket per area on the right saying what it
  // is for. One area per click. zones: [{ name, job }] in the order menu, tools, canvas, props, layers. Boxes on the
  // drawing's 1082 × 868 grid, as ZONE_BOX on the page.
  function screenMap({ title: t, lead, zones, img = 'ps_screen.png', alt, notes }) {
    const s = slide('CM', 'Content', t);
    text(s, lead, { x: M, y: 1.4, w: 11, h: 0.5, fontSize: 22, valign: 'middle' });
    const Y = 2.0, HH = 4.85, f = IMG(img), px = imageSize(f), WW = HH * px.w / px.h, X = M, k = WW / 1082;
    s.addImage({ path: f, x: X, y: Y, w: WW, h: HH, altText: alt });
    const area = { menu: [[0, 0, 500, 27], [516, 13]], tools: [[0, 62, 46, 806], [23, 84]], canvas: [[62, 110, 676, 738], [86, 134]],
      props: [[797, 226, 285, 314], [1052, 290]], layers: [[797, 550, 285, 318], [1032, 559]] };
    const keys = ['menu', 'tools', 'canvas', 'props', 'layers'];
    const rh = (HH - 0.15 * 4) / 5, rx = X + WW + 0.35, rw = W - M - rx;
    zones.forEach((z, i) => {
      const n = i + 1, [[bx, by, bw, bh], [cx, cy]] = area[keys[i]], r = 0.2;
      s.addShape(pres.shapes.RECTANGLE, { x: X + bx * k, y: Y + by * k, w: bw * k, h: bh * k, fill: { color: P.gold, transparency: 88 }, line: { color: P.gold, width: 2.5 }, ...at(n) });
      s.addShape(pres.shapes.OVAL, { x: X + cx * k - r, y: Y + cy * k - r, w: 2 * r, h: 2 * r, fill: { color: P.gold }, line: { color: P.ink, width: 2 }, ...at(n) });
      text(s, String(n), { x: X + cx * k - r, y: Y + cy * k - r, w: 2 * r, h: 2 * r, fontFace: HEAD, fontSize: 16, align: 'center', valign: 'middle', margin: 0, ...at(n) });
      const b = ticket(s, { x: rx, y: Y + i * (rh + 0.15), w: rw, h: rh, stub: String(n), stubW: 0.6, size: 22, fill: tone(i), n });
      text(s, [{ text: z.name, options: { bold: true, breakLine: true } }, { text: z.job }], { x: b.x, y: b.y, w: b.w, h: b.h, fontSize: 17, valign: 'middle', ...at(n) });
    });
    return done(s, 'info', notes);
  }
  // A card pulled apart into its layers (img: make_pictures.py's layers_exploded.jpg, bottom sheet lowest), a label
  // beside each sheet (top first, one per click from the bottom up), and the finished card after an equals sign.
  function stack({ title: t, lead, img, alt, labels, result, resultAlt, notes }) {
    const s = slide('CM', 'Content', t);
    text(s, lead, { x: M, y: 1.4, w: 11, h: 0.5, fontSize: 22, valign: 'middle' });
    const h = 4.85, f = IMG(img), px = imageSize(f), w = h * px.w / px.h, y = 2.0;
    s.addImage({ path: f, x: M, y, w, h, altText: alt });
    const centres = [0.163, 0.388, 0.612, 0.837];   // the sheets' middles, top first (exploded() in make_pictures.py)
    labels.forEach((l, i) => {
      const n = labels.length - i, cy = y + centres[i] * h;
      const b = ticket(s, { x: M + w + 0.25, y: cy - 0.42, w: 3.9, h: 0.84, stub: String(n), stubW: 0.6, size: 22, fill: tone(i), n });
      text(s, [{ text: l[0], options: { bold: true, breakLine: true } }, { text: l[1] }], { x: b.x, y: b.y, w: b.w, h: b.h, fontSize: 18, valign: 'middle', ...at(n) });
    });
    const n = labels.length + 1, rx = M + w + 4.45;
    text(s, '=', { x: rx, y: 3.6, w: 0.5, h: 1, fontFace: HEAD, fontSize: 40, color: P.pinkText, align: 'center', valign: 'middle', ...at(n) });
    pic(s, result, resultAlt, { x: rx + 0.55, y: 2.0, w: W - M - rx - 0.55, h: 4.85 }, n);
    return done(s, 'info', notes);
  }

  // ── ISYS (ppt-guidelines.md §10): isys(slide, { term, fact, say, check?, reverse? }) ──
  const ISYS = isysLib(pres, {
    teacherSlide,
    mark(s, label, when) {
      if (when) throw new Error('ISYS click: is not supported in this kit');
      text(s, label, { x: 6.4, y: 6.9, w: 5.75, h: 0.28, fontSize: 12, color: P.muted, align: 'right', valign: 'middle', objectName: 'isys phrase' });
      s.addShape(pres.shapes.OVAL, { x: 12.28, y: 7.0, w: 0.08, h: 0.08, fill: { color: P.muted }, line: { type: 'none' }, objectName: 'isys' });
    },
    teacher(s, phrases) {
      teacherHead(s, 'ISYS: I say, you say');
      phrases.forEach((m, i) => {
        const y = 1.95 + i * 1.68;
        card(s, { x: M, y, w: CW, h: 1.55 });
        text(s, [{ text: m.term, options: { color: P.pinkText } }, { text: `  …  ${m.fact}` }, { text: `     slide ${m.n}`, options: { bold: false, fontSize: 16, color: P.muted } }],
          { x: M + 0.25, y: y + 0.08, w: CW - 0.5, h: 0.5, fontSize: 24, bold: true, valign: 'middle' });
        text(s, [{ text: `Say: "${m.say}"`, options: { breakLine: true } }, { text: `Check: "${m.check}" → ${m.term}`, options: { breakLine: true } },
          { text: `Reverse: "${m.reverse}" → ${m.fact}` }], { x: M + 0.25, y: y + 0.58, w: CW - 0.5, h: 0.9, fontSize: 16 });
      });
    },
  });
  async function write(out) {
    ISYS.finish();
    uniqueTitles(pres, undefined, { number: false });
    fs.writeFileSync(out, await isysLib.numberFromZero(await addReveals(await pres.write({ outputType: 'nodebuffer' }))));
    await placeTitles(out, titleAt);
    console.log(`Wrote ${out} (${pres.slides.length} slides)`);
  }
  return { pres, P, recall, cover, questions, columns, hinge, pictures, look, task, plenary, screenMap, stack, isys: (s, o) => ISYS.add(s, o), write };
}
module.exports = { createDeck, P };
