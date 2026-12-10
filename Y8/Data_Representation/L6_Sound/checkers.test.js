import { describe, it, expect } from 'vitest';
import {
  TASK_COUNT, quantise, degrade, bitsPerSecond, tuneSamples, toneSamples, loopSamples, curveThrough, snapLevel, sampleTimes,
  LADDERS, STEP_COUNT, isExtStep, demoCaptions, headingSteps, bitcountSlip, ladderQuestion, checkLadder, shapeHint, fixHint, timesTwoSlip, workingFor, unplayed, cooldownSeconds,
  SCENARIOS, RANKS_SET, PLENARY_POOL, PLENARY_LENGTH, drawPlenary, optionOrder,
  itemAnswer, itemShown, itemWorking, checkTyped, formatHint, isNew,
  GAME_LEVELS, TYPE_TIME, gameQuestion, gameLevel, runBadges, GAME_BADGES, cleanCode,
  GLOSSARY, glossaryDef, NO_GLOSS,
} from './checkers.js';

const SEEDS = ['a1', 'k3j9x', 'zz9', 'q', 'sound', 'm7'];
const allQuestions = () => SEEDS.flatMap(seed => Object.keys(LADDERS).flatMap(t =>
  LADDERS[t].flatMap((_, st) => [0, 1, 2].map(r => ladderQuestion(t, st, seed, r)))));

// The draft of a student who listened to everything and answered q correctly.
export function rightDraft(q) {
  const d = { txt: {}, slots: { ...q.slots }, h: {}, played: {} };
  for (const [k, [a]] of Object.entries(q.want)) d.txt[k] = a;
  if (q.kind === 'plot') q.vals.forEach((v, k) => { d.h[k] = v; });
  for (let k = 0; k < (q.sounds || 0); k++) d.played[k] = true;
  return d;
}

describe('every ladder question', () => {
  it('has a right answer that passes and an empty answer that does not', () => {
    for (const q of allQuestions()) {
      const d = rightDraft(q);
      expect(shapeHint(q, d), q.kind).toBe('');
      expect(checkLadder(q, d).ok, q.kind).toBe(true);
      expect(checkLadder(q, {}).ok, q.kind).toBe(false);
      expect(workingFor(q).length).toBeGreaterThan(10);
      if (q.keep) expect(fixHint(q, {}).length, q.kind).toBeGreaterThan(10);
    }
  });
  it('is the same on reload, and a new one is different where there is another', () => {
    for (const seed of SEEDS) {
      expect(ladderQuestion(1, 1, seed, 0)).toEqual(ladderQuestion(1, 1, seed, 0));
      expect(ladderQuestion(1, 1, seed, 1).key).not.toBe(ladderQuestion(1, 1, seed, 0).key);
      expect(ladderQuestion(2, 1, seed, 1).key).not.toBe(ladderQuestion(2, 1, seed, 0).key);
    }
  });
  it('has no extensions: every step is needed to pass', () => {
    expect(Object.keys(LADDERS)).toHaveLength(TASK_COUNT - 1);
    for (const t of Object.keys(LADDERS)) LADDERS[t].forEach((_, s) => expect(isExtStep(t, s)).toBe(false));
  });
  it('listening questions get new recordings after a wrong answer, not the same ones back', () => {
    for (const t of Object.keys(LADDERS)) for (const st of LADDERS[t]) if (['rank', 'choose'].includes(st.kind)) expect(st.keep).toBeFalsy();
  });
});

describe('listening first', () => {
  it('a sound question cannot be checked until every sound has been played, and that is not a wrong answer', () => {
    for (const [t, s] of [[0, 0], [0, 1], [2, 1], [3, 5], [4, 1]]) {
      const q = ladderQuestion(t, s, 'a1');
      const d = rightDraft(q);
      d.played = { 0: true };
      expect(unplayed(q, d).length, q.kind).toBe(q.sounds - 1);
      expect(shapeHint(q, d), q.kind).toMatch(/Play every/);
    }
  });
});

describe('Task 1: sound is a wave', () => {
  it('each sound box wants the letter of the wave that sound plays', () => {
    for (const seed of SEEDS) {
      const q = ladderQuestion(0, 0, seed);
      q.order.forEach((w, k) => expect(q.slots['s' + k]).toBe('ABC'[w]));
      expect([...q.looks].sort()).toEqual([0.12, 0.45, 0.95]);
    }
  });
});

describe('Task 2: sampling', () => {
  it('heights are whole numbers 0–7, never the same twice in a row, and the curve goes through every sample', () => {
    for (const seed of SEEDS) {
      const q = ladderQuestion(1, 1, seed);
      expect(q.vals.every(v => Number.isInteger(v) && v >= 0 && v <= 7)).toBe(true);
      expect(q.vals.every((v, k) => !k || v !== q.vals[k - 1])).toBe(true);
      const pts = curveThrough(q.vals);
      q.vals.forEach((v, k) => {
        const p = pts.find(([x]) => Math.abs(x - (k + 0.5)) < 1e-9);
        expect(p?.[1]).toBeCloseTo(v, 9);
      });
    }
  });
  it('sample 1 is modelled in every step (not asked); the binary step wants 3 bits', () => {
    for (const st of [0, 1, 2]) {
      const g = ladderQuestion(1, st, 'a1');
      expect(g.given).toEqual([0]);
      expect(g.demo).toBe(true);
      expect(g.want.h0).toBeUndefined();
      expect(g.want.b0).toBeUndefined();
    }
    const p = ladderQuestion(1, 2, 'a1');
    expect(Object.keys(checkLadder(p, rightDraft(p)).results)).not.toContain('p0');
    const b = ladderQuestion(1, 1, 'a1');
    b.vals.forEach((v, k) => { if (k) expect(b.want['b' + k]).toEqual([v.toString(2).padStart(3, '0'), 'bits3']); });
    expect(shapeHint(b, { txt: { ...rightDraft(b).txt, b1: '11' } })).toMatch(/3 bits/);
  });
  it('plotting marks each sample on its own, so only the wrong ones come back', () => {
    const q = ladderQuestion(1, 2, 'a1');
    const d = rightDraft(q);
    d.h[2] = (q.vals[2] + 1) % 8;
    const r = checkLadder(q, d);
    expect(r.ok).toBe(false);
    expect(Object.entries(r.results).filter(([, ok]) => !ok).map(([k]) => k)).toEqual(['p2']);
  });
});

describe('modelling sample 1', () => {
  it('reading: one caption per move, ending on the rest; with bits, one caption per heading', () => {
    const q = ladderQuestion(1, 0, 'a1');
    const caps = demoCaptions(q);
    expect(caps).toHaveLength(6);
    expect(caps[3]).toContain(`height ${q.vals[0]}`);
    expect(caps.at(-1)).toContain('samples 2 to 8');
    const b = ladderQuestion(1, 1, 'a1');
    expect(demoCaptions(b)).toHaveLength(9);
    expect(demoCaptions(b).at(-1)).toContain(`stored as ${b.codes?.[0] ?? b.vals[0].toString(2).padStart(3, '0')}`);
  });
  it('4 2 1 steps say what fits and what is left', () => {
    expect(headingSteps(5)).toEqual(['4 fits into 5: write 1, 1 left.', "2 doesn't fit into 1: write 0.", '1 fits into 1: write 1, 0 left.']);
    expect(headingSteps(2)).toEqual(["4 doesn't fit into 2: write 0.", '2 fits into 2: write 1, 0 left.', "1 doesn't fit into 0: write 0."]);
  });
  it('plotting: the bits, their sum, the column, the dot', () => {
    const q = ladderQuestion(1, 2, 'zz9');
    const caps = demoCaptions(q);
    expect(caps).toHaveLength(5);
    expect(caps[1]).toContain(q.codes[0]);
    expect(caps[3]).toContain(`height ${q.vals[0]}`);
  });
});

describe('Task 3 and 4: sample rate and bit depth', () => {
  it('counting samples: the high rate is "closer"', () => {
    for (const seed of SEEDS) {
      const q = ladderQuestion(2, 0, seed);
      const hi = q.counts.indexOf(Math.max(...q.counts));
      expect(q.slots.close).toBe('AB'[hi]);
    }
  });
  it('recordings to put in order are far apart, best first', () => {
    for (const set of Object.values(RANKS_SET)) for (const v of Object.values(set)) {
      expect(v[0]).toBeGreaterThan(v[1] * 1.5);
      expect(v[1]).toBeGreaterThan(v[2]);
    }
    const q = ladderQuestion(2, 1, 'a1');
    const best = q.clips.findIndex(c => c.rate === 44100);
    expect(q.slots['s' + best]).toBe('Highest');
  });
  it('heights double with each bit; "bits × 2" gets its own hint', () => {
    const q = ladderQuestion(3, 0, 'a1');
    expect(Object.values(q.want).map(w => w[0])).toEqual(['4', '8', '16', '32']);   // 1 bit is modelled
    expect(q.given).toEqual([1]);
    expect(demoCaptions(q).at(-1)).toContain('tap 2 bits');
    expect(timesTwoSlip(q, { txt: { d3: '6' } })).toBe(3);
    expect(fixHint(q, { txt: { d3: '6' } })).toContain('not 3 × 2');
    const l = ladderQuestion(3, 4, 'zz9');
    expect(l.codes.every(c => c.length === l.w)).toBe(true);
    expect(new Set(l.codes).size).toBe(4);
  });
  it('broken down as in L5: bits per sample, building the codes, the ladder, then from codes', () => {
    expect(LADDERS[3].map(st => st.kind)).toEqual(['levels', 'bitcount', 'build', 'ladder', 'lev', 'rank']);
    for (const seed of SEEDS) {
      const b = ladderQuestion(3, 1, seed);
      b.sounds3.forEach(p => { expect(p.n).not.toBe(p.w); expect(p.codes.every(c => c.length === p.w)).toBe(true); });
    }
    const b = ladderQuestion(3, 1, 'a1');
    const samples = { txt: { ...rightDraft(b).txt, w0: String(b.sounds3[0].n) } };
    expect(bitcountSlip(b, samples)).toBe('samples');
    expect(fixHint(b, samples)).toContain('how many samples');
    const total = { txt: { ...rightDraft(b).txt, w1: String(b.sounds3[1].n * b.sounds3[1].w) } };
    expect(fixHint(b, total)).toContain('every bit in the whole sound');
    const c = ladderQuestion(3, 2, 'a1');
    expect(c.want.col).toEqual(['8', 'num']);
    expect(c.want.z0).toBeUndefined();   // the first column is modelled
    const l = ladderQuestion(3, 3, 'k3j9x');
    const k = l.depths.findIndex(x => x > 2);
    expect(fixHint(l, { txt: { ['c' + k]: String(l.depths[k] * 2) } })).toContain('not');
  });
  it('snapLevel puts a height on one of the 2^bits lines', () => {
    expect(snapLevel(0.4, 1)).toBe(0);
    expect(snapLevel(0.6, 1)).toBe(1);
    expect(snapLevel(0.5, 2)).toBeCloseTo(2 / 3);
    expect(sampleTimes(4)).toEqual([0.125, 0.375, 0.625, 0.875]);
  });
});

describe('Task 5: quality or size', () => {
  it('in every job, the answer is the smallest file that is good enough, and the best is far bigger', () => {
    for (const sc of SCENARIOS) {
      const ok = sc.opts.filter(o => !o.bad);
      const pick = sc.opts.find(o => o.ok);
      expect(bitsPerSecond(pick)).toBe(Math.min(...ok.map(bitsPerSecond)));
      expect(Math.max(...ok.map(bitsPerSecond))).toBeGreaterThan(bitsPerSecond(pick) * 1.9);
    }
    for (const seed of SEEDS) {
      const q = ladderQuestion(4, 1, seed);
      expect(q.opts.find(o => o.id === q.slots.pick).ok).toBe(true);
    }
  });
  it('the answer is not always in the same place', () => {
    const places = new Set(SEEDS.flatMap(seed => [0, 1, 2].map(r => {
      const q = ladderQuestion(4, 1, seed, r);
      return q.opts.findIndex(o => o.ok);
    })));
    expect(places.size).toBeGreaterThan(2);
  });
  it('bits per second = sample rate × bit depth', () => {
    expect(bitsPerSecond({ rate: 44100, bits: 16 })).toBe(705600);
    expect(bitsPerSecond({ rate: 8000, bits: 8 })).toBe(64000);
  });
});

describe('the sound maths', () => {
  it('quantise keeps 2^bits heights, one of them 0, so quiet sounds round to silence (never louder)', () => {
    expect(quantise(0.2, 2)).toBe(0);
    expect(quantise(-0.2, 2)).toBe(0);
    expect(quantise(0.4, 2)).toBe(0.5);
    expect(quantise(-1, 2)).toBe(-1);
    expect(quantise(1, 2)).toBe(0.5);
    for (const bits of [1, 2, 3, 4, 8]) for (const x of [0.05, 0.3, -0.3, 0.7, -0.9]) expect(Math.abs(quantise(x, bits))).toBeLessThanOrEqual(Math.abs(x) + 1 / 2 ** bits);
    const xs = Array.from({ length: 201 }, (_, k) => k / 100 - 1);
    for (const bits of [1, 2, 3, 4]) expect(new Set(xs.map(x => quantise(x, bits))).size).toBe(2 ** bits);
    expect(Math.abs(quantise(0.123456, 16) - 0.123456)).toBeLessThan(1e-4);
  });
  it('degrade holds each sample until the next one', () => {
    const src = Float32Array.from({ length: 8 }, (_, k) => k / 10);
    expect([...degrade(src, 8, 2, 16)].map(v => Math.round(v * 10))).toEqual([0, 0, 0, 0, 4, 4, 4, 4]);
  });
  it('the tune, tones and looped samples stay between -1 and 1', () => {
    const peak = a => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    const tune = tuneSamples(8000);
    expect(tune.length).toBe(8000 * 4);
    expect(peak(tune)).toBeCloseTo(0.9, 5);
    expect(peak(toneSamples(8000, 1, 0.45))).toBeLessThanOrEqual(0.46);
    expect(peak(loopSamples([0, 7, 3], 7, 8000))).toBeLessThanOrEqual(0.7);
  });
});

describe('plenary', () => {
  it('draws 5: three key ideas, a bit depth and a sample', () => {
    for (const seed of SEEDS) {
      const items = drawPlenary(seed, 0);
      expect(items).toHaveLength(PLENARY_LENGTH);
      expect(items.filter(x => x.type === 'mcq')).toHaveLength(3);
      expect(items.map(x => x.type).filter(t => t !== 'mcq').sort()).toEqual(['lev', 'smp']);
    }
  });
  it('options are shuffled per student, and no right answer is the longest option', () => {
    for (const q of PLENARY_POOL) {
      expect(new Set(SEEDS.map(s => optionOrder(q, s, 0).join(''))).size).toBeGreaterThan(1);
      const len = q.opts.map(o => o[1].length);
      const right = q.opts.find(o => o[0] === q.a)[1].length;
      expect(right).toBeLessThanOrEqual(Math.max(...len));
      expect(len.filter(l => l > right).length + len.filter(l => l === right).length - 1).toBeGreaterThan(0);
    }
  });
});

describe('typed questions', () => {
  it('sound questions', () => {
    expect(itemAnswer({ type: 'lev', n: 3 })).toBe('8');
    expect(itemAnswer({ type: 'smp', n: 5 })).toBe('5');
    expect(itemShown({ type: 'smp', n: 5 })).toBe('101');
    expect(checkTyped({ type: 'eff', n: 0 }, 'b')).toBe('ok');
    expect(checkTyped({ type: 'eff', n: 0 }, 'bigger')).toBe('ok');
    expect(checkTyped({ type: 'eff', n: 1 }, 'B')).toBe('wrong');
    expect(checkTyped({ type: 'eff', n: 1 }, 'small')).toBe('format');
    expect(checkTyped({ type: 'lev', n: 3 }, 'eight')).toBe('format');
    expect(itemWorking({ type: 'smp', n: 6 })).toContain('4 + 2 = 6');
    expect(formatHint({ type: 'eff', n: 0 })).toContain('BIGGER');
  });
});

describe('Sound Rush', () => {
  it('gate symbols and circuits drawn with symbols come in once logic has joined', () => {
    const sym = { type: 'sym', g: 'OR' };
    expect(checkTyped(sym, 'or')).toBe('ok');
    expect(checkTyped(sym, 'AND')).toBe('wrong');
    expect(checkTyped(sym, 'XOR')).toBe('format');
    expect(itemWorking(sym)).toMatch(/curved back/);
    const circ = { type: 'circ', layout: 'notOut', build: { g1: 'OR', g2: 'NOT' } };
    expect(itemAnswer(circ)).toBe('1000');
    expect(itemShown(circ)).toBe('NOT (A OR B)');
    expect(checkTyped(circ, '1000')).toBe('ok');
    expect(checkTyped(circ, '100')).toBe('format');
    expect(itemWorking(circ)).toMatch(/first gate is OR and the second is NOT.*P = A OR B gives 0111.*NOT P gives 1000/);
    expect(itemAnswer({ type: 'circ', layout: 'three', build: { g1: 'AND', g2: 'OR' } })).toBe('01010111');
    const mixes = GAME_LEVELS.map(l => l.mix.map(m => m.split(':')[0]));
    const firstLogic = mixes.findIndex(m => m.includes('trio'));
    expect(mixes[firstLogic]).toContain('sym');
    expect(mixes.slice(0, firstLogic).flat()).not.toContain('circ');
    expect(mixes.at(-1)).toContain('circ');
    const seen = new Set(SEEDS.flatMap(seed => Array.from({ length: 70 }, (_, i) => gameQuestion(seed, i).type)));
    expect(seen.has('sym') && seen.has('circ')).toBe(true);
  });
  it('opens with this lesson only, then brings in a lesson at a time', () => {
    for (const seed of SEEDS) for (let i = 0; i < GAME_LEVELS[1].from; i++) expect(isNew(gameQuestion(seed, i).type)).toBe(true);
    expect(GAME_LEVELS).toHaveLength(7);
    expect(gameLevel(GAME_LEVELS[6].from).name).toBe('Level 7');
  });
  it('every question has an answer, working and a time, and never repeats its type back to back', () => {
    for (const seed of SEEDS) {
      let prev = null;
      for (let i = 0; i < 70; i++) {
        const q = gameQuestion(seed, i);
        expect(checkTyped(q, itemAnswer(q)), q.type).toBe('ok');
        expect(itemWorking(q).length).toBeGreaterThan(5);
        expect(TYPE_TIME[q.type]).toBeGreaterThan(0);
        if (prev) expect(q.type).not.toBe(prev);
        prev = q.type;
      }
    }
  });
  it('the same class code gives the same questions', () => {
    expect(gameQuestion(cleanCode('ab 1'), 30)).toEqual(gameQuestion('AB1', 30));
  });
  it('badges', () => {
    const b = runBadges({ played: 50, maxStreak: 10, fast: 5, perfect: true, score: 12000 });
    expect(GAME_BADGES.every(([id]) => b[id])).toBe(true);
    expect(runBadges({ played: 3, maxStreak: 0, fast: 0, perfect: false, score: 0 }).pics).toBe(false);
  });
  it('cooldowns grow 5, 10, 15', () => {
    expect([1, 2, 3, 9].map(cooldownSeconds)).toEqual([5, 10, 15, 15]);
  });
});

describe('hover definitions', () => {
  it('are short, and longer phrases win over the words inside them', () => {
    for (const [, def] of GLOSSARY) expect(def.length).toBeLessThanOrEqual(80);
    expect(glossaryDef('Sample rate')).toContain('every second');
    expect(glossaryDef('samples')).toContain('measurement');
    expect(glossaryDef('bit depth')).toContain('per sample');
    expect(NO_GLOSS.every(id => PLENARY_POOL.some(q => q.id === id))).toBe(true);
  });
});
