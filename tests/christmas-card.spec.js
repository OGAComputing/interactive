import { test, expect } from '@playwright/test';
import path from 'node:path';
import { UNLOCK, ZONES, FIXES, STACK_ORDERS, TASKS } from '../Seasonal/Christmas/checkers.js';

// UI wiring for the Christmas Photoshop card. The checks themselves are in checkers.test.js and checkers_card.test.js.
const PAGE = '/Seasonal/Christmas/Christmas_Card.html';
const CARD = TASKS.findIndex(t => t.kind === 'card');
const FIX = name => path.join(import.meta.dirname, 'fixtures', 'psd', name);

test('Task 1: jobs are placed by clicking, wrong ones go back to the tray, and a wait follows', async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator('#ps-art .doc .words').first()).toHaveText('Merry Christmas');   // the Watch it drawing of Photoshop, with the finished ★ card (graded: drawn twice)
  await expect(page.locator('.job')).toHaveCount(ZONES.length);
  // Everything one place along: all wrong.
  for (let k = 0; k < ZONES.length; k++) {
    await page.locator('.job', { hasText: ZONES[(k + 1) % ZONES.length].job }).click();
    await page.locator(`.zone[data-zone="${ZONES[k].id}"]`).click();
  }
  await expect(page.locator('.job')).toHaveCount(0);
  await page.locator('#check-0').click();
  await expect(page.locator('.zone.is-wrong')).toHaveCount(ZONES.length);
  await expect(page.locator('#check-0')).toHaveText(/Wait \d+ s/);
  await expect(page.locator('.job')).toHaveCount(ZONES.length);   // back in the tray
  // Jobs can't be moved during the wait; then they are placed right.
  await expect(page.locator('#check-0')).toHaveText('Check', { timeout: 8000 });
  for (const z of ZONES) {
    await page.locator('.job', { hasText: z.job }).click();
    await page.locator(`.zone[data-zone="${z.id}"]`).click();
  }
  await page.locator('#check-0').click();
  await expect(page.locator('.zone.is-correct')).toHaveCount(ZONES.length);
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
  await expect(page.locator('.tab[data-idx="0"]')).not.toHaveClass(/gold/);
});

test('Task 2: the stack is reordered with the buttons and the card preview follows it', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('.tab[data-idx="1"]').click();
  const order = async () => page.locator('#lp-rows .lp-row').evaluateAll(rs => rs.map(r => r.dataset.layer));
  const want = ['words', 'snow', 'snowman', 'bg'];
  for (let k = 0; k < want.length; k++) {
    while ((await order()).indexOf(want[k]) > k) await page.locator(`#lp-rows .lp-row[data-layer="${want[k]}"] [data-move="-1"]`).click();
  }
  expect(await order()).toEqual(want);
  await expect(page.locator('#stack-preview .scene > div')).toHaveCount(4);
  await page.locator('#check-1').click();
  await expect(page.locator('#feedback-1')).toHaveText(/Right first time/);
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/gold/);
  await page.reload();
  await page.locator('.tab[data-idx="1"]').click();
  expect(await order()).toEqual(want);
});

test('Task 3: each broken stack is fixed on its own panel, and marked on its own', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('.tab[data-idx="2"]').click();
  await expect(page.locator('#wrongs .q')).toHaveCount(FIXES.length);
  const order = id => page.locator(`#wrongs [data-card="${id}"] .lp-row`).evaluateAll(rs => rs.map(r => r.dataset.layer));
  // Fix all but the last card with the ▲ buttons; its picture follows its own stack.
  const want = STACK_ORDERS[0];
  for (const f of FIXES.slice(0, -1)) {
    for (let k = 0; k < want.length; k++) {
      while ((await order(f.id)).indexOf(want[k]) > k) await page.locator(`#wrongs [data-card="${f.id}"] .lp-row[data-layer="${want[k]}"] [data-move="-1"]`).click();
    }
    expect(await order(f.id)).toEqual(want);
    await expect(page.locator(`#wrongs .q[data-q="${f.id}"] .fix-preview .l-words`)).toHaveCSS('z-index', '4');
  }
  await page.locator('#check-2').click();
  await expect(page.locator('#wrongs .q.is-wrong')).toHaveCount(1);
  await expect(page.locator('#wrongs .q.is-correct')).toHaveCount(FIXES.length - 1);
  await expect(page.locator('#feedback-2')).toHaveText(/2 of 3 fixed/);
  await page.reload();
  await page.locator('.tab[data-idx="2"]').click();
  expect(await order(FIXES[0].id)).toEqual(want);
});

test('Part 2 is locked until the word; the .psd checker marks a real file and keeps the best', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator(`.tab[data-idx="${CARD}"]`).click();
  await expect(page.locator('#cv-drop')).toBeHidden();
  await page.locator(`#panel-${CARD} .unlock-word`).fill('snow');
  await page.locator(`#panel-${CARD} .unlock-form button`).click();
  await expect(page.locator(`#panel-${CARD} .unlock-msg`)).toHaveText(/not the word/);
  await page.locator(`#panel-${CARD} .unlock-word`).fill(UNLOCK[2]);
  await page.locator(`#panel-${CARD} .unlock-form button`).click();
  await expect(page.locator('#cv-drop')).toBeVisible();

  await page.locator('#cv-file').setInputFiles(FIX('cover_complete.psd'));
  await expect(page.locator('#cv-now')).toHaveText('3 / 5');
  await expect(page.locator('#cv-checks .cv-check.is-wrong')).toHaveCount(2);
  await expect(page.locator('#cv-stars .cv-check')).toHaveCount(4);
  await expect(page.locator('#cv-best')).toHaveText('Your best: 60%');
  await expect(page.locator('#cv-status')).toContainText('Open this page from your Classroom assignment');

  await page.locator('#cv-file').setInputFiles(FIX('cover_half.psd'));
  await expect(page.locator('#cv-now')).toHaveText('1 / 5');
  await expect(page.locator('#cv-best')).toHaveText('Your best: 60%');

  await page.locator('#cv-file').setInputFiles({ name: 'Christmas_Card.jpg', mimeType: 'image/jpeg', buffer: Buffer.from([0xff, 0xd8, 0xff]) });
  await expect(page.locator('#cv-status')).toHaveText(/flat picture.*Pick the \.psd/);

  // Part 2 stays open after a reload, with the last check shown.
  await page.reload();
  await page.locator(`.tab[data-idx="${CARD}"]`).click();
  await expect(page.locator('#cv-now')).toHaveText('1 / 5');
});

test('"Watch it" plays each step group under its heading, and the ★ card carries on from Task 4', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('.tab[data-idx="4"]').click();
  await page.locator('#panel-4 .unlock-word').fill(UNLOCK[2]);
  await page.locator('#panel-4 .unlock-form button').click();
  await expect(page.locator('#panel-4 .watch')).toHaveCount(5);
  const snow = page.locator('#panel-4 .watch[data-clip="snow"]');
  await snow.click();
  const player = page.locator('#panel-4 li.anim');
  await expect(page.locator('#panel-4 li.sg:has([data-clip="snow"]) + li.anim')).toHaveCount(1);   // right under its heading
  await expect(player.locator('.doc img.masked')).toHaveCount(1);                                  // starts from the cut-out animal
  for (let i = 0; i < 12; i++) await player.locator('[data-do="next"]').click();
  await expect(player.locator('.wi-cap p')).toContainText('the snow stays');
  await expect(player.locator('.doc .L-sn')).toHaveCSS('mix-blend-mode', 'screen');
  await expect(page.locator('#panel-4 .steps li.now')).toContainText('Screen');
  await snow.click();
  await expect(player).toHaveCount(0);

  await page.locator('.tab[data-idx="6"]').click();
  await expect(page.locator('#panel-6 .watch')).toHaveCount(5);
  // "When it's done" under each ★ touch; the glitter's also shows the mistake (not clipped: over the whole card)
  await expect(page.locator('#panel-6 .end-ex:not(.wrong)')).toHaveCount(4);
  await expect(page.locator('#panel-6 li[data-end="inside"] .end-ex:not(.wrong) .doc img.L-gl')).toHaveCount(0);
  await expect(page.locator('#panel-6 li[data-end="inside"] .end-ex.wrong .doc img.L-gl')).toHaveCount(1);
  await page.locator('#panel-6 .watch[data-clip="inside"]').click();
  const star = page.locator('#panel-6 li.anim');
  await expect(star.locator('.doc .words')).toContainText('Merry Christmas');                     // Task 4's words are there
  for (let i = 0; i < 12; i++) await star.locator('[data-do="next"]').click();
  await expect(star.locator('.wi-cap p')).toContainText('inside the letters');
  await expect(star.locator('.doc img.L-gl')).toHaveCount(0);                                      // clipped: only in the words

  // ★ Depth: a second snow under the animal (on Screen), and the front snow softened
  await page.locator('#panel-6 .watch[data-clip="inside"]').click();
  await page.locator('#panel-6 .watch[data-clip="depth"]').click();
  for (let i = 0; i < 16; i++) await star.locator('[data-do="next"]').click();
  await expect(star.locator('.wi-cap p')).toContainText('looks closer');
  await expect(star.locator('.doc .L-snb')).toHaveCSS('mix-blend-mode', 'screen');
  await expect(star.locator('.doc .L-sn')).toHaveCSS('opacity', '0.4');
});
