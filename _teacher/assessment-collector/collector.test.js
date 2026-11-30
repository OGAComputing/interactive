// Loads Code.gs (an Apps Script file, not a module) in a sandbox and tests its pure functions.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('./Code.gs', import.meta.url), 'utf8');
const gs = vm.createContext({});
vm.runInContext(src + '\nthis.CONFIG = CONFIG;', gs);
const { CONFIG, trustDomainOf, takesPart, parseRequest, checkClaims, validateRow, validateSnapshot,
  clashesWithOtherSchool, applySnapshots, percentiles, buildDistributions, isExpired } = gs;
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

describe('retention', () => {
  it('expires rows dated more than 6 years ago', () => {
    const today = new Date('2032-11-27T00:00:00Z');
    expect(isExpired('2026-11-26', today, 6)).toBe(true);
    expect(isExpired('2026-11-27', today, 6)).toBe(false);
    expect(isExpired('2030-01-01', today, 6)).toBe(false);
  });
});
