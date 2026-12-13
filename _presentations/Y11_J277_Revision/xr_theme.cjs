// Y11 J277 revision ("Exam Room") decks: the look (ppt-guidelines.md §9, Unit theme variants).
// A marked exam script: pale sage paper, dark green-black ink, highlighter-yellow fills (the page's <mark>), deep teal
// for coloured text (the page's warm-up colour). Nothing like Y9's cream and gold, Y8's blue and indigo, Y10's paper and
// red, Y9 Creative Media's blush and plum or Y7's aqua pop art. Archivo / Atkinson Hyperlegible / Source Code Pro
// (Google fonts: install_fonts.ps1 installs them for renders).
//
// palette: the dark colours the builders draw in (sz_kit's P). Title, task and teacher slides (SZ_COVER) stay this dark
// slate green. light: what write() turns every teaching slide into (../theme_light.py). Every text colour reaches 4.5:1
// on bg, card and code; `gold` is a FILL (highlighter), never text on a light slide: P.gold text becomes accentText.
const base = {
  fonts: { head: 'Archivo', body: 'Atkinson Hyperlegible', mono: 'Source Code Pro' },
  palette: {
    charcoal: '15231F', deep: '0F1A17', panel: '22362F', teacherBox: '22362F', code: '0E1815', line: '3A554C',
    gold: 'F2D14B', off: 'F3F7F2', muted: 'B9C9C1', dim: '91A69C', ok: '74E0A0', red: 'FF8F86',
    str: 'F0A35A', int: '7CC4F2', fn: 'E9D27A',
    ink: '15231F', paper: 'EDF2EA', card: 'FFFFFF', cardLine: 'B7C7BE', inkMuted: '3F534B',
    pillBg: 'DCE8DF', pillInk: '0B5F66', paperDim: '50645B', hlBg: '2C3A22', outBg: '0A100E', lt2: 'DCE8DF',
  },
  light: {
    bg: 'EDF2EA', card: 'E0E9DD', code: 'DDE6E9', hl: 'F6E7A6', lineFill: 'B5C4BA',
    ink: '15231F', muted: '3F534B', dim: '4A5E55', accentText: '0B5F66', accentLine: '0B6E77', border: '5C4A00',
    str: '8C4400', int: '0A5585', fn: '6B2C91', ok: '17663A', red: 'B3261E', line: '8FA398',
  },
};

// The spec area's colour (Y11/J277_Revision/spec-colours.css, the one place the colours are set), so the deck matches
// the page and the hub's Live view: forArea('1.3a') (or '1.1 + 1.2a' for a revisit, 'skills' for a skills hour) gives
// this theme with the area's colour as the coloured text and lines, and `area` = { spec, spec2, l, d, l2, d2, name }
// for the band xr_kit.cjs draws across the top of every slide. Highlighter yellow stays the fill.
function readAreas() {
  const css = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'Y11', 'J277_Revision', 'spec-colours.css'), 'utf8');
  return Object.fromEntries([...css.matchAll(/\[data-spec="([^"]+)"\]\s*\{\s*--sp-l:\s*#([0-9a-f]{6});\s*--sp-d:\s*#([0-9a-f]{6});\s*--sp-name:\s*'([^']*)'/gi)]
    .map(([, spec, l, d, name]) => [spec, { l: l.toUpperCase(), d: d.toUpperCase(), name }]));
}
function forArea(area) {
  const A = readAreas();
  const found = String(area).trim() === 'skills' ? ['skills'] : [...new Set(String(area).match(/(?<![\d.])[12]\.[1-6](?!\d)/g) || [])];
  const a = A[found[0]];
  if (!a) throw new Error(`xr_theme.forArea: no spec area in "${area}" (spec-colours.css has ${Object.keys(A).join(', ')})`);
  const b = A[found[1]] || a;
  return { ...base, light: { ...base.light, accentText: a.l, accentLine: a.l },
    area: { spec: found[0], spec2: found[1] || '', l: a.l, d: a.d, l2: b.l, d2: b.d, name: a.name } };
}
module.exports = { ...base, forArea };
