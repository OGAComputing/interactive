import { describe, it, expect } from 'vitest';
import {
  TASK_COUNT, GATE_NAMES, gate, arity, inputRows, gateColumn, gateFromColumn,
  LAYOUTS, slotIds, pinKeys, fits, evalCircuit, circuitColumn, slotColumn, exprString, allBuilds, outWithP,
  SCENARIOS, scenario, gapText, scenarioGate, BUILDS, buildItem,
  LADDERS, STEP_COUNT, isExtStep, keepsOnRetry, pExpr, fixHint, ladderQuestion, checkLadder, shapeHint, workingFor, cooldownSeconds,
  PLENARY_POOL, PLENARY_LENGTH, drawPlenary, tcolAnswer, optionOrder,
  RUSH,
  GLOSSARY, glossaryDef, NO_GLOSS,
} from './checkers.js';
import { TYPE_TIME, gameQuestion, runBadges, isLogic } from '../data-rush-questions.js';

const SEEDS = ['a1', 'k3j9x', 'zz9', 'q', 'logic'];

// The draft a student who answers q correctly would have.
function rightDraft(q) {
  const bits = {}, slots = {};
  if (q.kind === 'situ' || q.kind === 'table') q.answers.forEach((a, k) => { bits['q' + k] = String(a); });
  if (['gap', 'name3', 'whichGate'].includes(q.kind)) q.answers.forEach((a, k) => { slots['s' + k] = a; });
  if (q.kind === 'nameCircuit') Object.assign(slots, q.build);
  if (q.kind === 'trace') for (let k = 0; k < q.Q.length; k++) { bits['P' + k] = q.P[k]; bits['Q' + k] = q.Q[k]; }
  if (q.kind === 'build') Object.assign(slots, buildItem(q.layout, q.item).build);
  return { bits, slots };
}
const allQuestions = () => SEEDS.flatMap(seed => Object.keys(LADDERS).flatMap(t =>
  Array.from({ length: LADDERS[t].length }, (_, st) => [0, 1, 2].map(r => ladderQuestion(t, st, seed, r))).flat()));

describe('gates', () => {
  it('follow their rules', () => {
    expect(gateColumn('AND')).toBe('0001');
    expect(gateColumn('OR')).toBe('0111');
    expect(gateColumn('NOT')).toBe('10');
    expect(gate('NOT', 0)).toBe(1);
    expect(arity('NOT')).toBe(1);
    expect(arity('AND')).toBe(2);
    for (const g of GATE_NAMES) expect(gateFromColumn(gateColumn(g))).toBe(g);
    expect(gateFromColumn('0110')).toBeNull();
  });
  it('rows count up in binary, A on the left', () => {
    expect(inputRows(2)).toEqual([[0, 0], [0, 1], [1, 0], [1, 1]]);
    expect(inputRows(1)).toEqual([[0], [1]]);
    expect(inputRows(3)).toHaveLength(8);
    expect(inputRows(3)[5]).toEqual([1, 0, 1]);
  });
});

describe('circuits', () => {
  it('evaluate gate by gate', () => {
    const b = { g1: 'NOT', g2: 'AND' };
    expect(circuitColumn('notIn', b)).toBe('0100');   // (NOT A) AND B
    expect(slotColumn('notIn', b, 'g1')).toBe('1100');
    expect(circuitColumn('notOut', { g1: 'AND', g2: 'NOT' })).toBe('1110');
    expect(circuitColumn('three', { g1: 'OR', g2: 'AND' })).toBe('00010101');
    expect(circuitColumn('threeNot', { g1: 'AND', g2: 'NOT', g3: 'OR' })).toBe('10101011');
  });
  it('are unfinished while a gate or pin is missing, or a gate does not fit', () => {
    expect(circuitColumn('notIn', { g1: 'NOT' })).toBeNull();
    expect(circuitColumn('notIn', { g1: 'AND', g2: 'AND' })).toBeNull();
    expect(circuitColumn('notIn', { g1: 'NOT', g2: 'AND', 'g1.0': 'A' }, true)).toBeNull();
    expect(evalCircuit('notIn', { g1: 'NOT' }, { A: 0, B: 1 }).vals.g1).toBe(1);
    expect(fits('notIn', 'g1', 'NOT')).toBe(true);
    expect(fits('notIn', 'g2', 'NOT')).toBe(false);
  });
  it('pins: the student chooses which input goes where', () => {
    const b = { g1: 'NOT', g2: 'AND', 'g1.0': 'B', 'g2.1': 'A' };
    expect(circuitColumn('notIn', b, true)).toBe('0010');   // A AND NOT B
    expect(pinKeys('notIn')).toEqual(['g1.0', 'g2.1']);
    expect(pinKeys('threeNot')).toEqual(['g1.0', 'g1.1', 'g2.0']);
    expect(slotIds('threeNot')).toEqual(['g1', 'g2', 'g3']);
  });
  it('write out with brackets round inner gates', () => {
    expect(exprString('notIn', { g1: 'NOT', g2: 'OR' })).toBe('(NOT A) OR B');
    expect(exprString('threeNot', { g1: 'AND', g2: 'NOT', g3: 'OR' })).toBe('(A AND B) OR (NOT C)');
    expect(outWithP('notOut', { g1: 'AND', g2: 'NOT' })).toBe('NOT P');
    expect(outWithP('three', { g1: 'AND', g2: 'OR' })).toBe('P OR C');
  });
  it('every layout has its fitting builds', () => {
    expect(allBuilds('one')).toHaveLength(2);
    expect(allBuilds('threeNot')).toHaveLength(4);
    for (const id of Object.keys(LAYOUTS)) for (const b of allBuilds(id)) expect(circuitColumn(id, b)).not.toBeNull();
  });
});

describe('scenarios and build items', () => {
  it('each sentence has its gate word once, in capitals', () => {
    for (const [g, list] of Object.entries(SCENARIOS)) {
      expect(list.length).toBeGreaterThanOrEqual(4);
      for (const s of list) {
        expect(s.text.match(/\b(AND|OR|NOT)\b/g)).toEqual([g]);
        expect(gapText(s)).toContain('___');
        expect(scenarioGate(s.id)).toBe(g);
        expect(scenario(s.id)).toBe(s);
      }
    }
  });
  it('every build item works, fits its layout and differs from the others in its pool where it must', () => {
    for (const [id, list] of Object.entries(BUILDS)) {
      expect(list.length).toBeGreaterThanOrEqual(id === 'notOut' ? 2 : 3);   // notOut: NAND and NOR are the only fair targets
      for (const it of list) {
        for (const g of slotIds(id)) expect(fits(id, g, it.build[g])).toBe(true);
        expect(circuitColumn(id, it.build, id !== 'one')).toMatch(/^[01]+$/);
        if (it.text) {
          // The story names every input and uses the gates in the build.
          for (const x of LAYOUTS[id].inputs) expect(it.ins[x]).toBeTruthy();
          for (const g of new Set(slotIds(id).map(s => it.build[s]))) expect(it.text).toContain(g);
        }
      }
    }
    // The table-only steps never give the same target twice in a row.
    for (const id of ['notOut', 'notIn']) {
      const cols = BUILDS[id].filter(it => !it.text).map(it => circuitColumn(id, it.build, true));
      expect(cols.length).toBeGreaterThanOrEqual(2);
      expect(new Set(cols).size).toBe(cols.length);
    }
  });
});

describe('ladders', () => {
  it('step counts', () => {
    expect(STEP_COUNT).toEqual({ 0: 4, 1: 4, 2: 5, 3: 3, 4: 4 });
    expect(TASK_COUNT).toBe(6);
    // No three-gate build from a table: too hard for Year 8 (Nick, 2026-11-25).
    expect(LADDERS[4].map(s => s.layout)).toEqual(['one', 'notIn', 'notIn', 'three']);
  });
  it('the same seed gives the same question; a retry gives a different one where it can', () => {
    for (const seed of SEEDS) for (const t of Object.keys(LADDERS)) for (let st = 0; st < LADDERS[t].length; st++) {
      expect(ladderQuestion(t, st, seed, 1)).toEqual(ladderQuestion(t, st, seed, 1));
      const a = ladderQuestion(t, st, seed, 0), b = ladderQuestion(t, st, seed, 1);
      const fixed = LADDERS[t][st].kind === 'table' && LADDERS[t][st].gate !== 'pick';
      if (!fixed) expect(b.key).not.toBe(a.key);
    }
  });
  it('a right draft passes and an empty one gets a hint, not a mark', () => {
    for (const q of allQuestions()) {
      const d = rightDraft(q);
      expect(shapeHint(q, d)).toBe('');
      expect(checkLadder(q, d).ok).toBe(true);
      expect(shapeHint(q, { bits: {}, slots: {} })).not.toBe('');
      expect(workingFor(q).length).toBeGreaterThan(10);
    }
  });
  it('a wrong answer marks just that part', () => {
    const q = ladderQuestion(2, 0, 'a1');   // AND table
    const d = rightDraft(q);
    d.bits.q1 = '1';
    const { ok, results } = checkLadder(q, d);
    expect(ok).toBe(false);
    expect(results).toEqual({ q0: true, q1: false, q2: true, q3: true });
  });
  it('situations: 3 different rows for AND/OR, both rows for NOT', () => {
    for (const seed of SEEDS) {
      const and = ladderQuestion(0, 0, seed);
      expect(new Set(and.rows.map(String)).size).toBe(3);
      expect(and.answers).toEqual(and.rows.map(([a, b]) => a & b));
      const not = ladderQuestion(0, 2, seed);
      expect(not.rows).toHaveLength(2);
    }
  });
  it('the gap step uses one sentence per gate, with evidence that tells AND from OR', () => {
    for (const seed of SEEDS) for (let r = 0; r < 4; r++) {
      const q = ladderQuestion(0, 3, seed, r);
      expect([...q.answers].sort()).toEqual(['AND', 'NOT', 'OR']);
      q.ids.forEach((id, k) => {
        const g = scenarioGate(id), ev = q.evidence[k];
        if (g === 'NOT') return expect(ev).toHaveLength(2);
        const other = g === 'AND' ? 'OR' : 'AND';
        // At least one row where the other gate would give a different result.
        expect(ev.some(({ r: row, out }) => gate(other, ...row) !== out)).toBe(true);
        for (const { r: row, out } of ev) expect(gate(g, ...row)).toBe(out);
      });
    }
  });
  it('naming: three symbols in a shuffled order; circuits name every gate', () => {
    const orders = new Set(SEEDS.map(s => ladderQuestion(1, 0, s).order.join()));
    expect(orders.size).toBeGreaterThan(1);
    const q = ladderQuestion(1, 3, 'a1');
    expect(q.layout).toBe('threeNot');
    expect(q.answers).toHaveLength(3);
    expect(q.answers[1]).toBe('NOT');
  });
  it('trace: P is the first gate, Q the whole circuit', () => {
    for (const seed of SEEDS) {
      const q = ladderQuestion(3, 3, seed);
      expect(q.P).toHaveLength(8);
      expect(q.Q).toBe(circuitColumn('three', q.build));
    }
  });
  it('build: any circuit with the right table is accepted, and a wrong one marks the wrong rows', () => {
    const q = { ...LADDERS[4][1], task: 4, step: 1, item: 'heat', target: circuitColumn('notIn', buildItem('notIn', 'heat').build, true) };
    expect(q.target).toBe('0100');
    expect(checkLadder(q, { slots: { g1: 'NOT', g2: 'AND', 'g1.0': 'A', 'g2.1': 'B' } }).ok).toBe(true);
    const wrong = checkLadder(q, { slots: { g1: 'NOT', g2: 'AND', 'g1.0': 'B', 'g2.1': 'A' } });   // A AND NOT B: 0010
    expect(wrong.ok).toBe(false);
    expect(wrong.results).toEqual({ r0: true, r1: false, r2: false, r3: true });
    // The ride story: (A AND B) OR C, written the other way round, still passes.
    const ride = { ...LADDERS[4][3], task: 4, step: 3, item: 'ride', target: circuitColumn('three', buildItem('three', 'ride').build, true) };
    expect(checkLadder(ride, { slots: { g1: 'AND', g2: 'OR', 'g1.0': 'B', 'g1.1': 'A', 'g2.1': 'C' } }).ok).toBe(true);
    expect(shapeHint(ride, { slots: { g1: 'AND', g2: 'OR' } })).toContain('input');
  });
  it('the three-input trace is a ★ extension after Task 4, not a step needed to pass it', () => {
    expect(LADDERS[3].map(st => st.layout)).toEqual(['notIn', 'notIn', 'notOut', 'three']);
    expect([0, 1, 2, 3].map(st => isExtStep(3, st))).toEqual([false, false, false, true]);
    // Extension steps only ever come after the required ones.
    for (const t of Object.keys(LADDERS)) LADDERS[t].forEach((st, k) => { if (k < STEP_COUNT[t]) expect(st.ext).toBeFalsy(); });
  });
  it('trace and build keep the same circuit on a retry; the hint names the gates but never gives the answer', () => {
    expect(['trace', 'build'].every(keepsOnRetry)).toBe(true);
    expect(['situ', 'table', 'name3', 'nameCircuit', 'gap', 'whichGate'].some(keepsOnRetry)).toBe(false);
    for (const seed of SEEDS) for (let st = 0; st < LADDERS[3].length; st++) {
      const q = ladderQuestion(3, st, seed, 0);
      const d = rightDraft(q);
      d.bits.Q0 = d.bits.Q0 === '1' ? '0' : '1';
      const { results } = checkLadder(q, d);
      const hint = fixHint(q, results);
      expect(hint).toContain(`P = ${pExpr(q.layout, q.build)}`);
      expect(hint).toContain(`Q = ${outWithP(q.layout, q.build)}`);
      expect(hint).not.toContain(q.Q);          // the answer column isn't in it
      expect(hint).not.toMatch(/Q = [01]/);
    }
    const q = { ...LADDERS[4][1], task: 4, step: 1, item: 'heat', target: '0100' };
    const { results } = checkLadder(q, { slots: { g1: 'NOT', g2: 'AND', 'g1.0': 'B', 'g2.1': 'A' } });
    const hint = fixHint(q, results);
    expect(hint).toContain('A = 0, B = 1; A = 1, B = 0');
    expect(hint).not.toContain('NOT A');      // not the circuit that works
  });
  it('the P heading is the first gate', () => {
    expect(pExpr('notIn', { g1: 'NOT', g2: 'AND' })).toBe('NOT A');
    expect(pExpr('three', { g1: 'OR', g2: 'AND' })).toBe('A OR B');
    expect(outWithP('three', { g1: 'OR', g2: 'AND' })).toBe('P AND C');
  });
  it('every build from a table uses both inputs once (no NOT A that needs A on both inputs)', () => {
    for (const it of BUILDS.notOut) {
      expect(new Set([it.build['g1.0'], it.build['g1.1']])).toEqual(new Set(['A', 'B']));
      expect(['1100', '1010']).not.toContain(circuitColumn('notOut', it.build, true));
    }
  });
  it('cooldowns grow 5, 10, 15', () => {
    expect([1, 2, 3, 7].map(cooldownSeconds)).toEqual([5, 10, 15, 15]);
  });
});

describe('plenary', () => {
  it('MCQs: four options, the right one is never systematically longest', () => {
    for (const q of PLENARY_POOL) {
      expect(q.opts).toHaveLength(4);
      expect(q.opts.map(o => o[0])).toContain(q.a);
      const right = q.opts.find(o => o[0] === q.a)[1].length;
      const longest = Math.max(...q.opts.map(o => o[1].length));
      expect(right).toBeLessThanOrEqual(longest);
    }
    const longestRight = PLENARY_POOL.filter(q => {
      const lens = q.opts.map(o => o[1].length);
      return q.opts.find(o => o[0] === q.a)[1].length === Math.max(...lens) && new Set(lens).size > 1;
    });
    expect(longestRight.length).toBeLessThan(PLENARY_POOL.length / 2);
  });
  it('draws 3 MCQs and 2 tables', () => {
    for (const seed of SEEDS) for (let a = 0; a < 3; a++) {
      const items = drawPlenary(seed, a);
      expect(items).toHaveLength(PLENARY_LENGTH);
      expect(items.filter(i => i.type === 'mcq')).toHaveLength(3);
      for (const t of items.filter(i => i.type === 'tcol')) expect(tcolAnswer(t)).toMatch(/^[01]{4}$/);
    }
    expect(optionOrder(PLENARY_POOL[0], 'a1', 0)).toEqual(optionOrder(PLENARY_POOL[0], 'a1', 0));
  });
});

describe('Logic Rush builds over the unit (settings for the shared game: data-rush-questions.test.js tests the game)', () => {
  const { levels } = RUSH;
  const kinds = (seed, from, to) => Array.from({ length: to - from }, (_, k) => gameQuestion(levels, seed, from + k).type);
  it('opens with one of each logic kind, and the first 12 are logic only (about two minutes)', () => {
    for (const seed of SEEDS) {
      expect(kinds(seed, 0, 4)).toEqual(['sym', 'trio', 'col', 'name']);
      expect(kinds(seed, 0, levels[1].from).every(isLogic)).toBe(true);
      const firstTwoMinutes = kinds(seed, 0, levels[1].from).reduce((s, t) => s + TYPE_TIME[t], 0);
      expect(firstTwoMinutes).toBeGreaterThanOrEqual(120);
    }
  });
  it('hex joins at Level 2, adding at Level 3, denary at Level 4, newest lesson first', () => {
    const lv = n => levels[n].mix.map(m => m.split(':')[0]);
    expect(lv(1).some(t => /nib2h|h2nib/.test(t))).toBe(true);
    expect(lv(1).some(t => t.startsWith('add') || /b2d|d2b/.test(t))).toBe(false);
    expect(lv(2).some(t => t.startsWith('add'))).toBe(true);
    expect(lv(2).some(t => /b2d|d2b/.test(t))).toBe(false);
    expect(lv(3).some(t => /b2d|d2b/.test(t))).toBe(true);
    // Logic stays in every level, and circuits drawn with symbols from Level 2.
    for (let n = 0; n < levels.length; n++) expect(lv(n).some(isLogic)).toBe(true);
    expect(lv(0)).toContain('sym');
    for (let n = 1; n < levels.length; n++) expect(lv(n)).toContain('circ');
  });
  it('keeps the badge names students have already earned', () => {
    const b = runBadges(levels, { played: 21, maxStreak: 6, fast: 5, perfect: true, overflow: 0, score: 12000 });
    expect(b).toMatchObject({ hex: true, adder: true, unit: false });
  });
});

describe('glossary', () => {
  it('short plain meanings, and none for AND/OR/NOT', () => {
    for (const [, def] of GLOSSARY) expect(def.length).toBeLessThanOrEqual(80);
    expect(glossaryDef('Truth table')).toMatch(/output for every input/);
    expect(glossaryDef('gates')).toBeTruthy();
    for (const g of GATE_NAMES) expect(glossaryDef(g)).toBeUndefined();
    for (const id of NO_GLOSS) expect(PLENARY_POOL.some(q => q.id === id)).toBe(true);
  });
});
