// Keeps the template's examples valid. Copy into a lesson as checkers.test.js, fix the import path
// ('../exam-room-marking.js' from Y11/J277_Revision/L<n>_Name/) and add real answers for every open part.
import { expect, test } from 'vitest';
import * as DATA from './J277_Revision_checkers.js';
import { dataProblems, markPart, sheetsOf } from '../Y11/J277_Revision/exam-room-marking.js';
import { rushItems, rushProblems } from '../Y11/J277_Revision/exam-rush-items.js';

const { CHUNKS, SPEC } = DATA;

const QUESTIONS = sheetsOf(CHUNKS);
const part = id => QUESTIONS.flatMap(q => q.parts).find(p => p.id === id);

test('no data problems (exam share, spec keys, every exam part fed by a warm-up card)', () => expect(dataProblems(QUESTIONS, SPEC)).toEqual([]));

test('Exam Rush items are sound', () => expect(rushProblems(rushItems(DATA))).toEqual([]));

test('open answers score what an examiner would give', () => {
  expect(markPart(part('q1a'), { q1a_b0: 'A virus', q1a_b1: 'Phishing emails' }).marks).toBe(2);
  // 2023/01 Q4(c) lists "Threat: Hacker", so hacking earns; "Physical threat // by example" takes an instance.
  expect(markPart(part('q1a'), { q1a_b0: 'Hacking', q1a_b1: 'A fire could destroy the server' }).marks).toBe(2);
  // Our own hint: a cross and the reason, never the examiner's NE/TV.
  const hint = markPart(part('q1a'), { q1a_b0: 'The internet', q1a_b1: 'A virus' }).boxes.q1a_b0;
  expect([hint.ann, hint.why]).toEqual([null, expect.stringMatching(/name what attacks/)]);
  // An open list: a threat we don't know is amber (NR), not a cross.
  expect(markPart(part('q1a'), { q1a_b0: 'A disgruntled employee deleting files', q1a_b1: 'A virus' }).boxes.q1a_b0.ann).toBe('NR');
  // A bold concept (key) is needed as well as an accept rule.
  expect(markPart(part('q1a'), { q1a_b0: 'Trying every password', q1a_b1: 'A virus' }).marks).toBe(2);
  expect(markPart(part('q4c'), { q4c_b0: 'Staff can only see the files they need, so fewer people can leak them.' }).marks).toBe(2);
  expect(markPart(part('q4c'), { q4c_b0: 'Receptionists can only view the records so they cannot delete them by mistake.' }).marks).toBe(2);
});

test('match the reason: a decoy earns nothing', () => {
  const p = part('w2b');
  expect(markPart(p, { w2b_g0: p.pairs[0].reason, w2b_g1: p.pairs[1].reason }).marks).toBe(2);
  expect(markPart(p, { w2b_g0: p.decoys[0], w2b_g1: p.pairs[1].reason }).marks).toBe(1);
});
