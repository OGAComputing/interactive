// Class insights: pure functions that turn a class's work evidence into an anonymised summary.
// No network, no files: run.mjs fetches the evidence and writes the results.
//
// The point: Claude reads only the summary this makes, never the evidence itself, so no student's
// name or email reaches it. Names are replaced by shuffled codes (Student 01…), emails and every
// roster name are blanked wherever they appear (free text included), and times are dropped.
// The key from code to name is written separately, for the teacher only.

// ── The assignment from its Classroom link ──
// …/c/<course id in base64>/a/<coursework id in base64>/… → { courseId, workId }
export function idsFromUrl(url) {
  const m = String(url).match(/\/c\/([A-Za-z0-9_=-]+)\/a\/([A-Za-z0-9_=-]+)/);
  if (!m) return null;
  const dec = s => (/^\d+$/.test(s) ? s : Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  const courseId = dec(m[1]), workId = dec(m[2]);
  return /^\d+$/.test(courseId) && /^\d+$/.test(workId) ? { courseId, workId } : null;
}

// ── One evidence file (classroom.js's report, exported from Drive as plain text) ──
// → { score (number | null), sections: [{ title, response }] }. The Student and Updated lines are not kept.
export function parseEvidence(text) {
  const lines = String(text ?? '').replace(/^﻿/, '').split(/\r?\n/).map(l => l.trim());
  const score = (String(text).match(/Score:\**\s*(\d+)\s*%/) || [])[1];
  const sections = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^Question \d+ - /.test(lines[i])) continue;
    let j = i + 1;
    while (j < lines.length && !lines[j]) j++;
    const title = lines[j] || '';
    let k = j + 1;
    while (k < lines.length && lines[k] !== 'Response') k++;
    const body = [];
    for (k++; k < lines.length && !/^Question \d+ - /.test(lines[k]) && !/^OGA Computing Interactive/.test(lines[k]); k++) {
      if (/^[-_─—]{3,}$/.test(lines[k])) continue;
      body.push(lines[k]);
    }
    sections.push({ title, response: body.join('\n').trim() });
    i = k - 1;
  }
  return { score: score === undefined ? null : Number(score), sections };
}

// ── Names out ──
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// people: [{ fullName, givenName, familyName }]. strong (full and family names) are blanked everywhere;
// weak (first names) only in free text, because the activities themselves use first names (Hello Ella, Hi Leo).
export function nameTerms(people) {
  const clean = s => String(s ?? '').trim().replace(/\s+/g, ' ');
  const strong = new Set(), weak = new Set();
  for (const p of people) {
    const full = clean(p.fullName), given = clean(p.givenName) || full.split(' ')[0], family = clean(p.familyName) || full.split(' ').slice(1).join(' ');
    if (full) strong.add(full);
    if (family.length >= 2) strong.add(family);
    for (const part of family.split(/[\s-]+/)) if (part.length >= 3) strong.add(part);
    if (given.length >= 2) weak.add(given);
  }
  const byLength = set => [...set].sort((a, b) => b.length - a.length);
  return { strong: byLength(strong), weak: byLength(weak) };
}
export function scrub(text, terms, { free = false } = {}) {
  let s = String(text ?? '').replace(EMAIL, '[email]');
  const list = free ? [...terms.strong, ...terms.weak] : terms.strong;
  for (const t of list) s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escRe(t)}(?![\\p{L}\\p{N}])`, 'giu'), '[name]');
  return s;
}

// ── One section's response → items ──
// The pages log answers as "a | b | c". Kinds:
//   qa:   "Question → answer ✓/✗" (chains and code patterns; "Step 3: print(…) → …" groups under Step 3)
//   step: "Step 2: all right" / "Step 2: 3 wrong" (ladders: one check of a step)
//   gaps: "Title: typed / typed ✓" / "(2 wrong)" (fill-the-gap programs: one check)
//   text: anything else (free writing, a student's own program)
export function parseItems(response) {
  return String(response ?? '').split(' | ').map(s => s.trim()).filter(Boolean).map(raw => {
    let m = raw.match(/^(.*) → (.*?) (✓|✗)$/s);
    if (m) {
      const step = m[1].match(/^(Step \d+): (.*)$/s);
      return { kind: 'qa', key: step ? step[1] : m[1], ask: step ? step[2] : m[1], answer: m[2], ok: m[3] === '✓' };
    }
    m = raw.match(/^(Step \d+): (all right|(\d+) wrong)$/);
    if (m) return { kind: 'step', key: m[1], ok: m[2] === 'all right', wrong: m[3] ? Number(m[3]) : 0 };
    m = raw.match(/^([^:]{1,40}): (.*) (✓|\((\d+) wrong\))$/s);
    if (m) return { kind: 'gaps', key: m[1], answer: m[2], ok: m[3] === '✓', wrong: m[4] ? Number(m[4]) : 0 };
    return { kind: 'text', raw };
  });
}

// A whole response, item by item: first names are blanked only in free text.
export function scrubResponse(response, terms) {
  return String(response ?? '').split(' | ').map(raw => scrub(raw, terms, { free: parseItems(raw)[0]?.kind === 'text' })).join(' | ');
}

// ── Shuffled codes ──
// rand: () => [0, 1). Returns [{ ...student, code: 'Student 07' }] in code order.
export function pseudonymise(students, rand = Math.random) {
  const a = students.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const w = String(a.length).length < 2 ? 2 : String(a.length).length;
  return a.map((s, i) => ({ ...s, code: `Student ${String(i + 1).padStart(w, '0')}` }));
}

// ── The summary ──
// students: [{ code, score, sections: [{ title, response }] }] already scrubbed; roster: number on the roster.
const tally = arr => { const m = new Map(); for (const x of arr) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
const pct = (n, d) => (d ? `${Math.round(n / d * 100)}%` : '–');
const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const median = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const one = n => Math.round(n * 10) / 10;

export function sectionOrder(students) {
  const pos = new Map();
  for (const s of students) s.sections.forEach((sec, i) => { const p = pos.get(sec.title) || []; p.push(i); pos.set(sec.title, p); });
  return [...pos].sort((a, b) => mean(a[1]) - mean(b[1])).map(([t]) => t);
}

export function summarise({ title, date, roster, students }) {
  const out = [], scores = students.map(s => s.score).filter(x => x !== null), order = sectionOrder(students);
  out.push(`# ${title}: class insights (anonymised)`, '',
    `Date: ${date}. On the roster: ${roster}. With work evidence: ${students.length}. Without: ${Math.max(roster - students.length, 0)}.`,
    'Names, emails and times are removed; students are shuffled codes. Free text is kept with any roster name blanked as [name].', '');
  if (scores.length) {
    const bands = [[0, 39], [40, 59], [60, 79], [80, 99], [100, 100]].map(([lo, hi]) => `${lo === hi ? lo : `${lo}–${hi}`}%: ${scores.filter(x => x >= lo && x <= hi).length}`);
    out.push(`**Scores:** mean ${Math.round(mean(scores))}%, median ${median(scores)}%, range ${Math.min(...scores)}–${Math.max(...scores)}%. ${bands.join(' · ')}`, '');
  }
  const furthest = tally(students.map(s => s.sections.at(-1)?.title || '(nothing yet)'));
  out.push('**Furthest section reached:** ' + order.concat('(nothing yet)').filter(t => furthest.some(([f]) => f === t))
    .map(t => `${t}: ${furthest.find(([f]) => f === t)[1]}`).join(' · '), '');

  for (const t of order) {
    const rows = students.map(s => ({ code: s.code, items: parseItems(s.sections.find(x => x.title === t)?.response) })).filter(r => r.items.length);
    out.push(`## ${t}`, '', `Reached by ${rows.length}.`, '');
    const keys = kind => [...new Set(rows.flatMap(r => r.items.filter(i => i.kind === kind).map(i => i.key)))];
    for (const k of keys('step')) {
      const per = rows.map(r => r.items.filter(i => i.kind === 'step' && i.key === k)).filter(a => a.length);
      const first = per.filter(a => a[0].ok).length, done = per.filter(a => a.some(i => i.ok)).length, tries = per.map(a => a.length);
      out.push(`- **${k}** (checks): ${per.length} tried, ${done} got there, ${first} right first time (${pct(first, per.length)}); checks: mean ${one(mean(tries))}, most ${Math.max(...tries)}. Wrong cards on the first check: ${per.filter(a => !a[0].ok).map(a => a[0].wrong).join(', ') || 'none'}.`);
    }
    for (const k of keys('qa')) {
      const all = rows.flatMap(r => r.items.filter(i => i.kind === 'qa' && i.key === k).map(i => ({ ...i, code: r.code })));
      const per = rows.map(r => r.items.filter(i => i.kind === 'qa' && i.key === k)).filter(a => a.length);
      const firstOk = per.filter(a => a[0].ok).length, wrong = all.filter(i => !i.ok);
      out.push(`- **${k}**: answered ${all.length} times by ${per.length}; ${per.length ? `right on their first go: ${firstOk} (${pct(firstOk, per.length)}); ` : ''}wrong ${wrong.length} times.`);
      if (wrong.length) out.push('  - Wrong answers: ' + tally(wrong.map(i => (i.ask === i.key ? '' : `${i.ask} → `) + i.answer)).slice(0, 8).map(([a, n]) => `\`${a}\`${n > 1 ? ` ×${n}` : ''}`).join(', '));
    }
    for (const k of keys('gaps')) {
      const per = rows.map(r => r.items.filter(i => i.kind === 'gaps' && i.key === k)).filter(a => a.length);
      const solved = per.filter(a => a.some(i => i.ok)).length, first = per.filter(a => a[0].ok).length, checks = per.map(a => a.length);
      const wrong = per.flatMap(a => a.filter(i => !i.ok).map(i => i.answer));
      out.push(`- **${k}** (fill the gaps): ${per.length} tried, ${solved} solved, ${first} first time (${pct(first, per.length)}); checks: mean ${one(mean(checks))}, most ${Math.max(...checks)}.`);
      if (wrong.length) out.push('  - Wrong checks: ' + tally(wrong).slice(0, 10).map(([a, n]) => `\`${a}\`${n > 1 ? ` ×${n}` : ''}`).join(', '));
    }
    const texts = rows.filter(r => r.items.some(i => i.kind === 'text')).length;
    if (texts) out.push(`- Free text from ${texts} (in the student list below).`);
    out.push('');
  }

  out.push('## Each student', '');
  for (const s of students) {
    out.push(`### ${s.code}: ${s.score === null ? 'no score' : s.score + '%'}`, '');
    for (const sec of s.sections) out.push(`- **${sec.title}:** ${sec.response.replace(/\n+/g, ' / ')}`);
    out.push('');
  }
  return out.join('\n');
}

// ── The teacher's key (code → name), never read by Claude ──
export function keyHtml({ title, date, students }) {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Key: ${esc(title)}</title>
<style>body{font-family:'Segoe UI',system-ui,sans-serif;margin:24px}td,th{padding:4px 12px;text-align:left;border-bottom:1px solid #ccc}</style></head>
<body><h1>Key: ${esc(title)}</h1><p>${esc(date)}. For the teacher only: Claude never reads this file.</p>
<table><tr><th>Code</th><th>Student</th><th>Score</th></tr>${students.map(s => `<tr><td>${esc(s.code)}</td><td>${esc(s.name)}</td><td>${s.score === null ? '' : esc(s.score) + '%'}</td></tr>`).join('')}</table></body></html>`;
}
