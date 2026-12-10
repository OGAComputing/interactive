import { describe, it, expect } from 'vitest';
import {
  TASK_COUNT, PAL, PICTURES, colFor, codeFor, rowCodes, flippedCode, fileBits, MIXES, byteFromBits, hexCode,
  LADDERS, STEP_COUNT, isExtStep, caseSlips, ladderQuestion, checkLadder, shapeHint, fixHint, timesTwoSlip, bitcountSlip, workingFor, cooldownSeconds,
  PLENARY_POOL, PLENARY_LENGTH, drawPlenary, optionOrder,
  itemAnswer, itemShown, itemWorking, checkTyped, formatHint, isNew, toHex,
  GAME_LEVELS, TYPE_TIME, gameQuestion, gameLevel, runBadges, GAME_BADGES, cleanCode,
  GLOSSARY, glossaryDef, NO_GLOSS,
} from './checkers.js';

const SEEDS = ['a1', 'k3j9x', 'zz9', 'q', 'pixel', 'm7'];
const allQuestions = () => SEEDS.flatMap(seed => Object.keys(LADDERS).flatMap(t =>
  LADDERS[t].flatMap((_, st) => [0, 1, 2].map(r => ladderQuestion(t, st, seed, r)))));

// The draft of a student who answers q correctly.
export function rightDraft(q) {
  const d = { txt: {}, slots: { ...q.slots }, bits: {}, px: {} };
  for (const [k, [a]] of Object.entries(q.want)) d.txt[k] = a;
  if (q.kind === 'flip') rowCodes(q).forEach((r, y) => r.forEach((code, x) => [...code].forEach((b, k) => { d.bits[`${y}_${x}_${k}`] = b; })));
  if (q.kind === 'paint') q.grid.forEach((r, y) => r.forEach((c, x) => { d.px[`${y}_${x}`] = c; }));
  if (q.kind === 'mix') q.target.rgb.forEach((on, c) => { for (let b = 0; b < 8; b++) d.bits[`${c}_${b}`] = String(on); });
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
      if (q.keep) expect(fixHint(q).length, q.kind).toBeGreaterThan(10);
    }
  });
  it('is the same on reload, and a new one is different where there is another', () => {
    for (const seed of SEEDS) {
      expect(ladderQuestion(0, 1, seed, 0)).toEqual(ladderQuestion(0, 1, seed, 0));
      expect(ladderQuestion(0, 1, seed, 1).key).not.toBe(ladderQuestion(0, 1, seed, 0).key);
      expect(ladderQuestion(1, 2, seed, 1).key).not.toBe(ladderQuestion(1, 2, seed, 0).key);
    }
  });
  it('extensions come last and are not needed to pass', () => {
    expect(Object.keys(LADDERS)).toHaveLength(TASK_COUNT - 1);
    for (const t of Object.keys(LADDERS)) LADDERS[t].forEach((_, s) => expect(isExtStep(t, s)).toBe(s >= STEP_COUNT[t]));
  });
});

describe('text', () => {
  const q = { kind: 'ascii', chars: ['H', 'i'], want: { n0: ['72', 'num'], c0: ['H', 'char'], n1: ['105', 'num'], c1: ['i', 'char'] } };
  it('a wrong case is a hint, not a wrong answer; capitals-only steps accept small letters', () => {
    const slip = { txt: { n0: '72', c0: 'h', n1: '105', c1: 'I' } };
    expect(shapeHint(q, slip)).toContain('Character 1 and 2: right letter, wrong case');
    expect(caseSlips(q, slip)).toEqual(['c0', 'c1']);
    expect(caseSlips(q, { txt: { c0: 'H', c1: 'x' } })).toEqual([]);
    const u = { ...q, want: { c0: ['H', 'letter'] } };
    expect(checkLadder(u, { txt: { c0: ' h' } }).ok).toBe(true);
  });
  it('needs every box filled in', () => {
    expect(shapeHint(q, { txt: { n0: '72' } })).not.toBe('');
  });
});

describe('pictures', () => {
  it('every picture uses the whole key, so no code is wasted', () => {
    for (const [set, colours] of [['one', 2], ['four', 4], ['five', 4]]) {
      for (const p of PICTURES[set]) {
        expect(new Set(p.map(r => r.length)).size).toBe(1);
        expect(p).toHaveLength(p[0].length);
        expect(new Set(p.join('')).size, p.join('/')).toBeGreaterThanOrEqual(Math.min(colours, 3));
        for (const d of p.join('')) expect(+d).toBeLessThan(colours);
      }
    }
  });
  it('a colour and its code match both ways; every colour has its own letter', () => {
    const q = ladderQuestion(1, 1, 'a1');
    for (const k of q.colkey) { expect(colFor(q, codeFor(q, k.col))).toBe(k.col); expect(k.code).toHaveLength(2); }
    expect(new Set(PAL.map(c => c.name[0])).size).toBe(PAL.length);
  });
  it('untouched bits count as 0, so the unflipped picture is never already right', () => {
    expect(flippedCode({ depth: 3 }, {}, 0, 0)).toBe('000');
    for (const seed of SEEDS) for (const s of [0, 1]) expect(checkLadder(ladderQuestion(1, s, seed), {}).ok).toBe(false);
  });
  it('file size is pixels × bits', () => expect(fileBits({ n: 8, depth: 2 })).toBe(128));
});

describe('bit depth', () => {
  const step = LADDERS[2].findIndex(s => s.kind === 'colours');
  it('asks three depths in order, so each row doubles the one above', () => {
    for (const seed of SEEDS) {
      const q = ladderQuestion(2, step, seed);
      expect(q.depths).toHaveLength(3);
      expect([...q.depths].sort((a, b) => a - b)).toEqual(q.depths);
    }
  });
  it('bit counting: three pictures with different bit depths, codes the right length, pixels never equal to bits', () => {
    const at = LADDERS[2].findIndex(s => s.kind === 'bitcount');
    for (const seed of SEEDS) {
      const q = ladderQuestion(2, at, seed);
      expect(new Set(q.pics.map(p => p.w)).size).toBe(3);
      for (const p of q.pics) {
        expect(p.n).not.toBe(p.w);
        expect(p.codes).toHaveLength(p.n);
        for (const c of p.codes) expect(c).toMatch(new RegExp(`^[01]{${p.w}}$`));
        expect(new Set(p.codes).size).toBeGreaterThan(1);
      }
    }
  });
  it('bit counting: names a pixels mix-up and a whole-picture count', () => {
    const q = { kind: 'bitcount', pics: [{ n: 4, w: 3 }, { n: 3, w: 1 }] };
    expect(bitcountSlip(q, { txt: { w0: '4', w1: '1' } })).toBe('pixels');
    expect(bitcountSlip(q, { txt: { w0: '12', w1: '1' } })).toBe('total');
    expect(bitcountSlip(q, { txt: { w0: '3', w1: '3' } })).toBe('pixels');
    expect(bitcountSlip(q, { txt: { w0: '3', w1: '1' } })).toBe('');
    expect(fixHint(q, { txt: { w0: '12' } })).toContain('ONE box');
  });
  it('building 3-bit codes: 0 or 1 in front of each 2-bit code, then 8 colours', () => {
    const at = LADDERS[2].findIndex(s => s.kind === 'build');
    const q = ladderQuestion(2, at, SEEDS[0]);
    const txt = { col: '8' };
    q.src.forEach((c, k) => { if (k) { txt['z' + k] = '0' + c; txt['o' + k] = '1' + c; } });
    expect(checkLadder(q, { txt }).ok).toBe(true);
    expect(checkLadder(q, { txt: { ...txt, z1: '1' + q.src[1] } }).results.z1).toBe(false);
    expect(Object.keys(q.want)).not.toContain('z0');   // column 1 is the worked example, shown filled in
    expect(checkLadder(q, { txt: { ...txt, col: '6' } }).ok).toBe(false);
  });
  it('spots bits × 2 and names it, without giving the answer', () => {
    const q = { kind: 'colours', depths: [3, 4, 5] };
    expect(timesTwoSlip(q, { txt: { c0: '6', c1: '16', c2: '32' } })).toBe(3);
    expect(timesTwoSlip(q, { txt: { c0: '8', c1: '16', c2: '10' } })).toBe(5);
    expect(timesTwoSlip(q, { txt: { c0: '9', c1: '8' } })).toBe(4);
    expect(timesTwoSlip(q, { txt: { c0: '8', c1: '16', c2: '32' } })).toBe(0);
    expect(timesTwoSlip({ kind: 'colours', depths: [2, 3, 4] }, { txt: { c0: '4' } })).toBe(0);
    const hint = fixHint(q, { txt: { c0: '6' } });
    expect(hint).toContain('3 × 2');
    expect(hint).not.toMatch(/8/);
    expect(fixHint(q, { txt: {} })).not.toContain('× 2 =');
  });
});

describe('colour bytes', () => {
  it('close enough to the target passes; the wrong light does not', () => {
    const q = { kind: 'mix', want: {}, target: MIXES.two[0] };   // yellow
    const set = (...bytes) => ({ bits: Object.fromEntries(bytes.flatMap((b, c) => [...b].map((v, k) => [`${c}_${k}`, v]))) });
    expect(checkLadder(q, set('11111111', '11111111', '00000000')).ok).toBe(true);
    expect(checkLadder(q, set('11000000', '11110000', '00000001')).ok).toBe(true);
    expect(checkLadder(q, set('11111111', '00000000', '00000000')).results).toEqual({ b0: true, b1: false, b2: true });
    expect(byteFromBits({}, 0)).toBe('00000000');
  });
  it('every colour code has a hex letter, and small letters are fine', () => {
    for (const q of allQuestions().filter(x => x.kind === 'rgb')) expect(hexCode(q.bytes)).toMatch(/[A-F]/);
    expect(checkLadder({ kind: 'rgb', want: { h0: ['FF', 'hex2'] } }, { txt: { h0: 'ff' } }).ok).toBe(true);
    expect(toHex(0xAA)).toBe('AA');
  });
});

describe('quality and file size', () => {
  it('the files to order really are in order, smallest first', () => {
    for (const q of allQuestions().filter(x => x.kind === 'order')) {
      const size = w => fileBits(q.items.find(i => i.a === w));
      expect(size('Smallest')).toBeLessThan(size('Middle'));
      expect(size('Middle')).toBeLessThan(size('Biggest'));
    }
  });
  it('waits get longer', () => expect([1, 2, 3, 9].map(cooldownSeconds)).toEqual([5, 10, 15, 15]));
});

describe('plenary', () => {
  it('draws 5: three key ideas, a letter and a bit depth', () => {
    for (const seed of SEEDS) {
      const items = drawPlenary(seed, 0);
      expect(items).toHaveLength(PLENARY_LENGTH);
      expect(items.map(i => i.type).sort()).toEqual(['dep', 'mcq', 'mcq', 'mcq', 'txt']);
    }
  });
  it('the right answer is the longest option in under half the questions', () => {
    const longest = PLENARY_POOL.filter(q => {
      const len = k => q.opts.find(o => o[0] === k)[1].length;
      return q.opts.every(([k]) => k === q.a || len(k) < len(q.a));
    });
    expect(longest.length).toBeLessThan(PLENARY_POOL.length / 2);
    for (const q of PLENARY_POOL) expect(optionOrder(q, 'a1', 0).sort()).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('Pixel Rush', () => {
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
  it('every question accepts its own answer, refuses a badly shaped one and explains itself', () => {
    for (const seed of SEEDS) for (let i = 0; i < 48; i++) {
      const q = gameQuestion(seed, i);
      expect(checkTyped(q, itemAnswer(q)), JSON.stringify(q)).toBe('ok');
      expect(checkTyped(q, '')).toBe('format');
      expect(itemWorking(q) && itemShown(q) && formatHint(q)).toBeTruthy();
      expect(TYPE_TIME[q.type]).toBeGreaterThan(0);
    }
  });
  it('starts with this lesson only; the earlier lessons join later', () => {
    for (let i = 0; i < GAME_LEVELS[1].from; i++) expect(isNew(gameQuestion('LG5', i).type)).toBe(true);
    expect(gameLevel(99).name).toBe('Level 6');
    expect(Object.keys(runBadges({ played: 50, maxStreak: 1, fast: 0, perfect: false, score: 0 })).sort())
      .toEqual(GAME_BADGES.map(b => b[0]).sort());
    expect(cleanCode('px-7!')).toBe('PX7');
  });
});

describe('hover definitions', () => {
  it('are short and cover the key terms', () => {
    for (const [, def] of GLOSSARY) expect(def.length).toBeLessThanOrEqual(80);
    for (const w of ['ASCII', 'pixel', 'bit depth']) expect(glossaryDef(w)).toBeTruthy();
    for (const id of NO_GLOSS) expect(PLENARY_POOL.some(q => q.id === id)).toBe(true);
  });
});
