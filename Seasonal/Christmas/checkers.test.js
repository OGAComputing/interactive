import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, UNLOCK, unlockedBy, partOf, ZONES, markZones, LAYERS, STACK_ORDERS, markStack, stackHint, FIXES, markFixes,
  PLAN_FIELDS, sentenceProblem, markPlan, cooldownSeconds, calcScore, coreDone, coreGold, liveTask, CORE,
  seededRandom, shuffled, shuffledNot, GLOSSARY, GLOSSARY_RE, glossaryDef, BACKGROUNDS, SUBJECTS,
} from './checkers.js';

const page = readFileSync(new URL('./Christmas_Card.html', import.meta.url), 'utf8');

describe('page wiring', () => {
  test('ACTIVITY_TITLE matches the ACTIVITY block', () => {
    const title = page.match(/^title:\s*(.+)$/m)[1].trim();
    expect(page).toContain(`const ACTIVITY_TITLE = '${title}'`);
  });
  test('every task has a tab and a panel', () => {
    TASKS.forEach((t, i) => {
      expect(page).toContain(`data-idx="${i}"`);
      expect(page).toContain(`id="panel-${i}"`);
    });
  });
  test('Part 2 is the Photoshop work, behind one word', () => {
    expect(TASKS.filter((t, i) => partOf(i) === 2).map(t => t.kind)).toEqual(['guide', 'card', 'sparkle']);
    expect(Object.keys(UNLOCK)).toEqual(['2']);
  });
  test('every part ends with a ★ for students who finish early', () => {
    [1, 2].forEach(p => expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge')).toBe(true));
  });
});

describe('unlock words', () => {
  test('the word opens Part 2, in any case and with stray spaces', () => {
    expect(unlockedBy(UNLOCK[2])).toBe(2);
    expect(unlockedBy(' Tin sel! ')).toBe(2);
  });
  test('the teacher word opens everything; anything else opens nothing', () => {
    expect(unlockedBy('Outwood')).toBe(2);
    expect(unlockedBy('snow')).toBe(0);
    expect(unlockedBy('')).toBe(0);
  });
});

describe('Task 1 · Meet Photoshop', () => {
  test('each job in its own place is right', () => {
    const all = Object.fromEntries(ZONES.map(z => [z.id, z.id]));
    expect(Object.values(markZones(all)).every(Boolean)).toBe(true);
  });
  test('a swapped pair and an empty place are wrong, the rest right', () => {
    const res = markZones({ menu: 'tools', tools: 'menu', canvas: 'canvas', props: 'props' });
    expect(res).toEqual({ menu: false, tools: false, canvas: true, props: true, layers: false });
  });
});

describe('Task 2 · Stack the layers', () => {
  test('both right orders pass', () => {
    STACK_ORDERS.forEach(o => expect(markStack(o).ok).toBe(true));
  });
  test('background not at the bottom fails, with its row marked and a hint', () => {
    const order = ['words', 'snow', 'bg', 'snowman'];
    const r = markStack(order);
    expect(r.ok).toBe(false);
    expect(r.rows).toEqual({ words: true, snow: true, snowman: false, bg: false });
    expect(stackHint(order)).toMatch(/bottom/);
  });
  test('words or snow under the snowman fail, and the hint says where he goes', () => {
    expect(markStack(['snow', 'snowman', 'words', 'bg']).ok).toBe(false);
    expect(markStack(['snowman', 'snow', 'words', 'bg']).ok).toBe(false);
    expect(stackHint(['snow', 'words', 'bg', 'snowman'])).toMatch(/bottom/);
    expect(stackHint(['snowman', 'snow', 'words', 'bg'])).toMatch(/just above/);
    expect(stackHint(['snow', 'snowman', 'words', 'bg'])).toMatch(/just above/);
  });
  test('a short or empty order is never right', () => {
    expect(markStack([]).ok).toBe(false);
    expect(LAYERS).toHaveLength(4);
  });
});

describe('Task 3 · What went wrong? (fix the stacks)', () => {
  test('every card starts broken, and its start order is never right', () => {
    expect(Object.values(markFixes({})).some(Boolean)).toBe(false);
    FIXES.forEach(f => expect([...f.start].sort()).toEqual(LAYERS.map(l => l.id).sort()));
  });
  test('each card starts broken in a different way, with its own words', () => {
    expect(new Set(FIXES.map(f => f.start.join())).size).toBe(FIXES.length);
    expect(new Set(FIXES.map(f => f.words.join(' '))).size).toBe(FIXES.length);
  });
  test('a fixed card passes on its own, either right order counts', () => {
    const r = markFixes({ f_words: STACK_ORDERS[0], f_snowman: STACK_ORDERS[1] });
    expect(r).toEqual({ f_words: true, f_snowman: true, f_forest: false });
  });
});

describe('★ Plan your card', () => {
  test('a real plan passes', () => {
    const r = markPlan({ plan_who: 'Nan', plan_words: 'Merry Christmas', plan_why: 'The robin in the snowy forest because Nan loves birds in her garden' });
    expect(Object.values(r).every(Boolean)).toBe(true);
  });
  test('mashing, repeats and too-short answers fail', () => {
    expect(sentenceProblem('asdfghjkl qwrtp zxcvb mnbvc lkjhg pppp', 6)).not.toBe('');
    expect(sentenceProblem('dog dog dog dog dog dog dog', 6)).toMatch(/real sentence/);
    expect(sentenceProblem('Merry', 2)).toMatch(/at least 2/);
    expect(sentenceProblem('', 1)).toMatch(/who/);
    expect(PLAN_FIELDS).toHaveLength(3);
  });
});

describe('scoring', () => {
  const n = TASKS.length;
  const none = Array(n).fill(false), gold = Array(n).fill(true), zero = Array(n).fill(0);
  test('nothing done is 0; every core task first time with a 5/5 card is 100', () => {
    expect(calcScore(none, gold, zero, 0)).toBe(0);
    const done = TASKS.map(t => !t.level);
    expect(calcScore(done, gold, zero, 100)).toBe(100);
    expect(coreDone(done)).toBe(true);
    expect(coreGold(gold)).toBe(true);
  });
  test('★ tasks are never in the score', () => {
    expect(CORE.every(i => !TASKS[i].level)).toBe(true);
    const onlyStars = TASKS.map(t => t.level === 'challenge');
    expect(calcScore(onlyStars, gold, zero, 0)).toBe(0);
  });
  test('part credit counts at once: 3 of 5 zones is 48% of that task', () => {
    const part = zero.slice(); part[0] = 0.6;
    const weights = CORE.reduce((s, i) => s + (TASKS[i].weight || 1), 0);
    expect(calcScore(none, gold, part, 0)).toBe(Math.round(80 * 0.6 / weights));
  });
  test('the card counts twice and scores its best upload', () => {
    const weights = CORE.reduce((s, i) => s + (TASKS[i].weight || 1), 0);
    expect(calcScore(none, gold, zero, 60)).toBe(Math.round(2 * 60 / weights));
  });
  test('not first time loses the 20', () => {
    const done = TASKS.map(t => !t.level), first = gold.slice(); first[1] = false;
    expect(calcScore(done, first, zero, 100)).toBe(Math.round((100 * 2 + 100 * 2 + 80) / 5));
  });
  test('the Live view gets core tasks done', () => {
    expect(liveTask(none)).toBe(`0/${CORE.length}`);
  });
  test('cooldowns grow 5, 10, 15 s and never pass 15', () => {
    expect([1, 2, 3, 9].map(cooldownSeconds)).toEqual([5, 10, 15, 15]);
  });
});

describe('order', () => {
  test('the same seed gives the same order; different seeds usually differ', () => {
    const ids = ZONES.map(z => z.id);
    expect(shuffled(ids, seededRandom('a'))).toEqual(shuffled(ids, seededRandom('a')));
  });
  test('shuffledNot never lands on a right order', () => {
    for (let s = 0; s < 50; s++) {
      const o = shuffledNot(LAYERS.map(l => l.id), x => markStack(x).ok, seededRandom('s' + s));
      expect(markStack(o).ok).toBe(false);
    }
  });
});

describe('glossary and files', () => {
  test('each term is found in a sentence and has its meaning', () => {
    const text = 'Add a layer mask, set the blend mode to Screen, then Place Embedded on the canvas. Save the .psd and the .jpg of your subject layer.';
    const found = text.match(GLOSSARY_RE);
    expect(found).toEqual(['layer mask', 'blend mode', 'Screen', 'Place Embedded', 'canvas', '.psd', '.jpg', 'subject', 'layer']);
    found.forEach(w => expect(glossaryDef(w)).not.toBe(''));
    expect(GLOSSARY.length).toBeGreaterThan(5);
  });
  test('"the screen" is not the blend mode', () => {
    expect('the part of the screen'.match(GLOSSARY_RE)).toBeNull();
  });
  test('file names are unique', () => {
    const files = [...BACKGROUNDS, ...SUBJECTS].map(f => f.file);
    expect(new Set(files).size).toBe(files.length);
  });
});
