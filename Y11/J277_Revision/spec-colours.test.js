import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { specOf } from './exam-room-marking.js';

const css = readFileSync(new URL('./spec-colours.css', import.meta.url), 'utf8');
const areas = [...css.matchAll(/\[data-spec="([^"]+)"\]\s*\{\s*--sp-l:\s*(#[0-9a-f]{6});\s*--sp-d:\s*(#[0-9a-f]{6});/gi)]
  .map(([, spec, l, d]) => ({ spec, l, d }));
const second = Object.fromEntries([...css.matchAll(/\[data-spec2="([^"]+)"\]\s*\{\s*--sp2-l:\s*(#[0-9a-f]{6});\s*--sp2-d:\s*(#[0-9a-f]{6});/gi)]
  .map(([, spec, l, d]) => [spec, { l, d }]));

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// exam-room.css: the light sheet, field and desk; the dark ones; and the text drawn on an accent fill.
const LIGHT = ['#f7faf4', '#edf2ea', '#dbe5d6'], DARK = ['#15231f', '#1b2c27', '#0f1a17'];

test('every spec area of J277 has a colour, and skills hours have one', () => {
  expect(areas.map((a) => a.spec)).toEqual(['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '2.1', '2.2', '2.3', '2.4', '2.5', 'skills']);
});

test('each colour reads at 4.5:1 as text on the sheet and as a fill under the button text, in both themes', () => {
  for (const { spec, l, d } of areas) {
    for (const bg of LIGHT) expect(ratio(l, bg), `${spec} light on ${bg}`).toBeGreaterThanOrEqual(4.5);
    if (spec !== 'skills') expect(ratio(l, '#ffffff'), `${spec} under white`).toBeGreaterThanOrEqual(4.5);
    for (const bg of DARK) expect(ratio(d, bg), `${spec} dark on ${bg}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('the second colour of a revisit lesson is the same as the area\'s own', () => {
  for (const { spec, l, d } of areas.filter((a) => a.spec !== 'skills')) expect(second[spec]).toEqual({ l, d });
});

test('areas taught one after the other in the series never share a colour', () => {
  const order = ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '2.1', '2.2', '2.3', '2.4', '2.5'];
  const by = Object.fromEntries(areas.map((a) => [a.spec, a]));
  for (let i = 1; i < order.length; i++) expect(ratio(by[order[i]].l, by[order[i - 1]].l) > 1.05 || by[order[i]].l !== by[order[i - 1]].l).toBe(true);
  expect(new Set(order.map((s) => by[s].l)).size).toBe(order.length);
});

test('specOf turns a page\'s area into its colour keys', () => {
  expect(specOf('1.3a')).toEqual({ spec: '1.3', spec2: '' });
  expect(specOf('1.2b')).toEqual({ spec: '1.2', spec2: '' });
  expect(specOf('1.1 + 1.2a')).toEqual({ spec: '1.1', spec2: '1.2' });
  expect(specOf('1.3a + 1.3b')).toEqual({ spec: '1.3', spec2: '' });
  expect(specOf('skills')).toEqual({ spec: 'skills', spec2: '' });
  expect(specOf('mixed')).toEqual({ spec: '', spec2: '' });
  expect(specOf(undefined)).toEqual({ spec: '', spec2: '' });
});
