import { describe, expect, test } from 'vitest';
import {
  ruleMatches, matchesAny, commandWord, cellOk, evalWorking, markPart, maxMarks, partBlocker,
  calcScore, examMark, examShare, specSummary, dataProblems, tooManyWrong, unlockedBy, flaggable,
  boldRuns, exactRules, earns, openFor, boxList, OTHER,
} from './exam-room-marking.js';

describe('rules', () => {
  test('every group must appear; / is or; words match as prefixes', () => {
    expect(ruleMatches('Fewer data collisions', 'few/less collision')).toBe(true);
    expect(ruleMatches('fewer errors', 'few/less collision')).toBe(false);
  });
  test('_ joins a phrase, = is a whole word', () => {
    expect(ruleMatches('no single point of failure', 'single_point')).toBe(true);
    expect(ruleMatches('a single fault point', 'single_point')).toBe(false);
    expect(ruleMatches('it is a LAN', '=lan')).toBe(true);
    expect(ruleMatches('language', '=lan')).toBe(false);
  });
  test('punctuation and apostrophes are ignored', () => expect(matchesAny("it's the switch's job", ['switchs job'])).toBe(true));
  test('command word from the start of a stem', () => {
    expect(commandWord('<b>Explain</b> two reasons')).toBe('Explain');
    expect(commandWord('The surgery wants…')).toBe('');
  });
});

describe('table cells', () => {
  test('alternatives ignore case and spaces', () => expect(cellOk({ a: 'NIC|network interface card' }, 'Network Interface Card')).toBe(true));
  test('numbers with a tolerance and units', () => {
    expect(cellOk({ num: 2.5, tol: 0.05 }, '2.52 MB')).toBe(true);
    expect(cellOk({ num: 2.5 }, '25')).toBe(false);
  });
  test('working must be a calculation that gives the value', () => {
    expect(evalWorking('8 × 44100 × 60')).toBe(21168000);
    expect(cellOk({ working: 21168000 }, '8 x 44100 x 60')).toBe(true);
    expect(cellOk({ working: 21168000 }, '21168000')).toBe(false);
    expect(evalWorking('alert(1)')).toBeNaN();
  });
});

const short = { id: 's', kind: 'short', boxes: 2, mps: [
  { id: 'a', accept: ['collision'] }, { id: 'b', accept: ['eas add'] },
], refuse: [{ m: 'fast', ann: 'NE', why: 'why' }] };
const explain = { id: 'e', kind: 'explain', boxes: 2, per: 2, mps: [
  { id: 'bw', accept: ['bandwidth'], exp: [{ accept: ['data per second'] }] },
  { id: 'u', accept: ['users'], exp: [{ accept: ['shar'] }] },
] };

describe('open answers', () => {
  test('a point earns once across spaces (REP)', () => {
    const r = markPart(short, { s_b0: 'fewer collisions', s_b1: 'no collisions' });
    expect(r.marks).toBe(1);
    expect(r.boxes.s_b1.ann).toBe('REP');
  });
  test('refusals note why nothing scored', () => expect(markPart(short, { s_b0: 'faster', s_b1: '' }).boxes.s_b0.ann).toBe('NE'));
  test('explain: point, then expansion of the same point', () => {
    expect(markPart(explain, { e_b0: 'bandwidth: more data per second', e_b1: 'users share it' }).marks).toBe(4);
    expect(markPart(explain, { e_b0: 'more data per second', e_b1: '' }).marks).toBe(0);
  });
  test('blank spaces block a check', () => expect(partBlocker(short, { s_b0: 'x' })).toMatch(/every answer space/));
});

describe('closed kinds', () => {
  const tick2 = { id: 't', kind: 'tick', opts: [['a', ''], ['b', ''], ['c', '']], a: ['a', 'b'] };
  test('tick two: one mark per right tick, none for too many', () => {
    expect(markPart(tick2, { t: ['a', 'c'] }).marks).toBe(1);
    expect(markPart(tick2, { t: ['a', 'b', 'c'] }).marks).toBe(0);
    expect(partBlocker(tick2, { t: ['a'] })).toMatch(/Tick 2 boxes/);
  });
  test('table by row: a row scores only when all of it is right', () => {
    const t = { id: 'tt', kind: 'table', markBy: 'row', head: ['x', 'y', 'z'], rows: [['1', { a: '1' }, { a: '1' }], ['2', { a: '10' }, { a: '2' }]] };
    expect(maxMarks(t)).toBe(2);
    expect(markPart(t, { tt_r0c1: '1', tt_r0c2: '1', tt_r1c1: '10', tt_r1c2: 'x' }).marks).toBe(1);
  });
  test('more than half wrong is blind', () => {
    expect(tooManyWrong({ a: false, b: false, c: true })).toBe(true);
    expect(tooManyWrong({ a: false, b: true })).toBe(false);
  });
});

describe('scores', () => {
  const qs = [
    { id: 'q1', style: 'exam', parts: [{ id: 'x', kind: 'grid', spec: 'k', cols: ['A', 'B'], rows: [{ id: 'r1', a: 0 }, { id: 'r2', a: 1 }] }] },
    { id: 'q2', style: 'recall', parts: [{ id: 'y', kind: 'grid', spec: 'k', cols: ['A', 'B'], rows: [{ id: 'r3', a: 0 }, { id: 'r4', a: 1 }] }] },
    { id: 'q3', style: 'exam', level: 'challenge', parts: [{ id: 'z', kind: 'grid', spec: 'k', cols: ['A', 'B'], rows: [{ id: 'r5', a: 0 }] }] },
  ];
  test('80 for best marks, 20 for first-time marks; challenges left out', () => {
    expect(calcScore(qs, { x: 2, y: 2 }, { x: 2, y: 1 })).toBe(95);
    expect(calcScore(qs, { x: 1 }, { x: 1 })).toBe(25);
  });
  test('exam mark and exam share', () => {
    expect(examMark(qs, { x: 1, y: 2 })).toEqual({ got: 3, of: 4 });
    expect(examShare(qs)).toBe(0.5);
  });
  test('spec summary RAG', () => {
    expect(specSummary(qs, { x: 2, y: 1 }, { k: 'Topic' })[0]).toMatchObject({ got: 3, of: 4, rag: 'amber' });
  });
  test('data problems catch a bad spec ref and too few exam marks', () => {
    const bad = [{ id: 'q', style: 'recall', parts: [{ id: 'p', kind: 'grid', spec: 'nope', cols: ['A'], rows: [{ id: 'r', a: 0 }] }] }];
    expect(dataProblems(bad, {})).toEqual(expect.arrayContaining([expect.stringMatching(/not in SPEC/), expect.stringMatching(/at least 50%/)]));
  });
  test('unlock words, and the teacher word opens everything', () => {
    expect(unlockedBy(' Packet ', { 2: 'packet', 3: 'frame' })).toBe(2);
    expect(unlockedBy('outwood', { 2: 'packet', 3: 'frame' })).toBe(3);
    expect(unlockedBy('nope', { 2: 'packet' })).toBe(0);
  });
});

const it = test;
describe('flags upheld by the examiner', () => {
  const short = { id: 'f', kind: 'short', spec: 's', boxes: 2, stem: 'Identify two…', mps: [
    { id: 'a', text: 'A', accept: ['apple'] }, { id: 'b', text: 'B', accept: ['banana'] }] };
  const explain = { id: 'e', kind: 'explain', spec: 's', boxes: 1, per: 2, stem: 'Explain…', mps: [
    { id: 'p', text: 'P', accept: ['point'], exp: [{ text: 'so', accept: ['because'] }] }] };
  it('adds the mark point the examiner gave, only while the words are the same', () => {
    const A = { f_b0: 'apple', f_b1: 'a yellow curved fruit', f_b1_fl: { t: 'a yellow curved fruit', c: ['b'] } };
    expect(markPart(short, A).marks).toBe(2);
    expect(markPart(short, A).boxes.f_b1.flag).toEqual(['b']);
    expect(markPart(short, { ...A, f_b1: 'a yellow fruit' }).marks).toBe(1);
  });
  it('never gives a point twice, or more than the space can earn', () => {
    expect(markPart(short, { f_b0: 'apple', f_b1: 'fruit', f_b1_fl: { t: 'fruit', c: ['a'] } }).marks).toBe(1);
    expect(markPart(short, { f_b0: 'x', f_b0_fl: { t: 'x', c: ['a', 'b'] } }).marks).toBe(1);
  });
  it('explain: the expansion after the rules found the point, or point and expansion together', () => {
    expect(markPart(explain, { e_b0: 'point, as it is', e_b0_fl: { t: 'point, as it is', c: ['p.0'] } }).marks).toBe(2);
    expect(markPart(explain, { e_b0: 'it is like that as it is', e_b0_fl: { t: 'it is like that as it is', c: ['p', 'p.0'] } }).marks).toBe(2);
    expect(markPart(explain, { e_b0: 'zzz', e_b0_fl: { t: 'zzz', c: ['p.0'] } }).marks).toBe(0);
    expect(markPart(explain, { e_b0: 'point' }).boxes.e_b0.ann).toBe('NE');
  });
  it('only written answers can be flagged', () => {
    expect(flaggable(short)).toBe(true);
    expect(flaggable({ ...short, flag: false })).toBe(false);
    expect(flaggable({ kind: 'table' })).toBe(false);
    const qs = [{ id: 'q', style: 'exam', title: 't', parts: [{ id: 't1', kind: 'tick', spec: 's', flag: true, stem: 'Tick…', opts: [['a', 'A'], ['b', 'B']], a: 'a' }] }];
    expect(dataProblems(qs, { s: 'S' }).join()).toMatch(/only short and explain/);
  });
  it('refuses two gaps with no word between them (Nick, 2026-12-13)', () => {
    const gaps = text => [{ id: 'q', style: 'exam', title: 't', parts: [{ id: 'g', kind: 'gaps', spec: 's', stem: 'Fill…', bank: ['a', 'b', 'c'], text }] }];
    expect(dataProblems(gaps('The [[a]] [[b]] it.'), { s: 'S' }).join()).toMatch(/next to each other/);
    expect(dataProblems(gaps('The [[a]], [[b]] it.'), { s: 'S' }).join()).toMatch(/next to each other/);
    expect(dataProblems(gaps('The [[a]] then [[b]] it.'), { s: 'S' }).join()).not.toMatch(/next to each other/);
  });
});

describe('OCR conventions: bold needs the concept, underlined needs the exact words', () => {
  test('the markup is read from the mark point text', () => {
    expect(boldRuns('No **control** over **security**')).toEqual(['control', 'security']);
    expect(exactRules('storing in variable __message__')).toEqual(['=message']);
    expect(exactRules('__same time__ or __total/sum__')).toEqual(['=same_time', '=total/=sum']);
  });
  test('bold: an accept rule is not enough without every key concept', () => {
    const m = { text: 'Less cost of **cables**', accept: ['less/cheaper cost/cabl'], key: ['cabl/wire'] };
    expect(earns('less cost', m)).toBe(false);
    expect(earns('fewer wires, so less cost', m)).toBe(true);
  });
  test('underlined: the exact words, as whole words', () => {
    const m = { text: 'stores it in __message__', accept: ['stor/assign'] };
    expect(earns('stores it in message', m)).toBe(true);
    expect(earns('stores it in messages', m)).toBe(false);
    expect(earns('stores it in msg', m)).toBe(false);
  });
  test('a refusal with no note gives a cross, not NE', () => {
    const p = { id: 'o', kind: 'short', boxes: 1, mps: [{ id: 'a', text: 'A', accept: ['apple'] }],
      refuse: [{ m: 'fast', src: '2025/01 Q4: "Do not accept faster"', why: 'Speed depends on the media.' }] };
    const b = markPart(p, { o_b0: 'it is faster' }).boxes.o_b0;
    expect([b.ann, b.why]).toEqual([null, 'Speed depends on the media.']);
  });
  test('data checks: bold needs key, key needs bold, refusals name their source', () => {
    const qs = [{ id: 'q', style: 'exam', title: 't', parts: [{ id: 'o', kind: 'short', spec: 's', boxes: 2,
      mps: [{ id: 'a', text: 'No **control**', accept: ['control'] }, { id: 'b', text: 'Plain', accept: ['plain'], key: ['plain'] }],
      refuse: [{ m: 'x', ann: 'TV', src: 'ours', why: '' }, { m: 'y', why: '' }, { m: 'z', ann: 'TV', src: '2024/01 Q1: "x is NE"', why: '' }] }] }];
    const out = dataProblems(qs, { s: 'S' }).join('\n');
    expect(out).toMatch(/o a: the scheme's bold words need key rules/);
    expect(out).toMatch(/o b: key rules but no \*\*bold\*\*/);
    expect(out).toMatch(/refusal "x" is ours, so it can't carry the examiner's TV/);
    expect(out).toMatch(/refusal "y" needs src/);
    expect(out).toMatch(/refusal "z" is TV, but its src doesn't say TV/);
  });
});

describe('open lists ("e.g." in the scheme)', () => {
  const base = { id: 'o', kind: 'short', spec: 's', boxes: 2, mps: [{ id: 'a', text: 'Needs internet', accept: ['internet'] }] };
  const open = { ...base, open: { category: 'drawback of the cloud', fit: '"less secure" alone is not enough.' } };
  const mark = (p, b0, b1 = '') => markPart(p, { o_b0: b0, o_b1: b1 });
  test('an answer we do not know is not recognised (amber), not wrong, and scores 0', () => {
    const r = mark(open, 'needs the internet', 'the provider might put prices up');
    expect(r.marks).toBe(1);
    expect(r.boxes.o_b1).toMatchObject({ marks: 0, ann: 'NR', unrec: true });
    expect(r.boxes.o_b1.why).toMatch(/any valid drawback of the cloud\. Check yours: "less secure"/);
  });
  test('a closed list gives a cross, and so does a very short answer on an open one', () => {
    expect(mark(base, 'the provider might put prices up').boxes.o_b0).toMatchObject({ ann: null });
    expect(mark(open, 'prices').boxes.o_b0).toMatchObject({ ann: null });
    expect(mark(open, 'prices').boxes.o_b0.unrec).toBeUndefined();
  });
  test('a refusal or a repeat still wins over not recognised', () => {
    const p = { ...open, refuse: [{ m: 'secur', ann: 'NE', src: 'x: "NE"', why: 'Say what could happen.' }] };
    expect(mark(p, 'it is a lot less secure').boxes.o_b0.ann).toBe('NE');
    expect(mark(open, 'needs internet', 'needs the internet too').boxes.o_b1.ann).toBe('REP');
  });
  test('a space can set its own open, or open: false', () => {
    const p = { ...base, boxes: [{ label: 'A', open: { category: 'x' } }, { label: 'B', open: false }], open: { category: 'y' } };
    expect(openFor(p, boxList(p)[0]).category).toBe('x');
    expect(openFor(p, boxList(p)[1])).toBe(null);
    expect(openFor(open, boxList(open)[0]).category).toBe('drawback of the cloud');
  });
  test('the examiner can give "other" for a valid answer not on the list, in more than one space', () => {
    const fl = t => ({ t, c: [OTHER] });
    const a = 'the provider might put prices up', b = 'staff will need to be trained to use it';
    const r = markPart(open, { o_b0: a, o_b0_fl: fl(a), o_b1: b, o_b1_fl: fl(b) });
    expect(r.marks).toBe(2);
    expect(markPart(base, { o_b0: a, o_b0_fl: fl(a) }).marks).toBe(0);
    const ex = { ...open, kind: 'explain', boxes: 1, per: 2, mps: [{ id: 'a', text: 'x', accept: ['internet'], exp: [{ text: 'y', accept: ['offline'] }] }] };
    expect(markPart(ex, { o_b0: a, o_b0_fl: { t: a, c: [OTHER, `${OTHER}.0`] } }).marks).toBe(2);
  });
  test('at most two open-list parts in a tab', () => {
    const parts = n => Array.from({ length: n }, (_, i) => ({ ...open, id: `o${i}` }));
    expect(dataProblems([{ id: 'q', style: 'exam', chunk: 'c', parts: parts(2) }], { s: 'S' }).join()).not.toMatch(/open-list parts/);
    expect(dataProblems([{ id: 'q', style: 'exam', chunk: 'c', parts: parts(3) }], { s: 'S' }).join()).toMatch(/c: 3 open-list parts \("e\.g\."\), at most 2 a tab/);
  });
  test('dataProblems wants every written part tagged, a category on each open list, and no mark point called other', () => {
    const q = parts => [{ id: 'q', style: 'exam', parts }];
    expect(dataProblems(q([base]), { s: 'S' }).join()).toMatch(/say how the scheme lists its answers/);
    expect(dataProblems(q([{ ...base, open: { fit: 'x' } }]), { s: 'S' }).join()).toMatch(/needs a category/);
    expect(dataProblems(q([{ ...base, open: false, mps: [...base.mps, { id: 'other', text: 'x', accept: ['x'] }] }]), { s: 'S' }).join()).toMatch(/"other" is kept/);
  });
});
