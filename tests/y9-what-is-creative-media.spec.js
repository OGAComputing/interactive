import { test, expect } from '@playwright/test';
import { PRODUCTS, REVEALS, CHOICES, UNLOCK, ARTIST_KEY, ARTISTS, TEXTURES } from '../Y9/Creative_Media/L1_What_Is_Creative_Media/checkers.js';

const URL = '/Y9/Creative_Media/L1_What_Is_Creative_Media/1_What_Is_Creative_Media.html';
const bin = Object.fromEntries(PRODUCTS.map(p => [p.id, p.bin]));

async function unlock(page, idx, word = UNLOCK[3]) {
  await page.locator(`.tab[data-idx="${idx}"]`).click();
  await page.locator(`#panel-${idx} .unlock-word`).fill(word);
  await page.locator(`#panel-${idx} .unlock-form button`).click();
  await expect(page.locator(`#panel-${idx} .lockbox`)).toHaveCount(0);
}

test('opens on the warm-up with the sectors defined, the Y9 theme and the Creative Media accent; Parts 2 and 3 open with their words', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-5')).toBeVisible();
  await expect(page.locator('#panel-5 .key div')).toHaveCount(3);
  await expect(page.locator('body')).toHaveAttribute('data-year', '9');
  await expect(page.locator('body')).toHaveAttribute('data-topic', 'Creative_Media');
  expect(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--accent').trim().toLowerCase())).toBe('#f472b6');
  for (const i of [2, 3, 4, 7]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await page.locator('.tab[data-idx="2"]').click();
  await expect(page.locator('#panel-2 .lockbox [data-goto="6"]')).toBeVisible();   // wait on the Part 1 ★
  await unlock(page, 2, UNLOCK[2]);                                                   // the artist part on its own
  for (const i of [3, 4, 7]) await expect(page.locator(`.tab[data-idx="${i}"]`)).toHaveClass(/locked/);
  await unlock(page, 3);
  await expect(page.locator('.tab.locked')).toHaveCount(0);
  // Light mode, as in Station Zero: the switch sits in the masthead and is remembered.
  await page.locator('.masthead .theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('Task 1: the 16 cards are dealt one at a time; a right sort goes gold', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="0"]').click();
  const panel = page.locator('#panel-0');
  await expect(panel.locator('.deal-count')).toHaveText('Card 1 of 16');
  for (let n = 0; n < PRODUCTS.length; n++) {
    const top = panel.locator('.tray .chip').first();
    const id = await top.getAttribute('data-qw');
    await top.click();
    await panel.locator(`.bin[data-bin="${bin[id]}"]`).click();
  }
  await page.locator('#check-0').click();
  await expect(page.locator('#feedback-0')).toHaveText(/first time/);
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/gold/);
});

test('★ Who made it?: the next clue comes on a timer; a wrong guess starts the cooldown but shows no extra clue; right guesses solve every round', async ({ page }) => {
  await page.goto(URL);
  await page.locator('.tab[data-idx="1"]').click();
  const box = page.locator('#panel-1 .reveal-game');
  // The picture sits in a fixed frame beside the clues; clicking it shows it bigger.
  await box.locator('.round .frame').click();
  await expect(page.locator('#zoom-dlg img')).toBeVisible();
  await page.locator('#zoom-dlg .close').click();
  // First round: one clue and the countdown to the next.
  await expect(box.locator('.clues li')).toHaveCount(1);
  await expect(box.locator('.clue-next')).toHaveText(/Clue 2 in \d+ s/);
  // Guess wrong once.
  const firstId = await box.locator('.round').getAttribute('data-qw');
  const first = REVEALS.jobs.rounds.find(r => r.id === firstId);
  const wrong = REVEALS.jobs.opts.find(o => o[0] !== first.a)[0];
  await box.locator(`.guess[data-guess="${wrong}"]`).click();
  await expect(page.locator('#feedback-1')).toHaveClass(/wrong/);
  await expect(box.locator('.clues li')).toHaveCount(1);
  await expect(box.locator(`.guess[data-guess="${first.a}"]`)).toBeDisabled();
  // Skip the cooldown (it survives a reload, so clear it in storage), then solve every round.
  await page.evaluate(() => {
    const k = 'y9cm_l1_what_is_creative_media', s = JSON.parse(localStorage.getItem(k));
    s.coolUntil = {}; localStorage.setItem(k, JSON.stringify(s));
  });
  await page.reload();
  await page.locator('.tab[data-idx="1"]').click();
  for (let n = 0; n < REVEALS.jobs.rounds.length; n++) {
    const id = await box.locator('.round').getAttribute('data-qw');
    await box.locator(`.guess[data-guess="${REVEALS.jobs.rounds.find(r => r.id === id).a}"]`).click();
  }
  await expect(page.locator('.tab[data-idx="1"]')).toHaveClass(/done/);
  await expect(box.locator('.file')).toHaveCount(REVEALS.jobs.rounds.length);
});

test('Task 2: an unfinished artist says what is missing; "Can\'t decide?" fills it; it is saved for the whole unit', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 2, UNLOCK[2]);
  await expect(page.locator('#panel-2 .ai-note')).toHaveCount(1);   // the AI notice once, above the photos
  await page.locator('#art-name').fill('Midnight Static');
  await page.locator('#check-2').click();
  await expect(page.locator('#feedback-2')).toHaveText(/genre/);
  await expect(page.locator('#panel-2 [data-qw="a_name"]')).toHaveClass(/is-correct/);
  await expect(page.locator('#panel-2 [data-qw="a_genre"]')).toHaveClass(/is-wrong/);

  // Own choices: genre, three moods (a fourth is refused), a photo.
  await page.locator('.pill', { hasText: 'Rock' }).click();
  for (const m of ['dark', 'wild', 'retro', 'calm']) await page.locator(`.mood[data-mood="${m}"]`).click();
  await expect(page.locator('#art-moods')).toHaveValue('dark, wild, retro');
  await page.locator('.photo input[value="statichearts"]').check({ force: true });
  await page.locator('#check-2').click();
  await expect(page.locator('.tab[data-idx="2"]')).toHaveClass(/done/);
  const saved = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), ARTIST_KEY);
  expect(saved).toMatchObject({ v: 1, name: 'Midnight Static', genre: 'rock', moods: ['dark', 'wild', 'retro'], photo: 'statichearts' });

  // "Can't decide?" swaps in a bank artist, and Task 3 names that artist's photo.
  await page.locator('#art-suggest').click();
  const picked = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), ARTIST_KEY);
  expect(picked.from).toBe(picked.photo);
  await expect(page.locator('.preview-art b')).toHaveText(picked.name);
  await unlock(page, 3);
  await expect(page.locator('#assets .dl-artist b')).toHaveText(picked.name);   // Task 4 shows the artist they made
  await expect(page.locator('#assets .dl-artist img')).toHaveAttribute('src', /^data:image/);

  // A reload keeps it.
  await page.reload();
  await page.locator('.tab[data-idx="2"]').click();
  await expect(page.locator('#art-name')).toHaveValue(picked.name);
});

test('Task 3: no artist yet sends them to Task 2; with one, pick a texture and one button downloads both from Drive', async ({ page }) => {
  const asked = [];
  await page.route('https://drive.google.com/**', route => { asked.push(route.request().url()); route.fulfill({ status: 204, body: '' }); });
  await page.goto(URL);
  await unlock(page, 3);
  await expect(page.locator('#assets .dl-artist')).toContainText('Create your artist in Task 2 first');
  await expect(page.locator('#dl-both')).toBeDisabled();
  await page.locator('#assets [data-goto-task="2"]').click();
  await expect(page.locator('#panel-2')).toBeVisible();

  await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ v: 1, name: 'Kai', genre: 'hiphop', moods: ['dark'], photo: 'kairo', from: null })), ARTIST_KEY);
  await page.reload();
  await page.locator('.tab[data-idx="3"]').click();
  await expect(page.locator('#assets .dl-artist b')).toHaveText('Kai');
  await expect(page.locator('#dl-both')).toBeDisabled();                 // still needs a texture
  await page.locator('#assets .dl-pick', { hasText: 'Neon' }).click();
  await expect(page.locator('#dl-msg')).toHaveText('AI_Kairo_studio.jpg and neon.jpg');
  await page.locator('#dl-both').click();
  const kairo = ARTISTS.find(a => a.id === 'kairo').drive, neon = TEXTURES.find(t => t.id === 'neon').drive;
  await expect.poll(() => asked.length).toBe(2);
  expect(asked[0]).toContain(`export=download&id=${kairo}`);
  expect(asked[1]).toContain(`export=download&id=${neon}`);
  await expect(page.locator(`#assets a[href*="${neon}/view"]`)).toHaveCount(1);   // the way in if nothing downloads
  // The picks are remembered.
  await page.reload();
  await page.locator('.tab[data-idx="3"]').click();
  await expect(page.locator('#assets input[name="dl-tex"][value="neon"]')).toBeChecked();
});

test('Task 3: the step card is there, with no questions and no dot; it points to Task 4', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3);
  await expect(page.locator('#panel-3 .steps li.sg')).toHaveCount(8);   // ends at Export (Mood 2 is the ★ Two moods)
  await expect(page.locator('#panel-3 .q')).toHaveCount(0);
  await expect(page.locator('#dot-3')).toBeHidden();
  await page.locator('#panel-3 [data-goto-task="8"]').click();
  await expect(page.locator('#panel-8')).toBeVisible();
});

test('Task 3: "Watch it" plays each step group under its heading, steps through, and closes', async ({ page }) => {
  await page.goto(URL);
  await unlock(page, 3);
  await expect(page.locator('#panel-3 .watch')).toHaveCount(8);
  const blend = page.locator('#panel-3 .watch[data-clip="blend"]');
  await blend.click();
  const player = page.locator('#panel-3 li.anim');
  await expect(player).toHaveCount(1);
  await expect(page.locator('#panel-3 li.sg:has([data-clip="blend"]) + li.anim')).toHaveCount(1);   // right under its heading
  await expect(player.locator('.doc img.masked')).toHaveCount(1);                                   // starts from the cut-out
  await player.locator('[data-do="play"]').click();   // reduced motion (the test default): it waits for Play
  await expect(player.locator('.wi-cap p')).toContainText('Step 7', { timeout: 5000 });
  await player.locator('[data-do="play"]').click();   // pause
  for (let i = 0; i < 20; i++) await player.locator('[data-do="next"]').click();
  await expect(player.locator('.wi-cap p')).toContainText('double exposure');
  await expect(page.locator('#panel-3 .steps li.now')).toContainText('Create Clipping Mask');
  await blend.click();
  await expect(player).toHaveCount(0);
});

test('Task 3: "Watch it" fits in the window, and beside Photoshop (half the screen) it zooms in and follows the mouse', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(URL);
  await unlock(page, 3);
  await page.locator('#panel-3 .watch[data-clip="cut"]').click();
  const player = page.locator('#panel-3 li.anim'), stage = player.locator('.wi-stage');
  const big = await stage.boundingBox();
  expect(big.height).toBeLessThanOrEqual(720 - 150 + 1);   // never taller than the window, with room for the controls
  expect(big.width).toBeLessThanOrEqual(721);
  await expect(player.locator('.wi-zoom')).toBeHidden();    // wide enough to read: the whole screen
  // Half of a 1366 px screen: the drawing zooms in on the cursor; the button shows the whole screen instead.
  await page.setViewportSize({ width: 683, height: 720 });
  await expect(player.locator('.wi-zoom')).toBeVisible();
  await expect(player.locator('.wi-cam')).toHaveAttribute('style', /scale\(/);
  await player.locator('[data-do="next"]').click();
  await player.locator('.wi-zoom').click();
  await expect(player.locator('.wi-cam')).not.toHaveAttribute('style', /scale\(/);
  await expect(player.locator('.wi-zoom')).toHaveText(/Follow the mouse/);
});
