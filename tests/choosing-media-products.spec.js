import { test, expect } from '@playwright/test';
import { T1_REQS, T2_REQS } from '../Y10/Component_1/L8.1_Choosing_Media_Products/checkers.js';

const URL = '/Y10/Component_1/L8.1_Choosing_Media_Products/1_Choosing_Your_Media_Products.html';
const box = (page, id) => page.locator(`[id="${id}"]`);
const tick = (page, id) => page.locator(`[data-tick="${id}"]`);
const sentence = id => `My reason about ${id.replace('.', ' ')} comes from watching several important moments very closely`;

async function product(page, tab, name, field, value) {
  await page.locator(`.tab[data-tab="${tab}"]`).click();
  await box(page, tab + '.name').fill(name);
  await page.locator(`input[name="${tab}.${field}"][value="${value}"]`).check();
}
async function prove(page, tab, reqs) {
  for (const r of reqs) {
    await box(page, `${tab}.${r.id}`).fill(r.list ? 'close-up\nmusic\nlighting\ncostume\nfast cuts' : sentence(`${tab}.${r.id}`));
    await tick(page, `${tab}.${r.id}`).check();
  }
}

test('a tick unlocks only with a proving sentence, and goes when the sentence does', async ({ page }) => {
  await page.goto(URL);
  await box(page, 'brief.theme').fill('technology');
  await product(page, 'mi', 'Netflix', 'type', 'film');
  await expect(page.locator('[data-prod="mi"]')).toContainText('platform');
  await box(page, 'mi.name').fill('Wall-E');
  await expect(page.locator('label[for="mi.fit"]')).toHaveText('How does Wall-E link to the theme of technology?');
  await expect(tick(page, 'mi.fit')).toBeDisabled();
  await box(page, 'mi.fit').fill(sentence('mi.fit'));
  await tick(page, 'mi.fit').check();
  await expect(page.locator('[data-req="mi.fit"]')).toHaveClass(/done/);
  await page.reload();
  await page.locator('.tab[data-tab="mi"]').click();
  await expect(tick(page, 'mi.fit')).toBeChecked();
  await box(page, 'mi.fit').fill('Robots');
  await expect(tick(page, 'mi.fit')).not.toBeChecked();
});

test('Task 2 reuses a Task 1 product, and asks for a reason when it is not moving image', async ({ page }) => {
  await page.goto(URL);
  await product(page, 'mi', 'Wall-E', 'type', 'film');
  await page.locator('.tab[data-tab="a"]').click();
  await page.locator('[data-use="a|mi"]').click();
  await expect(box(page, 'a.name')).toHaveValue('Wall-E');
  await expect(page.locator('[data-req="a.fit"]')).toBeHidden();
  await page.locator('input[name="a.kind"][value="live"]').check();
  await expect(page.locator('[data-req="a.convince"]')).toBeHidden();
  await page.locator('input[name="a.kind"][value="print"]').check();
  await expect(page.locator('[data-req="a.convince"]')).toBeVisible();
});

test('proving everything reaches 100% and sends a score that never drops', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL);
  await page.evaluate(() => { window.__g = []; window.Classroom.submitGrade = (p, t) => window.__g.push([p, t]); });
  const brief = { theme: 'technology', audience: 'families', m1: 'robots', m2: 'inventions', m3: 'phones' };
  for (const [f, v] of Object.entries(brief)) await box(page, 'brief.' + f).fill(v);
  for (const [tab, name, type] of [['mi', 'Wall-E', 'film'], ['pr', 'Wired, May issue', 'mag'], ['in', 'Portal 2', 'game']]) {
    await product(page, tab, name, 'type', type);
    await prove(page, tab, T1_REQS);
  }
  for (const [tab, name] of [['a', 'Hugo'], ['b', 'Back to the Future']]) {
    await product(page, tab, name, 'kind', 'live');
    await prove(page, tab, T2_REQS.filter(r => r.when !== 'notMoving'));
  }
  await expect(page.locator('#pct')).toHaveText('100% proven');
  await expect(page.locator('#done-banner')).toHaveClass(/show/);
  const sent = await page.evaluate(() => window.__g);
  expect(sent.at(-1)).toEqual([100, 'Choosing Your Media Products']);
  expect(sent.map(s => s[0])).toEqual(sent.map(s => s[0]).sort((x, y) => x - y));
  await page.locator('.tab[data-tab="all"]').click();
  await expect(page.locator('#sum')).toContainText('Back to the Future');
  await expect(page.locator('#left')).toContainText('Everything is proven');
  expect(errors).toEqual([]);
});
