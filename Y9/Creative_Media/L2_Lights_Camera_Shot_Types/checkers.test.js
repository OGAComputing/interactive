import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, CHOICES, REVEALS, SHOTS, HOTSPOTS, ORDERS, WRITING, CLIPS, PLAN_SIZE, ARTIST_KEY, ARTISTS, readArtist, artistFromEvidence, UNLOCK, GLOSSARY,
  glossaryDef, wordCount, isRealSentence, unlockedBy, partOf, planProblem, planAnswers, markReveal, markHotspot, markChoices, markOrder, markWriting,
  zoneAt, hotspotDataProblems, orderDataProblems, orderAnswer, allCorrect, calcScore, coreDone, partShare, rightShare,
} from './checkers.js';

const html = readFileSync(new URL('./1_Lights_Camera_Shot_Types.html', import.meta.url), 'utf8');
const L1 = readFileSync(new URL('../L1_What_Is_Creative_Media/checkers.js', import.meta.url), 'utf8');
const idx = key => TASKS.findIndex(t => t.key === key);

describe('page', () => {
  test('identity, and a tab and a panel for every task, opening on the warm-up', () => {
    expect(html).toContain('title:  Lights, Camera, Shot Types');
    expect(html).toContain("const ACTIVITY_TITLE = 'Lights, Camera, Shot Types';");
    expect(html).toContain("'y9cm_l2_shot_types'");
    expect(html).toMatch(/class="tab support active" data-idx="6"/);
    expect(html).toMatch(/<body>\r?\n/);
    for (let i = 0; i < TASK_COUNT; i++) {
      expect(html, `tab ${i}`).toContain(`data-idx="${i}"`);
      expect(html, `panel ${i}`).toContain(`id="panel-${i}"`);
    }
  });
  test('every picture is inlined, and the page stays under 1.7 MB (the clips move, so it is bigger than most)', () => {
    const used = [...REVEALS.name.rounds.map(r => r.img), ...HOTSPOTS.angle.pics.map(p => p.img),
      ...Object.values(CHOICES.why).map(c => c.img), ...CLIPS.map(c => 'clip_' + c.id), ...ORDERS.sizes.lists[0].items.map(i => i.img)];
    expect(new Set(used.filter(k => /^wu_/.test(k))).size).toBe(5);   // the warm-up is done from pictures
    for (const k of used) expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/`));
    expect(html.length).toBeLessThan(1_700_000);
    for (const a of ARTISTS) {
      expect(html, a.id).toContain(`'art_${a.id}': 'data:image/`);
      expect(html, a.id).toContain(`'cut_${a.id}': 'data:image/webp;`);
    }
    for (const c of CLIPS) expect(html, c.id).toContain(`'${c.id}': 'data:video/webm;`);
  });
  test('Part 2 opens with its word; Part 1 ends with a ★ to do while waiting', () => {
    expect(unlockedBy(' Action! ')).toBe(2);
    expect(unlockedBy('premiere')).toBe(0);
    expect(unlockedBy('outwood')).toBe(2);
    for (const k of ['plan', 'make', 'explain', 'closer']) expect(partOf(idx(k)), k).toBe(2);
    expect(TASKS[idx('director')].level).toBe('challenge');
    expect(partOf(idx('director'))).toBe(1);
    for (const k of ['director', 'closer']) {   // long writing, to last while the others catch up (Nick, 2026-12-16)
      expect(TASKS[idx(k)].kind, k).toBe('write');
      expect(WRITING[k].every(w => w.long), k).toBe(true);
      expect(WRITING[k].reduce((n, w) => n + w.minWords, 0), k).toBeGreaterThanOrEqual(120);
    }
    expect(Object.keys(UNLOCK)).toEqual(['2']);
  });
});

describe('Part 1', () => {
  test('name the shot: every shot type comes up, each round has three clues, and no clue names a shot type', () => {
    const { rounds } = REVEALS.name;
    expect(new Set(rounds.map(r => r.a))).toEqual(new Set(SHOTS.map(s => s[0])));
    for (const r of rounds) {
      expect(r.clues, r.id).toHaveLength(3);
      expect(r.clues.join(' '), r.id).not.toMatch(/long shot|mid shot|close-up/i);
      expect(r.credit, r.id).toBeTruthy();
    }
    expect(allCorrect(markReveal('name', Object.fromEntries(rounds.map(r => [r.id, r.a]))))).toBe(true);
  });
  test('find the angle: the data is sound, and clicks land where they should', () => {
    expect(hotspotDataProblems(HOTSPOTS.angle)).toEqual([]);
    const [low, high] = HOTSPOTS.angle.pics;
    expect(zoneAt(low, 45, 4)).toBe('sky');
    expect(zoneAt(low, 45, 24)).toBe('sky3');     // the gap beside the hair
    expect(zoneAt(low, 45, 90)).toBe('guitar');
    expect(zoneAt(low, 47, 60)).toBe('neck');
    expect(zoneAt(low, 55, 30)).toBe('face');
    expect(zoneAt(low, 80, 85)).toBe('jeans');
    expect(zoneAt(low, 10, 40)).toBe('left');
    expect(zoneAt(high, 12, 20)).toBe('alone');
    expect(zoneAt(high, 80, 80)).toBe('crowd');
    expect(zoneAt(high, 25, 60)).toBe('confetti');
    expect(allCorrect(markHotspot('angle', { a_sky: 'sky2', a_near: 'guitar', a_heads: 'crowd2', a_alone: 'alone' }))).toBe(true);
    expect(markHotspot('angle', { a_sky: 'left' }).a_sky).toBe(false);
  });
  test('questions: every answer is an option, and the right one is rarely the longest', () => {
    const all = Object.values(CHOICES).flatMap(Object.values);
    for (const c of all) expect(c.opts.map(o => o[0])).toContain(c.a);
    const len = (c, k) => c.opts.find(o => o[0] === k)[1].length;
    const longest = all.filter(c => c.opts.every(([k]) => k === c.a || len(c, c.a) > len(c, k)));
    expect(longest.length).toBeLessThan(all.length / 4);
    for (const [k, qs] of Object.entries(CHOICES))
      expect(allCorrect(markChoices(k, Object.fromEntries(Object.entries(qs).map(([id, c]) => [id, c.a]))))).toBe(true);
  });
  test('the warm-up runs from the furthest camera to the closest', () => {
    expect(orderDataProblems(ORDERS.sizes)).toEqual([]);
    const right = orderAnswer(ORDERS.sizes.lists[0]);
    expect(right).toEqual(['n_els', 'n_ls', 'n_ms', 'n_cu', 'n_ecu']);
    expect(allCorrect(markOrder('sizes', { near: right }))).toBe(true);
  });
});

describe('Part 2: the plan', () => {
  test('12 clips with their own files and ids; enough wide and close ones to choose from', () => {
    expect(CLIPS).toHaveLength(12);
    expect(new Set(CLIPS.map(c => c.file)).size).toBe(12);
    for (const size of ['wide', 'close']) expect(CLIPS.filter(c => c.size === size).length, size).toBeGreaterThanOrEqual(4);
    for (const c of CLIPS) expect(c.drive, c.id).toMatch(/^[\w-]{25,}$/);
    expect(new Set(CLIPS.map(c => c.drive)).size).toBe(12);
  });
  test('a plan needs four different clips, a wide one first and a close-up, and the artist in front of one that is not a close-up', () => {
    expect(PLAN_SIZE).toBe(4);
    expect(planProblem(['city', 'hands', 'mic', 'stage'], 'hands')).toBe('');
    expect(planProblem(['stage', 'guitar', 'dj', 'city'], 'stage')).toBe('');
    expect(planProblem([])).toMatch(/4 different/);
    expect(planProblem(undefined)).toMatch(/4 different/);
    expect(planProblem(['city', 'city', 'mic', 'stage'], 'city')).toMatch(/4 different/);
    expect(planProblem(['mic', 'city', 'drummer', 'stage'], 'city')).toMatch(/establishing/);
    expect(planProblem(['city', 'stage', 'walker', 'hands'], 'city')).toMatch(/close-up/);
    for (const at of [undefined, '', 'mic', 'walker']) expect(planProblem(['city', 'hands', 'mic', 'stage'], at), at).toMatch(/artist is missing/);
  });
  test('Check colours each clip and the artist on its own', () => {
    const mark = (ids, at) => markWriting('plan', planAnswers(ids, at));
    expect(allCorrect(mark(['city', 'hands', 'mic', 'stage'], 'stage'))).toBe(true);
    expect(mark(['mic', 'city', 'hands', 'stage'], 'mic')).toEqual({ p1: false, p2: true, p3: true, p4: true, ps: false });
    expect(mark(['city', 'stage', 'walker', 'hands'], 'city')).toEqual({ p1: true, p2: false, p3: false, p4: false, ps: true });
    expect(mark(['city', 'stage'])).toEqual({ p1: true, p2: true, p3: false, p4: false, ps: false });
  });
  test('every artist a student could have picked in Lesson 1 has a still here', () => {
    const photos = [...L1.slice(L1.indexOf('export const ARTISTS'), L1.indexOf('export const TEXTURES')).matchAll(/\{ id: '(\w+)'/g)].map(m => m[1]);
    expect(ARTISTS.map(a => a.id)).toEqual(photos);
    for (const a of ARTISTS) expect(a.drive, a.id).toMatch(/^[\w-]{25,}$/);
  });
  test('the artist is read safely from what Lesson 1 saved', () => {
    expect(readArtist({ v: 1, name: ' Midnight Static ', genre: 'rock', moods: ['dark', 'cool', 'wild'], photo: 'kairo' }))
      .toMatchObject({ id: 'kairo', name: 'Midnight Static', file: 'AI_Kairo_cutout.png', moods: ['dark', 'cool', 'wild'] });
    expect(readArtist({ photo: 'novarae' })).toMatchObject({ name: 'Nova Rae', moods: [] });
    for (const bad of [null, undefined, 'x', {}, { name: 'Zed', photo: 'nobody' }]) expect(readArtist(bad)).toBe(null);
  });
  test('the artist is found in Lesson 1\'s work evidence', () => {
    const doc = (name, photo) => `Question 1 - Written answer\r\n1 · Their name\r\nResponse\r\n${name}\r\nQuestion 2 - Written answer\r\n· Three mood words How should their music make you feel?\r\n`
      + `Response\r\nbright, fierce, moody\r\nQuestion 4 - Multiple choice\r\n· Their photo You will cut this out in Photoshop.\r\nResponse\r\n${photo}\r\n`;
    expect(artistFromEvidence(doc('Midnight Static', 'Paper Satellites Pop-punk trio, jumping')))
      .toEqual({ v: 1, name: 'Midnight Static', photo: 'papersatellites', moods: ['bright', 'fierce', 'moody'] });
    expect(artistFromEvidence(doc('(no answer entered)', 'Kairo'))).toMatchObject({ name: 'Kairo', photo: 'kairo' });
    for (const bad of [null, '', 'Response', doc('Zed', '(no answer entered)')]) expect(artistFromEvidence(bad)).toBe(null);
    const page = readFileSync(new URL('../L1_What_Is_Creative_Media/1_What_Is_Creative_Media.html', import.meta.url), 'utf8');
    for (const label of ['Their name', 'Three mood words', 'Their photo']) expect(page).toContain(`· ${label}`);
    expect(page).toContain("submitResults?.(artist, 'Y9CM Artist')");
    expect(html).toContain("ARTIST_FILE = 'Y9CM Artist'");
    const bank = [...L1.slice(L1.indexOf('export const ARTISTS'), L1.indexOf('export const TEXTURES')).matchAll(/\{ id: '\w+', name: '([^']+)'/g)].map(m => m[1]);
    expect(ARTISTS.map(a => a.name)).toEqual(bank);
  });
  test('the artist comes from Lesson 1', () => {
    expect(L1).toContain(`ARTIST_KEY = '${ARTIST_KEY}'`);
  });
  test('writing: real sentences save, a pasted copy does not', () => {
    const good = { e1: 'I started with the city because it shows us the place first.',
      e2: 'I chose a cold blue one because my artist is moody and the video feels lonely.' };
    expect(WRITING.explain.map(w => w.id)).toEqual(Object.keys(good));
    expect(allCorrect(markWriting('explain', good))).toBe(true);
    expect(markWriting('explain', { ...good, e2: good.e1 }).e2).toBe(false);
  });
});

describe('long writing', () => {
  const shots = 'Shot 1 is an extreme long shot of the empty beach at night and the singer is tiny because I want her to look alone. '
    + 'Shot 2 is a long shot of her walking to the sea and we see the whole of her body. Shot 3 is a mid shot of her and she stops and looks at the phone in her hand. '
    + 'Shot 4 is a close-up of her face because I want the audience to see that she is sad. Shot 5 is a low angle shot of her standing on the rocks '
    + 'and the camera looks up at her because she is strong again and the waves are behind her.';
  const d_shots = text => markWriting('director', { d_shots: text }).d_shots;
  test('ordinary writing that repeats "shot" and "the" passes; short, repeated or angle-free writing does not', () => {
    expect(wordCount(shots)).toBeGreaterThanOrEqual(100);
    expect(d_shots(shots)).toBe(true);
    expect(d_shots(shots.slice(0, 200))).toBe(false);
    expect(d_shots(shots.replace('a low angle shot', 'a shot'))).toBe(false);
    expect(isRealSentence('the long shot looks good '.repeat(30), 100)).toBe(false);
  });
});

describe('scoring', () => {
  const core = TASKS.map(t => !t.level || t.level === 'support'), yes = TASKS.map(() => true), no = TASKS.map(() => false);
  test('the warm-up counts; the step card and the ★s never do', () => {
    expect(core.filter(Boolean)).toHaveLength(6);
    expect(coreDone(core)).toBe(true);
    expect(calcScore(core, yes)).toBe(100);
    expect(calcScore(core, no)).toBe(80);
  });
  test('each right part of an unfinished task counts at once', () => {
    expect(rightShare({ a: true, b: false })).toBe(0.5);
    expect(partShare('name', { _best_name: 0.5 })).toBe(0.5);
    expect(calcScore(no, yes, { _best_name: 0.5 })).toBe(Math.round(80 * 0.5 / 6));
    expect(calcScore(no, yes, { _best_name: 1 })).toBe(Math.round(80 / 6));   // Try for Gold keeps a finished task's share
  });
});

test('glossary: the three new terms, short meanings', () => {
  for (const w of ['shot type', 'camera angle', 'timeline']) expect(glossaryDef(w), w).toBeTruthy();
  for (const [p, m] of GLOSSARY) { expect(p).not.toMatch(/\((?!\?:)/); expect(m.length, p).toBeLessThanOrEqual(80); }
});
