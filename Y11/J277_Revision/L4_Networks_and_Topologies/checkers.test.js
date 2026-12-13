import { describe, expect, test } from 'vitest';
import { CHUNKS, SPEC } from './checkers.js';
import { dataProblems, markPart, examShare, sheetsOf, feedersOf } from '../exam-room-marking.js';

const QUESTIONS = sheetsOf(CHUNKS);

const part = id => QUESTIONS.flatMap(q => q.parts).find(p => p.id === id);
// Marks for a set of answers typed into the spaces of an open question, in order.
const marksFor = (id, ...texts) => markPart(part(id), Object.fromEntries(texts.map((t, i) => [`${id}_b${i}`, t]))).marks;

describe('1.3a Networks and topologies data', () => {
  test('no data problems', () => expect(dataProblems(QUESTIONS, SPEC)).toEqual([]));
  test('exam-style questions are at least half the marks', () => expect(examShare(QUESTIONS)).toBeGreaterThanOrEqual(0.5));
  test('every question part is fed by a warm-up card', () =>
    expect(QUESTIONS.filter(q => q.style !== 'warmup' && q.level !== 'challenge').flatMap(q => q.parts).filter(p => !feedersOf(QUESTIONS, p.id).length)).toEqual([]));
  test('the combined question draws on more than one chunk\'s warm-ups', () =>
    expect(new Set(['q8a'].flatMap(id => feedersOf(QUESTIONS, id).map(w => QUESTIONS.find(q => q.parts.includes(w)).chunk))).size).toBeGreaterThanOrEqual(3));
});

describe('Q4(a) LAN not WAN', () => {
  test('area and ownership both score', () => expect(marksFor('q1a', 'It is all in one building', 'The surgery owns the hardware')).toBe(2));
  test('the same point twice scores once', () => expect(marksFor('q1a', 'small area', 'it only covers one site')).toBe(1));
  test('"small" and "faster" get our hints, with no examiner note (the scheme gives none)', () => {
    const r = markPart(part('q1a'), { q1a_b0: 'It is small', q1a_b1: 'It is faster' });
    expect(r.marks).toBe(0);
    expect([r.boxes.q1a_b0.ann, r.boxes.q1a_b1.ann]).toEqual([null, null]);
    expect(r.boxes.q1a_b0.why).toMatch(/Small what/);
  });
  test('bold "not connecting networks": the concept must be there', () => {
    expect(marksFor('q1a', 'It does not connect separate networks together', 'nothing')).toBe(1);
    expect(marksFor('q1a', 'It does not link different sites', 'nothing')).toBe(1);
  });
});

describe('Q4(c) star benefit and drawback', () => {
  test('a good benefit and drawback', () =>
    expect(marksFor('q3a', 'It is easy to add new computers', 'If the switch fails the whole network goes down')).toBe(2));
  test('fewer collisions and the cost of the switch', () =>
    expect(marksFor('q3a', 'There are fewer data collisions', 'You have to buy a switch, which costs money')).toBe(2));
  test('speed or cheaper on its own is NE, as the 2024 scheme says', () => {
    const r = markPart(part('q3a'), { q3a_b0: 'It is faster', q3a_b1: 'It is cheaper' });
    expect(r.marks).toBe(0);
    expect([r.boxes.q3a_b0.ann, r.boxes.q3a_b1.ann]).toEqual(['NE', 'NE']);
  });
  test('faster data transmission is a benefit on the scheme', () =>
    expect(marksFor('q3a', 'Faster data transmission', 'The switch is a single point of failure')).toBe(2));
  test('bold words: "cables", "transmissions" and "central device/switch" must be there', () => {
    expect(marksFor('q3a', 'Less cost of cables', 'Extra cost of the switch')).toBe(2);
    expect(marksFor('q3a', 'Less cost', 'Extra cost')).toBe(0);
    expect(marksFor('q3a', 'The switch controls the network', 'nothing')).toBe(0);
    expect(marksFor('q3a', 'The switch can monitor the data being sent', 'nothing')).toBe(1);
  });
  test('a drawback written in the benefit space earns nothing there', () => {
    const r = markPart(part('q3a'), { q3a_b0: 'If the switch breaks everything stops', q3a_b1: 'nothing' });
    expect(r.marks).toBe(0);
    expect(r.boxes.q3a_b0.why).toMatch(/another answer space/);
  });
});

describe('Q4(d) performance factors: point + expansion', () => {
  test('two factors, each explained', () =>
    expect(marksFor('q5a',
      'Bandwidth, because more bandwidth means more data can be sent per second.',
      'The number of users, because they all share the bandwidth so each gets less.')).toBe(4));
  test('factors with no reason get the points only, and an NE note', () => {
    const r = markPart(part('q5a'), { q5a_b0: 'Bandwidth', q5a_b1: 'How many users there are' });
    expect(r.marks).toBe(2);
    expect(r.boxes.q5a_b0.ann).toBe('NE');
  });
  test('wireless interference from walls', () =>
    expect(marksFor('q5a', 'Using wireless instead of cables, as walls cause interference', 'too many devices so there are more collisions')).toBe(4));
});

describe('Q4(e) role of the switch', () => {
  test('three points in one answer', () =>
    expect(marksFor('q1c', 'It connects the computers together. It stores the MAC addresses of each device in a table and sends data only to the right device.')).toBe(3));
  test('the internet is the router\'s job: our hint, no examiner note', () => {
    const r = markPart(part('q1c'), { q1c_b0: 'It connects the surgery to the internet' });
    expect(r.marks).toBe(0);
    expect(r.boxes.q1c_b0.ann).toBe(null);
    expect(r.boxes.q1c_b0.why).toMatch(/router/);
  });
  test('bold "to destination": sending data only, with no destination, is not the point', () => {
    expect(marksFor('q1c', 'It only sends data.')).toBe(0);
    expect(marksFor('q1c', 'It only sends data to the device it is meant for.')).toBe(1);
  });
});

describe('Q5(a) cloud drawbacks', () => {
  test('internet and hacking, each with a result', () =>
    expect(marksFor('q7a',
      'They need an internet connection, so if it goes down the staff cannot access patient records.',
      'The records could be hacked, which would leak patients\' personal data.')).toBe(4));
  test('the bold control-over words: security, access, backup, and where in the world', () => {
    expect(marksFor('q7a', 'No control over security, so patient records could be seen by others.',
      'They may not have backups, so lost data cannot be recovered.')).toBe(4);
    expect(marksFor('q7a', 'It is not clear which country the data is stored in, so it may break the DPA.', 'nothing')).toBe(2);
    expect(marksFor('q7a', 'Data may be misused by the provider', 'nothing')).toBe(1);
  });
  test('the bandwidth expansion needs per second or simultaneously (bold)', () => {
    expect(marksFor('q5a', 'Bandwidth, because more data can be sent', 'nothing')).toBe(1);
    expect(marksFor('q5a', 'Bandwidth, because more data can be sent per second', 'nothing')).toBe(2);
  });
  test('internet speed alone is never awarded: a cross, no NE', () => {
    const r = markPart(part('q5a'), { q5a_b0: 'The internet speed', q5a_b1: 'nothing' });
    expect([r.marks, r.boxes.q5a_b0.ann]).toEqual([0, null]);
  });
  test('"reduce interference" is NE: say how (J276 Nov 2020)', () => {
    const r = markPart(part('q8a'), { q8a_b0: 'Reduce interference', q8a_b1: 'nothing' });
    expect([r.marks, r.boxes.q8a_b0.ann]).toEqual([0, 'NE']);
  });
  test('"less secure" alone is NE', () => {
    const r = markPart(part('q7a'), { q7a_b0: 'It is less secure', q7a_b1: 'It costs a monthly subscription' });
    expect(r.boxes.q7a_b0.ann).toBe('NE');
    expect(r.marks).toBe(1);
  });
});

describe('the hardware table, the marker and match the reason', () => {
  test('hardware table accepts other names', () => {
    const r = markPart(part('q1d'), { q1d_r0c1: 'WAP', q1d_r1c1: 'Router', q1d_r2c1: 'switch', q1d_r3c1: 'File server' });
    expect(r.marks).toBe(4);
  });
  test('pairs: one mark per right reason', () => {
    const p = part('w2b');
    const r = markPart(p, { w2b_g0: p.pairs[0].reason, w2b_g1: p.decoys[0], w2b_g2: p.pairs[2].reason });
    expect(r.marks).toBe(2);
    expect(r.res.w2b_g1).toBe(false);
  });
  test('the mesh benefit needs its reason', () => {
    expect(marksFor('q3b', 'There are more routes, so if one cable breaks the data can still get through.')).toBe(2);
    // "Do not accept faster": a cross and the reason, but no NE (the scheme gives none).
    const r = markPart(part('q3b'), { q3b_b0: 'It is faster' });
    expect([r.marks, r.boxes.q3b_b0.ann]).toEqual([0, null]);
    expect(r.boxes.q3b_b0.why).toMatch(/media/);
  });
  test('the mesh: no purchase of a switch needs the bold cost idea', () => {
    expect(marksFor('q3b', 'You do not need to buy a central switch, so it costs less to set up.')).toBe(2);
    expect(marksFor('q3b', 'There is no central switch.')).toBe(0);
    expect(marksFor('q3b', 'It is more scalable, so it is easier to add devices.')).toBe(2);
  });
  test('the combined question: a change and its effect', () => {
    expect(marksFor('q8a', 'Add a second wireless access point in the back room so the tablets get a stronger signal.',
      'Upgrade to a higher bandwidth so more data can be sent per second.')).toBe(4);
    expect(markPart(part('q8a'), { q8a_b0: 'Make the Wi-Fi better', q8a_b1: 'Use cables' }).marks).toBe(1);
  });
  test('the marker scores each decision with the scheme line that decides it', () => {
    const lines = { q2a_b1_line: 4, q2a_b2_line: 2, q2a_d1_line: 5, q2a_d2_line: 3 };
    const r = markPart(part('q2a'), { q2a_b1: 'no', q2a_b2: 'yes', q2a_d1: 'yes', q2a_d2: 'yes', ...lines });
    expect(r.marks).toBe(3);
    expect(r.res.q2a_d1).toBe(false);
    // the right decision on the wrong line earns nothing
    expect(markPart(part('q2a'), { q2a_b1: 'no', q2a_b2: 'yes', q2a_d1: 'no', q2a_d2: 'yes', ...lines, q2a_b2_line: 3 }).marks).toBe(3);
  });
});

describe('open and closed lists, as each source scheme writes them', () => {
  const boxes = (id, ...texts) => markPart(part(id), Object.fromEntries(texts.map((t, i) => [`${id}_b${i}`, t]))).boxes;
  test('closed parts (no "e.g." in the scheme) are tagged open: false; the rest have a category', () => {
    const written = QUESTIONS.flatMap(q => q.parts).filter(p => p.kind === 'short' || p.kind === 'explain');
    expect(written.filter(p => p.open === false).map(p => p.id)).toEqual(['q1a', 'q5a']);
    expect(written.filter(p => p.open || (Array.isArray(p.boxes) && p.boxes.every(b => b.open))).map(p => p.id)).toEqual(['q1c', 'q3a', 'q3b', 'q7a', 'q8a', 'q9a']);
  });
  test('the cloud drawbacks the 2025 scheme lists that we had missed now earn', () => {
    expect(marksFor('q7a', 'There may be a limited amount of storage so they have to pay more for extra space',
      'Staff need to remember the login details, so they could be locked out if they forget')).toBe(4);
    expect(marksFor('q7a', 'There are concerns over the ownership of the patient data, the provider might sell it',
      'Staff may need training which takes time')).toBe(4);
  });
  test('mesh benefits from the 2025 scheme: lower latency, a larger area', () => {
    expect(marksFor('q3b', 'Lower latency because data can take a different route')).toBe(2);
    expect(marksFor('q3b', 'It can cover a larger area because devices pass the signal on from device to device')).toBe(2);
  });
  test('"Remove obstructions // by example": an instance from the surgery earns it', () =>
    expect(marksFor('q8a', 'Move the metal filing cabinet away from the access point so there is less interference', '')).toBe(2));
  test('an unlisted answer on an open list is not recognised (amber); on a closed list it is a cross', () => {
    expect(boxes('q7a', 'The provider might change its terms and conditions at any time', '').q7a_b0).toMatchObject({ marks: 0, ann: 'NR' });
    expect(boxes('q1a', 'Everyone in it knows each other well', '').q1a_b0).toMatchObject({ marks: 0, ann: null });
  });
});
