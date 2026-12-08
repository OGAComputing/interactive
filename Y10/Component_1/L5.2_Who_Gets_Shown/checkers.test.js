import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, CHOICES, WRITING, SPOTS, markSort, markChoices, markWriting, markSpot, markSpotFlags,
  sortBlocker, allCorrect, calcScore, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf, usesWord,
} from './checkers.js';

const html = readFileSync(new URL('./1_Who_Gets_Shown.html', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) > optLen(opts, k));
const idx = key => TASKS.findIndex(t => t.key === key);

// Product images still to be supplied (the page shows each task without its picture until it's inlined).
// Remove each key from here once it is inlined with Y10/inline_images.py.
const PENDING_IMAGES = new Set([]);

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  Who Gets Shown?');
    expect(html).toContain("const ACTIVITY_TITLE = 'Who Gets Shown?';");
    expect(html).toContain("const STORAGE_KEY    = 'y10_l5_2_who_gets_shown';");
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
    const keys = new Set([...html.matchAll(/data-img="([^"]+)"/g)].map(m => m[1])
      .concat(Object.values(CHOICES.stereo).map(c => c.img).filter(Boolean)));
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
    expect(unlockedBy(' Emoji')).toBe(2);
    expect(unlockedBy('outwood')).toBe(2);
    expect(unlockedBy('stereotype')).toBe(0);
    for (const p of [1, 2]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    // Representation and stereotypes are Part 1; under- and misrepresentation are taught in Part 2.
    for (const k of ['kinds', 'make', 'lineup', 'ps']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['stereo', 'peach', 'warm', 'stereome']) expect(partOf(idx(k)), k).toBe(1);
  });
  test('Part 1 never uses the Part 2 terms', () => {
    const p1 = JSON.stringify([CHOICES.stereo, SPOTS.peach, SORTS.warm, WRITING.stereome]);
    expect(p1).not.toMatch(/under-represent|misrepresent/i);
  });
});

describe('warm-up: a whole group, or one person (sort)', () => {
  test('four cards a box; right answers pass and a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin)).toHaveLength(4);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, w_kai: 'group' }).w_kai).toBe(false);
  });
});

describe('Task 1: spot the stereotype (choice)', () => {
  const qs = Object.entries(CHOICES.stereo);
  test('four options each, every character question has a picture with a source, and the answer is never the longest', () => {
    for (const [id, c] of qs) {
      expect(c.opts, id).toHaveLength(4);
      expect(c.opts.map(o => o[0]), id).toContain(c.a);
      expect(rightIsLongest(c.opts, c.a), id).toBe(false);
    }
    const chars = qs.filter(([, c]) => ['jock', 'step', 'nerd', 'mad'].includes(c.a));
    expect(new Set(chars.map(([, c]) => c.a)).size).toBe(4);
    for (const [id, c] of chars) expect(c.img && c.alt && c.credit, id).toBeTruthy();
  });
  test('right answers pass and a wrong one fails; no question names its own stereotype', () => {
    const right = Object.fromEntries(qs.map(([id, c]) => [id, c.a]));
    expect(allCorrect(markChoices('stereo', right))).toBe(true);
    expect(markChoices('stereo', { ...right, q_sheldon: 'mad' }).q_sheldon).toBe(false);
    const word = { jock: /\bbrains?\b/i, step: /\bwicked\b|\bstepmother\b/i, nerd: /\bgenius\b|\bawkward\b/i, mad: /\bmad\b/i };
    for (const [id, c] of qs) if (word[c.a]) expect(c.q, id).not.toMatch(word[c.a]);
  });
});

describe('Task 2: Peach, then and now (spot)', () => {
  const sp = SPOTS.peach, slips = sp.parts.filter(p => p.fix);
  const right = Object.fromEntries(sp.parts.map(p => [p.id, !!p.fix]).concat(slips.map(p => [p.id + '_fix', p.fix.a])));
  test('three slips, each with three fixes of a similar length, and the right fix never the longest', () => {
    expect(slips).toHaveLength(3);
    for (const p of slips) {
      expect(p.fix.opts, p.id).toHaveLength(3);
      expect(p.fix.opts.map(o => o[0]), p.id).toContain(p.fix.a);
      expect(rightIsLongest(p.fix.opts, p.fix.a), p.id).toBe(false);
    }
  });
  test('the right flags and fixes pass; flagging a right sentence fails it; one slip is about the voice actor', () => {
    expect(allCorrect(markSpot('peach', right))).toBe(true);
    expect(markSpotFlags('peach', { ...right, p4: true }).p4).toBe(false);
    expect(markSpot('peach', { ...right, p3_fix: 'only' }).p3_fix).toBe(false);
    expect(slips.some(p => /Anya Taylor-Joy/.test(p.text))).toBe(true);
  });
});

describe('Task 3: stereotyped, left out or shown wrongly (sort)', () => {
  const s = SORTS.kinds, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
  test('three cards a box, a note on each, and no card names its kind', () => {
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin)).toHaveLength(3);
    for (const it of s.items) {
      expect(it.note, it.id).toBeTruthy();
      expect(it.label, it.id).not.toMatch(/stereotyp|represent|left out|false/i);
    }
  });
  test('right answers pass; a wrong card fails; Check waits until every box holds its share', () => {
    expect(allCorrect(markSort('kinds', right))).toBe(true);
    expect(markSort('kinds', { ...right, k_jaws: 'under' }).k_jaws).toBe(false);
    expect(sortBlocker(s, right)).toBe('');
    expect(sortBlocker(s, Object.fromEntries(s.items.map(it => [it.id, 'mis'])))).not.toBe('');
  });
});

describe('writing', () => {
  const good = {
    m_shown: 'The cover represents Sam Kerr and Mbappé standing side by side as equals, both smiling and wearing their kits.',
    m_left: 'Women footballers were under-represented because the Standard cover shows only Mbappé and FIFA had no women for years.',
    m_stereo: 'The stereotype is that football is only for men. The cover breaks it by putting a woman next to the biggest star.',
    m_mis: 'I think nobody is misrepresented, because both players are shown as they really are, just one is left off.',
    m_why: 'EA chose to put Kerr on the cover because more girls play now. This could make girls in the audience feel the game is for them too.',
  };
  test('Task 4 needs each spec term in its box', () => {
    expect(allCorrect(markWriting('make', good))).toBe(true);
    expect(markWriting('make', { ...good, m_left: 'Women footballers were left off the Standard cover and there were no women in FIFA for years.' }).m_left).toBe(false);
    expect(markWriting('make', { ...good, m_stereo: 'People think football is only for men. The cover changes that by putting a woman next to Mbappé.' }).m_stereo).toBe(false);
    expect(markWriting('make', { ...good, m_mis: 'Nobody is shown in a false way, because both players look the way they really do.' }).m_mis).toBe(false);
  });
  test('every spec term is identified in one core task and used by the student in another', () => {
    expect(JSON.stringify(CHOICES.stereo) + JSON.stringify(SORTS.kinds.bins)).toMatch(/Stereotype/);
    expect(JSON.stringify(SPOTS.peach)).toMatch(/representation/);
    expect(SORTS.kinds.bins.map(b => b[1])).toEqual(['Stereotype', 'Under-representation', 'Misrepresentation']);
    const banks = WRITING.make.flatMap(w => w.words || []).flat();
    for (const t of ['representation', 'stereotype', 'under-representation', 'misrepresentation'])
      expect(banks.some(b => usesWord(t, b) || usesWord(b, t)), t).toBe(true);
  });
  test('the challenges take real answers; every box has a prompt and the non-short ones a minimum length', () => {
    const st = {
      s_prod: 'Peppa Pig',
      s_what: 'It shows dads as clumsy and useless, which is a stereotype about all dads.',
      s_how: 'For example, Daddy Pig gets lost while saying he is brilliant at reading maps.',
      s_cons: 'This could make people think dads cannot look after children or a home.',
    };
    expect(allCorrect(markWriting('stereome', st))).toBe(true);
    for (const list of Object.values(WRITING)) for (const w of list) {
      expect(w.prompt).toBeTruthy();
      if (!w.short) expect(w.minWords).toBeGreaterThanOrEqual(12);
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
    for (const w of ['representation', 'stereotype', 'stereotyping', 'under-representation', 'under-represented', 'misrepresentation', 'misrepresented'])
      expect(glossaryDef(w), w).toBeTruthy();
    expect(glossaryDef('representation')).toMatch(/^A chosen version/);
    expect(glossaryDef('stereotype')).toMatch(/^A fixed, simple idea/);
    expect(glossaryDef('under-representation')).toMatch(/^Shown too little/);
    for (const [p, m] of GLOSSARY) expect(m.length, p).toBeLessThanOrEqual(80);
  });
  test('every glossary word turns up in the task content', () => {
    const text = JSON.stringify({ CHOICES, SORTS, WRITING, SPOTS }) + html.slice(html.indexOf('<body>'), html.indexOf('<!-- IMG-DATA'));
    for (const [p] of GLOSSARY) expect(new RegExp(`\\b(?:${p})\\b`, 'i').test(text), p).toBe(true);
  });
});
