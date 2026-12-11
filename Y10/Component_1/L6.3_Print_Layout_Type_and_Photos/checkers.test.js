import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, CHOICES, WRITING, SPOTS, HOTSPOTS, markSort, markChoices, markWriting, markSpot, markSpotFlags,
  markHotspot, zoneAt, hotspotDataProblems, allCorrect, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf,
} from './checkers.js';

const html = readFileSync(new URL('./1_Print_Layout_Type_and_Photos.html', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) > optLen(opts, k));
const idx = key => TASKS.findIndex(t => t.key === key);
const centre = box => [box[0] + box[2] / 2, box[1] + box[3] / 2];

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  Print: Layout, Type and Photos');
    expect(html).toContain("const ACTIVITY_TITLE = 'Print: Layout, Type and Photos';");
    expect(html).toContain("const STORAGE_KEY    = 'y10_l6_3_print_layout_type_photos';");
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

  test('every picture is inlined, and the page stays under 1 MB', () => {
    const keys = [...HOTSPOTS.layout.pics.map(p => p.img), ...Object.values(CHOICES.type).map(c => c.img).filter(Boolean), 'astro'];
    for (const k of new Set(keys)) expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/(jpeg|png);base64,`));
    expect(html.length).toBeLessThan(1_000_000);
  });
});

describe('parts', () => {
  test('each part opens with its word (any case) or the teacher word, and every part ends with a challenge', () => {
    expect(unlockedBy(UNLOCK[2])).toBe(2);
    expect(unlockedBy(' BEAM ')).toBe(2);
    expect(unlockedBy(UNLOCK[3])).toBe(3);
    expect(unlockedBy('outwood')).toBe(3);
    expect(unlockedBy('serif')).toBe(0);
    for (const p of [1, 2, 3]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    for (const k of ['warm', 'layout', 'balance']) expect(partOf(idx(k)), k).toBe(1);
    for (const k of ['type', 'typedet']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['log', 'moods', 'third']) expect(partOf(idx(k)), k).toBe(3);
  });
  test('Part 1 never uses the Part 2 and 3 terms before they are taught', () => {
    expect(JSON.stringify([SORTS.warm, HOTSPOTS.layout, WRITING.balance]))
      .not.toMatch(/serif|typeface|\bfonts?\b|letter spacing|line height|readab|depth of field|lighting|filter|saturation|\blayers?\b/i);
  });
  test('Part 2 never uses the Part 3 editing terms', () => {
    expect(JSON.stringify([CHOICES.type, WRITING.typedet])).not.toMatch(/filter|saturation|adjustment|tracking|leading|distort/i);
  });
});

describe('warm-up (sort)', () => {
  test('two cards a box; right answers pass and a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin), bin).toHaveLength(2);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, w1: 'pr' }).w1).toBe(false);
  });
  test('no card names its own rule', () => {
    for (const it of SORTS.warm.items) expect(it.label, it.id).not.toMatch(/align|contrast|white space|proximity|empty|grouped/i);
  });
});

describe('Task 1: read the layout (hotspot)', () => {
  const hs = HOTSPOTS.layout;
  test('the data has no mistakes, and each picture has at least three pins', () => {
    expect(hotspotDataProblems(hs)).toEqual([]);
    for (const p of hs.pics) expect(p.finds.length, p.id).toBeGreaterThanOrEqual(3);
  });
  test('a click in the middle of any right zone counts', () => {
    for (const p of hs.pics) for (const f of p.finds) for (const z of f.ok)
      expect(f.ok, `${f.id} ${z}`).toContain(zoneAt(p, ...centre(p.zones[z].box)));
  });
  test('the four layout rules are all asked for', () => {
    const qs = hs.pics.flatMap(p => p.finds.map(f => f.q)).join(' ');
    for (const t of ['Alignment', 'Proximity', 'Contrast', 'White space']) expect(qs).toContain(t);
  });
  test('right pins pass; a pin in the wrong zone or off every zone fails', () => {
    const right = Object.fromEntries(hs.pics.flatMap(p => p.finds.map(f => [f.id, f.ok[0]])));
    expect(allCorrect(markHotspot('layout', right))).toBe(true);
    expect(markHotspot('layout', { ...right, h_white: 'title' }).h_white).toBe(false);
    expect(markHotspot('layout', { ...right, h_prox: 'miss' }).h_prox).toBe(false);
  });
  test('the MOTD cover lines count for alignment, not the masthead; the Elio sky for white space, not the beam', () => {
    const [motd, elio] = hs.pics;
    expect(zoneAt(motd, 20, 42)).toBe('list');
    expect(zoneAt(motd, 20, 15)).toBe('masthead');
    expect(zoneAt(motd, 90, 95)).toBe('price');
    expect(zoneAt(elio, 20, 15)).toBe('sky');
    expect(zoneAt(elio, 85, 10)).toBe('beam');
    expect(zoneAt(elio, 50, 80)).toBe('title');
  });
});

describe('Task 2: type and photos (choice)', () => {
  const qs = Object.entries(CHOICES.type);
  test('four options each, holding the answer', () => {
    for (const [id, c] of qs) {
      expect(c.opts, id).toHaveLength(4);
      expect(c.opts.map(o => o[0]), id).toContain(c.a);
      expect(new Set(c.opts.map(o => o[0])).size, id).toBe(4);
    }
  });
  test('the right answer is the longest option in under half the questions', () => {
    const longest = qs.filter(([, c]) => rightIsLongest(c.opts, c.a)).map(([id]) => id);
    expect(longest.length * 2, longest.join(', ')).toBeLessThan(qs.length);
  });
  test('the right answers sit in different places, not always first', () => {
    const places = qs.map(([, c]) => c.opts.findIndex(o => o[0] === c.a));
    expect(new Set(places).size).toBeGreaterThanOrEqual(3);
  });
  test('every picture has alt text and a credit', () => {
    for (const [id, c] of qs.filter(([, c]) => c.img)) {
      expect(c.alt, id).toBeTruthy();
      expect(c.credit, id).toBeTruthy();
    }
  });
  test('right answers pass and a wrong one fails', () => {
    const right = Object.fromEntries(qs.map(([id, c]) => [id, c.a]));
    expect(allCorrect(markChoices('type', right))).toBe(true);
    expect(markChoices('type', { ...right, q1: 'c' }).q1).toBe(false);
    expect(markChoices('type', { ...right, q8: 'd' }).q8).toBe(false);
  });
});

describe('Task 3: check the edit log (spot)', () => {
  const sp = SPOTS.log;
  const slips = sp.parts.filter(p => p.fix);
  test('three slips among eight lines; each fix has three options of a similar length', () => {
    expect(sp.parts).toHaveLength(8);
    expect(slips).toHaveLength(3);
    for (const p of slips) {
      expect(p.fix.opts, p.id).toHaveLength(3);
      expect(p.fix.opts.map(o => o[0]), p.id).toContain(p.fix.a);
      const lens = p.fix.opts.map(o => o[1].length);
      expect(Math.max(...lens) - Math.min(...lens), p.id).toBeLessThanOrEqual(12);
      expect(rightIsLongest(p.fix.opts, p.fix.a), p.id).toBe(false);
    }
  });
  test('flagging exactly the slips, then the right fixes, passes; flagging a right line fails', () => {
    const flags = Object.fromEntries(slips.map(p => [p.id, true]));
    expect(allCorrect(markSpotFlags('log', flags))).toBe(true);
    expect(markSpotFlags('log', { ...flags, l1: true }).l1).toBe(false);
    const all = { ...flags, ...Object.fromEntries(slips.map(p => [p.id + '_fix', p.fix.a])) };
    expect(allCorrect(markSpot('log', all))).toBe(true);
    expect(markSpot('log', { ...all, l3_fix: 'lead' }).l3_fix).toBe(false);
  });
});

describe('writing', () => {
  const good = {
    m0: 'Lift Off',
    m1: 'In the calm version the masthead is a thin serif font with wide letter spacing, but the exciting one is a bold sans serif at a bigger font size.',
    m2: 'In the exciting version I raised the contrast and the saturation so the colours shout, and the zoom filter makes it feel fast and loud.',
    m3: 'In both versions the cover lines keep the same left alignment and the white space above his head, and the shallow depth of field keeps him sharp.',
  };
  test('answers that use a word from each bank pass', () => {
    expect(allCorrect(markWriting('moods', good))).toBe(true);
  });
  test('an answer missing a bank word fails', () => {
    const m2 = 'In the exciting version I raised the contrast and made everything much brighter so it really stands out on the shelf.';
    expect(markWriting('moods', { ...good, m2 }).m2).toBe(false);
  });
  test('the Task 4 boxes use every Part 1 and Part 2 spec term between them', () => {
    const words = WRITING.moods.flatMap(w => (w.words || []).flat()).join(' ');
    for (const t of ['alignment', 'white space', 'proximity', 'serif', 'sans serif', 'font size', 'letter spacing', 'line height', 'depth of field', 'lighting', 'filter', 'contrast'])
      expect(words, t).toContain(t);
  });
  test('the typography detective needs two different products', () => {
    expect(markWriting('typedet', { d0: 'The Times', d1: 'The Times', d2: 'x' }).d1).toBe(false);
  });
});

describe('glossary', () => {
  test('short meanings, whole-word patterns that compile, and the ISYS facts worded as on the slides', () => {
    for (const [p, m] of GLOSSARY) {
      expect(() => new RegExp(p, 'i'), p).not.toThrow();
      expect(p, p).not.toMatch(/\((?!\?:)/);
      expect(m.length, p).toBeLessThanOrEqual(80);
    }
    expect(glossaryDef('serif')).toContain('Small feet on letters');
    expect(glossaryDef('white space')).toBe('Empty on purpose');
    expect(glossaryDef('depth of field')).toContain('How much is sharp');
    expect(glossaryDef('sans serif')).toContain('no feet');
  });
});
