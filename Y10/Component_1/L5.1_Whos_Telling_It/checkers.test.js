import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, CHOICES, WRITING, SPECTRUMS, PROFILES, markSort, markChoices, markWriting, markSpectrum, markProfile,
  sortBlocker, softIds, allCorrect, calcScore, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf,
} from './checkers.js';

const html = readFileSync(new URL('./1_Whos_Telling_It.html', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) > optLen(opts, k));
const idx = key => TASKS.findIndex(t => t.key === key);

// Product images still to be supplied (the page shows each task without its picture until it's inlined).
// Remove each key from here once it is inlined with Y10/inline_images.py.
const PENDING_IMAGES = new Set([]);

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain("title:  Who's Telling It?");
    expect(html).toContain('const ACTIVITY_TITLE = "Who\'s Telling It?";');
    expect(html).toContain("const STORAGE_KEY    = 'y10_l5_1_whos_telling_it';");
    expect(html).toMatch(/class="tab support active" data-idx="5"/);
    expect(html).toMatch(/class="panel active" id="panel-5"/);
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
      .concat(PROFILES.card.cards.map(c => c.img)));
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
    expect(unlockedBy('ADDRESS ')).toBe(2);
    expect(unlockedBy('outwood')).toBe(2);
    expect(unlockedBy('steal')).toBe(0);
    for (const p of [1, 2]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    // Characters are Part 1; point of view, theme, setting and mode of address are taught in Part 2.
    for (const k of ['address', 'card', 'words', 'voices']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['chars', 'steal', 'warm', 'stealme']) expect(partOf(idx(k)), k).toBe(1);
  });
});

describe('warm-up and Task 1: character functions (sort)', () => {
  test('the warm-up has two familiar examples per function; right answers pass, a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin)).toHaveLength(2);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, w_yoda: 'helper' }).w_yoda).toBe(false);
  });
  test('The Wild Robot: every function used, a note on every card, and no card names its function', () => {
    const s = SORTS.chars, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    expect(new Set(s.items.map(it => it.bin))).toEqual(new Set(['hero', 'villain', 'helper', 'mentor']));
    for (const it of s.items) {
      expect(it.note, it.id).toBeTruthy();
      expect(it.label, it.id).not.toMatch(/\b(hero|villain|helper|mentor)\b/i);
    }
    expect(allCorrect(markSort('chars', right))).toBe(true);
    expect(markSort('chars', { ...right, c_fink: 'villain' }).c_fink).toBe(false);
  });
  test('Check waits until every box holds its share', () => {
    const s = SORTS.chars, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    expect(sortBlocker(s, right)).toBe('');
    expect(sortBlocker(s, Object.fromEntries(s.items.map(it => [it.id, 'hero'])))).not.toBe('');
  });
});

describe('Task 2: STEAL the clues (choice)', () => {
  const qs = Object.entries(CHOICES.steal);
  test('one question per STEAL letter, four options each; the answer is the longest only where it must be', () => {
    expect(new Set(qs.map(([, c]) => c.a))).toEqual(new Set(['s', 't', 'e', 'a', 'l']));
    for (const [id, c] of qs) {
      expect(c.opts, id).toHaveLength(4);
      expect(c.opts.map(o => o[0]), id).toContain(c.a);
    }
    // The options are the five STEAL words, so "Effect on others" is always the longest: only its own question.
    expect(qs.filter(([, c]) => rightIsLongest(c.opts, c.a)).map(([id]) => id)).toEqual(['q_effect']);
  });
  test('right answers pass and a wrong one fails; no question names its own answer', () => {
    const right = Object.fromEntries(qs.map(([id, c]) => [id, c.a]));
    expect(allCorrect(markChoices('steal', right))).toBe(true);
    expect(markChoices('steal', { ...right, q_effect: 'a' }).q_effect).toBe(false);
    const word = { s: /\bspeech|says?\b/i, t: /\bthoughts?\b/i, e: /\beffect\b/i, a: /\bactions?\b/i, l: /\blooks?\b/i };
    for (const [id, c] of qs) expect(c.q.replace(/Which STEAL clue is this\?/, ''), id).not.toMatch(word[c.a]);
  });
});

describe('Task 3: formal or informal (spectrum)', () => {
  const sp = SPECTRUMS.address;
  const right = Object.fromEntries(sp.items.map(it => [it.id, it.ok[0]]));
  const why = {
    why_formal: 'BBC News uses a formal mode of address because viewers need to trust that the news is serious.',
    why_inf: 'The Sidemen are informal and joke around because their fans want to feel like mates hanging out.',
  };
  test('every zone a card accepts is a zone on the line; the news is at the formal end and the Sidemen at the other', () => {
    const zones = sp.zones.map(z => z[0]);
    for (const it of sp.items) for (const z of it.ok) expect(zones, it.id).toContain(z);
    expect(sp.items.find(it => it.id === 'a_bbc').ok).not.toContain('z4');
    expect(sp.items.find(it => it.id === 'a_sidemen').ok).not.toContain('z2');
  });
  test('right places with real reasons pass; the news at the informal end fails; the why boxes are soft', () => {
    expect(allCorrect(markSpectrum('address', { ...right, ...why }))).toBe(true);
    expect(markSpectrum('address', { ...right, ...why, a_bbc: 'z5' }).a_bbc).toBe(false);
    expect(markSpectrum('address', { ...right, why_inf: 'Because it is funny.' }).why_inf).toBe(false);
    expect(softIds(TASKS[idx('address')])).toEqual(new Set(['why_formal', 'why_inf']));
  });
});

describe('Task 4: narrative card (profile)', () => {
  const cards = PROFILES.card.cards;
  const right = Object.fromEntries(cards.flatMap(c => c.fields.map(f => [f.id, f.ok[0]])));
  test('two cards with a picture, a source, an evidence file and the four fields', () => {
    expect(cards).toHaveLength(2);
    for (const c of cards) {
      expect(c.img && c.credit && c.evidence.length >= 4, c.id).toBeTruthy();
      expect(c.fields.map(f => f.label)).toEqual(['Point of view', 'Theme', 'Setting', 'Mode of address']);
    }
  });
  test('every accepted answer is an option, one per field, and the two cards differ in every field', () => {
    for (const c of cards) for (const f of c.fields) {
      expect(f.ok, f.id).toHaveLength(1);
      expect(f.opts.map(o => o[0]), f.id).toContain(f.ok[0]);
    }
    for (let k = 0; k < 4; k++) expect(cards[0].fields[k].ok[0]).not.toBe(cards[1].fields[k].ok[0]);
  });
  test('the evidence never names the answer', () => {
    for (const c of cards) {
      const ev = c.evidence.join(' ');
      expect(ev, c.id).not.toMatch(/first person|third person|\btheme\b|\bsetting\b|\bformal\b|mode of address/i);
    }
  });
  test('a full card passes; a wrong field fails only that field', () => {
    expect(allCorrect(markProfile('card', right))).toBe(true);
    const res = markProfile('card', { ...right, s_pov: 'third' });
    expect(res.s_pov).toBe(false);
    expect(res.b_pov).toBe(true);
  });
});

describe('writing', () => {
  const good = {
    u_prod: 'Kung Fu Panda',
    u_char: 'Master Shifu is the mentor of the story. One STEAL clue is his actions: he trains Po every day until he can fight.',
    u_pov: 'Its point of view is third person, because we watch Po from outside and nobody tells it as I.',
    u_theme: 'One theme is believing in yourself. It is set in a valley in ancient China, in a kung fu palace.',
    u_mode: 'Its mode of address is informal because Po makes lots of jokes and the film is for families.',
  };
  test('Task 5 needs the spec words in every box', () => {
    expect(allCorrect(markWriting('words', good))).toBe(true);
    expect(markWriting('words', { ...good, u_pov: 'We watch Po from the outside and nobody in the film ever says I to us.' }).u_pov).toBe(false);
    expect(markWriting('words', { ...good, u_mode: 'It talks to the audience in a jokey way because it is made for families.' }).u_mode).toBe(false);
    expect(markWriting('words', { ...good, u_char: 'Master Shifu is a red panda who lives in the palace and is very strict with Po.' }).u_char).toBe(false);
  });
  test('the ★ STEAL task needs two different clues', () => {
    const steal = {
      m_who: 'Gru, Despicable Me',
      m_one: 'His looks show that he wants to seem scary, with a long black scarf.',
      m_two: 'His actions show that he is kind, because he reads the girls a bedtime story.',
      m_func: 'He is the hero because the story follows him as he changes.',
    };
    expect(allCorrect(markWriting('stealme', steal))).toBe(true);
    expect(markWriting('stealme', { ...steal, m_two: steal.m_one }).m_two).toBe(false);
  });
  test('every writing box has a prompt; the non-short ones a minimum length', () => {
    for (const list of Object.values(WRITING)) for (const w of list) {
      expect(w.prompt).toBeTruthy();
      if (!w.short) expect(w.minWords).toBeGreaterThanOrEqual(6);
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
  test('the spec terms and the ISYS facts are defined, each under 80 characters', () => {
    for (const w of ['point of view', 'POV', 'first person', 'third person', 'character function', 'characterisation', 'theme', 'setting', 'mode of address', 'direct address'])
      expect(glossaryDef(w), w).toBeTruthy();
    expect(glossaryDef('point of view')).toMatch(/^Who tells it/);
    expect(glossaryDef('mode of address')).toMatch(/^How it talks/);
    expect(glossaryDef('character function')).toMatch(/^A character's job/);
    for (const [p, m] of GLOSSARY) expect(m.length, p).toBeLessThanOrEqual(80);
  });
  test('every glossary word turns up in the task content', () => {
    const text = JSON.stringify({ CHOICES, SORTS, WRITING, SPECTRUMS, PROFILES }) + html.slice(html.indexOf('<body>'), html.indexOf('<!-- IMG-DATA'));
    for (const [p] of GLOSSARY) expect(new RegExp(`\\b(?:${p})\\b`, 'i').test(text), p).toBe(true);
  });
});
