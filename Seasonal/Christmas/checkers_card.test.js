import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { readPsd } from '../../psd-reader.js';
import { CHECKS, STAR_CHECKS, checkCard, cardScore, bestScore, passedCount } from './checkers_card.js';

// Made-up layer lists in psd-reader's shape (top of the Layers panel first), plus two cut-down real school files.
const pic = (name, o = {}) => ({ name, kind: 'smart', blend: 'norm', blendName: 'Normal', clipped: false, hidden: false, mask: null, effects: {}, opacity: 100, offCanvas: false, ...o });
const text = (value, o = {}) => ({ name: value, kind: 'text', blend: 'norm', clipped: false, hidden: false, mask: null, effects: {}, opacity: 100, offCanvas: false,
  text: { value, fonts: ['Fredoka'], sizes: [72], colors: [{ r: 200, g: 30, b: 50 }] }, ...o });
const bg = { name: 'Background', kind: 'pixel', blend: 'norm', clipped: false, hidden: false, mask: null, effects: {}, opacity: 100 };
const masked = o => pic('Subject_Robin', { mask: { shown: 0.3, disabled: false }, ...o });
const snow = o => pic('Snow', { blend: 'scrn', blendName: 'Screen', ...o });
const grade = o => ({ name: 'Color Lookup 1', kind: 'adjustment', blend: 'norm', clipped: false, hidden: false, effects: {}, opacity: 100,
  adjustment: { type: 'colorLookup', preset: 'Candlelight' }, ...o });
const psd = layers => ({ width: 1500, height: 2100, layers, xmp: {} });
const byId = rs => Object.fromEntries(rs.map(r => [r.id, r]));
const fixture = name => { const b = readFileSync(new URL(`../../tests/fixtures/psd/${name}`, import.meta.url)); return readPsd(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

describe('a finished card', () => {
  test('words, snow on Screen, a masked animal: 5 of 5', () => {
    const { core } = checkCard(psd([text('Merry Christmas'), snow(), masked(), bg]));
    expect(core.map(r => r.ok)).toEqual(CHECKS.map(() => true));
    expect(cardScore(core)).toBe(100);
  });
  test('snow above the words is fine too, and any message counts', () => {
    const { core } = checkCard(psd([snow(), text('Happy Holidays'), masked(), bg]));
    expect(passedCount(core)).toBe(5);
  });
  test('the ★ checks: stroke, a grade on top, glitter clipped to the words, snow behind the animal too', () => {
    const words = text('Merry Christmas', { effects: { stroke: { size: 5 } } });
    const { core, star } = checkCard(psd([grade(), pic('Glitter', { clipped: true, clippedTo: 'Merry Christmas' }), words, snow({ opacity: 40 }), masked(), snow(), bg]));
    expect(passedCount(core)).toBe(5);
    expect(star.map(r => r.ok)).toEqual(STAR_CHECKS.map(() => true));
  });
});

describe('each check names the fix', () => {
  test('no animal', () => {
    const r = byId(checkCard(psd([text('Merry Christmas'), bg])).core);
    expect(r.cutout.ok).toBe(false);
    expect(r.cutout.msg).toMatch(/Place Embedded/);
    expect(r.snow.ok).toBe(false);
  });
  test('an animal with no mask, or a mask that hides nothing', () => {
    expect(byId(checkCard(psd([snow(), pic('Subject_Dog'), bg])).core).cutout.msg).toMatch(/Select › Subject.*layer mask/);
    expect(byId(checkCard(psd([snow(), masked({ mask: { shown: 0.99, disabled: false } }), bg])).core).cutout.msg).toMatch(/hides almost nothing/);
    expect(byId(checkCard(psd([snow(), masked({ mask: { shown: 0.3, disabled: true } }), bg])).core).cutout.msg).toMatch(/switched off/);
  });
  test('snow left on Normal', () => {
    const r = byId(checkCard(psd([text('Merry Christmas'), snow({ blend: 'norm', blendName: 'Normal' }), masked(), bg])).core);
    expect(r.snow.ok).toBe(false);
    expect(r.snow.msg).toMatch(/Normal: change it to Screen/);
  });
  test('snow under the animal, still on Normal (on Screen it would pass: see ★ Depth)', () => {
    const r = byId(checkCard(psd([text('Merry Christmas'), masked(), pic('Snow'), bg])).core);
    expect(r.snow.ok).toBe(false);
    expect(r.snow.msg).toMatch(/Drag it to the top/);
  });
  test('snow clipped to the animal only falls on it', () => {
    const r = byId(checkCard(psd([text('Merry Christmas'), snow({ clipped: true, clippedTo: 'Subject_Robin' }), masked(), bg])).core);
    expect(r.snow.ok).toBe(false);
    expect(r.snow.msg).toMatch(/Release Clipping Mask/);
  });
  test('no words, black words, Lorem Ipsum left beside the card', () => {
    expect(byId(checkCard(psd([snow(), masked(), bg])).core).words.ok).toBe(false);
    expect(byId(checkCard(psd([text('Merry Christmas', { text: { value: 'Merry Christmas', fonts: [], sizes: [60], colors: [{ r: 0, g: 0, b: 0 }] } }), snow(), masked(), bg])).core).colour.msg).toMatch(/default black/);
    const stray = byId(checkCard(psd([text('Lorem Ipsum', { offCanvas: true }), text('Merry Christmas'), snow(), masked(), bg])).core);
    expect(stray.words.ok).toBe(true);
    expect(stray.tidy.ok).toBe(false);
    expect(stray.tidy.msg).toMatch(/outside the picture/);
  });
  test('only Lorem Ipsum is not words', () => {
    expect(byId(checkCard(psd([text('Lorem Ipsum'), snow(), masked(), bg])).core).words.ok).toBe(false);
  });
  test('★ glitter not clipped, a grade under the animal, no stroke', () => {
    const s = byId(checkCard(psd([pic('Glitter'), text('Merry Christmas'), snow(), masked(), grade(), bg])).star);
    expect(s.inside.msg).toMatch(/covers the whole card.*Create Clipping Mask/);
    expect(s.grade.msg).toMatch(/under your animal/);
    expect(s.stroke.msg).toMatch(/Stroke/);
  });
  test('glitter clipped to the words is not mistaken for snow', () => {
    const r = byId(checkCard(psd([pic('Glitter', { clipped: true, clippedTo: 'Merry Christmas' }), text('Merry Christmas'), masked(), bg])).core);
    expect(r.snow.ok).toBe(false);
  });
});

describe('real school files (Y9 L1 covers)', () => {
  test('a finished L1 cover: masked artist, but its texture is clipped to them, and a stray Lorem Ipsum', () => {
    const r = byId(checkCard(fixture('cover_complete.psd')).core);
    expect(r.cutout.ok).toBe(true);
    expect(r.snow.ok).toBe(false);
    expect(r.snow.msg).toMatch(/clipped/);
    expect(r.words.ok).toBe(true);
    expect(r.colour.ok).toBe(true);
    expect(r.tidy.ok).toBe(false);
  });
  test('a half-done L1 cover: the texture is on the wrong blend mode', () => {
    const r = byId(checkCard(fixture('cover_half.psd')).core);
    expect(r.cutout.ok).toBe(true);
    expect(r.snow.msg).toMatch(/change it to Screen/);
    expect(r.words.ok).toBe(false);
  });
});

test('the best score never goes down', () => {
  expect(bestScore(80, 40)).toBe(80);
  expect(bestScore(undefined, 40)).toBe(40);
});

describe('★ Depth: snow in front and behind', () => {
  test('front and behind passes, and says the front opacity', () => {
    const d = byId(checkCard(psd([text('Merry Christmas'), snow({ opacity: 40 }), masked(), snow(), bg])).star).depth;
    expect(d.ok).toBe(true);
    expect(d.msg).toMatch(/40%/);
  });
  test('front at 100% still passes, with a tip to soften it', () => {
    const d = byId(checkCard(psd([text('Merry Christmas'), snow(), masked(), snow(), bg])).star).depth;
    expect(d.ok).toBe(true);
    expect(d.msg).toMatch(/Opacity/);
  });
  test('snow only in front: place a second one above the Background', () => {
    const d = byId(checkCard(psd([text('Merry Christmas'), snow(), masked(), bg])).star).depth;
    expect(d.ok).toBe(false);
    expect(d.msg).toMatch(/Background layer/);
  });
  test('snow only behind: the core snow check still passes, the ★ asks for snow in front', () => {
    const r = checkCard(psd([text('Merry Christmas'), masked(), snow(), bg]));
    expect(byId(r.core).snow.ok).toBe(true);
    expect(byId(r.star).depth.ok).toBe(false);
    expect(byId(r.star).depth.msg).toMatch(/behind/);
  });
  test('a Normal picture under the animal is not snow behind it', () => {
    const r = checkCard(psd([text('Merry Christmas'), masked(), pic('Snow'), bg]));
    expect(byId(r.core).snow.ok).toBe(false);
    expect(byId(r.star).depth.ok).toBe(false);
  });
});
