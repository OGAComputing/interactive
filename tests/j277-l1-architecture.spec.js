// UI wiring of the Y11 J277 L1 page (1.1 Systems architecture). The engine's UI is covered by
// j277-revision.spec.js on the 1.3a page and the marking by L1's checkers.test.js: this only checks that
// the lesson's own data draws, opens and marks on its page.
import { test, expect } from '@playwright/test';
import { CHUNKS } from '../Y11/J277_Revision/L1_Systems_Architecture/checkers.js';
import * as M from '../Y11/J277_Revision/exam-room-marking.js';

const URL = '/Y11/J277_Revision/L1_Systems_Architecture/1_Systems_Architecture.html';
const KEY = 'y11_j277_l1_architecture';
const SHEETS = M.sheetsOf(CHUNKS);

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('draws the 1.1 lesson: its colour, title, a tab per chunk plus Spec check', async ({ page }) => {
  await expect(page.locator('body')).toHaveAttribute('data-spec', '1.1');
  await expect(page.locator('#xr-code')).toHaveText('J277/01 · 1.1.1–1.1.3');
  await expect(page.locator('#xr-title')).toContainText('Systems architecture');
  for (const c of CHUNKS) await expect(page.locator('#tab-bar')).toContainText(c.title);
  await expect(page.locator('[data-sheet="q2"]')).toBeHidden();
});

test('the CPU warm-ups open the exam questions, and a register purpose is marked like the scheme', async ({ page }) => {
  const st = { seed: 'test', answers: {}, best: {}, first: {}, mastery: {}, full: {}, stale: {}, checks: {}, coolUntil: {}, unlocked: [], cardsOpen: {} };
  for (const q of SHEETS.filter(q => M.isWarm(q) && q.chunk === 'cpu')) for (const p of q.parts) {
    const m = M.maxMarks(p);
    Object.assign(st.best, { [p.id]: m }); st.first[p.id] = m; st.mastery[p.id] = m; st.full[p.id] = true; st.stale[p.id] = true; st.checks[p.id] = 1;
  }
  await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [KEY, st]);
  await page.reload();
  await expect(page.locator('[data-sheet="q2"]')).toBeVisible();
  await page.locator('#q2b_b0').fill('It fetches the next instruction');
  await page.locator('#q2b_b1').fill('It stores the data fetched from memory');
  await page.locator('#check-q2b').click();
  await expect(page.locator('#got-q2b')).toHaveText('1');
  await expect(page.locator('#nt-q2b_b0')).toContainText('That is an action, not a purpose');
});

test('words can be dragged into a gap, and from one gap to another', async ({ page }) => {
  const word = page.locator('#ans-w1a .xr-word[data-word="fetched"]');
  const gap0 = page.locator('[data-gap="w1a_g0"]'), gap1 = page.locator('[data-gap="w1a_g1"]');
  const drag = async (from, to) => {
    const a = await from.boundingBox(), b = await to.boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(a.x + a.width / 2 + 20, a.y + a.height / 2 + 20, { steps: 3 });
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 });
    await page.mouse.up();
  };
  await drag(word, gap0);
  await expect(gap0).toHaveText('fetched');
  await expect(word).toHaveClass(/used/);
  await drag(gap0, gap1);
  await expect(gap0).toHaveText('');
  await expect(gap1).toHaveText('fetched');
  // a plain click still picks a word up
  await page.locator('#ans-w1a .xr-word[data-word="decodes"]').click();
  await gap0.click();
  await expect(gap0).toHaveText('decodes');
});
