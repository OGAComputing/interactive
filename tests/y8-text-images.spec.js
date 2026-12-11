import { test, expect } from '@playwright/test';
import { expectPageTitle, expectNoClassroomBanner, recordLiveCalls, lastLiveCall } from './helpers/activityHelpers.js';
import {
  ladderQuestion, LADDERS, rowCodes, PLENARY_POOL, drawPlenary, RUSH,
} from '../Y8/Data_Representation/L5_Text_And_Images/checkers.js';
import { itemAnswer } from '../Y8/Data_Representation/data-rush-questions.js';
import { startRush, answerRush } from './helpers/rushHelpers.js';

const URL = '/Y8/Data_Representation/L5_Text_And_Images/1_Text_And_Images.html';
const KEY = 'y8_datarep_l5_text_images';

const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
async function patch(page, fn) {
  await page.evaluate(([k, src]) => {
    const s = JSON.parse(localStorage.getItem(k));
    new Function('s', src)(s);
    localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, `(${fn})(s)`]);
  await page.reload();
}
async function openTab(page, i) {
  await page.locator(`.tab[data-idx="${i}"]`).click();
  await expect(page.locator(`#panel-${i}`)).toHaveClass(/active/);
}
async function currentQ(page, i) {
  const s = await saved(page), st = s.ld[i];
  return ladderQuestion(i, st.step, s.seed, LADDERS[i][st.step].keep ? (st.round || 0) : st.retry);
}
async function flipTo(page, i, k, want) {
  const b = page.locator(`#qc-${i} [data-action="flip"][data-k="${k}"]`);
  if ((await b.textContent()).trim() !== want) await b.click();
  await expect(b).toHaveText(want);
}
async function place(page, i, kind, value, key) {
  await page.locator(`#area-${i} .chip[data-kind="${kind}"][data-chip="${value}"]`).click();
  await page.locator(`#area-${i} .drop[data-drop="${key}"]`).click();
}
async function fillLadder(page, i) {
  const q = await currentQ(page, i);
  for (const [k, [a]] of Object.entries(q.want)) await page.locator(`#qc-${i} [data-txt="${k}"]`).fill(a);
  if (q.kind === 'flip') for (const [y, r] of rowCodes(q).entries()) for (const [x, code] of r.entries()) for (const [b, v] of [...code].entries()) await flipTo(page, i, `${y}_${x}_${b}`, v);
  if (q.kind === 'mix') for (const [c, on] of q.target.rgb.entries()) for (let b = 0; b < 8; b++) await flipTo(page, i, `${c}_${b}`, String(on));
  if (q.kind === 'paint') {
    for (const { col } of q.colkey) {
      await page.locator(`#qc-${i} .brush[data-k="${col}"]`).click();
      for (const [y, r] of q.grid.entries()) for (const [x, c] of r.entries()) if (c === col) await page.locator(`#qc-${i} [data-px="${y}_${x}"]`).click();
    }
  }
  const kind = k => (q.kind === 'effect' ? (k[0] === 'q' ? 'quality' : 'size') : q.kind === 'order' ? 'order' : 'word');
  for (const [k, a] of Object.entries(q.slots || {})) await place(page, i, kind(k), a, k);
  await page.locator(`#check-${i}`).click();
}
async function waitForNext(page, i, head) {
  await expect(async () => {
    const done = await page.locator(`#area-${i} .cp-done`).count();
    expect(done > 0 || await page.locator(`#area-${i} .step-head span`).first().textContent() !== head).toBe(true);
  }).toPass({ timeout: 6000 });
}
async function passLadder(page, i) {
  await openTab(page, i);
  while (!await page.locator(`#area-${i} .cp-done`).count()) {
    const head = await page.locator(`#area-${i} .step-head span`).first().textContent();
    await fillLadder(page, i);
    await expect(page.locator(`#msg-${i}`)).toHaveClass(/good/);
    await waitForNext(page, i, head);
  }
}

test('loads with seven tabs (Pixel Lab hidden), the later tasks locked, no external resources and no errors', async ({ page }) => {
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1')) external.push(r.url()); });
  await page.goto(URL);
  await expectPageTitle(page, /Text and Images/);
  await expectNoClassroomBanner(page);
  await expect(page.locator('.tab:visible')).toHaveCount(7);
  for (const i of [2, 3, 4, 5, 6]) await expect(page.locator(`#lock-${i}`)).toBeVisible();
  await page.locator('#panel-0 .goal .gl', { hasText: 'ASCII' }).hover();
  await expect(page.locator('#gl-tip')).toContainText('every character');
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('the whole lesson first time: gold, and the locks open in order', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto(URL);
  for (const i of [0, 1, 2, 3, 4]) await passLadder(page, i);
  await openTab(page, 5);
  while (!await page.locator('#area-5 .cp-done').count()) {
    const s = await saved(page);
    const item = drawPlenary(s.seed, s.cp.attempt)[s.cp.pos];
    const head = await page.locator('#area-5 .step-head span').first().textContent();
    if (item.type === 'mcq') await page.locator(`#qc-5 .cp-opt[data-k="${PLENARY_POOL.find(x => x.id === item.id).a}"]`).click();
    else { await page.locator('#qc-5 [data-txt="a"]').fill(itemAnswer(item)); await page.locator('#check-5').click(); }
    await expect(page.locator('#msg-5')).toHaveClass(/good/);
    await waitForNext(page, 5, head);
  }
  await expect(page.locator('#done-banner')).toHaveClass(/gold/);
  await expect(page.locator('#lock-6')).toBeHidden();
  const s = await saved(page);
  expect(s.firstAttempt.every(Boolean)).toBe(true);
});

test('flipping a bit changes the picture straight away; a wrong picture keeps the bits and shows the wrong pixels', async ({ page }) => {
  await page.goto(URL);
  await openTab(page, 1);
  const q = await currentQ(page, 1);
  const [y, x] = [0, 1];
  const pixel = page.locator(`#qc-1 [data-part="p${y}_${x}"]`);
  await expect(pixel).toHaveText('W');
  await page.locator(`#qc-1 [data-k="${y}_${x}_0"]`).click();
  await expect(pixel).toHaveText(q.colkey[1].col);
  await page.locator('#check-1').click();
  await expect(page.locator('#qc-1 .px.is-wrong').first()).toBeVisible();
  expect((await saved(page)).firstAttempt[1]).toBe(false);
  await page.locator('#msg-1 button').click({ timeout: 9000 });
  expect(await page.locator('#qc-1').getAttribute('data-key')).toBe(q.key);
  await expect(page.locator(`#qc-1 [data-k="${y}_${x}_0"]`)).toHaveText('1');
});

test('drawing from binary: press and drag paints several pixels, and the drawing is kept on reload', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1300 });
  await page.goto(URL);
  await patch(page, s => { s.ld[1] = { step: 2, retry: 0 }; s.tab = 1; });
  await page.locator('#qc-1 .brush').first().click();
  const a = await page.locator('#qc-1 [data-px="0_0"]').boundingBox(), b = await page.locator('#qc-1 [data-px="0_4"]').boundingBox();
  await page.mouse.move(a.x + 10, a.y + 10);
  await page.mouse.down();
  await page.mouse.move(b.x + 10, b.y + 10, { steps: 20 });
  await page.mouse.up();
  await expect(page.locator('#qc-1 .px.empty')).toHaveCount(20);
  await page.reload();
  await expect(page.locator('#qc-1 .px.empty')).toHaveCount(20);
});

test('Pixel Lab: typing binary changes the picture, tapping a pixel changes the binary, more bits is a bigger file', async ({ page }) => {
  await page.goto(URL);
  // An optional extra: no tab, no lock, until one Pixel Rush run is done.
  await patch(page, s => { s.completed = s.completed.map(() => true); s.tab = 7; });
  await expect(page.locator('.tab[data-idx="7"]')).toBeHidden();
  await expect(page.locator('#panel-0')).toHaveClass(/active/);
  await page.evaluate(() => localStorage.setItem('y8_datarep_l5_pixel_rush', JSON.stringify({ runs: 1 })));
  await page.reload();
  await openTab(page, 7);
  const row = page.locator('[data-lab="0"]');
  await row.fill('11111111');
  await expect(page.locator('[data-action="lab-px"][data-k="7"]')).toHaveText('B');
  await page.locator('[data-action="lab-px"][data-k="0"]').click();
  await expect(row).toHaveValue('0 1 1 1 1 1 1 1');
  await page.locator('[data-action="lab-depth"][data-k="3"]').click();
  await expect(row).toHaveValue('000 001 001 001 001 001 001 001');
  await expect(page.locator('#lab-size')).toContainText('192 bits');
  await page.reload();
  await expect(row).toHaveValue('000 001 001 001 001 001 001 001');
});

test('Pixel Rush: starts with this lesson and sends its best to the Live view', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.completed = s.completed.map(() => true); s.passed = [0, 1, 2, 3, 4, 5]; s.tab = 6; });
  await recordLiveCalls(page);
  const q = await startRush(page, RUSH.levels);
  // It opens with a picture: the marked row into binary, the key beside it.
  expect(q(0).type).toBe('pix');
  await expect(page.locator('#rush-show .ppic .pr.on')).toHaveCount(1);
  await expect(page.locator('#rush-show .pkey li')).toHaveCount(2 ** q(0).depth);
  await answerRush(page, q(0));
  expect(await lastLiveCall(page)).toMatchObject({ boardLabel: 'Pixel Rush' });
  await answerRush(page, q(1));
  await answerRush(page, q(2));
  // Then codes back into a picture: three picture buttons, one of them right.
  expect(q(3).type).toBe('pdec');
  await expect(page.locator('.rush-choice.pick .ppic')).toHaveCount(3);
  await answerRush(page, q(3), { right: false });
  await expect(page.locator('#verdict')).toContainText(`picture ${q(3).right}`);
});

test('capitals matter: a letter in the wrong case gets a reminder and another go, not a wrong answer', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.ld[0] = { step: 2, retry: 0 }; });
  const q = await currentQ(page, 0);
  await expect(page.locator('#qc-0')).toContainText('capitals matter');
  const flip = c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
  const k = q.chars.findIndex(c => c.toLowerCase() !== c.toUpperCase());
  for (const [key, [a]] of Object.entries(q.want)) await page.locator(`#qc-0 [data-txt="${key}"]`).fill(key === 'c' + k ? flip(a) : a);
  await page.locator('#check-0').click();
  await expect(page.locator('#msg-0')).toContainText('wrong case');
  await expect(page.locator(`#qc-0 [data-txt="c${k}"]`)).toHaveClass(/is-wrong/);
  expect((await saved(page)).firstAttempt[0]).toBe(true);
  await page.locator(`#qc-0 [data-txt="c${k}"]`).fill(q.chars[k]);
  await page.locator('#check-0').click();
  await expect(page.locator('#msg-0')).toHaveClass(/good/);
});

test('picture to binary (2 bits, required): the picture builds as the binary is typed', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.ld[1] = { step: 3, retry: 0 }; s.tab = 1; });
  const q = await currentQ(page, 1);
  expect(q.depth).toBe(2);
  await expect(page.locator('#area-1 .step-head')).toContainText('Step 4 of 4');
  await expect(page.locator('#pix-typed .px.empty')).toHaveCount(16);
  await page.locator('#qc-1 [data-txt="r0"]').pressSequentially(rowCodes(q)[0].slice(0, 2).join(''));
  await expect(page.locator('#pix-typed .px').first()).toHaveText(q.grid[0][0]);
  await expect(page.locator('#pix-typed .px.empty')).toHaveCount(14);
});

test('the rule: a 2 under every bit, the sum written out, and "3 × 2" gets its own hint', async ({ page }) => {
  await page.goto(URL);
  const at = LADDERS[2].findIndex(st => st.kind === 'colours');
  await patch(page, new Function('s', `s.completed[0] = s.completed[1] = true; s.tab = 2; s.ld[2] = { step: ${at}, retry: 0 };`));
  await expect(page.locator('#qc-2 .lad-row').nth(2).locator('.b2 .two')).toHaveText(['2', '2', '2']);
  await expect(page.locator('#qc-2 .lad-row').nth(2).locator('.sum')).toHaveText('2 × 2 × 2 =');
  const q = await currentQ(page, 2);
  const k = q.depths.findIndex(x => x > 2);
  for (const [key, [a]] of Object.entries(q.want)) await page.locator(`#qc-2 [data-txt="${key}"]`).fill(key === 'c' + k ? String(q.depths[k] * 2) : a);
  await page.locator('#check-2').click();
  await expect(page.locator('#msg-2')).toContainText(`not ${q.depths[k]} × 2`);
});

test('progress saved before the build-the-codes step was removed carries on at the same step', async ({ page }) => {
  await page.goto(URL);
  // old Task 3: depthplay, bitcount, build, colours, codes. A student on the old "codes" step (4) stays on it (now 3).
  await patch(page, s => { s.completed[0] = s.completed[1] = true; s.tab = 2; s.ld[2] = { step: 4, retry: 0 }; delete s.rule; });
  await expect(page.locator('#qc-2')).toHaveAttribute('data-kind', 'codes');
});

test('the first step sends a score, so the student joins the leaderboard; a reload after a last step still finishes the task', async ({ page }) => {
  await page.goto(URL);
  await page.evaluate(() => { window.__grades = []; window.Classroom.submitGrade = async pct => { window.__grades.push(pct); }; });
  await fillLadder(page, 0);
  await expect(page.locator('#msg-0')).toHaveClass(/good/);
  expect(await page.evaluate(() => window.__grades)).toEqual([3]);
  await patch(page, s => { s.ld[1] = { step: 4, retry: 0 }; });
  await expect(page.locator('#lock-2')).toBeHidden();
});
