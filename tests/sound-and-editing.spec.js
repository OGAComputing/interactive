import { test, expect } from '@playwright/test';
import { SORTS, CHOICES, REVEALS, ORDERS, UNLOCK, orderAnswer } from '../Y10/Component_1/L6.2_Sound_and_Editing/checkers.js';

const URL = '/Y10/Component_1/L6.2_Sound_and_Editing/1_Sound_and_Editing.html';
const KEY = 'y10_l6_2_sound_and_editing';

async function unlock(page, idx, word) {
  await page.locator(`.tab[data-idx="${idx}"]`).click();
  await page.locator(`#panel-${idx} .unlock-word`).fill(word);
  await page.locator(`#panel-${idx} .unlock-form button`).click();
  await expect(page.locator(`#panel-${idx} .lockbox`)).toHaveCount(0);
}
async function skipCooldown(page) {
  await page.evaluate(k => {
    const s = JSON.parse(localStorage.getItem(k)); s.coolUntil = {}; localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload();
}
// Put a list's cards in this order with the ▲ buttons, top card first.
async function arrange(panel, ids) {
  for (let k = 0; k < ids.length; k++) {
    const at = (await panel.locator('.ocard').evaluateAll(els => els.map(e => e.dataset.qw))).indexOf(ids[k]);
    for (let n = at; n > k; n--) await panel.locator(`.ocard[data-qw="${ids[k]}"] [data-move="-1"]`).click();
  }
  expect(await panel.locator('.ocard').evaluateAll(els => els.map(e => e.dataset.qw))).toEqual(ids);
}

test('opens on the warm-up with its definitions; Parts 2 and 3 open with their words; three clips embed', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-5')).toBeVisible();
  await expect(page.locator('#panel-5 .terms div')).toHaveCount(2);
  await expect(page.locator('#panel-5 .tray .chip')).toHaveCount(SORTS.warm.items.length);
  for (const i of [2, 3, 4, 7, 8]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await unlock(page, 2, UNLOCK[2]);
  await expect(page.locator('.tab[data-idx="4"]')).toHaveClass(/locked/);
  await unlock(page, 4, UNLOCK[3]);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
  await expect(page.locator('iframe[src*="drive.google.com"]')).toHaveCount(4);   // Shrek twice (Tasks 1 and 4), Up, Piper
  await expect(page.locator('#panel-4 .kit a')).toHaveCount(8);
});

test('Task 1: right answers first time finish the task', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  for (const [id, c] of Object.entries(CHOICES.kinds)) await page.locator(`#panel-0 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('All correct first time');
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
});

test('Task 2: one clue at first; a wrong guess gives no clue; solving every round finishes', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="1"]').click();
  const { rounds, opts } = REVEALS.foley;
  const round = page.locator('#panel-1 .round');
  const current = async () => { const id = await round.getAttribute('data-qw'); return rounds.find(x => x.id === id); };
  let r = await current();
  await expect(round.locator('.clues li')).toHaveCount(1);
  await expect(round).not.toContainText(r.label);
  await round.locator(`.guess[data-guess="${opts.find(o => o[0] !== r.a)[0]}"]`).click();
  await expect(round.locator('.clues li')).toHaveCount(1);

  await skipCooldown(page);
  await page.locator('.tab[data-idx="1"]').click();
  for (let n = 0; n < rounds.length; n++) {
    r = await current();
    await round.locator(`.guess[data-guess="${r.a}"]`).click();
    await expect(page.locator(`#panel-1 .file[data-qw="${r.id}"]`)).toHaveCount(1);
  }
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/done/);
});

test('Task 3: cards show their stills; a wrong edit gets arrows; the right edit finishes with notes', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2, UNLOCK[2]);
  const panel = page.locator('#panel-2'), right = orderAnswer(ORDERS.edit.lists[0]);
  await expect(panel.locator('.ocard.has-img .othumb img')).toHaveCount(7);
  await arrange(panel, ['e7', ...right.filter(id => id !== 'e7')]);
  await page.locator('#check-2').click();
  await expect(panel.locator('.ocard[data-qw="e7"]')).toHaveClass(/is-wrong/);
  await expect(panel.locator('.ocard[data-qw="e7"] .ohint')).toHaveText('⬇ goes later');

  await skipCooldown(page);
  await page.locator('.tab[data-idx="2"]').click();
  await arrange(panel, right);
  await page.locator('#check-2').click();
  await expect(panel.locator('.ocard.is-correct')).toHaveCount(7);
  await expect(panel.locator('.ocard[data-qw="e6"] .onote')).toContainText('eyeline match');
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/done/);
});

test('Task 4: right answers finish the task', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3, UNLOCK[2]);
  for (const [id, c] of Object.entries(CHOICES.pace)) await page.locator(`#panel-3 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-3').click();
  await expect(page.locator('.tab[data-idx="3"]')).toHaveClass(/done/);
});

test('Task 5: a box without its spec word goes red; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 4, UNLOCK[3]);
  const fill = (id, t) => page.locator(`#panel-4 #${id}`).fill(t);
  await fill('m1', 'The montage uses a slow pace on the grass, then the ties flash past quickly, so we feel the years go by.');
  await fill('r1', 'In my tense version, scary music gets louder and louder as the huge wave rises up behind her.');
  await fill('r2', 'In my funny version, I use foley like a boing as Piper digs, and diegetic splashes when the water hits.');
  await fill('r3', 'At 0:30 the clip cuts underwater, so a sound bridge of bubbles carries on over the cut.');
  await fill('r4', 'In the tense version, the audience feels scared for Piper, but in the funny one they laugh at the comedy sounds.');
  await page.locator('#check-4').click();
  await expect(page.locator('#panel-4 [data-qw="r1"]')).toHaveClass(/is-wrong/);
  await fill('r1', 'In my tense version, non-diegetic music gets louder as the wave rises, then silence just before it crashes.');
  await page.locator('#check-4').click();
  await expect(page.locator('#feedback-4')).toContainText('Saved');
});
