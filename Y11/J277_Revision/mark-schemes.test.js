// mark-schemes.json must match the lessons: the flag's web app reads it, never a page's own copy.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { FILE, buildSchemes, render } from './mark-schemes.mjs';

test('mark-schemes.json is up to date (run: node Y11/J277_Revision/mark-schemes.mjs)', async () => {
  expect(readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n')).toBe(render(await buildSchemes()));
});

test('only written answers are in it, each with its mark points and answer spaces', async () => {
  const s = await buildSchemes();
  const l4 = s.L4_Networks_and_Topologies;
  expect(l4.page).toBe('Y11/J277_Revision/L4_Networks_and_Topologies/1_Networks_and_Topologies.html');
  expect(Object.values(l4.parts).every(p => ['short', 'explain'].includes(p.kind))).toBe(true);
  expect(l4.parts.q1b).toBeUndefined();
  expect(l4.parts.q3a.boxes.map(b => b.label)).toEqual(['Benefit', 'Drawback']);
  // Only the scheme's own refusals, with their source line: never our hints.
  expect(l4.parts.q1a.refuse).toEqual([]);
  expect(l4.parts.q3a.refuse[0]).toEqual({ ann: 'NE', why: expect.stringMatching(/Faster/), src: expect.stringMatching(/^2024\/01 Q2\(c\)\(ii\)/) });
  expect(l4.parts.q3b.refuse[0].ann).toBe('do not accept');
  // OCR's bold stays in the mark point text, so the examiner knows the concept is needed.
  expect(l4.parts.q3a.mps.find(m => m.id === 'cable').text).toMatch(/\*\*cables\*\*/);
  expect(l4.parts.q5a.mps[0].exp.length).toBeGreaterThan(0);
});
