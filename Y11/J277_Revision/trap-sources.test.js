// Every knowledge-card trap says where it comes from (trapSrc), and an examiners' report citation ('ER 2024/01 Q6b')
// must be a row of _teacher/j277-mark-schemes/examiner_report_tags.csv, so a trap never claims evidence it hasn't got.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { TRAP_SRC } from './exam-room-marking.js';
import { SERIES } from './series.js';

const csv = readFileSync(new URL('../../_teacher/j277-mark-schemes/examiner_report_tags.csv', import.meta.url), 'utf8');
const ROWS = new Set(csv.split(/\r?\n/).slice(1).filter(Boolean).map(l => l.split(',').slice(0, 3).join(',')));

function traps(node, out = []) {
  if (Array.isArray(node)) node.forEach(n => traps(n, out));
  else if (node && typeof node === 'object') {
    if (typeof node.trap === 'string') out.push(node);
    Object.values(node).forEach(n => traps(n, out));
  }
  return out;
}

const sources = [...SERIES.map(f => [f, `./${f}/checkers.js`]), ['template', '../../_templates/J277_Revision_checkers.js']];

test.each(sources)('%s: every trap cites a source that exists', async (_, path) => {
  const mod = await import(path);
  const found = traps(mod.CHUNKS);
  expect(found.length).toBeGreaterThan(0);
  for (const c of found) {
    expect(c.trapSrc, c.trap).toBeTruthy();
    if (c.trapSrc === 'ours') continue;
    const m = TRAP_SRC.exec(c.trapSrc);
    expect(m, c.trapSrc).toBeTruthy();
    if (m[1] !== 'ER') continue;
    const row = `${m[2]},${Number(m[3])},${m[4]}`;
    expect(ROWS.has(row), `${c.trapSrc} is not a row of examiner_report_tags.csv`).toBe(true);
  }
});
