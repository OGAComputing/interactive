// checkers_cover.js for Y9 Creative Media L1, 2 · Check Your Cover: the checks run on a student's
// L1_Cover_Mood1.psd, read by psd-reader.js. Pure (no DOM): checkers_cover.test.js runs them on cut-down copies of
// real school Photoshop 2024 files (tests/fixtures/psd/). One point per check (Nick, 2026-12-09); each check
// matches a step group on page 1's Task 4 step card, so a failed check names the step to go back to.

export const ACTIVITY_TITLE = 'Check Your Cover';
export const ARTIST_KEY = 'oga_y9cm_artist';   // the same key as page 1's checkers.js (every taster page shares it)
export const PSD_LIMIT_MB = 400;

// In the order students build the cover. step = the step group on page 1's Task 4.
export const CHECKS = [
  { id: 'canvas', label: 'A square canvas in pixels', step: 'Set up' },
  { id: 'cutout', label: 'Your artist cut out with a layer mask', step: 'Cut out' },
  { id: 'fill', label: 'A Solid Color background behind them', step: 'Background' },
  { id: 'blend', label: 'A texture set to Screen and clipped to your artist', step: 'Blend' },
  { id: 'name', label: "Your artist's name in text", step: 'Words' },
  { id: 'colour', label: 'The name in a colour of your own', step: 'Words' },
  { id: 'stroke', label: 'An outline (Stroke) on the name', step: 'Outline' },
  { id: 'grade', label: 'A Color Lookup grade on top', step: 'Grade' },
  { id: 'tidy', label: 'No stray text layers', step: 'Words' },
];
export const CHECK_COUNT = CHECKS.length;

const PLACEHOLDER = /^\s*lorem ipsum\b/i;
const squash = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
const isPicture = l => (l.kind === 'smart' || l.kind === 'pixel') && l.name !== 'Background';
const isBlack = c => c.r < 25 && c.g < 25 && c.b < 25;

// The artist's photo: a picture layer with a layer mask; else the lowest picture layer (placed first).
export function artistLayer(layers) {
  const pics = layers.filter(l => isPicture(l) && !l.hidden && !l.clipped);
  return pics.find(l => l.mask) || pics[pics.length - 1] || null;
}

// The name: the text layer that says the artist's name; without a saved artist, the biggest real text on the canvas.
export function nameLayer(layers, artist) {
  const texts = layers.filter(l => l.kind === 'text' && !l.hidden && !l.offCanvas && l.text?.value.trim() && !PLACEHOLDER.test(l.text.value));
  const want = squash(artist);
  if (want) {
    const hit = texts.find(l => squash(l.text.value).includes(want) || (squash(l.text.value).length >= 3 && want.includes(squash(l.text.value))));
    if (hit) return hit;
  }
  return texts.slice().sort((a, b) => Math.max(0, ...b.text.sizes) - Math.max(0, ...a.text.sizes))[0] || null;
}

const res = (id, ok, msg) => ({ id, ok, msg });

// Runs every check. psd = readPsd(...); artist = the artist's name ('' when this PC has none saved).
// Returns one { id, ok, msg } per CHECKS entry, in that order: msg says what's right, or exactly what to fix.
export function checkCover(psd, artist = '') {
  const layers = psd.layers.filter(l => l.kind !== 'group' && l.kind !== 'groupEnd');
  const at = l => layers.indexOf(l);                     // 0 = top of the Layers panel
  const art = artistLayer(layers);
  const name = nameLayer(layers, artist);
  const out = [];

  // 1 · Set up
  const { width: w, height: h } = psd;
  if (w !== h) out.push(res('canvas', false, `Your canvas is ${w} × ${h} pixels, not square. Start a new file: File › New, change Millimeters to Pixels, then 2000 × 2000.`));
  else if (w < 1000) out.push(res('canvas', false, `Your canvas is only ${w} × ${h} pixels, so the cover will look blurry. Make it 2000 × 2000 in File › New (in Pixels).`));
  else out.push(res('canvas', true, `${w} × ${h} pixels, square.`));

  // 2 · Cut out: a mask that hides some of the photo and shows some of it.
  if (!art) out.push(res('cutout', false, "There's no photo of your artist. File › Place Embedded → your artist's photo."));
  else if (!art.mask) out.push(res('cutout', false, `"${art.name}" has no layer mask. Click it, then Select › Subject, then Add a layer mask.`));
  else if (art.mask.disabled) out.push(res('cutout', false, `The mask on "${art.name}" is switched off (a red cross). Shift-click the mask to switch it back on.`));
  else if (art.mask.shown !== null && art.mask.shown > 0.92) out.push(res('cutout', false, `The mask on "${art.name}" hides almost nothing. Delete it, then Select › Subject first and Add a layer mask again.`));
  else if (art.mask.shown !== null && art.mask.shown < 0.02) out.push(res('cutout', false, `The mask on "${art.name}" hides all of your artist. Delete it, then Select › Subject and Add a layer mask again.`));
  else out.push(res('cutout', true, `"${art.name}" is cut out with a layer mask.`));

  // 3 · Background: a Solid Color fill below the artist.
  const fills = layers.filter(l => l.kind === 'fill' && l.fill.type === 'solid' && !l.hidden);
  const fill = fills.find(l => !art || at(l) > at(art)) || fills[0];
  if (!fill) out.push(res('fill', false, 'No Solid Color background. Click the Background layer, then New fill or adjustment layer › Solid Color.'));
  else if (art && at(fill) < at(art)) out.push(res('fill', false, `"${fill.name}" is above your artist and covers them. Drag it down in the Layers panel, just above Background.`));
  else out.push(res('fill', true, `"${fill.name}" fills the background${fill.fill.color ? ` (${hex(fill.fill.color)})` : ''}.`));

  // 4 · Blend: a picture above the artist, clipped to it, set to Screen.
  const above = art ? layers.slice(0, at(art)).filter(l => isPicture(l) && !l.hidden) : [];
  const tex = above.find(l => l.clipped && l.blend === 'scrn') || above.find(l => l.clipped) || above.find(l => l.blend === 'scrn') || above[above.length - 1];
  if (!art) out.push(res('blend', false, 'Place your artist first, then your texture on top of them.'));
  else if (!tex) out.push(res('blend', false, 'No texture above your artist. Click your artist\'s layer, then File › Place Embedded → your texture.'));
  else {
    const fix = [];
    if (tex.blend !== 'scrn') fix.push(`"${tex.name}" is set to ${tex.blendName}: change it to Screen in the Layers panel.`);
    if (!tex.clipped) fix.push(`"${tex.name}" isn't clipped to your artist: Layer › Create Clipping Mask (Alt + Ctrl + G).`);
    else if (tex.clippedTo !== art.name) fix.push(`"${tex.name}" is clipped to "${tex.clippedTo}", not your artist. Drag it to just above "${art.name}".`);
    out.push(fix.length ? res('blend', false, fix.join(' ')) : res('blend', true, `"${tex.name}" is set to Screen and clipped to your artist.`));
  }

  // 5 · Words: the artist's name as live text.
  if (!name) out.push(res('name', false, `No text with ${artist ? `your artist's name (${artist})` : "your artist's name"}. Pick the Type tool (T), click above your artist and type it.`));
  else if (artist && !squash(name.text.value).includes(squash(artist)) && !squash(artist).includes(squash(name.text.value))) {
    out.push(res('name', false, `Your text says "${clip(name.text.value)}", but your artist is ${artist}. Change the text, or change the name in the box at the top if you renamed them.`));
  } else out.push(res('name', true, `"${clip(name.text.value)}" in ${name.text.fonts[0] || 'your font'}${name.text.sizes.length ? `, ${Math.round(Math.max(...name.text.sizes))} pt` : ''}.`));

  // 6 · Words: a colour that isn't the default black.
  if (!name) out.push(res('colour', false, 'Add the name first, then change its colour (Properties › Color).'));
  else if (name.text.colors.length && name.text.colors.every(isBlack)) out.push(res('colour', false, 'Your name is still the default black. Select the text, then Properties › Color: pick a colour that fits your mood.'));
  else out.push(res('colour', true, `The name is ${name.text.colors.filter(c => !isBlack(c)).map(hex).join(' and ') || 'coloured'}.`));

  // 7 · Outline: a Stroke layer style on the name.
  if (!name) out.push(res('stroke', false, 'Add the name first, then fx › Stroke… on its layer.'));
  else if (!name.effects.stroke) out.push(res('stroke', false, `"${name.name}" has no outline. Click it, then Layers panel › fx › Stroke…, Size about 5 px.`));
  else out.push(res('stroke', true, `A ${Math.round(name.effects.stroke.size ?? 0)} px Stroke on the name.`));

  // 8 · Grade: a Color Lookup above the artist and texture (it grades every layer under it).
  const grades = layers.filter(l => l.kind === 'adjustment' && l.adjustment.type === 'colorLookup' && !l.hidden && !l.clipped);
  const grade = grades[0];
  const lowest = [art, tex].filter(Boolean).reduce((m, l) => Math.min(m, at(l)), Infinity);
  if (!grade) out.push(res('grade', false, 'No Color Lookup. Layers panel › New fill or adjustment layer › Color Lookup, then pick a look.'));
  else if (!grade.adjustment.preset) out.push(res('grade', false, `"${grade.name}" has no look picked. Open its Properties and choose one from the 3DLUT File list.`));
  else if (at(grade) > lowest) out.push(res('grade', false, `"${grade.name}" is under your artist, so it doesn't change them. Drag it to the top of the Layers panel.`));
  else if (grade.opacity < 10) out.push(res('grade', false, `"${grade.name}" is at ${grade.opacity}% opacity, so it barely shows. Raise its Opacity.`));
  else out.push(res('grade', true, `${grade.adjustment.preset.replace(/_/g, ' ')}${grade.opacity < 100 ? ` at ${grade.opacity}%` : ''}.`));

  // 9 · Tidy: no placeholder, empty or off-canvas text (a stray Type-tool click makes one).
  const stray = layers.filter(l => l.kind === 'text' && l !== name &&
    (l.offCanvas || !l.text?.value.trim() || PLACEHOLDER.test(l.text.value)));
  if (stray.length) {
    const why = l => l.offCanvas ? 'outside the picture' : !l.text?.value.trim() ? 'empty' : 'still says Lorem Ipsum';
    out.push(res('tidy', false, stray.map(l => `Delete "${clip(l.name)}": it's ${why(l)}.`).join(' ') + ' Click it in the Layers panel, then the bin.'));
  } else out.push(res('tidy', true, 'No stray text layers.'));

  return out;
}

export const passedCount = results => results.filter(r => r.ok).length;
// One point each: the % of checks passed.
export const coverScore = results => Math.round(passedCount(results) / CHECK_COUNT * 100);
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

// Page 1's saved artist, or null. Never throws.
export function savedArtist(storage) {
  try {
    const a = JSON.parse(storage.getItem(ARTIST_KEY));
    return a && typeof a === 'object' && typeof a.name === 'string' ? a : null;
  } catch { return null; }
}
