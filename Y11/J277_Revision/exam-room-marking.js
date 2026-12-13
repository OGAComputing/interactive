// exam-room-marking.js — the pure marking rules of the Y11 J277 revision pages ("Exam Room").
// No DOM: exam-room.js draws the page and calls these; exam-room-marking.test.js tests them.
// A lesson's checkers.js holds only data (PAPER, SPEC, QUESTIONS, UNLOCK, GLOSSARY): see
// _templates/J277_Revision_checkers.js for every question kind and its data.
//
// Marks work like the real paper: every part is worth [n] marks, a check shows the marks earned in the
// margin (✓ per mark, with the examiner's NE / TV / REP notes), and the page keeps two numbers per part:
//   first: the marks on the first check (the "exam mark": what this would have scored on the day)
//   best:  the most marks on any check (never goes down)
// Score = 80 × best marks / total + 20 × first marks / total (house rule: 80 completion, 20 first time).

// ── Command words (OCR J277 specification 3d), in words a Y11 can use ──────────────
export const COMMAND_WORDS = {
  Annotate:  'Add short notes to a diagram.',
  Calculate: 'Work out a number. Show each step of your working: method marks are given even if the answer is wrong.',
  Compare:   'Say how two things are the same and different, talking about both of them each time.',
  Complete:  'Fill in every missing part.',
  Convert:   'Change a value into another form, e.g. binary into denary.',
  Define:    'Give the exact meaning of the word or term.',
  Describe:  'Say what something is like or what happens, with detail. A point, then more about that point.',
  Design:    'Produce a plan, e.g. a structure diagram or the inputs, processes and outputs.',
  Discuss:   'Look at both sides with reasons, then give a clear conclusion.',
  Draw:      'Draw a diagram, e.g. a logic circuit or a network.',
  Evaluate:  'Weigh up the good and bad points, then make a judgement.',
  Explain:   'Say why or how. Each point needs its reason: use "because…" or "so…".',
  Give:      'Write a short answer: one point for each mark.',
  Identify:  'Pick out or name the right thing. A word or short phrase is enough.',
  Justify:   'Give reasons that back up your choice.',
  List:      'Give short answers, one after another, with no explanation.',
  Order:     'Put the answers into a sensible order.',
  Outline:   'Give a short summary.',
  Refine:    'Improve or correct it, e.g. make an algorithm more efficient.',
  Rewrite:   'Write it again, correctly or better.',
  Show:      'Write out each step of the working or the process.',
  State:     'Give a short answer: a name, a value or a fact. No explanation needed.',
  Tick:      'Tick exactly as many boxes as it asks for. An extra tick loses the mark.',
  Write:     'Write the answer, e.g. a line of code or an algorithm.',
};
// The command word a part's stem starts with ('' if none): "(b) Describe two…" → 'Describe'.
export function commandWord(stem) {
  const w = String(stem || '').replace(/<[^>]*>/g, '').trim().match(/^[A-Za-z]+/)?.[0] || '';
  return COMMAND_WORDS[w] ? w : '';
}

// ── Matching an answer to a mark point ─────────────────────────────────────────────
// A rule is a string of word groups, all of which must appear: 'single point/central fail'.
//   space      → AND (every group must be in the answer)
//   /          → OR inside a group (any one alternative)
//   _          → a phrase: 'single_point' must appear as those words in that order
//   prefix     → each word matches as the start of a word: 'collid' matches collide, collision, collisions
//   =word      → whole word only: '=lan' matches LAN but not language
// An mp's accept is a list of rules: any one rule matching earns the mark point.
export function norm(t) {
  return ' ' + String(t || '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
}
function hasWord(n, alt) {
  const exact = alt.startsWith('=');
  const w = alt.replace(/^=/, '').replace(/_/g, ' ').toLowerCase();
  return w && n.includes(' ' + w + (exact ? ' ' : ''));
}
export function ruleMatches(text, rule) {
  const n = norm(text);
  return String(rule).trim().split(/\s+/).every(group => group.split('/').some(alt => hasWord(n, alt)));
}
export const matchesAny = (text, rules = []) => rules.some(r => ruleMatches(text, r));

// ── OCR's mark scheme conventions: bold and underlined words ───────────────────────
// In an OCR scheme, a **bold** word or phrase is a concept the answer must have (in any words), and an
// __underlined__ one must be in the answer exactly. A mark point's (or expansion's) text keeps them as
// that markup, copied from the scheme (read it with _teacher/j277-mark-schemes/ms_format.py, never
// pdftotext, which loses both). Bold needs key: one rule per bold concept, all of which must match as well
// as an accept rule. Underlined words are checked from the text itself: whole words, in that order
// ('/' inside them still means "or").
const runsOf = (text, mark) => [...String(text || '').matchAll(mark === '**' ? /\*\*(.+?)\*\*/g : /__(.+?)__/g)].map(m => m[1]);
export const boldRuns = text => runsOf(text, '**');
export const exactRules = text => runsOf(text, '__').map(u => u.split('/')
  .map(alt => '=' + alt.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, '_'))
  .filter(a => a !== '=').join('/')).filter(Boolean);
// Does this answer earn mark point (or expansion) m: an accept rule, every key concept and every exact word.
export const earns = (text, m) => matchesAny(text, m.accept)
  && (m.key || []).every(r => ruleMatches(text, r))
  && exactRules(m.text).every(r => ruleMatches(text, r));

// ── Question parts: their marks ────────────────────────────────────────────────────
// Gap-fill text marks each gap as [[answer]] or [[answer|other accepted answer]].
export const gapsOf = text => [...String(text).matchAll(/\[\[([^\]]+)\]\]/g)].map(m => m[1].split('|').map(s => s.trim()));
// A table cell: a plain string is printed (given); an object is a box to fill in.
export const isInputCell = c => c !== null && typeof c === 'object';
// boxes: a number (spaces labelled 1, 2…) or a list of labels / { label, only: [mpIds] } (a "Benefit" space
// earns only the benefit mark points).
export const boxList = p => Array.isArray(p.boxes) ? p.boxes.map(b => typeof b === 'string' ? { label: b } : b)
  : Array.from({ length: p.boxes || 1 }, (_, i) => ({ label: String(i + 1) }));
export const boxLabels = p => boxList(p).map(b => b.label);
const tableInputs = p => p.rows.flatMap((row, r) => row.map((c, k) => isInputCell(c) ? { r, k, c, id: `${p.id}_r${r}c${k}` } : null).filter(Boolean));

export function maxMarks(p) {
  switch (p.kind) {
    case 'tick': return Array.isArray(p.a) ? p.a.length : 1;
    case 'grid': return p.rows.length;
    case 'gaps': return gapsOf(p.text).length;
    case 'pairs': return p.pairs.length;
    case 'table': return p.markBy === 'row' ? p.rows.filter(row => row.some(isInputCell)).length : tableInputs(p).length;
    case 'short': return p.max ?? boxLabels(p).length * (p.perBox || 1);
    case 'explain': return p.max ?? boxLabels(p).length * (p.per || 2);
    case 'marker': return p.mps.length;
    case 'slips': return 2 * p.parts.filter(s => s.fix).length;
    default: return 0;
  }
}

// ── Cells: typed answers in tables ─────────────────────────────────────────────────
const squash = t => String(t ?? '').toLowerCase().replace(/\s+/g, '');
export function parseNumber(t) {
  const m = String(t ?? '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}
// Working such as "8 × 44100 × 60": only digits, brackets and + − × ÷ ^, with at least one operator.
export function evalWorking(t) {
  const s = String(t ?? '').replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/\^/g, '**').replace(/−/g, '-').replace(/,/g, '');
  if (!/^[\d\s.+\-*/()]+$/.test(s) || !/\d\s*(\*\*|[+\-*/])\s*[\d(]/.test(s)) return NaN;
  try { const v = Function(`"use strict";return (${s})`)(); return Number.isFinite(v) ? v : NaN; } catch { return NaN; }
}
export function cellOk(c, v) {
  if (c.num !== undefined) return Math.abs(parseNumber(v) - c.num) <= (c.tol || 0);
  if (c.working !== undefined) return Math.abs(evalWorking(v) - c.working) <= (c.tol || 1e-9);
  if (c.rule) return matchesAny(v, [].concat(c.rule));
  return String(c.a).split('|').some(a => squash(a) === squash(v));
}

// ── Open answers: short (1 mark each) and explain (point + expansion) ──────────────
// Each box earns marks for mark points it matches. A point earned in one box is not earned again in
// another (REP). A box that earns nothing may hit one of the part's refusals, which says why. Each refusal
// names its src: the scheme line it comes from ('2024/01 Q2c(ii): "Speed, cheaper etc. on its own is NE"'),
// and carries the examiner's note only when that line gives one ('NE' not enough, 'TV' too vague); a
// "do not accept" line has none, so the box gets a cross. src 'ours' is our own hint: never NE or TV, and
// not shown as part of the mark scheme.
function refusal(p, text) {
  return (p.refuse || []).find(r => ruleMatches(text, r.m)) || null;
}
// A flag upheld by the examiner (the "I think this deserves a mark" button) is kept with the answer
// space as { t: the words it judged, c: [mark point ids, 'id.0' for an expansion] }. It counts only
// while the words are the same: changing the answer drops it.
export const flagCredit = (f, text) => (f && typeof f === 'object' && f.t === String(text) && Array.isArray(f.c) ? f.c.map(String) : []);
// Which kinds can be flagged: written answers marked by keyword rules. Never code or SQL, which are
// marked by running them on tests, and never exact answers.
export const FLAG_KINDS = new Set(['short', 'explain']);
export const flaggable = p => FLAG_KINDS.has(p.kind) && p.flag !== false;

// How the scheme lists a part's answers (tag every short/explain part from its scheme's own words):
//   no open      closed: "Mark any two correct points", "1 mark per bullet": only the points listed earn.
//   open         an open list: "1 mark each to max N e.g.": the points are examples, and any valid answer
//                of the kind earns. { category: 'benefit of a star topology for the surgery', fit: the scheme's
//                own rule for what counts, e.g. 'it must be about the surgery's network, not the internet.' }
//                A box may set its own open (a Benefit / Drawback pair) or open: false.
//   byExample    on a mark point: the scheme's "// by example" (earned in general words or as an instance
//                from the scenario). Its instance rules sit in accept like any other; the tag says so.
// An unmatched answer of 3 words or more on an open part is shown as NR (not recognised: amber, 0 marks),
// never as a cross.
// "other": the mark point an examiner (the flag) gives a valid answer that is not on an open list. It is
// never a mark point's own id, and can be earned in more than one space (each a different answer).
export const OTHER = 'other';
const wordCount = t => String(t).trim().split(/\s+/).filter(Boolean).length;
// At most this many open-list parts in a tab (a chunk): each may need the examiner, so a topic keeps most
// of its marks to closed lists, and the automatic checks (AUTO_CHECKS_PER_AREA) stay enough. Nick's rule.
export const MAX_OPEN_PER_CHUNK = 2;
export const isOpenPart = p => (p.kind === 'short' || p.kind === 'explain') && boxList(p).some(b => openFor(p, b));
export function openFor(p, b) {
  if (b && b.open !== undefined) return b.open || null;
  return p.open || null;
}

export function markOpen(p, given) {
  const used = new Set(), boxes = {}, list = boxList(p), perBox = p.kind === 'explain' ? (p.per || 2) : (p.perBox || 1);
  let total = 0;
  list.forEach((b, i) => {
    const id = `${p.id}_b${i}`, text = String(given[id] || '');
    const mps = b.only ? p.mps.filter(m => b.only.includes(m.id)) : p.mps;
    const box = { marks: 0, max: perBox, credit: [], ann: null, why: '', flag: [] };
    boxes[id] = box;
    if (!text.trim()) return;
    const flagged = flagCredit(given[id + '_fl'], text);
    if (p.kind === 'explain') {
      const mp = mps.find(m => !used.has(m.id) && earns(text, m));
      if (mp) {
        used.add(mp.id);
        box.credit.push(mp.id);
        box.marks = 1;
        const ex = (mp.exp || []).findIndex(e => earns(text, e));
        if (perBox > 1 && ex >= 0) { box.credit.push(`${mp.id}.${ex}`); box.marks = 2; }
      }
      // Marks an examiner (the flag) gave this exact wording: a point the rules missed, or its expansion.
      for (const c of flagged) {
        const [pid, ex] = c.split('.');
        const m = pid === OTHER ? (openFor(p, b) && { id: OTHER }) : mps.find(x => x.id === pid);
        if (!m || box.marks >= perBox) continue;
        if (ex === undefined && !box.credit.length && !used.has(pid)) { if (pid !== OTHER) used.add(pid); box.credit.push(pid); box.flag.push(pid); box.marks = 1; }
        else if (ex !== undefined && box.credit[0] === pid && perBox > 1 && box.marks === 1) { box.credit.push(c); box.flag.push(c); box.marks = 2; }
      }
      if (box.marks === 1 && perBox > 1) { box.ann = 'NE'; box.why = p.needExp || 'Good point. Now give the reason or the result: add "because…" or "so…".'; }
    } else {
      for (const mp of mps) {
        if (box.marks >= perBox) break;
        if (!used.has(mp.id) && earns(text, mp)) { used.add(mp.id); box.credit.push(mp.id); box.marks++; }
      }
      for (const c of flagged) {
        if (c === OTHER && openFor(p, b) && box.marks < perBox && !box.credit.includes(c)) { box.credit.push(c); box.flag.push(c); box.marks++; }
        else if (box.marks < perBox && mps.some(m => m.id === c) && !used.has(c)) { used.add(c); box.credit.push(c); box.flag.push(c); box.marks++; }
      }
    }
    if (!box.marks) {
      const repeat = mps.find(m => used.has(m.id) && earns(text, m));
      const elsewhere = b.only && p.mps.find(m => !b.only.includes(m.id) && earns(text, m));
      const r = refusal(p, text);
      // A repeat first: the point is right, only already made ("clock speed" twice is REP, not "clock" NE).
      if (repeat) { box.ann = 'REP'; box.why = 'You have already made this point in another answer. Each mark needs a different point.'; }
      else if (r) { box.ann = r.ann || null; box.why = r.why || ''; }
      else if (elsewhere) { box.why = `That point belongs in another answer space, not "${b.label}".`; }
      else if (openFor(p, b) && wordCount(text) >= 3) {
        // An open list ("e.g." in the scheme): any valid answer of the kind earns, so an answer our rules
        // don't know is not wrong, only not recognised. It scores 0 until a teacher or the flag says yes.
        const o = openFor(p, b);
        box.ann = 'NR'; box.unrec = true;
        box.why = `Not on our list, but the mark scheme accepts any valid ${o.category}.${o.fit ? ` Check yours: ${o.fit}` : ''}`;
      }
    }
    total += box.marks;
  });
  const max = maxMarks(p);
  return { marks: Math.min(total, max), max, boxes, res: Object.fromEntries(Object.entries(boxes).map(([id, b]) => [id, b.marks === b.max])) };
}

// ── Marking any part ───────────────────────────────────────────────────────────────
// Returns { marks, max, res: { itemId: true/false } } (res colours each item green or red), plus
// boxes for open answers. given is the page's answers object (id → value).
const A_eq = (a, b) => a !== undefined && squash(a) === squash(b);
export function markPart(p, given) {
  const max = maxMarks(p);
  const out = (res, marks) => ({ marks: Math.min(marks, max), max, res });
  switch (p.kind) {
    case 'tick': {
      if (!Array.isArray(p.a)) return out({ [p.id]: given[p.id] === p.a }, given[p.id] === p.a ? 1 : 0);
      const picked = [].concat(given[p.id] || []);
      const res = Object.fromEntries(picked.map(k => [`${p.id}=${k}`, p.a.includes(k)]));
      // More boxes ticked than asked for: no marks (the paper's rule).
      return out(res, picked.length > p.a.length ? 0 : picked.filter(k => p.a.includes(k)).length);
    }
    case 'grid': {
      const res = Object.fromEntries(p.rows.map(r => [r.id, given[r.id] !== undefined && [].concat(r.a).map(String).includes(String(given[r.id]))]));
      return out(res, Object.values(res).filter(Boolean).length);
    }
    case 'gaps': {
      const res = Object.fromEntries(gapsOf(p.text).map((alts, g) => {
        const v = given[`${p.id}_g${g}`];
        return [`${p.id}_g${g}`, v !== undefined && alts.some(a => squash(a) === squash(v))];
      }));
      return out(res, Object.values(res).filter(Boolean).length);
    }
    case 'pairs': {
      // Match each point to its reason: one mark per right pair.
      const res = Object.fromEntries(p.pairs.map((pr, g) => [`${p.id}_g${g}`, A_eq(given[`${p.id}_g${g}`], pr.reason)]));
      return out(res, Object.values(res).filter(Boolean).length);
    }
    case 'table': {
      const cells = tableInputs(p);
      const res = Object.fromEntries(cells.map(x => [x.id, cellOk(x.c, given[x.id])]));
      if (p.markBy !== 'row') return out(res, Object.values(res).filter(Boolean).length);
      const rows = [...new Set(cells.map(x => x.r))];
      return out(res, rows.filter(r => cells.filter(x => x.r === r).every(x => res[x.id])).length);
    }
    case 'short':
    case 'explain': return markOpen(p, given);
    case 'marker': {
      // Right only when the decision and the scheme line that decides it are both right.
      const res = Object.fromEntries(p.mps.map(m => [`${p.id}_${m.id}`, given[`${p.id}_${m.id}`] === (p.award.includes(m.id) ? 'yes' : 'no')
        && markerLines(m).includes(Number(given[`${p.id}_${m.id}_line`]))]));
      return out(res, Object.values(res).filter(Boolean).length);
    }
    case 'slips': {
      const slips = p.parts.filter(s => s.fix);
      if (given[`${p.id}_stage`] !== 'fix') {
        // Stage 1: only the flagged sentences are marked, so a check never shows where a missed slip is.
        const flagged = p.parts.filter(s => given[s.id]);
        const res = Object.fromEntries(flagged.map(s => [s.id, !!s.fix]));
        const found = flagged.filter(s => s.fix).length;
        return out(res, Math.max(0, found - (flagged.length - found)));
      }
      const res = Object.fromEntries(slips.map(s => [`${s.id}_fix`, given[`${s.id}_fix`] === s.fix.a]));
      return out(res, slips.length + Object.values(res).filter(Boolean).length);
    }
    default: return out({}, 0);
  }
}

// ── Guards against gaming a check (house rule, Nick 2026-11-17) ────────────────────
// '' when the part can be checked; otherwise what to do first (no time lost).
export function partBlocker(p, given) {
  const blank = id => given[id] === undefined || given[id] === null || String(given[id]).trim() === '';
  switch (p.kind) {
    case 'tick': {
      if (!Array.isArray(p.a)) return blank(p.id) ? 'Tick a box first.' : '';
      const n = [].concat(given[p.id] || []).length, want = p.a.length;
      return n === want ? '' : `Tick ${want} boxes: you have ticked ${n}.`;
    }
    case 'grid': return p.rows.some(r => blank(r.id)) ? 'Tick one box in every row first.' : '';
    case 'gaps': return gapsOf(p.text).some((_, g) => blank(`${p.id}_g${g}`)) ? 'Fill every gap first.' : '';
    case 'pairs': return p.pairs.some((_, g) => blank(`${p.id}_g${g}`)) ? 'Give every point a reason first.' : '';
    case 'table': return tableInputs(p).some(x => blank(x.id)) ? 'Fill in every empty box in the table first.' : '';
    case 'short':
    case 'explain': return boxLabels(p).some((_, i) => blank(`${p.id}_b${i}`)) ? 'Write something in every answer space first. In the exam, a blank space can never score.' : '';
    case 'marker': return p.mps.some(m => blank(`${p.id}_${m.id}`)) ? 'Decide every mark point first: award it or not.'
      : p.mps.some(m => blank(`${p.id}_${m.id}_line`)) ? 'Pick the line of the mark scheme that decides each one.' : '';
    case 'slips': {
      if (given[`${p.id}_stage`] === 'fix') return p.parts.some(s => s.fix && blank(`${s.id}_fix`)) ? 'Pick a fix for every slip first.' : '';
      const n = p.parts.filter(s => given[s.id]).length, slips = p.parts.filter(s => s.fix).length;
      if (!n) return 'Click the sentences you think are wrong first.';
      return n > slips ? `You have flagged ${n}, but there ${slips === 1 ? 'is only 1 slip' : `are only ${slips} slips`}. Un-flag the ones you are least sure of.` : '';
    }
    default: return '';
  }
}
// Kinds where a check with more than half wrong says how many, not which (so moving the red ones
// round can't stand in for reading). Open answers always show each box: their notes teach.
// A marker piece's scheme line(s): the line that earns it or refuses it (an array when two lines both decide it).
export const markerLines = m => [].concat(m.line ?? []);

// ── Where an exam trap comes from ────────────────────────────────────────────────
// trapSrc on a card: 'ER 2024/01 Q6b' (a row of _teacher/j277-mark-schemes/examiner_report_tags.csv: series,
// paper, question; 'overview' for a report's overview), 'MS 2024/01 Q6b' (the mark scheme's own guidance) or 'ours'.
// A trap from an examiners' report says so under it, so students see it is a mark real candidates lost.
export const TRAP_SRC = /^(ER|MS) (20\d\d|SAM)\/0([12]) Q?([0-9a-z+]+|overview)$/;
export function trapSeen(src) {
  const m = TRAP_SRC.exec(src || '');
  return m && m[1] === 'ER' ? ` <span class="xr-seen">Seen in OCR's ${m[2]} examiners' report.</span>` : '';
}

export const BLIND_KINDS = new Set(['grid', 'gaps', 'pairs', 'table', 'marker']);
export const tooManyWrong = res => {
  const v = Object.values(res);
  return v.length > 1 && v.filter(x => !x).length * 2 > v.length;
};

// ── Chunks ─────────────────────────────────────────────────────────────────────────
// A lesson is a list of chunks, one pool of knowledge each: a warm-up (try it, then its knowledge card)
// and then questions on only that pool. A last chunk (combines: [ids]) asks questions that need several
// pools at once. sheetsOf turns the chunks into the flat list of sheets everything else works on:
// each chunk's warm-up becomes a sheet with style 'warmup'.
export function sheetsOf(chunks) {
  return chunks.flatMap(c => [
    ...(c.warmup?.length ? [{ id: `${c.id}_warm`, style: 'warmup', title: 'Warm-up', chunk: c.id, part: c.part, parts: c.warmup }] : []),
    ...c.questions.map(q => ({ ...q, chunk: c.id, part: q.part ?? c.part })),
  ]);
}
export const isWarm = q => q.style === 'warmup';
// The warm-up parts whose card teaches what this part needs (they name it in feeds).
export const feedersOf = (qs, partId) => qs.filter(isWarm).flatMap(q => q.parts).filter(w => (w.feeds || []).includes(partId));
export const warmupDone = (qs, chunkId, best) => qs.filter(q => isWarm(q) && q.chunk === chunkId).every(q => questionDone(q, best));

// ── Scores ─────────────────────────────────────────────────────────────────────────
export const coreQuestions = qs => qs.filter(q => q.level !== 'challenge');
export const coreParts = qs => coreQuestions(qs).flatMap(q => q.parts);
export const totalMarks = parts => parts.reduce((s, p) => s + maxMarks(p), 0);
export const partFull = (p, best) => (best[p.id] || 0) >= maxMarks(p);
export const questionDone = (q, best) => q.parts.every(p => partFull(p, best));
export const questionGold = (q, first) => q.parts.every(p => (first[p.id] ?? -1) >= maxMarks(p));
export const allDone = (qs, best) => coreQuestions(qs).every(q => questionDone(q, best));
export const allGold = (qs, first) => coreQuestions(qs).every(q => questionGold(q, first));

export function calcScore(qs, best, first) {
  const parts = coreParts(qs), total = totalMarks(parts);
  if (!total) return 0;
  const b = parts.reduce((s, p) => s + Math.min(best[p.id] || 0, maxMarks(p)), 0);
  const f = parts.reduce((s, p) => s + Math.min(first[p.id] || 0, maxMarks(p)), 0);
  return Math.round((80 * b + 20 * f) / total);
}
// The exam mark: first-check marks on the questions (not the warm-ups, which teach).
export function examMark(qs, first) {
  const parts = coreParts(qs.filter(q => !isWarm(q)));
  return { got: parts.reduce((s, p) => s + Math.min(first[p.id] || 0, maxMarks(p)), 0), of: totalMarks(parts) };
}
// Share of the questions' core marks (warm-ups left out: they teach) that are exam-style: at least half.
export function examShare(qs) {
  const total = totalMarks(coreParts(qs.filter(q => !isWarm(q))));
  const exam = totalMarks(coreQuestions(qs).filter(q => q.style === 'exam').flatMap(q => q.parts));
  return total ? exam / total : 0;
}
// Grade boundaries are not used: a spec point is secure at 80%+ first time, shaky at 50%+.
export function specSummary(qs, first, spec) {
  return Object.entries(spec).map(([ref, title]) => {
    const parts = qs.filter(q => !isWarm(q)).flatMap(q => q.parts).filter(p => [].concat(p.spec || []).includes(ref));
    const tried = parts.filter(p => first[p.id] !== undefined);
    const got = tried.reduce((s, p) => s + Math.min(first[p.id], maxMarks(p)), 0), of = totalMarks(tried);
    const rag = !tried.length ? 'none' : got / of >= 0.8 ? 'green' : got / of >= 0.5 ? 'amber' : 'red';
    return { ref, title, got, of, tried: tried.length, parts: parts.length, rag };
  });
}

// ── Lesson parts and unlock words ──────────────────────────────────────────────────
export function unlockedBy(word, unlock, teacherWord = 'outwood') {
  const w = String(word || '').trim().toLowerCase();
  if (!w) return 0;
  const parts = Object.keys(unlock).map(Number);
  if (w === teacherWord) return Math.max(1, ...parts);
  return Number(Object.entries(unlock).find(([, v]) => v.toLowerCase() === w)?.[0] || 0);
}

// ── Random order, the same for one student every time ──────────────────────────────
export function seededRandom(seed) {
  let s = 0;
  for (const ch of String(seed).toUpperCase()) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  if (!s) s = 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function shuffled(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const COOLDOWN_SECONDS = 10;

// ── Data checks: put expect(dataProblems(QUESTIONS, SPEC)).toEqual([]) in each lesson's checkers.test.js ──
const KINDS = ['tick', 'grid', 'gaps', 'pairs', 'table', 'short', 'explain', 'marker', 'slips'];
export function dataProblems(qs, spec = {}) {
  const out = [], ids = new Set();
  const id = (x, where) => { if (!x) out.push(`${where}: missing id`); else if (ids.has(x)) out.push(`duplicate id ${x}`); else ids.add(x); };
  for (const q of qs) {
    id(q.id, 'question');
    if (!['exam', 'technique', 'recall', 'warmup'].includes(q.style)) out.push(`${q.id}: style must be exam, technique, recall or warmup`);
    if (!q.parts?.length) out.push(`${q.id}: no parts`);
    for (const p of q.parts || []) {
      id(p.id, q.id);
      const at = `${q.id} ${p.id}`;
      if (!KINDS.includes(p.kind)) { out.push(`${at}: unknown kind ${p.kind}`); continue; }
      if (p.flag === true && !FLAG_KINDS.has(p.kind)) out.push(`${at}: only short and explain answers can be flagged (code and SQL are marked by running them)`);
      for (const ref of [].concat(p.spec || [])) if (!spec[ref]) out.push(`${at}: spec ${ref} is not in SPEC`);
      if (!p.spec) out.push(`${at}: no spec ref`);
      if (maxMarks(p) < 1) out.push(`${at}: worth no marks`);
      if (p.kind === 'tick') {
        const keys = p.opts.map(o => o[0]);
        for (const a of [].concat(p.a)) if (!keys.includes(a)) out.push(`${at}: answer ${a} is not an option`);
        if (new Set(keys).size !== keys.length) out.push(`${at}: option keys repeat`);
      }
      if (p.kind === 'grid') for (const r of p.rows) {
        id(r.id, at);
        for (const a of [].concat(r.a)) if (!(a >= 0 && a < p.cols.length)) out.push(`${at} ${r.id}: answer column ${a} out of range`);
      }
      if (p.kind === 'gaps') {
        const bank = p.bank.map(squash);
        gapsOf(p.text).forEach((alts, g) => { if (!alts.some(a => bank.includes(squash(a)))) out.push(`${at}: gap ${g + 1} answer is not in the word bank`); });
        if (p.bank.length <= gapsOf(p.text).length) out.push(`${at}: the word bank needs extra words that don't fit`);
        if (/\]\][^A-Za-z0-9]*\[\[/.test(p.text)) out.push(`${at}: two gaps next to each other: put at least one word between them`);
      }
      if (p.kind === 'short' || p.kind === 'explain') {
        if (!p.mps?.length) out.push(`${at}: no mark points`);
        if (p.open === undefined && boxList(p).some(b => b.open === undefined)) out.push(`${at}: say how the scheme lists its answers: open: { category, fit } for an "e.g." list, open: false for a closed one`);
        for (const o of [p.open, ...boxList(p).map(b => b.open)]) if (o && !String(o.category || '').trim()) out.push(`${at}: an open list needs a category ("any valid …")`);
        if ((p.mps || []).some(m => m.id === OTHER)) out.push(`${at}: "${OTHER}" is kept for answers the examiner accepts on an open list`);
        else if (p.mps.length < maxMarks(p) / (p.kind === 'explain' ? (p.per || 2) : 1)) out.push(`${at}: fewer mark points than marks`);
        for (const m of p.mps || []) {
          if (!m.accept?.length) out.push(`${at} ${m.id}: no accept rules`);
          if (p.kind === 'explain' && (p.per || 2) > 1 && !m.exp?.length) out.push(`${at} ${m.id}: needs expansions (exp)`);
          for (const [x, where] of [[m, m.id], ...(m.exp || []).map((e, k) => [e, `${m.id}.${k}`])]) {
            const bold = boldRuns(x.text).length;
            if (bold && !x.key?.length) out.push(`${at} ${where}: the scheme's bold words need key rules (the concept must be in the answer)`);
            if (!bold && x.key?.length) out.push(`${at} ${where}: key rules but no **bold** words in the text: key is only for the scheme's bold`);
          }
        }
        for (const r of p.refuse || []) {
          if (!r.src) out.push(`${at}: refusal "${r.m}" needs src (the scheme line, or 'ours')`);
          if (r.ann && !['NE', 'TV'].includes(r.ann)) out.push(`${at}: refusal "${r.m}" ann must be NE, TV or none`);
          if (r.ann && r.src === 'ours') out.push(`${at}: refusal "${r.m}" is ours, so it can't carry the examiner's ${r.ann}`);
          if (r.ann && r.src && r.src !== 'ours' && !r.src.includes(r.ann)) out.push(`${at}: refusal "${r.m}" is ${r.ann}, but its src doesn't say ${r.ann}`);
        }
      }
      if (p.kind === 'pairs') {
        const reasons = p.pairs.map(x => squash(x.reason));
        if (new Set(reasons).size !== reasons.length) out.push(`${at}: two points share a reason`);
        if (!p.decoys?.length) out.push(`${at}: needs decoys (reasons that don't follow from any point)`);
        if ((p.decoys || []).some(d => reasons.includes(squash(d)))) out.push(`${at}: a decoy is also a right reason`);
      }
      if (isWarm(q) && !p.card?.body) out.push(`${at}: a warm-up part needs a knowledge card`);
      if (p.card?.trap && p.card.trapSrc !== 'ours' && !TRAP_SRC.test(p.card.trapSrc || '')) out.push(`${at}: the card's trap needs trapSrc: 'ER 2024/01 Q6b' (examiners' report row), 'MS 2024/01 Q6b' (scheme guidance) or 'ours'`);
      if (isWarm(q) && !p.feeds?.length) out.push(`${at}: a warm-up part must name the questions it feeds`);
      if (p.kind === 'marker') {
        const mids = p.mps.map(m => m.id);
        for (const a of p.award) if (!mids.includes(a)) out.push(`${at}: award ${a} is not a mark point`);
        for (const m of p.mps) if (!p.why?.[m.id]) out.push(`${at}: no examiner reason (why) for ${m.id}`);
        for (const m of p.mps) {
          const ls = markerLines(m);
          if (!ls.length || ls.some(l => !Number.isInteger(l) || l < 1 || l > p.scheme.length)) out.push(`${at}: ${m.id} needs line: the scheme line (1–${p.scheme.length}) that earns or refuses it`);
        }
      }
      if (p.kind === 'slips') {
        if (!p.parts.some(s => s.fix)) out.push(`${at}: no slips`);
        for (const s of p.parts) {
          id(s.id, at);
          if (s.fix && !s.fix.opts.some(o => o[0] === s.fix.a)) out.push(`${at} ${s.id}: fix answer is not an option`);
        }
      }
    }
  }
  // Coverage: every core question part is fed by a warm-up card in its own chunk or an earlier one, so no
  // question needs knowledge the lesson hasn't given back first.
  const order = [...new Set(qs.map(q => q.chunk))];
  const at = id => order.indexOf(qs.find(q => q.parts.some(p => p.id === id))?.chunk);
  const all = new Set(qs.flatMap(q => q.parts.map(p => p.id)));
  if (qs.some(isWarm)) {
    for (const q of coreQuestions(qs).filter(q => !isWarm(q))) for (const p of q.parts) {
      const ok = feedersOf(qs, p.id).some(w => at(w.id) <= at(p.id));
      if (!ok) out.push(`${q.id} ${p.id}: no warm-up card in this chunk or an earlier one feeds it`);
    }
    for (const w of qs.filter(isWarm).flatMap(q => q.parts)) for (const f of w.feeds || []) if (!all.has(f)) out.push(`${w.id}: feeds ${f}, which is not a part`);
  }
  // Open lists ("e.g."): each may need the examiner (an automatic check), so a tab holds at most MAX_OPEN_PER_CHUNK.
  const openIn = {};
  for (const q of qs) for (const p of q.parts || []) if (isOpenPart(p)) openIn[q.chunk ?? ''] = (openIn[q.chunk ?? ''] || 0) + 1;
  for (const [c, n] of Object.entries(openIn)) if (n > MAX_OPEN_PER_CHUNK) out.push(`${c || 'the page'}: ${n} open-list parts ("e.g."), at most ${MAX_OPEN_PER_CHUNK} a tab: make one closed, or move it`);
  if (examShare(qs) < 0.5) out.push(`exam-style questions are ${Math.round(examShare(qs) * 100)}% of the marks: the series needs at least 50%`);
  return out;
}

// ── Spec-area colour (spec-colours.css) ─────────────────────────────────────
// A page's PAPER.area → the keys for its accent: '1.3a' → { spec: '1.3' }; a revisit of two areas, '1.1 + 1.2a',
// → { spec: '1.1', spec2: '1.2' } (a two-colour band); 'skills' for a skills hour; anything else (a mini paper,
// Your reds) → no area, the page's own neutral accent.
export function specOf(area) {
  if (String(area || '').trim() === 'skills') return { spec: 'skills', spec2: '' };
  const found = [...new Set(String(area || '').match(/(?<![\d.])[12]\.[1-6](?!\d)/g) || [])];
  return { spec: found[0] || '', spec2: found[1] || '' };
}
