import { test, expect } from '@playwright/test';
import { SORTS, CHOICES, FIXES, SPECTRUMS, UNLOCK } from '../Y10/Component_1/L5.3_How_Are_We_Positioned/checkers.js';

const URL = '/Y10/Component_1/L5.3_How_Are_We_Positioned/1_How_Are_We_Positioned.html';

async function unlock(page, idx) {
  await page.locator(`.tab[data-idx="${idx}"]`).click();
  await page.locator(`#panel-${idx} .unlock-word`).fill(UNLOCK[2]);
  await page.locator(`#panel-${idx} .unlock-form button`).click();
  await expect(page.locator(`#panel-${idx} .lockbox`)).toHaveCount(0);
}

test('opens on the warm-up; Part 2 is locked until its word; the lock box points to the Part 1 challenge', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-4')).toBeVisible();
  await expect(page.locator('#panel-4 .tray .chip')).toHaveCount(SORTS.warm.items.length);
  for (const i of [2, 3, 6]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await page.locator('.tab[data-idx="2"]').click();
  await page.locator('#panel-2 .lockbox [data-goto="5"]').click();
  await expect(page.locator('#panel-5 .write')).toBeVisible();
  await unlock(page, 2);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
});

test('Task 1: right answers first time finish the task', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  for (const [id, c] of Object.entries(CHOICES.side)) await page.locator(`#panel-0 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('All correct first time');
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
});

test('Task 2: changing the three slips in Priya\'s notes finishes the task', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="1"]').click();
  const panel = page.locator('#panel-1');
  for (const l of FIXES.cruella.lines.filter(x => x.a !== 'keep')) {
    const line = panel.locator(`.fline[data-qw="${l.id}"]`);
    await line.locator('.sent').click();
    await line.locator(`input[value="${l.a}"]`).check();
  }
  await page.locator('#check-1').click();
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/done/);
});

test('Task 3: cards placed on the line, with the two reasons, finish the task', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2);
  const panel = page.locator('#panel-2');
  for (const it of SPECTRUMS.teachers.items) {
    await panel.locator(`.chip[data-qw="${it.id}"]`).click();
    await panel.locator(`.bin[data-bin="${it.ok[0]}"]`).click();
  }
  await panel.locator('#why_pos').fill('It is a positive representation because Miss Honey stands up for Matilda and is always kind to her.');
  await panel.locator('#why_neg').fill('It is a negative representation because Miss Trunchbull throws children and locks them in a cupboard.');
  await page.locator('#check-2').click();
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/done/);
});

test('Task 4: a box without its term goes red; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3);
  const fill = (id, t) => page.locator(`#panel-3 #${id}`).fill(t);
  await fill('o_gram', 'Grampa keeps falling asleep in the middle of his stories and his own family ignore him.');
  await fill('o_carl', 'This is a more positive representation because Carl is brave, saves his friends and learns to care for Russell.');
  await fill('o_side', 'We get Carl\'s perspective, which positions us on his side because we watch his whole life first.');
  await fill('o_ident', 'A child who has lost a grandparent might identify with Carl because they miss someone too.');
  await fill('o_eff', 'They might believe the stereotype that all older people are confused, boring and not worth listening to.');
  await page.locator('#check-3').click();
  await expect(page.locator('#panel-3 [data-qw="o_gram"]')).toHaveClass(/is-wrong/);
  await fill('o_gram', 'This is a negative representation because Grampa keeps falling asleep and his own family ignore him.');
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toContainText('Saved');
});
