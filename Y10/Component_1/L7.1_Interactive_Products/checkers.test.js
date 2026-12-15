import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, WRITING, REVEALS, FIXES, HOTSPOTS, markSort, markWriting, markReveal, markFix, fixLeft, fixDataProblems,
  markHotspot, zoneAt, hotspotDataProblems, allCorrect, cooldownSeconds, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf,
} from './checkers.js';

const html = readFileSync(new URL('./1_Interactive_Products.html', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) > optLen(opts, k));
const idx = key => TASKS.findIndex(t => t.key === key);
const centre = box => [box[0] + box[2] / 2, box[1] + box[3] / 2];

// Product images still to be supplied (the round shows without its picture until it's inlined).
// Remove each key from here once it is inlined with Y10/inline_images.py, and give the round its img.
const PENDING_IMAGES = new Set([]);

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  Interactive Products');
    expect(html).toContain("const ACTIVITY_TITLE = 'Interactive Products';");
    expect(html).toContain("const STORAGE_KEY    = 'y10_l7_1_interactive_products';");
    expect(html).toMatch(/class="tab support active" data-idx="4"/);
    expect(html).toMatch(/class="panel active" id="panel-4"/);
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

  test('every picture is inlined, and the page stays under 1 MB', () => {
    const keys = [...HOTSPOTS.screens.pics.map(p => p.img), ...REVEALS.play.rounds.map(r => r.img).filter(Boolean), 'goose', 'pacman'];
    for (const k of new Set(keys)) expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/(jpeg|png);base64,`));
    for (const r of REVEALS.play.rounds) expect(!!r.img || PENDING_IMAGES.has(r.id), `${r.id} has no picture`).toBe(true);
    expect(html.length).toBeLessThan(1_000_000);
  });
});

describe('parts', () => {
  test('each part opens with its word (any case) or the teacher word, and every part ends with a challenge', () => {
    expect(unlockedBy(UNLOCK[2])).toBe(2);
    expect(unlockedBy(' JoyStick ')).toBe(2);
    expect(unlockedBy(UNLOCK[3])).toBe(3);
    expect(unlockedBy('outwood')).toBe(3);
    expect(unlockedBy('goose')).toBe(0);
    for (const p of [1, 2, 3]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    for (const k of ['warm', 'screens', 'home']) expect(partOf(idx(k)), k).toBe(1);
    for (const k of ['play', 'fair']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['goose', 'critique', 'then']) expect(partOf(idx(k)), k).toBe(3);
  });
  test('Part 1 never uses the Part 2 and 3 terms before they are taught', () => {
    expect(JSON.stringify([SORTS.warm, HOTSPOTS.screens, WRITING.home]))
      .not.toMatch(/accessib|\bcontrols?\b|\brules\b|challenge|sprite|character model|texture|lighting|soundtrack|sound effect|environment|interactive object/i);
  });
  test('Part 2 never uses the Part 3 terms', () => {
    expect(JSON.stringify([REVEALS.play, WRITING.fair]))
      .not.toMatch(/sprite|character model|texture|lighting|soundtrack|sound effect|environment|interactive object|mise en/i);
  });
});

describe('warm-up (sort)', () => {
  test('two cards a box; right answers pass and a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin), bin).toHaveLength(2);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, w1: 'ui' }).w1).toBe(false);
  });
  test('no card names its own heading or the examples in its definition', () => {
    for (const it of SORTS.warm.items)
      expect(it.label, it.id).not.toMatch(/feature|interface|usab|playab|option menu|gallery|navigation|\blevels?\b|\bbuttons?\b|graphics|layout|colou?r/i);
  });
});

describe('Task 1: read the screen (hotspot)', () => {
  const hs = HOTSPOTS.screens;
  test('the data has no mistakes, and each picture has at least three pins', () => {
    expect(hotspotDataProblems(hs)).toEqual([]);
    for (const p of hs.pics) expect(p.finds.length, p.id).toBeGreaterThanOrEqual(3);
  });
  test('a click in the middle of any right zone counts', () => {
    for (const p of hs.pics) for (const f of p.finds) for (const z of f.ok)
      expect(f.ok, `${f.id} ${z}`).toContain(zoneAt(p, ...centre(p.zones[z].box)));
  });
  test('the user interface parts and the option menu are all asked for', () => {
    const qs = hs.pics.flatMap(p => p.finds.map(f => f.q)).join(' ');
    for (const t of ['Graphics', 'Colour', 'option menu', 'Interaction', 'Navigation', 'Layout', 'button']) expect(qs).toContain(t);
  });
  test('right pins pass; a pin in the wrong zone or off every zone fails', () => {
    const right = Object.fromEntries(hs.pics.flatMap(p => p.finds.map(f => [f.id, f.ok[0]])));
    expect(allCorrect(markHotspot('screens', right))).toBe(true);
    expect(markHotspot('screens', { ...right, h_menu: 'tick' }).h_menu).toBe(false);
    expect(markHotspot('screens', { ...right, h_like: 'miss' }).h_like).toBe(false);
  });
  test('nearby buttons land in their own zones', () => {
    const [sp, yt] = hs.pics;
    expect(zoneAt(sp, 50, 84)).toBe('play');
    expect(zoneAt(sp, 90, 70)).toBe('tick');
    expect(zoneAt(sp, 50, 77)).toBe('bar');
    expect(zoneAt(sp, 50, 30)).toBe('art');
    expect(zoneAt(yt, 53, 77)).toBe('like');
    expect(zoneAt(yt, 58, 77)).toBe('dislike');
    expect(zoneAt(yt, 18, 77)).toBe('subscribe');
    expect(zoneAt(yt, 50, 3)).toBe('search');
  });
});

describe('Task 2: who can play? (reveal)', () => {
  const rv = REVEALS.play;
  test('every round has three clues, an answer among the options and a note; the clue timer beats the cooldown', () => {
    for (const r of rv.rounds) {
      expect(r.clues.length, r.id).toBeGreaterThanOrEqual(3);
      expect(rv.opts.map(o => o[0]), r.id).toContain(r.a);
      expect(r.note, r.id).toBeTruthy();
    }
    expect(rv.auto).toBeGreaterThanOrEqual(12);   // time to read each clue (Nick, 2026-12-15)
  });
  test('all five parts of usability and playability come up', () => {
    for (const [k] of rv.opts) expect(rv.rounds.some(r => r.a === k), k).toBe(true);
  });
  test('the first clue never names a part', () => {
    for (const r of rv.rounds) expect(r.clues[0], r.id).not.toMatch(/accessib|navigat|control|rule|challeng/i);
  });
  test('right guesses pass and a wrong one fails', () => {
    const right = Object.fromEntries(rv.rounds.map(r => [r.id, r.a]));
    expect(allCorrect(markReveal('play', right))).toBe(true);
    expect(markReveal('play', { ...right, r_brawl: 'cha' }).r_brawl).toBe(false);
  });
});

describe('Task 3: fix the notes (fix)', () => {
  const lines = FIXES.goose.lines, slips = lines.filter(l => l.a !== 'keep');
  const right = Object.fromEntries(slips.map(l => [l.id, l.a]));
  test('the data has no give-aways and three slips', () => {
    expect(fixDataProblems(lines)).toEqual([]);
    expect(slips).toHaveLength(3);
    for (const l of slips) expect(rightIsLongest([...l.opts, ['now', l.text]], l.a), l.id).toBe(false);
  });
  test('the right fixes pass; a wrong fix, and a changed right line, fail', () => {
    expect(allCorrect(markFix('goose', right))).toBe(true);
    expect(fixLeft('goose', right)).toBe(0);
    expect(markFix('goose', { ...right, g2: 'object' }).g2).toBe(false);
    expect(markFix('goose', { ...right, g7: 'track' }).g7).toBe(false);
  });
});

describe('writing', () => {
  const good = {
    c0: 'Rocket League',
    c1: 'Apart from playing, you can open an option menu to change your car, and there is a garage that works like an image gallery of your cars.',
    c2: 'While you play, the screen shows the score and the time at the top, and the boost meter sits in the corner so the layout keeps the pitch clear.',
    c3: 'The game is easy to pick up because the controls are simple, but the challenge is huge, because flying the car takes hours to learn properly.',
    c4: 'The game world is a bright 3D environment, a huge stadium with neon lighting, and every car is a detailed character model that shines.',
    c5: 'The soundtrack is loud electronic music, and a goal horn is triggered by a game event when the ball hits the net, so everyone knows.',
  };
  test('answers that use a word from each bank pass', () => {
    expect(allCorrect(markWriting('critique', good))).toBe(true);
  });
  test('an answer missing a bank word fails', () => {
    const c5 = 'You can hear loud electronic music the whole time, and the crowd cheers very loudly whenever the ball hits the net.';
    expect(markWriting('critique', { ...good, c5 }).c5).toBe(false);
  });
  test('the Task 4 boxes use every spec area between them', () => {
    const words = WRITING.critique.flatMap(w => (w.words || []).flat()).join(' ');
    for (const t of ['option menu', 'image gallery', 'levels', 'user interface', 'buttons', 'graphics', 'layout', 'colour', 'accessibility',
      'navigation', 'controls', 'rules', 'challenge', 'sprite', 'character model', '3D environment', 'texture', 'lighting', 'interactive object',
      'soundtrack', 'sound effect', 'game event'])
      expect(words, t).toContain(t);
  });
});

describe('glossary', () => {
  test('short meanings, whole-word patterns that compile, and the spec terms all defined', () => {
    for (const [p, m] of GLOSSARY) {
      expect(() => new RegExp(p, 'i'), p).not.toThrow();
      expect(p, p).not.toMatch(/\((?!\?:)/);
      expect(m.length, p).toBeLessThanOrEqual(80);
    }
    for (const w of ['user interface', 'usability', 'playability', 'accessibility', 'navigation', 'option menu', 'sprite', 'character model',
      '3D environment', 'texture', 'lighting scheme', 'interactive object', 'soundtrack', 'sound effect', 'mise en scène'])
      expect(glossaryDef(w), w).toBeTruthy();
    expect(glossaryDef('user interface')).toContain('The screen you use');
    expect(glossaryDef('usability')).toContain('How easy');
  });
});
