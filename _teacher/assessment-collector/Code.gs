/**
 * Assessment history collector — a Google Apps Script bound to the trust's
 * "Assessment History" Sheet, deployed as a web app (Execute as: me, Access: Anyone) by the
 * data owner, a named person (the trust allows no shared accounts). Set-up: README.md.
 *
 * How scores arrive:
 *   An opted-in teacher's hub (hub-history.js) POSTs anonymous score snapshots here, one per
 *   assignment (no names, no IDs), with the teacher's Google ID token. doPost() checks
 *   everything below, writes the rows to the Sheet and answers which snapshots it accepted.
 *
 * What students' pages ask (L7 Targeted Practice, classroom.js cohortBands):
 *   { ask: 'bands', work, version } with the student's own ID token → the scores for the top
 *   10%, quarter and half of their school on that test, or null. The page compares the
 *   student's score with them in the browser: the score itself is never sent.
 *
 * Safeguards (DPIA, Step 6):
 *   1. Who: every request carries a Google ID token, checked with Google. It must be made for
 *      the hub's own sign-in client, unexpired, and for a verified address at a school taking
 *      part. An ID token only proves who someone is: it can't be used to act as them.
 *   2. The school comes from that token, never from what was sent.
 *   3. Teachers' requests only write: the answer says which snapshots were accepted or rejected.
 *   4. Strict checks: allowed fields only, size limits, capped snapshots and rows.
 *   5. A limit per teacher (requests an hour) and a lock so two requests can't clash.
 *   6. No teacher identity is stored or logged: the token is checked and dropped; the rate
 *      limit keys on a one-way hash of the Google account number, kept for an hour.
 *   7. Off switch: set the script property OFF to 1 (or delete the deployment).
 *
 *   8. Students' pages read only their own school's bands: three cut-off scores (top 10%,
 *      quarter, half) for the test and version they sat, from a cohort of at least
 *      CONFIG.minBandGroup. The school comes from the student's own ID token. Off switch for
 *      this alone: script property BANDS_OFF = 1.
 *
 * Sheet tabs:
 *   Rows          — one row per student per assignment, no student identity
 *   Distributions — for each work + version: n and the 101 percentile points of its scores
 *   Equating      — for each assessment and older version: the current-version score for each
 *                   score 0..100 (equipercentile, versions sat by CONFIG.minEquate or more)
 *   Bands         — for each school + assessment + version: the cut-offs students see in L7
 *
 * Plan and DPIA: Knowledge Base/project_assessment_history_plan.md.
 * The pure functions (no Apps Script services) come first and are tested by
 * collector.test.js, which loads this file in Node.
 */

// ── Settings ────────────────────────────────────────────────────────────────────────
const CONFIG = {
  // The hub's Google sign-in client (index.html GOOGLE_CONFIG.clientId). Tokens made for any
  // other app are refused.
  clientId: '379663437881-iukh6qnkq8jmqtqko3qog0n6ohuhemmq.apps.googleusercontent.com',
  // Trust email domains: a sender must be @outwood.com or @<school>.outwood.com.
  trustDomain: 'outwood.com',
  // The schools taking part (a domain also covers the schools under it). Pilot: Outwood
  // Grange only. Trust roll-out, once the DPIA is signed off: ['outwood.com'], and the same in
  // SCHOOLS in hub-history.js.
  schools: ['grange.outwood.com'],
  // Smallest group a distribution is built from (DPIA R1: no figures for groups under 5).
  minGroup: 5,
  // Equating (Phase 3): an older version is converted to the current one only when each was
  // sat by at least this many students across the trust.
  minEquate: 100,
  // Students' bands (top 10% / quarter / half of their school): only from a school cohort of
  // at least this many sittings of the test (DPIA R11).
  minBandGroup: 60,
  // Rows dated more than this many years ago are deleted by purgeOld (DPIA R9).
  retentionYears: 6,
  // Per request: largest body (characters) and most snapshots; per snapshot: most students.
  maxBody: 1000000,
  maxSnapshots: 50,
  maxRows: 400,
  // Requests one teacher may make in an hour.
  maxRequestsPerHour: 30,
};

// No class section: teachers put their own names there (staff data, DPIA R6). Dropped
// 2026-11-30; a hub still sending it has it ignored (DROPPED_FIELDS).
const FIELDS = ['school', 'courseId', 'courseName', 'year', 'academicYear',
  'work', 'kind', 'version', 'workId', 'date', 'score'];
const DROPPED_FIELDS = ['section'];
const BASE_FIELDS = FIELDS.filter(k => k !== 'version' && k !== 'score');

// ── Pure functions ──────────────────────────────────────────────────────────────────

// 'teacher@grange.outwood.com' → 'grange.outwood.com'; null unless it's a trust address.
function trustDomainOf(email, trustDomain) {
  const m = /^[^@\s]+@([a-z0-9.-]+)$/i.exec(String(email || '').trim());
  if (!m) return null;
  const domain = m[1].toLowerCase();
  return domain === trustDomain || domain.endsWith('.' + trustDomain) ? domain : null;
}

// 'grange.outwood.com' takes part if CONFIG.schools lists it or a domain above it.
function takesPart(school, schools) {
  return !!school && (schools || []).some(s => school === s || school.endsWith('.' + s));
}

// The request body → { idToken, snapshots } (a teacher's hub sending scores), { ask: 'bands',
// idToken, work, version } (a student's page asking for its school's bands) or { error }.
function parseRequest(text, config) {
  if (typeof text !== 'string' || !text || text.length > config.maxBody) return { error: 'bad request size' };
  let body;
  try { body = JSON.parse(text); } catch (e) { return { error: 'not JSON' }; }
  if (!body || typeof body !== 'object' || body.v !== 1) return { error: 'not a score history request' };
  const idToken = typeof body.idToken === 'string' && body.idToken.length < 4096 &&
    /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(body.idToken) ? body.idToken : null;
  if (!idToken) return { error: 'not signed in' };
  if (body.ask === 'bands') {
    if (typeof body.work !== 'string' || !TEXT_RE.work.test(body.work)) return { error: 'bad work' };
    if (typeof body.version !== 'string' || !/^[0-9]{1,3}$/.test(body.version)) return { error: 'bad version' };
    return { ask: 'bands', idToken: idToken, work: body.work, version: body.version };
  }
  if (!Array.isArray(body.snapshots) || !body.snapshots.length || body.snapshots.length > config.maxSnapshots) {
    return { error: 'bad snapshots' };
  }
  return { idToken: idToken, snapshots: body.snapshots };
}

// What Google says about an ID token (its tokeninfo answer) → { school, account } or
// { error }. nowSeconds: the time now, in seconds.
function checkClaims(claims, config, nowSeconds) {
  if (!claims || typeof claims !== 'object') return { error: 'token not accepted' };
  if (claims.aud !== config.clientId) return { error: 'token is for another app' };
  if (claims.iss !== 'accounts.google.com' && claims.iss !== 'https://accounts.google.com') return { error: 'token not from Google' };
  if (!(Number(claims.exp) > nowSeconds)) return { error: 'token expired' };
  if (claims.email_verified !== true && claims.email_verified !== 'true') return { error: 'address not verified' };
  const school = trustDomainOf(claims.email, config.trustDomain);
  if (!school) return { error: 'not a trust account' };
  if (!takesPart(school, config.schools)) return { error: 'school not taking part yet' };
  if (typeof claims.sub !== 'string' || !claims.sub) return { error: 'token not accepted' };
  return { school: school, account: claims.sub };
}

const TEXT_RE = {
  courseId: /^[0-9]{1,20}$/,
  workId: /^[0-9]{1,20}$/,
  year: /^Y([7-9]|1[0-3])$/,
  academicYear: /^20[0-9]{2}\/[0-9]{2}$/,
  work: /^[A-Za-z0-9_. \/-]{1,160}\.html$/,
  kind: /^(assessment|classwork)$/,
  version: /^[0-9]{0,3}$/,
  date: /^20[0-9]{2}-[01][0-9]-[0-3][0-9]$/,
};

// One row → a clean copy, or an error message. Class names are free text typed by teachers,
// so they're only length-limited and stripped of control characters.
function validateRow(row, school) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) return 'row is not an object';
  const extra = Object.keys(row).filter(k => FIELDS.indexOf(k) < 0);
  if (extra.length) return 'unexpected field: ' + extra.join(', ');
  if (row.school !== school) return 'school is not the sender\'s own';
  for (const k of Object.keys(TEXT_RE)) {
    if (typeof row[k] !== 'string' || !TEXT_RE[k].test(row[k])) return 'bad ' + k;
  }
  if (typeof row.courseName !== 'string' || row.courseName.length > 100) return 'bad courseName';
  const score = row.score;
  if (typeof score !== 'number' || !isFinite(score) || score < 0 || score > 100) return 'bad score';
  const out = {};
  FIELDS.forEach(k => { out[k] = row[k]; });
  out.courseName = row.courseName.replace(/[\x00-\x1f]/g, ' ').trim();
  out.score = Math.round(score);
  return out;
}

// A snapshot as the hub sends it — { workId, hash, base: {fields shared by the class},
// scores: [[score, version], …] } — → { workId, hash, rows } or { workId, hash, error }.
// Every row must belong to the snapshot's assignment, so it can only replace its own rows.
function validateSnapshot(s, school, config) {
  const workId = s && typeof s.workId === 'string' && TEXT_RE.workId.test(s.workId) ? s.workId : null;
  const hash = s && typeof s.hash === 'string' && /^[a-z0-9.]{1,40}$/.test(s.hash) ? s.hash : '';
  if (!workId) return { workId: '', hash: hash, error: 'bad snapshot workId' };
  const fail = error => ({ workId: workId, hash: hash, error: error });
  if (!hash) return fail('bad snapshot hash');
  if (!s.base || typeof s.base !== 'object' || Array.isArray(s.base)) return fail('bad snapshot base');
  const extra = Object.keys(s.base).filter(k => BASE_FIELDS.indexOf(k) < 0 && DROPPED_FIELDS.indexOf(k) < 0);
  if (extra.length) return fail('unexpected field: ' + extra.join(', '));
  if (!Array.isArray(s.scores) || !s.scores.length || s.scores.length > config.maxRows) return fail('bad snapshot scores');
  const rows = [];
  for (const pair of s.scores) {
    if (!Array.isArray(pair) || pair.length !== 2) return fail('bad score entry');
    const row = {};
    BASE_FIELDS.forEach(k => { if (k in s.base) row[k] = s.base[k]; });
    row.version = pair[1];
    row.score = pair[0];
    const clean = validateRow(row, school);
    if (typeof clean === 'string') return fail(clean);
    if (clean.workId !== workId) return fail('row from another assignment');
    rows.push(clean);
  }
  return { workId: workId, hash: hash, rows: rows };
}

// A snapshot may only replace rows of the same school (Classroom IDs are unique, but a
// snapshot claiming another school's assignment must not wipe that school's rows).
function clashesWithOtherSchool(existingRows, snapshot, school) {
  return existingRows.some(r => r.workId === snapshot.workId && r.school !== school);
}

// The Sheet's rows + one request's snapshots → the new rows and the answer for the hub:
// { rows, changed, acked: {workId: hash}, rejected: {workId: {hash, error}} }.
// A bad snapshot is rejected on its own; the others are still accepted.
function applySnapshots(rows, snapshots, school, config) {
  const acked = {}, rejected = {}, replacing = {}, added = [];
  snapshots.forEach(s => {
    const v = validateSnapshot(s, school, config);
    if (!v.error && clashesWithOtherSchool(rows, v, school)) v.error = 'assignment belongs to another school';
    if (v.error) { if (v.workId) rejected[v.workId] = { hash: v.hash, error: v.error }; return; }
    replacing[v.workId] = true;
    acked[v.workId] = v.hash;
    v.rows.forEach(r => added.push(r));
  });
  const changed = Object.keys(replacing).length > 0;
  return {
    rows: changed ? rows.filter(r => !replacing[r.workId]).concat(added) : rows,
    changed: changed, acked: acked, rejected: rejected,
  };
}

// Scores → the 101 percentile points p0..p100 (linear interpolation).
function percentiles(scores) {
  const xs = scores.slice().sort((a, b) => a - b);
  const out = [];
  for (let p = 0; p <= 100; p++) {
    const pos = (xs.length - 1) * p / 100;
    const lo = Math.floor(pos), hi = Math.ceil(pos);
    out.push(Math.round((xs[lo] + (xs[hi] - xs[lo]) * (pos - lo)) * 10) / 10);
  }
  return out;
}

// Rows → one distribution per work + version + kind with at least minGroup scores.
// Rows with no version are left out of assessments' distributions (version unknown).
function buildDistributions(rows, minGroup) {
  const groups = {};
  for (const r of rows) {
    if (r.kind === 'assessment' && !r.version) continue;
    const key = [r.work, r.kind, r.version].join('|');
    (groups[key] = groups[key] || { work: r.work, kind: r.kind, version: r.version, scores: [] }).scores.push(Number(r.score));
  }
  return Object.keys(groups).sort().map(k => groups[k])
    .filter(g => g.scores.length >= minGroup)
    .map(g => ({ work: g.work, kind: g.kind, version: g.version, n: g.scores.length, p: percentiles(g.scores) }));
}

// ── Equating (Phase 3) ──────────────────────────────────────────────────────────────
// Equipercentile equating, equivalent-groups design: a score on an older version becomes the
// score on the current version with the same percentile rank, both estimated from the whole
// trust. That assumes the students who sat each version were alike on average, so it's only
// done when each version was sat by at least CONFIG.minEquate students (one class mostly
// measures that class). Anchor questions (plan, Phase 3) would remove the assumption; they
// need per-question marks (Phase 2) first.

// The share of scores below x, counting scores equal to x as half: 0..1.
function percentileRank(sorted, x) {
  let below = 0, equal = 0;
  for (const s of sorted) { if (s < x) below++; else if (s === x) equal++; }
  return sorted.length ? (below + equal / 2) / sorted.length : 0;
}

// The score at proportion p (0..1) of sorted scores, interpolated. The inverse of
// percentileRank: the k-th of n scores sits at (k + 0.5) / n, so equating a version to itself
// changes nothing.
function quantile(sorted, p) {
  const pos = Math.min(sorted.length - 1, Math.max(0, p * sorted.length - 0.5));
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

const round1 = x => Math.round(x * 10) / 10;
const ascending = xs => xs.map(Number).sort((a, b) => a - b);

// x on the version whose scores are `from` → the score on the version whose scores are `to`.
function equate(from, to, x) {
  return round1(quantile(to, percentileRank(from, x)));
}

// Rows → for each assessment: its current (highest) version, the trust's scores on each
// version (sorted), and the older versions that can be equated to the current one.
function assessmentVersions(rows, minEquate) {
  const byWork = {};
  for (const r of rows) {
    if (r.kind !== 'assessment' || !/^[0-9]{1,3}$/.test(String(r.version))) continue;
    const w = byWork[r.work] = byWork[r.work] || {};
    (w[r.version] = w[r.version] || []).push(Number(r.score));
  }
  return Object.keys(byWork).sort().map(work => {
    const scores = {};
    Object.keys(byWork[work]).forEach(v => { scores[v] = ascending(byWork[work][v]); });
    const current = Object.keys(scores).sort((a, b) => Number(b) - Number(a))[0];
    const equated = scores[current].length < minEquate ? [] : Object.keys(scores)
      .filter(v => v !== current && scores[v].length >= minEquate)
      .sort((a, b) => Number(a) - Number(b));
    return { work: work, current: current, scores: scores, equated: equated };
  });
}

// Rows → one conversion table per assessment and older version: table[x] is the current-version
// score for x% on the older version (x = 0..100). For the hub's grade suggestions (Phase 4).
function buildEquatings(rows, minEquate) {
  const out = [];
  assessmentVersions(rows, minEquate).forEach(a => a.equated.forEach(v => {
    const table = [];
    for (let x = 0; x <= 100; x++) table.push(equate(a.scores[v], a.scores[a.current], x));
    out.push({ work: a.work, from: v, to: a.current, nFrom: a.scores[v].length, nTo: a.scores[a.current].length, table: table });
  }));
  return out;
}

// Rows → the scores a student needs to be in the top 10%, quarter and half of their own
// school on an assessment, for the L7 lessons. The school cohort is every sitting at that
// school (all years) of the current version, plus older versions equated to it; nothing for a
// cohort under minBandGroup. One entry per version a student may have sat: an older version's
// cut-offs are converted back to its own scale, so the page compares like with like.
function buildBands(rows, minBandGroup, minEquate) {
  const out = [];
  assessmentVersions(rows, minEquate).forEach(a => {
    const cur = a.scores[a.current];
    const counted = [a.current].concat(a.equated);
    const bySchool = {};
    rows.forEach(r => {
      if (r.work !== a.work || r.kind !== 'assessment' || counted.indexOf(String(r.version)) < 0) return;
      const v = String(r.version), x = Number(r.score);
      (bySchool[r.school] = bySchool[r.school] || []).push(v === a.current ? x : equate(a.scores[v], cur, x));
    });
    Object.keys(bySchool).sort().forEach(school => {
      const cohort = ascending(bySchool[school]);
      if (cohort.length < minBandGroup) return;
      const cuts = { top10: quantile(cohort, 0.9), top25: quantile(cohort, 0.75), top50: quantile(cohort, 0.5) };
      counted.forEach(v => {
        const onV = x => v === a.current ? round1(x) : round1(quantile(a.scores[v], percentileRank(cur, x)));
        out.push({ school: school, work: a.work, version: v, n: cohort.length,
          top10: onV(cuts.top10), top25: onV(cuts.top25), top50: onV(cuts.top50) });
      });
    });
  });
  return out;
}

// A student's address domain → the school whose bands they see: the longest school domain
// that is theirs or above theirs ('grange.outwood.com' for 'grange.outwood.com', and for a
// student domain under it such as 'students.grange.outwood.com'). null when none.
function schoolOfStudent(domain, schools) {
  return (schools || []).filter(s => domain === s || String(domain).endsWith('.' + s))
    .sort((a, b) => b.length - a.length)[0] || null;
}

// The bands one student may see: their own school's, for the work and version they sat.
// Only the three cut-offs go back: no counts, no other school, no other version.
function bandsFor(bands, domain, work, version) {
  const school = schoolOfStudent(domain, bands.filter(b => b.work === work).map(b => b.school));
  const b = school && bands.find(x => x.school === school && x.work === work && String(x.version) === String(version));
  return b ? { top10: Number(b.top10), top25: Number(b.top25), top50: Number(b.top50) } : null;
}

// Rows older than the retention period, by their date (YYYY-MM-DD) → true.
function isExpired(date, today, years) {
  const cut = new Date(today.getTime());
  cut.setUTCFullYear(cut.getUTCFullYear() - years);
  return String(date) < cut.toISOString().slice(0, 10);
}

// ── Apps Script: the web app ────────────────────────────────────────────────────────

// The hub POSTs here (Content-Type text/plain, so the browser sends it without a preflight).
// Always answers JSON; never says more than "not allowed" about a refused sender.
function doPost(e) {
  let out;
  try {
    out = receive_(e && e.postData ? e.postData.contents : '');
  } catch (err) {
    console.error('Request failed', err);
    out = { ok: false, error: 'failed' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Nothing to see at this URL.
function doGet() {
  return ContentService.createTextOutput('').setMimeType(ContentService.MimeType.TEXT);
}

function receive_(text) {
  if (PropertiesService.getScriptProperties().getProperty('OFF') === '1') return { ok: false, error: 'off' };
  const req = parseRequest(text, CONFIG);
  if (req.error) return { ok: false, error: req.error };

  const who = checkClaims(tokenInfo_(req.idToken), CONFIG, Math.floor(Date.now() / 1000));
  if (who.error) {
    console.warn('Refused: ' + who.error);   // the reason only: no address, no token
    return { ok: false, error: who.error === 'school not taking part yet' ? who.error : 'not allowed' };
  }
  if (!withinLimit_(who.account)) return { ok: false, error: 'too many requests' };
  if (req.ask === 'bands') return answerBands_(req, who.school);

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, error: 'busy' };
  try {
    const sh = sheet_('Rows', FIELDS);
    const result = applySnapshots(readRows_(sh), req.snapshots, who.school, CONFIG);
    if (result.changed) {
      rewrite_(sh, FIELDS, result.rows.map(r => FIELDS.map(k => r[k])));
      writeSummaries_(result.rows);
    }
    console.log(who.school + ': ' + Object.keys(result.acked).length + ' accepted, ' + Object.keys(result.rejected).length + ' rejected');
    return { ok: true, acked: result.acked, rejected: result.rejected };
  } finally {
    lock.releaseLock();
  }
}

// Google checks the token's signature and expiry; the claims are then checked here.
function tokenInfo_(idToken) {
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return null;
  try { return JSON.parse(res.getContentText()); } catch (e) { return null; }
}

// At most CONFIG.maxRequestsPerHour requests per teacher, counted under a one-way hash of
// their Google account number that the cache forgets after an hour.
function withinLimit_(account) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'oga-hist|' + account);
  const key = 'rate_' + Utilities.base64EncodeWebSafe(digest);
  const cache = CacheService.getScriptCache();
  const count = Number(cache.get(key) || 0);
  if (count >= CONFIG.maxRequestsPerHour) return false;
  cache.put(key, String(count + 1), 3600);
  return true;
}

function sheet_(name, header) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sh = book.getSheetByName(name);
  if (!sh) {
    sh = book.insertSheet(name);
    sh.appendRow(header);
    sh.setFrozenRows(1);
  }
  return sh;
}

function readRows_(sh) {
  const values = sh.getDataRange().getValues();
  const header = values.shift() || [];
  return values.filter(v => v.some(x => x !== '')).map(v => {
    const r = {};
    header.forEach((h, i) => { r[h] = v[i] instanceof Date ? Utilities.formatDate(v[i], 'UTC', 'yyyy-MM-dd') : String(v[i]); });
    r.score = Number(r.score);
    return r;
  });
}

function rewrite_(sh, header, values) {
  sh.clearContents();
  // Plain text, so Sheets never turns a class ID into a number or a date into a Date.
  sh.getRange(1, 1, values.length + 1, header.length).setNumberFormat('@')
    .setValues([header].concat(values.map(v => v.map(x => String(x)))));
}

const DIST_HEADER = ['work', 'kind', 'version', 'n', 'percentiles'];

const EQ_HEADER = ['work', 'from', 'to', 'nFrom', 'nTo', 'table'];
const BANDS_HEADER = ['school', 'work', 'version', 'n', 'top10', 'top25', 'top50'];

// Everything worked out from the rows: Distributions, Equating and Bands.
function writeSummaries_(rows) {
  rewrite_(sheet_('Distributions', DIST_HEADER), DIST_HEADER,
    buildDistributions(rows, CONFIG.minGroup).map(d => [d.work, d.kind, d.version, d.n, JSON.stringify(d.p)]));
  rewrite_(sheet_('Equating', EQ_HEADER), EQ_HEADER,
    buildEquatings(rows, CONFIG.minEquate).map(e => [e.work, e.from, e.to, e.nFrom, e.nTo, JSON.stringify(e.table)]));
  rewrite_(sheet_('Bands', BANDS_HEADER), BANDS_HEADER,
    buildBands(rows, CONFIG.minBandGroup, CONFIG.minEquate).map(b => BANDS_HEADER.map(k => b[k])));
  CacheService.getScriptCache().remove('bands');
}

// A student's page asks for its school's bands. Off with the script property BANDS_OFF = 1
// (sending scores carries on). The answer never says more than the three cut-offs.
function answerBands_(req, domain) {
  if (PropertiesService.getScriptProperties().getProperty('BANDS_OFF') === '1') return { ok: true, bands: null };
  return { ok: true, bands: bandsFor(readBands_(), domain, req.work, req.version) };
}

// The Bands tab, cached for 10 minutes (a whole class asks at the start of a lesson).
function readBands_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('bands');
  if (hit) return JSON.parse(hit);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Bands');
  const values = sh ? sh.getDataRange().getValues() : [];
  const header = values.shift() || [];
  const bands = values.filter(v => v.some(x => x !== '')).map(v => {
    const b = {};
    header.forEach((h, i) => { b[h] = String(v[i]); });
    return b;
  });
  try { cache.put('bands', JSON.stringify(bands), 600); } catch (e) { /* too big to cache: read the tab each time */ }
  return bands;
}

// Daily time trigger (README): deletes rows past the retention period.
function purgeOld() {
  const lock = LockService.getScriptLock();
  lock.waitLock(60000);
  try {
    const sh = sheet_('Rows', FIELDS);
    const today = new Date();
    const rows = readRows_(sh);
    const kept = rows.filter(r => !isExpired(r.date, today, CONFIG.retentionYears));
    if (kept.length === rows.length) return;
    rewrite_(sh, FIELDS, kept.map(r => FIELDS.map(k => r[k])));
    writeSummaries_(kept);
  } finally {
    lock.releaseLock();
  }
}

// Run once from the editor after deploying, to check the Sheet and the token check work
// (it should log "Refused: token not accepted").
function selfTest() {
  sheet_('Rows', FIELDS);
  console.log(JSON.stringify(receive_(JSON.stringify({ v: 1, idToken: 'a.b.c', snapshots: [{}] }))));
}
