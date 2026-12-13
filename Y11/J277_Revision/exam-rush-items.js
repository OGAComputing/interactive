// exam-rush-items.js — the questions and scoring of Exam Rush, the J277 revision pages' early-finisher game
// (pure: no DOM; tested by exam-rush-items.test.js). exam-rush.js draws and runs it.
//
// Every question is a 1-mark exam item that marks instantly and exactly, taken from a lesson's own data:
//   tick (one box)  → the stem and its options          grid row   → "Star or Mesh?" and the row
//   gaps (one gap)  → its sentence, the bank as choices  pairs      → the point, its reason among the others
//   table text cell → the row and the column's answers
// plus the lesson's own extra quick-fire items: export const RUSH = [{ q, a, wrong: [..], lead?, spec }].
// Open answers, the marker and the slips never come into the game.

import { gapsOf, seededRandom, shuffled } from './exam-room-marking.js';

const plain = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const same = (a, b) => plain(a).toLowerCase() === plain(b).toLowerCase();
const specOf = p => [].concat(p.spec || [])[0] || '';
const firstAlt = a => String(a).split('|')[0];

// "Tick (✓) one box to identify the…" → "Identify the…" (the paper's wording for one box, as a question).
export const tickPrompt = stem => stem
  .replace(/\s*Tick \(✓\)\s*(?:<b>)?one(?:<\/b>)? box to (\w)/, (_, c) => ' ' + c.toUpperCase())
  .replace(/^\s+/, '');

// The sentence that holds gap g, with the other gaps filled in and gap g as a blank.
export function gapSentence(text, g) {
  let n = 0;
  const marked = text.replace(/\[\[([^\]]+)\]\]/g, (_, alts) => (n++ === g ? '\u0000' : firstAlt(alts)));
  const sentences = marked.split(/(?<=[.!?])\s+/);
  return sentences.find(s => s.includes('\u0000')).replace('\u0000', '<span class="xr-rush-blank" aria-label="blank">______</span>');
}

const pickWrong = (pool, right, n, rnd) => {
  const out = [];
  for (const w of shuffled(pool, rnd)) {
    if (out.length >= n) break;
    if (!right.some(r => same(r, w)) && !out.some(o => same(o, w))) out.push(w);
  }
  return out;
};

// All the game's items from one lesson's data. area names the lesson (shown on each card).
// Each item: { id, area, spec, lead, q, options: [right, ...wrong] } (the page shuffles the options).
export function rushItems({ CHUNKS = [], RUSH = [], SPEC = {}, PAPER = {} }, area = PAPER.title || '') {
  const rnd = seededRandom('rush|' + area);
  const items = [];
  const add = (id, p, lead, q, right, wrong) => {
    const options = [right, ...wrong];
    if (options.length < 2) return;
    items.push({ id, area, spec: SPEC[specOf(p)] || '', lead, q, options });
  };
  const parts = CHUNKS.flatMap(c => [...(c.warmup || []), ...c.questions.flatMap(q => q.parts)]);
  for (const p of parts) {
    if (p.rush === false) continue;
    if (p.kind === 'tick' && !Array.isArray(p.a)) {
      const right = p.opts.find(o => o[0] === p.a)[1];
      add(p.id, p, '', tickPrompt(p.stem), right, p.opts.filter(o => o[0] !== p.a).map(o => o[1]).slice(0, 3));
    } else if (p.kind === 'grid') {
      for (const r of p.rows) {
        if (Array.isArray(r.a)) continue;
        add(r.id, p, `${p.cols.join(' or ')}?`, r.text, p.cols[r.a], p.cols.filter((_, k) => k !== r.a));
      }
    } else if (p.kind === 'gaps') {
      gapsOf(p.text).forEach((alts, g) => {
        const right = p.bank.find(w => alts.some(a => same(a, w))) || alts[0];
        add(`${p.id}_g${g}`, p, 'Which word fills the gap?', gapSentence(p.text, g), right, pickWrong(p.bank, alts, 3, rnd));
      });
    } else if (p.kind === 'pairs') {
      const lead = p.pick ? `${p.pick.replace(/^Pick an? /, 'Which ').replace(/^./, c => c.toUpperCase())}?` : 'Which reason follows?';
      p.pairs.forEach((x, g) => {
        // The decoys only, when there are any: out of the matching, another point's reason can fit too.
        const others = p.decoys?.length ? p.decoys : p.pairs.filter((_, k) => k !== g).map(y => y.reason);
        add(`${p.id}_g${g}`, p, lead, x.point, x.reason, pickWrong(others, [x.reason], 3, rnd));
      });
    } else if (p.kind === 'table') {
      p.rows.forEach((row, r) => row.forEach((c, k) => {
        if (!c || typeof c !== 'object' || typeof c.a !== 'string') return;
        const label = row.filter(x => typeof x === 'string').join(' · ');
        const column = p.rows.map(rr => rr[k]).filter(x => x && typeof x === 'object' && typeof x.a === 'string' && x !== c).map(x => firstAlt(x.a));
        add(`${p.id}_r${r}c${k}`, p, `${p.head[k]}?`, label, firstAlt(c.a), pickWrong(column, c.a.split('|'), 3, rnd));
      }));
    }
  }
  RUSH.forEach((x, i) => items.push({ id: x.id || `rush${i + 1}`, area, spec: SPEC[x.spec] || '', lead: x.lead || '', q: x.q, options: [x.a, ...x.wrong] }));
  return items;
}

// Problems with a lesson's items (for its checkers.test.js): every item needs 2–4 different options.
export function rushProblems(items) {
  const out = [];
  for (const it of items) {
    if (it.options.length < 2 || it.options.length > 4) out.push(`${it.id}: ${it.options.length} options (needs 2–4)`);
    const seen = new Set(it.options.map(o => plain(o).toLowerCase()));
    if (seen.size !== it.options.length) out.push(`${it.id}: two options are the same`);
    if (!plain(it.q)) out.push(`${it.id}: no question`);
  }
  const ids = items.map(i => i.id);
  ids.filter((id, k) => ids.indexOf(id) !== k).forEach(id => out.push(`${id}: id used twice`));
  return out;
}

// The run: question i of a run with this seed. Rounds of this lesson's items (each once, shuffled) with about
// a third as many from earlier lessons mixed in, so later lessons keep revising earlier ones.
export function makeOrder(current, earlier, seed) {
  const list = [];
  let round = 0;
  return i => {
    while (list.length <= i) {
      const rnd = seededRandom(`${seed}|${round++}`);
      const extra = shuffled(earlier, rnd).slice(0, Math.ceil(current.length / 3));
      const next = shuffled([...current, ...extra], rnd);
      if (list.length && next.length > 1 && next[0] === list[list.length - 1]) next.push(next.shift());
      list.push(...next);
    }
    return list[i];
  };
}
// The options in the order shown: shuffled for this run and question.
export const shownOptions = (item, seed, i) => shuffled(item.options.map((text, k) => ({ text, ok: k === 0 })), seededRandom(`${seed}|opt|${i}`));

// ── Timing and scoring (as Data Rush: 3 lives, a streak multiplier, speed points) ──────────
export const LIVES = 3;
const words = s => plain(s).split(' ').filter(Boolean).length;
// Seconds for question i: enough to read it (about 4 words a second, 7–20 s), less as the run goes on.
export function itemTime(item, i) {
  const read = words(item.lead) + words(item.q) + item.options.reduce((n, o) => n + words(o), 0);
  const base = Math.max(7, Math.min(20, Math.round(4 + read / 4)));
  return Math.max(5, Math.round(base * Math.max(0.6, 1 - 0.05 * Math.floor(i / 5))));
}
export function multiplier(streak) {
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}
// 100 for a right answer plus up to 100 for speed, times the streak multiplier (the streak including this one).
export const points = (secondsLeft, limit, streak) => (100 + Math.round(100 * Math.max(0, Math.min(1, secondsLeft / limit)))) * multiplier(streak);

export const RANKS = [[0, 'Candidate'], [1000, 'Marker'], [3000, 'Senior marker'], [6000, 'Team leader'], [12000, 'Principal examiner'], [25000, 'Chief examiner'], [50000, 'Chair of examiners']];
export function rankFor(score) {
  let r = RANKS[0][1];
  for (const [min, name] of RANKS) if (score >= min) r = name;
  return r;
}
export const nextRank = score => RANKS.find(([min]) => min > score) || null;
