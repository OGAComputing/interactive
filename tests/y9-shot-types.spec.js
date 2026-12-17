import { test, expect } from '@playwright/test';
import { mockAsStudent } from './helpers/mockClassroom.js';
import { REVEALS, CHOICES, ORDERS, UNLOCK, ARTIST_KEY, orderAnswer } from '../Y9/Creative_Media/L2_Lights_Camera_Shot_Types/checkers.js';

const URL = '/Y9/Creative_Media/L2_Lights_Camera_Shot_Types/1_Lights_Camera_Shot_Types.html';
const KEY = 'y9cm_l2_shot_types';
const tab = (page, i) => page.locator(`.tab[data-idx="${i}"]`);
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
async function unlock(page, i) {
  await tab(page, i).click();
  await page.locator(`#panel-${i} .unlock-word`).fill(UNLOCK[2]);
  await page.locator(`#panel-${i} .unlock-form button`).click();
  await expect(page.locator('.tab.locked')).toHaveCount(0);
}

const errors = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); });
test.afterEach(() => expect(errors, 'page errors').toEqual([]));

test('warm-up: opens first, and the right order goes gold', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('#panel-6')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-topic', 'Creative_Media');
  const right = orderAnswer(ORDERS.sizes.lists[0]);
  for (let n = 0; n < right.length; n++) {
    const card = page.locator(`.ocard[data-qw="${right[n]}"]`);
    for (let k = 0; k < 5 && await card.evaluate(el => [...el.parentElement.children].indexOf(el)) > n; k++) await card.locator('[data-move="-1"]').click();
  }
  await page.locator('#check-6').click();
  await expect(tab(page, 6)).toHaveClass(/gold/);
  await expect(page.locator('.ocard[data-qw="n_els"] .olbl')).toContainText('(extreme long shot)');
});

test('Task 1: each solved round counts at once; a wrong guess costs time and shows a clue', async ({ page }) => {
  await page.goto(URL);
  await tab(page, 0).click();
  const box = page.locator('#panel-0 .reveal-game'), rounds = REVEALS.name.rounds;
  const answer = async () => rounds.find(r => r.id === id).a;
  let id = await box.locator('.round').getAttribute('data-qw');
  await expect(box.locator('.subject img').last()).toBeVisible();
  await box.locator(`.guess[data-guess="${await answer()}"]`).click();
  expect((await saved(page)).answers._best_name).toBeCloseTo(1 / 6);
  id = await box.locator('.round').getAttribute('data-qw');
  await box.locator(`.guess:not([data-guess="${await answer()}"])`).first().click();
  await expect(page.locator('#feedback-0')).toHaveClass(/wrong/);
  await expect(box.locator('.clues li')).toHaveCount(2);
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.coolUntil = {}; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload();
  await tab(page, 0).click();
  for (let n = 1; n < rounds.length; n++) {
    id = await box.locator('.round').getAttribute('data-qw');
    await box.locator(`.guess[data-guess="${await answer()}"]`).click();
  }
  await expect(tab(page, 0)).toHaveClass(/done/);
});

test('Tasks 2 and 3: pins on the right parts and the right reasons finish both', async ({ page }) => {
  await page.goto(URL);
  await tab(page, 1).click();
  const at = { a_sky: [45, 4], a_near: [45, 90], a_heads: [80, 80], a_alone: [12.5, 20] };
  for (const [id, [x, y]] of Object.entries(at)) {
    await page.locator(`.hs-find[data-find="${id}"]`).click();
    const img = page.locator(`.hs-pic:has([data-find="${id}"]) .hs-stage > img`), b = await img.boundingBox();
    await img.click({ position: { x: b.width * x / 100, y: b.height * y / 100 } });
  }
  await page.locator('#check-1').click();
  await expect(tab(page, 1)).toHaveClass(/gold/);
  await tab(page, 2).click();
  for (const [id, c] of Object.entries(CHOICES.why)) await page.locator(`input[name="${id}"][value="${c.a}"]`).check();
  await page.locator('#check-2').click();
  await expect(tab(page, 2)).toHaveClass(/gold/);
});

test('Part 2: the plan says what is missing, then fills the step card; explaining the cut finishes', async ({ page }) => {
  await page.addInitScript(k => localStorage.setItem(k, JSON.stringify({ v: 1, name: 'Midnight Static', genre: 'rock', moods: ['dark', 'cool', 'wild'], photo: 'kairo' })), ARTIST_KEY);
  await page.goto(URL);
  await tab(page, 3).click();
  await expect(page.locator('#panel-3 .lockbox [data-goto="7"]')).toBeVisible();
  await unlock(page, 3);
  await expect(page.locator('#plan-who')).toHaveText("Midnight Static's first video");
  const clip = id => page.locator(`.clip-btn[data-clip="${id}"]`);
  await expect(page.locator('#artist-chip')).toContainText('Midnight Static');
  // The tests run with reduced motion, so the previews start paused: one plays while it is pointed at, or all from the button.
  const paused = id => clip(id).locator('video').evaluate(v => v.paused);
  await clip('mic').hover();
  await expect.poll(() => paused('mic')).toBe(false);
  expect(await paused('city')).toBe(true);
  await page.locator('#clips-play').click();
  await expect.poll(() => paused('city')).toBe(false);
  await page.locator('#clips-play').click();
  await expect.poll(() => paused('city')).toBe(true);
  for (const id of ['mic', 'city', 'hands', 'stage']) await clip(id).click();
  await clip('keys').click();   // a fifth is refused
  await expect(page.locator('.slot.filled')).toHaveCount(4);
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toHaveText(/establishing shot/);
  await expect(page.locator('.slot[data-qw="p1"]')).toHaveClass(/is-wrong/);
  await page.locator('.slot[data-qw="p1"] [data-shift="1"]').click();
  await expect(page.locator('#slot-0')).toHaveValue('City');
  await page.locator('#check-3').click();
  await expect(page.locator('#feedback-3')).toHaveText(/artist is missing/);
  await expect(page.locator('.star-line')).toHaveClass(/is-wrong/);
  await expect(page.locator('.star-btn')).toHaveCount(3);   // never in front of the close-up
  await page.locator('[data-star="hands"]').click();
  await expect(page.locator('#star-at')).toHaveValue('Hands up');
  await expect(page.locator('.slot[data-qw="p3"] .me')).toBeVisible();
  await page.locator('#check-3').click();
  await expect(tab(page, 3)).toHaveClass(/gold/);
  await expect(page.locator('#clip-files p:first-of-type code')).toHaveText(['Clip_City.mp4', 'Clip_Mic.mp4', 'Clip_Hands.mp4', 'Clip_Stage.mp4', 'AI_Kairo_cutout.png']);
  await tab(page, 4).click();
  await expect(page.locator('#plan-strip li')).toHaveCount(4);
  await expect(page.locator('#star-clip')).toHaveText('Hands up');
  await page.locator('#panel-4 [data-goto-task="5"]').click();
  await page.locator('#panel-5 textarea').nth(0).fill('I started with the city because it shows us the place first.');
  await page.locator('#panel-5 textarea').nth(1).fill('I chose a cold blue one because my artist is moody and the video feels lonely.');
  await page.locator('#check-5').click();
  await expect(tab(page, 5)).toHaveClass(/done/);
  await page.reload();
  await tab(page, 3).click();
  await expect(page.locator('#slot-1')).toHaveValue('Microphone');
});

test('★ You\'re the director: a long piece of writing with a word count, kept when the page reloads', async ({ page }) => {
  await page.goto(URL);
  await tab(page, 7).click();
  const boxes = page.locator('#panel-7 textarea');
  await expect(boxes).toHaveCount(4);
  await boxes.first().fill('The song is about leaving home.');
  await expect(page.locator('#d_idea-n')).toHaveText('6 words · aim for at least 25');
  await page.locator('#check-7').click();
  await expect(page.locator('#feedback-7')).toHaveText(/4 parts in red need more/);
  await page.reload();
  await tab(page, 7).click();
  await expect(boxes.first()).toHaveValue('The song is about leaving home.');
});

test('no artist on this PC: the page asks who they are, and keeps the answer', async ({ page }) => {
  await page.goto(URL);
  await page.locator('#artist-chip').click();
  await page.locator('#pick-name').fill('Blue Hour');
  await page.locator('.art-opt[data-artist="duskwave"]').click();
  await expect(page.locator('#artist-pick')).toBeHidden();
  await page.reload();
  await expect(page.locator('#artist-chip')).toContainText('Blue Hour');
  await tab(page, 7).click();
  await expect(page.locator('#panel-7 [data-artist-name]')).toHaveText('Blue Hour');
});

test('another computer: the artist is found in Lesson 1\'s work evidence on their Drive', async ({ page, baseURL }) => {
  await mockAsStudent(page, 'test-course-123', baseURL + URL);
  await page.route('https://www.googleapis.com/drive/v3/files**', route => {
    const url = decodeURIComponent(route.request().url()).replace(/\+/g, ' ');
    if (url.includes('/ev1/export')) return route.fulfill({ contentType: 'text/plain; charset=utf-8', body: '1 · Their name\nResponse\nBlue Hour\n· Three mood words\nResponse\ncool, dark, calm\n· Their photo\nResponse\nDUSKWAVE Electronic duo\n' });
    return route.fulfill({ json: { files: url.includes('What Is Creative Media_ — Work Evidence') ? [{ id: 'ev1' }] : [] } });
  });
  await page.goto(URL + '?courseId=test-course-123');
  await expect(page.locator('#artist-chip')).toContainText('Blue Hour', { timeout: 15000 });
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), ARTIST_KEY)).toEqual({ v: 1, name: 'Blue Hour', photo: 'duskwave', moods: ['cool', 'dark', 'calm'] });
});

test.describe('with motion on', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  test('the clip previews play by themselves', async ({ page }) => {
    await page.goto(URL);
    await unlock(page, 3);
    const city = page.locator('.clip-btn[data-clip="city"]');
    await city.scrollIntoViewIfNeeded();
    await expect(city.locator('video')).toHaveClass(/on/);
    await expect(page.locator('#clips-play')).toContainText('Pause');
  });
});
