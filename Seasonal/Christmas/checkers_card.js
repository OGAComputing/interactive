// checkers_card.js for Seasonal/Christmas/Christmas_Card.html, Task 5 (Check your card): the checks run on a student's
// Christmas_Card.psd, read by psd-reader.js. Pure (no DOM): checkers_card.test.js runs them on made-up layer lists
// and on the cut-down real school files in tests/fixtures/psd/. One point per core check; each check names the step
// group on Task 4's step card to go back to. Built on Y9 Creative Media L1's checkers_cover.js.

export const PSD_LIMIT_MB = 400;

// The card itself, in the order students build it (step = the step group on Task 4). These are the task's score.
export const CHECKS = [
  { id: 'cutout', label: 'Your animal cut out with a layer mask', step: 'Cut out' },
  { id: 'snow', label: 'Snow set to Screen, over the whole card', step: 'Snow' },
  { id: 'words', label: 'Your words in text', step: 'Words' },
  { id: 'colour', label: 'The words in a colour of your own', step: 'Words' },
  { id: 'tidy', label: 'No stray text layers', step: 'Words' },
];
// ★ Make it sparkle: optional, never in the score.
export const STAR_CHECKS = [
  { id: 'stroke', label: 'An outline (Stroke) on the words', step: '★ Outline' },
  { id: 'grade', label: 'A Color Lookup grade on top', step: '★ Grade' },
  { id: 'inside', label: 'A picture inside the words', step: '★ Picture in the words' },
  { id: 'depth', label: 'Snow behind your animal as well as in front', step: '★ Depth' },
];
export const CHECK_COUNT = CHECKS.length;

const PLACEHOLDER = /^\s*lorem ipsum\b/i;
const isPicture = l => (l.kind === 'smart' || l.kind === 'pixel') && l.name !== 'Background';
const isBlack = c => c.r < 25 && c.g < 25 && c.b < 25;
const realText = l => l.kind === 'text' && !l.hidden && !l.offCanvas && l.text?.value.trim() && !PLACEHOLDER.test(l.text.value);

// The cut-out: a picture layer with a layer mask; else the lowest picture layer (placed first).
export function subjectLayer(layers) {
  const pics = layers.filter(l => isPicture(l) && !l.hidden && !l.clipped);
  return pics.find(l => l.mask) || pics[pics.length - 1] || null;
}

// The words: the biggest real text on the canvas.
export function wordsLayer(layers) {
  const texts = layers.filter(realText);
  return texts.slice().sort((a, b) => Math.max(0, ...b.text.sizes) - Math.max(0, ...a.text.sizes))[0] || null;
}

const res = (id, ok, msg) => ({ id, ok, msg });

// Runs every check. psd = readPsd(...). Returns { core, star }: one { id, ok, msg } per CHECKS / STAR_CHECKS entry,
// in that order; msg says what's right, or exactly what to fix.
export function checkCard(psd) {
  const layers = psd.layers.filter(l => l.kind !== 'group' && l.kind !== 'groupEnd');
  const at = l => layers.indexOf(l);                     // 0 = top of the Layers panel
  const sub = subjectLayer(layers);
  const words = wordsLayer(layers);
  const core = [];

  // 1 · Cut out: a mask that hides some of the photo and shows some of it.
  if (!sub) core.push(res('cutout', false, 'There\'s no photo of your animal. File › Place Embedded → your animal\'s photo (in Downloads).'));
  else if (!sub.mask) core.push(res('cutout', false, `"${sub.name}" has no layer mask. Click it, then Select › Subject, then Add a layer mask.`));
  else if (sub.mask.disabled) core.push(res('cutout', false, `The mask on "${sub.name}" is switched off (a red cross). Shift-click the mask to switch it back on.`));
  else if (sub.mask.shown !== null && sub.mask.shown > 0.92) core.push(res('cutout', false, `The mask on "${sub.name}" hides almost nothing. Delete it, then Select › Subject first and Add a layer mask again.`));
  else if (sub.mask.shown !== null && sub.mask.shown < 0.02) core.push(res('cutout', false, `The mask on "${sub.name}" hides all of your animal. Delete it, then Select › Subject and Add a layer mask again.`));
  else core.push(res('cutout', true, `"${sub.name}" is cut out with a layer mask.`));

  // 2 · Snow: a picture above the cut-out, set to Screen, over the whole card (not clipped to the animal). Snow on Screen
  // under the animal passes too (the ★ Depth step puts a copy there; a student who only has that one still has snow).
  const above = sub ? layers.slice(0, at(sub)).filter(l => isPicture(l) && !l.hidden && !(l.clipped && l.clippedTo && words && l.clippedTo === words.name)) : [];
  const snow = above.find(l => l.blend === 'scrn' && !l.clipped) || above.find(l => l.blend === 'scrn') || above[above.length - 1];
  const screensUnder = sub ? layers.slice(at(sub) + 1).filter(l => isPicture(l) && !l.hidden && !l.clipped && l.blend === 'scrn') : [];
  if (!sub) core.push(res('snow', false, 'Place your animal first, then the snow on top of it.'));
  else if (!snow && screensUnder.length) core.push(res('snow', true, `"${screensUnder[0].name}" is set to Screen, behind your animal.`));
  else if (!snow) {
    const under = layers.slice(at(sub) + 1).find(l => isPicture(l) && !l.hidden);
    core.push(res('snow', false, under
      ? `"${under.name}" is under your animal. Drag it to the top of the Layers panel, so the snow falls in front.`
      : 'No snow on top. Click your animal\'s layer, then File › Place Embedded → Snow.png (in Downloads).'));
  } else {
    const fix = [];
    if (snow.blend !== 'scrn') fix.push(`"${snow.name}" is set to ${snow.blendName}: change it to Screen in the Layers panel, so the black disappears.`);
    if (snow.clipped) fix.push(`"${snow.name}" is clipped, so it only falls on "${snow.clippedTo}". Layer › Release Clipping Mask (Alt + Ctrl + G), so it covers the whole card.`);
    core.push(fix.length ? res('snow', false, fix.join(' ')) : res('snow', true, `"${snow.name}" is set to Screen, over the whole card.`));
  }

  // 3 · Words: real, live text.
  if (!words) core.push(res('words', false, 'No words yet. Pick the Type tool (T), click on your card and type your message, e.g. Merry Christmas.'));
  else core.push(res('words', true, `"${clip(words.text.value)}" in ${words.text.fonts[0] || 'your font'}${words.text.sizes.length ? `, ${Math.round(Math.max(...words.text.sizes))} pt` : ''}.`));

  // 4 · Words: a colour that isn't the default black.
  if (!words) core.push(res('colour', false, 'Add your words first, then change their colour (Properties › Color).'));
  else if (words.text.colors.length && words.text.colors.every(isBlack)) core.push(res('colour', false, 'Your words are still the default black. Select the text, then Properties › Color: pick a festive colour.'));
  else core.push(res('colour', true, `Your words are ${words.text.colors.filter(c => !isBlack(c)).map(hex).join(' and ') || 'coloured'}.`));

  // 5 · Tidy: no placeholder, empty or off-canvas text (a stray Type-tool click makes one).
  const stray = layers.filter(l => l.kind === 'text' && l !== words &&
    (l.offCanvas || !l.text?.value.trim() || PLACEHOLDER.test(l.text.value)));
  if (stray.length) {
    const why = l => l.offCanvas ? 'outside the picture' : !l.text?.value.trim() ? 'empty' : 'still says Lorem Ipsum';
    core.push(res('tidy', false, stray.map(l => `Delete "${clip(l.name)}": it's ${why(l)}.`).join(' ') + ' Click it in the Layers panel, then the bin.'));
  } else core.push(res('tidy', true, 'No stray text layers.'));

  // ★ Outline: a Stroke layer style on the words.
  const star = [];
  if (!words) star.push(res('stroke', false, 'Add your words first, then fx › Stroke… on their layer.'));
  else if (!words.effects.stroke) star.push(res('stroke', false, `"${words.name}" has no outline. Click it, then Layers panel › fx › Stroke…, Size about 5 px.`));
  else star.push(res('stroke', true, `A ${Math.round(words.effects.stroke.size ?? 0)} px Stroke on the words.`));

  // ★ Grade: a Color Lookup above the animal (it grades every layer under it).
  const grade = layers.find(l => l.kind === 'adjustment' && l.adjustment.type === 'colorLookup' && !l.hidden && !l.clipped);
  if (!grade) star.push(res('grade', false, 'No Color Lookup. Layers panel › New fill or adjustment layer › Color Lookup, then pick a look.'));
  else if (!grade.adjustment.preset) star.push(res('grade', false, `"${grade.name}" has no look picked. Open its Properties and choose one from the 3DLUT File list.`));
  else if (sub && at(grade) > at(sub)) star.push(res('grade', false, `"${grade.name}" is under your animal, so it doesn't change it. Drag it to the top of the Layers panel.`));
  else if (grade.opacity < 10) star.push(res('grade', false, `"${grade.name}" is at ${grade.opacity}% opacity, so it barely shows. Raise its Opacity.`));
  else star.push(res('grade', true, `${grade.adjustment.preset.replace(/_/g, ' ')}${grade.opacity < 100 ? ` at ${grade.opacity}%` : ''}.`));

  // ★ Picture in the words: a picture clipped to a text layer.
  const texts = layers.filter(realText);
  const inside = layers.find(l => isPicture(l) && !l.hidden && l.clipped && texts.some(t => t.name === l.clippedTo));
  const loose = layers.find(l => isPicture(l) && /glitter/i.test(l.name) && !l.clipped);
  if (inside) star.push(res('inside', true, `"${inside.name}" shows inside "${clip(inside.clippedTo)}".`));
  else if (loose) star.push(res('inside', false, `"${loose.name}" covers the whole card. Drag it to just above your words, then Layer › Create Clipping Mask (Alt + Ctrl + G).`));
  else star.push(res('inside', false, 'Click your words\' layer, File › Place Embedded → Glitter.jpg, then Layer › Create Clipping Mask (Alt + Ctrl + G).'));

  // ★ Depth: snow on Screen both in front of the animal and behind it (a second Snow.png placed above the Background).
  const front = sub ? layers.slice(0, at(sub)).find(l => isPicture(l) && !l.hidden && !l.clipped && l.blend === 'scrn') : null;
  if (!sub) star.push(res('depth', false, 'Place your animal first, then the snow.'));
  else if (front && screensUnder.length) star.push(res('depth', true, `Snow behind and in front of "${sub.name}"`
    + (front.opacity < 100 ? `, the front at ${front.opacity}%.` : '. Lower the front snow\'s Opacity to make it softer.')));
  else if (front) star.push(res('depth', false, 'Snow only in front. Click your Background layer, then File › Place Embedded → Snow.png and set it to Screen, so snow falls behind your animal too.'));
  else star.push(res('depth', false, `All your snow is behind "${sub.name}". Click your animal's layer, then File › Place Embedded → Snow.png, set it to Screen and lower its Opacity.`));

  return { core, star };
}

export const passedCount = results => results.filter(r => r.ok).length;
// One point each: the % of core checks passed.
export const cardScore = results => Math.round(passedCount(results) / CHECK_COUNT * 100);
// The score never goes down: an upload that passes fewer checks keeps the best so far.
export const bestScore = (best, now) => Math.max(Number(best) || 0, now);

export function hex(c) { return '#' + [c.r, c.g, c.b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function clip(s, n = 30) { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

// A file's own date and ID, for the teacher (two students handing in one file share the ID).
export function fileFacts(psd) {
  const x = psd.xmp || {};
  return {
    made: x.createDate || null, saved: x.modifyDate || null,
    id: (x.originalDocumentID || x.documentID || '').replace(/^xmp\.did:/, '') || null,
    app: x.creatorTool || null,
  };
}
