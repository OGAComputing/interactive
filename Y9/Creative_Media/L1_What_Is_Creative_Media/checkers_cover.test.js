import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readPsd } from '../../../psd-reader.js';
import {
  CHECKS, CHECK_COUNT, checkCover, coverScore, bestScore, passedCount, fileFacts, artistLayer, nameLayer,
} from './checkers_cover.js';
import { TASKS, calcScore, coverShare } from './checkers.js';

const load = name => readPsd(readFileSync(new URL(`../../../tests/fixtures/psd/${name}`, import.meta.url)));
const complete = load('cover_complete.psd'), half = load('cover_half.psd');
const ok = results => Object.fromEntries(results.map(r => [r.id, r.ok]));
const msg = (results, id) => results.find(r => r.id === id).msg;
// A deep copy to change one thing in.
const edit = (psd, fn) => { const p = structuredClone(psd); fn(p, n => p.layers.find(l => l.name === n)); return p; };

test('nine checks, one point each', () => {
  expect(CHECK_COUNT).toBe(9);
  expect(new Set(CHECKS.map(c => c.id)).size).toBe(9);
});

test('Task 4 (Check your cover) on the lesson page scores its best upload as it goes, before it is done', () => {
  const core = TASKS.map((t, i) => i).filter(i => !TASKS[i].level), cover = TASKS.findIndex(t => t.kind === 'cover');
  expect(core).toHaveLength(3);
  expect(TASKS[cover]).toMatchObject({ key: 'cover', part: 3 });
  const none = TASKS.map(() => false), first = TASKS.map(() => true);
  // 8 of 9 checks on the cover alone: its share of one core task out of the three.
  expect(calcScore(none, first, { _coverBest: 89 })).toBe(Math.round(89 / 3));
  const rest = TASKS.map((t, i) => core.includes(i) && i !== cover);
  expect(calcScore(rest, first, { _coverBest: 22 })).toBe(Math.round((2 * 100 + 22) / 3));
  expect(calcScore(rest.map((d, i) => d || i === cover), first, { _coverBest: 22 })).toBe(100);   // done means 9 of 9
  expect(coverShare({ _coverBest: 'x' })).toBe(0);
  expect(coverShare({ _coverBest: 250 })).toBe(100);
});

describe("Nick's finished cover", () => {
  test('passes everything but the stray Lorem Ipsum beside the canvas', () => {
    const r = checkCover(complete, 'Artist Name');
    expect(ok(r)).toEqual({ canvas: true, cutout: true, fill: true, blend: true, name: true, colour: true, stroke: true, grade: true, tidy: false });
    expect(msg(r, 'tidy')).toMatch(/Delete "Lorem Ipsum": it's outside the picture/);
    expect(coverScore(r)).toBe(89);
  });
  test('with the stray layer deleted it scores 100', () => {
    const p = edit(complete, p => { p.layers = p.layers.filter(l => l.name !== 'Lorem Ipsum'); });
    expect(coverScore(checkCover(p, 'Artist Name'))).toBe(100);
  });
  test('says what it found', () => {
    const r = checkCover(complete, 'Artist Name');
    expect(msg(r, 'grade')).toBe('Crisp Winter at 60%.');
    expect(msg(r, 'fill')).toContain('#0B85F7');
    expect(msg(r, 'name')).toBe('"Artist Name" in Chuck, 200 pt.');
  });
});

describe('the half-finished cover', () => {
  const r = checkCover(half, 'Duskwave');
  test('passes the canvas and cut-out only: 2 of 9', () => {
    expect(passedCount(r)).toBe(2);
    expect(coverScore(r)).toBe(22);
  });
  test('names the exact blend mode and the missing clip in one fix', () => {
    expect(msg(r, 'blend')).toMatch(/"neon" is set to Subtract: change it to Screen/);
    expect(msg(r, 'blend')).toMatch(/Create Clipping Mask/);
  });
  test('the name, colour and stroke checks point at adding the name first', () => {
    expect(msg(r, 'name')).toMatch(/Duskwave/);
    expect(msg(r, 'colour')).toMatch(/Add the name first/);
  });
});

describe('each check catches its own mistake', () => {
  const clean = edit(complete, p => { p.layers = p.layers.filter(l => l.name !== 'Lorem Ipsum'); });
  const fails = (p, artist = 'Artist Name') => checkCover(p, artist).filter(r => !r.ok).map(r => r.id);

  test('canvas: not square, or tiny', () => {
    expect(fails(edit(clean, p => { p.width = 2480; p.height = 3508; }))).toEqual(['canvas']);
    expect(fails(edit(clean, p => { p.width = p.height = 500; }))).toEqual(['canvas']);
  });
  test('cut-out: no mask, mask switched off, a mask that hides nothing or everything', () => {
    expect(fails(edit(clean, (p, L) => { L('AI_Duskwave_studio').mask = null; }))).toContain('cutout');
    expect(fails(edit(clean, (p, L) => { L('AI_Duskwave_studio').mask.disabled = true; }))).toEqual(['cutout']);
    expect(fails(edit(clean, (p, L) => { L('AI_Duskwave_studio').mask.shown = 1; }))).toEqual(['cutout']);
    expect(fails(edit(clean, (p, L) => { L('AI_Duskwave_studio').mask.shown = 0; }))).toEqual(['cutout']);
  });
  test('fill: above the artist covers them', () => {
    const p = edit(clean, p => { const f = p.layers.splice(p.layers.findIndex(l => l.name === 'Color Fill 1'), 1)[0]; p.layers.unshift(f); });
    expect(fails(p)).toEqual(['fill']);
    expect(msg(checkCover(p, 'Artist Name'), 'fill')).toMatch(/covers them/);
  });
  test('blend: Normal, or clipped to the wrong layer', () => {
    expect(fails(edit(clean, (p, L) => { L('neon').blend = 'norm'; L('neon').blendName = 'Normal'; }))).toEqual(['blend']);
    expect(fails(edit(clean, (p, L) => { L('neon').clippedTo = 'Background'; }))).toEqual(['blend']);
  });
  test('name: different words, unless the artist box is changed to match', () => {
    expect(fails(clean, 'Nova Rae')).toEqual(['name']);
    expect(fails(clean, '')).toEqual([]);                // no artist saved on this PC: any real text
    expect(fails(clean, 'artist   name!')).toEqual([]);  // case, spaces and punctuation don't matter
  });
  test('colour: the default black', () => {
    expect(fails(edit(clean, (p, L) => { L('Artist Name').text.colors = [{ r: 0, g: 0, b: 0 }]; }))).toEqual(['colour']);
  });
  test('stroke: none on the name', () => {
    expect(fails(edit(clean, (p, L) => { L('Artist Name').effects = {}; }))).toEqual(['stroke']);
  });
  test('grade: missing, no preset, under the artist, or at 0%', () => {
    expect(fails(edit(clean, p => { p.layers = p.layers.filter(l => l.kind !== 'adjustment'); }))).toEqual(['grade']);
    expect(fails(edit(clean, (p, L) => { L('Color Lookup 1').adjustment.preset = null; }))).toEqual(['grade']);
    expect(fails(edit(clean, (p, L) => { L('Color Lookup 1').opacity = 0; }))).toEqual(['grade']);
    const under = edit(clean, p => { const g = p.layers.shift(); p.layers.splice(p.layers.length - 1, 0, g); });
    expect(fails(under)).toEqual(['grade']);
  });
  test('tidy: an empty text layer', () => {
    const p = edit(clean, (p, L) => { const t = structuredClone(L('Artist Name')); t.name = 'Layer 3'; t.text.value = ''; p.layers.unshift(t); });
    expect(fails(p)).toEqual(['tidy']);
  });
});

describe('finding the artist and the name', () => {
  test('the artist is the masked picture layer', () => {
    expect(artistLayer(complete.layers).name).toBe('AI_Duskwave_studio');
  });
  test('Lorem Ipsum is never taken for the name', () => {
    expect(nameLayer(half.layers, '')).toBe(null);
  });
});

test('the score never goes down', () => {
  expect(bestScore(89, 22)).toBe(89);
  expect(bestScore(22, 89)).toBe(89);
  expect(bestScore(undefined, 44)).toBe(44);
});

test("the file's facts, for the teacher", () => {
  expect(fileFacts(complete)).toEqual({ made: '2026-12-07T13:08:25Z', saved: '2026-12-09T12:33:29Z', id: 'aaf4b251-ad75-4846-911f-ba30f14459aa', app: 'Adobe Photoshop 25.7 (Windows)' });
});
