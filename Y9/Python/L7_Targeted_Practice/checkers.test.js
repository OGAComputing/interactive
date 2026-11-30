import { describe, it, expect } from 'vitest';
import { bandOf, strongestSection, cohortMessage, ASSESSMENT_WORK } from './checkers.js';
import { SECTIONS } from '../L6_Assessment/checkers.js';
import { existsSync } from 'node:fs';

const bands = { top10: 80, top25: 66.5, top50: 48 };
const sections = (over = {}) => ({
  errors: { earned: 3, max: 5 }, sequence: { earned: 6, max: 12 }, selection: { earned: 7, max: 7 },
  while: { earned: 2, max: 8 }, for: { earned: 0, max: 8 }, functions: { earned: 4, max: 8 },
  ext: { earned: 3, max: 8 }, ...over,
});

describe('bands', () => {
  it('puts a score in the highest band it reaches, from the cut-off up', () => {
    expect(bandOf(80, bands)).toBe('top10');
    expect(bandOf(79, bands)).toBe('top25');
    expect(bandOf(66.5, bands)).toBe('top25');
    expect(bandOf(48, bands)).toBe('top50');
  });
  it('gives no band below the top half, or without usable bands', () => {
    expect(bandOf(47, bands)).toBeNull();
    expect(bandOf(90, null)).toBeNull();
    expect(bandOf(90, { top10: 80, top25: NaN, top50: 48 })).toBeNull();
    expect(bandOf(NaN, bands)).toBeNull();
  });
});

describe('strongest section', () => {
  it('picks the best share of marks, never the bonus', () => {
    expect(strongestSection(sections(), SECTIONS)).toMatchObject({ id: 'selection', earned: 7, max: 7 });
    expect(strongestSection(sections({ selection: { earned: 0, max: 7 }, ext: { earned: 8, max: 8 } }), SECTIONS).id).toBe('errors');
  });
  it('takes the first on a tie and skips sections with nothing scored', () => {
    const none = Object.fromEntries(SECTIONS.map(s => [s.id, { earned: 0, max: 8 }]));
    expect(strongestSection({ ...none, while: { earned: 4, max: 8 }, for: { earned: 4, max: 8 } }, SECTIONS).id).toBe('while');
    expect(strongestSection(none, SECTIONS)).toBeNull();
  });
});

describe('the results card', () => {
  it('shows the band to the top half', () => {
    expect(cohortMessage({ pct: 85, sections: sections() }, bands, SECTIONS)).toMatchObject({ kind: 'band', title: 'Top 10%' });
    expect(cohortMessage({ pct: 50, sections: sections() }, bands, SECTIONS)).toMatchObject({ kind: 'band', title: 'Top half' });
  });
  it('shows everyone else their strongest section, never a rank', () => {
    const m = cohortMessage({ pct: 30, sections: sections() }, bands, SECTIONS);
    expect(m).toEqual({ kind: 'strength', title: 'Strongest: Selection', text: 'You got 7 of 7 marks in Selection, your best section.' });
    expect(JSON.stringify(m)).not.toMatch(/%|half|quarter|bottom|percentile/i);
  });
  it('shows the strongest section to everyone when there are no bands', () => {
    expect(cohortMessage({ pct: 95, sections: sections() }, null, SECTIONS).kind).toBe('strength');
  });
  it('always gives a card, even with nothing scored or no saved result', () => {
    expect(cohortMessage(null, null, SECTIONS).title).toBe('Your practice today');
  });
  it('names the real assessment page', () => {
    expect(existsSync(new URL('../../../' + ASSESSMENT_WORK, import.meta.url))).toBe(true);
  });
});
