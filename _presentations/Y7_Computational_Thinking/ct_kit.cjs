// Y7 Computational Thinking: the "Pop Art" slide kit, built from the approved slide template in
// _drafts/Y7_Computational_Thinking/demo.html (Nick, 2026-12-04). Aqua teaching slides with a turquoise or pink title
// band, petal-pink panels with thick charcoal outlines and hard offset shadows, Titan One headings and Lexend body
// (Google fonts; install_fonts.ps1 installs them on this PC for renders). Its own look: not Station Zero (Y9 Python),
// not Y8's blue, not the Y9 Creative Media ticket. Follows ppt-guidelines.md §9 (slide order, pillar icons, ≥ 18 pt,
// 4.5:1) and §10 (ISYS). The art (bands, cover, dots, road) is drawn by make_art.cjs.
//
//   const K = require('./ct_kit.cjs').createDeck({ lesson: 1, title: 'Lesson 1: Decomposition', setup: [...] });
//   K.recall({ … }); K.cover({ … }); …; K.write('L1_….pptx');      // one recipe per slide; build_L1.cjs uses them all
//
// Decomposition diagrams are drawn by tree(): the problem at the top, its parts, their jobs, and smaller jobs on a
// dashed line, with the same level key down the left as the activity pages.

const fs = require('fs');
const path = require('path');
const { addReveals } = require('../Y10_BTEC_CDM/c1_kit.cjs');
const { placeTitles, uniqueTitles } = require('../deck_rules.cjs');
const isysLib = require('../isys.cjs');
const root = require('child_process').execSync('npm root -g').toString().trim();
const pptxgen = require(path.join(root, 'pptxgenjs'));

// Colours: the activity pages' tokens. Bright pink, turquoise and yellow are fills only; text is charcoal, or dark
// pink / dark teal (5.2:1 or better on aqua and petal).
const P = { bg: 'DDF6F3', card: 'FFE9F0', ink: '1E1E24', muted: '55524C', pink: 'FF5C93', teal: '2DD4C4', yellow: 'FFD93D',
  pinkT: 'B0124F', tealT: '00695F', ok: '1B6E35', pk: 'FFD3E2', tl: 'C9F4EF', yl: 'FFF0B0' };
const HEAD = 'Titan One', BODY = 'Lexend', MONO = 'Ubuntu Mono';   // Ubuntu Mono: code (Google font, installed for renders)
const W = 13.333, H = 7.5, M = 0.67, CW = W - 2 * M, BAND = 1.41;
const ART = (f) => path.join(__dirname, 'art', f);
const ICON = { clarity: ['ClarityOfLearningIntentions', 'Clarity of learning intentions'], info: ['NewInformation', 'New information'],
  practice: ['DeliberatePractice', 'Deliberate practice'], recall: ['RecapAndRecall', 'Recap and recall'], feedback: ['Feedback', 'Feedback'] };
const LETTERS = 'ABCD';

function createDeck({ lesson, title, setup = [], author = 'Nicholas Houlton' }) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; pres.title = title; pres.author = author;
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  const FOOT = `Computational thinking  ·  Lesson ${lesson}`;
  const ph = { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.05, w: 9.6, h: 1.3, fontFace: HEAD, fontSize: 32,
    bold: false, color: P.ink, align: 'left', valign: 'middle', margin: 0 }, text: '' } };
  const foot = { text: { text: FOOT, options: { x: M, y: 7.04, w: 4.5, h: 0.3, fontFace: BODY, fontSize: 12, color: P.muted, margin: 0, valign: 'middle' } } };
  const num = { x: 12.2, y: 7.04, w: 0.5, h: 0.3, fontFace: BODY, fontSize: 12, bold: true, color: P.muted, align: 'right' };
  for (const [name, img] of [['CT', 'band_teal.png'], ['CT_PINK', 'band_pink.png']]) {
    pres.defineSlideMaster({ title: name, background: { color: P.bg },
      objects: [{ image: { path: ART(img), x: 0, y: 0, w: W, h: BAND } }, foot, ph], slideNumber: num });
  }
  pres.defineSlideMaster({ title: 'CT_COVER', background: { path: ART('cover.png') },
    objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 3.2, y: 2.3, w: 6.9, h: 1.9, fontFace: HEAD, fontSize: 64,
      color: P.ink, align: 'center', valign: 'middle', margin: 0 }, text: '' } }] });
  pres.defineSlideMaster({ title: 'CT_TEACHER', background: { color: P.bg }, objects: [ph] });

  const sections = new Set();
  function slide(master, section, t) {
    if (!sections.has(section)) { pres.addSection({ title: section }); sections.add(section); }
    const s = pres.addSlide({ masterName: master, sectionTitle: section });
    if (t) s.addText(t, { placeholder: 'title' });
    return s;
  }
  const band = (pink) => (pink ? 'CT_PINK' : 'CT');
  // Click-to-reveal: shapes given at(n) fade in on the nth click (addReveals).
  const at = (n) => (n ? { objectName: `reveal-${n}` } : {});
  const text = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontFace: BODY, fontSize: 20, color: P.ink, valign: 'top', ...o });
  const rect = (s, o) => s.addShape(pres.shapes.RECTANGLE, { x: o.x, y: o.y, w: o.w, h: o.h, fill: { color: o.fill || P.card },
    line: o.line === false ? { type: 'none' } : { color: o.line || P.ink, width: o.lw || 2.5, dashType: o.dash ? 'dash' : 'solid' }, ...at(o.n) });
  // A pop-art panel: petal box, thick outline, hard shadow (ink, pink or teal) down and to the right.
  function panel(s, { x, y, w, h, shadow = 'ink', fill, dash, n, off = 0.12 }) {
    const sc = { ink: P.ink, pink: P.pinkT, teal: P.tealT }[shadow];
    if (sc) rect(s, { x: x + off, y: y + off, w, h, fill: sc, line: false, n });
    rect(s, { x, y, w, h, fill, dash, n });
  }
  // A rounded label in sentence case, ≥ 16 pt. Returns its width.
  function pill(s, t, { x, y, kind = 'pk', n, size = 16 }) {
    const w = 0.4 + t.length * size * 0.0078;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.38, rectRadius: 0.19, fill: { color: P[kind] }, line: { color: P.ink, width: 1.5 }, ...at(n) });
    text(s, t, { x, y, w, h: 0.38, fontSize: size, bold: true, align: 'center', valign: 'middle', ...at(n) });
    return w;
  }
  const line = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.LINE, { x, y, w, h, line: { color: P.ink, width: o.lw || 2.25, dashType: o.dash ? 'dash' : 'solid' }, ...at(o.n) });
  function corner(s, colour = 'teal') {
    s.addImage({ path: ART(`dots_${colour}.png`), x: W - 2.13, y: 4.3, w: 2.13, h: 2.4, altText: '' });
  }
  function timer(s, mins, x = 10.35, y = 6.25) { pill(s, `${mins} minutes`, { x, y, kind: 'tl', size: 18 }); }
  function done(s, kind, notes) {
    if (kind) s.addImage({ path: path.join(__dirname, '..', 'Y10_BTEC_CDM', 'icons', ICON[kind][0] + '.png'), x: 11.95, y: 0.16, w: 1.08, h: 1.08, altText: ICON[kind][1] });
    if (notes) s.addNotes(notes);
    return s;
  }

  // ── The decomposition diagram ────────────────────────────────────────────────
  // tree(s, { x, y, w, top: { icon, t }, parts: [{ icon, name, jobs: [{ icon, t, letter?, big?, subs?: [{ icon, t }] }] }],
  //           key: true, clicks: { top, parts, jobs, big, subs } })
  // key draws the level key down the left (Level 1 the whole problem, Level 2 parts, Level 3 jobs, Level 4 smaller jobs).
  // letter puts an A–D badge on a job (hinge questions); big marks a job as too big on clicks.big; subs are its smaller
  // jobs on a dashed line, shown on clicks.subs.
  function tree(s, o) {
    const c = { top: 0, parts: 0, jobs: 0, big: 0, subs: 0, ...(o.clicks || {}) };
    const kw = o.key ? 2.1 : 0, tx = o.x + (o.key ? kw + 0.3 : 0), tw = o.w - (tx - o.x);
    const n = o.parts.length, gap = 0.3, colW = (tw - gap * (n - 1)) / n;
    const topH = 0.62, partH = 0.58, jobH = o.jobH || 0.54, jgap = 0.12, subInd = 0.35, size = o.jobSize || 18;
    // a box tall enough for its words: Lexend is about 0.0085 in per character per point (bold 0.0095), the emoji 0.5 in
    const fit = (t, w, bold) => Math.max(jobH, Math.ceil((t.length * (bold ? 0.0095 : 0.0085) * size + 0.5) / w) * size * 0.0175 + 0.16);
    const topY = o.y, partsY = topY + topH + (o.key ? 0.55 : 0.42), jobsY = partsY + partH + 0.25;
    // the problem
    const topW = Math.min(6, tw * 0.62), topX = tx + (tw - topW) / 2;
    panel(s, { x: topX, y: topY, w: topW, h: topH, fill: P.pink, n: c.top, off: 0.09 });
    text(s, `${o.top.icon}  ${o.top.t}`, { x: topX, y: topY, w: topW, h: topH, fontSize: 22, bold: true, align: 'center', valign: 'middle', ...at(c.top) });
    // connectors from the problem to its parts
    const mid = (i) => tx + i * (colW + gap) + colW / 2, barY = partsY - 0.21;
    line(s, tx + tw / 2, topY + topH, 0, barY - topY - topH, { n: c.parts });
    line(s, mid(0), barY, mid(n - 1) - mid(0), 0, { n: c.parts });
    let lv4 = null;
    o.parts.forEach((p, i) => {
      const x = tx + i * (colW + gap);
      line(s, mid(i), barY, 0, 0.21, { n: c.parts });
      panel(s, { x, y: partsY, w: colW, h: partH, fill: P.teal, n: c.parts, off: 0.08 });
      text(s, `${p.icon}  ${p.name}`, { x, y: partsY, w: colW, h: partH, fontFace: HEAD, fontSize: 20, align: 'center', valign: 'middle', ...at(c.parts) });
      // jobs hang from a line down the left of the column
      let y = jobsY, lastMid = jobsY;
      const jx = x + 0.36, jw = colW - 0.36;
      p.jobs.forEach((j) => {
        const big = j.big && c.big, lx = j.letter ? 0.5 : 0, h = fit(j.t, jw - 0.2 - lx, j.big);
        rect(s, { x: jx, y, w: jw, h, n: c.jobs });
        line(s, x + 0.16, y + h / 2, 0.2, 0, { n: c.jobs });
        if (j.letter) {
          s.addShape(pres.shapes.OVAL, { x: jx + 0.08, y: y + (h - 0.4) / 2, w: 0.4, h: 0.4, fill: { color: P.yellow }, line: { color: P.ink, width: 1.5 }, ...at(c.jobs) });
          text(s, j.letter, { x: jx + 0.08, y: y + (h - 0.4) / 2, w: 0.4, h: 0.4, fontFace: HEAD, fontSize: 18, align: 'center', valign: 'middle', ...at(c.jobs) });
        }
        text(s, `${j.icon}  ${j.t}`, { x: jx + 0.12 + lx, y, w: jw - 0.2 - lx, h, fontSize: size, valign: 'middle', ...at(c.jobs) });
        if (big) {   // the "too big" mark: yellow, bold, with a thick dashed outline (so not colour alone)
          rect(s, { x: jx - 0.05, y: y - 0.05, w: jw + 0.1, h: h + 0.1, fill: P.yellow, n: c.big, lw: 3, dash: true });
          text(s, `${j.icon}  ${j.t}`, { x: jx + 0.12, y, w: jw - 0.2, h, fontSize: size, bold: true, valign: 'middle', ...at(c.big) });
        }
        lastMid = y + h / 2;
        y += h + jgap;
        if (j.subs) {   // smaller jobs: a new level, joined by a dashed line
          const sx = jx + subInd, sw = jw - subInd;
          let sy = y, sLast = y;
          lv4 = lv4 ?? y;
          j.subs.forEach((u) => {
            const uh = fit(u.t, sw - 0.2);
            rect(s, { x: sx, y: sy, w: sw, h: uh, dash: true, n: c.subs });
            line(s, jx + 0.15, sy + uh / 2, subInd - 0.15, 0, { n: c.subs, dash: true });
            text(s, `${u.icon}  ${u.t}`, { x: sx + 0.12, y: sy, w: sw - 0.2, h: uh, fontSize: size, valign: 'middle', ...at(c.subs) });
            sLast = sy + uh / 2; sy += uh + jgap;
          });
          line(s, jx + 0.15, y - jgap, 0, sLast - y + jgap, { n: c.subs, dash: true });
          y = sy;
        }
      });
      line(s, x + 0.16, partsY + partH, 0, lastMid - partsY - partH, { n: c.jobs });
    });
    if (o.key) {   // the level key: one place, down the left, each box level with its row
      // each box is as tall as its words (16 pt Lexend, about 0.13 in a character)
      const key = (y, fill, head, sub, n, dash) => {
        const h = 0.42 + Math.ceil(sub.length * 0.13 / (kw - 0.2)) * 0.28;
        rect(s, { x: o.x, y, w: kw, h, fill, n, dash, lw: 2 });
        text(s, [{ text: head, options: { fontFace: HEAD, fontSize: 18, breakLine: true } }, { text: sub, options: { fontSize: 16 } }],
          { x: o.x + 0.1, y: y + 0.04, w: kw - 0.15, h: h - 0.08, valign: 'middle', ...at(n) });
        return y + h;
      };
      key(topY - 0.06, P.pink, 'Level 1', 'The whole problem', c.top);
      key(partsY - 0.08, P.teal, 'Level 2', 'Parts', c.parts);
      const k3 = key(jobsY, P.card, 'Level 3', 'Jobs for each part', c.jobs);
      if (lv4 != null) key(Math.max(lv4, k3 + 0.12), P.card, 'Level 4', 'Smaller jobs (dashed line)', c.subs, true);
    }
  }

  // Two hidden teacher slides at the front: the setup, then the ISYS list (filled in by write()).
  function teacherHead(s, t) {
    s.hidden = !process.env.DECK_SHOW_HIDDEN;
    s.addText(t, { placeholder: 'title' });
    text(s, 'Teacher only: this slide is hidden and never shows in the slideshow', { x: M, y: 1.35, w: 12, h: 0.35, fontSize: 16, color: P.muted });
  }
  const setupSlide = slide('CT_TEACHER', 'Teacher (hidden)');
  teacherHead(setupSlide, 'Before the lesson');
  // Each step in its own pop-art panel.
  const sh = Math.min(1.1, 5.0 / Math.max(1, setup.length));
  setup.forEach((t, i) => {
    const y = 1.95 + i * sh, h = sh - 0.2;
    panel(setupSlide, { x: M, y, w: CW - 0.12, h, shadow: i % 2 ? 'teal' : 'pink', off: 0.08 });
    text(setupSlide, String(i + 1), { x: M + 0.15, y, w: 0.5, h, fontFace: HEAD, fontSize: 24, color: P.pinkT, align: 'center', valign: 'middle' });
    text(setupSlide, t, { x: M + 0.8, y, w: CW - 1.1, h, fontSize: 18, valign: 'middle' });
  });
  setupSlide.addNotes('BEFORE THE LESSON\n' + setup.map((t, i) => `${i + 1}. ${t}`).join('\n'));
  const teacherSlide = slide('CT_TEACHER', 'Teacher (hidden)');

  // ── Recipes ───────────────────────────────────────────────────────────────
  // Four questions in panels, four options each, each tagged with where it comes from. answers: true ticks the right one.
  function recall({ questions, answers = false, mins = 3, notes }) {
    const s = slide(band(!answers), 'Recap & Recall', answers ? 'Recap & Recall: answers' : 'Recap & Recall: starter');
    text(s, answers ? 'Tick or fix yours.' : 'On your own, no notes. Write one letter for each.', { x: M, y: 1.47, w: 9, h: 0.36, fontSize: 18, color: P.muted });
    const cw = (CW - 0.45) / 2, ch = 2.25;
    questions.forEach((q, i) => {
      const x = M + (i % 2) * (cw + 0.45), y = 2.05 + Math.floor(i / 2) * (ch + 0.33);
      panel(s, { x, y, w: cw, h: ch, shadow: i % 3 ? 'teal' : 'pink' });
      pill(s, q.tag, { x: x + 0.25, y: y - 0.19, kind: ['pk', 'tl', 'yl', 'pk'][i] });
      text(s, q.q, { x: x + 0.25, y: y + 0.26, w: cw - 0.5, h: 0.64, fontSize: 19, bold: true, valign: 'middle' });
      if (answers) text(s, `✓  ${LETTERS[q.a]}  ${q.options[q.a]}`, { x: x + 0.25, y: y + 1.05, w: cw - 0.5, h: 0.55, fontSize: 20, bold: true, color: P.ok, valign: 'middle' });
      else q.options.forEach((o, k) => text(s, [{ text: LETTERS[k] + '  ', options: { fontFace: HEAD, color: k % 2 ? P.tealT : P.pinkT } }, { text: o }],
        { x: x + 0.25, y: y + 0.98 + k * 0.29, w: cw - 0.5, h: 0.29, fontSize: 18, valign: 'middle' }));
    });
    if (!answers) timer(s, mins, 10.35, 1.45);
    return done(s, 'recall', notes);
  }
  function cover({ line: t, notes }) {
    const s = slide('CT_COVER', 'Title');
    s.addText([{ text: t, options: { fontSize: Math.min(64, Math.floor(6.2 / (t.length * 0.0095))) } }], { placeholder: 'title' });
    panel(s, { x: 7.4, y: 6.0, w: 5.15, h: 0.7, off: 0.1 });
    text(s, FOOT.replace('  ·  ', ' · '), { x: 7.4, y: 6.0, w: 5.15, h: 0.7, fontSize: 20, bold: true, align: 'center', valign: 'middle' });
    return done(s, null, notes);
  }
  function questions({ topic, lesson: lq, notes }) {
    const s = slide('CT_PINK', 'Learning intentions', "Today's question");
    corner(s, 'teal');
    text(s, [{ text: 'Topic question: ', options: { bold: true } }, { text: topic }], { x: 1.6, y: 1.85, w: 10, h: 0.5, fontSize: 20, color: P.muted });
    panel(s, { x: 1.6, y: 2.7, w: 10.1, h: 2.9, shadow: 'pink' });
    pill(s, 'Lesson question', { x: 2.0, y: 3.0 });
    text(s, lq, { x: 2.0, y: 3.55, w: 9.3, h: 1.8, fontFace: HEAD, fontSize: 40, valign: 'middle' });
    return done(s, 'clarity', notes);
  }
  // The unit road with every lesson on it; this lesson's stop is marked "You are here".
  function road({ stops, notes }) {
    const s = slide('CT', 'Learning intentions', 'Where we are in the unit');
    s.addImage({ path: ART(`road_L${lesson}.png`), x: 0, y: 0, w: W, h: H, altText: `A road through the unit's ${stops.length} lessons, with lesson ${lesson} marked` });
    const xs = [1, 10.5, 22.5, 34.5, 46.5, 58.5, 70.5, 80].map((v) => v * W / 100);
    stops.forEach(([head, sub], i) => {
      const up = i % 2 === 0, x = xs[i], w = 19 * W / 100, here = i + 1 === lesson;
      const y = up ? 2.25 : 4.95, h = 1.0;
      if (here) panel(s, { x: x + 0.1, y: y - 0.08, w: w - 0.2, h: h + 0.16, shadow: 'pink', off: 0.08 });
      text(s, [{ text: head, options: { bold: true, breakLine: true, fontSize: 19 } }, { text: here ? 'You are here' : sub, options: { fontSize: 16 } }],
        { x, y, w, h, align: 'center', valign: up ? 'bottom' : 'top', bold: false });
    });
    return done(s, 'clarity', notes);
  }
  // New information: a definition panel (with up to 2 points) and an example panel beside it.
  function teach({ title: t, pink = true, def, points = [], example, notes }) {
    const s = slide(band(pink), 'Content', t);
    panel(s, { x: M, y: 1.95, w: 7.3, h: 3.9, shadow: 'teal' });
    text(s, def, { x: M + 0.35, y: 2.2, w: 6.6, h: 1.25, fontSize: 26, valign: 'top' });
    text(s, points.map((p, k) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: k < points.length - 1, paraSpaceAfter: 10 } })),
      { x: M + 0.35, y: 3.6, w: 6.6, h: 2.0, fontSize: 22 });
    if (example) {
      panel(s, { x: 8.55, y: 1.95, w: 4.1, h: 3.9, shadow: 'pink', n: example.n });
      pill(s, example.tag || 'Example', { x: 8.85, y: 2.2, n: example.n });
      text(s, example.text, { x: 8.85, y: 2.8, w: 3.5, h: 2.85, fontSize: 21, ...at(example.n) });
    }
    return done(s, 'info', notes);
  }
  // A decomposition diagram, built up on clicks, with an optional strip of steps along the bottom (one per click).
  function diagram({ title: t, pink = false, lead, tree: tr, steps, pillar = 'info', notes }) {
    const s = slide(band(pink), 'Content', t);
    if (lead) text(s, lead, { x: M, y: 1.55, w: CW, h: 0.45, fontSize: 20, color: P.muted, valign: 'middle' });
    tree(s, { x: M, y: lead ? 2.15 : 1.85, w: CW, key: true, ...tr });
    if (steps) {
      const sw = (CW - 0.3 * (steps.length - 1)) / steps.length;
      steps.forEach(([txt, n], i) => {
        const x = M + i * (sw + 0.3);
        panel(s, { x, y: 6.05, w: sw, h: 0.72, fill: P.yl, n, off: 0.07 });
        text(s, [{ text: `${i + 1}  `, options: { fontFace: HEAD } }, { text: txt }], { x: x + 0.2, y: 6.05, w: sw - 0.3, h: 0.72, fontSize: 18, valign: 'middle', ...at(n) });
      });
    }
    return done(s, pillar, notes);
  }
  // Mini whiteboard question. Options in four panels, or letters on a diagram's jobs (tree: with letter on 4 jobs).
  // answer must match "Answer X" in the notes.
  function hinge({ title: t, question, options, tree: tr, answer, mono = false, notes }) {
    if (!(notes || '').includes(`Answer ${answer}`)) throw new Error(`hinge "${t}": the notes must say Answer ${answer}`);
    const s = slide('CT_PINK', 'Content', t);
    text(s, question, { x: M, y: 1.6, w: 10.6, h: 1.0, fontSize: 24, bold: true, valign: 'middle' });
    if (tr) tree(s, { x: M, y: 2.6, w: CW, key: false, ...tr });
    else if (mono) {   // code options: two wide panels a row, so a line of code never wraps
      const ow = (CW - 0.45) / 2, oh = 1.25;
      options.forEach((o, i) => {
        const x = M + (i % 2) * (ow + 0.45), y = 2.85 + Math.floor(i / 2) * (oh + 0.3);
        panel(s, { x, y, w: ow, h: oh });
        text(s, LETTERS[i], { x: x + 0.15, y, w: 0.8, h: oh, fontFace: HEAD, fontSize: 40, align: 'center', valign: 'middle', color: i % 2 ? P.tealT : P.pinkT });
        text(s, o, { x: x + 1.05, y, w: ow - 1.2, h: oh, fontFace: MONO, fontSize: 28, valign: 'middle' });
      });
    } else {
      const ow = (CW - 3 * 0.35) / 4;
      options.forEach((o, i) => {
        const x = M + i * (ow + 0.35);
        panel(s, { x, y: 2.95, w: ow, h: 2.6 });
        text(s, LETTERS[i], { x, y: 3.1, w: ow, h: 0.8, fontFace: HEAD, fontSize: 40, align: 'center', valign: 'middle', color: i % 2 ? P.tealT : P.pinkT });
        text(s, o, { x: x + 0.2, y: 3.95, w: ow - 0.4, h: 1.45, fontSize: 22, align: 'center', valign: 'top' });
      });
      corner(s, 'pink');
    }
    pill(s, 'Write A, B, C or D', { x: M, y: 6.42, kind: 'yl', size: 18 });
    return done(s, 'practice', notes);
  }
  // Two (or three) lists side by side, a row at a time on clicks: the alike things on one row, joined by an arrow.
  // compare({ title, lead, heads: [left, right, third?], rows: [{ l, r, g?, n }], gN, notes })
  // l / r / g: a string, or { t, d } where d is the part that changes (shown bold in dark pink: not colour alone).
  // A missing l or r shows "No match" (dashed); g is the third column (one step for both), shown on click gN.
  function compare({ title: t, pink = false, lead, heads, rows, gN = 0, pillar = 'info', notes }) {
    const s = slide(band(pink), 'Content', t);
    if (lead) text(s, lead, { x: M, y: 1.55, w: CW, h: 0.45, fontSize: 20, color: P.muted, valign: 'middle' });
    const three = heads.length === 3, aw = 0.55, cw = three ? (CW - 2 * aw) / 3 : (CW - aw) / 2;
    const xs = [M, M + cw + aw, M + 2 * (cw + aw)];
    const top = lead ? 2.2 : 1.9, rh = Math.min(0.78, (6.75 - top - 0.55) / rows.length - 0.16);
    heads.forEach((h, i) => pill(s, h, { x: xs[i], y: top, kind: ['pk', 'tl', 'yl'][i], n: i === 2 ? gN : 0, size: 18 }));
    const runs = (v) => (typeof v === 'string' ? [{ text: v }] : (() => {
      const k = v.t.indexOf(v.d);
      return [{ text: v.t.slice(0, k) }, { text: v.d, options: { bold: true, color: P.pinkT } }, { text: v.t.slice(k + v.d.length) }];
    })());
    rows.forEach((r, i) => {
      const y = top + 0.6 + i * (rh + 0.16), n = r.n || 0;
      [[r.l, 0], [r.r, 1]].forEach(([v, c]) => {
        const none = v == null, nn = none || c === 1 ? n : 0;
        rect(s, { x: xs[c], y, w: cw, h: rh, fill: none ? P.bg : P.card, dash: none, n: nn });
        text(s, none ? [{ text: 'No match' }] : runs(v), { x: xs[c] + 0.15, y, w: cw - 0.25, h: rh, fontSize: 20, valign: 'middle', color: none ? P.muted : P.ink, ...at(nn) });
      });
      if (r.l != null && r.r != null) text(s, '→', { x: xs[0] + cw, y, w: aw, h: rh, fontSize: 26, bold: true, align: 'center', valign: 'middle', ...at(n) });
      if (three && r.g) {
        text(s, '→', { x: xs[1] + cw, y, w: aw, h: rh, fontSize: 26, bold: true, align: 'center', valign: 'middle', ...at(gN) });
        panel(s, { x: xs[2], y, w: cw, h: rh, fill: P.yl, n: gN, off: 0.07 });
        text(s, runs(r.g), { x: xs[2] + 0.15, y, w: cw - 0.25, h: rh, fontSize: 20, bold: true, valign: 'middle', ...at(gN) });
      }
    });
    return done(s, pillar, notes);
  }
  // Lines of code and what they print, as on the page: code (Ubuntu Mono) → output. mark: the words that change,
  // shown bold on a yellow highlight. ask: the last row, its output (or code, with gap: true) a "?" until click n.
  // side: one or two short points in a panel on the right.
  // code({ title, lead, rows: [[code, out]], ask: { code, out, n, gap? }, mark: [words], side: { tag, points }, notes })
  function code({ title: t, pink = false, lead, rows, ask, mark = [], side, pillar = 'info', notes }) {
    const s = slide(band(pink), 'Content', t);
    if (lead) text(s, lead, { x: M, y: 1.55, w: CW, h: 0.45, fontSize: 20, color: P.muted, valign: 'middle' });
    const top = lead ? 2.25 : 1.95, full = side ? 8.3 : CW, cw = full * 0.55, aw = 0.5, ow = full - cw - aw, rh = 0.62, gap = 0.2;
    const escRe = (m) => m.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
    const re = mark.length ? new RegExp('(' + mark.map(escRe).join('|') + ')') : null;
    const runs = (v) => (re ? v.split(re).filter(Boolean).map((x) => (mark.includes(x) ? { text: x, options: { bold: true, highlight: P.yellow } } : { text: x })) : [{ text: v }]);
    text(s, 'Code', { x: M, y: top, w: cw, h: 0.34, fontSize: 16, bold: true, color: P.tealT });
    text(s, 'What it prints', { x: M + cw + aw, y: top, w: ow, h: 0.34, fontSize: 16, bold: true, color: P.tealT });
    const all = [...rows, ...(ask ? [[ask.code, ask.out]] : [])];
    all.forEach(([c, o], i) => {
      const y = top + 0.45 + i * (rh + gap), isAsk = ask && i === rows.length;
      const cell = (x, w, v, fill, dash, hidden) => {
        rect(s, { x, y, w, h: rh, fill, dash });
        if (hidden) {
          text(s, '?', { x, y, w, h: rh, fontFace: HEAD, fontSize: 24, align: 'center', valign: 'middle' });
          rect(s, { x, y, w, h: rh, fill, dash, n: ask.n });
          text(s, runs(v), { x: x + 0.15, y, w: w - 0.25, h: rh, fontFace: MONO, fontSize: 24, valign: 'middle', ...at(ask.n) });
        } else text(s, runs(v), { x: x + 0.15, y, w: w - 0.25, h: rh, fontFace: MONO, fontSize: 24, valign: 'middle' });
      };
      cell(M, cw, c, P.card, false, isAsk && ask.gap);
      text(s, '→', { x: M + cw, y, w: aw, h: rh, fontSize: 24, bold: true, align: 'center', valign: 'middle' });
      cell(M + cw + aw, ow, o, P.yl, true, isAsk && !ask.gap);
    });
    if (side) {
      const sx = M + full + 0.45, sw = W - M - sx - 0.1;
      panel(s, { x: sx, y: top, w: sw, h: 3.6, shadow: 'pink', n: side.n });
      pill(s, side.tag || 'Remember', { x: sx + 0.25, y: top + 0.25, kind: 'yl', n: side.n });
      text(s, side.points.map((p, k) => ({ text: p, options: { breakLine: k < side.points.length - 1, paraSpaceAfter: 12 } })),
        { x: sx + 0.25, y: top + 0.85, w: sw - 0.45, h: 2.6, fontSize: 20, ...at(side.n) });
    }
    return done(s, pillar, notes);
  }
  // steps: [[tab on the page, what to do], …]; unlock = the word that opens this part's tabs.
  function task({ title: t, steps, extra, unlock, mins, notes }) {
    const s = slide('CT', 'Practice', t);
    corner(s, 'pink');
    const w = unlock ? 8.1 : 9.3, ph = 1.45 + steps.length * 0.62 + 0.25;
    panel(s, { x: M, y: 1.85, w, h: ph, shadow: 'teal' });
    text(s, [{ text: '1  ', options: { fontFace: HEAD, color: P.pinkT } }, { text: 'Open today\'s page from Google Classroom.' }],
      { x: M + 0.35, y: 2.1, w: w - 0.6, h: 0.5, fontSize: 21, valign: 'middle' });
    steps.forEach(([tab, what], i) => {
      text(s, [{ text: `${i + 2}  `, options: { fontFace: HEAD, color: (i + 1) % 2 ? P.tealT : P.pinkT } }, { text: `${tab}: `, options: { bold: true } }, { text: what }],
        { x: M + 0.35, y: 2.7 + i * 0.62, w: w - 0.6, h: 0.55, fontSize: 21, valign: 'middle' });
    });
    text(s, [{ text: '★  ', options: { color: P.pinkT } }, { text: extra, options: { bold: true } }],
      { x: M + 0.35, y: 2.85 + steps.length * 0.62, w: w - 0.6, h: 0.55, fontSize: 21, valign: 'middle' });
    const ux = M + w + 0.45, uw = W - M - ux;
    if (unlock) {
      panel(s, { x: ux, y: 1.85, w: uw, h: 2.2, shadow: 'pink' });
      pill(s, 'Unlock word', { x: ux + (uw - 1.6) / 2, y: 2.1, kind: 'yl' });
      text(s, unlock, { x: ux, y: 2.6, w: uw, h: 1.2, fontFace: HEAD, fontSize: 44, align: 'center', valign: 'middle' });
    }
    timer(s, mins, ux + (uw - 1.55) / 2, unlock ? 4.35 : 1.95);
    return done(s, 'practice', notes);
  }
  function plenary({ lesson: lq, asks, notes }) {
    const s = slide('CT_PINK', 'Plenary', 'Plenary: back to the question');
    panel(s, { x: 1.85, y: 1.85, w: 9.6, h: 4.6, shadow: 'pink' });
    pill(s, 'Lesson question', { x: 2.2, y: 2.1 });
    text(s, lq, { x: 2.2, y: 2.6, w: 8.9, h: 0.9, fontFace: HEAD, fontSize: 30, valign: 'middle' });
    text(s, 'On your mini whiteboard:', { x: 2.2, y: 3.7, w: 8.9, h: 0.45, fontSize: 21 });
    asks.forEach((a, k) => text(s, [{ text: `${k + 1}  `, options: { fontFace: HEAD, color: k % 2 ? P.tealT : P.pinkT } }, { text: a }],
      { x: 2.2, y: 4.3 + k * 0.62, w: 8.9, h: 0.55, fontSize: 22, valign: 'middle' }));
    return done(s, 'recall', notes);
  }

  // ── ISYS (ppt-guidelines.md §10): isys(slide, { term, fact, say, check?, reverse? }) ──
  const ISYS = isysLib(pres, {
    teacherSlide,
    mark(s, label, when) {
      if (when) throw new Error('ISYS click: is not supported in this kit');
      text(s, label, { x: 6.2, y: 7.04, w: 5.75, h: 0.3, fontSize: 12, color: P.muted, align: 'right', valign: 'middle', objectName: 'isys phrase' });
      s.addShape(pres.shapes.OVAL, { x: 12.08, y: 7.15, w: 0.08, h: 0.08, fill: { color: P.muted }, line: { type: 'none' }, objectName: 'isys' });
    },
    teacher(s, phrases) {
      teacherHead(s, 'ISYS: I say, you say');
      phrases.forEach((m, i) => {
        const y = 1.95 + i * 1.68;
        panel(s, { x: M, y, w: CW - 0.12, h: 1.52, shadow: i % 2 ? 'teal' : 'pink', off: 0.08 });
        text(s, [{ text: m.term, options: { color: P.pinkT } }, { text: `  …  ${m.fact}` }, { text: `     slide ${m.n}`, options: { bold: false, fontSize: 16, color: P.muted } }],
          { x: M + 0.25, y: y + 0.08, w: CW - 0.6, h: 0.5, fontSize: 24, bold: true, valign: 'middle' });
        text(s, [{ text: `Say: "${m.say}"`, options: { breakLine: true } }, { text: `Check: "${m.check}" → ${m.term}`, options: { breakLine: true } },
          { text: `Reverse: "${m.reverse}" → ${m.fact}` }], { x: M + 0.25, y: y + 0.56, w: CW - 0.6, h: 0.9, fontSize: 16 });
      });
    },
  });
  async function write(out) {
    ISYS.finish();
    uniqueTitles(pres, undefined, { number: false });
    fs.writeFileSync(out, await isysLib.numberFromZero(await addReveals(await pres.write({ outputType: 'nodebuffer' }))));
    await placeTitles(out, new Map());
    console.log(`Wrote ${out} (${pres.slides.length} slides)`);
  }
  return { pres, P, recall, cover, questions, road, teach, diagram, compare, code, hinge, task, plenary, isys: (s, o) => ISYS.add(s, o), write };
}
module.exports = { createDeck, P };
