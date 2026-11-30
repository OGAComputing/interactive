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
 * Safeguards (DPIA, Step 6):
 *   1. Who: every request carries a Google ID token, checked with Google. It must be made for
 *      the hub's own sign-in client, unexpired, and for a verified address at a school taking
 *      part. An ID token only proves who someone is: it can't be used to act as them.
 *   2. The school comes from that token, never from what was sent.
 *   3. Write only: the answer says only which snapshots were accepted or rejected.
 *   4. Strict checks: allowed fields only, size limits, capped snapshots and rows.
 *   5. A limit per teacher (requests an hour) and a lock so two requests can't clash.
 *   6. No teacher identity is stored or logged: the token is checked and dropped; the rate
 *      limit keys on a one-way hash of the Google account number, kept for an hour.
 *   7. Off switch: set the script property OFF to 1 (or delete the deployment).
 *
 * Sheet tabs:
 *   Rows          — one row per student per assignment, no student identity
 *   Distributions — for each work + version: n and the 101 percentile points of its scores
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

// The request body → { idToken, snapshots } or { error }.
function parseRequest(text, config) {
  if (typeof text !== 'string' || !text || text.length > config.maxBody) return { error: 'bad request size' };
  let body;
  try { body = JSON.parse(text); } catch (e) { return { error: 'not JSON' }; }
  if (!body || typeof body !== 'object' || body.v !== 1) return { error: 'not a score history request' };
  const idToken = typeof body.idToken === 'string' && body.idToken.length < 4096 &&
    /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(body.idToken) ? body.idToken : null;
  if (!idToken) return { error: 'not signed in' };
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

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, error: 'busy' };
  try {
    const sh = sheet_('Rows', FIELDS);
    const result = applySnapshots(readRows_(sh), req.snapshots, who.school, CONFIG);
    if (result.changed) {
      rewrite_(sh, FIELDS, result.rows.map(r => FIELDS.map(k => r[k])));
      writeDistributions_(buildDistributions(result.rows, CONFIG.minGroup));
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

function writeDistributions_(distributions) {
  rewrite_(sheet_('Distributions', DIST_HEADER), DIST_HEADER,
    distributions.map(d => [d.work, d.kind, d.version, d.n, JSON.stringify(d.p)]));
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
    writeDistributions_(buildDistributions(kept, CONFIG.minGroup));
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
