// Exam Rush's questions and scoring (exam-rush-items.js), on the 1.3a prototype's data.
import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import * as L4 from './L4_Networks_and_Topologies/checkers.js';
import { SERIES } from './series.js';
import {
  gapSentence, itemTime, makeOrder, multiplier, nextRank, points, rankFor, rushItems, rushProblems, shownOptions, tickPrompt,
} from './exam-rush-items.js';

const items = rushItems(L4);
const byId = id => items.find(i => i.id === id);

test('every lesson in the series exists and its items are sound', () => {
  for (const f of SERIES) expect(existsSync(new URL(`./${f}/checkers.js`, import.meta.url)), f).toBe(true);
  expect(rushProblems(items)).toEqual([]);
  expect(items.length).toBeGreaterThanOrEqual(40);
});

test('items come from the 1-mark kinds only, never open answers, the marker or the slips', () => {
  const ids = items.map(i => i.id);
  for (const id of ['q1a', 'q1c', 'q2a', 'q3a', 'q5a', 'q6a', 'q7a', 'q8a', 'w4b']) expect(ids.some(x => x === id || x.startsWith(id + '_'))).toBe(false);
  expect(byId('w1a2')).toMatchObject({ lead: 'LAN or WAN?', options: ['WAN', 'LAN'] });
  expect(byId('q1b').q).toBe('Each computer has a unique MAC address. Identify the hardware that holds it.');
  expect(byId('q1d_r1c1')).toMatchObject({ lead: 'Hardware?', q: 'Connects the surgery\'s LAN to the internet' });
  expect(byId('q1d_r1c1').options[0]).toBe('router');
  expect(byId('rush1').options[0]).toBe('DNS');
});

test('a gap item shows its own sentence, the other gaps filled, and never offers another right word', () => {
  expect(gapSentence('A [[x]] b [[y]]. C [[z]] d.', 1)).toMatch(/^A x b <span[^>]*>______<\/span>\.$/);
  expect(gapSentence('A [[x]] b [[y]]. C [[z]] d.', 2)).toMatch(/^C <span/);
  const it = byId('w1b_g2');
  expect(it.options[0]).toBe('switch');
  expect(it.options.slice(1)).not.toContain('switch');
});

test('match-the-reason items use the decoys, not the other points\' reasons', () => {
  const it = byId('w5a_g2'), p = L4.CHUNKS.at(-1).warmup[0];
  expect(it.lead).toBe('Which change?');
  expect(it.options.slice(1).every(o => p.decoys.includes(o))).toBe(true);
});

test('tick stems read as questions', () => {
  expect(tickPrompt('Tick (✓) <b>one</b> box to identify the attack.')).toBe('Identify the attack.');
});

test('a run: same seed, same questions; every item once a round; options shuffled with one right', () => {
  const a = makeOrder(items, [], 'abc'), b = makeOrder(items, [], 'abc');
  const round = Array.from({ length: items.length }, (_, i) => a(i));
  expect(round.map(x => x.id)).toEqual(Array.from({ length: items.length }, (_, i) => b(i).id));
  expect(new Set(round.map(x => x.id)).size).toBe(items.length);
  expect(a(items.length)).not.toBe(a(items.length - 1));
  const opts = shownOptions(byId('q1b'), 'abc', 0);
  expect(opts.filter(o => o.ok)).toHaveLength(1);
  expect(opts.find(o => o.ok).text).toBe('NIC');
});

test('earlier lessons join each round, about a third as many', () => {
  const earlier = items.slice(0, 30).map(i => ({ ...i, id: 'old_' + i.id }));
  const cur = items.slice(0, 12);
  const order = makeOrder(cur, earlier, 's');
  const round = Array.from({ length: 16 }, (_, i) => order(i).id);
  expect(round.filter(id => id.startsWith('old_'))).toHaveLength(4);
});

test('timing, points and ranks', () => {
  const short = byId('w1a1'), long = byId('w5a_g0');
  expect(itemTime(short, 0)).toBeGreaterThanOrEqual(7);
  expect(itemTime(long, 0)).toBeGreaterThan(itemTime(short, 0));
  expect(itemTime(long, 60)).toBeLessThan(itemTime(long, 0));
  expect(itemTime(short, 200)).toBeGreaterThanOrEqual(5);
  expect([0, 2, 3, 6, 10].map(multiplier)).toEqual([1, 1, 2, 3, 4]);
  expect(points(10, 10, 1)).toBe(200);
  expect(points(0, 10, 3)).toBe(200);
  expect(rankFor(0)).toBe('Candidate');
  expect(rankFor(3000)).toBe('Senior marker');
  expect(nextRank(999)).toEqual([1000, 'Marker']);
  expect(nextRank(60000)).toBe(null);
});
