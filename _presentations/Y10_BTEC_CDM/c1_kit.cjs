// Y10 BTEC Creative Media Production — Component 1 "Front Page" slide kit.
// Editorial/magazine look: newsprint paper, black ink, one print red; bold grotesque poster headlines (Barlow Bold:
// the straight-sided signage look Oswald had, at normal width, as narrow fonts are harder for dyslexic readers, §9).
// Keeps ppt-guidelines.md §9 (slide order, pillar icons, ≥ 18 pt body). Rules and feedback: README.md.
//
//   const { createDeck } = require('./c1_kit.cjs');
//   const K = createDeck({ lesson: 3, footerText: '…' });
//   K.recallStarter({ … }); K.titleSlide({ … }); …        // one recipe per slide, see README.md
//   K.write('L3_Audience.pptx');

const fs = require('fs');
const path = require('path');
const requireGlobal = (name) => {
  try { return require(name); } catch {
    const root = require('child_process').execSync('npm root -g').toString().trim();
    return require(path.join(root, name));
  }
};
const pptxgen = requireGlobal('pptxgenjs');

// ── Palette and type ────────────────────────────────────────────────────────
// Red on paper and redLt on ink both pass 4.5:1. Red is the only accent: kickers, numerals, the one
// thing to look at. Never use it for body text.
const P = {
  ink: '16161A', ink2: '26262C', paper: 'F4EFE6', paper2: 'E8E1D4', white: 'FFFFFF',
  red: 'C8321A', redLt: 'FF6A4D', grey: '5F5A52', greyLt: 'A8A296', rule: '16161A', ruleLt: '3A3A42',
};
// Google fonts, so the decks look the same after publish_to_drive.cjs converts them to Google Slides.
// Headlines are always bold (text() adds it); quotes are upright Lora (no italics for students, §9).
const HEAD = 'Barlow', BODY = 'Lato', QUOTE = 'Lora';
const { caseLabel, placeTitles, uniqueTitles } = require('../deck_rules.cjs');
const W = 13.333, M = 0.6, CW = W - 2 * M;
const ICON = {
  clarity: ['ClarityOfLearningIntentions', 'Clarity of learning intentions'], info: ['NewInformation', 'New information'],
  practice: ['DeliberatePractice', 'Deliberate practice'], recall: ['RecapAndRecall', 'Recap and recall'],
  feedback: ['Feedback', 'Feedback'],
};

// Character widths in thousandths of an em (ASCII 32–126), measured from Barlow Bold and Lora Regular
// (google/fonts). PowerPoint ignores "shrink text on overflow" until someone edits the text, so text
// with fit: 'shrink' is sized here instead, to the largest size whose wrapped lines fit the box.
const WIDTHS = { [HEAD]: [200,344,359,687,572,825,705,168,347,347,399,486,265,409,270,473,570,354,560,540,605,539,537,496,541,531,364,316,486,486,486,521,819,671,620,608,618,584,560,612,628,263,583,626,572,715,665,621,597,593,614,595,585,629,622,877,631,617,557,416,473,416,473,523,233,528,566,537,566,546,387,556,547,255,254,533,244,835,547,557,568,568,383,502,380,545,520,783,538,504,460,376,203,376,534],
  [QUOTE]: [263,266,346,830,529,870,695,208,305,305,520,530,253,489,246,690,621,364,537,557,542,545,578,461,562,578,250,263,530,530,530,474,796,626,622,699,745,622,548,761,780,335,373,683,578,918,762,794,606,796,628,567,640,752,653,995,649,634,610,359,690,359,823,729,252,516,582,532,598,542,338,553,599,281,261,537,272,894,607,585,597,576,433,463,387,597,505,801,530,528,511,334,231,334,530] };
function fitFont(str, face, w, h, max, min = 18) {
  const em = WIDTHS[face], room = w * 0.95;
  const width = (t, pt) => [...t].reduce((a, c) => a + (em[c.charCodeAt(0) - 32] ?? 600), 0) / 1000 * pt / 72;
  for (let pt = max; pt > min; pt -= 2) {
    let lines = 0;
    for (const para of String(str).split('\n')) {
      let line = '';
      lines++;
      for (const word of para.split(' ')) {
        if (width(word, pt) > room) { lines = Infinity; break; }
        if (line && width(line + ' ' + word, pt) > room) { lines++; line = word; } else line = line ? line + ' ' + word : word;
      }
    }
    if (lines * pt * 1.2 / 72 <= h) return pt;
  }
  return min;
}

// Pixel size of a PNG or JPEG, so imageSlot can fit an image without cropping it.
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  for (let i = 2; i + 9 < b.length;) {
    const marker = b[i + 1];
    if (marker >= 0xC0 && marker <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(marker)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

// template: true for the deck template only (it shows one ISYS example; a lesson needs 1–3 phrases, see ../isys.cjs).
function createDeck({ lesson, footerText, title = 'Component 1 lesson', author = 'Nicholas Houlton', template = false }) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = title; pres.author = author;
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  const issue = lesson ? `LESSON ${String(lesson).padStart(2, '0')}` : '';

  // Masters: a folio line across the top (like a magazine page) and a slide number at the bottom.
  const folio = (color, ruleColor) => ([
    { text: { text: caseLabel(footerText), options: { x: M, y: 0.12, w: 8, h: 0.28, fontFace: BODY, fontSize: 12, bold: true,
      color, margin: 0, valign: 'middle' } } },
    { text: { text: caseLabel(issue || ''), options: { x: W - M - 3, y: 0.12, w: 3, h: 0.28, fontFace: BODY, fontSize: 12, bold: true,
      color, margin: 0, align: 'right', valign: 'middle' } } },
    { line: { x: M, y: 0.44, w: CW, h: 0, line: { color: ruleColor, width: 2.5 } } },
  ]);
  const titlePh = (color) => ({ placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.62, w: 10.9, h: 1.0,
    fontFace: HEAD, fontSize: 44, bold: true, color, align: 'left', valign: 'middle', margin: 0 }, text: '' } });
  const num = (color) => ({ x: W - M - 0.8, y: 7.0, w: 0.8, h: 0.3, fontFace: BODY, fontSize: 12, bold: true, color, align: 'right' });
  pres.defineSlideMaster({ title: 'C1_PAPER', background: { color: P.paper },
    objects: [...folio(P.grey, P.rule), titlePh(P.ink)], slideNumber: num(P.grey) });
  pres.defineSlideMaster({ title: 'C1_INK', background: { color: P.ink },
    objects: [...folio(P.greyLt, P.paper), titlePh(P.paper)], slideNumber: num(P.greyLt) });
  // For slides whose headline is drawn by the recipe (key terms), so no empty "Click to add title" box shows.
  pres.defineSlideMaster({ title: 'C1_PAPER_PLAIN', background: { color: P.paper },
    objects: [...folio(P.grey, P.rule), titlePh(P.ink)], slideNumber: num(P.grey) });
  // For slides with a full-height picture down the left edge: the recipe draws the folio and headline beside it.
  pres.defineSlideMaster({ title: 'C1_PAPER_TALL', background: { color: P.paper }, objects: [titlePh(P.ink)], slideNumber: num(P.grey) });
  pres.defineSlideMaster({ title: 'C1_COVER', background: { color: P.ink }, objects: [titlePh(P.paper)] });
  // PLAIN, TALL and COVER slides draw their headline themselves: drawnTitle() puts it in the placeholder, where it is drawn.

  // ── Drawing parts ─────────────────────────────────────────────────────────
  let slideNo = 0;
  const sections = new Set(), imagesNeeded = [], clipsUnlinked = [], masterOf = new WeakMap(), titleAt = new Map();
  function newSlide(master, section, t) {
    if (!sections.has(section)) { pres.addSection({ title: section }); sections.add(section); }
    const s = pres.addSlide({ masterName: master, sectionTitle: section });
    masterOf.set(s, master);
    slideNo++;
    // Barlow is wider than Oswald was: a long title shrinks to fit its one-inch slot
    if (t) s.addText([{ text: t, options: { fontSize: fitFont(t, HEAD, 10.9, 1.0, 44) } }], { placeholder: 'title' });   // size on the run: pptxgenjs drops it on a placeholder
    return s;
  }
  // Slide 1 is the hidden teacher slide (ISYS phrases, filled in by write()), numbered 0 (see ../isys.cjs).
  // DECK_SHOW_HIDDEN=1 shows it, to render and check it.
  const teacherSlide = newSlide('C1_COVER', 'Teacher (hidden)');
  teacherSlide.hidden = !process.env.DECK_SHOW_HIDDEN;
  const text = (s, t, o) => {
    o = { ...o };
    delete o.italic;   // no italics for students (§9)
    if (o.fontFace === HEAD && o.bold === undefined) o.bold = true;
    if (Array.isArray(t)) t = t.map((r) => ({ ...r, options: { ...(r.options || {}), italic: false } }));
    if (o.fit === 'shrink' && typeof t === 'string' && WIDTHS[o.fontFace]) o = { ...o, fontSize: fitFont(t, o.fontFace, o.w, o.h, o.fontSize) };
    return s.addText(t, { isTextBox: true, margin: 0, fontFace: BODY, color: P.ink, valign: 'top', ...o });
  };
  // A slide that draws its own headline (cover, key term, tall annotate, teacher slide): the headline goes in the
  // title placeholder, moved to where it is drawn (Rule 3: screen readers and the Slides outline list slides by title).
  // runs: [{ text, options }]; rect: { x, y, w, h }. Call it first on the slide, so the title is read first.
  function drawnTitle(s, runs, rect, o = {}) {
    s.addText(runs.map((r, i) => ({ text: r.text, options: { breakLine: i < runs.length - 1, ...r.options } })),
      { placeholder: 'title', valign: 'top', ...o });
    titleAt.set(pres.slides.indexOf(s) + 1, rect);
  }
  const box = (s, o) => s.addShape(pres.shapes.RECTANGLE, { x: o.x, y: o.y, w: o.w, h: o.h, fill: { color: o.fill },
    line: o.line ? { color: o.line, width: o.lw || 1.5, dashType: o.dash } : { type: 'none' }, objectName: o.objectName });
  const rule = (s, x, y, w, color = P.rule, weight = 2.5, more) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: weight }, ...more });
  // Click-to-reveal: shapes given at(on, n) fade in on the nth click, so a dense slide builds up one
  // point at a time. write() turns the names into PowerPoint animations (see addReveals).
  // Every recipe that uses it takes reveal: false to show everything at once.
  const at = (on, step) => (on ? { objectName: `reveal-${step}` } : {});
  // Labels are sentence case at 16pt (Rule 2: capitals take away the word shapes readers rely on).
  const kicker = (s, t, o) => text(s, caseLabel(t), { fontSize: 16, bold: true, color: P.red, h: 0.32, ...o });
  // Square-cornered label, e.g. the source-lesson tag on a recall question.
  function tag(s, t, o) {
    const w = o.w || Math.max(1.2, 0.35 + t.length * 0.12);
    box(s, { x: o.x, y: o.y, w, h: 0.36, fill: o.fill || P.ink });
    text(s, caseLabel(t), { x: o.x, y: o.y, w, h: 0.36, fontSize: 16, bold: true, color: o.color || P.paper,
      align: 'center', valign: 'middle' });
    return w;
  }
  function timer(s, mins, dark = false) {
    tag(s, `Timer  ${mins} min`, { x: 9.85, y: 0.82, w: 1.75, fill: P.red, color: P.white });
  }
  function addIcon(s, kind) {
    const [file, alt] = ICON[kind];
    s.addImage({ path: path.join(__dirname, 'icons', file + '.png'), x: 12.0, y: 0.68, w: 0.75, h: 0.75, altText: alt });
  }
  // An image the teacher supplies. With img, the picture fills the frame (cropped to fit) when its
  // shape is close to the frame's; a very different shape (a portrait poster in a wide frame) is
  // fitted whole and centred instead, so a poster never loses its title (on dark slides, on black;
  // on paper, with no box, so there are no empty bars beside it). Without img, a
  // labelled placeholder is drawn and the image is listed when the deck is written.
  // Returns where the picture was drawn, so annotate can put its marks on the picture itself.
  function imageSlot(s, o) {
    const slot = { x: o.x, y: o.y, w: o.w, h: o.h };
    if (o.img && fs.existsSync(o.img)) {
      const px = imageSize(o.img), ratio = px ? px.w / px.h : o.w / o.h;
      if (Math.abs(Math.log(ratio / (o.w / o.h))) < 0.15) {
        s.addImage({ path: o.img, x: o.x, y: o.y, w: o.w, h: o.h, sizing: { type: 'cover', w: o.w, h: o.h }, altText: o.label, hyperlink: o.link, ...o.more });
        return slot;
      }
      if (o.dark) box(s, { x: o.x, y: o.y, w: o.w, h: o.h, fill: '000000' });
      const w = Math.min(o.w, o.h * ratio), h = w / ratio, pic = { x: o.x + (o.w - w) / 2, y: o.y + (o.h - h) / 2, w, h };
      s.addImage({ path: o.img, ...pic, altText: o.label, hyperlink: o.link, ...o.more });
      return pic;
    }
    imagesNeeded.push(`slide ${slideNo}: ${o.label}`);
    box(s, { x: o.x, y: o.y, w: o.w, h: o.h, fill: o.dark ? P.ink2 : P.paper2, line: o.dark ? P.ruleLt : P.greyLt, dash: 'dash', lw: 1.25, ...o.more });
    text(s, [{ text: 'Image\n', options: { fontSize: 16, bold: true, color: o.dark ? P.redLt : P.ink } },
      { text: o.label, options: { fontSize: 16, color: o.dark ? P.greyLt : P.grey } }],
    { x: o.x + 0.2, y: o.y, w: o.w - 0.4, h: o.h, align: 'center', valign: 'middle' });
    return slot;
  }
  const notes = (s, n) => n && s.addNotes(n);
  const note = (s, t, dark) => text(s, t, { x: M, y: 7.0, w: 9, h: 0.3, fontSize: 12, bold: true,
    color: dark ? P.redLt : P.red, valign: 'middle' });

  // ── Recipes ───────────────────────────────────────────────────────────────
  // Recap & Recall: up to 4 questions in a 2 × 2 grid. Each has a source tag ("Last lesson") and,
  // where possible, choices or an example so it isn't bare recall (README rule). Since 2026-11-17: four questions from
  // four different earlier lessons, four options each, none giving its answer away (Y10/CLAUDE.md).
  // Options never break inside themselves ("white / space"): no-break spaces within each one, and a '?' only
  // when the last option doesn't already end with one.
  const optionLine = (opts) => { const t = opts.map((o) => o.replace(/ /g, ' ')).join('  ·  '); return /\?$/.test(t) ? t : t + '?'; };
  function recallGrid(s, qs, dark, showAnswers) {
    const cw = (CW - 0.5) / 2, ch = 2.35;
    qs.forEach((q, i) => {
      const x = M + (i % 2) * (cw + 0.5), y = 1.95 + Math.floor(i / 2) * (ch + 0.25);
      rule(s, x, y, cw, dark ? P.paper : P.rule, 2);
      text(s, String(i + 1), { x, y: y + 0.12, w: 0.6, h: 0.8, fontFace: HEAD, fontSize: 48, color: dark ? P.redLt : P.red });
      tag(s, q.tag, { x: x + 0.7, y: y + 0.22, fill: dark ? P.paper : P.ink, color: dark ? P.ink : P.paper });
      text(s, q.q, { x: x + 0.7, y: y + 0.66, w: cw - 0.7, h: 0.95, fontSize: 20, color: dark ? P.paper : P.ink });
      if (q.options && !showAnswers) text(s, optionLine(q.options), { x: x + 0.7, y: y + 1.68, w: cw - 0.7, h: 0.62, fontSize: 18,
        bold: true, color: dark ? P.greyLt : P.red });
      if (showAnswers) text(s, [{ text: 'Answer  ', options: { fontSize: 16, bold: true, color: P.greyLt } },
        { text: q.a, options: { fontSize: 20, color: P.redLt } }],
      { x: x + 0.7, y: y + 1.68, w: cw - 0.7, h: 0.62, bold: true });
    });
  }
  function recallStarter({ questions, mins = 4, notes: n }) {
    const s = newSlide('C1_PAPER', 'Recap & Recall', 'Recap & Recall');
    kicker(s, 'Answer in your book — no notes', { x: M, y: 1.5, w: 8 });
    recallGrid(s, questions, false, false); timer(s, mins); addIcon(s, 'recall'); notes(s, n);
    return s;
  }
  function recallAnswers({ questions, notes: n }) {
    const s = newSlide('C1_INK', 'Recap & Recall', 'Answers');
    kicker(s, 'Tick or fix in a different colour', { x: M, y: 1.5, w: 8, color: P.redLt });
    recallGrid(s, questions, true, true); addIcon(s, 'recall'); notes(s, n);
    return s;
  }
  // Cover: the lesson as a magazine cover. Masthead, issue line, cover line, cover image, a puff.
  function titleSlide({ masthead = 'EXPLORING MEDIA', issueLine, coverLine, standfirst, puff, img, imgLabel = 'Cover image: a real media product from this lesson', notes: n }) {
    const s = newSlide('C1_COVER', 'Title');
    drawnTitle(s, [{ text: masthead, options: { fontFace: HEAD, bold: true, fontSize: fitFont(masthead, HEAD, 7.4, 1.6, 96), color: P.paper } }],
      { x: M, y: 0.35, w: 7.4, h: 1.6 }, { valign: 'middle' });
    imageSlot(s, { x: 7.75, y: 0, w: W - 7.75, h: 7.5, img, label: imgLabel, dark: true });
    rule(s, M, 2.05, 6.9, P.paper, 3);
    text(s, caseLabel(issueLine || [issue, 'Y10 BTEC Creative Media Production'].filter(Boolean).join('  ·  ')),
      { x: M, y: 2.15, w: 6.9, h: 0.38, fontSize: 16, bold: true, color: P.greyLt });
    box(s, { x: M, y: 3.0, w: 6.9, h: 2.25, fill: P.red });
    // With a puff, the cover line stops short of it so the circle never covers a word.
    text(s, coverLine, { x: M + 0.3, y: 3.1, w: puff ? 5.2 : 6.3, h: 2.05, fontFace: HEAD, fontSize: 54, color: P.white, valign: 'middle', fit: 'shrink' });
    if (standfirst) text(s, standfirst, { x: M, y: 5.5, w: 6.9, h: 1.2, fontFace: QUOTE, fontSize: 22, color: P.paper });
    if (puff) {
      s.addShape(pres.shapes.OVAL, { x: 6.2, y: 2.4, w: 1.5, h: 1.5, fill: { color: P.paper }, line: { color: P.ink, width: 3 } });
      text(s, puff, { x: 6.28, y: 2.4, w: 1.34, h: 1.5, fontFace: HEAD, fontSize: 18, align: 'center', valign: 'middle', color: P.ink });
    }
    notes(s, n);
    return s;
  }
  function questions({ topic, lesson: lq, notes: n }) {
    const s = newSlide('C1_PAPER', 'Learning intentions', 'The big questions');
    kicker(s, 'Topic question — the whole of Component 1', { x: M, y: 1.95, w: 10, color: P.grey });
    text(s, topic, { x: M, y: 2.35, w: 10.8, h: 1.0, fontFace: QUOTE, fontSize: 24, color: P.grey });
    box(s, { x: M, y: 3.65, w: CW, h: 2.9, fill: P.ink });
    box(s, { x: M, y: 3.65, w: 0.18, h: 2.9, fill: P.red });
    kicker(s, "Today's question", { x: M + 0.55, y: 3.95, w: 8, color: P.redLt });
    text(s, lq, { x: M + 0.55, y: 4.35, w: CW - 1.1, h: 2.0, fontFace: HEAD, fontSize: 44, color: P.paper, valign: 'middle', fit: 'shrink' });
    addIcon(s, 'clarity'); notes(s, n);
    return s;
  }
  // New Information: a standfirst (the one-sentence idea) and up to 4 numbered points, magazine-column style.
  function info({ title: t, standfirst, points, img, imgLabel, reveal = true, notes: n }) {
    const s = newSlide('C1_PAPER', 'Content', t);
    const textW = img || imgLabel ? 6.9 : CW;
    if (standfirst) text(s, standfirst, { x: M, y: 1.8, w: textW, h: 1.0, fontFace: QUOTE, fontSize: 24 });
    const y0 = standfirst ? 3.0 : 1.95, ph = (6.75 - y0) / points.length;
    points.forEach(([lead, body], i) => {
      const y = y0 + i * ph;
      const r = at(reveal, i + 1);
      rule(s, M, y, textW, P.rule, 1.25, r);
      text(s, String(i + 1), { x: M, y: y + 0.08, w: 0.5, h: 0.6, fontFace: HEAD, fontSize: 36, color: P.red, ...r });
      text(s, [{ text: lead + '  ', options: { bold: true } }, { text: body }],
        { x: M + 0.6, y: y + 0.12, w: textW - 0.6, h: ph - 0.2, fontSize: 19, ...r });
    });
    if (img || imgLabel) imageSlot(s, { x: 7.95, y: 1.8, w: W - 7.95 - M, h: 4.95, img, label: imgLabel });
    addIcon(s, 'info'); notes(s, n);
    return s;
  }
  // Dual coding: 2–4 points, each with its own picture (an example, a diagram, the same words in two typefaces), so the
  // point is shown as well as said (Nick, 2026-12-11). points: [[lead, body, img, imgLabel], …]. Each card (picture,
  // number, lead and body) fades in on its own click; takeaway is a last line ("So…") on the click after.
  // Pictures sit above their text; side: true puts a tall picture (a cover, a portrait photo) beside it instead.
  function visualPoints({ title: t, standfirst, points, takeaway, side = false, reveal = true, notes: n }) {
    const s = newSlide('C1_PAPER', 'Content', t);
    if (standfirst) text(s, standfirst, { x: M, y: 1.8, w: CW - 1.0, h: 0.85, fontFace: QUOTE, fontSize: 24 });
    const k = points.length, gap = 0.35, cw = (CW - gap * (k - 1)) / k;
    const y0 = standfirst ? 2.8 : 1.85, yEnd = takeaway ? 6.15 : 6.85;
    points.forEach(([lead, body, img, label], i) => {
      const x = M + i * (cw + gap), r = at(reveal, i + 1);
      const runs = [{ text: String(i + 1) + '  ', options: { fontFace: HEAD, bold: true, fontSize: 24, color: P.red } },
        { text: lead, options: { bold: true, fontSize: 20, breakLine: true } }, { text: body, options: { fontSize: 18 } }];
      if (side) {
        const iw = Math.min(cw * 0.5, (yEnd - y0) * 0.75);
        imageSlot(s, { x, y: y0, w: iw, h: yEnd - y0, img, label: label || lead, more: r });
        rule(s, x + iw + 0.2, y0, cw - iw - 0.2, P.rule, 1.25, r);
        text(s, runs, { x: x + iw + 0.2, y: y0 + 0.12, w: cw - iw - 0.2, h: yEnd - y0 - 0.12, ...r });
      } else {
        // as tall as the widest picture allows, so there is no gap between a picture and its words
        const th = 1.45, ratios = points.map((pt) => (pt[2] && fs.existsSync(pt[2]) ? imageSize(pt[2]) : null)).filter(Boolean).map((px) => px.w / px.h);
        const ih = Math.min(yEnd - y0 - th, ratios.length ? cw / Math.max(...ratios) : Infinity);
        imageSlot(s, { x, y: y0, w: cw, h: ih, img, label: label || lead, more: r });
        rule(s, x, y0 + ih + 0.12, cw, P.rule, 1.25, r);
        text(s, runs, { x, y: y0 + ih + 0.22, w: cw, h: th - 0.25, ...r });
      }
    });
    if (takeaway) {
      const r = at(reveal, k + 1);
      rule(s, M, 6.32, CW, P.red, 2.5, r);
      text(s, takeaway, { x: M, y: 6.42, w: CW, h: 0.45, fontSize: 20, bold: true, color: P.red, valign: 'middle', ...r });
    }
    addIcon(s, 'info'); notes(s, n);
    return s;
  }
  // Key term or theory card: the word huge, a plain definition, and a real example with its image.
  function keyTerm({ term, say, definition, example, img, imgLabel, reveal = true, notes: n }) {
    const s = newSlide('C1_PAPER_PLAIN', 'Content');
    drawnTitle(s, [{ text: 'Key term', options: { fontFace: BODY, fontSize: 16, bold: true, color: P.red } },
      { text: term, options: { fontFace: HEAD, bold: true, fontSize: fitFont(term, HEAD, 7.4, 1.5, 80), color: P.ink } }],
    { x: M, y: 0.7, w: 7.4, h: 1.8 });
    if (say) text(s, say, { x: M, y: 2.5, w: 7.4, h: 0.4, fontSize: 16, color: P.grey });
    rule(s, M, 3.05, 7.2, P.rule, 3);
    text(s, definition, { x: M, y: 3.25, w: 7.2, h: 1.6, fontSize: 24 });
    box(s, { x: M, y: 5.0, w: 7.2, h: 1.75, fill: P.ink, ...at(reveal, 1) });
    text(s, [{ text: 'In the real world\n', options: { fontSize: 16, bold: true, color: P.redLt } },
      { text: example, options: { fontSize: 19, color: P.paper } }], { x: M + 0.3, y: 5.15, w: 6.6, h: 1.5, ...at(reveal, 1) });
    imageSlot(s, { x: 8.15, y: 1.75, w: W - 8.15 - M, h: 5.0, img, label: imgLabel || 'Real example of this term' });
    addIcon(s, 'info'); notes(s, n);
    return s;
  }
  // Annotated product: numbered markers on the image (x, y as 0–1 across/down it), matching notes beside it.
  // A portrait image (a poster, a magazine cover) gets the tall layout: the picture runs the full height of the
  // slide down the left edge so the details being marked are big enough to see, with the title and notes beside it.
  // Pass tall: true / false to choose the layout yourself.
  function annotate({ title: t, img, imgLabel, marks, pillar = 'practice', prompt, reveal = true, tall, notes: n }) {
    const px = img && fs.existsSync(img) ? imageSize(img) : null;
    if (tall ?? (px ? px.w / px.h < 0.9 : false)) return annotateTall({ title: t, img, imgLabel, marks, pillar, prompt, reveal, ratio: px ? px.w / px.h : 0.67, notes: n });
    const s = newSlide('C1_PAPER', 'Content', t);
    const ix = M, iy = 1.8, iw = 7.0, ih = prompt ? 4.45 : 4.95;
    const pic = imageSlot(s, { x: ix, y: iy, w: iw, h: ih, img, label: imgLabel || 'Media product to annotate' });
    markers(s, pic, marks, reveal);
    const lx = 8.0, lw = W - lx - M, lh = Math.min(1.25, 4.95 / marks.length);
    markNotes(s, marks, lx, iy, lw, lh, reveal);
    if (prompt) text(s, prompt, { x: ix, y: iy + ih + 0.12, w: iw, h: 0.4, fontSize: 18, bold: true, color: P.red });
    addIcon(s, pillar); notes(s, n);
    return s;
  }
  function annotateTall({ title: t, img, imgLabel, marks, pillar, prompt, reveal, ratio, notes: n }) {
    const s = newSlide('C1_PAPER_TALL', 'Content');
    const H = 7.5, pw = Math.min(H * ratio, 6.4);
    const x0 = pw + 0.5, cw = W - M - x0;
    // the title first, so a screen reader reads it before the picture's numbered markers
    drawnTitle(s, [{ text: t, options: { fontFace: HEAD, bold: true, fontSize: fitFont(t, HEAD, 12.0 - x0 - 0.2, 1.0, 40), color: P.ink } }],
      { x: x0, y: 0.62, w: 12.0 - x0 - 0.2, h: 1.0 }, { valign: 'middle' });
    const pic = imageSlot(s, { x: 0, y: 0, w: pw, h: H, img, label: imgLabel || 'Media product to annotate', dark: true });
    markers(s, pic, marks, reveal);
    text(s, caseLabel(issue || footerText), { x: x0, y: 0.12, w: cw, h: 0.28, fontSize: 12, bold: true, color: P.grey, valign: 'middle' });
    rule(s, x0, 0.44, cw, P.rule, 2.5);
    const y0 = 1.85, yEnd = prompt ? 6.05 : 6.75, lh = Math.min(1.25, (yEnd - y0) / marks.length);
    markNotes(s, marks, x0, y0, cw, lh, reveal);
    if (prompt) {
      rule(s, x0, 6.15, cw, P.red, 2.5);
      text(s, prompt, { x: x0, y: 6.25, w: cw, h: 0.6, fontSize: 18, bold: true, color: P.red, valign: 'middle' });
    }
    addIcon(s, pillar); notes(s, n);
    return s;
  }
  function markers(s, pic, marks, reveal) {
    marks.forEach((m, i) => {
      const d = 0.5, cx = pic.x + m.at[0] * pic.w - d / 2, cy = pic.y + m.at[1] * pic.h - d / 2;
      s.addShape(pres.shapes.OVAL, { x: cx, y: cy, w: d, h: d, fill: { color: P.red }, line: { color: P.white, width: 2 }, ...at(reveal, i + 1) });
      text(s, String(i + 1), { x: cx, y: cy, w: d, h: d, fontFace: HEAD, fontSize: 20, color: P.white, align: 'center', valign: 'middle', ...at(reveal, i + 1) });
    });
  }
  function markNotes(s, marks, lx, y0, lw, lh, reveal) {
    marks.forEach((m, i) => {
      const y = y0 + i * lh;
      const r = at(reveal, i + 1);
      rule(s, lx, y, lw, P.rule, 1.25, r);
      text(s, String(i + 1), { x: lx, y: y + 0.08, w: 0.45, h: 0.5, fontFace: HEAD, fontSize: 28, color: P.red, ...r });
      text(s, [{ text: m.label + '\n', options: { bold: true, fontSize: 19 } }, { text: m.note || '', options: { fontSize: 18, color: P.ink } }],
        { x: lx + 0.5, y: y + 0.1, w: lw - 0.5, h: lh - 0.15, ...r });
    });
  }
  // Two products side by side, then the same criteria for each. Blank cells = students fill them in.
  function compare({ title: t, a, b, rows, reveal = true, notes: n }) {
    const s = newSlide('C1_PAPER', 'Content', t);
    const lab = 2.6, cw = (CW - lab) / 2, ih = 2.05;
    [a, b].forEach((p, i) => {
      const x = M + lab + i * cw;
      imageSlot(s, { x: x + 0.1, y: 1.75, w: cw - 0.2, h: ih, img: p.img, label: p.imgLabel || p.name });
      text(s, p.name, { x: x + 0.1, y: 1.75 + ih + 0.05, w: cw - 0.2, h: 0.45, fontFace: HEAD, fontSize: 24, align: 'center', fit: 'shrink' });
    });
    const rh = Math.min(0.62, (6.85 - 4.35) / rows.length);
    rows.forEach(([label, va, vb], i) => {
      const y = 4.35 + i * rh;
      const r = at(reveal, i + 1);
      rule(s, M, y, CW, P.rule, i ? 1 : 2.5, r);
      text(s, label, { x: M, y, w: lab - 0.1, h: rh, fontSize: 16, bold: true, color: P.red, valign: 'middle', ...r });
      [va, vb].forEach((v, j) => text(s, v || '', { x: M + lab + j * cw + 0.15, y, w: cw - 0.3, h: rh, fontSize: 18, valign: 'middle', ...r }));
    });
    addIcon(s, 'practice'); notes(s, n);
    return s;
  }
  // A Drive clip: a film frame with the watch window, then the questions to answer after watching.
  // The page can't stop the clip, so the window is always written on the slide. video (the Drive file ID
  // from Y10/media.md) links the picture and a play button to the clip, opened at `from`, so a click in
  // the slideshow plays it (Drive's player, in a new tab; school accounts only, like the hub pages). In the published
  // Google Slides copy, drive_publish.cjs swaps the picture and button for the Drive video itself (embedClips), so it
  // plays on the slide beside the questions (Nick, 2026-12-01).
  function clip({ title: t, from, to, where, video, img, imgLabel, questions: qs, reveal = true, notes: n }) {
    const s = newSlide('C1_INK', 'Content', t);
    const fx = M, fy = 1.8, fw = 7.2, fh = 4.5;
    const secs = from.split(':').reduce((a, v) => a * 60 + Number(v), 0);
    if (!video) clipsUnlinked.push(`slide ${slideNo}: ${t}`);
    const link = video && { url: `https://drive.google.com/file/d/${video}/view?t=${secs}`, tooltip: `Play: ${t}` };
    box(s, { x: fx, y: fy, w: fw, h: fh, fill: '000000' });
    for (let i = 0; i < 16; i++) [fy + 0.1, fy + fh - 0.3].forEach((y) =>
      box(s, { x: fx + 0.2 + i * 0.43, y, w: 0.24, h: 0.2, fill: P.ink2 }));
    const pic = imageSlot(s, { x: fx + 0.2, y: fy + 0.45, w: fw - 0.4, h: fh - 0.9, img, label: imgLabel || 'Still from the clip', dark: true, link });
    if (link) {
      const d = 1.1, cx = pic.x + pic.w / 2, cy = pic.y + pic.h / 2;
      s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color: P.red, transparency: 10 },
        line: { color: P.white, width: 2.5 }, hyperlink: link });
      s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: cx - 0.2, y: cy - 0.24, w: 0.48, h: 0.48, rotate: 90,
        fill: { color: P.white }, line: { type: 'none' }, hyperlink: link });
    }
    tag(s, `WATCH  ${from} – ${to}`, { x: fx, y: fy + fh + 0.2, w: 2.9, fill: P.red, color: P.white });
    if (where) text(s, where, { x: fx + 3.1, y: fy + fh + 0.2, w: fw - 3.1, h: 0.32, fontSize: 14, color: P.greyLt, valign: 'middle' });
    const qx = 8.25, qw = W - qx - M;
    kicker(s, 'Then answer', { x: qx, y: 1.8, w: qw, color: P.redLt, ...at(reveal, 1) });
    qs.forEach((q, i) => {
      const y = 2.25 + i * 1.3, r = at(reveal, i + 1);
      rule(s, qx, y, qw, P.paper, 1.25, r);
      text(s, String(i + 1), { x: qx, y: y + 0.08, w: 0.45, h: 0.5, fontFace: HEAD, fontSize: 28, color: P.redLt, ...r });
      text(s, q, { x: qx + 0.5, y: y + 0.12, w: qw - 0.5, h: 1.1, fontSize: 19, color: P.paper, ...r });
    });
    addIcon(s, 'practice'); notes(s, n);
    return s;
  }
  // Hinge question: 2–4 lettered options. Students show A/B/C on fingers or whiteboards.
  // `answer` is the right letter. Students noticed the answer was nearly always A (2026-11-19), so vary where the
  // right option sits: hinge-answers.test.js checks the spread across the course. The notes' "Answer X" must match.
  // title: what this hinge is about, in a few words ("Stereotype or not?"), so two hinges in a deck don't share a title.
  function choice({ title: t = 'Which one?', question, options, answer, pillar = 'feedback', notes: n }) {
    const letters = 'ABCD'.slice(0, options.length);
    if (!answer || !letters.includes(answer)) throw new Error(`choice "${question}": answer must be one of ${letters.split('').join('/')}`);
    const said = /\bAnswer ([A-D])\b/.exec(n || '');
    if (said && said[1] !== answer) throw new Error(`choice "${question}": answer is ${answer} but the notes say Answer ${said[1]}`);
    const s = newSlide('C1_PAPER', 'Content', t);
    text(s, question, { x: M, y: 1.8, w: CW, h: 1.3, fontFace: HEAD, fontSize: 32, valign: 'middle', fit: 'shrink' });
    const gap = 0.3, ow = (CW - gap * (options.length - 1)) / options.length;
    options.forEach((o, i) => {
      const x = M + i * (ow + gap);
      box(s, { x, y: 3.35, w: ow, h: 3.3, fill: P.ink });
      text(s, 'ABCD'[i], { x: x + 0.3, y: 3.5, w: 1, h: 1.1, fontFace: HEAD, fontSize: 64, color: P.redLt });
      text(s, o, { x: x + 0.3, y: 4.65, w: ow - 0.6, h: 1.85, fontSize: 21, color: P.paper });
    });
    addIcon(s, pillar); notes(s, n);
    return s;
  }
  // Staged reading scaffold for dense text (briefs, theory): read a chunk → silent jot → Turn & Talk → share.
  // step = which stage is live (0–3); the others are greyed out.
  function readingScaffold({ title: t, chunk, source, jot, talk, step = 0, notes: n }) {
    const s = newSlide('C1_PAPER', 'Content', t);
    box(s, { x: M, y: 1.8, w: 7.3, h: 4.95, fill: P.white, line: P.rule, lw: 1.5 });
    text(s, chunk, { x: M + 0.35, y: 2.05, w: 6.6, h: 4.0, fontFace: QUOTE, fontSize: 22 });
    if (source) text(s, source, { x: M + 0.35, y: 6.2, w: 6.6, h: 0.35, fontSize: 13, color: P.grey });
    const stages = [['Read', 'This chunk only'], ['Jot', jot || 'Silent, 1 minute'], ['Turn & Talk', talk || 'Compare with your partner'], ['Share', 'Open Q&A']];
    const sx = 8.3, sw = W - sx - M;
    stages.forEach(([h, d], i) => {
      const y = 1.8 + i * 1.25, live = i === step;
      box(s, { x: sx, y, w: sw, h: 1.1, fill: live ? P.red : P.paper2 });
      text(s, String(i + 1), { x: sx + 0.2, y, w: 0.5, h: 1.1, fontFace: HEAD, fontSize: 36, valign: 'middle', color: live ? P.white : P.greyLt });
      text(s, [{ text: h + '\n', options: { fontSize: 16, bold: true } }, { text: d, options: { fontSize: 18 } }],
        { x: sx + 0.8, y: y + 0.1, w: sw - 1.0, h: 0.9, valign: 'middle', color: live ? P.white : P.grey });
    });
    addIcon(s, 'practice'); notes(s, n);
    return s;
  }
  // Turn & Talk: one question in big type, then think → partner A → partner B. Optional image.
  // The question is the thing to look at, so it is a headline, not a standfirst. Context the students
  // need first ("The Jaws poster is print…") goes in lead, in upright Lora above it, in ink: students must read it
  // (it was grey, and read as a side note: Nick, 2026-12-01).
  function turnTalk({ title: t = 'Turn & Talk', lead, prompt, steps = ['Think on your own: 30 seconds', 'Partner A answers. B listens.', 'B adds one thing or disagrees, with a reason.'],
    img, imgLabel, mins = 3, reveal = true, notes: n }) {
    const s = newSlide('C1_PAPER', 'Content', t);
    const tw = img || imgLabel ? 7.0 : CW;
    if (lead) text(s, lead, { x: M, y: 1.7, w: tw, h: 0.75, fontFace: QUOTE, fontSize: 20, color: P.ink, valign: 'top' });
    const py = lead ? 2.6 : 1.75, ph = 3.75 - py;
    text(s, prompt, { x: M, y: py, w: tw, h: ph, fontFace: HEAD, fontSize: 40, valign: 'middle', fit: 'shrink' });
    steps.forEach((st, i) => {
      const y = 3.95 + i * 0.95;
      const r = at(reveal, i + 1);
      rule(s, M, y, tw, P.rule, 1.25, r);
      text(s, String(i + 1), { x: M, y: y + 0.08, w: 0.5, h: 0.7, fontFace: HEAD, fontSize: 32, color: P.red, ...r });
      text(s, st, { x: M + 0.6, y: y + 0.16, w: tw - 0.6, h: 0.7, fontSize: 20, ...r });
    });
    if (img || imgLabel) imageSlot(s, { x: 7.95, y: 1.75, w: W - 7.95 - M, h: 5.0, img, label: imgLabel || 'Real product to talk about' });
    timer(s, mins); addIcon(s, 'practice'); notes(s, n);
    return s;
  }
  // Deliberate Practice task: steps, where to find it, success criteria.
  // unlock: the word that opens this part's tabs on the hub page (lesson parts, Nick 2026-11-06).
  function task({ title: t, steps, where, criteria, mins, unlock, notes: n }) {
    const s = newSlide('C1_PAPER', 'Practice', t);
    const lw = 7.3;
    steps.forEach((st, i) => {
      const y = 1.85 + i * (4.3 / steps.length);
      rule(s, M, y, lw, P.rule, 1.25);
      text(s, String(i + 1), { x: M, y: y + 0.08, w: 0.5, h: 0.6, fontFace: HEAD, fontSize: 36, color: P.red });
      text(s, st, { x: M + 0.6, y: y + 0.14, w: lw - 0.6, h: 4.3 / steps.length - 0.2, fontSize: 20 });
    });
    if (where) text(s, [{ text: 'Find it  ', options: { bold: true, color: P.red, fontSize: 16 } }, { text: where, options: { fontSize: 18 } }],
      { x: M, y: 6.3, w: lw, h: 0.45, valign: 'middle' });
    const cx = 8.3, cw = W - cx - M;
    box(s, { x: cx, y: 1.85, w: cw, h: 4.9, fill: P.ink });
    kicker(s, 'Success looks like', { x: cx + 0.3, y: 2.05, w: cw - 0.6, color: P.redLt });
    text(s, criteria.map((c) => ({ text: c, options: { bullet: { code: '25A0' }, paraSpaceAfter: 10 } })),
      { x: cx + 0.3, y: 2.5, w: cw - 0.6, h: unlock ? 2.6 : 4.1, fontSize: 19, color: P.paper });
    if (unlock) {
      box(s, { x: cx + 0.3, y: 5.2, w: cw - 0.6, h: 1.3, fill: P.red });
      text(s, 'Unlock word', { x: cx + 0.5, y: 5.28, w: cw - 1, h: 0.35, fontSize: 16, bold: true, color: P.white });
      text(s, unlock.toUpperCase(), { x: cx + 0.5, y: 5.6, w: cw - 1, h: 0.8, fontFace: HEAD, fontSize: 40, color: P.white, valign: 'middle' });
    }
    if (mins) timer(s, mins);
    addIcon(s, 'practice'); notes(s, n);
    return s;
  }
  // Model analytical writing, colour-coded by job. parts: [[role, text], …]; roles are named in key.
  function modelAnswer({ title: t, question, parts, key, notes: n }) {
    const s = newSlide('C1_PAPER', 'Feedback', t);
    const colors = [P.red, '1F5FAD', '276B43'];   // each reaches 4.5:1 on paper
    text(s, question, { x: M, y: 1.75, w: CW, h: 0.8, fontSize: 19, bold: true, color: P.ink });
    box(s, { x: M, y: 2.6, w: 8.6, h: 4.15, fill: P.white, line: P.rule, lw: 1.5 });
    text(s, parts.map(([r, t2]) => ({ text: t2 + ' ', options: { color: colors[key.indexOf(r)], bold: r === key[0] } })),
      { x: M + 0.35, y: 2.85, w: 7.9, h: 3.7, fontFace: QUOTE, fontSize: 21, lineSpacingMultiple: 1.15 });
    key.forEach((r, i) => {
      const y = 2.6 + i * 1.0;
      box(s, { x: 9.55, y, w: 0.3, h: 0.75, fill: colors[i] });
      text(s, r, { x: 10.0, y, w: W - 10.0 - M, h: 0.75, fontSize: 20, bold: true, valign: 'middle', color: colors[i] });
    });
    addIcon(s, 'feedback'); notes(s, n);
    return s;
  }
  function plenary({ lesson: lq, task: tk, starter, notes: n }) {
    const s = newSlide('C1_INK', 'Plenary', 'Exit ticket');
    kicker(s, "Back to today's question", { x: M, y: 1.85, w: 8, color: P.redLt });
    text(s, lq, { x: M, y: 2.25, w: CW - 1, h: 1.5, fontFace: HEAD, fontSize: 44, color: P.paper, valign: 'middle', fit: 'shrink' });
    rule(s, M, 4.0, CW, P.paper, 2);
    text(s, tk, { x: M, y: 4.2, w: CW, h: 1.0, fontSize: 22, color: P.paper });
    if (starter) {
      box(s, { x: M, y: 5.35, w: CW, h: 1.2, fill: P.red });
      text(s, [{ text: 'Start with  ', options: { fontSize: 16, bold: true } }, { text: starter, options: { fontFace: QUOTE, fontSize: 24 } }],
        { x: M + 0.35, y: 5.35, w: CW - 0.7, h: 1.2, valign: 'middle', color: P.white });
    }
    addIcon(s, 'recall'); notes(s, n);
    return s;
  }

  // ISYS (I Say, You Say): ppt-guidelines.md §10. isys(s, { term, fact, say }) on each slide where the moment
  // happens. The dot sits just left of the slide number, in its colour: a teacher looks for it, students don't.
  // The phrase sits in the bottom-right corner, ending just before the dot, both in the slide number's colour.
  const isysLib = require('../isys.cjs');
  const ISYS = isysLib(pres, {
    teacherSlide,
    mark(s, label, when) {
      if (when) throw new Error(`ISYS click: is not supported in the Y10 kit (it has no click animations): "${label}"`);
      const color = masterOf.get(s) === 'C1_INK' ? P.greyLt : P.grey;
      text(s, label, { x: 2.6, y: 7.0, w: 9.6, h: 0.3, fontSize: label.length > 70 ? 11 : 12, color, align: 'right',
        valign: 'middle', objectName: 'isys phrase' });
      s.addShape(pres.shapes.OVAL, { x: 12.3, y: 7.11, w: 0.08, h: 0.08, fill: { color }, line: { type: 'none' }, objectName: 'isys' });
    },
    teacher(s, phrases) {
      drawnTitle(s, [{ text: 'Teacher only  ·  hidden slide: it does not show in the slideshow', options: { fontFace: BODY, fontSize: 16, bold: true, color: P.redLt } },
        { text: 'ISYS: I say, you say', options: { fontFace: HEAD, bold: true, fontSize: 44, color: P.paper } }], { x: M, y: 0.45, w: 12, h: 1.25 });
      text(s, 'On each ISYS slide: the phrase and a dot by the slide number. The full script is in that slide’s notes.',
        { x: M, y: 1.7, w: 12, h: 0.4, fontSize: 16, color: P.greyLt });
      const rh = Math.min(1.6, 4.9 / Math.max(1, phrases.length));
      phrases.forEach((m, i) => {
        const y = 2.3 + i * rh;
        rule(s, M, y, CW, P.ruleLt, 1.5);
        text(s, [{ text: m.term, options: { color: P.redLt, bold: true } }, { text: '  …  ' + m.fact, options: { color: P.paper, bold: true } },
          { text: '     slide ' + m.n, options: { color: P.greyLt, fontSize: 16 } }],
        { x: M, y: y + 0.1, w: CW, h: 0.5, fontSize: 24, valign: 'middle' });
        text(s, [{ text: 'Say: "' + m.say + '"', options: { breakLine: true } },
          { text: 'Check (3, 2, 1): "' + m.check + '" → ' + m.term + '     Reverse: "' + m.reverse + '" → ' + m.fact }],
        { x: M, y: y + 0.6, w: CW, h: rh - 0.8, fontSize: 14, color: P.greyLt });
      });
    },
  });
  function isys(s, o) { ISYS.add(s, o); }

  async function write(out) {
    ISYS.finish({ template });
    uniqueTitles(pres, undefined, { number: false });
    fs.writeFileSync(out, await isysLib.numberFromZero(await addReveals(await pres.write({ outputType: 'nodebuffer' }))));
    await placeTitles(out, titleAt, ['276B43']);   // Rule 1: the green outline (a model answer's "aim") is dashed
    console.log(`Wrote ${out} (${slideNo} slides)`);
    if (imagesNeeded.length) console.log('Images to supply:\n  ' + imagesNeeded.join('\n  '));
    if (clipsUnlinked.length) console.log('Clips with no video link (add video: <Drive ID> from Y10/media.md):\n  ' + clipsUnlinked.join('\n  '));
  }

  return { pres, P, HEAD, BODY, QUOTE, W, M, CW, newSlide, text, box, rule, kicker, tag, timer, addIcon, imageSlot, note,
    recallStarter, recallAnswers, titleSlide, questions, info, visualPoints, keyTerm, annotate, compare, clip, choice, readingScaffold,
    turnTalk, task, modelAnswer, plenary, isys, write, get slideNo() { return slideNo; } };
}

// Turns shapes named reveal-<n> into click-to-reveal animations: every shape with the same n fades in
// together on click n. pptxgenjs can't write animations, so this adds each slide's <p:timing> itself.
async function addReveals(buf) {
  const JSZip = requireGlobal('jszip');
  const zip = await JSZip.loadAsync(buf);
  for (const name of Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))) {
    let xml = await zip.file(name).async('string');
    const steps = new Map();
    for (const [, spid, step] of xml.matchAll(/<p:cNvPr id="(\d+)" name="reveal-(\d+)"/g)) {
      if (!steps.has(+step)) steps.set(+step, []);
      steps.get(+step).push(spid);
    }
    if (!steps.size) continue;
    let id = 2;
    const target = (spid) => `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>`;
    const fadeIn = (spid, first) => `<p:par><p:cTn id="${++id}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${first ? 'clickEffect' : 'withEffect'}">`
      + `<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>`
      + `<p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>${target(spid)}`
      + `<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>`
      + `<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${++id}" dur="400"/>${target(spid)}</p:cBhvr></p:animEffect>`
      + `</p:childTnLst></p:cTn></p:par>`;
    const clicks = [...steps.keys()].sort((a, b) => a - b).map((step) => {
      const outer = ++id, inner = ++id;
      return `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>`
        + `<p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>`
        + steps.get(step).map((spid, i) => fadeIn(spid, i === 0)).join('')
        + `</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
    }).join('');
    const pics = new Set([...xml.matchAll(/<p:pic>\s*<p:nvPicPr>\s*<p:cNvPr id="(\d+)"/g)].map((m) => m[1]));
    const all = [...steps.values()].flat().filter((spid) => !pics.has(spid));
    xml = xml.replace('</p:sld>', `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>`
      + `<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${clicks}</p:childTnLst></p:cTn>`
      + `<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>`
      + `<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>`
      + `</p:childTnLst></p:cTn></p:par></p:tnLst>`
      + `<p:bldLst>${all.map((spid) => `<p:bldP spid="${spid}" grpId="0" animBg="1"/>`).join('')}</p:bldLst></p:timing></p:sld>`);
    zip.file(name, xml);
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

module.exports = { createDeck, P, HEAD, BODY, QUOTE, addReveals, imageSize };
