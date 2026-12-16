import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SECTORS, T1_REQS, T2_REQS, GLOSSARY, reqsFor, reqProblem, productProblem, isPlatform, briefDone, fill, tabDone, percent } from './checkers.js';

const html = readFileSync(new URL('./1_Choosing_Your_Media_Products.html', import.meta.url), 'utf8');
const req = id => [...T1_REQS, ...T2_REQS].find(r => r.id === id);
const GOOD = 'The robots slowly learn kindness from families living beside their workshop';
const brief = { 'brief.theme': 'technology', 'brief.audience': 'families', 'brief.m1': 'robots', 'brief.m2': 'inventions', 'brief.m3': 'phones' };

describe('page', () => {
  test('title matches and nothing is left to fill in', () => {
    expect(html).toContain('title:  Choosing Your Media Products');
    expect(html).toContain("const ACTIVITY_TITLE = 'Choosing Your Media Products';");
    expect(html).not.toMatch(/FILL IN|TODO/);
  });
  test('glossary meanings are short', () => {
    for (const [, d] of GLOSSARY) expect(d.length, d).toBeLessThanOrEqual(80);
  });
});

describe('products', () => {
  test('platforms are refused by name and by type; real products pass', () => {
    for (const p of ['YouTube', ' tiktok ', 'Netflix', 'BBC iPlayer', 'Disney+']) expect(isPlatform(p), p).toBe(true);
    for (const p of ['X-Men', 'The Social Network', 'Netflix Christmas advert']) expect(isPlatform(p), p).toBe(false);
    expect(productProblem('mi', { 'mi.name': 'Netflix', 'mi.type': 'film' })).toMatch(/platform/);
    expect(productProblem('in', { 'in.name': 'Some app', 'in.type': 'social' })).toMatch(/platform/);
    expect(productProblem('pr', { 'pr.name': 'Macbeth', 'pr.type': 'novel' })).toMatch(/novel/);
    expect(productProblem('mi', { 'mi.name': '1917', 'mi.type': 'film' })).toBe('');
    for (const s of Object.values(SECTORS)) expect(s.types.filter(t => t[2])).toHaveLength(1);
  });
  test('Task 2 needs two different products', () => {
    const a = { 'a.name': 'Wall-E', 'b.name': 'wall e', 'a.kind': 'anim', 'b.kind': 'anim' };
    expect(productProblem('a', a)).toBe('');
    expect(productProblem('b', a)).toMatch(/different/);
  });
  test('only a choice outside moving image has to be argued for', () => {
    const ids = a => reqsFor('a', a).map(r => r.id);
    expect(ids({ 'a.kind': 'live' })).not.toContain('convince');
    expect(ids({ 'a.kind': 'print' })).toContain('convince');
  });
  test('a product used again from Task 1 does not prove the theme twice', () => {
    expect(reqsFor('a', { 'mi.name': 'Wall-E', 'a.name': 'WALL-E' }).map(r => r.id)).not.toContain('fit');
    expect(reqsFor('a', { 'mi.name': 'Wall-E', 'a.name': 'Up' }).map(r => r.id)).toContain('fit');
  });
});

describe('proving a requirement', () => {
  const on = (text, id = 'fit', extra = {}) => reqProblem('mi', req(id), { ...brief, 'mi.name': 'Wall-E', ['mi.' + id]: text, ...extra });
  test('a real sentence passes; empty, short, mashed or copied ones do not', () => {
    expect(on(GOOD)).toBe('');
    expect(on('')).toMatch(/Write a sentence/);
    expect(on('It has robots')).toMatch(/5 more words/);
    expect(on('robots robots robots robots robots robots robots robots')).toMatch(/real sentence/);
    expect(on('sdf ghj klm bcd fgh jkl mnp qrt')).toMatch(/real sentence/);
    expect(on('How does Wall-E link to the theme of technology')).toMatch(/own words/);
  });
  test('the same sentence cannot prove two points, and only the later one is refused', () => {
    expect(on(GOOD, 'aud', { 'mi.fit': GOOD })).toMatch(/already used/);
    expect(on(GOOD, 'fit', { 'mi.aud': GOOD })).toBe('');
  });
  test('five different techniques are needed', () => {
    const t = text => reqProblem('a', req('tech'), { 'a.tech': text });
    expect(t('close-up\nmusic\nlighting\ncostume')).toMatch(/4 of 5/);
    expect(t('music\nmusic\nmusic\nmusic\nmusic')).toMatch(/1 of 5/);
    expect(t('close-up, music, lighting, costume, fast cuts')).toBe('');
  });
  test('questions use the theme, audience and product the student typed', () => {
    expect(fill('{name} / {theme} / {audience}', { ...brief, 'mi.name': 'Wall-E' }, 'mi')).toBe('Wall-E / the theme of technology / families');
    expect(fill('{name} / {theme} / {audience}', {}, 'mi')).toBe('this product / the theme / your audience');
  });
});

describe('progress', () => {
  test('the three theme ideas must differ from each other and from the theme', () => {
    expect(briefDone('m2', { ...brief, 'brief.m2': 'Robots' })).toBe(false);
    expect(briefDone('m1', { ...brief, 'brief.m1': 'Technology' })).toBe(false);
    expect(tabDone('brief', brief, {})).toBe(true);
  });
  test('a sentence counts only once it is ticked, and a tick only with a sentence', () => {
    const a = { ...brief, 'mi.name': 'Wall-E', 'mi.type': 'film', 'mi.fit': GOOD }, p = percent(a, {});
    expect(percent(a, { 'mi.fit': true })).toBeGreaterThan(p);
    expect(percent({ ...a, 'mi.fit': '' }, { 'mi.fit': true })).toBe(p);
  });
});
