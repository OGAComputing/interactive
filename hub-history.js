// hub-history.js — the hub's half of the trust's anonymous score history.
//
// After the sign-in grade sync, an opted-in teacher's hub reads the scores of every hub-made
// assignment in their classes (as the grade sync does), removes every student name and ID
// here in the browser, and POSTs one snapshot per assignment to the collector: an Apps Script
// web app bound to the trust Sheet (_teacher/assessment-collector/). Each request carries the
// teacher's Google ID token, which proves who they are but can't be used to act as them; the
// collector checks it with Google. Its answer (accepted / rejected, by hash) is kept in this
// browser, so only new or changed snapshots are sent next time.
//
// It must never get in the way: it only runs when COLLECTOR_URL is set, the teacher's school
// is in SCHOOLS and they have opted in (⚙ menu), never in ?demo, in the background, and
// every error is swallowed. Students' pages never take part.
//
// Plan and DPIA: Knowledge Base/project_assessment_history_plan.md.
// The pure functions are exported for hub-history.test.js; initHistory() wires up the hub.

// The collector web app's URL (Deploy → Web app in the Sheet's script). Empty: nothing is
// sent, the opt-in switch doesn't show and no ID token is asked for.
export const COLLECTOR_URL = 'https://script.google.com/macros/s/AKfycbzmwOFzwjtszfstWXw4AxArk3-o-ndsdH7vmzH51YpoPCIhAMveKhvCuob573JmXH28/exec';

// The schools taking part, by email domain; a domain also covers the schools under it.
// Pilot (agreed verbally, Nov 2026): Outwood Grange only. When the DPIA is signed off for the
// trust, make it ['outwood.com'] (every school), here and in the collector's CONFIG.schools.
// Teachers at other schools don't see the opt-in switch and their hub sends nothing.
export const SCHOOLS = ['grange.outwood.com'];

// 'grange.outwood.com' takes part if SCHOOLS lists it or a domain above it ('outwood.com').
export const takesPart = (school, schools = SCHOOLS) =>
  !!school && schools.some(s => school === s || school.endsWith('.' + s));

// localStorage: '1' makes the hub's sign-in (index.html signInViaRedirect) also ask Google for
// an ID token. Set only while a teacher on this browser has opted in.
export const ID_TOKEN_FLAG = 'oga_hist_idtoken';

export const LOOKBACK_DAYS = 400;      // the first send covers about a school year
export const TIMEOUT_MS = 30 * 1000;   // per request to the collector
export const BATCH = 25;               // snapshots per request
// localStorage: '1' while the teacher has unticked "Show students their place in the school";
// the hub's Assign button then adds &cohort=off to the link (classroom.js cohortBands).
export const COHORT_OFF_KEY = 'oga_cohort_off';
const OPTIN_PREFIX = 'oga_hist_optin_';
const SENT_PREFIX = 'oga_hist_sent_';

// ── Pure functions ──────────────────────────────────────────────────────────────────

// An activity link → its page path ('Y9/Python/L6_Assessment/1_Python_Assessment.html'), or null.
export function pagePathFromUrl(url) {
  let path;
  try { path = decodeURIComponent(new URL(url).pathname); } catch (_) { return null; }
  const m = /(?:^|\/)(Y(?:[7-9]|1[0-3])\/.+\.html)$/.exec(path);
  return m ? m[1] : null;
}

export const yearOf = path => /^(Y(?:[7-9]|1[0-3]))\//.exec(path || '')?.[1] || null;

// '2026-11-26T09:12:00Z' → '2026-11-26'
export const dateOf = iso => /^\d{4}-\d{2}-\d{2}/.exec(String(iso || ''))?.[0] || null;

// The UK school year a date falls in: September onwards starts a new one.
export function academicYearOf(date) {
  const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7));
  const start = m >= 9 ? y : y - 1;
  return `${start}/${String((start + 1) % 100).padStart(2, '0')}`;
}

// 'teacher@grange.outwood.com' → 'grange.outwood.com'
export function schoolFromEmail(email) {
  const m = /^[^@\s]+@([a-z0-9.-]+)$/i.exec(String(email || '').trim());
  return m ? m[1].toLowerCase() : null;
}

// An ID token (a JWT) → its claims, or null. Only read here to check its expiry and nonce;
// the collector checks the signature with Google.
export function jwtClaims(token) {
  const part = String(token || '').split('.')[1];
  if (!part) return null;
  try {
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(b64 + '='.repeat((4 - b64.length % 4) % 4)));
  } catch (_) { return null; }
}

// Worth sending: unexpired for another minute, and (when this tab asked for it) the nonce matches.
export function idTokenUsable(token, nowMs, nonce) {
  const c = jwtClaims(token);
  if (!c || !(Number(c.exp) * 1000 > nowMs + 60000)) return false;
  return !nonce || c.nonce === nonce;
}

const readScore = p => {
  const n = Number(p?.ogaScore);
  return p?.ogaScore != null && p.ogaScore !== '' && Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : null;
};

// Evidence files for one assignment → one { score, version } per submission (its best score).
// The submission ID is only used to merge a student's files, then dropped.
export function bestScores(files) {
  const bySub = new Map();
  for (const f of files) {
    const p = f.appProperties || {};
    const score = readScore(p);
    if (score === null || !p.ogaSub) continue;
    const prev = bySub.get(p.ogaSub);
    if (!prev || score > prev.score) bySub.set(p.ogaSub, { score, version: /^\d{1,3}$/.test(p.ogaLver || '') ? p.ogaLver : '' });
  }
  return [...bySub.values()];
}

// Pages only saved their score on the evidence file (ogaScore) from 23 Oct 2026; before that the
// grade went to Classroom through the old grade proxy. For assignments posted before this date,
// a submission with no score on a file takes its Classroom grade instead (assigned, else draft),
// as a % of the assignment's points. A grade changed by hand in Classroom counts as it stands.
export const SCORES_ON_FILES_FROM = '2026-10-24';

// Submissions ({ id, assignedGrade, draftGrade, assignmentSubmission }) + the evidence files
// already found + the assignment's maxPoints → stand-in files for the submissions that have a
// Classroom grade but no score on a file: { id: attached file, appProperties: { ogaSub,
// ogaScore, ogaFrom: 'classroom' } }. No version: the Versions tab gives it.
export function classroomScores(submissions, files, maxPoints) {
  const max = Number(maxPoints);
  if (!(max > 0)) return [];
  const scored = new Set((files || []).map(f => f.appProperties || {})
    .filter(p => p.ogaSub && readScore(p) !== null).map(p => String(p.ogaSub)));
  const out = [];
  for (const s of submissions || []) {
    const grade = s?.assignedGrade ?? s?.draftGrade;
    const n = Number(grade);
    if (grade == null || grade === '' || !Number.isFinite(n) || !s.id || scored.has(String(s.id))) continue;
    out.push({
      id: (s.assignmentSubmission?.attachments || []).map(a => a.driveFile?.id).find(Boolean) || '',
      appProperties: { ogaSub: String(s.id), ogaScore: String(Math.round(Math.min(100, Math.max(0, n / max * 100)))), ogaFrom: 'classroom' },
    });
  }
  return out;
}

const submissionsUrl = (courseId, workId, extra = '') =>
  `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${workId}/studentSubmissions?fields=studentSubmissions(id,assignedGrade,draftGrade${extra}),nextPageToken`;

// Fisher–Yates, so the order says nothing about the class list's.
export function shuffle(items, random = Math.random) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// The same snapshot in any order → the same hash, so an accepted one isn't resent.
export function snapshotHash(base, scores) {
  const text = JSON.stringify([base, scores.map(s => JSON.stringify(s)).sort()]);
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = (h * 33 + text.charCodeAt(i)) >>> 0;
  return h.toString(36) + '.' + scores.length;
}

// One assignment → { workId, hash, base, scores } or null when there's nothing to send.
// base holds what the whole class shares; scores is [[score, version], …], shuffled.
export function buildSnapshot({ school, course, work, path, kind, files, random }) {
  const date = dateOf(work.creationTime);
  const year = yearOf(path);
  const scores = shuffle(bestScores(files), random).map(s => [Math.round(s.score), s.version]);
  if (!date || !year || !scores.length) return null;
  const base = {
    school,
    courseId: String(course.id),
    courseName: String(course.name || '').slice(0, 100),
    // Not the class's section: teachers put their own names there (staff data, DPIA R6).
    year,
    academicYear: academicYearOf(date),
    work: path,
    kind: kind === 'assessment' ? 'assessment' : 'classwork',
    workId: String(work.id),
    date,
  };
  return { workId: base.workId, hash: snapshotHash(base, scores), base, scores };
}

// Snapshots the collector hasn't accepted (or rejected) in their current form.
export function unacknowledged(snapshots, answers) {
  const acked = answers?.acked || {}, rejected = answers?.rejected || {};
  return snapshots.filter(s => acked[s.workId] !== s.hash && rejected[s.workId]?.hash !== s.hash);
}

// The collector's answer added to what it answered before.
export function mergeAnswers(prev, res) {
  const acked = { ...prev?.acked }, rejected = { ...prev?.rejected };
  for (const [id, hash] of Object.entries(res?.acked || {})) { acked[id] = hash; delete rejected[id]; }
  for (const [id, r] of Object.entries(res?.rejected || {})) { rejected[id] = r; delete acked[id]; }
  return { acked, rejected };
}

// activities.json → Map(path → 'assessment' | 'classwork')
export function kindsByPath(activities) {
  return new Map((activities || []).map(a => [a.path, /^assessment$/i.test(a.type || '') ? 'assessment' : 'classwork']));
}

// ── Suggested grades (pure) ─────────────────────────────────────────────────────────
// The collector sends, for each version of a test, the score needed for each grade 9..1 (all
// versions placed on one scale for the year group, cut at the national GCSE maths %s). Names
// are put to grades here, in the teacher's browser; nothing about students is sent.

export const GRADES = ['9', '8', '7', '6', '5', '4', '3', '2', '1'];
// Under this many sittings the hub says to treat the grades as a rough guide (plan, Phase 4).
export const GRADES_FIRM_N = 150;

// A score and a version's cut-offs ([grade 9, 8, … 1], null = can't be reached) → '9'…'1' or 'U'.
export function gradeFor(score, cuts) {
  if (score == null || !Number.isFinite(Number(score)) || !Array.isArray(cuts)) return null;
  for (let i = 0; i < GRADES.length; i++) if (cuts[i] != null && Number(score) >= cuts[i]) return GRADES[i];
  return 'U';
}

// Evidence files for one assignment (with owners' names) + the collector's answer → one row
// per student, A–Z: { name, score, version, grade }. A sitting with no version on its file takes
// the version the collector's Versions tab gives the assignment, or the only version there is.
// grade is null when the version isn't known or has no cut-offs.
export function gradeRows(files, answer) {
  const versions = Object.keys(answer?.versions || {});
  const fallback = answer?.tagged || (versions.length === 1 ? versions[0] : '');
  const bySub = new Map();
  for (const f of files || []) {
    const p = f.appProperties || {};
    const score = readScore(p);
    if (score === null) continue;
    const key = p.ogaSub || f.id;
    const prev = bySub.get(key);
    if (prev && prev.score >= score) continue;
    bySub.set(key, {
      name: f.owners?.[0]?.displayName || f.lastModifyingUser?.displayName || 'Student',
      score: Math.round(score),
      version: /^\d{1,3}$/.test(p.ogaLver || '') ? p.ogaLver : fallback,
      ...(p.ogaFrom === 'classroom' ? { fromClassroom: true } : {}),
    });
  }
  return [...bySub.values()]
    .map(r => ({ ...r, grade: gradeFor(r.score, answer?.versions?.[r.version]?.cuts) }))
    .sort(bySurname);
}

// 'Zara Ali' → 'ali zara': surname first, for sorting a class list.
export function surnameKey(name) {
  const parts = String(name || '').trim().split(/\s+/);
  return (parts.length > 1 ? [parts.at(-1), ...parts.slice(0, -1)] : parts).join(' ').toLowerCase();
}
const bySurname = (a, b) => surnameKey(a.name).localeCompare(surnameKey(b.name), 'en', { sensitivity: 'base' });

// ── How far to trust a suggested grade ──
// Each thing that weakens a grade caps it at Low (0) or Medium (1); otherwise it's High (2).
// The class gets the rating most of its grades have; a student whose rating differs is marked *.
export const CONFIDENCE = ['Low', 'Medium', 'High'];
export const GRADES_HIGH_N = 300;   // sittings of the test (all versions) for high confidence
export const VERSION_FEW = 20;      // fewer sittings of a student's version than this: low

function limitsOf(answer, row) {
  const v = answer.versions[row.version];
  const out = [];
  if (answer.n < GRADES_FIRM_N) {
    out.push({ key: 'n', cap: 0, text: `Only ${answer.n} students across the trust have sat this test so far (${GRADES_FIRM_N}+ for medium confidence, ${GRADES_HIGH_N}+ for high).` });
  } else if (answer.n < GRADES_HIGH_N) {
    out.push({ key: 'n', cap: 1, text: `${answer.n} students across the trust have sat this test so far (${GRADES_HIGH_N}+ for high confidence).` });
  }
  if (!v.anchored) {
    out.push({ key: 'unanchored', cap: 0, text: 'The class that sat their version of the test has no classwork from this unit to compare with other classes, so it is taken to be average.' });
  } else if (Number(v.classes) <= 1) {
    out.push({ key: 'oneClass', cap: 1, text: 'Their version of the test was sat by one class only, so whether it was harder or easier is judged from the classes\' classwork.' });
  }
  if (Number(v.nVersion) < VERSION_FEW) {
    out.push({ key: 'fewVersion', cap: 0, text: `Only ${v.nVersion} students have sat their version of the test.` });
  }
  if (row.fromClassroom) {
    out.push({ key: 'classroom', cap: 1, text: 'Their score is the Classroom grade: the page didn\'t save its own mark before 23 Oct 2026, so a mark changed by hand counts.' });
  }
  return out;
}

// gradeRows' rows + the collector's answer → { level: 'Low'|'Medium'|'High'|null, why: [sentences],
// rows: each row + confidence ('Low'…, null with no grade) + flag (why it differs from level, or null) }.
export function gradeConfidence(answer, rows) {
  if (!answer) return { level: null, why: [], rows: rows || [] };
  const rated = (rows || []).map(r => {
    if (r.grade == null || !answer.versions?.[r.version]) return { row: r, level: null, limits: [] };
    const limits = limitsOf(answer, r);
    return { row: r, level: Math.min(2, ...limits.map(l => l.cap)), limits };
  });
  // The most common rating; a tie goes to the lower one.
  const counts = [0, 0, 0];
  rated.forEach(r => { if (r.level != null) counts[r.level]++; });
  let level = null;
  for (let l = 0; l < 3; l++) if (counts[l] && (level == null || counts[l] > counts[level])) level = l;

  const typical = rated.filter(r => r.level === level);
  const shared = typical.length ? typical[0].limits.filter(l => typical.every(r => r.limits.some(m => m.key === l.key))) : [];
  const sharedKeys = new Set(shared.map(l => l.key));
  const why = shared.map(l => l.text);
  if (level === 2 && !why.length) why.push(`${answer.n} students across the trust have sat this test, and every version is compared through the unit's classwork.`);

  const flagOf = r => {
    if (r.level === level) return null;
    if (r.level == null) {
      return r.row.version ? 'No grade: too few students have sat the version of the test they sat to grade it yet.'
        : 'No grade: the version of the test they sat isn\'t known.';
    }
    const own = r.limits.filter(l => !sharedKeys.has(l.key)).map(l => l.text);
    if (r.level < level) return `${CONFIDENCE[r.level]} confidence: ${own.join(' ')}`;
    return `${CONFIDENCE[r.level]} confidence: what lowers the rest of the class doesn't apply to the version they sat.${own.length ? ' ' + own.join(' ') : ''}`;
  };
  return {
    level: level == null ? null : CONFIDENCE[level],
    why,
    rows: rated.map(r => ({ ...r.row, confidence: r.level == null ? null : CONFIDENCE[r.level], flag: flagOf(r) })),
  };
}

// How the grades were worked out, for the panel's last section. titleOf(path) → the page's title.
// → { steps: [sentences], classwork: [{ title, n, share (whole %) }] | null (not told which) }
export function gradeMethod(answer, testTitle, titleOf = p => p) {
  if (!answer) return { steps: [], classwork: null };
  const weight = Number.isFinite(Number(answer.anchorWeight)) && answer.anchorWeight != null ? Number(answer.anchorWeight) : 0.6;
  const anchors = Array.isArray(answer.anchors) ? answer.anchors.filter(a => Number(a.n) > 0) : null;
  const total = anchors ? anchors.reduce((s, a) => s + Number(a.n), 0) : 0;
  const classwork = anchors && anchors.length
    ? anchors.map(a => ({ title: titleOf(a.work), n: Number(a.n), share: Math.round(Number(a.n) / total * 100) }))
    : anchors ? [] : null;
  const steps = [
    `Each student's own score on ${testTitle || 'this assessment'} is the only score of theirs used. It decides where they rank among the ${answer.n} students across the trust who have sat the test, compared only with others who sat the same version.`,
    'Versions can be harder or easier, so raw scores aren\'t compared across versions. Each version\'s group is placed against the others by how their classes did in the unit\'s classwork, which every class did on the same pages. ' +
      `Classwork counts at ${Math.round(weight * 100)}% strength, because classwork only partly predicts a test result; the rest of any gap between versions is put down to the test.`,
    classwork && classwork.length
      ? 'Classwork used (pages done by two or more classes). Each student\'s score on each page counts once, so a page more students did carries more weight:'
      : classwork ? 'No classwork from this unit was done by two or more classes yet, so every class is taken to be average.'
        : 'Classwork used: the unit\'s pages done by two or more classes, each student\'s score on each page counting once.',
    `The whole year group is then cut into grades 9 to 1 at the same shares as ${answer.source}.`,
  ];
  return { steps, classwork };
}

// The panel's rows → a CSV file's text (with a BOM so Excel reads it as UTF-8).
export function gradesCsv(rows) {
  const cell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // a spreadsheet must never run a name as a formula
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [['Student', 'Score (%)', 'Suggested grade', 'Confidence', 'Note']]
    .concat((rows || []).map(r => [r.name, r.score, r.grade ?? '', r.confidence ?? '', r.flag ?? '']));
  return '﻿' + lines.map(l => l.map(cell).join(',')).join('\r\n') + '\r\n';
}

// ── Storage (every read and write may throw in a locked-down browser) ───────────────

const get = (storage, key) => { try { return storage?.getItem(key) ?? null; } catch (_) { return null; } };
const set = (storage, key, value) => { try { storage?.setItem(key, value); } catch (_) {} };
const remove = (storage, key) => { try { storage?.removeItem(key); } catch (_) {} };

export const isOptedIn = (storage, sub) => !!sub && get(storage, OPTIN_PREFIX + sub) === '1';
export function setOptIn(storage, sub, on) {
  if (!sub) return;
  if (on) set(storage, OPTIN_PREFIX + sub, '1'); else remove(storage, OPTIN_PREFIX + sub);
}

// What the collector has answered for this teacher: { acked: {workId: hash}, rejected: {…} }.
export function readAnswers(storage, sub) {
  try {
    const a = JSON.parse(get(storage, SENT_PREFIX + sub) || 'null');
    return { acked: a?.acked || {}, rejected: a?.rejected || {} };
  } catch (_) { return { acked: {}, rejected: {} }; }
}
const saveAnswers = (storage, sub, a) => set(storage, SENT_PREFIX + sub, JSON.stringify(a));

// ── Contributing ────────────────────────────────────────────────────────────────────

// Never throws and never shows anything: returns what happened, for the console and tests.
export async function contribute(deps) {
  try {
    return await run(deps);
  } catch (e) {
    deps?.log?.('Score history: not sent this time', e);
    return { sent: 0, skipped: 'error' };
  }
}

async function run(d) {
  if (!d.collectorUrl) return { sent: 0, skipped: 'no collector' };
  if (d.demo) return { sent: 0, skipped: 'demo' };
  if (!d.getToken()) return { sent: 0, skipped: 'signed out' };
  const me = await d.getMe();
  const school = schoolFromEmail(me?.email);
  if (!takesPart(school, d.schools || SCHOOLS)) return { sent: 0, skipped: 'school not taking part' };
  if (!isOptedIn(d.storage, me?.sub)) return { sent: 0, skipped: 'not opted in' };
  const idToken = d.getIdToken();
  if (!idTokenUsable(idToken, d.now(), d.getNonce?.())) return { sent: 0, skipped: 'needs ID token' };

  const kinds = kindsByPath(await d.getActivities());
  const since = new Date(d.now() - LOOKBACK_DAYS * 86400000).toISOString();
  // Only classes this teacher owns: a co-taught class is its owner's to share, if they opt in.
  const courses = (await d.listAll('https://classroom.googleapis.com/v1/courses?teacherId=me&courseStates=ACTIVE&fields=courses(id,name,ownerId),nextPageToken', 'courses'))
    .filter(c => String(c.ownerId || '') === String(me.sub));

  const snapshots = [];
  for (const course of courses) {
    if (!/^\d+$/.test(String(course.id))) continue;
    const works = (await d.listAll(`https://classroom.googleapis.com/v1/courses/${course.id}/courseWork?courseWorkStates=PUBLISHED&fields=courseWork(id,creationTime,maxPoints,associatedWithDeveloper,materials(link(url))),nextPageToken`, 'courseWork'))
      .filter(w => w.associatedWithDeveloper && String(w.creationTime || '') >= since)
      .map(w => ({ work: w, path: (w.materials || []).map(m => pagePathFromUrl(m.link?.url || '')).find(p => p && kinds.has(p)) }))
      .filter(w => w.path);
    if (!works.length) continue;

    const q = `appProperties has { key='ogaCourse' and value='${course.id}' } and trashed = false`;
    const files = await d.listAll('https://www.googleapis.com/drive/v3/files?corpora=user&fields=files(appProperties),nextPageToken&q=' + encodeURIComponent(q), 'files');
    const byWork = new Map();
    for (const f of files) {
      const w = f.appProperties?.ogaWork;
      if (w) (byWork.get(w) || byWork.set(w, []).get(w)).push(f);
    }
    for (const { work, path } of works) {
      let workFiles = byWork.get(work.id) || [];
      if ((dateOf(work.creationTime) || '') < SCORES_ON_FILES_FROM) {
        const subs = await d.listAll(submissionsUrl(course.id, work.id), 'studentSubmissions');
        workFiles = workFiles.concat(classroomScores(subs, workFiles, work.maxPoints));
      }
      const s = buildSnapshot({ school, course, work, path, kind: kinds.get(path), files: workFiles, random: d.random });
      if (s) snapshots.push(s);
    }
  }

  // Only what the collector hasn't answered for, a batch at a time. Stop at the first refusal
  // (switched off, over the hourly limit, …) and try again at the next sign-in.
  let answers = readAnswers(d.storage, me.sub);
  const pending = unacknowledged(snapshots, answers);
  let sent = 0;
  for (let i = 0; i < pending.length; i += BATCH) {
    const batch = pending.slice(i, i + BATCH);
    const res = await d.post(d.collectorUrl, JSON.stringify({ v: 1, idToken, snapshots: batch }));
    if (!res?.ok) return { sent, skipped: String(res?.error || 'refused') };
    answers = mergeAnswers(answers, res);
    saveAnswers(d.storage, me.sub, answers);
    sent += batch.length;
  }
  return { sent };
}

// POSTs to the collector as text/plain: a "simple" request the browser sends without a
// preflight, with no cookies. Apps Script answers through a redirect any page may read.
export function makePost(fetchFn = (...a) => fetch(...a)) {
  return async (url, body) => {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT_MS) : 0;
    try {
      const res = await fetchFn(url, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body,
        redirect: 'follow', credentials: 'omit', signal: ctrl?.signal,
      });
      if (!res.ok) throw new Error(`Collector ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  };
}

// ── Hub wiring ──────────────────────────────────────────────────────────────────────

// deps from index.html: { getToken, getIdToken, getNonce, googleGet, listAll, requestIdToken }.
// Returns { afterSync } for the sign-in grade sync to call when it finishes.
export function initHistory(deps) {
  const row = document.getElementById('share-history-row');
  const demo = new URLSearchParams(location.search).has('demo');
  const storage = (() => { try { return window.localStorage; } catch (_) { return null; } })();
  const cohortRow = document.getElementById('cohort-row');
  const cohortBox = document.getElementById('cohort-show');
  const cohortOff = () => { try { return storage?.getItem(COHORT_OFF_KEY) === '1'; } catch (_) { return false; } };
  const gradesBtn = document.getElementById('btn-grades');
  if (!COLLECTOR_URL || demo) {
    row?.remove();
    cohortRow?.remove();
    gradesBtn?.remove();
    if (!demo) remove(storage, ID_TOKEN_FLAG);   // switched off: sign-in goes back to normal
    return { afterSync() {}, cohortOff: () => false };
  }
  // Shown only once we know the teacher's school takes part (not with the other teacher tools).
  row?.classList.remove('teacher-only');
  cohortRow?.classList.remove('teacher-only');
  gradesBtn?.classList.remove('teacher-only');
  if (cohortBox) {
    cohortBox.checked = !cohortOff();
    cohortBox.addEventListener('change', () => {
      if (cohortBox.checked) remove(storage, COHORT_OFF_KEY); else set(storage, COHORT_OFF_KEY, '1');
    });
  }

  let mePromise = null;
  const getMe = () => (mePromise ||= deps.googleGet('https://www.googleapis.com/oauth2/v3/userinfo').catch(e => { mePromise = null; throw e; }));

  const box = document.getElementById('share-history');
  box?.addEventListener('change', async () => {
    try {
      setOptIn(storage, (await getMe()).sub, box.checked);
    } catch (_) {
      box.checked = false;
      return;
    }
    if (!box.checked) { remove(storage, ID_TOKEN_FLAG); return; }
    set(storage, ID_TOKEN_FLAG, '1');
    // First time: sign in again so Google adds an ID token (no new permission is asked for).
    if (!idTokenUsable(deps.getIdToken(), Date.now(), deps.getNonce?.())) deps.requestIdToken();
    else afterSync();
  });

  // ── Suggested grades: ⚙ menu → a panel for the class chosen in the class box ──
  const dlg = document.getElementById('grades-dialog');
  const gBody = document.getElementById('grades-body');
  const gPick = document.getElementById('grades-work');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (html) => { if (gBody) gBody.innerHTML = `<p class="grades-msg">${html}</p>`; };
  let gWorks = [];
  let gTitles = new Map();
  const pageTitle = p => gTitles.get(p) || String(p).split('/').pop().replace(/\.html$/i, '').replace(/^\d+_/, '').replace(/_/g, ' ');

  async function openGrades() {
    if (!dlg) return;
    gPick.hidden = true;
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    try {
      const courseId = deps.getCourseId?.();
      const course = (deps.getCourses?.() || []).find(c => String(c.id) === String(courseId));
      document.getElementById('grades-class').textContent = course ? course.name : '';
      if (!courseId) return say('Choose a class in the class box first.');
      const me = await getMe();
      if (!isOptedIn(storage, me?.sub)) return say('Suggested grades come from the scores the schools share. Tick <strong>Share anonymous scores with the trust</strong> in the ⚙ menu first.');
      if (!idTokenUsable(deps.getIdToken(), Date.now(), deps.getNonce?.())) {
        gBody.innerHTML = '<p class="grades-msg">Your Google sign-in needs refreshing to read the trust\'s grades.</p><button type="button" class="btn-inline-ghost" id="grades-signin">Sign in again</button>';
        document.getElementById('grades-signin').onclick = () => deps.requestIdToken();
        return;
      }
      say('Loading…');
      const activities = await fetch('activities.json?v=' + Date.now()).then(r => r.json());
      const kinds = kindsByPath(activities);
      gTitles = new Map((activities || []).map(a => [a.path, a.lesson ? `${a.title} (${a.lesson})` : a.title]));
      gWorks = (await deps.listAll(`https://classroom.googleapis.com/v1/courses/${courseId}/courseWork?courseWorkStates=PUBLISHED&fields=courseWork(id,title,creationTime,maxPoints,associatedWithDeveloper,materials(link(url))),nextPageToken`, 'courseWork'))
        .filter(w => w.associatedWithDeveloper)
        .map(w => ({ id: String(w.id), courseId: String(courseId), title: w.title, created: w.creationTime || '', maxPoints: w.maxPoints, path: (w.materials || []).map(m => pagePathFromUrl(m.link?.url || '')).find(p => p && kinds.get(p) === 'assessment') }))
        .filter(w => w.path)
        .sort((a, b) => b.created.localeCompare(a.created));
      if (!gWorks.length) return say('This class has no assessments set from the hub yet.');
      gPick.innerHTML = gWorks.map(w => `<option value="${esc(w.id)}">${esc(w.title)}</option>`).join('');
      gPick.hidden = gWorks.length < 2;
      await showGrades(gWorks[0]);
    } catch (e) {
      console.info('Suggested grades unavailable', e);
      say('Couldn\'t load suggested grades just now. Try again in a minute.');
    }
  }

  async function showGrades(work) {
    say('Loading…');
    try {
      const fields = 'files(id,appProperties,lastModifyingUser(displayName),owners(displayName)),nextPageToken';
      const q = `appProperties has { key='ogaWork' and value='${work.id.replace(/['\\]/g, '')}' } and trashed = false`;
      const [files, res] = await Promise.all([
        deps.listAll('https://www.googleapis.com/drive/v3/files?corpora=user&fields=' + encodeURIComponent(fields) + '&q=' + encodeURIComponent(q), 'files'),
        makePost()(COLLECTOR_URL, JSON.stringify({ v: 1, idToken: deps.getIdToken(), ask: 'grades', work: work.path, workId: work.id })),
      ]);
      if (!res?.ok) return say('The trust\'s score history didn\'t answer. Try again in a minute.');
      if (!res.grades) return say(res.off ? 'Suggested grades are switched off for now.' : 'Not enough sittings of this test yet to suggest grades.');
      // Sat before pages saved their mark on the file: the Classroom grade, named from the
      // student's own evidence file (the hub can't read the class list's names).
      let extra = [];
      if ((dateOf(work.created) || '') < SCORES_ON_FILES_FROM) {
        const subs = await deps.listAll(submissionsUrl(work.courseId, work.id, ',assignmentSubmission(attachments(driveFile(id)))'), 'studentSubmissions');
        extra = classroomScores(subs, files, work.maxPoints);
        await Promise.all(extra.map(async f => {
          if (!f.id) return;
          try { f.owners = (await deps.googleGet(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(f.id)}?fields=owners(displayName)`))?.owners; } catch (_) {}
        }));
      }
      const plain = gradeRows(files.concat(extra), res.grades);
      if (!plain.length) return say('No scores saved for this assessment yet.');
      const conf = gradeConfidence(res.grades, plain);
      const method = gradeMethod(res.grades, work.title, pageTitle);
      const flag = r => r.flag ? `<span class="grades-flag" tabindex="0" role="img" title="${esc(r.flag)}" aria-label="${esc(r.flag)}">*</span>` : '';
      const level = conf.level ? conf.level.toLowerCase() : 'none';
      gBody.innerHTML = `
        <div class="grades-bar">
          <p class="grades-conf grades-conf-${level}">${conf.level ? `<strong>${conf.level} confidence.</strong> ${esc(conf.why.join(' '))}` : '<strong>No grades yet.</strong>'}
            ${conf.rows.some(r => r.flag) ? '<br><span class="grades-hint">* This student\'s grade is rated differently: hover over the * to see why.</span>' : ''}</p>
          <button type="button" class="btn-inline-ghost" id="grades-csv">⬇ Download CSV</button>
        </div>
        <table class="grades-table"><thead><tr><th scope="col">Student</th><th scope="col">Score</th><th scope="col">Suggested grade</th></tr></thead><tbody>${
          conf.rows.map(r => `<tr><td>${esc(r.name)}</td><td>${r.score}%${flag(r)}</td><td class="grades-grade">${r.grade ?? '–'}</td></tr>`).join('')
        }</tbody></table>
        <details class="grades-method"><summary>How have these grades been calculated?</summary>
          <ol>${method.steps.map((s, i) => `<li>${esc(s)}${i === 2 && method.classwork?.length
            ? `<table class="grades-table grades-cw"><thead><tr><th scope="col">Classwork page</th><th scope="col">Scores</th><th scope="col">Weight</th></tr></thead><tbody>${
                method.classwork.map(c => `<tr><td>${esc(c.title)}</td><td>${c.n}</td><td>${c.share}%</td></tr>`).join('')}</tbody></table>` : ''}</li>`).join('')}</ol>
          <p>${plain.some(r => r.fromClassroom) ? 'Some scores are the Classroom grade, because the page didn\'t save its own mark before 23 Oct 2026; the rest are each page\'s own mark. ' : 'Scores are each page\'s own mark, not marks changed by hand in Classroom. '}A suggestion only: the report grade is your judgement.</p>
        </details>`;
      document.getElementById('grades-csv').onclick = () => {
        const course = (deps.getCourses?.() || []).find(c => String(c.id) === String(work.courseId));
        const blob = new Blob([gradesCsv(conf.rows)], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `Suggested grades - ${[course?.name, work.title].filter(Boolean).join(' - ')}.csv`.replace(/[\\/:*?"<>|]+/g, ' ');
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
    } catch (e) {
      console.info('Suggested grades unavailable', e);
      say('Couldn\'t load suggested grades just now. Try again in a minute.');
    }
  }

  document.getElementById('btn-grades')?.addEventListener('click', () => {
    document.getElementById('settings-menu')?.setAttribute('hidden', '');
    document.getElementById('btn-settings')?.setAttribute('aria-expanded', 'false');
    openGrades();
  });
  gPick?.addEventListener('change', () => { const w = gWorks.find(x => x.id === gPick.value); if (w) showGrades(w); });
  document.getElementById('grades-close')?.addEventListener('click', () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); });

  let running = false;
  async function afterSync() {
    if (running) return;
    running = true;
    try {
      const me = await getMe().catch(() => null);
      if (row) row.hidden = !takesPart(schoolFromEmail(me?.email));
      if (cohortRow) cohortRow.hidden = !takesPart(schoolFromEmail(me?.email));
      if (gradesBtn) gradesBtn.hidden = !takesPart(schoolFromEmail(me?.email));
      if (box) box.checked = isOptedIn(storage, me?.sub);
      const result = await contribute({
        collectorUrl: COLLECTOR_URL, demo, storage, post: makePost(),
        getToken: deps.getToken, getIdToken: deps.getIdToken, getNonce: deps.getNonce, getMe, listAll: deps.listAll,
        getActivities: () => fetch('activities.json?v=' + Date.now()).then(r => r.json()),
        now: Date.now, random: Math.random,
        log: (...a) => console.info(...a),
      });
      if (result.sent) console.info(`Score history: ${result.sent} assignment${result.sent === 1 ? '' : 's'} sent`);
      else if (result.skipped) console.info('Score history: ' + result.skipped);
    } catch (_) {
      // contribute() already swallows its own errors; this only guards the wiring.
    } finally {
      running = false;
    }
  }
  return { afterSync, cohortOff };
}
