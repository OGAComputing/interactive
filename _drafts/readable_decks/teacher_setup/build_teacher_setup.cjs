// Teacher setup slide (hidden, slide 1 of a lesson deck): how to assign the lesson from the hub as it is now.
// Cream readability standard (ppt-guidelines.md §9). Screenshots come from the hub's ?demo mode (made-up
// classes), taken by shoot_hub.cjs with `node test-server.mjs` running.
//
//   node build_teacher_setup.cjs            → Teacher_Setup_L5.pptx (one slide, for review)
//
// lessonSetupSlide(pptx, { lesson, card }) is the reusable part: a deck builder can call it for its slide 1.
const path = require('path');
const requireGlobal = (name) => {
  try { return require(name); } catch {
    const root = require('child_process').execSync('npm root -g').toString().trim();
    return require(path.join(root, name));
  }
};
const pptxgen = requireGlobal('pptxgenjs');

const C = { cream: 'FAF6EC', card: 'F1EADB', ink: '1E1E24', muted: '55524C', gold: 'D8A73D', goldText: '8A5A00', line: 'A39880' };
const F = { head: 'Cambria', body: 'Calibri' };
const IMG = (f) => path.join(__dirname, 'img', f);
const HUB = 'ogacomputing.github.io/interactive';

function lessonSetupSlide(pptx, { lesson, yearTab = 'Year 9', topic = 'Python', card = IMG('card.png'), cardRatio = 632 / 344 }) {
  const s = pptx.addSlide();
  s.hidden = true;
  s.background = { color: C.cream };

  s.addText('Teacher only: this slide is hidden in the slideshow', {
    x: 0.5, y: 0.25, w: 8, h: 0.4, fontFace: F.body, fontSize: 16, bold: true, color: C.goldText, margin: 0,
  });
  s.addText(`Set up: assign ${lesson}`, {
    x: 0.5, y: 0.65, w: 12.3, h: 0.75, fontFace: F.head, fontSize: 32, bold: true, color: C.ink, margin: 0,
  });

  // Steps: number badge, words, screenshot of the real button
  const steps = [
    { t: [{ text: 'Open ', options: {} }, { text: HUB, options: { bold: true, hyperlink: { url: 'https://' + HUB + '/' } } },
          { text: ' and sign in.', options: {} }],
      img: 'signin.png', ratio: 470 / 90, alt: 'The hub’s white "Sign in to Assign to Classroom" button, top right' },
    { t: [{ text: 'Choose your class. Leave the topic on Automatic.', options: {} }],
      img: 'class.png', ratio: 910 / 90, alt: 'The class box showing a chosen class and the topic box showing "Automatic (by lesson)"' },
    { t: [{ text: `Open ${yearTab} › ${topic}. On the lesson card, press Assign.`, options: {} }],
      img: null },
    { t: [{ text: 'In the lesson, press Live to see each student’s progress.', options: {} }],
      img: 'live.png', ratio: 265 / 90, alt: 'The Live button and the settings cog' },
  ];
  // text takes up to 2 lines (0.62"), a screenshot 0.46" under it; a step with no screenshot is shorter
  const x0 = 0.5, textW = 5.0, y0 = 1.65, imgH = 0.46;
  let y = y0;
  steps.forEach((st, i) => {
    const rowH = st.img ? 0.62 + imgH + 0.22 : 0.84;
    s.addShape(pptx.ShapeType.ellipse, { x: x0, y: y + 0.05, w: 0.5, h: 0.5, fill: { color: C.gold }, line: { color: C.goldText, width: 1 } });
    s.addText(String(i + 1), { x: x0, y: y + 0.05, w: 0.5, h: 0.5, align: 'center', valign: 'middle', fontFace: F.head, fontSize: 20, bold: true, color: C.ink, margin: 0 });
    s.addText(st.t.map(r => ({ text: r.text, options: { ...r.options } })), {
      x: x0 + 0.7, y, w: textW, h: 0.62, valign: 'top', fontFace: F.body, fontSize: 18, color: C.ink, margin: 0, paraSpaceAfter: 0,
    });
    if (st.img) {
      const w = Math.min(imgH * st.ratio, textW);
      s.addImage({ path: IMG(st.img), x: x0 + 0.7, y: y + 0.66, w, h: w / st.ratio, altText: st.alt });
    }
    y += rowH;
  });

  // Right: the lesson card itself, so the teacher knows what to look for
  const cx = 6.4, cw = 6.4;
  s.addShape(pptx.ShapeType.roundRect, { x: cx, y: 1.6, w: cw, h: 4.55, fill: { color: C.card }, line: { color: C.line, width: 1 }, rectRadius: 0.08 });
  s.addText('Look for this card (step 3)', { x: cx + 0.3, y: 1.75, w: cw - 0.6, h: 0.45, fontFace: F.body, fontSize: 18, bold: true, color: C.goldText, margin: 0 });
  const iw = cw - 0.9, ih = iw / cardRatio;
  s.addImage({ path: card, x: cx + 0.45, y: 2.3, w: iw, h: ih, altText: `The hub card for ${lesson}, with its Assign button at the bottom` });
  s.addText('The Assign button names the class you chose. Your class name shows here, not the demo one.', {
    x: cx + 0.3, y: 2.3 + ih + 0.12, w: cw - 0.6, h: 0.6, fontFace: F.body, fontSize: 16, color: C.muted, margin: 0, valign: 'top',
  });

  // Footer: the settings that matter for this deck
  s.addShape(pptx.ShapeType.line, { x: 0.5, y: 6.55, w: 12.3, h: 0, line: { color: C.line, width: 1 } });
  s.addText([
    { text: 'Scores reach Classroom each time you open the hub. ', options: {} },
    { text: 'Settings cog: ', options: { bold: true } },
    { text: 'tick Attach lesson slides to add this deck to the post; Sync grades now rechecks scores.' },
  ], { x: 0.5, y: 6.65, w: 12.3, h: 0.7, fontFace: F.body, fontSize: 16, color: C.ink, margin: 0, valign: 'top' });

  s.addNotes([
    'Teacher setup, before the lesson:',
    `1 Open https://${HUB}/ and sign in with your school Google account (the first time, Google asks to allow it).`,
    '2 Choose the class. Topic: leave on Automatic.',
    `3 ${yearTab} tab > ${topic} > ${lesson} > Assign to <your class>. An "Assigned!" message confirms it.`,
    '4 During the lesson, Live shows each student’s task and score; Esc closes it. Grades are written to Classroom as drafts when you open the hub, so open it after the lesson and return the work in Classroom.',
    'Students open the activity from Google Classroom, not from the hub: only then is their score sent.',
  ].join('\n'));
  return s;
}

module.exports = { lessonSetupSlide };

if (require.main === module) {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = 'Teacher setup';
  lessonSetupSlide(pptx, { lesson: 'The Drone — Functions (Lesson 5)' });
  // pptxgenjs writes hidden slides with show="0"; a lone hidden slide renders blank in LibreOffice, so
  // pass --visible to check it.
  if (process.argv.includes('--visible')) pptx._slides.forEach(s => { s.hidden = false; });
  pptx.writeFile({ fileName: path.join(__dirname, process.argv.includes('--visible') ? 'Teacher_Setup_L5_preview.pptx' : 'Teacher_Setup_L5.pptx') })
    .then(f => console.log('wrote', f));
}
