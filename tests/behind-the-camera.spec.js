import { test, expect } from '@playwright/test';
import { SORTS, CHOICES, HOTSPOTS, FRAMES, UNLOCK, frameProblem, frameSolution, frameMaxW } from '../Y10/Component_1/L6.1_Behind_the_Camera/checkers.js';

const URL = '/Y10/Component_1/L6.1_Behind_the_Camera/1_Behind_the_Camera.html';
const KEY = 'y10_l6_1_behind_the_camera';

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
async function clickAt(stage, x, y) {
  const box = await stage.locator('img').boundingBox();
  await stage.click({ position: { x: box.width * x / 100, y: box.height * y / 100 } });
}
const centre = z => [z.box[0] + z.box[2] / 2, z.box[1] + z.box[3] / 2];

// A frame in the middle of the range that gives the shot, at a zoom the slider (step 0.5) can reach.
function goodFrame(shot, wide = false, key = 'cam') {
  const aspect = FRAMES[key].pics[shot.pic].aspect, maxW = frameMaxW(aspect);
  const value = wide ? 5 : Math.min(Math.round(maxW * 10) / 10, Math.ceil((maxW + 5 - frameSolution(shot, aspect)[2]) * 2) / 2);
  const w = Math.min(maxW, maxW + 5 - value), ok = [];
  for (let x = 0; x + w <= 100.01; x += 0.25) for (let y = 0; y <= 100; y += 0.25) if (wide || !frameProblem(shot, [x, y, w], aspect)) ok.push([x, y]);
  // A thirds shot passes in two bands (left line, right line): keep the left band only.
  const left = Math.min(...ok.map(p => p[0])), band = ok.filter(p => p[0] <= left + w * 0.12);
  const mid = k => (Math.min(...band.map(p => p[k])) + Math.max(...band.map(p => p[k]))) / 2;
  return { value, x: mid(0), y: mid(1), w, aspect };
}
// Zoom with the slider, then drag the viewfinder so its centre lands on the frame's centre.
async function frameShot(page, shot, wide = false, key = 'cam', panel = 1) {
  const card = page.locator(`#panel-${panel} .fr-shot[data-shot="${shot.id}"]`), f = goodFrame(shot, wide, key);
  await card.locator('.fr-zoom input').fill(String(f.value));
  const vf = await card.locator('.fr-vf').boundingBox(), st = await card.locator('.fr-stage').boundingBox();
  const h = f.w * f.aspect / (16 / 9);
  await page.mouse.move(vf.x + vf.width / 2, vf.y + vf.height / 2);
  await page.mouse.down();
  await page.mouse.move(st.x + st.width * (f.x + f.w / 2) / 100, st.y + st.height * (f.y + h / 2) / 100, { steps: 5 });
  await page.mouse.up();
}

test('opens on the warm-up with its definitions; Parts 2 and 3 open with their words', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-6')).toBeVisible();
  await expect(page.locator('#panel-6 .terms div')).toHaveCount(5);
  await expect(page.locator('#panel-6 .tray .chip')).toHaveCount(SORTS.warm.items.length);
  for (const i of [2, 3, 4, 5, 8, 9]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await unlock(page, 2, UNLOCK[2]);
  await expect(page.locator('.tab[data-idx="3"]')).not.toHaveClass(/locked/);
  await expect(page.locator('.tab[data-idx="4"]')).toHaveClass(/locked/);
  await unlock(page, 4, UNLOCK[3]);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
  await expect(page.locator('iframe[src*="drive.google.com"]')).toHaveCount(7);
});

test('Task 1: right answers first time finish the task', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  for (const [id, c] of Object.entries(CHOICES.name)) await page.locator(`#panel-0 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toContainText('All correct first time');
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
});

test("Task 2: Check waits for every shot; a too-wide shot goes red with its hint; reframed, the task is done", async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="1"]').click();
  const [first, ...rest] = FRAMES.cam.shots, c2 = FRAMES.cam.shots.find(s => s.id === 'c2');
  await frameShot(page, first);
  await page.locator('#check-1').click();
  await expect(page.locator('#feedback-1')).toContainText('Frame every shot');
  for (const s of rest) await frameShot(page, s, s.id === 'c2');
  await page.locator('#check-1').click();
  const card = id => page.locator(`#panel-1 .fr-shot[data-shot="${id}"]`);
  await expect(card('c2')).toHaveClass(/is-wrong/);
  await expect(card('c2').locator('.fr-hint')).toContainText(c2.tooWide);
  await expect(page.locator('#panel-1 .fr-shot.is-correct')).toHaveCount(4);

  await skipCooldown(page);
  await page.locator('.tab[data-idx="1"]').click();
  await frameShot(page, c2);
  await page.locator('#check-1').click();
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/done/);
});

test('Task 3: right answers finish the task', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2, UNLOCK[2]);
  for (const [id, c] of Object.entries(CHOICES.angles)) await page.locator(`#panel-2 input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-2').click();
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/done/);
});

test('Task 4: three shots on a third line finish the task', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3, UNLOCK[2]);
  for (const s of FRAMES.thirds.shots) await frameShot(page, s, false, 'thirds', 3);
  await page.locator('#check-3').click();
  await expect(page.locator('#panel-3 .fr-shot.is-correct')).toHaveCount(3);
  await expect(page.locator('.tab[data-idx="3"]')).toHaveClass(/done/);
});

test('Task 5: a pin in each right zone finishes the task', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 4, UNLOCK[3]);
  for (const p of HOTSPOTS.scene.pics) {
    const stage = page.locator(`#panel-4 .hs-pic[data-pic="${p.id}"] .hs-stage`);
    for (const f of p.finds) await clickAt(stage, ...centre(p.zones[f.ok[0]]));
  }
  await expect(page.locator('#panel-4 .pin[data-pin]')).toHaveCount(HOTSPOTS.scene.pics.flatMap(p => p.finds).length);
  await page.locator('#check-4').click();
  await expect(page.locator('#feedback-4')).toContainText('All correct');
  await expect(page.locator('.tab[data-idx="4"]')).toHaveClass(/done/);
});

test('Task 6: a box without its term goes red; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 5, UNLOCK[3]);
  const fill = (id, t) => page.locator(`#panel-5 #${id}`).fill(t);
  await fill('w1', 'The director films him from very far away and from above so we feel scared for him on the bike.');
  await fill('w2', 'The camera is fixed to a crane arm on a car, tracking beside the bike, so it feels like we are racing along with him.');
  await fill('w3', 'The lighting in the real world is low-key, with one lamp, and the blocking puts Dad with his back to Coraline, so it feels lonely.');
  await fill('w4', 'In the Other World the lighting is high-key and the colours are warm gold, and the props are a big dinner, so it feels safe.');
  await page.locator('#check-5').click();
  await expect(page.locator('#panel-5 [data-qw="w1"]')).toHaveClass(/is-wrong/);
  await fill('w1', 'The director uses an extreme long shot from a high angle, so he looks tiny above the huge drop and we feel scared for him.');
  await page.locator('#check-5').click();
  await expect(page.locator('#feedback-5')).toContainText('Saved');
});
