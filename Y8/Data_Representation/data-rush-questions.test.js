import { describe, it, expect } from 'vitest';
import {
  TYPES, ASK, TYPE_TIME, POOLS, answerMode, choices, isAdd, typeWidth, textType, makeItem, seededRandom,
  itemAnswer, itemShown, itemWorking, itemRows, checkTyped, formatHint, sumValue, sumText, hasTriple,
  gameQuestion, gameLevel, gameTime, gamePoints, multiplier, gameTypes, rankFor, rankList, gameBadges, runBadges,
} from './data-rush-questions.js';
import { RUSH as L2 } from './L2_Binary_Addition/checkers.js';
import { RUSH as L3 } from './L3_Hexadecimal/checkers.js';
import { RUSH as L4 } from './L4_Logic_Gates/checkers.js';
import { RUSH as L5 } from './L5_Text_And_Images/checkers.js';
import { RUSH as L6 } from './L6_Sound/checkers.js';

const GAMES = [L2, L3, L4, L5, L6];
const SEEDS = ['a1', 'k3j9x', 'zz9', 'q', 'rush'];

describe('every question type', () => {
  it('has a question, a time and a way of answering; a made one accepts its own answer', () => {
    const rnd = seededRandom('types');
    for (const t of TYPES) {
      expect(ASK[t], t).toBeTruthy();
      expect(TYPE_TIME[t], t).toBeGreaterThan(0);
      expect(['typed', 'choice', 'sum']).toContain(answerMode(t));
      for (let k = 0; k < 20; k++) {
        const q = makeItem(t, undefined, rnd);
        expect(checkTyped(q, itemAnswer(q)), JSON.stringify(q)).toBe('ok');
        expect(checkTyped(q, ''), t).toBe('format');
        expect(itemShown(q) && itemWorking(q) && formatHint(q), t).toBeTruthy();
      }
    }
  });
  it('gate, file-size and which-picture questions have buttons, one of them right; sums are answered in columns', () => {
    expect(TYPES.filter(t => answerMode(t) === 'choice').sort()).toEqual(['eff', 'name', 'pdec', 'sym']);
    expect(TYPES.filter(t => answerMode(t) === 'sum')).toEqual(['add4', 'add6', 'add8']);
    const rnd = seededRandom('choices');
    for (const t of ['eff', 'name', 'sym', 'pdec']) for (let k = 0; k < 10; k++) {
      const q = makeItem(t, undefined, rnd);
      const values = choices(q).map(c => c[0]);
      expect(values).toContain(itemAnswer(q));
      for (const v of values) expect(checkTyped(q, v)).toBe(v === itemAnswer(q) ? 'ok' : 'wrong');
    }
    // A question with buttons never says "type" (the sum's columns are typed, so ASK can say "add").
    for (const t of ['eff', 'name', 'sym', 'pdec']) expect(ASK[t]).not.toMatch(/type/i);
    expect(textType('b2h')).toBe(true);
    expect(textType('sym')).toBe(false);
  });
});

describe('logic', () => {
  it('sums', () => {
    expect(sumValue({ f: 'notOf', g: 'AND', a: 1, b: 1 })).toBe(0);
    expect(sumValue({ f: 'notIn', g: 'OR', a: 1, b: 0 })).toBe(0);
    expect(sumValue({ f: 'two', g: 'AND', g2: 'OR', a: 1, b: 0, c: 1 })).toBe(1);
    expect(sumText({ f: 'notIn', g: 'OR', a: 1, b: 0 })).toBe('(NOT 1) OR 0');
    const trio = { type: 'trio', sums: [{ f: 'g', g: 'AND', a: 1, b: 0 }, { f: 'g', g: 'OR', a: 1, b: 0 }, { f: 'g', g: 'NOT', a: 1 }] };
    expect(itemAnswer(trio)).toBe('010');
    expect(itemShown(trio)).toBe('1 AND 0  ·  1 OR 0  ·  NOT 1');
    expect(checkTyped(trio, '0 1 0')).toBe('ok');
    expect(checkTyped(trio, '011')).toBe('wrong');
    expect(checkTyped(trio, '01')).toBe('format');
  });
  it('trios never have all three answers the same', () => {
    const rnd = seededRandom('trio');
    for (let k = 0; k < 100; k++) expect(new Set(itemAnswer(makeItem('trio2', undefined, rnd))).size).toBe(2);
  });
  it('columns, names and symbols', () => {
    expect(itemAnswer({ type: 'col', g: 'OR' })).toBe('0111');
    expect(itemRows({ type: 'col', g: 'NOT' })).toHaveLength(2);
    expect(checkTyped({ type: 'col', g: 'NOT' }, '1010')).toBe('format');
    expect(checkTyped({ type: 'name', g: 'OR' }, 'OR')).toBe('ok');
    expect(checkTyped({ type: 'name', g: 'OR' }, 'AND')).toBe('wrong');
    expect(checkTyped({ type: 'sym', g: 'OR' }, 'XOR')).toBe('format');
    expect(itemWorking({ type: 'sym', g: 'OR' })).toMatch(/curved back/);
    expect(itemWorking({ type: 'sym', g: 'NOT' })).toMatch(/triangle/);
  });
  it('two-gate circuits, written out or drawn with symbols', () => {
    const c2 = { type: 'col2', layout: 'notOut', build: { g1: 'OR', g2: 'NOT' } };
    expect(itemAnswer(c2)).toBe('1000');
    expect(itemShown(c2)).toBe('NOT (A OR B)');
    expect(itemWorking(c2)).toContain('NOT P');
    expect(itemWorking(c2)).not.toMatch(/first gate/);   // the written-out circuit already names its gates
    const circ = { type: 'circ', layout: 'notIn', build: { g1: 'NOT', g2: 'AND' } };
    expect(itemAnswer(circ)).toBe('0100');
    expect(itemRows(circ)).toHaveLength(4);
    expect(checkTyped(circ, '010')).toBe('format');
    expect(itemWorking(circ)).toMatch(/first gate is NOT and the second is AND, so Q = \(NOT A\) AND B/);
    expect(itemAnswer({ type: 'circ', layout: 'three', build: { g1: 'AND', g2: 'OR' } })).toBe('01010111');
    expect(itemRows({ type: 'circ', layout: 'three', build: { g1: 'OR', g2: 'AND' } })).toHaveLength(8);
  });
});

describe('binary, hex, text, images and sound', () => {
  it('conversions and adding', () => {
    expect(itemAnswer({ type: 'b2h', n: 0xB5 })).toBe('B5');
    expect(checkTyped({ type: 'b2h', n: 0xB5 }, 'b5')).toBe('ok');
    expect(checkTyped({ type: 'b2h', n: 0xB5 }, '181')).toBe('format');
    const add = { type: 'add4', a: 11, b: 6, n: 17 };
    expect(itemAnswer(add)).toBe('10001');
    expect(checkTyped(add, '10001')).toBe('ok');
    expect(checkTyped(add, '00001')).toBe('wrong');      // the final carry dropped
    expect(checkTyped(add, '0001')).toBe('wrong');
    expect(checkTyped({ type: 'add4', a: 5, b: 2, n: 7 }, '00111')).toBe('ok');   // a 0 in the extra column is fine
    expect(itemWorking(add)).toContain('final carry');
    expect(typeWidth('add6')).toBe(6);
    expect(checkTyped({ type: 'b2d4', n: 11 }, ' 11 ')).toBe('ok');
    expect(checkTyped({ type: 'd2b8', n: 77 }, '1001101')).toBe('format');
    expect(itemWorking({ type: 'b2d4', n: 11 })).toBe('1011 has a 1 under 8, 2, 1. 8 + 2 + 1 = 11.');
  });
  it('text, images and sound', () => {
    expect(itemAnswer({ type: 'txt', n: 72 })).toBe('H');
    expect(checkTyped({ type: 'txt', n: 72 }, 'h')).toBe('ok');
    expect(itemAnswer({ type: 'dep', n: 3 })).toBe('8');
    expect(itemAnswer({ type: 'lev', n: 3 })).toBe('8');
    expect(itemShown({ type: 'smp', n: 5 })).toBe('101');
    expect(checkTyped({ type: 'eff', n: 0 }, 'BIGGER')).toBe('ok');
    expect(checkTyped({ type: 'eff', n: 1 }, 'BIGGER')).toBe('wrong');
    expect(checkTyped({ type: 'lev', n: 3 }, 'eight')).toBe('format');
    expect(itemWorking({ type: 'smp', n: 6 })).toContain('4 + 2 = 6');
  });
  it('pictures: a marked row into binary, and codes back into one of three pictures', () => {
    const rnd = seededRandom('pictures');
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (let k = 0; k < 60; k++) {
      const p = makeItem('pix', undefined, rnd);
      // Every colour has its own code, as long as the bit depth; the row has two colours or more.
      expect(new Set(p.key.map(e => e.code)).size).toBe(2 ** p.depth);
      for (const e of p.key) expect(e.code).toMatch(new RegExp(`^[01]{${p.depth}}$`));
      expect(new Set(p.grid[p.row]).size).toBeGreaterThan(1);
      expect(itemAnswer(p)).toHaveLength(p.grid[0].length * p.depth);
      expect(checkTyped(p, itemAnswer(p).match(new RegExp(`.{${p.depth}}`, 'g')).join(' '))).toBe('ok');   // spaces between pixels are fine

      const d = makeItem('pdec', undefined, rnd);
      const right = d.opts['ABC'.indexOf(d.right)];
      expect(same(right, d.grid)).toBe(true);
      // The two wrong pictures differ from the right one and from each other, and use only the key's colours.
      const wrong = d.opts.filter(o => o !== right);
      expect(wrong).toHaveLength(2);
      for (const w of wrong) expect(same(w, d.grid)).toBe(false);
      expect(same(wrong[0], wrong[1])).toBe(false);
      for (const o of d.opts) for (const c of o.flat()) expect(d.key.map(e => e.col)).toContain(c);
    }
    expect(itemWorking({ type: 'pix', depth: 1, row: 0, key: [{ col: 'W', code: '0' }, { col: 'B', code: '1' }], grid: [['W', 'B', 'W']] }))
      .toBe('Left to right: White = 0, Blue = 1, White = 0. So the row is 010.');
  });
  it('the adding pools match their names', () => {
    for (const [a, b] of POOLS.nocarry4) expect(a & b).toBe(0);
    for (const [a, b] of POOLS.carry2) { expect(a + b).toBeLessThan(16); expect(hasTriple(a, b, 4)).toBe(false); }
    for (const [a, b] of POOLS.over2) { expect(a + b).toBeGreaterThanOrEqual(16); expect(hasTriple(a, b, 4)).toBe(false); }
    for (const [a, b] of POOLS.triple4) expect(hasTriple(a, b, 4)).toBe(true);
    for (const [a, b] of POOLS.add6) expect(a + b).toBeLessThan(64);
    for (const [a, b] of POOLS.over8) { expect(a).toBeLessThan(256); expect(a + b).toBeGreaterThanOrEqual(256); }
    for (const pool of Object.values(POOLS)) expect(pool.length).toBeGreaterThan(5);
  });
});

describe('every lesson\'s game', () => {
  it('has a name, its own storage key, a blurb, six ranks and levels in order', () => {
    expect(new Set(GAMES.map(g => g.key)).size).toBe(GAMES.length);
    for (const g of GAMES) {
      expect(g.name).toMatch(/ Rush$/);
      expect(g.key).toMatch(/^y8_datarep_l\d_/);
      expect(g.blurb.length).toBeGreaterThan(10);
      expect(g.ranks).toHaveLength(6);
      expect(g.levels[0].from).toBe(0);
      g.levels.forEach((l, k) => { if (k) expect(l.from).toBeGreaterThan(g.levels[k - 1].from); });
      for (const t of gameTypes(g.levels)) expect(TYPES, `${g.name}: ${t}`).toContain(t);
    }
  });
  it('every question accepts its own answer and explains itself; two in a row are never the same kind', () => {
    for (const g of GAMES) for (const seed of SEEDS) {
      let prev = null;
      for (let i = 0; i < 70; i++) {
        const q = gameQuestion(g.levels, seed, i);
        expect(checkTyped(q, itemAnswer(q)), `${g.name} ${JSON.stringify(q)}`).toBe('ok');
        expect(itemWorking(q).length).toBeGreaterThan(5);
        expect(q.time).toBeGreaterThan(0);
        const oneKind = new Set(gameLevel(g.levels, i).mix.map(e => e.split(':')[0])).size === 1;
        if (prev && !oneKind) expect(q.type, `${g.name} question ${i}`).not.toBe(prev.type);
        if (prev && oneKind) expect(itemShown(q)).not.toBe(itemShown(prev));
        prev = q;
      }
    }
  });
  it('the same seed gives the same run', () => {
    for (const g of GAMES) expect(gameQuestion(g.levels, 'AB1', 30)).toEqual(gameQuestion(g.levels, 'AB1', 30));
  });
  it('badges: each id once, and a run earns or misses every one of them', () => {
    for (const g of GAMES) {
      const ids = gameBadges(g.levels).map(b => b[0]);
      expect(new Set(ids).size).toBe(ids.length);
      const run = runBadges(g.levels, { played: 99, maxStreak: 10, fast: 5, perfect: true, overflow: 1, score: 12000 });
      expect(Object.keys(run).sort()).toEqual([...ids].sort());
      expect(ids.every(id => run[id])).toBe(true);
      // Overflow only where there is adding (every game has it now).
      expect(ids.includes('overflow')).toBe(gameTypes(g.levels).some(isAdd));
    }
    expect(runBadges(L6.levels, { played: 10, maxStreak: 0, fast: 0, perfect: true, overflow: 0, score: 0 }).perfect).toBe(false);
  });
});

describe('scoring', () => {
  const { levels } = L4;
  it('points: base + speed bonus, times the streak', () => {
    expect([0, 2, 3, 6, 10].map(multiplier)).toEqual([1, 1, 2, 3, 4]);
    expect(gamePoints(levels, 0, 20, 20, 0)).toBe(200);
    expect(gamePoints(levels, 0, 0, 20, 3)).toBe(200);
  });
  it('the last level speeds up, to 60% of the time at most', () => {
    const last = levels.at(-1).from;
    expect(gameTime(levels, last, 'col2')).toBe(35);
    expect(gameTime(levels, last + 50, 'col2')).toBe(21);
    expect(gameTime(levels, 0, 'sym')).toBe(TYPE_TIME.sym);
  });
  it('ranks: Trainee, then the game\'s own six', () => {
    expect(rankFor(L4.ranks, 0)).toBe('Trainee');
    expect(rankFor(L4.ranks, 6500)).toBe('Logic Hacker');
    expect(rankFor(L2.ranks, 3000)).toBe('Carry Cadet');
    expect(rankList(L3.ranks)).toHaveLength(7);
  });
});
