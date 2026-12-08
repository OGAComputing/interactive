import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, CHOICES, WRITING, FIXES, SPECTRUMS, markSort, markChoices, markWriting, markFix, fixLeft, fixDataProblems,
  markSpectrum, sortBlocker, allCorrect, calcScore, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf,
} from './checkers.js';

const html = readFileSync(new URL('./1_How_Are_We_Positioned.html', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) > optLen(opts, k));
const idx = key => TASKS.findIndex(t => t.key === key);

// Product images still to be supplied (the page shows each task without its picture until it's inlined).
// Remove each key from here once it is inlined with Y10/inline_images.py.
const PENDING_IMAGES = new Set([]);

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  How Are We Positioned?');
    expect(html).toContain("const ACTIVITY_TITLE = 'How Are We Positioned?';");
    expect(html).toContain("const STORAGE_KEY    = 'y10_l5_3_how_are_we_positioned';");
    expect(html).toMatch(/class="tab support active" data-idx="4"/);
    expect(html).toMatch(/class="panel active" id="panel-4"/);
    for (let i = 0; i < TASK_COUNT; i++) {
      expect(html, `tab ${i}`).toContain(`data-idx="${i}"`);
      expect(html, `panel ${i}`).toContain(`id="panel-${i}"`);
      expect(html, `button ${i}`).toContain(`id="check-${i}"`);
    }
    expect(html).not.toMatch(/FILL IN|TODO/);
  });

  test('no two core tabs in a row use the same kind, and at most one core sort', () => {
    const core = TASKS.filter(t => !t.level);
    for (let i = 1; i < core.length; i++) expect(core[i].kind, core[i].key).not.toBe(core[i - 1].kind);
    expect(core.filter(t => t.kind === 'sort').length).toBeLessThanOrEqual(1);
  });

  test('every image the page uses is inlined, or still on the pending list', () => {
    const keys = new Set([...html.matchAll(/data-img="([^"$]+)"/g)].map(m => m[1])
      .concat(Object.values(CHOICES.side).map(c => c.img), SPECTRUMS.teachers.items.map(it => it.img)).filter(Boolean));
    for (const k of keys) {
      if (PENDING_IMAGES.has(k)) continue;
      expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/(jpeg|png);base64,`));
    }
    for (const k of PENDING_IMAGES) expect(keys.has(k), `${k} is pending but not used`).toBe(true);
    expect(html.length).toBeLessThan(1_000_000);
  });
});

describe('parts', () => {
  test('Part 2 opens with its word (any case), the teacher word opens it, and both parts have a challenge', () => {
    expect(unlockedBy(UNLOCK[2])).toBe(2);
    expect(unlockedBy(' Chalk')).toBe(2);
    expect(unlockedBy('outwood')).toBe(2);
    expect(unlockedBy('emoji')).toBe(0);
    for (const p of [1, 2]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    for (const k of ['teachers', 'older', 'mygroup']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['side', 'cruella', 'warm', 'flip']) expect(partOf(idx(k)), k).toBe(1);
  });
  test('Part 1 never uses the Part 2 terms', () => {
    expect(JSON.stringify([CHOICES.side, FIXES.cruella, SORTS.warm, WRITING.flip])).not.toMatch(/positive|negative/i);
  });
});

describe('warm-up (sort)', () => {
  test('four cards a box; right answers pass and a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin)).toHaveLength(4);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, w_gulls: 'on' }).w_gulls).toBe(false);
  });
});

describe('Task 1: whose side are we on (choice)', () => {
  const qs = Object.entries(CHOICES.side);
  test('four options each, the answer is never the longest, and every product picture has its source', () => {
    for (const [id, c] of qs) {
      expect(c.opts, id).toHaveLength(4);
      expect(c.opts.map(o => o[0]), id).toContain(c.a);
      expect(rightIsLongest(c.opts, c.a), id).toBe(false);
      if (c.img) expect(c.alt && c.credit, id).toBeTruthy();
    }
  });
  test('right answers pass and a wrong one fails', () => {
    const right = Object.fromEntries(qs.map(([id, c]) => [id, c.a]));
    expect(allCorrect(markChoices('side', right))).toBe(true);
    expect(markChoices('side', { ...right, q_riley: 'pos' }).q_riley).toBe(false);
  });
});

describe('Task 2: Cruella, then and now (fix)', () => {
  const lines = FIXES.cruella.lines, slips = lines.filter(l => l.a !== 'keep');
  const right = Object.fromEntries(slips.map(l => [l.id, l.a]));
  test('the data has no give-aways and three slips', () => {
    expect(fixDataProblems(lines)).toEqual([]);
    expect(slips).toHaveLength(3);
    for (const l of slips) expect(rightIsLongest([...l.opts, ['now', l.text]], l.a), l.id).toBe(false);
  });
  test('the right fixes pass; a wrong fix, and a changed right line, fail', () => {
    expect(allCorrect(markFix('cruella', right))).toBe(true);
    expect(fixLeft('cruella', right)).toBe(0);
    expect(markFix('cruella', { ...right, c6: 'meet' }).c6).toBe(false);
    expect(markFix('cruella', { ...right, c1: 'cru' }).c1).toBe(false);
  });
});

describe('Task 3: teachers on screen (spectrum)', () => {
  const sp = SPECTRUMS.teachers;
  const why = { why_pos: 'It is a positive representation because Miss Honey stands up for Matilda and is always kind to her.',
    why_neg: 'It is a negative representation because Miss Trunchbull throws children and locks them in a cupboard.' };
  const right = { ...Object.fromEntries(sp.items.map(it => [it.id, it.ok[0]])), ...why };
  test('every card has a note and real zones, and both ends and the middle are used', () => {
    const zones = sp.zones.map(z => z[0]);
    for (const it of sp.items) {
      expect(it.note, it.id).toBeTruthy();
      for (const z of it.ok) expect(zones, it.id).toContain(z);
      expect(it.label, it.id).not.toMatch(/positive|negative/i);
    }
    for (const z of ['z1', 'z3', 'z5']) expect(sp.items.some(it => it.ok.includes(z)), z).toBe(true);
  });
  test('right places pass; a clear case at the wrong end fails; every card in one zone never passes', () => {
    expect(allCorrect(markSpectrum('teachers', right))).toBe(true);
    expect(markSpectrum('teachers', { ...right, t_trunch: 'z1' }).t_trunch).toBe(false);
    expect(sortBlocker(sp, {})).not.toBe('');
    for (const [z] of sp.zones) expect(sp.items.every(it => it.ok.includes(z)), z).toBe(false);
  });
});

describe('writing', () => {
  const good = {
    o_gram: 'This is a negative representation because Grampa keeps falling asleep and his own family ignore him.',
    o_carl: 'This is a more positive representation because Carl is brave, saves his friends and learns to care for Russell.',
    o_side: 'We get Carl\'s perspective, which positions us on his side because we watch his whole life first.',
    o_ident: 'A child who has lost a grandparent might identify with Carl because they miss someone too.',
    o_eff: 'They might believe the stereotype that all older people are confused, boring and not worth listening to.',
  };
  test('Task 4 takes real answers and needs each term in its box', () => {
    expect(allCorrect(markWriting('older', good))).toBe(true);
    expect(markWriting('older', { ...good, o_gram: 'Grampa keeps falling asleep in the middle of his stories and his own family ignore him.' }).o_gram).toBe(false);
    expect(markWriting('older', { ...good, o_side: 'We are on the side of Carl because we watch his whole life before the adventure starts.' }).o_side).toBe(false);
    expect(markWriting('older', { ...good, o_ident: 'A child who misses someone might feel the same as Carl because he is lonely too.' }).o_ident).toBe(false);
  });
  test('every box has a prompt, and the non-short ones a minimum length', () => {
    for (const list of Object.values(WRITING)) for (const w of list) {
      expect(w.prompt).toBeTruthy();
      if (!w.short) expect(w.minWords).toBeGreaterThanOrEqual(10);
    }
  });
});

describe('scoring', () => {
  test('challenge tabs never count; the Warm-up does; all core tasks first time is 100, with retries 80', () => {
    const done = TASKS.map(t => t.level !== 'challenge'), first = TASKS.map(() => true);
    expect(calcScore(done, first)).toBe(100);
    expect(calcScore(done, TASKS.map(() => false))).toBe(80);
    expect(calcScore(TASKS.map(t => t.level === 'challenge'), first)).toBe(0);
  });
});

describe('glossary', () => {
  test('the terms and the ISYS facts are defined, each under 80 characters', () => {
    expect(glossaryDef('positioning')).toMatch(/^Whose side we're on/);
    expect(glossaryDef('identification')).toMatch(/^Seeing yourself in someone/);
    expect(glossaryDef('positive representation')).toMatch(/^In a good light/);
    expect(glossaryDef('perspective')).toMatch(/^Whose view we get/);
    for (const [p, m] of GLOSSARY) expect(m.length, p).toBeLessThanOrEqual(80);
  });
  test('every glossary word turns up in the task content', () => {
    const text = JSON.stringify({ CHOICES, SORTS, WRITING, FIXES, SPECTRUMS }) + html.slice(html.indexOf('<body>'), html.indexOf('<!-- IMG-DATA'));
    for (const [p] of GLOSSARY) expect(new RegExp(`\\b(?:${p})\\b`, 'i').test(text), p).toBe(true);
  });
});
