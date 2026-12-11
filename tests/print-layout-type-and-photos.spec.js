import { test, expect } from '@playwright/test';
import { SORTS, CHOICES, SPOTS, HOTSPOTS, UNLOCK } from '../Y10/Component_1/L6.3_Print_Layout_Type_and_Photos/checkers.js';

const URL = '/Y10/Component_1/L6.3_Print_Layout_Type_and_Photos/1_Print_Layout_Type_and_Photos.html';
const KEY = 'y10_l6_3_print_layout_type_photos';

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
  await expect(page.locator('#panel-4 .terms div')).toHaveCount(4);
  await expect(page.locator('#panel-4 .tray .chip')).toHaveCount(SORTS.warm.items.length);
  for (const i of [1, 2, 3, 6, 7]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await unlock(page, 1, UNLOCK[2]);
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/locked/);
  await unlock(page, 2, UNLOCK[3]);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
});

test('warm-up: all eight cards in the right boxes go green', async ({ page }) => {
  await page.goto(URL);
  const panel = page.locator('#panel-4');
  for (const it of SORTS.warm.items) {
    await panel.locator(`.chip[data-qw="${it.id}"]`).click();
    await panel.locator(`.bin[data-bin="${it.bin}"]`).click();
  }
  await page.locator('#check-4').click();
  await expect(panel.locator('.chip.is-correct')).toHaveCount(SORTS.warm.items.length);
});

test('Task 1 hotspot: a pin on the beam for white space goes red; moved, every pin passes', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  const [motd, elio] = HOTSPOTS.layout.pics;
  const stage = id => page.locator(`#panel-0 .hs-pic[data-pic="${id}"] .hs-stage`);
  await expect(page.locator('#panel-0 .hs-stage img')).toHaveCount(2);
  for (const z of ['list', 'price', 'headline']) await clickAt(stage(motd.id), ...centre(motd.zones[z]));
  for (const z of ['beam', 'beam', 'title']) await clickAt(stage(elio.id), ...centre(elio.zones[z]));
  await page.locator('#check-0').click();
  await expect(page.locator('#panel-0 .pin[data-pin="h_white"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#panel-0 .pin.is-correct')).toHaveCount(5);

  await skipCooldown(page);
  await page.locator('.tab[data-idx="0"]').click();
  await page.locator('#panel-0 .hs-find[data-find="h_white"]').click();
  await clickAt(stage(elio.id), 20, 15);
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('All correct');
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
});

test('Task 2: questions show their pictures; right answers finish the task', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 1, UNLOCK[2]);
  const withPics = Object.values(CHOICES.type).filter(c => c.img).length;
  await expect(page.locator('#panel-1 .q.has-pic')).toHaveCount(withPics);
  for (const [id, c] of Object.entries(CHOICES.type)) await page.locator(`#panel-1 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-1').click();
  await expect(page.locator('#feedback-1')).toContainText('All correct first time');
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/done/);
});

test('Task 3: flag the three slips in Zara\'s log, then fix them', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2, UNLOCK[3]);
  const panel = page.locator('#panel-2'), slips = SPOTS.log.parts.filter(p => p.fix);
  for (const p of slips) await panel.locator(`.sent[data-qw="${p.id}"]`).click();
  await page.locator('#check-2').click();
  await expect(panel.locator('.fixes .q')).toHaveCount(slips.length);
  for (const p of slips) await panel.locator(`input[name="${p.id}_fix"][value="${p.fix.a}"]`).check();
  await page.locator('#check-2').click();
  await expect(page.locator('#feedback-2')).toContainText('All correct');
});

test('Task 4: the starter photo shows; a box without its spec word goes red; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3, UNLOCK[3]);
  await expect(page.locator('#panel-3 img[data-img="astro"]')).toHaveAttribute('src', /^data:image/);
  const fill = (id, t) => page.locator(`#panel-3 #${id}`).fill(t);
  await fill('m0', 'Lift Off');
  await fill('m1', 'In the calm version the masthead is a thin serif font with wide letter spacing, but the exciting one is a bold sans serif at a bigger font size.');
  await fill('m2', 'In the exciting version I made everything much brighter and louder so it really jumps out on a busy shelf.');
  await fill('m3', 'In both versions the cover lines keep the same left alignment and the white space above his head, and the shallow depth of field keeps him sharp.');
  await page.locator('#check-3').click();
  await expect(page.locator('#panel-3 [data-qw="m2"]')).toHaveClass(/is-wrong/);
  await fill('m2', 'In the exciting version I raised the contrast and the saturation so the colours shout, and the zoom filter makes it feel fast.');
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toContainText('Saved');
});

// ── Task 4 and ★ A third mood: "Watch it" walkthroughs of the Photoshop steps ──
const CLIPS = [
  ['setup', 'Press', 'Place Embedded'], ['type', 'two more cover lines', 'three cover lines'], ['char', 'Move', 'Window › Character'],
  ['calm', 'room to breathe', 'Hue/Saturation'], ['save', 'JPG you hand in', 'Export it before'], ['exciting', 'untouched', 'Exciting'],
];
test('Task 4: every "Watch it" opens under its heading, steps to its end with the right step lit, and closes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL);
  await unlock(page, 1, UNLOCK[2]);
  await unlock(page, 2, UNLOCK[3]);
  await page.locator('.tab[data-idx="3"]').click();
  await expect(page.locator('#panel-3 .watch')).toHaveCount(CLIPS.length);
  for (const [clip, last, step] of CLIPS) {
    const btn = page.locator(`#panel-3 .watch[data-clip="${clip}"]`);
    await btn.click();
    const player = page.locator('#panel-3 li.anim');
    await expect(page.locator(`#panel-3 li.sg:has([data-clip="${clip}"]) + li.anim`)).toHaveCount(1);
    await player.locator('[data-do="play"]').click();   // reduced motion (the test default): it waits for Play
    await expect(player.locator('.wi-cap p')).toContainText('Step', { timeout: 5000 });
    await player.locator('[data-do="play"]').click();
    for (let i = 0; i < 45; i++) await player.locator('[data-do="next"]').click();
    await expect(player.locator('.wi-cap p')).toContainText(last);
    await expect(page.locator('#panel-3 .steps li.now')).toContainText(step);
    await btn.click();
    await expect(player).toHaveCount(0);
  }
  // The ★ tab has its own: Twirl, starting from the finished Exciting cover
  await page.locator('.tab[data-idx="7"]').click();
  await page.locator('#panel-7 .watch[data-clip="twirl"]').click();
  const star = page.locator('#panel-7 li.anim');
  await expect(star.locator('.wi-live')).toContainText('Radial Blur');   // the copy layer's smart filter is there already
  for (let i = 0; i < 12; i++) await star.locator('[data-do="next"]').click();
  await expect(star.locator('.wi-cap p')).toContainText('swirls');
  await expect(page.locator('#panel-7 .steps li.now')).toContainText('Twirl');
  expect(errors).toEqual([]);
});

test('Task 4: "Watch it" fits in the window, and beside Photoshop (half the screen) it zooms in', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(URL);
  await unlock(page, 1, UNLOCK[2]);
  await unlock(page, 2, UNLOCK[3]);
  await page.locator('.tab[data-idx="3"]').click();
  await page.locator('#panel-3 .watch[data-clip="exciting"]').click();
  const player = page.locator('#panel-3 li.anim'), stage = player.locator('.wi-stage');
  const big = await stage.boundingBox();
  expect(big.height).toBeLessThanOrEqual(720 - 150 + 1);
  expect(big.width).toBeLessThanOrEqual(721);
  await expect(player.locator('.wi-zoom')).toBeHidden();
  await page.setViewportSize({ width: 683, height: 720 });
  await expect(player.locator('.wi-zoom')).toBeVisible();
  await expect(player.locator('.wi-cam')).toHaveAttribute('style', /scale\(/);
});
