import { test, expect } from '@playwright/test';
import { SORTS, CHOICES, SPOTS, UNLOCK } from '../Y10/Component_1/L5.2_Who_Gets_Shown/checkers.js';

const URL = '/Y10/Component_1/L5.2_Who_Gets_Shown/1_Who_Gets_Shown.html';
const KEY = 'y10_l5_2_who_gets_shown';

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
// Click a card, then the box it goes in.
async function place(panel, id, bin) {
  await panel.locator(`.chip[data-qw="${id}"]`).click();
  await panel.locator(`.bin[data-bin="${bin}"]`).click();
}

test('opens on the warm-up with its definitions; Part 2 opens with its word; the lock box points to the Part 1 challenge', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-4')).toBeVisible();
  await expect(page.locator('#panel-4 .terms div')).toHaveCount(2);
  await expect(page.locator('#panel-4 .tray .chip')).toHaveCount(SORTS.warm.items.length);
  for (const i of [2, 3, 6, 7]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await page.locator('.tab[data-idx="2"]').click();
  await page.locator('#panel-2 .lockbox [data-goto="5"]').click();
  await expect(page.locator('#panel-5 .write')).toBeVisible();
  await unlock(page, 2);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
});

test('Task 1: stereotype answers right first time finish the task', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  const qs = Object.entries(CHOICES.stereo);
  await expect(page.locator('#panel-0 .q')).toHaveCount(qs.length);
  for (const [id, c] of qs) await page.locator(`#panel-0 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('All correct first time');
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
});

test('Task 2: flag the three slips in Kai\'s notes, then fix them', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="1"]').click();
  const panel = page.locator('#panel-1'), slips = SPOTS.peach.parts.filter(p => p.fix);
  for (const p of slips) await panel.locator(`.sent[data-qw="${p.id}"]`).click();
  await page.locator('#check-1').click();
  await expect(panel.locator('.fixes .q')).toHaveCount(slips.length);
  for (const p of slips) await panel.locator(`input[name="${p.id}_fix"][value="${p.fix.a}"]`).check();
  await page.locator('#check-1').click();
  await expect(page.locator('#feedback-1')).toContainText('All correct');
});

test('Task 3: a wrong card goes red and costs time; the right sort finishes it and shows the notes', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2);
  const panel = page.locator('#panel-2'), items = SORTS.kinds.items;
  // Swap Jaws (misrepresentation) and FIFA (under-representation): the boxes stay full, two cards are wrong.
  const wrong = { k_jaws: 'under', k_fifa: 'mis' };
  for (const it of items) await place(panel, it.id, wrong[it.id] || it.bin);
  await page.locator('#check-2').click();
  await expect(panel.locator('.chip[data-qw="k_jaws"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#check-2')).toBeDisabled();
  await skipCooldown(page);
  await page.locator('.tab[data-idx="2"]').click();
  await place(panel, 'k_jaws', 'mis');
  await place(panel, 'k_fifa', 'under');
  await page.locator('#check-2').click();
  await expect(page.locator('#feedback-2')).toContainText('All correct');
  await expect(panel).toContainText(items.find(it => it.id === 'k_emoji').note);
});

test('Task 4: a box without its term goes red; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3);
  const fill = (id, t) => page.locator(`#panel-3 #${id}`).fill(t);
  await fill('m_shown', 'The cover represents Sam Kerr and Mbappé standing side by side as equals, both smiling and wearing their kits.');
  await fill('m_left', 'Women footballers were left off the Standard cover and there were no women in FIFA for years.');
  await fill('m_stereo', 'The stereotype is that football is only for men. The cover breaks it by putting a woman next to the biggest star.');
  await fill('m_mis', 'I think nobody is misrepresented, because both players are shown as they really are, just one is left off.');
  await fill('m_why', 'EA chose to put Kerr on the cover because more girls play now. This could make girls in the audience feel the game is for them too.');
  await page.locator('#check-3').click();
  await expect(page.locator('#panel-3 [data-qw="m_left"]')).toHaveClass(/is-wrong/);
  await fill('m_left', 'Women footballers were under-represented because the Standard cover shows only Mbappé and FIFA had no women for years.');
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toContainText('Saved');
});
