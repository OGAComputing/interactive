import { test, expect } from '@playwright/test';
import { SORTS, CHOICES, SPECTRUMS, PROFILES, UNLOCK } from '../Y10/Component_1/L5.1_Whos_Telling_It/checkers.js';

const URL = '/Y10/Component_1/L5.1_Whos_Telling_It/1_Whos_Telling_It.html';
const KEY = 'y10_l5_1_whos_telling_it';

async function unlock(page, idx) {
  await page.locator(`.tab[data-idx="${idx}"]`).click();
  await page.locator(`#panel-${idx} .unlock-word`).fill(UNLOCK[2]);
  await page.locator(`#panel-${idx} .unlock-form button`).click();
  await expect(page.locator(`#panel-${idx} .lockbox`)).toHaveCount(0);
}
async function skipCooldown(page) {
  await page.evaluate(k => {
    const s = JSON.parse(localStorage.getItem(k)); s.coolUntil = {}; localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload();
}
// Click a card, then the box (or zone) it goes in.
async function place(panel, id, bin) {
  await panel.locator(`.chip[data-qw="${id}"]`).click();
  await panel.locator(`.bin[data-bin="${bin}"]`).click();
}

test('opens on the warm-up with its definitions; Part 2 opens with its word; the lock box points to the Part 1 challenge', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-5')).toBeVisible();
  await expect(page.locator('#panel-5 .terms div')).toHaveCount(4);
  await expect(page.locator('#panel-5 .tray .chip')).toHaveCount(SORTS.warm.items.length);
  for (const i of [2, 3, 4, 7]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await page.locator('.tab[data-idx="2"]').click();
  await page.locator('#panel-2 .lockbox [data-goto="6"]').click();
  await expect(page.locator('#panel-6 .write')).toBeVisible();
  await unlock(page, 2);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
});

test('Task 1: a wrong card goes red and costs time; the right map finishes it and shows the notes', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  const panel = page.locator('#panel-0'), items = SORTS.chars.items;
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('first');
  // Swap Fink (helper) and Pinktail (mentor): the boxes stay full, two cards are wrong.
  const wrong = { c_fink: 'mentor', c_pinktail: 'helper' };
  for (const it of items) await place(panel, it.id, wrong[it.id] || it.bin);
  await page.locator('#check-0').click();
  await expect(panel.locator('.chip[data-qw="c_fink"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#check-0')).toBeDisabled();
  await skipCooldown(page);
  await page.locator('.tab[data-idx="0"]').click();
  await place(panel, 'c_fink', 'helper');
  await place(panel, 'c_pinktail', 'mentor');
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('All correct');
  await expect(panel).toContainText(items.find(it => it.id === 'c_vontra').note);
});

test('Task 2: STEAL answers right first time finish the task', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="1"]').click();
  const qs = Object.entries(CHOICES.steal);
  await expect(page.locator('#panel-1 .q')).toHaveCount(qs.length);
  for (const [id, c] of qs) await page.locator(`#panel-1 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-1').click();
  await expect(page.locator('#feedback-1')).toContainText('All correct first time');
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/done/);
});

test('Task 3: every card placed with real reasons finishes the spectrum', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2);
  const panel = page.locator('#panel-2');
  for (const it of SPECTRUMS.address.items) await place(panel, it.id, it.ok[0]);
  await panel.locator('#why_formal').fill('BBC News uses a formal mode of address because viewers need to trust that the news is serious.');
  await panel.locator('#why_inf').fill('The Sidemen are informal and joke around because their fans want to feel like mates hanging out.');
  await page.locator('#check-2').click();
  await expect(page.locator('#feedback-2')).toContainText('All correct');
});

test('Task 4: a wrong field goes red; the right cards finish it', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3);
  const panel = page.locator('#panel-3'), fields = PROFILES.card.cards.flatMap(c => c.fields);
  for (const f of fields) await panel.locator(`input[name="${f.id}"][value="${f.id === 's_pov' ? 'third' : f.ok[0]}"]`).check();
  await page.locator('#check-3').click();
  await expect(panel.locator('[data-qw="s_pov"]')).toHaveClass(/is-wrong/);
  await skipCooldown(page);
  await page.locator('.tab[data-idx="3"]').click();
  await panel.locator('input[name="s_pov"][value="first"]').check();
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toContainText('All correct');
});

test('Task 5: a box without its spec words goes red; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 4);
  const fill = (id, t) => page.locator(`#panel-4 #${id}`).fill(t);
  await fill('u_prod', 'Kung Fu Panda');
  await fill('u_char', 'Master Shifu is the mentor of the story. One STEAL clue is his actions: he trains Po every day until he can fight.');
  await fill('u_pov', 'We watch Po from outside the story and nobody in the film ever tells it as I.');
  await fill('u_theme', 'One theme is believing in yourself. It is set in a valley in ancient China, in a kung fu palace.');
  await fill('u_mode', 'Its mode of address is informal because Po makes lots of jokes and the film is for families.');
  await page.locator('#check-4').click();
  await expect(page.locator('#panel-4 [data-qw="u_pov"]')).toHaveClass(/is-wrong/);
  await fill('u_pov', 'Its point of view is third person, because we watch Po from outside and nobody tells it as I.');
  await page.locator('#check-4').click();
  await expect(page.locator('#feedback-4')).toContainText('Saved');
});
