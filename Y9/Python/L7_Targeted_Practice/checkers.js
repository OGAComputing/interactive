// Y9 Python L7 — Targeted Practice: pure functions (no DOM), tested by checkers.test.js.
// The lesson page isn't built yet (/new-chapter); it imports L6's SECTIONS and Station Zero
// predicates from ../L6_Assessment/checkers.js (MTP, Lesson 7).

// ── Your place in the school (planned 2026-11-30) ───────────────────────────
// After the assessment, each student sees one results card. A student in the top half of
// everyone at their school who has sat the test sees their band (top 10%, top quarter, top
// half). Everyone else sees their strongest section, in a card of the same look and size, so
// nobody's screen shows they were left out. No exact percentile is ever shown.
//
// bands: Classroom.cohortBands(work, version) → { top10, top25, top50 } (scores on the version
// the student sat), or null: too few sittings yet, the teacher posted the page with
// &cohort=off, or anything failed. Then everyone gets the strongest-section card.

export const ASSESSMENT_WORK = 'Y9/Python/L6_Assessment/1_Python_Assessment.html';

// Until a version has 60 sittings at the school, the collector answers with the data owner's
// estimate (the Sheet's Estimate tab), marked provisional: true. The numbers are kept out of
// this public code on purpose (DPIA R11).

const BANDS = [
  { band: 'top10', title: 'Top 10%',     text: 'Your score is in the top 10% of everyone at your school who has sat this test.' },
  { band: 'top25', title: 'Top quarter', text: 'Your score is in the top quarter of everyone at your school who has sat this test.' },
  { band: 'top50', title: 'Top half',    text: 'Your score is in the top half of everyone at your school who has sat this test.' },
];

// The band a score is in, or null (below the top half, or no usable bands).
export function bandOf(pct, bands) {
  if (!bands || !Number.isFinite(pct)) return null;
  if (![bands.top10, bands.top25, bands.top50].every(Number.isFinite)) return null;
  return BANDS.find(b => pct >= bands[b.band])?.band || null;
}

// The section with the highest share of its marks (the first, on a tie). Bonus sections and
// sections with no marks available are left out. sections: L6's summarise(...).sections, as
// saved by submitResults; labels: L6's SECTIONS.
export function strongestSection(sections, labels) {
  let best = null;
  for (const s of labels || []) {
    const r = sections?.[s.id];
    if (s.bonus || !r || !(r.max > 0) || !(r.earned > 0)) continue;
    if (!best || r.earned / r.max > best.earned / best.max) best = { id: s.id, label: s.label, earned: r.earned, max: r.max };
  }
  return best;
}

// result: L6's saved summary { pct, sections } → { kind: 'band', band, title, text } or
// { kind: 'strength', title, text }. Always a card, never nothing.
export function cohortMessage(result, bands, labels) {
  const band = bandOf(Number(result?.pct), bands);
  if (band) {
    const b = BANDS.find(x => x.band === band);
    return { kind: 'band', band, title: b.title, text: b.text };
  }
  const s = strongestSection(result?.sections, labels);
  if (s) {
    return { kind: 'strength', title: `Strongest: ${s.label}`,
      text: `You got ${s.earned} of ${s.max} marks in ${s.label}, your best section.` };
  }
  return { kind: 'strength', title: 'Your practice today',
    text: 'Today starts with the topics where you can gain the most marks.' };
}
