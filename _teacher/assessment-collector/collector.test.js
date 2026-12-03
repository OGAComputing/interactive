// Loads Code.gs (an Apps Script file, not a module) in a sandbox and tests its pure functions.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('./Code.gs', import.meta.url), 'utf8');
const gs = vm.createContext({});
vm.runInContext(src + '\nthis.CONFIG = CONFIG;', gs);
const { CONFIG, trustDomainOf, takesPart, parseRequest, checkClaims, validateRow, validateSnapshot,
  clashesWithOtherSchool, applySnapshots, percentiles, buildDistributions, isExpired,
  percentileRank, quantile, equate, assessmentVersions, buildEquatings, buildBands, schoolOfStudent, bandsFor, courseSchools, schoolOfCourse,
  applyVersionTags, cleanEstimates, withEstimates, normCdf, normInv, unitOf, classAbilities, buildGrades, gradesFor } = gs;
// Objects made inside the sandbox have its own prototypes; compare them as plain data.
const plain = x => JSON.parse(JSON.stringify(x));

const SCHOOL = 'grange.outwood.com';
const base = (over = {}) => ({
  school: SCHOOL, courseId: '111', courseName: '9X/Cs1', year: 'Y9', academicYear: '2026/27',
  work: 'Y9/Python/L6_Assessment/1_Python_Assessment.html', kind: 'assessment', workId: '222', date: '2026-11-26', ...over,
});
const row = (over = {}) => ({ ...base(), version: '5', score: 62, ...over });
const snapshot = (over = {}) => ({ workId: '222', hash: 'abc.2', base: base(), scores: [[62, '5'], [40, '']], ...over });
const request = (over = {}) => JSON.stringify({ v: 1, idToken: 'aaa.bbb.ccc', snapshots: [snapshot()], ...over });
const NOW = 1_800_000_000;
// What Google's tokeninfo answers for a good hub ID token.
const claims = (over = {}) => ({
  iss: 'https://accounts.google.com', aud: CONFIG.clientId, azp: CONFIG.clientId, sub: '1234567890',
  email: 'n.teacher@grange.outwood.com', email_verified: 'true', exp: String(NOW + 600), ...over,
});

describe('who sent it', () => {
  it('knows trust addresses', () => {
    expect(trustDomainOf('a@grange.outwood.com', 'outwood.com')).toBe('grange.outwood.com');
    expect(trustDomainOf('a@outwood.com', 'outwood.com')).toBe('outwood.com');
    expect(trustDomainOf('a@notoutwood.com', 'outwood.com')).toBeNull();
    expect(trustDomainOf('a@outwood.com.evil.org', 'outwood.com')).toBeNull();
    expect(trustDomainOf('', 'outwood.com')).toBeNull();
  });
  it("accepts a good ID token for the hub, taking the school from Google's answer", () => {
    expect(plain(checkClaims(claims(), CONFIG, NOW))).toEqual({ school: SCHOOL, account: '1234567890' });
  });
  it('refuses tokens for another app, expired, unverified, from outside Google or the trust', () => {
    expect(checkClaims(null, CONFIG, NOW).error).toBe('token not accepted');
    expect(checkClaims(claims({ aud: 'other.apps.googleusercontent.com' }), CONFIG, NOW).error).toBe('token is for another app');
    expect(checkClaims(claims({ iss: 'evil.example' }), CONFIG, NOW).error).toBe('token not from Google');
    expect(checkClaims(claims({ exp: String(NOW) }), CONFIG, NOW).error).toBe('token expired');
    expect(checkClaims(claims({ exp: undefined }), CONFIG, NOW).error).toBe('token expired');
    expect(checkClaims(claims({ email_verified: 'false' }), CONFIG, NOW).error).toBe('address not verified');
    expect(checkClaims(claims({ email: 'someone@gmail.com' }), CONFIG, NOW).error).toBe('not a trust account');
    expect(checkClaims(claims({ sub: '' }), CONFIG, NOW).error).toBe('token not accepted');
  });
  // Pilot: Outwood Grange only, until the trust roll-out sets schools to ['outwood.com'].
  it('accepts only schools taking part', () => {
    expect(plain(CONFIG.schools)).toEqual(['grange.outwood.com']);
    expect(checkClaims(claims({ email: 'x@other.outwood.com' }), CONFIG, NOW).error).toBe('school not taking part yet');
    expect(checkClaims(claims({ email: 'x@other.outwood.com' }), { ...CONFIG, schools: ['outwood.com'] }, NOW).school).toBe('other.outwood.com');
    expect(takesPart('evilgrange.outwood.com', CONFIG.schools)).toBe(false);
  });
});

describe('requests', () => {
  it('reads the token and snapshots', () => {
    const r = parseRequest(request(), CONFIG);
    expect(r.idToken).toBe('aaa.bbb.ccc');
    expect(r.snapshots).toHaveLength(1);
  });
  it('refuses anything else', () => {
    expect(parseRequest('', CONFIG).error).toBe('bad request size');
    expect(parseRequest('x'.repeat(CONFIG.maxBody + 1), CONFIG).error).toBe('bad request size');
    expect(parseRequest('not json', CONFIG).error).toBe('not JSON');
    expect(parseRequest(request({ v: 2 }), CONFIG).error).toBe('not a score history request');
    expect(parseRequest(request({ idToken: undefined }), CONFIG).error).toBe('not signed in');
    expect(parseRequest(request({ idToken: 'no dots' }), CONFIG).error).toBe('not signed in');
    expect(parseRequest(request({ snapshots: [] }), CONFIG).error).toBe('bad snapshots');
    expect(parseRequest(request({ snapshots: Array(CONFIG.maxSnapshots + 1).fill(snapshot()) }), CONFIG).error).toBe('bad snapshots');
  });
});

describe('rows', () => {
  it('accepts a clean row', () => {
    expect(plain(validateRow(row(), SCHOOL))).toEqual(row());
  });
  it('rejects any extra field, such as a name or an ID', () => {
    expect(validateRow(row({ name: 'Amelia Smith' }), SCHOOL)).toMatch(/unexpected field: name/);
    expect(validateRow(row({ ogaSub: 'x' }), SCHOOL)).toMatch(/unexpected field/);
  });
  it("rejects a row claiming a school other than its owner's", () => {
    expect(validateRow(row({ school: 'other.outwood.com' }), SCHOOL)).toMatch(/school/);
  });
  it('rejects times, bad scores and unknown kinds', () => {
    expect(validateRow(row({ date: '2026-11-26T09:12' }), SCHOOL)).toBe('bad date');
    expect(validateRow(row({ score: 101 }), SCHOOL)).toBe('bad score');
    expect(validateRow(row({ score: '62' }), SCHOOL)).toBe('bad score');
    expect(validateRow(row({ kind: 'homework' }), SCHOOL)).toBe('bad kind');
    expect(validateRow(row({ year: 'RS' }), SCHOOL)).toBe('bad year');
    expect(validateRow(row({ work: 'javascript:alert(1)' }), SCHOOL)).toBe('bad work');
    expect(validateRow(row({ courseName: 'x'.repeat(101) }), SCHOOL)).toBe('bad courseName');
  });
  it('accepts paths with spaces and dots, and an unknown version', () => {
    expect(validateRow(row({ work: 'Y11/1.3 Networks/Quiz.html', version: '' }), SCHOOL)).not.toBeTypeOf('string');
  });
  it('rounds scores and strips control characters from class names', () => {
    expect(validateRow(row({ score: 61.6, courseName: '9X\n/Cs1 ' }), SCHOOL)).toMatchObject({ score: 62, courseName: '9X /Cs1' });
  });
});

describe('snapshots', () => {
  it('expands a class snapshot into one row per score', () => {
    const v = validateSnapshot(snapshot(), SCHOOL, CONFIG);
    expect(v.error).toBeUndefined();
    expect(plain(v.rows)).toEqual([row({ score: 62, version: '5' }), row({ score: 40, version: '' })]);
  });
  it('rejects a base carrying anything extra', () => {
    expect(validateSnapshot(snapshot({ base: { ...base(), names: ['A'] } }), SCHOOL, CONFIG).error).toMatch(/unexpected field: names/);
    expect(validateSnapshot(snapshot({ base: { ...base(), score: 1 } }), SCHOOL, CONFIG).error).toMatch(/unexpected field: score/);
  });
  // Sections hold teachers' names: no longer kept, and ignored from a hub that still sends one.
  it('drops a class section instead of storing it', () => {
    const v = validateSnapshot(snapshot({ base: { ...base(), section: 'Mr Teacher - W45' } }), SCHOOL, CONFIG);
    expect(v.error).toBeUndefined();
    expect(JSON.stringify(v.rows)).not.toMatch(/section|Mr Teacher/);
    expect(validateRow(row({ section: 'Mr Teacher' }), SCHOOL)).toMatch(/unexpected field: section/);
  });
  it("won't let a snapshot carry another assignment's rows", () => {
    expect(validateSnapshot(snapshot({ workId: '999' }), SCHOOL, CONFIG).error).toBe('row from another assignment');
  });
  it('rejects malformed scores and hashes', () => {
    expect(validateSnapshot(snapshot({ scores: [] }), SCHOOL, CONFIG).error).toBe('bad snapshot scores');
    expect(validateSnapshot(snapshot({ scores: [[62]] }), SCHOOL, CONFIG).error).toBe('bad score entry');
    expect(validateSnapshot(snapshot({ scores: [[62, 'v5']] }), SCHOOL, CONFIG).error).toBe('bad version');
    expect(validateSnapshot(snapshot({ hash: '' }), SCHOOL, CONFIG).error).toBe('bad snapshot hash');
  });
});

describe('applying snapshots', () => {
  it('accepts good snapshots and rejects bad ones on their own', () => {
    const r = applySnapshots([], [snapshot(), snapshot({ workId: '333', base: base({ workId: '333', year: 'RS' }) })], SCHOOL, CONFIG);
    expect(r.changed).toBe(true);
    expect(plain(r.acked)).toEqual({ 222: 'abc.2' });
    expect(plain(r.rejected)).toEqual({ 333: { hash: 'abc.2', error: 'bad year' } });
    expect(r.rows).toHaveLength(2);
  });
  it("replaces an assignment's earlier rows and keeps the rest", () => {
    const old = [row({ score: 10 }), row({ workId: '999', score: 77 })];
    const r = applySnapshots(old, [snapshot()], SCHOOL, CONFIG);
    expect(r.rows.map(x => x.score).sort()).toEqual([40, 62, 77]);
  });
  it("rejects snapshots claiming a school other than the sender's", () => {
    const r = applySnapshots([], [snapshot({ base: base({ school: 'other.outwood.com' }) })], SCHOOL, CONFIG);
    expect(r.changed).toBe(false);
    expect(r.rejected['222'].error).toMatch(/school/);
  });
  it("won't let a snapshot replace another school's rows for the same assignment", () => {
    const existing = [row({ school: 'other.outwood.com' })];
    expect(clashesWithOtherSchool(existing, { workId: '222' }, SCHOOL)).toBe(true);
    expect(clashesWithOtherSchool([row()], { workId: '222' }, SCHOOL)).toBe(false);
    const r = applySnapshots(existing, [snapshot()], SCHOOL, CONFIG);
    expect(r.rejected['222'].error).toBe('assignment belongs to another school');
    expect(plain(r.rows)).toEqual(plain(existing));
  });
});

describe('distributions', () => {
  it('gives 101 percentile points', () => {
    const p = percentiles([0, 100, 50, 25, 75]);
    expect(p).toHaveLength(101);
    expect(p[0]).toBe(0);
    expect(p[50]).toBe(50);
    expect(p[100]).toBe(100);
    expect(p[10]).toBe(10);
  });
  it('shows nothing for a group under 5 (DPIA R1)', () => {
    const rows = [1, 2, 3, 4].map(s => row({ score: s }));
    expect(buildDistributions(rows, 5)).toEqual([]);
    expect(buildDistributions([...rows, row({ score: 5 })], 5)[0]).toMatchObject({ n: 5, version: '5' });
  });
  it('keeps versions apart and leaves out assessments with no version', () => {
    const rows = [
      ...Array(5).fill(0).map(() => row({ version: '4' })),
      ...Array(5).fill(0).map(() => row({ version: '5' })),
      ...Array(5).fill(0).map(() => row({ version: '' })),
      ...Array(5).fill(0).map(() => row({ kind: 'classwork', version: '', work: 'Y9/Python/L2_Selection/1_PRIMM.html' })),
    ];
    const d = buildDistributions(rows, 5);
    expect(d.map(x => `${x.kind} ${x.version}`).sort()).toEqual(['assessment 4', 'assessment 5', 'classwork ']);
  });
});

// n scores spread evenly from lo to hi (rounded), like a class's percentages.
const spread = (n, lo, hi) => Array.from({ length: n }, (_, i) => Math.round(lo + (hi - lo) * i / Math.max(1, n - 1)));
const sat = (scores, over = {}) => scores.map(score => row({ score, ...over }));

describe('equating (Phase 3)', () => {
  it('ranks a score among others, ties counting half', () => {
    expect(percentileRank([10, 20, 30, 40], 25)).toBe(0.5);
    expect(percentileRank([10, 20, 20, 40], 20)).toBe(0.5);
    expect(percentileRank([10, 20], 5)).toBe(0);
    expect(percentileRank([10, 20], 50)).toBe(1);
  });
  it('maps a score to the one with the same percentile rank on the other version', () => {
    const older = spread(101, 0, 100), harder = spread(101, 0, 50);   // the same students, a harder paper
    expect(equate(older, harder, 50)).toBe(25);
    expect(equate(older, harder, 100)).toBe(50);
    expect(equate(older, older, 37)).toBe(37);
    expect(quantile([0, 10], 0.5)).toBe(5);
  });
  it('only converts versions sat by enough students, onto the highest version', () => {
    const rows = [...sat(spread(120, 20, 100), { version: '5' }), ...sat(spread(120, 0, 80), { version: '6' }),
      ...sat(spread(30, 0, 100), { version: '4' }), ...sat([50, 60], { version: '' })];
    const a = plain(assessmentVersions(rows, 100))[0];
    expect(a.current).toBe('6');
    expect(a.equated).toEqual(['5']);
    const e = plain(buildEquatings(rows, 100));
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ from: '5', to: '6', nFrom: 120, nTo: 120 });
    expect(e[0].table).toHaveLength(101);
    expect(e[0].table[60]).toBe(40);
    // The table never goes down as the score goes up.
    expect(e[0].table.every((y, i, t) => i === 0 || y >= t[i - 1])).toBe(true);
  });
  it('converts nothing while the current version is sat by too few', () => {
    const rows = [...sat(spread(150, 0, 100), { version: '5' }), ...sat(spread(40, 0, 100), { version: '6' })];
    expect(plain(buildEquatings(rows, 100))).toEqual([]);
  });
});

describe("students' bands", () => {
  const v6 = spread(100, 0, 99);
  it("gives the top 10%, quarter and half cut-offs of each school's own cohort", () => {
    const rows = [...sat(v6, { version: '6' }), ...sat(spread(80, 50, 100), { version: '6', school: 'other.outwood.com' })];
    const b = plain(buildBands(rows, 60, 100));
    const grange = b.find(x => x.school === SCHOOL);
    expect(grange).toMatchObject({ version: '6', n: 100, top50: 49.5 });
    expect(grange.top10).toBe(89.5);
    expect(grange.top25).toBe(74.5);
    expect(b.find(x => x.school === 'other.outwood.com').top50).toBe(75);
  });
  it('gives nothing for a school cohort under the minimum (DPIA R11)', () => {
    expect(plain(buildBands(sat(spread(59, 0, 100), { version: '6' }), 60, 100))).toEqual([]);
  });
  it('counts equated older sittings in the cohort, and converts the cut-offs back for them', () => {
    // v5 was easier: the same students scored 20 more.
    const rows = [...sat(spread(100, 0, 80), { version: '6' }), ...sat(spread(100, 20, 100), { version: '5' })];
    const b = plain(buildBands(rows, 60, 100));
    const on6 = b.find(x => x.version === '6'), on5 = b.find(x => x.version === '5');
    expect(on6.n).toBe(200);
    expect(on6.top50).toBe(40);
    expect(on5.top50).toBe(60);
  });
  it('leaves out versions that are neither current nor equated', () => {
    const rows = [...sat(spread(100, 0, 100), { version: '6' }), ...sat(spread(50, 0, 100), { version: '5' })];
    expect(plain(buildBands(rows, 60, 100)).map(b => `${b.version} ${b.n}`)).toEqual(['6 100']);
  });
  it("finds a student's school from their address domain", () => {
    expect(schoolOfStudent('grange.outwood.com', ['grange.outwood.com'])).toBe(SCHOOL);
    expect(schoolOfStudent('students.grange.outwood.com', ['outwood.com', 'grange.outwood.com'])).toBe(SCHOOL);
    expect(schoolOfStudent('evilgrange.outwood.com', ['grange.outwood.com'])).toBeNull();
    expect(schoolOfStudent('outwood.com', ['grange.outwood.com'])).toBeNull();
  });
  it('answers only the three cut-offs of their own school, test and version', () => {
    const bands = [
      { school: SCHOOL, work: 'W.html', version: '6', n: '100', top10: '80', top25: '70', top50: '50' },
      { school: 'other.outwood.com', work: 'W.html', version: '6', n: '90', top10: '95', top25: '90', top50: '85' },
    ];
    expect(plain(bandsFor(bands, SCHOOL, 'W.html', '6'))).toEqual({ top10: 80, top25: 70, top50: 50 });
    expect(bandsFor(bands, SCHOOL, 'W.html', '5')).toBeNull();
    expect(bandsFor(bands, SCHOOL, 'X.html', '6')).toBeNull();
    expect(bandsFor(bands, 'third.outwood.com', 'W.html', '6')).toBeNull();
  });
  it('reads a bands request and refuses a bad one', () => {
    const ask = (over = {}) => JSON.stringify({ v: 1, ask: 'bands', idToken: 'aaa.bbb.ccc', work: 'Y9/Python/L6_Assessment/1_Python_Assessment.html', version: '6', ...over });
    expect(plain(parseRequest(ask(), CONFIG))).toMatchObject({ ask: 'bands', version: '6' });
    expect(parseRequest(ask({ version: '' }), CONFIG).error).toBe('bad version');
    expect(parseRequest(ask({ work: 'x' }), CONFIG).error).toBe('bad work');
    expect(parseRequest(ask({ idToken: undefined }), CONFIG).error).toBe('not signed in');
    expect(parseRequest(ask({ courseId: '111' }), CONFIG).courseId).toBe('111');
    expect(parseRequest(ask(), CONFIG).courseId).toBe('');
    expect(parseRequest(ask({ courseId: 'x1' }), CONFIG).error).toBe('bad courseId');
    expect(parseRequest(ask({ courseId: 111 }), CONFIG).error).toBe('bad courseId');
  });
  // Every school's students are @student.outwood.com (found 2026-12-03: all were refused).
  it('lets a student account ask for bands and nothing else', () => {
    const student = claims({ email: 's12345@student.outwood.com' });
    expect(plain(checkClaims(student, CONFIG, NOW, 'bands'))).toEqual({ school: null, account: '1234567890' });
    for (const schools of [CONFIG.schools, ['outwood.com']]) {
      expect(checkClaims(student, { ...CONFIG, schools }, NOW).error).toBe('school not taking part yet');
      expect(checkClaims(student, { ...CONFIG, schools }, NOW, 'grades').error).toBe('school not taking part yet');
    }
    expect(checkClaims(claims({ email: 'x@other.outwood.com' }), CONFIG, NOW, 'bands').error).toBe('school not taking part yet');
  });
  it("finds a student's school from their class", () => {
    const courses = courseSchools([['school', 'courseId'], [SCHOOL, '111'], [SCHOOL, '111'], ['other.outwood.com', '222']]);
    expect(plain(courses)).toEqual({ 111: SCHOOL, 222: 'other.outwood.com' });
    expect(schoolOfCourse(courses, '111', CONFIG.schools)).toBe(SCHOOL);
    expect(schoolOfCourse(courses, '222', CONFIG.schools)).toBeNull();   // not taking part
    expect(schoolOfCourse(courses, '333', CONFIG.schools)).toBeNull();
    expect(schoolOfCourse(courses, '', CONFIG.schools)).toBeNull();
  });
});

describe('versions typed in for older sittings (Phase 2)', () => {
  it("fills in an assessment's missing version from its assignment", () => {
    const rows = [row({ version: '' }), row({ version: '' }), row({ workId: '333', version: '' })];
    const out = plain(applyVersionTags(rows, [{ workId: '222', version: '4' }]));
    expect(out.map(r => r.version)).toEqual(['4', '4', '']);
  });
  it('never changes a version the page recorded, or classwork', () => {
    const rows = [row({ version: '5' }), row({ kind: 'classwork', version: '' })];
    expect(plain(applyVersionTags(rows, [{ workId: '222', version: '4' }])).map(r => r.version)).toEqual(['5', '']);
  });
  it('ignores tags that are not an assignment ID and a version number', () => {
    const tags = [{ workId: 'abc', version: '4' }, { workId: '222', version: 'v4' }, { workId: '', version: '' }];
    expect(plain(applyVersionTags([row({ version: '' })], tags))[0].version).toBe('');
    expect(plain(applyVersionTags([row({ version: '' })], [{ workId: ' 222 ', version: '1' }]))[0].version).toBe('1');
  });
});

describe('estimated bands (until there are enough sittings)', () => {
  const W = 'Y9/Python/L6_Assessment/1_Python_Assessment.html';
  const est = (over = {}) => ({ school: SCHOOL, work: W, version: '5', top10: 90, top25: 70, top50: 45, ...over });
  it('keeps only well-formed estimates', () => {
    expect(cleanEstimates([est()])).toHaveLength(1);
    expect(cleanEstimates([est({ school: ' Grange.Outwood.com ', version: 5 })])[0]).toMatchObject({ school: SCHOOL, version: '5' });
    expect(cleanEstimates([est({ school: 'gmail.com' }), est({ work: 'x' }), est({ version: 'v5' }),
      est({ top10: 'high' }), est({ top10: 40 }), est({ top50: 101, top25: 102, top10: 103 })])).toEqual([]);
  });
  it('fills in only where there are no real bands, and says which is which', () => {
    const real = [{ school: SCHOOL, work: W, version: '5', n: 70, top10: 90, top25: 70, top50: 50 }];
    const out = plain(withEstimates(real, [est(), est({ version: '1', top10: 85, top25: 65, top50: 40 })]));
    expect(out.map(b => `${b.version} ${b.source} ${b.top50}`)).toEqual(['5 computed 50', '1 estimate 40']);
  });
  it('tells a student when their band is only an estimate', () => {
    const bands = plain(withEstimates([], [est()]));
    expect(plain(bandsFor(bands, SCHOOL, W, '5'))).toEqual({ top10: 90, top25: 70, top50: 45, provisional: true });
    expect(bandsFor(bands, 'other.outwood.com', W, '5')).toBeNull();
  });
});

describe('suggested grades (Phase 4)', () => {
  const W = 'Y9/Python/L6_Assessment/1_Python_Assessment.html';
  const CW = 'Y9/Python/L3_While_Loops/1_Locked_In_PRIMM.html';
  const spread = Array.from({ length: 30 }, (_, i) => 10 + i * 3);   // 10, 13, … 97
  // One class sitting one version, with its classwork on a page every class did.
  const klass = (courseId, version, scores, classwork) => [
    ...scores.map(score => row({ courseId, workId: 'w' + courseId, version, score })),
    ...classwork.map(score => row({ courseId, workId: 'c' + courseId, kind: 'classwork', work: CW, version: '', score })),
  ];
  const byVersion = rows => Object.fromEntries(plain(buildGrades(rows, CONFIG)).map(g => [g.version, g]));

  it('has a working normal distribution', () => {
    expect(normInv(0.975)).toBeCloseTo(1.96, 3);
    expect(normCdf(-1.96)).toBeCloseTo(0.025, 4);
    for (const p of [0.001, 0.02, 0.3, 0.5, 0.9, 0.99]) expect(normCdf(normInv(p))).toBeCloseTo(p, 6);
  });

  it("uses this year's national GCSE maths %s, highest grade first", () => {
    expect(CONFIG.gradeCumulative).toHaveLength(9);
    CONFIG.gradeCumulative.forEach((c, i, a) => { if (i) expect(c).toBeGreaterThan(a[i - 1]); });
    expect(CONFIG.gradeSource).toMatch(/Mathematics.*England.*16/);
  });

  it("finds a test's unit folder", () => {
    expect(unitOf(W)).toBe('Y9/Python/');
    expect(unitOf('Y11/2.1 Algorithms/Iteration.html')).toBe('Y11/2.1 Algorithms/');
  });

  it("gives nothing until the test has been sat often enough", () => {
    expect(buildGrades(klass('1', '1', spread, spread), CONFIG)).toEqual([]);
  });

  it('reads how each class did in the classwork every class did', () => {
    const rows = [...klass('1', '1', spread, spread), ...klass('2', '2', spread, spread.map(s => s + 2)),
      row({ courseId: '3', kind: 'classwork', work: 'Y9/Python/L2_Selection/1.html', version: '', score: 90 }),
      row({ courseId: '1', kind: 'classwork', work: 'Y8/Python/x.html', version: '', score: 0 })];
    const a = plain(classAbilities(rows, 'Y9/Python/', 'Y9', ['2026/27']));
    expect(a['2'].z).toBeGreaterThan(a['1'].z);
    expect(a['3']).toBeUndefined();   // only its class did that page, and other units don't count
    expect(a['1'].n).toBe(30);
  });

  it('puts a version sat by an equally strong class down to the test', () => {
    // Same classwork, so a version 10 marks higher was 10 marks easier: the cut-offs move by 10.
    const g = byVersion([...klass('1', '1', spread, spread), ...klass('2', '2', spread.map(s => s - 10), spread)]);
    expect(g['1'].shift).toBe(0);
    expect(g['1'].anchored).toBe(true);
    expect(g['1'].anchors).toEqual([{ work: CW, n: 60 }]);   // both classes' classwork on that page
    g['2'].cuts.forEach((c, i) => { if (c !== null && g['1'].cuts[i] !== null) expect(g['1'].cuts[i] - c).toBe(10); });
  });

  it('puts the same scores from a stronger class down to a harder version', () => {
    const g = byVersion([...klass('1', '1', spread, spread), ...klass('2', '2', spread, spread.map(s => s + 15))]);
    expect(g['2'].shift).toBeGreaterThan(g['1'].shift);
    g['2'].cuts.forEach((c, i) => expect(c).toBeLessThanOrEqual(g['1'].cuts[i]));
    expect(g['2'].cuts[4]).toBeLessThan(g['1'].cuts[4]);   // grade 5
  });

  it('gives about the national share of each grade', () => {
    const rows = ['1', '2', '3'].flatMap(c => klass(c, c, spread, spread));
    const g = byVersion(rows);
    const grade4 = g['1'].cuts[5];
    const share = spread.filter(s => s >= grade4).length / spread.length;
    expect(share).toBeGreaterThan(0.6);
    expect(share).toBeLessThan(0.8);
    for (const v of ['1', '2', '3']) {
      const cuts = g[v].cuts;
      cuts.forEach((c, i) => { if (i && c !== null && cuts[i - 1] !== null) expect(c).toBeLessThanOrEqual(cuts[i - 1]); });
      expect(g[v]).toMatchObject({ n: 90, nVersion: 30, classes: 1 });
    }
  });

  it('flags a version whose class has no classwork to compare', () => {
    const g = byVersion([...klass('1', '1', spread, spread), ...klass('2', '2', spread, spread),
      ...klass('3', '3', spread, [])]);
    expect(g['3'].anchored).toBe(false);
    expect(g['1'].anchored).toBe(true);
  });

  it("tells a teacher's hub only the cut-offs, counts and their assignment's version", () => {
    const grades = [
      { work: W, version: '1', n: '104', nVersion: '20', classes: '1', shift: '-0.1', anchored: 'true', cuts: [90, 80, 70, 60, 50, 40, 30, 20, 10] },
      { work: W, version: '5', n: '104', nVersion: '29', classes: '1', shift: '0', anchored: 'false', cuts: [null, 95, 85, 70, 55, 45, 35, 25, 15] },
      { work: 'Y9/Other.html', version: '1', n: '70', nVersion: '70', classes: '3', shift: '0', anchored: 'true', cuts: [] },
    ];
    const out = plain(gradesFor(grades, [{ workId: '222', version: '1' }], W, '222', 'GCSE'));
    expect(out).toEqual({ n: 104, source: 'GCSE', tagged: '1', versions: {
      1: { cuts: [90, 80, 70, 60, 50, 40, 30, 20, 10], nVersion: 20, classes: 1, shift: -0.1, anchored: true },
      5: { cuts: [null, 95, 85, 70, 55, 45, 35, 25, 15], nVersion: 29, classes: 1, shift: 0, anchored: false },
    } });
    expect(plain(gradesFor(grades, [], W, '999', 'GCSE')).tagged).toBeNull();
    // With the classwork compared (a newer Grades tab) and how strongly it counts.
    const withAnchors = grades.map(g => ({ ...g, anchors: [{ work: CW, n: '60' }] }));
    expect(plain(gradesFor(withAnchors, [], W, '222', 'GCSE', 0.6))).toMatchObject({ anchors: [{ work: CW, n: 60 }], anchorWeight: 0.6 });
    expect(gradesFor(grades, [], 'Y9/Nothing.html', '222', 'GCSE')).toBeNull();
  });

  it("gives each score's place in the year group, agreeing with the cut-offs", () => {
    const g = byVersion([...klass('1', '1', spread, spread), ...klass('2', '2', spread.map(s => s - 10), spread)]);
    for (const v of ['1', '2']) {
      const { places, cuts } = g[v];
      expect(places).toHaveLength(101);
      places.forEach((p, x) => { if (x) expect(p).toBeGreaterThanOrEqual(places[x - 1]); });
      // The grade 5 cut-off is where the place passes the top 53.77%.
      const z5 = normInv(1 - CONFIG.gradeCumulative[4] / 100);
      expect(places[cuts[4]]).toBeGreaterThanOrEqual(z5 - 0.01);
      expect(places[cuts[4] - 1]).toBeLessThan(z5 + 0.01);
    }
    // The easier version (scores 10 higher for the same classes) puts the same score lower.
    expect(g['1'].places[60]).toBeLessThan(g['2'].places[60]);
  });

  it("sends a version's places and the grade %s when it has them", () => {
    const places = Array.from({ length: 101 }, (_, i) => (i - 50) / 20);
    const grades = [{ work: W, version: '1', n: '80', nVersion: '80', classes: '3', shift: '0', anchored: 'true', cuts: [90, 80, 70, 60, 50, 40, 30, 20, 10], places }];
    const out = plain(gradesFor(grades, [], W, '222', 'GCSE', 0.6, CONFIG.gradeCumulative));
    expect(out.versions['1'].places).toEqual(places);
    expect(out.cumulative).toEqual(CONFIG.gradeCumulative);
    expect(plain(gradesFor([{ ...grades[0], places: [1, 2] }], [], W, '222', 'GCSE')).versions['1'].places).toBeUndefined();
  });

  it('accepts a request for several tests at once, up to a limit', () => {
    const ask = tests => parseRequest(JSON.stringify({ v: 1, idToken: 'aaa.bbb.ccc', ask: 'grades', tests }), CONFIG);
    expect(plain(ask([{ work: W, workId: '222' }, { work: CW, workId: '333', extra: 'x' }])))
      .toEqual({ ask: 'grades', idToken: 'aaa.bbb.ccc', tests: [{ work: W, workId: '222' }, { work: CW, workId: '333' }] });
    expect(plain(ask([])).tests).toEqual([]);   // only marked-in-Classroom work: the grade %s still come back
    expect(ask([{ work: W, workId: 'abc' }]).error).toBeTruthy();
    expect(ask('x').error).toBeTruthy();
    expect(ask(Array.from({ length: CONFIG.maxGradeTests + 1 }, () => ({ work: W, workId: '222' }))).error).toBeTruthy();
  });

  it('accepts a request for grades only with a page and an assignment', () => {
    const ask = over => parseRequest(JSON.stringify({ v: 1, idToken: 'aaa.bbb.ccc', ask: 'grades', work: W, workId: '222', ...over }), CONFIG);
    expect(plain(ask())).toEqual({ ask: 'grades', idToken: 'aaa.bbb.ccc', work: W, workId: '222' });
    expect(ask({ workId: 'abc' }).error).toBeTruthy();
    expect(ask({ work: '../x' }).error).toBeTruthy();
  });
});

describe('retention', () => {
  it('expires rows dated more than 6 years ago', () => {
    const today = new Date('2032-11-27T00:00:00Z');
    expect(isExpired('2026-11-26', today, 6)).toBe(true);
    expect(isExpired('2026-11-27', today, 6)).toBe(false);
    expect(isExpired('2030-01-01', today, 6)).toBe(false);
  });
});
