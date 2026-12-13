// Y11 J277 revision ("Exam Room") · the unit's slide types, shared by every lesson deck and the template.
//   const { createDeck } = require('../Y9_Python/sz_kit.cjs');
//   const T = require('./xr_theme.cjs');
//   const K = createDeck({ ...T, title, footerText, hub: { card, year: 'Year 11', topic: 'J277 Revision' } });
//   const X = require('./xr_kit.cjs')(K, S, { activity: 'Networks and topologies' });
// K is a deck from ../Y9_Python/sz_kit.cjs, S the recipes in ../Y9_Python/sz_slides.cjs (Recap & Recall, questions,
// plenary). Builders draw in the dark palette; write() turns teaching slides light (xr_theme.cjs).
//
// Every slide type takes { section, title?, mins, notes }: mins is where the slide sits in the hour ('7–9'), and the
// notes start with it ("Minutes 7–9."), so the timing is in the deck as well as in the plan. A slide's `time` is the
// timer chip (how long the task on it runs).
//
// Text markup in card points and answers: ==words== are the words that earn the mark (bold, coloured), as the page's
// cards highlight them.

module.exports = function xrKit(K, S, { activity, area }) {
  const { P, M, HEAD, MONO, BODY } = K;

  // The spec area's band across the top of every slide (xr_theme.forArea), as on the page: one colour, or two halves
  // for a revisit. Light slides use the light shade, the dark title and task cards the dark one. Not on hidden slides.
  if (area) {
    const newSlide = K.newSlide;
    K.newSlide = (master, section, title) => {
      const s = newSlide(master, section, title);
      const dark = master === 'SZ_COVER', c1 = dark ? area.d : area.l, c2 = dark ? area.d2 : area.l2;
      const band = (x, w, c) => s.addShape(K.pres.shapes.RECTANGLE, { x, y: 0, w, h: 0.12, fill: { color: c }, line: { type: 'none' }, objectName: 'spec band' });
      if (area.spec2) { band(0, K.W / 2, c1); band(K.W / 2, K.W / 2, c2); } else band(0, K.W, c1);
      return s;
    };
  }

  // Where a trap or a stop slide's slip comes from, checked at build time like the page's trapSrc (trap-sources.test.js):
  // 'ER 2024/01 Q6b' must be a row of _teacher/j277-mark-schemes/examiner_report_tags.csv ('ER 2022/01 overview' for a
  // report's overview); 'MS 2024/01 Q6b' is mark-scheme guidance; 'live' is what the teacher saw on the Live view; 'ours'.
  const ER_ROWS = new Set(require('fs').readFileSync(require('path').join(__dirname, '../../_teacher/j277-mark-schemes/examiner_report_tags.csv'), 'utf8')
    .split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split(',').slice(0, 3).join(',')));
  function checkSrc(src, where, ok = ['ours']) {
    if (ok.includes(src)) return;
    const m = /^(ER|MS) (20\d\d|SAM)\/0([12]) Q?([0-9a-z+]+|overview)$/.exec(src || '');
    if (!m) throw new Error(`${where}: src must be 'ER 2024/01 Q6b', 'MS 2024/01 Q6b' or ${ok.map((x) => `'${x}'`).join(' / ')}, not ${JSON.stringify(src)}`);
    if (m[1] === 'ER' && !ER_ROWS.has(`${m[2]},${Number(m[3])},${m[4]}`)) throw new Error(`${where}: ${src} is not a row of examiner_report_tags.csv`);
  }

  const notes = (s, o) => s.addNotes((o.mins ? `Minutes ${o.mins}. ` : '') + (o.notes || ''));
  // '==key words== and the rest' → runs, the key words bold in the accent colour.
  const marked = (t, base = {}) => String(t).split(/(==[^=]+==)/).filter(Boolean).map((part) => (part.startsWith('==')
    ? { text: part.slice(2, -2), options: { ...base, bold: true, color: P.gold } }
    : { text: part, options: { ...base } }));

  // An exam question as the paper sets it: the stem, then the marks in square brackets on the right.
  function examBox(s, { x = M, y, w = 12.13, h, stem, marks, size = 22, label }) {
    K.box(s, { x, y, w, h, fill: P.panel, line: P.line, r: 0.06 });
    if (label) K.text(s, label, { x: x + 0.3, y: y + 0.12, w: 1, h: h - 0.24, fontFace: HEAD, fontSize: size, bold: true, valign: 'top' });
    const lx = x + (label ? 1.1 : 0.3);
    K.text(s, Array.isArray(stem) ? stem : marked(stem), { x: lx, y: y + 0.12, w: w - (lx - x) - 1.2, h: h - 0.24, fontSize: size, valign: 'top' });
    if (marks) K.text(s, `[${marks}]`, { x: x + w - 1.1, y: y + h - 0.55, w: 0.9, h: 0.45, fontSize: size, bold: true, align: 'right', valign: 'bottom' });
  }

  // ── New information: the knowledge for a chunk, as the page's card ───────────
  // card: { head, points: [string with ==marks==] (2–3) }, trap?: the exam trap (one line) + trapSrc (checkSrc), draw?(s, { x, y, w, h, at }):
  // the picture beside it (dual coding). isys: [{ term, fact, say, check?, reverse?, click? }].
  function knowSlide(o) {
    const s = K.newSlide('SZ_DARK', o.section, o.title || o.card.head);
    const cw = o.draw ? 6.6 : 12.13;
    K.box(s, { x: M, y: 1.6, w: cw, h: o.trap ? 3.65 : 4.6, fill: P.panel, line: P.line, r: 0.08 });
    // Points share the card's height: fewer points get more room (never less than the old fixed step).
    const step = Math.max(o.trap ? 1.15 : 1.45, Math.min(1.6, ((o.trap ? 3.65 : 4.6) - 0.45) / o.card.points.length));
    // reveal: true → point 1 is there as the slide opens, each later point (and draw's matching part, via a.at) on the
    // next click: segmenting for a list of separate ideas. Put trapClick after the last point.
    const at = (i, fn) => (o.reveal && i > 0 ? K.onClick(s, i, fn) : fn());
    o.card.points.forEach((p, i) => at(i, () => {
      const y = 1.85 + i * step;
      K.badge(s, i + 1, M + 0.25, y + 0.05, 0.42);
      K.text(s, marked(p), { x: M + 0.9, y, w: cw - 1.15, h: step - 0.1, fontSize: 22, valign: 'top' });
    }));
    if (o.trap) {
      checkSrc(o.trapSrc, `${o.title}: trapSrc`);
      const trap = () => S.banner(K, s, [{ text: 'Exam trap: ', options: { bold: true, color: P.gold } }, ...marked(o.trap)], 5.45, 0.95, 20);
      o.trapClick ? K.onClick(s, o.trapClick, trap) : trap();
    }
    if (o.draw) o.draw(s, { x: M + cw + 0.3, y: 1.6, w: 12.13 - cw - 0.3, h: o.trap ? 3.65 : 4.6, at });
    (o.isys || []).forEach((i) => K.isys(s, i));
    K.addIcon(s, 'info');
    notes(s, o);
    return s;
  }

  // ── I do / Feedback: how the marks go ────────────────────────────────────────
  // The question and a student's whole answer, unmarked, as markItSlide shows it (the teacher says how many marks they
  // think it gets, then marks it). Each click marks one line: its earning words highlighted and the examiner's mark in
  // the margin: ✓ (a mark), NE (not enough), ✗ (wrong), each with its symbol as well as its colour (Rule 1). Then the
  // total and the rule, on the last click.
  // question: { stem, marks, context? }; lines: [{ text, ann: '✓'|'NE'|'✗'|'', why? }]; rule: string with ==marks==;
  // by: whose answer ("Sam's answer", made-up names); icon: 'info' (I do, a model) or 'feedback' (the stop slide).
  function marksSlide(o) {
    // A stop slide (icon: 'feedback') shows the slip most students make: say where that comes from (src).
    if (o.icon === 'feedback') checkSrc(o.src, `${o.title}: src`, ['live']);
    const s = K.newSlide('SZ_DARK', o.section, o.title);
    const qh = o.qh || 0.95;
    examBox(s, { y: 1.5, h: qh, stem: o.question.stem, marks: o.question.marks, size: 21 });
    const top = 1.5 + qh + 0.2, lh = o.lh || 0.72, w = 9.6;
    K.text(s, o.by || 'Sam\'s answer', { x: M, y: top, w: 6, h: 0.4, fontSize: 18, bold: true, color: P.muted, valign: 'middle' });
    K.text(s, 'Examiner', { x: M + w + 0.2, y: top, w: 2.3, h: 0.4, fontSize: 18, bold: true, color: P.muted, valign: 'middle' });
    o.lines.forEach((ln, i) => {
      const y = top + 0.45 + i * lh;
      // ruled answer line (always there: the lines are on the paper before anyone writes)
      s.addShape(K.pres.shapes.LINE, { x: M, y: y + lh - 0.08, w, h: 0, line: { color: P.line, width: 1 } });
      const at = { x: M + 0.1, y, w: w - 0.2, h: lh - 0.1, fontFace: o.hand ? HEAD : BODY, fontSize: 21, valign: 'bottom' };
      // The whole answer is there from the start, plain; the line's click swaps in the same words with the marks highlighted.
      K.onClick(s, 0, () => K.text(s, ln.text.replace(/==/g, ''), at), i + 1);
      K.onClick(s, i + 1, () => {
        K.text(s, marked(ln.text), at);
        if (ln.ann) {
          const good = ln.ann === '✓';
          K.text(s, [{ text: ln.ann, options: { bold: true, color: good ? P.ok : P.red, fontSize: 24 } },
            ...(ln.why ? [{ text: '  ' + ln.why, options: { color: P.muted, fontSize: 16 } }] : [])],
          { x: M + w + 0.2, y, w: 2.33, h: lh - 0.1, valign: 'bottom' });
        }
      });
    });
    const got = o.lines.filter((l) => l.ann === '✓').length;
    const last = o.lines.length + 1;
    K.onClick(s, last, () => {
      K.text(s, `${got} / ${o.question.marks}`, { x: M + w + 0.2, y: top + 0.45 + o.lines.length * lh + 0.05, w: 2.33, h: 0.5,
        fontFace: HEAD, fontSize: 26, bold: true, color: P.gold, valign: 'middle' });
      if (o.rule) S.banner(K, s, [{ text: (o.ruleLead || 'The rule: '), options: { bold: true, color: P.gold } }, ...marked(o.rule)], 5.95, 0.85, 20);
    });
    if (o.mode !== false) S.modeChip(K, s, o.mode || (o.icon === 'feedback' ? 'STOP' : 'I DO'));
    (o.isys || []).forEach((i) => K.isys(s, i));
    K.addIcon(s, o.icon || 'info');
    notes(s, o);
    return s;
  }

  // ── Deliberate practice: you mark it, on boards ──────────────────────────────
  // A made-up student's whole answer, unmarked. On boards: the mark out of N, then the words that earned it. Click 1:
  // the examiner's ✓ / NE / ✗, the earning words highlighted (==words==, hidden until then) and the total. Click 2: the
  // rule. Use it once marksSlide (I do) has modelled the marking earlier in the lesson; vary the score across a deck's
  // markItSlides (0, part, full), and make one 0 sound good, so "it's always 1" is never a safe guess.
  // question: { stem, marks }; lines: [{ text, ann: '✓'|'NE'|'✗', why? }]; rule; by: "Sam's answer"; time: the timer.
  function markItSlide(o) {
    const s = K.newSlide('SZ_DARK', o.section, o.title);
    const qh = o.qh || 0.95;
    examBox(s, { y: 1.5, h: qh, stem: o.question.stem, marks: o.question.marks, size: 21 });
    const top = 1.5 + qh + 0.2, lh = o.lh || 0.72, w = 9.6;
    K.text(s, o.by || 'Sam\'s answer', { x: M, y: top, w: 6, h: 0.4, fontSize: 18, bold: true, color: P.muted, valign: 'middle' });
    K.text(s, 'Examiner', { x: M + w + 0.2, y: top, w: 2.3, h: 0.4, fontSize: 18, bold: true, color: P.muted, valign: 'middle' });
    o.lines.forEach((ln, i) => {
      const y = top + 0.45 + i * lh, at = { x: M + 0.1, y, w: w - 0.2, h: lh - 0.1, fontSize: 21, valign: 'bottom' };
      s.addShape(K.pres.shapes.LINE, { x: M, y: y + lh - 0.08, w, h: 0, line: { color: P.line, width: 1 } });
      // Plain until click 1 (the highlight would give the answer away), then the same words with the marks highlighted.
      K.onClick(s, 0, () => K.text(s, ln.text.replace(/==/g, ''), at), 1);
      K.onClick(s, 1, () => {
        K.text(s, marked(ln.text), at);
        const good = ln.ann === '✓';
        K.text(s, [{ text: ln.ann, options: { bold: true, color: good ? P.ok : P.red, fontSize: 24 } },
          ...(ln.why ? [{ text: '  ' + ln.why, options: { color: P.muted, fontSize: 16 } }] : [])],
        { x: M + w + 0.2, y, w: 2.33, h: lh - 0.1, valign: 'bottom' });
      });
    });
    const got = o.lines.filter((l) => l.ann === '✓').length;
    o.lines.forEach((l) => {
      if (!['✓', 'NE', '✗'].includes(l.ann)) throw new Error(`${o.title}: every line needs ann ✓, NE or ✗`);
      if (l.ann !== '✓' && /==/.test(l.text)) throw new Error(`${o.title}: only a ✓ line highlights words`);
    });
    if (got > o.question.marks) throw new Error(`${o.title}: ${got} ✓ for a [${o.question.marks}] question`);
    const by = top + 0.45 + o.lines.length * lh + 0.05;
    K.onClick(s, 0, () => S.banner(K, s, [{ text: 'On your board: ', options: { bold: true, color: P.gold } },
      { text: `the mark out of ${o.question.marks}, then the words that earned it.` }], 5.95, 0.85, 20), 1);
    K.onClick(s, 1, () => K.text(s, `${got} / ${o.question.marks}`, { x: M + w + 0.2, y: by, w: 2.33, h: 0.5,
      fontFace: HEAD, fontSize: 26, bold: true, color: P.gold, valign: 'middle' }));
    if (o.rule) K.onClick(s, 2, () => S.banner(K, s, [{ text: (o.ruleLead || 'The rule: '), options: { bold: true, color: P.gold } }, ...marked(o.rule)], 5.95, 0.85, 20));
    K.timer(s, o.time || '2 MIN');
    S.modeChip(K, s, 'YOU DO', true);
    (o.isys || []).forEach((i) => K.isys(s, i));
    K.addIcon(s, 'practice');
    notes(s, o);
    return s;
  }

  // ── Deliberate practice: a hinge question on boards ──────────────────────────
  // q: the question; opts: 4 options; a: index of the right one; why: one line, shown with the ticks on click 1.
  function boardsSlide(o) {
    const s = K.newSlide('SZ_DARK', o.section, o.title);
    K.text(s, Array.isArray(o.q) ? o.q : marked(o.q), { x: M, y: 1.5, w: 12.13, h: 1.0, fontSize: 24, bold: true, valign: 'middle' });
    const cw = 5.95, ch = 1.15;
    o.opts.forEach((t, i) => {
      const x = M + (i % 2) * (cw + 0.23), y = 2.7 + Math.floor(i / 2) * (ch + 0.2);
      K.box(s, { x, y, w: cw, h: ch, fill: P.panel, line: P.line, r: 0.08 });
      K.text(s, 'ABCD'[i], { x: x + 0.25, y, w: 0.6, h: ch, fontFace: HEAD, fontSize: 30, bold: true, color: P.gold, valign: 'middle' });
      K.text(s, t, { x: x + 0.95, y, w: cw - 1.65, h: ch, fontSize: 21, valign: 'middle' });
      K.onClick(s, 1, () => K.text(s, i === o.a ? '✓' : '✗', { x: x + cw - 0.7, y, w: 0.55, h: ch, fontSize: 30, bold: true,
        color: i === o.a ? P.ok : P.red, align: 'center', valign: 'middle' }));
    });
    K.onClick(s, 1, () => S.banner(K, s, [{ text: 'ABCD'[o.a] + ': ', options: { bold: true, color: P.gold } }, ...marked(o.why)], 5.6, 0.9, 21));
    K.timer(s, o.time || '1 MIN');
    S.modeChip(K, s, 'YOU DO', true);
    (o.isys || []).forEach((i) => K.isys(s, i));
    K.addIcon(s, 'practice');
    notes(s, o);
    return s;
  }

  // ── Deliberate practice: the task card (dark, like the other units') ─────────
  // tab: the Exam Room tab (or skills step) to open; steps: [[n, name, what]]; time: the timer chip; note?: one line.
  function taskSlide(o) {
    const s = K.newSlide('SZ_COVER', o.section);
    K.coverTitle(s, [K.kickerRun(o.kicker || 'Your task · Google Classroom'),
      { text: 'Open ', options: { fontFace: HEAD, fontSize: 40, bold: true, color: P.off, paraSpaceBefore: 4, breakLine: false } },
      { text: o.tab, options: { fontFace: HEAD, fontSize: 40, bold: true, color: P.gold } }], { x: M, y: 0.6, w: 9.5, h: 1.4 });
    o.steps.forEach(([n, name, what], i) => {
      const y = 2.3 + i * 1.12;
      K.box(s, { x: M, y, w: 12.13, h: 0.95, fill: P.panel, line: P.line, r: 0.08 });
      K.badge(s, n, M + 0.25, y + 0.22, 0.5);
      K.text(s, [{ text: name, options: { bold: true } }, { text: '   ' + what, options: { color: P.muted } }],
        { x: M + 1.0, y, w: 10.9, h: 0.95, fontSize: 22, valign: 'middle' });
    });
    if (o.note) K.text(s, o.note, { x: M, y: 2.3 + o.steps.length * 1.12 + 0.15, w: 12.13, h: 0.7, fontSize: 20, color: P.off, valign: 'middle' });
    K.chip(s, '⏱  ' + o.time, { x: 10.35, y: 0.62, w: 1.4, fill: P.charcoal, line: P.gold, color: P.gold, size: 14 });
    K.addIcon(s, 'practice');
    notes(s, o);
    return s;
  }

  // ── Skills: a worked example in OCR exam reference language ─────────────────
  // Students read and write OCR pseudocode only (Nick, 2026-12-13); the page runs it with ../../pseudocode-transpiler.js.
  // erl: the program's lines (numbered); tests: [{ input, output }] (what the page's tests run, shown one per click);
  // strip?: sub-goal steps along the bottom; size?: code size.
  function workedSlide(o) {
    const s = K.newSlide('SZ_DARK', o.section, o.title);
    const cw = 7.4, size = o.size || 20;
    K.text(s, 'OCR exam reference language', { x: M, y: 1.45, w: cw, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
    K.codePanel(s, o.erl, { x: M, y: 1.9, w: cw, size });
    const tx = M + cw + 0.3, tw = 12.13 - cw - 0.3;
    K.text(s, 'Run it on the tests', { x: tx, y: 1.45, w: tw, h: 0.4, fontSize: 18, bold: true, color: P.gold, valign: 'middle' });
    (o.tests || []).forEach((t, i) => K.onClick(s, i + 1, () => K.terminal(s,
      [[{ text: 'Input   ', color: P.muted }, { text: String(t.input), bold: true }], [{ text: 'Output  ', color: P.muted }, { text: String(t.output), bold: true }]],
      { x: tx, y: 1.9 + i * 1.45, w: tw, size: 18, h: 1.1 })));
    if (o.strip) {
      const y = 5.95, h = 0.62, iw = 12.13 / o.strip.length;
      K.box(s, { x: M, y, w: 12.13, h, fill: P.panel, r: 0.08 });
      o.strip.forEach((t, i) => {
        K.badge(s, i + 1, M + 0.2 + i * iw, y + 0.13, 0.36);
        K.text(s, t, { x: M + 0.68 + i * iw, y, w: iw - 0.75, h, fontSize: 18, valign: 'middle' });
      });
    }
    S.modeChip(K, s, o.mode || 'I DO');
    (o.isys || []).forEach((i) => K.isys(s, i));
    K.addIcon(s, 'info');
    notes(s, o);
    return s;
  }

  // ── Skills: trace an ERL listing ─────────────────────────────────────────────
  // code: ERL lines (numbered); table: { cols, colW, rows } (rows blank on the starter, filled on the reveal);
  // reveal?: true for the answers slide (Feedback); hl?: lines to highlight on the reveal.
  function traceSlide(o) {
    const s = K.newSlide('SZ_DARK', o.section, o.title);
    K.codePanel(s, o.code, { x: M, y: 1.5, w: o.codeW || 6.2, size: o.size || 19, hl: o.reveal ? o.hl : undefined });
    const tx = M + (o.codeW || 6.2) + 0.3;
    K.traceTable(s, { ...o.table, y: 1.5, x: tx });
    if (o.prompt && !o.reveal) S.banner(K, s, [{ text: 'On paper: ', options: { bold: true, color: P.gold } }, ...marked(o.prompt)], 5.95, 0.8, 20);
    if (o.takeaway && o.reveal) S.banner(K, s, marked(o.takeaway), 5.95, 0.8, 20);
    if (!o.reveal) { K.timer(s, o.time || '5 MIN'); S.modeChip(K, s, o.mode || 'WE DO', true); }
    K.addIcon(s, o.reveal ? 'feedback' : 'practice');
    notes(s, o);
    return s;
  }

  // ── Deliberate practice: one exam question against the clock ────────────────
  function timedSlide(o) {
    const s = K.newSlide('SZ_DARK', o.section, o.title);
    if (o.context) K.text(s, marked(o.context), { x: M, y: 1.45, w: 12.13, h: 0.9, fontSize: 20, color: P.muted, valign: 'middle' });
    const y = o.context ? 2.45 : 1.6;
    examBox(s, { y, h: o.h || 2.2, stem: o.stem, marks: o.marks, size: 24, label: o.label });
    if (o.code) K.codePanel(s, o.code, { x: M, y: y + (o.h || 2.2) + 0.2, w: 7.5, size: 18 });
    S.banner(K, s, [{ text: o.lead || 'Exam conditions: ', options: { bold: true, color: P.gold } }, ...marked(o.how)], 5.95, 0.8, 20);
    K.timer(s, o.time);
    K.addIcon(s, 'practice');
    notes(s, o);
    return s;
  }

  // ── Plenary: the lesson question as an exit task, then the Spec check ─────────
  function plenary(o) {
    // a long lesson question (over ~60 characters) drops to 22 pt to stay on one line in the box
    const s = S.plenarySlide(K, { section: o.section || 'Plenary', lesson: o.lesson, tasks: o.tasks, lessonSize: o.lesson.length > 60 ? 22 : undefined,
      notes: (o.mins ? `Minutes ${o.mins}. ` : '') + o.notes });
    o.answers.forEach((a, i) => K.onClick(s, i + 1, () => K.text(s, marked(a), { x: M + 0.7, y: 3.75 + i * 1.25, w: 11.4, h: 0.5,
      fontSize: 20, bold: true, color: P.ok, valign: 'middle' })));
    S.banner(K, s, [{ text: 'Then: ', options: { bold: true, color: P.gold } },
      { text: o.after || 'Spec check tab: note your reds in your revision list. Finished? ★ Exam Rush.' }], 6.0, 0.75, 20);
    return s;
  }

  // The page's big spec badge ("1.3 Networks"), for the title slide (dark): the area's dark shade, ink text.
  function specBadge(s, x = M + 0.1, y = 1.45) {
    if (!area) return;
    const label = area.spec === 'skills' ? 'Skills' : area.spec + (area.spec2 ? ' + ' + area.spec2 : '');
    const w = 0.55 + label.length * 0.3 + (area.spec2 || area.spec === 'skills' ? 0 : area.name.length * 0.13);
    K.box(s, { x, y, w, h: 0.75, fill: area.d, r: 0.08 });
    K.text(s, [{ text: label, options: { fontFace: HEAD, fontSize: 32, bold: true, color: P.charcoal } },
      ...(area.spec2 || area.spec === 'skills' ? [] : [{ text: '  ' + area.name, options: { fontSize: 18, bold: true, color: P.charcoal } }])],
    { x: x + 0.2, y, w: w - 0.3, h: 0.75, valign: 'middle' });
  }

  return { specBadge, marked, examBox, knowSlide, marksSlide, markItSlide, boardsSlide, taskSlide, workedSlide, traceSlide, timedSlide, plenary };
};
