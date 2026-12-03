import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  pagePathFromUrl, yearOf, dateOf, academicYearOf, schoolFromEmail, bestScores, shuffle,
  buildSnapshot, unacknowledged, mergeAnswers, readAnswers, kindsByPath, isOptedIn, setOptIn,
  contribute, makePost, jwtClaims, idTokenUsable, SCHOOLS, takesPart, BATCH, COLLECTOR_URL,
  gradeFor, gradeRows, gradeConfidence, gradeMethod, gradesCsv, surnameKey, GRADES_FIRM_N, GRADES_HIGH_N, classroomScores, SCORES_ON_FILES_FROM,
  strandsFor, strandOf, topicOfPath, gradeOfPlace, combinePlaces, overallGrades, overallCsv, normInv, MIN_COVERAGE,
} from './hub-history.js';

const memoryStorage = () => {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m };
};
const file = (sub, score, extra = {}) => ({ appProperties: { ogaSub: sub, ogaScore: String(score), ...extra } });

describe('page paths, years and dates', () => {
  it('takes the page path from a hub link, with spaces and a query', () => {
    expect(pagePathFromUrl('https://x.github.io/interactive/Y9/Python/L6_Assessment/1_Python_Assessment.html?courseId=1'))
      .toBe('Y9/Python/L6_Assessment/1_Python_Assessment.html');
    expect(pagePathFromUrl('https://x.github.io/interactive/Y8/Python%20Unit%201/L6_Assessment/1_Python_Assessment.html'))
      .toBe('Y8/Python Unit 1/L6_Assessment/1_Python_Assessment.html');
  });
  it('ignores links that are not activity pages', () => {
    expect(pagePathFromUrl('https://docs.google.com/presentation/d/abc')).toBeNull();
    expect(pagePathFromUrl('not a url')).toBeNull();
    expect(pagePathFromUrl('https://x.github.io/interactive/RS/Ethics/Quiz.html')).toBeNull();
  });
  it('reads the year group and date', () => {
    expect(yearOf('Y13/OOP/a.html')).toBe('Y13');
    expect(yearOf('Y14/a/b.html')).toBeNull();
    expect(dateOf('2026-11-26T09:12:33.123Z')).toBe('2026-11-26');
  });
  it('starts a new school year in September', () => {
    expect(academicYearOf('2026-09-01')).toBe('2026/27');
    expect(academicYearOf('2027-08-31')).toBe('2026/27');
    expect(academicYearOf('2099-12-01')).toBe('2099/00');
  });
  it("takes the school from the teacher's email domain", () => {
    expect(schoolFromEmail('N.Teacher@Grange.Outwood.com')).toBe('grange.outwood.com');
    expect(schoolFromEmail('nobody')).toBeNull();
  });
});

describe('anonymous snapshots', () => {
  const course = { id: '111', name: '9X/Cs1', section: 'Mr Teacher - W45' };
  const work = { id: '222', creationTime: '2026-11-26T09:12:00Z' };
  const path = 'Y9/Python/L6_Assessment/1_Python_Assessment.html';
  const snap = (files, random = () => 0, kind = 'classwork') => buildSnapshot({ school: 'grange.outwood.com', course, work, path, kind, files, random });

  it("keeps each student's best score and drops their submission ID", () => {
    const rows = bestScores([file('a', 40), file('a', 70, { ogaLver: '5' }), file('b', 20), file('c', 'x'), { appProperties: { ogaScore: '50' } }]);
    expect(rows).toEqual([{ score: 70, version: '5' }, { score: 20, version: '' }]);
  });

  it("holds only the allowed fields, nothing that identifies a student, and no teacher's name", () => {
    const s = snap([file('sub-1', 81, { ogaLver: '5', ogaCourse: '111', ogaWork: '222', ogaLtask: '3/5' }), file('sub-2', 44)], () => 0, 'assessment');
    expect(Object.keys(s).sort()).toEqual(['base', 'hash', 'scores', 'workId']);
    expect(Object.keys(s.base).sort()).toEqual(['academicYear', 'courseId', 'courseName', 'date', 'kind', 'school', 'work', 'workId', 'year']);
    expect(s.base).toMatchObject({ school: 'grange.outwood.com', year: 'Y9', academicYear: '2026/27', date: '2026-11-26', kind: 'assessment', workId: '222' });
    expect([...s.scores].sort()).toEqual([[44, ''], [81, '5']]);
    expect(JSON.stringify(s)).not.toMatch(/sub-|T09|3\/5|Mr Teacher/);
  });

  it('is null when nobody has a score', () => {
    expect(snap([])).toBeNull();
  });

  it('shuffles scores so their order says nothing about the class list', () => {
    const files = Array.from({ length: 30 }, (_, i) => file('s' + i, i));
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const scores = snap(files, random).scores.map(s => s[0]);
    expect(scores).not.toEqual([...scores].sort((a, b) => a - b));
    expect([...scores].sort((a, b) => a - b)).toEqual(Array.from({ length: 30 }, (_, i) => i));
    expect(shuffle([1, 2, 3], () => 0.999)).toEqual([1, 2, 3]);
  });

  it('hashes the same scores the same way in any order', () => {
    const a = snap([file('a', 1), file('b', 2)], () => 0);
    const b = snap([file('b', 2), file('a', 1)], () => 0.9);
    const c = snap([file('a', 1), file('b', 3)], () => 0);
    expect(a.hash).toBe(b.hash);
    expect(a.hash).not.toBe(c.hash);
  });

  it('leaves out what the collector already accepted or rejected', () => {
    const s = [{ workId: '1', hash: 'h1' }, { workId: '2', hash: 'h2' }, { workId: '3', hash: 'h3' }, { workId: '4', hash: 'h4' }];
    const answers = { acked: { 1: 'h1', 2: 'old' }, rejected: { 3: { hash: 'h3', error: 'bad year' }, 4: { hash: 'old', error: 'x' } } };
    expect(unacknowledged(s, answers).map(x => x.workId)).toEqual(['2', '4']);
    expect(unacknowledged(s, null)).toHaveLength(4);
  });

  it("adds the collector's answer to earlier ones", () => {
    const prev = { acked: { 100: 'h100', 333: 'old' }, rejected: { 222: { hash: 'x', error: 'bad' } } };
    expect(mergeAnswers(prev, { acked: { 222: 'h222' }, rejected: { 333: { hash: 'h333', error: 'bad year' } } })).toEqual({
      acked: { 100: 'h100', 222: 'h222' },
      rejected: { 333: { hash: 'h333', error: 'bad year' } },
    });
  });

  it('marks pages whose type is Assessment', () => {
    const k = kindsByPath([{ path: 'a.html', type: 'Assessment' }, { path: 'b.html', type: 'Practice' }]);
    expect(k.get('a.html')).toBe('assessment');
    expect(k.get('b.html')).toBe('classwork');
  });
});

describe('opting in', () => {
  it('is per Google account and off by default', () => {
    const s = memoryStorage();
    expect(isOptedIn(s, 'u1')).toBe(false);
    setOptIn(s, 'u1', true);
    expect(isOptedIn(s, 'u1')).toBe(true);
    expect(isOptedIn(s, 'u2')).toBe(false);
    setOptIn(s, 'u1', false);
    expect(isOptedIn(s, 'u1')).toBe(false);
  });
  it('copes with storage that throws', () => {
    const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
    expect(() => setOptIn(bad, 'u1', true)).not.toThrow();
    expect(isOptedIn(bad, 'u1')).toBe(false);
  });
});


// A made-up ID token: only its claims matter to the hub (the collector checks the signature).
const b64url = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fakeIdToken = claims => `${b64url({ alg: 'RS256' })}.${b64url(claims)}.sig`;
const NOW = Date.parse('2026-11-27T12:00:00Z');

describe('ID tokens', () => {
  it('reads the claims and checks expiry and nonce', () => {
    const t = fakeIdToken({ exp: NOW / 1000 + 600, nonce: 'n1' });
    expect(jwtClaims(t).nonce).toBe('n1');
    expect(jwtClaims('nope')).toBeNull();
    expect(idTokenUsable(t, NOW, 'n1')).toBe(true);
    expect(idTokenUsable(t, NOW, null)).toBe(true);
    expect(idTokenUsable(t, NOW, 'other')).toBe(false);
    expect(idTokenUsable(t, NOW + 590 * 1000, 'n1')).toBe(false);   // less than a minute left
    expect(idTokenUsable('', NOW, null)).toBe(false);
  });
});

describe('contribute', () => {
  const path = 'Y9/Python/L6_Assessment/1_Python_Assessment.html';
  const link = 'https://x.github.io/interactive/' + path + '?courseId=111';
  const URL_ = 'https://script.google.com/macros/s/AKfy_test/exec';
  const idToken = fakeIdToken({ exp: NOW / 1000 + 3000, nonce: 'n1' });
  const acceptAll = body => ({ ok: true, acked: Object.fromEntries(body.snapshots.map(s => [s.workId, s.hash])), rejected: {} });

  // A pretend collector: answers with answer(body), and records each request.
  function collector(answer = acceptAll) {
    const requests = [];
    const post = async (url, text) => { const body = JSON.parse(text); requests.push({ url, body }); return answer(body); };
    return { requests, post };
  }

  function deps(over = {}) {
    const storage = memoryStorage();
    storage.setItem('oga_hist_optin_u1', '1');
    const c = collector();
    return {
      collectorUrl: URL_,
      storage,
      post: c.post, requests: c.requests,
      getToken: () => 'token-123',
      getIdToken: () => idToken,
      getNonce: () => 'n1',
      getMe: async () => ({ sub: 'u1', email: 't@grange.outwood.com' }),
      getActivities: async () => [{ path, type: 'Assessment' }],
      now: () => NOW,
      random: () => 0,
      log: () => {},
      listAll: async url => {
        if (url.includes('/courses?')) return [{ id: '111', name: '9X/Cs1', ownerId: 'u1' }, { id: '555', name: '8q/Cs2', ownerId: 'someone-else' }];
        if (url.includes('/courseWork?')) return [
          { id: '222', creationTime: '2026-11-26T09:00:00Z', associatedWithDeveloper: true, materials: [{ link: { url: link } }] },
          { id: '333', creationTime: '2026-11-26T09:00:00Z', associatedWithDeveloper: false, materials: [{ link: { url: link } }] },
          { id: '444', creationTime: '2024-01-01T09:00:00Z', associatedWithDeveloper: true, materials: [{ link: { url: link } }] },
        ];
        if (url.includes('drive/v3/files')) return [file('a', 60, { ogaWork: '222', ogaLver: '5' }), file('b', 30, { ogaWork: '222' }), file('c', 90, { ogaWork: '333' })];
        throw new Error('unexpected ' + url);
      },
      ...over,
    };
  }

  it('sends recent hub-made assignments with the ID token, and nothing that identifies anyone', async () => {
    const d = deps();
    expect(await contribute(d)).toEqual({ sent: 1 });
    expect(d.requests).toHaveLength(1);
    const { url, body } = d.requests[0];
    expect(url).toBe(URL_);
    expect(Object.keys(body).sort()).toEqual(['idToken', 'snapshots', 'v']);
    expect(body.idToken).toBe(idToken);
    expect(body.snapshots.map(s => s.workId)).toEqual(['222']);
    expect(body.snapshots.map(s => s.base.courseId)).toEqual(['111']);   // not the co-taught 555
    expect(body.snapshots[0].scores.map(s => s[0]).sort()).toEqual([30, 60]);
    expect(JSON.stringify(body.snapshots)).not.toMatch(/"a"|"b"|ogaSub|t@grange|token-123/);
  });

  it('sends only what the collector has not accepted yet', async () => {
    const d = deps();
    await contribute(d);
    expect(await contribute(d)).toEqual({ sent: 0 });
    expect(d.requests).toHaveLength(1);
    expect(readAnswers(d.storage, 'u1').acked).toHaveProperty('222');
  });

  it('remembers rejections, so a rejected snapshot is not resent until it changes', async () => {
    const c = collector(body => ({ ok: true, acked: {}, rejected: { 222: { hash: body.snapshots[0].hash, error: 'bad year' } } }));
    const d = deps({ post: c.post });
    expect(await contribute(d)).toEqual({ sent: 1 });
    expect(await contribute(d)).toEqual({ sent: 0 });
    expect(c.requests).toHaveLength(1);
  });

  it('sends in batches and stops at the first refusal, to try again next time', async () => {
    const works = Array.from({ length: BATCH + 5 }, (_, i) => ({ id: String(1000 + i), creationTime: '2026-11-26T09:00:00Z', associatedWithDeveloper: true, materials: [{ link: { url: link } }] }));
    const files = works.map(w => file('s' + w.id, 50, { ogaWork: w.id }));
    const listAll = async url => (url.includes('/courses?') ? [{ id: '111', name: '9X', ownerId: 'u1' }] : url.includes('/courseWork?') ? works : files);
    const d = deps({ listAll });
    expect(await contribute(d)).toEqual({ sent: BATCH + 5 });
    expect(d.requests.map(r => r.body.snapshots.length)).toEqual([BATCH, 5]);

    let calls = 0;
    const limited = collector(body => (++calls === 1 ? acceptAll(body) : { ok: false, error: 'too many requests' }));
    const d2 = deps({ listAll, post: limited.post });
    expect(await contribute(d2)).toEqual({ sent: BATCH, skipped: 'too many requests' });
    expect(Object.keys(readAnswers(d2.storage, 'u1').acked)).toHaveLength(BATCH);
  });

  it('does nothing without a collector, opting in, a usable ID token, signed out, or in the demo', async () => {
    for (const over of [
      { collectorUrl: '' }, { demo: true }, { getToken: () => null },
      { getIdToken: () => '' }, { getNonce: () => 'someone-else' },
      { getIdToken: () => fakeIdToken({ exp: NOW / 1000 - 1, nonce: 'n1' }) },
      { getMe: async () => ({ sub: 'other', email: 'o@grange.outwood.com' }) },
    ]) {
      const d = deps(over);
      expect((await contribute(d)).sent).toBe(0);
      expect(d.requests).toHaveLength(0);
    }
  });

  // Pilot: Outwood Grange only; the trust roll-out widens SCHOOLS to ['outwood.com'].
  it('only sends from schools taking part', async () => {
    expect(SCHOOLS).toEqual(['grange.outwood.com']);
    expect(takesPart('grange.outwood.com')).toBe(true);
    expect(takesPart('other.outwood.com')).toBe(false);
    expect(takesPart('evilgrange.outwood.com')).toBe(false);
    expect(takesPart(null)).toBe(false);
    expect(takesPart('other.outwood.com', ['outwood.com'])).toBe(true);
    expect(takesPart('outwood.com.evil.org', ['outwood.com'])).toBe(false);

    const other = { getMe: async () => ({ sub: 'u1', email: 't@other.outwood.com' }) };
    const d = deps(other);
    expect(await contribute(d)).toEqual({ sent: 0, skipped: 'school not taking part' });
    expect(d.requests).toHaveLength(0);
    expect((await contribute(deps({ ...other, schools: ['outwood.com'] }))).sent).toBe(1);
  });

  // Before 23 Oct 2026 pages didn't save their mark on the evidence file: the Classroom grade stands in.
  it('uses the Classroom grade for older assignments whose files have no score', async () => {
    const asked = [];
    const old = { id: '777', creationTime: '2026-10-13T12:55:59Z', maxPoints: 50, associatedWithDeveloper: true, materials: [{ link: { url: link } }] };
    const listAll = async url => {
      asked.push(url);
      if (url.includes('/courses?')) return [{ id: '111', name: '8s/Cs1', ownerId: 'u1' }];
      if (url.includes('/courseWork?')) return [old, { id: '222', creationTime: '2026-11-26T09:00:00Z', maxPoints: 100, associatedWithDeveloper: true, materials: [{ link: { url: link } }] }];
      if (url.includes('/studentSubmissions?')) return [
        { id: 'x1', assignedGrade: 40 },              // 80%
        { id: 'x2', draftGrade: 21 },                 // 42%, not returned yet
        { id: 'x3', assignedGrade: 10 },              // has its own score on a file: that wins
        { id: 'x4' },                                 // no grade: left out
      ];
      if (url.includes('drive/v3/files')) return [file('x3', 77, { ogaWork: '777' }), file('a', 60, { ogaWork: '222' })];
      throw new Error('unexpected ' + url);
    };
    const d = deps({ listAll });
    expect(await contribute(d)).toEqual({ sent: 2 });
    const old777 = d.requests[0].body.snapshots.find(s => s.workId === '777');
    expect(old777.scores.map(s => s[0]).sort()).toEqual([42, 77, 80]);
    expect(old777.scores.every(s => s[1] === '')).toBe(true);           // the Versions tab gives it
    expect(JSON.stringify(old777)).not.toMatch(/x1|x2|x3|classroom/);
    // Only the older assignment costs a request for its submissions.
    expect(asked.filter(u => u.includes('/studentSubmissions?'))).toEqual([expect.stringContaining('/courseWork/777/')]);
  });

  it('fails silently when Google or the collector errors', async () => {
    await expect(contribute(deps({ listAll: async () => { throw new Error('403'); } }))).resolves.toEqual({ sent: 0, skipped: 'error' });
    await expect(contribute(deps({ post: async () => { throw new Error('timeout'); } }))).resolves.toEqual({ sent: 0, skipped: 'error' });
    await expect(contribute(deps({ post: async () => null }))).resolves.toEqual({ sent: 0, skipped: 'refused' });
    await expect(contribute(undefined)).resolves.toMatchObject({ sent: 0 });
  });
});

describe('makePost', () => {
  it('sends a plain-text POST with no cookies, and reads the JSON answer', async () => {
    const calls = [];
    const post = makePost(async (url, opts) => { calls.push({ url, opts }); return { ok: true, json: async () => ({ ok: true }) }; });
    expect(await post('https://script.google.com/macros/s/X/exec', '{"v":1}')).toEqual({ ok: true });
    expect(calls[0].opts).toMatchObject({ method: 'POST', body: '{"v":1}', credentials: 'omit', redirect: 'follow' });
    expect(calls[0].opts.headers['Content-Type']).toMatch(/^text\/plain/);
  });
  it('throws on an HTTP error (contribute catches it)', async () => {
    await expect(makePost(async () => ({ ok: false, status: 500 }))('u', 'b')).rejects.toThrow('Collector 500');
  });
});

describe('suggested grades', () => {
  const cuts = [90, 80, 70, 60, 50, 40, 30, 20, 10];
  const answer = (over = {}) => ({ n: 104, source: 'GCSE Mathematics, England, age 16, summer 2026 (JCQ)', tagged: '2', versions: {
    2: { cuts, nVersion: 26, classes: 1, shift: -0.1, anchored: true },
    5: { cuts: [null, 95, 85, 75, 65, 55, 45, 35, 25], nVersion: 29, classes: 1, shift: 0.1, anchored: false },
  }, ...over });
  const named = (sub, score, name, extra = {}) => ({ ...file(sub, score, extra), owners: [{ displayName: name }] });

  it('turns a score into a grade with its version\'s cut-offs', () => {
    expect(gradeFor(95, cuts)).toBe('9');
    expect(gradeFor(80, cuts)).toBe('8');
    expect(gradeFor(79, cuts)).toBe('7');
    expect(gradeFor(10, cuts)).toBe('1');
    expect(gradeFor(9, cuts)).toBe('U');
    expect(gradeFor(99, [null, 95, 85, 75, 65, 55, 45, 35, 25])).toBe('8');   // 9 out of reach on this version
    expect(gradeFor(null, cuts)).toBeNull();
    expect(gradeFor(50, undefined)).toBeNull();
  });

  it("puts names to grades, using each file's version, else the assignment's", () => {
    const rows = gradeRows([
      named('s1', 72, 'Zara Ali', { ogaLver: '5' }),
      named('s2', 72, 'Adam Brown'),                       // no version on the file: the Versions tab's
      named('s2', 40, 'Adam Brown'),                       // a lower score from the same student
      named('s3', 15, 'Ben Cole', { ogaLver: '9' }),       // a version with no cut-offs
      { appProperties: { ogaSub: 's4' } },                 // no score yet
    ], answer());
    expect(rows).toEqual([                                 // by surname
      { name: 'Zara Ali', score: 72, version: '5', grade: '5' },
      { name: 'Adam Brown', score: 72, version: '2', grade: '7' },
      { name: 'Ben Cole', score: 15, version: '9', grade: null },
    ]);
  });

  it('uses the only version there is when the assignment has no tag', () => {
    const one = answer({ tagged: null, versions: { 6: { cuts, nVersion: 70, classes: 3, shift: 0, anchored: true } } });
    expect(gradeRows([named('s1', 55, 'A B')], one)[0]).toMatchObject({ version: '6', grade: '5' });
    expect(gradeRows([named('s1', 55, 'A B')], answer({ tagged: null }))[0].grade).toBeNull();
  });

  it('sorts by surname, then first name', () => {
    expect(surnameKey('Zara Ali')).toBe('ali zara');
    expect(surnameKey('Cher')).toBe('cher');
    const names = gradeRows([named('a', 50, 'Tom Smith'), named('b', 50, 'amy smith'), named('c', 50, 'Zed Adams')], answer()).map(r => r.name);
    expect(names).toEqual(['Zed Adams', 'amy smith', 'Tom Smith']);
  });

  it('rates the class by how far to trust its grades, sample size first', () => {
    const many = { cuts, nVersion: 120, classes: 4, shift: 0, anchored: true };
    const rows = [named('s1', 72, 'A', { ogaLver: '2' }), named('s2', 50, 'B', { ogaLver: '2' })];
    // 104 sittings: low, whatever else
    const low = gradeConfidence(answer(), gradeRows(rows, answer()));
    expect(low.level).toBe('Low');
    expect(low.why.join(' ')).toMatch(new RegExp(`Only 104 .*${GRADES_FIRM_N}\\+ for medium`));
    expect(low.rows.every(r => r.flag === null)).toBe(true);
    // enough sittings, every version sat by several classes: high
    const big = answer({ n: GRADES_HIGH_N, versions: { 2: many } });
    expect(gradeConfidence(big, gradeRows(rows, big))).toMatchObject({ level: 'High' });
    // in between, or a version sat by one class: medium
    const mid = answer({ n: 200, versions: { 2: many } });
    expect(gradeConfidence(mid, gradeRows(rows, mid)).level).toBe('Medium');
    const oneClass = answer({ n: 400, versions: { 2: { ...many, classes: 1 } } });
    const c = gradeConfidence(oneClass, gradeRows(rows, oneClass));
    expect(c.level).toBe('Medium');
    expect(c.why.join(' ')).toMatch(/one class only/);
    expect(gradeConfidence(null, rows)).toMatchObject({ level: null, why: [] });
  });

  it('marks with * each student rated differently from the class, saying why', () => {
    const many = { cuts, nVersion: 120, classes: 4, shift: 0, anchored: true };
    const a = answer({ n: 400, versions: { 2: many, 5: { ...many, anchored: false }, 7: { ...many, nVersion: 8 } } });
    const fromClassroom = { ...classroomScores([{ id: 'x1', assignedGrade: 36 }], [], 50)[0], owners: [{ displayName: 'Cara Dean' }] };
    const rows = gradeRows([
      named('s1', 72, 'Amy One', { ogaLver: '2' }), named('s2', 60, 'Bo Two', { ogaLver: '2' }), named('s3', 55, 'Cy Three', { ogaLver: '2' }),
      named('s4', 72, 'Di Four', { ogaLver: '5' }),          // no classwork for that class
      named('s5', 72, 'Ed Five', { ogaLver: '7' }),          // a version few have sat
      named('s6', 72, 'Fay Six', { ogaLver: '9' }),          // a version with no cut-offs
      fromClassroom,                                         // version 2 via the tag, Classroom grade
    ], a);
    const c = gradeConfidence(a, rows);
    expect(c.level).toBe('High');
    const by = Object.fromEntries(c.rows.map(r => [r.name, r]));
    expect(by['Amy One']).toMatchObject({ confidence: 'High', flag: null });
    expect(by['Di Four'].confidence).toBe('Low');
    expect(by['Di Four'].flag).toMatch(/^Low confidence: .*no classwork/);
    expect(by['Ed Five'].flag).toMatch(/Only 8 students have sat their version/);
    expect(by['Fay Six']).toMatchObject({ confidence: null, grade: null });
    expect(by['Fay Six'].flag).toMatch(/^No grade/);
    expect(by['Cara Dean'].flag).toMatch(/^Medium confidence: .*Classroom grade/);
    // A student rated above the class says the class's reasons don't apply to them.
    const mostlyLow = answer({ n: 400, versions: { 2: { ...many, anchored: false }, 5: many } });
    const up = gradeConfidence(mostlyLow, gradeRows([named('s1', 72, 'A', { ogaLver: '2' }), named('s2', 60, 'B', { ogaLver: '2' }), named('s3', 60, 'C', { ogaLver: '5' })], mostlyLow));
    expect(up.level).toBe('Low');
    expect(up.rows.find(r => r.name === 'C').flag).toMatch(/^High confidence: what lowers the rest/);
  });

  it('explains the method, naming the classwork and its weights', () => {
    const a = answer({ anchors: [{ work: 'Y9/Python/L2.html', n: 75 }, { work: 'Y9/Python/L3.html', n: 25 }], anchorWeight: 0.6 });
    const m = gradeMethod(a, 'Python Assessment', p => ({ 'Y9/Python/L2.html': 'Choices' }[p] || p));
    expect(m.classwork).toEqual([{ title: 'Choices', n: 75, share: 75 }, { title: 'Y9/Python/L3.html', n: 25, share: 25 }]);
    const text = m.steps.join(' ');
    expect(text).toMatch(/Python Assessment is the only score/);
    expect(text).toMatch(/104 students/);
    expect(text).toMatch(/60% strength/);
    expect(text).toMatch(/England, age 16/);
    expect(gradeMethod(answer(), 'T').classwork).toBeNull();                 // an older collector: not told which
    expect(gradeMethod(answer({ anchors: [] }), 'T').steps.join(' ')).toMatch(/taken to be average/);
    expect(gradeMethod(null, 'T')).toEqual({ steps: [], classwork: null });
  });

  it('downloads as CSV that a spreadsheet reads safely', () => {
    const csv = gradesCsv([
      { name: 'Zara Ali', score: 72, grade: '7', confidence: 'High', flag: null },
      { name: '=HYPERLINK("x")', score: 40, grade: null, confidence: null, flag: 'No grade: it, "quoted"' },
    ]);
    expect(csv.startsWith('﻿Student,Score (%),Suggested grade,Confidence,Note\r\n')).toBe(true);
    expect(csv).toContain('Zara Ali,72,7,High,\r\n');
    expect(csv).toContain(`"'=HYPERLINK(""x"")",40,,,`);
    expect(csv).toContain(`"No grade: it, ""quoted""` + '"');
  });

  it('turns Classroom grades into scores only for submissions with no score on a file', () => {
    expect(SCORES_ON_FILES_FROM).toBe('2026-10-24');
    const subs = [
      { id: 'x1', assignedGrade: 40, draftGrade: 45, assignmentSubmission: { attachments: [{ link: {} }, { driveFile: { id: 'f1' } }] } },
      { id: 'x2', draftGrade: '21' },
      { id: 'x3', assignedGrade: 10 },
      { id: 'x4' }, { id: 'x5', assignedGrade: 'n/a' }, { assignedGrade: 5 },
      { id: 'x6', assignedGrade: 70 },                                   // over the points: capped at 100
    ];
    const out = classroomScores(subs, [file('x3', 77)], 50);
    expect(out).toEqual([
      { id: 'f1', appProperties: { ogaSub: 'x1', ogaScore: '80', ogaFrom: 'classroom' } },   // assigned beats draft
      { id: '', appProperties: { ogaSub: 'x2', ogaScore: '42', ogaFrom: 'classroom' } },
      { id: '', appProperties: { ogaSub: 'x6', ogaScore: '100', ogaFrom: 'classroom' } },
    ]);
    expect(classroomScores(subs, [], undefined)).toEqual([]);           // ungraded assignment
    expect(classroomScores(subs, [], 0)).toEqual([]);
  });

  it('marks Classroom grades in the rows and says what they are', () => {
    const fromClassroom = { ...classroomScores([{ id: 'x1', assignedGrade: 36 }], [], 50)[0], owners: [{ displayName: 'Cara Dean' }] };
    const rows = gradeRows([named('s1', 72, 'Zara Ali', { ogaLver: '2' }), fromClassroom], answer());
    expect(rows).toEqual([
      { name: 'Zara Ali', score: 72, version: '2', grade: '7' },
      { name: 'Cara Dean', score: 72, version: '2', grade: '7', fromClassroom: true },
    ]);
  });
});

describe('overall grades', () => {
  const CUM = [4.48, 12.62, 22.30, 34.42, 53.77, 71.76, 84.10, 92.35, 98.08];
  const weights = { years: { Y8: { strands: [
    { name: 'Programming', weight: 35, topics: ['Python Unit 1', 'Python Unit 2'] },
    { name: 'Data representation', weight: 35, topics: ['Data_Representation'] },
    { name: 'People in technology', weight: 15, topics: [] },
    { name: 'Media', weight: 15, topics: ['Media project'] },
  ] } } };
  const strands = strandsFor(weights, 'Y8');
  // A version whose places are linear: 50% is average, every 10 marks is half a standard deviation.
  const places = Array.from({ length: 101 }, (_, x) => (x - 50) / 20);
  const trust = (over = {}) => ({ n: 400, tagged: null, versions: { 1: { cuts: [], nVersion: 200, classes: 4, anchored: true, places } }, ...over });
  const test = (id, strand, scores, answer = trust()) => ({ id, title: id, strand, answer,
    scores: Object.fromEntries(Object.entries(scores).map(([u, s]) => [u, { score: s, version: '1' }])) });
  const byName = res => Object.fromEntries(res.rows.map(r => [r.name, r]));

  it('reads the strands for a year group, and nothing for one not set up', () => {
    expect(strands.map(s => s.weight)).toEqual([35, 35, 15, 15]);
    expect(strandsFor(weights, 'Y9')).toBeNull();
    expect(strandsFor(null, 'Y8')).toBeNull();
    expect(strandsFor({ years: { Y8: { strands: [{ name: 'X', weight: 0 }, { weight: 5 }] } } }, 'Y8')).toBeNull();
  });

  it('puts work in a strand by its topic, unless the teacher chose otherwise', () => {
    expect(topicOfPath('Y8/Python Unit 2/L5_Assessment/1_Python_Assessment.html')).toBe('Python Unit 2');
    expect(strandOf(strands, 'Python Unit 2')).toBe('Programming');
    expect(strandOf(strands, 'data representation')).toBe('Data representation');   // any case or underscores
    expect(strandOf(strands, 'People in Technology')).toBe('People in technology');   // the strand's own name
    expect(strandOf(strands, 'Homework')).toBeNull();
    expect(strandOf(strands, 'Homework', 'Media')).toBe('Media');
    expect(strandOf(strands, 'Python Unit 1', '-')).toBeNull();
    expect(strandOf(strands, 'Python Unit 1', 'Not a strand')).toBe('Programming');
  });

  it('cuts a place at the national grade shares', () => {
    expect(gradeOfPlace(normInv(1 - 0.03), CUM)).toBe('9');
    expect(gradeOfPlace(normInv(1 - 0.10), CUM)).toBe('8');
    expect(gradeOfPlace(0, CUM)).toBe('5');   // the middle student: 50% above, inside 53.77%
    expect(gradeOfPlace(normInv(0.005), CUM)).toBe('U');
    expect(gradeOfPlace(NaN, CUM)).toBeNull();
  });

  it('stretches an average back out, more when the work agrees less', () => {
    expect(combinePlaces([{ z: 1, weight: 1 }], 0.5)).toBeCloseTo(1, 6);
    expect(combinePlaces([{ z: 1, weight: 1 }, { z: 1, weight: 1 }], 1)).toBeCloseTo(1, 6);
    // Two tests that agree at 0.5, both 1 SD up: rarer than either alone.
    expect(combinePlaces([{ z: 1, weight: 1 }, { z: 1, weight: 1 }], 0.5)).toBeCloseTo(1 / Math.sqrt(0.75), 6);
    expect(combinePlaces([{ z: 2, weight: 3 }, { z: 0, weight: 1 }], 1)).toBeCloseTo(1.5, 6);
    expect(combinePlaces([], 0.5)).toBeNull();
  });

  it('weights strands, so a heavy strand moves the grade more than a light one', () => {
    const tests = [test('prog', 'Programming', { a: 90, b: 50 }), test('media', 'Media', { a: 50, b: 90 })];
    const res = overallGrades({ strands, tests, names: { a: 'Amy Zed', b: 'Ben Young' }, cumulative: CUM });
    const by = byName(res);
    expect(Number(by['Amy Zed'].grade)).toBeGreaterThan(Number(by['Ben Young'].grade));
    expect(by['Amy Zed'].strands).toEqual({ Programming: gradeOfPlace(2, CUM), Media: gradeOfPlace(0, CUM) });
    expect(by['Amy Zed'].coverage).toBe(100);   // of the strands with work set so far
    expect(res.rows.map(r => r.name)).toEqual(['Ben Young', 'Amy Zed']);   // surname order
  });

  it('shares a strand between its pieces of work', () => {
    const tests = [test('u1', 'Programming', { a: 70 }), test('u2', 'Programming', { a: 30 }), test('dr', 'Data representation', { a: 50 })];
    const r = overallGrades({ strands, tests, names: { a: 'A' }, cumulative: CUM }).rows[0];
    expect(r.strands.Programming).toBe(gradeOfPlace(0, CUM));
    expect(r.grade).toBe('5');
  });

  it('leaves out work a student missed, says so, and gives no grade with too little marked', () => {
    const tests = [test('prog', 'Programming', { a: 80, b: 80, c: 80 }), test('dr', 'Data representation', { a: 80, c: 80 }),
      test('media', 'Media', { a: 80 })];
    const res = overallGrades({ strands, tests, names: { a: 'A', b: 'B', c: 'C', d: 'D' }, cumulative: CUM });
    const by = byName(res);
    expect(by.B.coverage).toBe(41);   // 35 of 85
    expect(by.B.grade).toBeNull();
    expect(by.B.flag).toMatch(/No overall grade: only 41%.*dr, media/);
    expect(by.C.coverage).toBe(82);
    expect(by.C.grade).toBe(by.A.grade);   // missing work isn't a 0
    expect(by.C.flag).toMatch(/Missed or not marked yet: media/);
    expect(by.C.confidence).toBe('Medium');
    expect(res.unmarked).toBe(1);   // D has nothing marked at all
    expect(overallGrades({ strands, tests, names: {}, cumulative: CUM, minCoverage: 30 }).rows.find(r => r.userId === 'b').grade).not.toBeNull();
    expect(MIN_COVERAGE).toBe(50);
  });

  it('ranks work marked in Classroom within the class, placing the class by its trust-compared work', () => {
    const tests = [test('prog', 'Programming', { a: 90, b: 80, c: 70 }),   // all well above the trust's average
      { id: 'media', title: 'Media project', strand: 'Media', answer: null, scores: { a: { score: 40 }, b: { score: 30 }, c: { score: 20 } } }];
    const res = overallGrades({ strands, tests, names: { a: 'A', b: 'B', c: 'C' }, cumulative: CUM });
    const by = byName(res);
    // C, bottom of this class in Media, is still placed above the year group's middle: the class is strong.
    expect(Number(by.C.strands.Media)).toBeGreaterThanOrEqual(6);
    expect(Number(by.A.strands.Media)).toBeGreaterThan(Number(by.C.strands.Media));
    expect(res.level).toBe('Medium');
    expect(res.why.join(' ')).toMatch(/Media project is marked in Classroom/);
  });

  it('rates it low when most of the weighting is only ranked within the class', () => {
    const tests = [test('prog', 'Programming', { a: 60 }),
      { id: 'dr', title: 'Binary quiz', strand: 'Data representation', answer: null, scores: { a: { score: 60 } } },
      { id: 'media', title: 'Media project', strand: 'Media', answer: null, scores: { a: { score: 60 } } }];
    expect(overallGrades({ strands, tests, names: { a: 'A' }, cumulative: CUM }).level).toBe('Low');
  });

  it("carries each test's own reasons for doubt, and is high when nothing lowers it", () => {
    expect(overallGrades({ strands, tests: [test('prog', 'Programming', { a: 60 })], names: {}, cumulative: CUM }).level).toBe('High');
    const few = overallGrades({ strands, tests: [test('prog', 'Programming', { a: 60 }, trust({ n: 90 }))], names: {}, cumulative: CUM });
    expect(few.level).toBe('Low');
    expect(few.why[0]).toMatch(/^prog: Only 90 students/);
  });

  it('uses the version the collector tags the assignment with, and skips a version with no places', () => {
    const v = { nVersion: 200, classes: 4, anchored: true };
    const answer = trust({ tagged: '2', versions: { 1: { ...v, places }, 2: { ...v, places: places.map(p => p - 1) }, 3: { nVersion: 3 } } });
    const t = { id: 'prog', title: 'prog', strand: 'Programming', answer,
      scores: { a: { score: 70, version: '' }, b: { score: 70, version: '1' }, c: { score: 70, version: '3' } } };
    const res = overallGrades({ strands, tests: [t], names: {}, cumulative: CUM });
    const by = Object.fromEntries(res.rows.map(r => [r.userId, r]));
    expect(Number(by.b.grade)).toBeGreaterThan(Number(by.a.grade));
    expect(by.c).toBeUndefined();
    expect(res.unmarked).toBe(1);
  });

  it('writes a CSV with a column per strand', () => {
    const text = overallCsv([{ name: 'Amy Zed', strands: { Programming: '7' }, grade: '6', confidence: 'Low', flag: null }], ['Programming', 'Media']);
    expect(text.split('\r\n')[0]).toBe('﻿Student,Programming,Media,Overall grade,Confidence,Note');
    expect(text.split('\r\n')[1]).toBe('Amy Zed,7,,6,Low,');
  });

  it('the weights file is valid', () => {
    const file = JSON.parse(readFileSync(new URL('./grade-weights.json', import.meta.url), 'utf8'));
    expect(strandsFor(file, 'Y8')?.length).toBeGreaterThan(1);
    for (const [year, y] of Object.entries(file.years)) {
      expect(year).toMatch(/^Y(?:[7-9]|1[0-3])$/);
      expect(strandsFor(file, year)).toHaveLength(y.strands.length);   // every strand named and weighted
    }
    expect(file.correlation).toBeGreaterThanOrEqual(0);
    expect(file.correlation).toBeLessThanOrEqual(0.95);
  });
});

describe('settings that must agree', () => {
  it("the collector accepts tokens for the hub's own sign-in client, and the same schools", () => {
    const hub = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
    const gs = readFileSync(new URL('./_teacher/assessment-collector/Code.gs', import.meta.url), 'utf8');
    const hubClient = /clientId:\s*'([^']+)'/.exec(hub)[1];
    expect(/clientId:\s*'([^']+)'/.exec(gs)[1]).toBe(hubClient);
    expect(/schools:\s*(\[[^\]]*\])/.exec(gs)[1].replace(/'/g, '"')).toBe(JSON.stringify(SCHOOLS));
  });
  it('the collector URL is empty or an Apps Script web app', () => {
    expect(COLLECTOR_URL === '' || /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(COLLECTOR_URL)).toBe(true);
  });
  // Students' pages ask the same collector for their school's bands (classroom.js cohortBands),
  // with the same sign-in client.
  it('classroom.js uses the same collector and sign-in client', () => {
    const cr = readFileSync(new URL('./classroom.js', import.meta.url), 'utf8');
    const gs = readFileSync(new URL('./_teacher/assessment-collector/Code.gs', import.meta.url), 'utf8');
    expect(/const COLLECTOR_URL = '([^']*)'/.exec(cr)[1]).toBe(COLLECTOR_URL);
    expect(/const CLIENT_ID = '([^']+)'/.exec(cr)[1]).toBe(/clientId:\s*'([^']+)'/.exec(gs)[1]);
  });
});
