import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, CHOICES, WRITING, REVEALS, HOTSPOTS, PRODUCTS, SECTORS, SNAP, JOBS, ARTISTS, GENRES, MOOD_BANK,
  ARTIST_KEY, markSort, markChoices, markWriting, markReveal, markHotspot, allCorrect, calcScore, coreDone, sortBlocker,
  tooManyWrong, hotspotDataProblems, zoneAt, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf, seededRandom,
  suggestArtist, cleanMoods, artistProblem, artistAnswers,
} from './checkers.js';

const html = readFileSync(new URL('./1_What_Is_Creative_Media.html', import.meta.url), 'utf8');
const mtp = readFileSync(new URL('../../../Knowledge Base/project_y9_creative_media_taster_mtp.md', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) >= optLen(opts, k));

// Images still to be approved or inlined (none: Nick approved them all on 2026-12-04). Rebuild command: the IMG-DATA comment.
const PENDING_IMAGES = new Set([]);

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  What Is Creative Media?');
    expect(html).toContain("const ACTIVITY_TITLE = 'What Is Creative Media?';");
    expect(html).toContain("const STORAGE_KEY    = 'y9cm_l1_what_is_creative_media';");
    expect(html).toMatch(/class="tab support active" data-idx="6"/);
    expect(html).toMatch(/class="panel active" id="panel-6"/);
    for (let i = 0; i < TASK_COUNT; i++) {
      expect(html, `tab ${i}`).toContain(`data-idx="${i}"`);
      expect(html, `panel ${i}`).toContain(`id="panel-${i}"`);
    }
    expect(html).toMatch(/<body>\r?\n/);   // no data-year / data-topic: classroom.js sets them from the path
  });

  test('no two core tabs in a row use the same kind, and at most one core sort', () => {
    const core = TASKS.filter(t => !t.level);
    for (let i = 1; i < core.length; i++) expect(core[i].kind, core[i].key).not.toBe(core[i - 1].kind);
    expect(core.filter(t => t.kind === 'sort').length).toBeLessThanOrEqual(1);
  });

  test('every image is inlined, or still waiting on the pending list', () => {
    const used = new Set([
      ...PRODUCTS.map(p => p.img), ...Object.values(CHOICES).flatMap(Object.values).filter(c => c.img).map(c => c.img),
      ...HOTSPOTS.ps.pics.map(p => p.img), ...ARTISTS.map(a => 'art_' + a.id),
    ]);
    for (const k of used) {
      if (PENDING_IMAGES.has(k)) continue;
      expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/(jpeg|png|svg\\+xml);base64,`));
    }
    for (const k of PENDING_IMAGES) expect(used.has(k), `${k} is pending but not used`).toBe(true);
    expect(html.length).toBeLessThan(1_000_000);
  });

  test('the Photoshop drawing is inlined (it needs no approval: it was drawn for the lesson)', () => {
    expect(PENDING_IMAGES.has('pswindow')).toBe(false);
    expect(html).toMatch(/'pswindow': 'data:image\/svg\+xml;base64,/);
  });
});

describe('parts', () => {
  test('Part 2 opens with its word (any case), the teacher word opens everything, and both parts have a challenge', () => {
    expect(unlockedBy('ENCORE')).toBe(2);
    expect(unlockedBy(' encore ')).toBe(2);
    expect(unlockedBy('outwood')).toBe(2);
    expect(unlockedBy('photoshop')).toBe(0);
    const inPart = p => TASKS.map((t, i) => i).filter(i => partOf(i) === p);
    expect(inPart(1).some(i => TASKS[i].level === 'challenge')).toBe(true);
    expect(inPart(2).some(i => TASKS[i].level === 'challenge')).toBe(true);
    // Photoshop is demonstrated before Part 2, so no Photoshop task is in Part 1.
    for (const i of inPart(1)) expect(['ps', 'fixit', 'moods', 'third']).not.toContain(TASKS[i].key);
    expect(UNLOCK[2]).toBe('encore');
  });
});

describe('Task 1: sort the media', () => {
  const key = Object.fromEntries(PRODUCTS.map(p => [p.id, p.bin]));

  test('16 products, unique ids, every one in a sector, at least five per sector', () => {
    expect(PRODUCTS).toHaveLength(16);
    expect(new Set(PRODUCTS.map(p => p.id)).size).toBe(16);
    for (const [b] of SECTORS) expect(PRODUCTS.filter(p => p.bin === b).length, b).toBeGreaterThanOrEqual(5);
    for (const p of PRODUCTS) expect(p.credit, p.id).toBeTruthy();
  });

  test('kept apart from Y10 1.1\'s board and from Y10 3.2\'s Taylor Swift', () => {
    const y10 = readFileSync(new URL('../../../Y10/Component_1/L1.1_Media_Everywhere/checkers.js', import.meta.url), 'utf8');
    for (const p of PRODUCTS) expect(y10, p.label).not.toContain(`label: '${p.label}'`);
    expect(JSON.stringify(PRODUCTS)).not.toMatch(/Swift|Minecraft|Fortnite|Stranger Things|MrBeast/);
  });

  test('a right sort passes; one card in the wrong box fails just that card', () => {
    expect(allCorrect(markSort('sectors', key))).toBe(true);
    const res = markSort('sectors', { ...key, beano: 'int' });
    expect(Object.entries(res).filter(([, ok]) => !ok).map(([id]) => id)).toEqual(['beano']);
  });

  test('every card in one box cannot be checked; a mostly wrong board says how many, not which', () => {
    const all = Object.fromEntries(PRODUCTS.map(p => [p.id, 'ami']));
    expect(sortBlocker(SORTS.sectors, all)).toMatch(/Each box takes/);
    expect(sortBlocker(SORTS.sectors, {})).toMatch(/every card/);
    expect(sortBlocker(SORTS.sectors, key)).toBe('');
    const swapped = Object.fromEntries(PRODUCTS.map(p => [p.id, { ami: 'print', print: 'int', int: 'ami' }[p.bin]]));
    expect(tooManyWrong(markSort('sectors', swapped), PRODUCTS.map(p => p.id))).toBe(true);
  });

  test('the warm-up is six of the same products, two per sector, with their own ids', () => {
    expect(SNAP).toHaveLength(6);
    const items = SORTS.snap.items;
    for (const [b] of SECTORS) expect(items.filter(i => i.bin === b)).toHaveLength(2);
    for (const it of items) expect(it.id).toMatch(/^snap_/);
    expect(allCorrect(markSort('snap', Object.fromEntries(items.map(i => [i.id, i.bin]))))).toBe(true);
  });
});

describe('Task 2: who made it?', () => {
  const game = REVEALS.jobs;

  test('one round per job, three or more clues each, every product from the sort', () => {
    expect(game.rounds.map(r => r.a).sort()).toEqual(JOBS.map(j => j[0]).sort());
    for (const r of game.rounds) {
      expect(r.clues.length, r.id).toBeGreaterThanOrEqual(3);
      expect(PRODUCTS.some(p => p.img === r.img), r.id).toBe(true);
      expect(r.note, r.id).toBeTruthy();
    }
  });

  test('no clue names the job it describes', () => {
    for (const r of game.rounds) {
      const job = JOBS.find(j => j[0] === r.a)[1].toLowerCase();
      for (const c of r.clues) expect(c.toLowerCase(), r.id).not.toContain(job);
    }
  });

  test('marking: only the right job solves a round', () => {
    const right = Object.fromEntries(game.rounds.map(r => [r.id, r.a]));
    expect(allCorrect(markReveal('jobs', right))).toBe(true);
    expect(markReveal('jobs', { ...right, r_edit: 'photographer' }).r_edit).toBe(false);
  });
});

describe('Task 3: the artist', () => {
  const kairo = { name: 'Kairo', genre: 'hiphop', moods: ['dark', 'moody', 'cool'], photo: 'kairo' };

  test('the ten bank artists match the MTP table, each with a real genre, three bank moods and a studio photo', () => {
    expect(ARTISTS).toHaveLength(10);
    for (const a of ARTISTS) {
      expect(mtp, a.name).toContain(a.name);
      expect(GENRES.map(g => g[0])).toContain(a.genre);
      expect(a.moods).toHaveLength(3);
      for (const m of a.moods) expect(MOOD_BANK, `${a.id} ${m}`).toContain(m);
      expect(a.photo).toMatch(/^AI_\w+_studio\.jpg$/);
      expect(artistProblem({ ...a, photo: a.id })).toBe('');
    }
  });

  test('the shared storage key is written in the MTP, so later pages use the same one', () => {
    expect(ARTIST_KEY).toBe('oga_y9cm_artist');
    expect(mtp).toContain(ARTIST_KEY);
  });

  test('a complete artist is ready; each missing part is named', () => {
    expect(artistProblem(kairo)).toBe('');
    expect(artistProblem({ ...kairo, name: ' ' })).toMatch(/name/);
    expect(artistProblem({ ...kairo, name: 'x'.repeat(31) })).toMatch(/30/);
    expect(artistProblem({ ...kairo, genre: 'jazz' })).toMatch(/genre/);
    expect(artistProblem({ ...kairo, moods: ['dark', 'moody'] })).toMatch(/three/);
    expect(artistProblem({ ...kairo, moods: ['dark', 'Dark', 'cool'] })).toMatch(/different/);
    expect(artistProblem({ ...kairo, moods: ['dark', 'very very sad', 'cool'] })).toMatch(/one word/);
    expect(artistProblem({ ...kairo, photo: '' })).toMatch(/photo/);
  });

  test('moods are cleaned: trimmed, lower case, blanks dropped; a typed word of their own counts', () => {
    expect(cleanMoods([' Dreamy ', '', null, 'WILD'])).toEqual(['dreamy', 'wild']);
    expect(artistProblem({ ...kairo, moods: ['dark', 'nostalgic', 'cool'] })).toBe('');
  });

  test('the engine marks each part on its own, so Check colours only what is missing', () => {
    expect(allCorrect(markWriting('artist', artistAnswers(kairo)))).toBe(true);
    const res = markWriting('artist', artistAnswers({ ...kairo, moods: ['dark'] }));
    expect(res).toEqual({ a_name: true, a_genre: true, a_moods: false, a_photo: true });
    expect(WRITING.artist.map(w => w.id)).toEqual(Object.keys(artistAnswers(kairo)));
  });

  test('"Can\'t decide?" runs through all ten in a seeded order, never the same twice in a row', () => {
    const seen = new Set();
    for (let n = 0; n < 10; n++) {
      const a = suggestArtist(seededRandom('abc|artist'), n);
      expect(a.id).not.toBe(suggestArtist(seededRandom('abc|artist'), n + 1).id);
      seen.add(a.id);
    }
    expect(seen.size).toBe(10);
    expect(suggestArtist(seededRandom('abc|artist'), 3)).toEqual(suggestArtist(seededRandom('abc|artist'), 13));
  });
});

describe('Task 4: find it in Photoshop', () => {
  const pic = HOTSPOTS.ps.pics[0];

  test('the zones fit the picture and every find has a right zone', () => {
    expect(hotspotDataProblems(HOTSPOTS.ps)).toEqual([]);
    expect(pic.finds.length).toBeGreaterThanOrEqual(3);
  });

  test('a click in the middle of every zone lands in that zone', () => {
    for (const [id, z] of Object.entries(pic.zones)) {
      const [x, y, w, h] = z.box;
      expect(zoneAt(pic, x + w / 2, y + h / 2), id).toBe(id);
    }
  });

  test('the Layer menu counts for the mask and the adjustment layer (it has both), never for Type or Export', () => {
    const ok = id => pic.finds.find(f => f.id === id).ok;
    expect(ok('p_mask')).toContain('layer');
    expect(ok('p_adjust')).toContain('layer');
    expect(ok('p_type')).toEqual(['type']);
    expect(ok('p_export')).toEqual(['file']);
  });

  test('pins in the right zones pass; a pin on the canvas fails', () => {
    const right = Object.fromEntries(pic.finds.map(f => [f.id, f.ok[0]]));
    expect(allCorrect(markHotspot('ps', right))).toBe(true);
    expect(markHotspot('ps', { ...right, p_blend: 'canvas' }).p_blend).toBe(false);
  });

  test('the drawing has the zones where checkers.js says (the SVG source is 1200 × 750)', () => {
    const svg = readFileSync(new URL('../../../_presentations/Y9_Creative_Media/photoshop_window.svg', import.meta.url), 'utf8');
    expect(svg).toContain('viewBox="0 0 1200 750"');
    expect(svg).toMatch(/<text x="280" y="20">Select<\/text>/);
    expect(svg).toMatch(/<text x="46" y="20">File<\/text>/);
  });
});

describe('Task 5 and the tricky cases: questions', () => {
  const all = Object.values(CHOICES).flatMap(Object.values);

  test('every answer is one of its options, and right answers pass', () => {
    for (const [task, qs] of Object.entries(CHOICES)) {
      for (const c of Object.values(qs)) expect(c.opts.map(o => o[0])).toContain(c.a);
      const right = Object.fromEntries(Object.entries(qs).map(([id, c]) => [id, c.a]));
      expect(allCorrect(markChoices(task, right)), task).toBe(true);
    }
  });

  test('the right answer is the longest option in under a fifth of the questions', () => {
    const longest = all.filter(c => rightIsLongest(c.opts, c.a));
    expect(longest.length).toBeLessThan(all.length / 5);
  });

  test('the fix-it questions cover every step of the cover: mask, Screen, clipping, export, the second mood', () => {
    expect(Object.values(CHOICES.fixit).map(c => c.a)).toEqual(expect.arrayContaining(['mask', 'hide', 'screen', 'clip', 'jpg', 'layers', 'grade']));
  });
});

describe('writing', () => {
  test('real answers save; a copy of mood 1 in mood 2 does not', () => {
    const good = {
      m1: 'I chose Moonlight because it makes my cover feel cold and lonely at night.',
      m2: 'For mood 2 I changed the look to Crisp Warm so now it feels happy and bright.',
      m3: 'I exported a JPG because anyone can open it and Classroom shows it straight away.',
    };
    expect(allCorrect(markWriting('moods', good))).toBe(true);
    expect(markWriting('moods', { ...good, m2: good.m1 }).m2).toBe(false);
    expect(markWriting('moods', { ...good, m3: 'jpg jpg jpg jpg jpg jpg' }).m3).toBe(false);
  });
});

describe('scoring', () => {
  const core = TASKS.map((t, i) => (t.level ? -1 : i)).filter(i => i >= 0);

  test('optional tabs never count: all core done first time is 100, all core done with slips is 80', () => {
    const done = TASKS.map(t => !t.level), first = TASKS.map(() => true);
    expect(coreDone(done)).toBe(true);
    expect(calcScore(done, first)).toBe(100);
    expect(calcScore(done, TASKS.map(() => false))).toBe(80);
    expect(core).toHaveLength(6);
  });
});

describe('glossary', () => {
  test('the three new terms are defined, every meaning is short, and patterns are valid', () => {
    for (const w of ['sector', 'layer mask', 'export']) expect(glossaryDef(w), w).toBeTruthy();
    for (const [p, m] of GLOSSARY) {
      expect(() => new RegExp(p)).not.toThrow();
      expect(p).not.toMatch(/\((?!\?:)/);
      expect(m.length, p).toBeLessThanOrEqual(80);
    }
  });
});
