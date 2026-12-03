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
  return summarise(rated,
    row => row.version ? 'No grade: too few students have sat the version of the test they sat to grade it yet.'
      : 'No grade: the version of the test they sat isn\'t known.',
    `${answer.n} students across the trust have sat this test, and every version is compared through the unit's classwork.`);
}

// Rated rows ({ row, level 0–2 or null, limits }) → the class's rating, why, and a flag on each
// row rated differently. noGrade(row): why a row has no grade. allGood: why, when nothing lowers it.
function summarise(rated, noGrade, allGood) {
  // The most common rating; a tie goes to the lower one.
  const counts = [0, 0, 0];
  rated.forEach(r => { if (r.level != null) counts[r.level]++; });
  let level = null;
  for (let l = 0; l < 3; l++) if (counts[l] && (level == null || counts[l] > counts[level])) level = l;

  const typical = rated.filter(r => r.level === level);
  // Why: the reasons most of the students with that rating share (a personal one never counts).
  const seen = new Map();
  typical.forEach(r => r.limits.forEach(l => { if (!l.personal && !seen.has(l.key)) seen.set(l.key, l); }));
  const shared = [...seen.values()].filter(l => typical.filter(r => r.limits.some(m => m.key === l.key)).length * 2 > typical.length);
  const sharedKeys = new Set(shared.map(l => l.key));
  const why = shared.map(l => l.text);
  if (level === 2 && !why.length && allGood) why.push(allGood);

  const flagOf = r => {
    // A personal reason (work they missed) is always shown on the student's own row.
    const personal = r.limits.filter(l => l.personal).map(l => l.text);
    if (r.level == null) return noGrade(r.row);
    if (r.level === level) return personal.length ? personal.join(' ') : null;
    const own = r.limits.filter(l => !sharedKeys.has(l.key)).map(l => l.text);
    if (r.level < level) return `${CONFIDENCE[r.level]} confidence: ${own.join(' ')}`;
    return `${CONFIDENCE[r.level]} confidence: what lowers the rest of the class doesn't apply to ${r.row.version !== undefined ? 'the version they sat' : 'them'}.${own.length ? ' ' + own.join(' ') : ''}`;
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
  return csv([['Student', 'Score (%)', 'Suggested grade', 'Confidence', 'Note']]
    .concat((rows || []).map(r => [r.name, r.score, r.grade ?? '', r.confidence ?? '', r.flag ?? ''])));
}

function csv(lines) {
  const cell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // a spreadsheet must never run a name as a formula
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + lines.map(l => l.map(cell).join(',')).join('\r\n') + '\r\n';
}

// ── Overall grades (pure) ───────────────────────────────────────────────────────────
// A student's tests across the year, combined by curriculum strand. Each strand's weight is set
// in grade-weights.json (one list per year group). A hub assessment is placed in the trust's
// year group (the collector's `places`: a normal score for each mark 0–100, every version on one
// scale); work marked by hand in Classroom can't be compared with other schools, so it is ranked
// within the class, and the class is placed by how it did on the trust-compared tests.
// Names only ever meet grades here, in the teacher's browser.

// localStorage: { courseWorkId: strand name, or '-' for "don't count" }, the teacher's choices.
export const STRAND_KEY = 'oga_grade_strands';
// Used when grade-weights.json doesn't say: how closely two tests' places agree (a correlation).
export const TEST_CORRELATION = 0.5;
// No overall grade when less than this % of the weighting of the work set has a mark.
export const MIN_COVERAGE = 50;

const normName = s => String(s || '').toLowerCase().replace(/[_\s]+/g, ' ').trim();

// grade-weights.json + a year group ('Y8') → [{ name, weight, topics }], or null.
export function strandsFor(weights, year) {
  const list = weights?.years?.[year]?.strands;
  if (!Array.isArray(list)) return null;
  const out = list.filter(s => s && typeof s.name === 'string' && s.name.trim() && Number(s.weight) > 0)
    .map(s => ({ name: s.name.trim(), weight: Number(s.weight), topics: (Array.isArray(s.topics) ? s.topics : []).map(String) }));
  return out.length ? out : null;
}

// A hub page's topic folder: 'Y8/Python Unit 1/L6_Assessment/x.html' → 'Python Unit 1'.
export const topicOfPath = path => String(path || '').split('/')[1] || '';

// A piece of work's topic (hub topic folder, or the Classroom topic it was posted under) → the
// name of the strand it counts in, or null. The teacher's choice wins; '-' = don't count it.
// Topics match the strand's name or one of its topics, ignoring case, spaces and underscores.
export function strandOf(strands, topic, choice) {
  if (choice === '-') return null;
  if (choice && strands.some(s => s.name === choice)) return choice;
  const t = normName(topic);
  if (!t) return null;
  return strands.find(s => normName(s.name) === t || s.topics.some(x => normName(x) === t))?.name || null;
}

// The standard normal distribution (as the collector's) and the place → normal score it uses.
export function normCdf(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const p = 0.3989422804014327 * Math.exp(-z * z / 2) *
    t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}
export function normInv(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const tail = q => (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  if (p < 0.02425) return tail(Math.sqrt(-2 * Math.log(p)));
  if (p > 1 - 0.02425) return -tail(Math.sqrt(-2 * Math.log(1 - p)));
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
    (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
const zOfPlace = p => normInv(Math.min(0.999, Math.max(0.001, p)));
// The share of scores below x, counting scores equal to x as half.
function rankIn(sorted, x) {
  let below = 0, equal = 0;
  for (const s of sorted) { if (s < x) below++; else if (s === x) equal++; }
  return sorted.length ? (below + equal / 2) / sorted.length : 0.5;
}

// A place in the year group (normal score) → '9'…'1' or 'U', cut at the cumulative grade %s
// ([9, 8+, … 1+], the collector's gradeCumulative), as the collector cuts a single test.
export function gradeOfPlace(z, cumulative) {
  if (!Number.isFinite(z) || !Array.isArray(cumulative)) return null;
  const above = (1 - normCdf(z)) * 100;
  for (let i = 0; i < GRADES.length; i++) if (above <= Number(cumulative[i]) + 1e-9) return GRADES[i];
  return 'U';
}

// Several places, each with a weight → one place on the same scale. A weighted average of places
// is bunched towards the middle (fewer 9s and 1s than the year group has), so it is stretched
// back by its spread, which depends on how closely the tests agree (rho).
export function combinePlaces(parts, rho) {
  const total = parts.reduce((s, p) => s + p.weight, 0);
  if (!(total > 0)) return null;
  const w = parts.map(p => p.weight / total);
  const mean = parts.reduce((s, p, i) => s + w[i] * p.z, 0);
  const sq = w.reduce((s, x) => s + x * x, 0);
  return mean / Math.sqrt(sq + rho * (1 - sq));
}

// The class's work, each with its strand and students' marks → an overall grade per student.
//   tests: [{ id, title, strand, scores: { userId: { score, version?, fromClassroom? } },
//             answer: the collector's answer for a hub test (with places), or null }]
//   names: { userId: name }
// → { level, why, rows: [{ userId, name, strands: { name: grade }, grade, coverage, missed,
//      confidence, flag }], unmarked: students with no mark in any of it }
export function overallGrades({ strands, tests, names = {}, cumulative, correlation = TEST_CORRELATION, minCoverage = MIN_COVERAGE }) {
  const rho = Math.min(0.95, Math.max(0, Number(correlation) || 0));
  const used = (tests || []).filter(t => t.strand && strands.some(s => s.name === t.strand));
  const set = strands.filter(s => used.some(t => t.strand === s.name));
  const totalWeight = set.reduce((sum, s) => sum + s.weight, 0);

  // Each mark's place. Trust-placed tests first: they say where this class sits in the year group.
  const place = new Map();   // test id → Map(userId → z)
  const byTrust = new Map(); // test id → true when placed across the trust
  const trustZ = [];
  for (const t of used) {
    const vs = t.answer?.versions || {};
    const keys = Object.keys(vs);
    const fallback = t.answer?.tagged || (keys.length === 1 ? keys[0] : '');
    if (!keys.some(k => Array.isArray(vs[k].places))) continue;
    byTrust.set(t.id, true);
    const m = new Map();
    for (const [u, s] of Object.entries(t.scores || {})) {
      const v = vs[/^\d{1,3}$/.test(s.version || '') ? s.version : fallback];
      const z = v?.places?.[Math.round(Math.min(100, Math.max(0, Number(s.score))))];
      if (Number.isFinite(z)) { m.set(u, z); trustZ.push(z); }
    }
    place.set(t.id, m);
  }
  const classShift = trustZ.length ? trustZ.reduce((s, z) => s + z, 0) / trustZ.length : 0;
  for (const t of used) {
    if (byTrust.has(t.id)) continue;
    const entries = Object.entries(t.scores || {}).filter(([, s]) => Number.isFinite(Number(s.score)));
    const sorted = entries.map(([, s]) => Number(s.score)).sort((a, b) => a - b);
    place.set(t.id, new Map(entries.map(([u, s]) => [u, classShift + zOfPlace(rankIn(sorted, Number(s.score)))])));
  }

  const everyone = new Set(Object.keys(names));
  used.forEach(t => Object.keys(t.scores || {}).forEach(u => everyone.add(u)));
  const rated = [];
  let unmarked = 0;
  for (const u of everyone) {
    const parts = [], strandGrades = {}, missed = [];
    let covered = 0;
    for (const s of set) {
      const ts = used.filter(t => t.strand === s.name);
      const sat = ts.filter(t => place.get(t.id).has(u));
      ts.filter(t => !sat.includes(t)).forEach(t => missed.push(t));
      if (!sat.length) continue;
      covered += s.weight;
      const mine = sat.map(t => ({ t, z: place.get(t.id).get(u), weight: s.weight / sat.length }));
      parts.push(...mine);
      strandGrades[s.name] = gradeOfPlace(combinePlaces(mine, rho), cumulative);
    }
    if (!parts.length) { unmarked++; continue; }
    const coverage = Math.round(covered / totalWeight * 100);
    const row = { userId: u, name: names[u] || 'Student (name not found)', strands: strandGrades, coverage,
      missed: missed.map(t => t.title), grade: null };
    if (coverage < minCoverage) { rated.push({ row, level: null, limits: [] }); continue; }
    row.grade = gradeOfPlace(combinePlaces(parts, rho), cumulative);

    const limits = [];
    const totalPart = parts.reduce((s, p) => s + p.weight, 0);
    let classShare = 0;
    for (const p of parts) {
      if (byTrust.has(p.t.id)) {
        const s = p.t.scores[u];
        const vs = p.t.answer.versions;
        const keys = Object.keys(vs);
        const version = /^\d{1,3}$/.test(s.version || '') ? s.version : (p.t.answer.tagged || (keys.length === 1 ? keys[0] : ''));
        limitsOf(p.t.answer, { version, fromClassroom: s.fromClassroom })
          .forEach(l => limits.push({ key: `${l.key}:${p.t.id}`, cap: l.cap, text: `${p.t.title}: ${l.text}` }));
      } else {
        classShare += p.weight / totalPart;
        limits.push({ key: `class:${p.t.id}`, cap: 1, text: `${p.t.title} is marked in Classroom, so it is ranked within this class only.` });
      }
    }
    if (classShare > 0.5) limits.push({ key: 'mostlyClass', cap: 0, text: 'Most of the weighting is work ranked within this class only.' });
    if (missed.length) {
      limits.push({ key: 'missed', cap: 1, personal: true,
        text: `Missed or not marked yet: ${missed.map(t => t.title).join(', ')}, so the rest of the work carries its weight.` });
    }
    rated.push({ row, level: Math.min(2, ...limits.map(l => l.cap)), limits });
  }
  const out = summarise(rated,
    row => `No overall grade: only ${row.coverage}% of the weighting has a mark (missed or not marked yet: ${row.missed.join(', ')}).`,
    'Every piece of work counted is compared across the trust, and each student has a mark in all of it.');
  out.rows.sort(bySurname);
  return { ...out, unmarked };
}

// overallGrades' rows → a CSV file's text: a column per strand, then the overall grade.
export function overallCsv(rows, strandNames) {
  return csv([['Student', ...strandNames, 'Overall grade', 'Confidence', 'Note']]
    .concat((rows || []).map(r => [r.name, ...strandNames.map(s => r.strands?.[s] ?? ''), r.grade ?? '', r.confidence ?? '', r.flag ?? ''])));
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
  let gOverall = null;   // the overall view's class, strands and loaded work
  const OVERALL = 'overall';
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
      const [all, weights] = await Promise.all([
        deps.listAll(`https://classroom.googleapis.com/v1/courses/${courseId}/courseWork?courseWorkStates=PUBLISHED&fields=courseWork(id,title,creationTime,maxPoints,associatedWithDeveloper,topicId,materials(link(url))),nextPageToken`, 'courseWork'),
        fetch('grade-weights.json?v=' + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null),
      ]);
      const hubPaths = all.filter(w => w.associatedWithDeveloper)
        .map(w => (w.materials || []).map(m => pagePathFromUrl(m.link?.url || '')).find(p => p && kinds.has(p))).filter(Boolean);
      gWorks = all.filter(w => w.associatedWithDeveloper)
        .map(w => ({ id: String(w.id), courseId: String(courseId), title: w.title, created: w.creationTime || '', maxPoints: w.maxPoints, path: (w.materials || []).map(m => pagePathFromUrl(m.link?.url || '')).find(p => p && kinds.get(p) === 'assessment') }))
        .filter(w => w.path)
        .sort((a, b) => b.created.localeCompare(a.created));
      // The class's year group: the one most of its hub work is for.
      const years = {};
      hubPaths.forEach(p => { const y = yearOf(p); if (y) years[y] = (years[y] || 0) + 1; });
      const year = Object.keys(years).sort((a, b) => years[b] - years[a])[0] || null;
      const strands = strandsFor(weights, year);
      gOverall = strands ? { courseId: String(courseId), all, strands, year, weights, cands: null } : null;
      if (!gWorks.length && !gOverall) return say('This class has no assessments set from the hub yet.');
      gPick.innerHTML = (gOverall ? `<option value="${OVERALL}">Overall grade (${esc(year)}, all strands)</option>` : '') +
        gWorks.map(w => `<option value="${esc(w.id)}">${esc(w.title)}</option>`).join('');
      gPick.hidden = gWorks.length + (gOverall ? 1 : 0) < 2;
      if (gOverall) await showOverall(); else await showGrades(gWorks[0]);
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

  // ── Overall grade: the class's assessments and marked work, combined by strand ──
  const readChoices = () => { try { return JSON.parse(get(storage, STRAND_KEY) || '{}') || {}; } catch (_) { return {}; } };
  function saveChoice(key, value) {
    const c = readChoices();
    if (value) c[key] = value; else delete c[key];
    set(storage, STRAND_KEY, JSON.stringify(c));
  }

  // The work that could count: the class's hub assessments (a page set twice is one piece of
  // work, best mark) and everything marked in Classroom that the hub didn't make. Then the
  // trust's places for the hub ones, in one request.
  async function loadCandidates(o) {
    const topics = await deps.listAll(`https://classroom.googleapis.com/v1/courses/${o.courseId}/topics?fields=topic(topicId,name),nextPageToken`, 'topic').catch(() => []);
    const topicName = new Map(topics.map(t => [String(t.topicId), t.name]));
    const byPath = new Map();
    gWorks.forEach(w => (byPath.get(w.path) || byPath.set(w.path, []).get(w.path)).push(w));
    o.cands = [
      ...[...byPath].map(([path, ws]) => ({ key: path, id: ws[0].id, hub: true, path, works: ws, title: ws[0].title,
        topic: topicOfPath(path), created: ws.at(-1).created })),
      ...o.all.filter(w => !w.associatedWithDeveloper && Number(w.maxPoints) > 0)
        .map(w => ({ key: String(w.id), id: String(w.id), hub: false, works: [{ id: String(w.id), created: w.creationTime || '', maxPoints: Number(w.maxPoints) }],
          title: w.title || 'Untitled', topic: topicName.get(String(w.topicId || '')) || '', created: w.creationTime || '' })),
    ].sort((a, b) => a.created.localeCompare(b.created));
    o.names = {}; o.attach = {}; o.everyone = new Set();
    const hubTests = o.cands.filter(c => c.hub).slice(0, 20).map(c => ({ work: c.path, workId: c.id }));
    const res = await makePost()(COLLECTOR_URL, JSON.stringify({ v: 1, idToken: deps.getIdToken(), ask: 'grades', tests: hubTests }));
    if (!res?.ok) return 'The trust\'s score history didn\'t answer. Try again in a minute.';
    if (res.off) return 'Suggested grades are switched off for now.';
    if (!res.tests || !Array.isArray(res.cumulative)) return 'Overall grades need the newest collector: the data owner pastes in the new <code>Code.gs</code> and deploys a new version.';
    o.answers = res.tests;
    o.cumulative = res.cumulative;
    o.source = res.source || 'the national GCSE results';
    return null;
  }

  // One piece of work's marks: { userId: { score, version, fromClassroom } }, and students' names.
  async function loadMarks(o, c) {
    if (c.scores) return;
    const scores = {};
    for (const w of c.works) {
      const subs = await deps.listAll(submissionsUrl(o.courseId, w.id, ',userId,assignmentSubmission(attachments(driveFile(id)))'), 'studentSubmissions');
      const userOf = new Map();
      for (const s of subs) {
        const u = String(s.userId || '');
        if (!u) continue;
        userOf.set(String(s.id), u);
        o.everyone.add(u);
        const file = (s.assignmentSubmission?.attachments || []).map(a => a.driveFile?.id).find(Boolean);
        if (file && !o.attach[u]) o.attach[u] = file;
      }
      const keep = (u, score, extra) => { if (!scores[u] || score > scores[u].score) scores[u] = { score, ...extra }; };
      if (c.hub) {
        const q = `appProperties has { key='ogaWork' and value='${w.id.replace(/['\\]/g, '')}' } and trashed = false`;
        let files = await deps.listAll('https://www.googleapis.com/drive/v3/files?corpora=user&fields=' + encodeURIComponent('files(id,appProperties,owners(displayName)),nextPageToken') + '&q=' + encodeURIComponent(q), 'files');
        if ((dateOf(w.created) || '') < SCORES_ON_FILES_FROM) files = files.concat(classroomScores(subs, files, w.maxPoints));
        for (const f of files) {
          const p = f.appProperties || {};
          const score = readScore(p), u = userOf.get(String(p.ogaSub || ''));
          if (score === null || !u) continue;
          if (f.owners?.[0]?.displayName && !o.names[u]) o.names[u] = f.owners[0].displayName;
          keep(u, Math.round(score), { version: /^\d{1,3}$/.test(p.ogaLver || '') ? p.ogaLver : '', ...(p.ogaFrom === 'classroom' ? { fromClassroom: true } : {}) });
        }
      } else {
        for (const s of subs) {
          const grade = s.assignedGrade ?? s.draftGrade, n = Number(grade);
          if (grade == null || grade === '' || !Number.isFinite(n) || !s.userId) continue;
          keep(String(s.userId), Math.round(Math.min(100, Math.max(0, n / w.maxPoints * 100))), {});
        }
      }
    }
    c.scores = scores;
  }

  // Students with no hub evidence file of their own: the name on a file attached to their work.
  async function fillNames(o) {
    const missing = [...o.everyone].filter(u => !o.names[u] && o.attach[u] && !o.tried?.has(u)).slice(0, 60);
    o.tried ||= new Set();
    await Promise.all(missing.map(async u => {
      o.tried.add(u);
      try {
        const n = (await deps.googleGet(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(o.attach[u])}?fields=owners(displayName)`))?.owners?.[0]?.displayName;
        if (n) o.names[u] = n;
      } catch (_) {}
    }));
  }

  async function showOverall() {
    const o = gOverall;
    if (!o) return;
    say('Loading…');
    try {
      if (!o.cands) {
        const problem = await loadCandidates(o);
        if (problem) { o.cands = null; return say(problem); }
      }
      const choices = readChoices();
      o.cands.forEach(c => { c.strand = strandOf(o.strands, c.topic, choices[c.key]); });
      await Promise.all(o.cands.filter(c => c.strand).map(c => loadMarks(o, c)));
      await fillNames(o);
      renderOverall(o);
    } catch (e) {
      console.info('Overall grades unavailable', e);
      say('Couldn\'t load overall grades just now. Try again in a minute.');
    }
  }

  function renderOverall(o) {
    const tests = o.cands.filter(c => c.strand && c.scores)
      .map(c => ({ id: c.key, title: c.title, strand: c.strand, scores: c.scores, answer: c.hub ? (o.answers[c.id] || null) : null }));
    const names = {};
    o.everyone.forEach(u => { names[u] = o.names[u] || ''; });
    const rho = Number.isFinite(Number(o.weights?.correlation)) && o.weights?.correlation != null ? Number(o.weights.correlation) : TEST_CORRELATION;
    const minCoverage = Number.isFinite(Number(o.weights?.minCoverage)) && o.weights?.minCoverage != null ? Number(o.weights.minCoverage) : MIN_COVERAGE;
    const res = overallGrades({ strands: o.strands, tests, names, cumulative: o.cumulative, correlation: rho, minCoverage });
    const set = o.strands.filter(s => tests.some(t => t.strand === s.name));
    const setWeight = set.reduce((sum, s) => sum + s.weight, 0);
    const placed = c => c.hub && Object.values(o.answers[c.id]?.versions || {}).some(v => Array.isArray(v.places));
    const flag = r => r.flag ? `<span class="grades-flag" tabindex="0" role="img" title="${esc(r.flag)}" aria-label="${esc(r.flag)}">*</span>` : '';
    const level = res.level ? res.level.toLowerCase() : 'none';
    const counted = o.cands.filter(c => c.strand), notCounted = o.cands.filter(c => !c.strand);
    const workRow = c => `<tr><td>${esc(c.title)}</td><td><select class="grades-strand" data-key="${esc(c.key)}" aria-label="Strand for ${esc(c.title)}">${
        o.strands.map(s => `<option value="${esc(s.name)}"${c.strand === s.name ? ' selected' : ''}>${esc(s.name)}</option>`).join('')
      }<option value="-"${c.strand ? '' : ' selected'}>Don't count</option></select></td><td>${
        !c.strand ? '–' : placed(c) ? 'The trust' : c.hub ? 'This class (too few sittings across the trust yet)' : 'This class (marked in Classroom)'}</td></tr>`;

    gBody.innerHTML = `
      ${tests.length ? `<div class="grades-bar">
        <p class="grades-conf grades-conf-${level}">${res.level ? `<strong>${res.level} confidence.</strong> ${esc(res.why.join(' '))}` : '<strong>No overall grades yet.</strong>'}
          ${res.rows.some(r => r.flag) ? '<br><span class="grades-hint">* This student\'s grade is rated differently: hover over the * to see why.</span>' : ''}</p>
        <button type="button" class="btn-inline-ghost" id="grades-csv">⬇ Download CSV</button>
      </div>
      <table class="grades-table"><thead><tr><th scope="col">Student</th>${set.map(s => `<th scope="col">${esc(s.name)}</th>`).join('')}<th scope="col">Overall</th></tr></thead><tbody>${
        res.rows.map(r => `<tr><td>${esc(r.name)}</td>${set.map(s => `<td>${r.strands[s.name] ?? '–'}</td>`).join('')}<td class="grades-grade">${r.grade ?? '–'}${flag(r)}</td></tr>`).join('')
      }</tbody></table>
      ${res.unmarked ? `<p class="grades-msg">${res.unmarked} more student${res.unmarked === 1 ? ' has' : 's have'} no mark in any of this work yet.</p>` : ''}`
      : '<p class="grades-msg">None of this class\'s work counts towards an overall grade yet. Choose a strand for a piece of work below: only hub assessments and work with a mark in Classroom can count.</p>'}
      <details class="grades-method"${tests.length ? '' : ' open'}><summary>Work counted (${counted.length}) and not counted (${notCounted.length})</summary>
        <p>Work goes in a strand by its topic (the hub's topic, or the Classroom topic it was posted under). Change a strand here; your choice is kept in this browser.</p>
        <table class="grades-table grades-cw"><thead><tr><th scope="col">Work</th><th scope="col">Strand</th><th scope="col">Compared with</th></tr></thead><tbody>${
          counted.concat(notCounted).map(workRow).join('')}</tbody></table>
      </details>
      <details class="grades-method"><summary>How has the overall grade been calculated?</summary>
        <ol>
          <li>Each assessment set from the hub is placed among every student in the trust who sat it, all versions on one scale, as in that assessment's own view.</li>
          <li>Work marked in Classroom can't be compared with other schools, so it is ranked within this class, and the class is placed by how it did in the assessments compared across the trust. Only work with a mark in Classroom counts.</li>
          <li>Each strand counts for its share of the work set so far: ${esc(set.map(s => `${s.name} ${Math.round(s.weight / setWeight * 100)}%`).join(', ') || 'none yet')} (set for ${esc(o.year)} in grade-weights.json). Work in the same strand shares its share.</li>
          <li>Work a student missed, or that isn't marked yet, is left out and the rest carries its weight. With less than ${minCoverage}% of the weighting marked, there is no overall grade.</li>
          <li>An average of several results bunches students towards the middle, so it is stretched back out (taking two pieces of work to agree at about ${rho}, a correlation), then cut into grades 9 to 1 at the same shares as ${esc(o.source)}.</li>
        </ol>
        <p>A suggestion only: the report grade is your judgement.</p>
      </details>`;

    gBody.querySelectorAll('.grades-strand').forEach(sel => sel.addEventListener('change', async () => {
      const c = o.cands.find(x => x.key === sel.dataset.key);
      if (!c) return;
      const auto = strandOf(o.strands, c.topic, '');
      saveChoice(c.key, sel.value === (auto || '-') ? '' : sel.value);
      await showOverall();
    }));
    document.getElementById('grades-csv')?.addEventListener('click', () => {
      const course = (deps.getCourses?.() || []).find(c => String(c.id) === o.courseId);
      download(overallCsv(res.rows, set.map(s => s.name)), `Overall grades - ${course?.name || o.year}.csv`);
    });
  }

  function download(text, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = name.replace(/[\\/:*?"<>|]+/g, ' ');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  document.getElementById('btn-grades')?.addEventListener('click', () => {
    document.getElementById('settings-menu')?.setAttribute('hidden', '');
    document.getElementById('btn-settings')?.setAttribute('aria-expanded', 'false');
    openGrades();
  });
  gPick?.addEventListener('change', () => {
    if (gPick.value === OVERALL) { showOverall(); return; }
    const w = gWorks.find(x => x.id === gPick.value);
    if (w) showGrades(w);
  });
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
