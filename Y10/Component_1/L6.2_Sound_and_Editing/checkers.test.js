import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, CHOICES, WRITING, REVEALS, ORDERS, markSort, markChoices, markWriting, markReveal, markOrder,
  orderAnswer, orderDataProblems, orderStart, orderHints, allCorrect, calcScore, cooldownSeconds, GLOSSARY, glossaryDef,
  UNLOCK, unlockedBy, partOf, seededRandom,
} from './checkers.js';

const html = readFileSync(new URL('./1_Sound_and_Editing.html', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) > optLen(opts, k));
const idx = key => TASKS.findIndex(t => t.key === key);
const CLIPS = { shrek: '1X-3cHu3SXItoNJljxMF-rdHfSp7iVp2Q', up: '1SZF1qPCM6yAHHzIIPXs3iZSoI5pFaJjp', piper: '1ndMdICwwsQ81WQBG6YDA1svkyRyQPYVe' };

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  Sound and Editing');
    expect(html).toContain("const ACTIVITY_TITLE = 'Sound and Editing';");
    expect(html).toContain("const STORAGE_KEY    = 'y10_l6_2_sound_and_editing';");
    expect(html).toMatch(/class="tab support active" data-idx="5"/);
    expect(html).toMatch(/class="panel active" id="panel-5"/);
    for (let i = 0; i < TASK_COUNT; i++) {
      expect(html, `tab ${i}`).toContain(`data-idx="${i}"`);
      expect(html, `panel ${i}`).toContain(`id="panel-${i}"`);
      if (TASKS[i].kind !== 'reveal') expect(html, `button ${i}`).toContain(`id="check-${i}"`);
    }
    expect(html).not.toMatch(/FILL IN|TODO/);
  });

  test('no two core tabs in a row use the same kind, and at most one core sort', () => {
    const core = TASKS.filter(t => !t.level);
    for (let i = 1; i < core.length; i++) expect(core[i].kind, core[i].key).not.toBe(core[i - 1].kind);
    expect(core.filter(t => t.kind === 'sort').length).toBeLessThanOrEqual(1);
  });

  test('every Piper still is inlined, and the page stays under 1 MB', () => {
    const keys = ORDERS.edit.lists.flatMap(l => l.items.map(it => it.img));
    expect(keys).toHaveLength(5);
    for (const k of keys) expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/(jpeg|png);base64,`));
    expect(html.length).toBeLessThan(1_000_000);
  });

  test('the three clips are embedded with their Open in Drive links, and the sound kit links to Drive', () => {
    for (const id of Object.values(CLIPS)) {
      expect(html, id).toContain(`drive.google.com/file/d/${id}/preview?t=0`);
      expect(html, id).toContain(`drive.google.com/file/d/${id}/view?t=0`);
    }
    expect(html.match(/<ul class="kit">[\s\S]*?<\/ul>/)[0].match(/drive\.google\.com\/file\/d\/[\w-]+\/view/g)).toHaveLength(8);
  });
});

describe('parts', () => {
  test('each part opens with its word (any case) or the teacher word, and every part ends with a challenge', () => {
    expect(unlockedBy(UNLOCK[2])).toBe(2);
    expect(unlockedBy(' OGRE ')).toBe(2);
    expect(unlockedBy(UNLOCK[3])).toBe(3);
    expect(unlockedBy('outwood')).toBe(3);
    expect(unlockedBy('foley')).toBe(0);
    for (const p of [1, 2, 3]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    for (const k of ['warm', 'kinds', 'foley', 'hunt']) expect(partOf(idx(k)), k).toBe(1);
    for (const k of ['edit', 'pace', 'montage']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['resound', 'swap']) expect(partOf(idx(k)), k).toBe(3);
  });
  test('Part 1 never uses the Part 2 terms before they are taught', () => {
    expect(JSON.stringify([CHOICES.kinds, REVEALS.foley, SORTS.warm, WRITING.hunt]))
      .not.toMatch(/montage|pace|continuity|eyeline|sound bridge|silence|transition|shot reverse/i);
  });
});

describe('warm-up (sort)', () => {
  test('four cards a box; right answers pass and a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin)).toHaveLength(4);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, w3: 'n' }).w3).toBe(false);
  });
});

describe('Tasks 1 and 4 (choice)', () => {
  for (const key of ['kinds', 'pace']) {
    const qs = Object.entries(CHOICES[key]);
    test(`${key}: four options each, holding the answer`, () => {
      for (const [id, c] of qs) {
        expect(c.opts, id).toHaveLength(4);
        expect(c.opts.map(o => o[0]), id).toContain(c.a);
        expect(new Set(c.opts.map(o => o[0])).size, id).toBe(4);
      }
    });
    test(`${key}: the right answer is the longest option in under half the questions`, () => {
      const longest = qs.filter(([, c]) => rightIsLongest(c.opts, c.a)).map(([id]) => id);
      expect(longest.length * 2, longest.join(', ')).toBeLessThan(qs.length);
    });
    test(`${key}: right answers pass and a wrong one fails`, () => {
      const right = Object.fromEntries(qs.map(([id, c]) => [id, c.a]));
      expect(allCorrect(markChoices(key, right))).toBe(true);
      const [id, c] = qs[0], wrong = c.opts.find(o => o[0] !== c.a)[0];
      expect(markChoices(key, { ...right, [id]: wrong })[id]).toBe(false);
    });
  }
  test('the right answers sit in different places, not always first', () => {
    for (const key of ['kinds', 'pace']) {
      const places = Object.values(CHOICES[key]).map(c => c.opts.findIndex(o => o[0] === c.a));
      expect(new Set(places).size, key).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('Task 2: be the foley artist (reveal)', () => {
  const rv = REVEALS.foley;
  test('every round has three clues, an answer among the options and a note; the clue timer beats the cooldown', () => {
    for (const r of rv.rounds) {
      expect(r.clues.length, r.id).toBeGreaterThanOrEqual(3);
      expect(rv.opts.map(o => o[0]), r.id).toContain(r.a);
      expect(r.note, r.id).toBeTruthy();
    }
    expect(new Set(rv.rounds.map(r => r.a)).size).toBe(rv.rounds.length);
    expect(rv.opts.length).toBeGreaterThan(rv.rounds.length);
    expect(rv.auto).toBeGreaterThanOrEqual(12);   // time to read each clue (Nick, 2026-12-15)
  });
  test('no clue names the sound it makes', () => {
    for (const r of rv.rounds) expect(r.clues.join(' '), r.id).not.toMatch(/bone|hoof|hooves|horse|snow|fire|wing|bird|punch|fight|rain/i);
  });
  test('right guesses pass and a wrong one fails', () => {
    const right = Object.fromEntries(rv.rounds.map(r => [r.id, r.a]));
    expect(allCorrect(markReveal('foley', right))).toBe(true);
    expect(markReveal('foley', { ...right, f1: 'hooves' }).f1).toBe(false);
  });
});

describe('Task 3: edit the scene (order)', () => {
  const list = ORDERS.edit.lists[0];
  test('the data is sound', () => {
    expect(orderDataProblems(ORDERS.edit)).toEqual([]);
    expect(list.credit).toBeTruthy();
  });
  test('the right order passes; a swap fails', () => {
    const right = orderAnswer(list);
    expect(allCorrect(markOrder('edit', { piper: right }))).toBe(true);
    expect(allCorrect(markOrder('edit', { piper: ['e2', 'e1', ...right.slice(2)] }))).toBe(false);
  });
  test('every card shows a different shot', () => {
    expect(new Set(list.items.map(it => it.img)).size).toBe(list.items.length);
  });
  test('a misplaced card fails and gets an arrow', () => {
    const right = orderAnswer(list), wrong = ['e5', ...right.filter(id => id !== 'e5')];
    expect(markOrder('edit', { piper: wrong }).e5).toBe(false);
    expect(orderHints(list, wrong).e5).toBe('down');
  });
  test('the start order is seeded and less than half right', () => {
    const a = orderStart(list, seededRandom('piper1')), b = orderStart(list, seededRandom('piper1'));
    expect(a).toEqual(b);
    expect(Object.values(markOrder('edit', { piper: a })).filter(Boolean).length * 2).toBeLessThan(list.items.length);
  });
  test('the eyeline match note sits on the right shot', () => {
    expect(list.items.find(it => it.id === 'e4').note).toMatch(/eyeline match/i);
    expect(list.items.find(it => it.id === 'e3').note).toMatch(/reaction shot/i);
  });
});

describe('Task 5 and challenges (writing)', () => {
  const ans = {
    m1: 'The montage has a slow pace on the grass, then the ties flash past fast, so we feel the years going by.',
    r1: 'In my tense version, non-diegetic music gets louder as the wave rises, then silence just before it crashes.',
    r2: 'In my funny version, I use foley like a boing as Piper digs, and diegetic splashes when the water hits.',
    r3: 'At 0:30 the clip cuts underwater, so a sound bridge of bubbles carries on over the cut.',
    r4: 'In the tense version, the audience feels scared for Piper, but in the funny one they laugh at the comedy sounds.',
  };
  test('full answers using each bank pass', () => {
    expect(allCorrect(markWriting('resound', ans))).toBe(true);
  });
  test('an answer missing a spec word fails', () => {
    const res = markWriting('resound', { ...ans, r1: 'In my tense version, scary music gets louder and louder as the huge wave rises up.' });
    expect(res.r1).toBe(false);
  });
  test('the funny plan must not repeat the tense plan', () => {
    expect(markWriting('resound', { ...ans, r2: ans.r1 }).r2).toBe(false);
  });
  test('every writing task has prompts and every word bank is non-empty', () => {
    for (const [k, list] of Object.entries(WRITING)) for (const w of list) {
      expect(w.prompt, `${k}.${w.id}`).toBeTruthy();
      for (const bank of w.words || []) expect(bank.length, `${k}.${w.id}`).toBeGreaterThan(0);
    }
  });
});

describe('scoring and glossary', () => {
  test('five core tasks and the Warm-up count; challenge tabs never do', () => {
    const core = TASKS.map((t, i) => (t.level === 'challenge' ? -1 : i)).filter(i => i >= 0);
    expect(core).toEqual([0, 1, 2, 3, 4, 5]);
    const done = TASKS.map(t => t.level !== 'challenge'), gold = TASKS.map(() => true);
    expect(calcScore(done, gold)).toBe(100);
    expect(calcScore(done, gold.map((g, i) => i !== 2))).toBe(97);
    expect(calcScore(TASKS.map((t, i) => i < 2), gold)).toBe(33);
  });
  test('meanings are short and the spec terms are covered', () => {
    for (const [p, m] of GLOSSARY) {
      expect(m.length, p).toBeLessThanOrEqual(80);
      expect(p, p).not.toMatch(/\((?!\?:)/);
    }
    for (const w of ['diegetic', 'non-diegetic', 'foley', 'sound bridge', 'silence', 'montage', 'pace', 'continuity editing', 'eyeline match', 'shot reverse shot', 'ambient', 'voiceover', 'dissolve'])
      expect(glossaryDef(w), w).toBeTruthy();
    expect(glossaryDef('non-diegetic')).not.toBe(glossaryDef('diegetic'));
  });
});
