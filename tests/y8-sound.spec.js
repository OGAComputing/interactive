import { test, expect } from '@playwright/test';
import { expectPageTitle, expectNoClassroomBanner, recordLiveCalls, lastLiveCall } from './helpers/activityHelpers.js';
import {
  ladderQuestion, LADDERS, PLENARY_POOL, drawPlenary, RUSH,
} from '../Y8/Data_Representation/L6_Sound/checkers.js';
import { itemAnswer } from '../Y8/Data_Representation/data-rush-questions.js';
import { startRush, answerRush } from './helpers/rushHelpers.js';

const URL = '/Y8/Data_Representation/L6_Sound/1_Sound.html';
const KEY = 'y8_datarep_l6_sound';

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
async function playAll(page, i) {
  const btns = page.locator(`#qc-${i} .snd[data-k]`);
  for (let k = 0; k < await btns.count(); k++) {
    await btns.nth(k).click();
    await expect(btns.nth(k)).toHaveClass(/played/);
  }
  await page.locator('#stop-sound').click();
}
async function place(page, i, kind, value, key) {
  await page.locator(`#area-${i} .chip[data-kind="${kind}"][data-chip="${value}"]`).click();
  await page.locator(`#area-${i} .drop[data-drop="${key}"]`).click();
}
const SLOT_KIND = { loud: 'wave', shape: 'wave', ratecount: 'ab', rank: 'rank', why: 'word' };
async function fillLadder(page, i) {
  const q = await currentQ(page, i);
  await playAll(page, i);
  for (const [k, [a]] of Object.entries(q.want)) await page.locator(`#qc-${i} [data-txt="${k}"]`).fill(a);
  if (q.kind === 'plot') for (const [k, v] of q.vals.entries()) if (!q.given.includes(k)) await page.locator(`#qc-${i} [data-action="plot"][data-k="${k}"][data-v="${v}"]`).click();
  if (q.kind === 'choose') await page.locator(`#qc-${i} [data-action="pick"][data-k="${q.slots.pick}"]`).click();
  else for (const [k, a] of Object.entries(q.slots || {})) {
    await place(page, i, q.kind === 'effect' ? (k[0] === 'q' ? 'quality' : 'size') : SLOT_KIND[q.kind], a, k);
  }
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

test('loads with seven tabs (Sound Lab hidden), the later tasks locked, no external resources and no errors', async ({ page }) => {
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1') && !r.url().startsWith('data:')) external.push(r.url()); });
  await page.goto(URL);
  await expectPageTitle(page, /Representing Sound/);
  await expectNoClassroomBanner(page);
  await expect(page.locator('.tab:visible')).toHaveCount(7);
  for (const i of [1, 2, 3, 4, 5, 6]) await expect(page.locator(`#lock-${i}`)).toBeVisible();
  await page.locator('#panel-0 .goal .gl', { hasText: 'wave' }).first().hover();
  await expect(page.locator('#gl-tip')).toContainText('up and down');
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('the whole lesson first time: gold, and the locks open in order', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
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
  expect(errors).toEqual([]);
});

test('listening comes first: Check before playing every sound is a reminder, not a wrong answer', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#check-0').click();
  await expect(page.locator('#msg-0')).toContainText('Play every sound first');
  expect((await saved(page)).firstAttempt[0]).toBe(true);
  // played sounds stay ticked after a reload
  await page.locator('#qc-0 .snd[data-k="0"]').click();
  await expect(page.locator('#qc-0 .snd[data-k="0"]')).toHaveClass(/played/);
  await page.reload();
  await expect(page.locator('#qc-0 .snd[data-k="0"]')).toHaveClass(/played/);
});

test('plotting: a wrong sample comes back empty, the right ones stay, and the samples play as a sound', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.completed[0] = true; s.passed = [0]; s.ld[1] = { step: 2, retry: 0 }; s.tab = 1; });
  const q = await currentQ(page, 1);
  for (const [k, v] of q.vals.entries()) if (k) await page.locator(`#qc-1 [data-action="plot"][data-k="${k}"][data-v="${k === 3 ? (v + 1) % 8 : v}"]`).click();
  const play = page.locator('#qc-1 .snd[data-snd="loop"]');
  await play.click();
  await expect(play).toHaveClass(/on/);
  await page.locator('#check-1').click();
  await expect(page.locator('#qc-1 .plot button.is-wrong')).toHaveCount(1);
  await page.locator('#msg-1 button').click({ timeout: 9000 });
  await expect(page.locator('#qc-1 .plot button.on')).toHaveCount(q.vals.length - 2);   // sample 1 is modelled, sample 4 was wrong
  expect(await page.locator('#qc-1').getAttribute('data-key')).toBe(q.key);
});

test('sampling: sample 1 is modelled one move at a time, then stays filled in; ▶ plays it again', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.completed[0] = true; s.passed = [0]; s.ld[1] = { step: 1, retry: 0 }; s.tab = 1; });
  const q = await currentQ(page, 1);
  const card = page.locator('#qc-1');
  await expect(card).toHaveAttribute('data-stage', /^[0-3]$/);   // it starts with sample 1 empty
  await expect(page.locator('#demo-cap-1')).toContainText('dotted line');
  await expect(card).toHaveAttribute('data-stage', '8', { timeout: 20000 });
  await expect(page.locator('#demo-cap-1')).toContainText(`stored as ${q.codes?.[0] ?? q.vals[0].toString(2).padStart(3, '0')}`);
  await expect(page.locator('#qc-1 td.dm-cell').first()).toHaveText(String(q.vals[0]));
  await expect(page.locator('#qc-1 [data-txt="h0"]')).toHaveCount(0);
  await page.locator('#qc-1 [data-action="demo"]').click();
  await expect(card).not.toHaveAttribute('data-stage', '8');
  await fillLadder(page, 1);
  await expect(page.locator('#msg-1')).toHaveClass(/good/);
});

test('the rule: a 2 under every bit, the sum written out, and "3 × 2" gets its own hint', async ({ page }) => {
  await page.goto(URL);
  const at = LADDERS[3].findIndex(st => st.kind === 'ladder');
  await patch(page, new Function('s', `s.completed = [true, true, true, false, false, false]; s.passed = [0, 1, 2]; s.tab = 3; s.ld[3] = { step: ${at}, retry: 0 };`));
  await expect(page.locator('#qc-3 .lad-row').nth(2).locator('.b2 .two')).toHaveText(['2', '2', '2']);
  await expect(page.locator('#qc-3 .lad-row').nth(2).locator('.sum')).toHaveText('2 × 2 × 2 =');
  const q = await currentQ(page, 3);
  const k = q.depths.findIndex(x => x > 2);
  for (const [key, [a]] of Object.entries(q.want)) await page.locator(`#qc-3 [data-txt="${key}"]`).fill(key === 'c' + k ? String(q.depths[k] * 2) : a);
  await page.locator('#check-3').click();
  await expect(page.locator('#msg-3')).toContainText(`not ${q.depths[k]} × 2`);
});

test('bit depth: each stop redraws the heights and the table row; the sound desk shows the file size', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.completed = [true, true, true, false, false, false]; s.passed = [0, 1, 2]; s.tab = 3; });
  // 1 bit is modelled: its two heights are counted on the left, then 2 goes in the table
  await expect(page.locator('#qc-3')).toHaveAttribute('data-stage', '5', { timeout: 15000 });
  await expect(page.locator('#qc-3 td.dm-cell')).toHaveText('2');
  await expect(page.locator('#qc-3 [data-txt="d1"]')).toHaveCount(0);
  await page.locator('#qc-3 [data-action="depth-stop"][data-k="3"]').click();
  await expect(page.locator('#qc-3 svg .lvl')).toHaveCount(8);
  await expect(page.locator('#qc-3 svg text.code-l')).toHaveText(['000', '001', '010', '011', '100', '101', '110', '111']);
  await expect(page.locator('#qc-3 tr.now')).toHaveAttribute('data-depth', '3');
  await page.locator('#qc-3 [data-action="demo"]').click();   // replaying goes back to 1 bit
  await expect(page.locator('#qc-3 svg text.code-l')).toHaveCount(2);
  await patch(page, s => { s.completed = [true, true, true, true, false, false]; s.passed = [0, 1, 2, 3]; s.tab = 4; });
  await expect(page.locator('#qc-4 [data-out="size"]')).toContainText('705,600 bits');
  await page.locator('#qc-4 [data-slide="rate"]').fill('2');   // 8,000
  await page.locator('#qc-4 [data-slide="bits"]').fill('4');   // 8 bits
  await expect(page.locator('#qc-4 [data-out="size"]')).toContainText('64,000 bits');
  // the long clips play, and keep playing while a slider moves
  await expect(page.locator('#qc-4 .credits')).toContainText('Churchill');
  const play = page.locator('#qc-4 .mixer [data-action="play"]');
  await play.click();
  await expect(play).toHaveClass(/\bon\b/, { timeout: 15000 });
  await page.locator('#qc-4 [data-slide="bits"]').fill('1');   // 2 bits
  await expect(page.locator('#qc-4 [data-out="size"]')).toContainText('16,000 bits');
  await page.waitForTimeout(600);
  await expect(play).toHaveClass(/\bon\b/);
  await page.locator('#qc-4 [data-action="src"][data-k="speech"]').click();
  await page.locator('#qc-4 .mixer [data-action="play"]').click();
  await expect(page.locator('#qc-4 .mixer [data-action="play"]')).toHaveClass(/\bon\b/, { timeout: 15000 });
  await page.locator('#qc-4 [data-slide="bits"]').fill('4');
  await page.reload();
  await expect(page.locator('#qc-4 [data-out="size"]')).toContainText('64,000 bits');
});

test('Sound Rush: starts with this lesson, file size is a button, sends its best to the Live view; one run opens Sound Lab', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.completed = s.completed.map(() => true); s.passed = [0, 1, 2, 3, 4, 5]; s.tab = 6; });
  await expect(page.locator('.tab[data-idx="7"]')).toBeHidden();
  await recordLiveCalls(page);
  const q = await startRush(page, RUSH.levels);
  expect(q(0).type).toBe('eff');
  await expect(page.locator('.rush-choice')).toHaveText([/Bigger/, /Smaller/]);
  await page.keyboard.press(q(0).n % 2 ? '2' : '1');   // number keys answer too: EFF_ITEMS alternate bigger, smaller
  await expect(page.locator('#verdict')).toContainText('Right');
  expect(await lastLiveCall(page)).toMatchObject({ boardLabel: 'Sound Rush' });
  await answerRush(page, q(1));
  await page.evaluate(() => localStorage.setItem('y8_datarep_l6_sound_rush', JSON.stringify({ runs: 1 })));
  await page.reload();
  await openTab(page, 7);
  await expect(page.locator('#lab-area .mixer')).toBeVisible();
});

test('the first step sends a score, so the student joins the leaderboard; a reload after a last step still finishes the task', async ({ page }) => {
  await page.goto(URL);
  await page.evaluate(() => { window.__grades = []; window.Classroom.submitGrade = async pct => { window.__grades.push(pct); }; });
  await fillLadder(page, 0);
  await expect(page.locator('#msg-0')).toHaveClass(/good/);
  expect(await page.evaluate(() => window.__grades)).toEqual([4]);
  await patch(page, s => { s.ld[0] = { step: 3, retry: 0 }; });
  await expect(page.locator('#lock-1')).toBeHidden();
});

test('a sound pressed just after a task\'s last step plays the card on screen, not the next step (none after the last)', async ({ page }) => {
  // Nick's error report, 2026-12-11: "Cannot read properties of undefined (reading 'kind')" from playButton → ladderQ.
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL);
  const last = LADDERS[3].length - 1;   // Task 4's last step: put three voice recordings in order of bit depth
  await patch(page, s => { s.completed = [true, true, true, false, false, false]; s.passed = [0, 1, 2]; s.tab = 3; });
  await patch(page, `s => { s.ld[3] = { step: ${last}, retry: 0 }; }`);
  await fillLadder(page, 3);
  await expect(page.locator('#msg-3')).toHaveClass(/good/);
  const snd = page.locator('#qc-3 .snd[data-k="0"]');
  await snd.click();   // the card is still up for a moment before the task is marked done
  await expect(snd).toHaveClass(/\bon\b/, { timeout: 15000 });
  await expect(page.locator('#area-3 .cp-done')).toBeVisible();
  await expect(page.locator('#error-reporter')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the sound desk\'s sliders still work after a wrong Check, so the student can listen again and fix the red parts', async ({ page }) => {
  await page.goto(URL);
  await patch(page, s => { s.completed = [true, true, true, true, false, false]; s.passed = [0, 1, 2, 3]; s.tab = 4; });
  const q = await currentQ(page, 4);
  for (const k of Object.keys(q.slots)) await place(page, 4, k[0] === 'q' ? 'quality' : 'size', k[0] === 'q' ? 'Better' : 'Bigger', k);
  await page.locator('#check-4').click();
  await expect(page.locator('#msg-4')).toHaveClass(/bad/);
  const play = page.locator('#qc-4 .mixer [data-action="play"]');
  await play.click();
  await expect(play).toHaveClass(/\bon\b/, { timeout: 15000 });
  await expect(page.locator('#qc-4 [data-slide="rate"]')).toBeEnabled();
  await page.locator('#qc-4 [data-slide="rate"]').fill('0');   // 2,000
  await expect(page.locator('#qc-4 [data-out="rate"]')).toHaveText('2,000');
  await page.waitForTimeout(600);
  await expect(play).toHaveClass(/\bon\b/);   // still playing, now at the new setting
  await expect(page.locator('#qc-4 [data-slot="q0"], #qc-4 [data-drop="q0"]').first()).toBeDisabled();   // the answers stay locked
});

test('progress saved before the build-the-codes step was removed carries on at the same step', async ({ page }) => {
  await page.goto(URL);
  // old Task 4: levels, bitcount, build, ladder, lev, rank. A student on the old "lev" step (4) stays on it (now 3).
  await patch(page, s => { s.completed = [true, true, true, false, false, false]; s.passed = [0, 1, 2]; s.tab = 3; s.ld[3] = { step: 4, retry: 0 }; delete s.rule; });
  await expect(page.locator('#qc-3')).toHaveAttribute('data-kind', 'lev');
  await page.reload();   // a reload never moves it on again
  await expect(page.locator('#qc-3')).toHaveAttribute('data-kind', 'lev');
});
