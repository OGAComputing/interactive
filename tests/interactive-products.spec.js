import { test, expect } from '@playwright/test';
import { SORTS, REVEALS, FIXES, HOTSPOTS, UNLOCK } from '../Y10/Component_1/L7.1_Interactive_Products/checkers.js';

const URL = '/Y10/Component_1/L7.1_Interactive_Products/1_Interactive_Products.html';
const KEY = 'y10_l7_1_interactive_products';

async function unlock(page, idx, word) {
  await page.locator(`.tab[data-idx="${idx}"]`).click();
  await page.locator(`#panel-${idx} .unlock-word`).fill(word);
  await page.locator(`#panel-${idx} .unlock-form button`).click();
  await expect(page.locator(`#panel-${idx} .lockbox`)).toHaveCount(0);
}
// Skip a cooldown so the test doesn't wait: it survives a reload, so clear it in storage.
async function skipCooldown(page) {
  await page.evaluate(k => {
    const s = JSON.parse(localStorage.getItem(k)); s.coolUntil = {}; localStorage.setItem(k, JSON.stringify(s));
  }, KEY);
  await page.reload();
}
// Click a picture at (x, y) percent of its image.
async function clickAt(stage, x, y) {
  const box = await stage.locator('img').boundingBox();
  await stage.click({ position: { x: box.width * x / 100, y: box.height * y / 100 } });
}
const centre = z => [z.box[0] + z.box[2] / 2, z.box[1] + z.box[3] / 2];

test('opens on the warm-up with its definitions; Parts 2 and 3 open with their words', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-4')).toBeVisible();
  await expect(page.locator('#panel-4 .terms div')).toHaveCount(3);
  await expect(page.locator('#panel-4 .tray .chip')).toHaveCount(SORTS.warm.items.length);
  for (const i of [1, 2, 3, 6, 7]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await unlock(page, 1, UNLOCK[2]);
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/locked/);
  await unlock(page, 2, UNLOCK[3]);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
});

test('warm-up: all six cards in the right boxes go green', async ({ page }) => {
  await page.goto(URL);
  const panel = page.locator('#panel-4');
  for (const it of SORTS.warm.items) {
    await panel.locator(`.chip[data-qw="${it.id}"]`).click();
    await panel.locator(`.bin[data-bin="${it.bin}"]`).click();
  }
  await page.locator('#check-4').click();
  await expect(panel.locator('.chip.is-correct')).toHaveCount(SORTS.warm.items.length);
});

test('Task 1 hotspot: the option-menu pin on the green tick goes red; moved, every pin passes', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  const [sp, yt] = HOTSPOTS.screens.pics;
  const stage = id => page.locator(`#panel-0 .hs-pic[data-pic="${id}"] .hs-stage`);
  await expect(page.locator('#panel-0 .hs-stage img')).toHaveCount(2);
  for (const z of ['art', 'tick', 'tick', 'bar']) await clickAt(stage(sp.id), ...centre(sp.zones[z]));
  for (const z of ['search', 'like', 'video', 'subscribe']) await clickAt(stage(yt.id), ...centre(yt.zones[z]));
  await page.locator('#check-0').click();
  await expect(page.locator('#panel-0 .pin[data-pin="h_menu"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#panel-0 .pin.is-correct')).toHaveCount(7);

  await skipCooldown(page);
  await page.locator('.tab[data-idx="0"]').click();
  await page.locator('#panel-0 .hs-find[data-find="h_menu"]').click();
  await clickAt(stage(sp.id), ...centre(sp.zones.dots));
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('All correct');
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
});

test('Task 2 reveal: the product shows from the start; solving every round finishes', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 1, UNLOCK[2]);
  const { rounds } = REVEALS.play;
  const round = page.locator('#panel-1 .round');
  const current = async () => { const id = await round.getAttribute('data-qw'); return rounds.find(x => x.id === id); };
  let r = await current();
  await expect(round).toContainText(r.label);
  await expect(round.locator('.clues li')).toHaveCount(1);
  for (let n = 0; n < rounds.length; n++) {
    r = await current();
    await round.locator(`.guess[data-guess="${r.a}"]`).click();
    await expect(page.locator(`#panel-1 .file[data-qw="${r.id}"]`)).toHaveCount(1);
  }
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/done/);
});

test('Task 3 fix: the Goose still shows; fixing the three slips finishes the task', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2, UNLOCK[3]);
  const panel = page.locator('#panel-2');
  await expect(panel.locator('img[data-img="goose"]')).toHaveAttribute('src', /^data:image/);
  for (const l of FIXES.goose.lines.filter(x => x.a !== 'keep')) {
    const line = panel.locator(`.fline[data-qw="${l.id}"]`);
    await line.locator('.sent').click();
    await line.locator(`input[value="${l.a}"]`).check();
  }
  await page.locator('#check-2').click();
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/done/);
});

test('Task 4: a box without its spec words goes red; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3, UNLOCK[3]);
  const fill = (id, t) => page.locator(`#panel-3 #${id}`).fill(t);
  await fill('c0', 'Rocket League');
  await fill('c1', 'Apart from playing, you can open an option menu to change your car, and there is a garage full of the cars you have won.');
  await fill('c2', 'While you play, the screen shows the score and the time at the top, and the boost meter sits in the corner so the layout keeps the pitch clear.');
  await fill('c3', 'The game is easy to pick up because the controls are simple, but the challenge is huge, because flying the car takes hours to learn.');
  await fill('c4', 'The game world is a bright 3D environment, a huge stadium with neon lighting, and every car is a detailed character model that shines.');
  await fill('c5', 'You can hear loud electronic music the whole time, and the crowd cheers very loudly whenever the ball hits the net.');
  await page.locator('#check-3').click();
  await expect(page.locator('#panel-3 [data-qw="c5"]')).toHaveClass(/is-wrong/);
  await fill('c5', 'The soundtrack is loud electronic music, and a goal horn is triggered by a game event when the ball hits the net, so everyone knows.');
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toContainText('Saved');
});
