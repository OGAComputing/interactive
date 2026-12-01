// Readability rules shared by the deck kits (Y9_Python/sz_kit.cjs, Y10_BTEC_CDM/c1_kit.cjs): ppt-guidelines.md §9.
//   Rule 1: placeTitles(..., dashColours) dashes green outlines, so they differ from gold/red ones without colour.
//   Rule 2: caseLabel() turns a label written in capitals into sentence case.
//   Rule 3: placeTitles() moves a cover slide's title placeholder to where the slide draws its title, and
//           uniqueTitles() gives slides that share a title what tells them apart.
const path = require('path');
const requireGlobal = (name) => {
  try { return require(name); } catch {
    const root = require('child_process').execSync('npm root -g').toString().trim();
    try { return require(path.join(root, name)); } catch { return require(path.join(root, 'pptxgenjs', 'node_modules', name)); }
  }
};

// ── Rule 2 (ppt-guidelines.md §9): no small capitals ───────────────────────
// A label written in capitals ('YOUR TASK', 'CHOOSE A, B OR C', '≈30 MIN') is drawn in sentence case, so
// builders can keep their strings. Names keep their case (KEEP); single letters (A, B, C, I) stay capitals;
// each part after · — : starts with a capital. Code and program output (monospace) are never changed.
const KEEP = new Map(['Station', 'Zero', 'Python', 'WARDEN', 'Hale', 'ISYS', 'PRIMM', 'Y7', 'Y8', 'Y9', 'Y10', 'Y11',
  'O2', 'OK', 'PIN', 'ID', 'Google', 'Classroom', 'Turtle'].map((w) => [w.toUpperCase(), w]));
const isCapsLabel = (t) => typeof t === 'string' && /[A-Z]{2}/.test(t) && !/[a-z]/.test(t);
function sentenceCase(t) {
  return t.split(/(\s*[·—:]\s*)/).map((part, i) => {
    if (i % 2) return part;   // a separator
    let first = true;
    return part.replace(/[A-Z][A-Z0-9]*/g, (w, at) => {
      const out = KEEP.get(w) || (w.length === 1 ? w : w.toLowerCase());
      // the part's first word gets a capital, unless a number comes first ('≈30 min', '5 min')
      if (first) { first = false; if (!/\d/.test(part.slice(0, at))) return out[0].toUpperCase() + out.slice(1); }
      return out;
    });
  }).join('');
}
const caseLabel = (t) => (isCapsLabel(t) ? sentenceCase(t) : t);

// pptxgenjs always puts a placeholder where the master has it; coverTitle() wants the title elsewhere on cover
// slides, so the title placeholder's position is set here. rects: slide number (1-based) → { x, y, w, h } in inches.
// Also Rule 1 (colour is never the only signal): every green outline or arrow ("runs next", the True path, the
// jump) is dashed, so it differs from the solid gold one without colour. Shapes named "drawing" (a turtle drawing)
// keep their solid lines.
async function placeTitles(file, rects, dashColours = []) {
  const fs = require('fs');
  const JSZip = requireGlobal('jszip');
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const emu = (v) => Math.round(v * 914400);
  const dashRe = new RegExp(`(<a:ln\\b[^>]*>\\s*<a:solidFill>\\s*<a:srgbClr val="(?:${dashColours.join('|')})"\\s*/>\\s*</a:solidFill>)(?:\\s*<a:prstDash val="solid"\\s*/>)?(?!\\s*<a:prstDash)`, 'gi');   // pptxgenjs writes "solid": replace it
  for (const f of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    const n = +f.match(/slide(\d+)\.xml$/)[1];
    let xml = await zip.file(f).async('string');
    const r = rects.get(n);
    if (r) {
      xml = xml.replace(/(<p:ph[^>]*type="title"[\s\S]*?<a:xfrm>)<a:off x="\d+" y="\d+"\/><a:ext cx="\d+" cy="\d+"\/>/,
        `$1<a:off x="${emu(r.x)}" y="${emu(r.y)}"/><a:ext cx="${emu(r.w)}" cy="${emu(r.h)}"/>`);
    }
    if (dashColours.length) {
      xml = xml.replace(/<p:(sp|cxnSp)>[\s\S]*?<\/p:\1>/g, (shape) =>
        (/<p:cNvPr [^>]*name="[^"]*drawing/.test(shape) ? shape : shape.replace(dashRe, '$1<a:prstDash val="dash"/>')));
    }
    zip.file(f, xml);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

// Rule 3: every slide's title is different (screen readers and the Slides outline list slides by title). Slides that
// share one get what tells them apart: their I do / We do / You do chip, else their section, else a number:
// "Binary → denary: we do", "Your turn: 4 bits → hex", "Answers (2)".
// { number: false } leaves the last kind alone: Y10 students found "Which one? (1)" and "(2)" confusing (Nick,
// 2026-12-01), so Y10 gives such slides titles of their own (choice({ title })) instead.
function uniqueTitles(pres, sectionOf = new WeakMap(), { number = true } = {}) {
  const textOf = (o) => (Array.isArray(o.text) ? o.text.map((r) => r.text).join('') : String(o.text || ''));
  const groups = new Map();
  pres.slides.forEach((s) => {
    const o = s._slideObjects.find((x) => x._type === 'text' && x.options?.placeholder === 'title');
    if (!o) return;
    const t = textOf(o).trim();
    if (!groups.has(t)) groups.set(t, []);
    groups.get(t).push({ s, o });
  });
  for (const xs of groups.values()) {
    if (xs.length < 2) continue;
    const modes = xs.map(({ s }) => s._slideObjects.map((x) => (x._type === 'text' ? textOf(x).trim() : ''))
      .find((v) => /^(I|we|you) do$/i.test(v)));
    const secs = xs.map(({ s }) => sectionOf.get(s));
    const distinct = (a) => a.every(Boolean) && new Set(a).size === a.length;
    const suffix = distinct(modes) ? modes.map((m) => ': ' + m.toLowerCase().replace(/^i /, 'I '))
      : distinct(secs) ? secs.map((v) => ': ' + (/^[A-Z][a-z]/.test(v) ? v[0].toLowerCase() + v.slice(1) : v))
        : number ? xs.map((_, i) => ` (${i + 1})`) : null;
    if (!suffix) continue;
    xs.forEach(({ o }, i) => {
      if (Array.isArray(o.text)) o.text[o.text.length - 1].text += suffix[i];
      else o.text += suffix[i];
    });
  }
}


module.exports = { KEEP, isCapsLabel, sentenceCase, caseLabel, placeTitles, uniqueTitles };
