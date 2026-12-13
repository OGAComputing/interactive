// mark-schemes.mjs — writes mark-schemes.json: the mark schemes of every part students can flag
// ("I think this deserves a mark"), from the lessons in series.js. The flag's web app
// (_teacher/mark-flag/Code.gs) reads this published file, never a scheme sent by a student's page.
//
//   node Y11/J277_Revision/mark-schemes.mjs      (after changing a lesson's open questions)
//
// mark-schemes.test.js fails when the file is out of date.

import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { boxList, flaggable, maxMarks, openFor, sheetsOf } from './exam-room-marking.js';
import { SERIES } from './series.js';

const plain = s => String(s ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// One part → what the examiner needs: the question, the answer spaces, and the mark scheme.
export function schemeOf(p, q, paper = {}) {
  const list = boxList(p);
  return {
    kind: p.kind,
    // For the web app's cost tracking: the lesson's spec area (1.3a) and the part's spec topics.
    spec: String(paper.area || ''),
    topics: [].concat(p.spec || []),
    // The area (tab) the part is in: the web app counts lost flags per area.
    area: q.chunk,
    question: plain(p.stem),
    context: plain(q.context || ''),
    marks: maxMarks(p),
    perBox: p.kind === 'explain' ? (p.per || 2) : (p.perBox || 1),
    // open: the scheme's points are examples ("e.g."), and any valid answer of the category earns.
    boxes: list.map(b => { const o = openFor(p, b); return { label: plain(b.label), ...(b.only ? { only: b.only } : {}), ...(o ? { open: { category: o.category, fit: o.fit || '' } } : {}) }; }),
    // Mark point text keeps OCR's **bold** (concept needed) and __underlined__ (exact words) markup.
    mps: p.mps.map(m => ({ id: m.id, text: plain(m.text), ...(m.exp?.length ? { exp: m.exp.map(e => plain(e.text)) } : {}) })),
    // Only the scheme's own refusals, with the line they come from: never our hints ('ours').
    refuse: (p.refuse || []).filter(r => r.src && r.src !== 'ours')
      .map(r => ({ ann: r.ann || 'do not accept', why: plain(r.why), src: plain(r.src) })),
  };
}

export async function buildSchemes() {
  const here = new URL('./', import.meta.url);
  const out = {};
  for (const folder of SERIES) {
    const data = await import(new URL(`./${folder}/checkers.js`, here));
    const page = readdirSync(new URL(`./${folder}/`, here)).find(f => f.endsWith('.html'));
    const parts = {};
    for (const q of sheetsOf(data.CHUNKS)) for (const p of q.parts) if (flaggable(p)) parts[p.id] = schemeOf(p, q, data.PAPER);
    out[folder] = { page: `Y11/J277_Revision/${folder}/${page}`, title: data.PAPER.title, parts };
  }
  return out;
}
export const FILE = fileURLToPath(new URL('./mark-schemes.json', import.meta.url));
export const render = schemes => JSON.stringify(schemes, null, 1) + '\n';

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  writeFileSync(FILE, render(await buildSchemes()));
  console.log('Wrote', FILE);
}
