import { test, expect } from '@playwright/test';
import { SORTS, FIXES, FRAMES, UNLOCK, frameProblem, frameSolution, frameMaxW } from '../Y10/Component_1/L7.2_Putting_It_Together/checkers.js';

const URL = '/Y10/Component_1/L7.2_Putting_It_Together/1_Putting_It_Together.html';
const KEY = 'y10_l7_2_putting_it_together';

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
// A crop in the middle of the range that passes, at a zoom the slider (step 0.5) can reach (as in 6.1's spec).
function goodFrame(shot, wide = false) {
  const aspect = FRAMES.crop.pics[shot.pic].aspect, maxW = frameMaxW(aspect);
  const value = wide ? 5 : Math.min(Math.round(maxW * 10) / 10, Math.ceil((maxW + 5 - frameSolution(shot, aspect)[2]) * 2) / 2);
  const w = Math.min(maxW, maxW + 5 - value), ok = [];
  for (let x = 0; x + w <= 100.01; x += 0.25) for (let y = 0; y <= 100; y += 0.25) if (wide || !frameProblem(shot, [x, y, w], aspect)) ok.push([x, y]);
  const left = Math.min(...ok.map(p => p[0])), band = ok.filter(p => p[0] <= left + w * 0.12);
  const mid = k => (Math.min(...band.map(p => p[k])) + Math.max(...band.map(p => p[k]))) / 2;
  return { value, x: mid(0), y: mid(1), w, aspect };
}
async function frameShot(page, shot, wide = false) {
  const card = page.locator(`#panel-2 .fr-shot[data-shot="${shot.id}"]`), f = goodFrame(shot, wide);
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

test("Task 1 fix: the trailer is embedded; a wrong fix goes red, then the right fixes finish it", async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  const panel = page.locator('#panel-0');
  await expect(page.locator('iframe[src*="drive.google.com"]')).toHaveCount(2);   // Wallace & Gromit (Task 1), Zootopia 2 (Task 2)
  await expect(panel.locator('iframe[src*="/preview"]')).toHaveCount(1);
  const slips = FIXES.links.lines.filter(x => x.a !== 'keep');
  const choose = async (id, v) => { const line = panel.locator(`.fline[data-qw="${id}"]`); await line.locator('.sent').click(); await line.locator(`input[value="${v}"]`).check(); };
  await choose('l2', 'lowf');
  await choose('l5', 'link');
  await choose('l6', 'muddle');
  await page.locator('#check-0').click();
  await expect(panel.locator('.fline[data-qw="l2"]')).toHaveClass(/is-wrong/);
  await skipCooldown(page);
  await page.locator('.tab[data-idx="0"]').click();
  await choose('l2', slips.find(l => l.id === 'l2').a);
  await page.locator('#check-0').click();
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
});

test('Task 2: a box with no technique goes red; linked answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 1, UNLOCK[2]);
  const fill = (id, t) => page.locator(`#panel-1 #${id}`).fill(t);
  await fill('z1', 'The police uniforms are iconography of a crime comedy, which is a genre that lots of people really enjoy watching.');
  await fill('z2', 'When Gary first appears he hides in the shadows with low-key lighting, so he looks like a scary villain, but a close-up of his worried eyes is a positive representation.');
  await fill('z3', 'Together, the mystery about the snake and the jokes between Judy and Nick give families a funny story, so children will want to watch it.');
  await page.locator('#check-1').click();
  await expect(page.locator('#panel-1 [data-qw="z1"]')).toHaveClass(/is-wrong/);
  await fill('z1', 'The police uniforms and the chase are iconography of a crime comedy, and the fast editing makes the chase exciting and funny.');
  await page.locator('#check-1').click();
  await expect(page.locator('#feedback-1')).toContainText('Saved');
});

test('Task 3 reteaches the rule of thirds by its effect: where the eye goes in the middle, then a third across', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2, UNLOCK[3]);
  await expect(page.locator('#r3 .r3-pic')).toHaveCount(3);
  for (const img of await page.locator('#r3 img').all()) await expect(img).toHaveAttribute('src', /^data:image/);
  await expect(page.locator('#r3 .r3-feel')).toHaveCount(2);
});

test('Task 3 crop: the whole picture is too wide for the mystery; cropped in, both pass', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2, UNLOCK[3]);
  const [k1, k2] = FRAMES.crop.shots;
  await frameShot(page, k1);
  await frameShot(page, k2, true);
  await page.locator('#check-2').click();
  const card = id => page.locator(`#panel-2 .fr-shot[data-shot="${id}"]`);
  await expect(card('k2')).toHaveClass(/is-wrong/);
  await expect(card('k1')).toHaveClass(/is-correct/);
  await skipCooldown(page);
  await page.locator('.tab[data-idx="2"]').click();
  await frameShot(page, k2);
  await page.locator('#check-2').click();
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/done/);
});

test('Task 4: the still shows; full answers save', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3, UNLOCK[3]);
  await expect(page.locator('#panel-3 img[data-img="wg_lounge"]')).toHaveAttribute('src', /^data:image/);
  const fill = (id, t) => page.locator(`#panel-3 #${id}`).fill(t);
  await fill('p1', 'My comedy crop keeps Wallace on a third line with Norbot, so the audience expects a funny family comedy about a proud inventor.');
  await fill('p2', 'My mystery crop leaves out Wallace and puts Norbot on a third line with Gromit watching him, so he looks like a villain.');
  await fill('p3', 'The JPG is one flat layer and small, so it opens anywhere, but the PSD keeps the layer and what I cropped so I can edit it again.');
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toContainText('Saved');
});

// ── Task 4: "Watch it" walkthroughs of the Photoshop steps ──
const CLIPS = [['open', 'Open', 'Downloads'], ['comedy', 'comedy crop', "Wallace's face"], ['export', 'Comedy.jpg', 'Export As'], ['mystery', 'Mystery', 'Mystery'], ['save', 'crop it again', 'Save As']];
test('Task 4: every "Watch it" opens under its heading, steps to its end with the right step lit, and closes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL);
  await unlock(page, 3, UNLOCK[3]);
  await expect(page.locator('#panel-3 .watch')).toHaveCount(CLIPS.length);
  for (const [clip, last, step] of CLIPS) {
    const btn = page.locator(`#panel-3 .watch[data-clip="${clip}"]`);
    await btn.click();
    const player = page.locator('#panel-3 li.anim');
    await expect(page.locator(`#panel-3 li.sg:has([data-clip="${clip}"]) + li.anim`)).toHaveCount(1);
    await player.locator('[data-do="play"]').click();   // reduced motion (the test default): it waits for Play
    await expect(player.locator('.wi-cap p')).toContainText('Step', { timeout: 5000 });
    await player.locator('[data-do="play"]').click();
    for (let i = 0; i < 30; i++) await player.locator('[data-do="next"]').click();
    await expect(player.locator('.wi-cap p')).toContainText(last);
    await expect(page.locator('#panel-3 .steps li.now')).toContainText(step);
    await btn.click();
    await expect(player).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('Task 4: "Watch it" fits in the window, and beside Photoshop (half the screen) it zooms in', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(URL);
  await unlock(page, 3, UNLOCK[3]);
  await page.locator('#panel-3 .watch[data-clip="export"]').click();
  const player = page.locator('#panel-3 li.anim'), stage = player.locator('.wi-stage');
  const big = await stage.boundingBox();
  expect(big.height).toBeLessThanOrEqual(720 - 150 + 1);
  expect(big.width).toBeLessThanOrEqual(721);
  await expect(player.locator('.wi-zoom')).toBeHidden();
  await page.setViewportSize({ width: 683, height: 720 });
  await expect(player.locator('.wi-zoom')).toBeVisible();
  await expect(player.locator('.wi-cam')).toHaveAttribute('style', /scale\(/);
});
