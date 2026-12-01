// The hub's ⚙ menu (index.html initSettingsMenu) holds what a teacher sets once or rarely needs,
// so the bar keeps just the class, topic and Live. Uses ?demo's made-up teacher.
import { test, expect } from '@playwright/test';

test('settings menu holds the rarely-used teacher tools and closes like a menu', async ({ page }) => {
  await page.goto('/index.html?demo');
  const gear = page.locator('#btn-settings');
  const menu = page.locator('#settings-menu');
  await expect(page.locator('#btn-live')).toBeVisible();
  await expect(menu).toBeHidden();

  await gear.click();
  await expect(menu).toBeVisible();
  await expect(gear).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#settings-account')).toContainText('demo.teacher@example.invalid');
  await expect(menu.getByText('Attach lesson slides')).toBeVisible();
  await expect(page.locator('#btn-sync')).toBeVisible();
  await expect(menu.getByRole('link', { name: /How grading works/ })).toBeVisible();
  await expect(page.locator('#btn-signout')).toBeVisible();

  // Ticking the checkbox keeps the menu open.
  await page.locator('#attach-slides').check();
  await expect(menu).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(gear).toBeFocused();

  await gear.click();
  await page.locator('#content').click({ position: { x: 5, y: 5 } });
  await expect(menu).toBeHidden();
});

test('signed out, the menu has only the grading guide', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('#btn-settings').click();
  await expect(page.locator('#settings-menu').getByRole('link', { name: /How grading works/ })).toBeVisible();
  await expect(page.locator('#btn-sync')).toBeHidden();
  await expect(page.locator('#btn-signout')).toBeHidden();
  await expect(page.locator('#attach-slides')).toBeHidden();
});

// hub-history.js: the score history never runs in the demo (its made-up teacher must never
// send anything), so the switch isn't there and nothing goes to the collector.
test('the score history switch is absent and nothing is sent in the demo', async ({ page }) => {
  const scriptCalls = [];
  page.on('request', r => { if (/script\.google\.com|upload\/drive|\/permissions/.test(r.url())) scriptCalls.push(r.url()); });
  await page.goto('/index.html?demo');
  await expect(page.locator('#btn-live')).toBeVisible();
  await page.locator('#btn-settings').click();
  await expect(page.locator('#btn-sync')).toBeVisible();
  await expect(page.locator('#share-history-row')).toHaveCount(0);
  await expect(page.locator('#btn-grades')).toHaveCount(0);   // suggested grades read the collector too
  expect(scriptCalls).toEqual([]);
});

// Sign-in only changes for a teacher who opted in to the score history: they also get an ID
// token (with a nonce). Everyone else signs in exactly as before.
async function signInUrl(page, setFlag) {
  await page.route('https://accounts.google.com/**', route => route.abort());
  await page.goto('/index.html');
  await page.waitForFunction(() => 'HubHistory' in window);
  if (setFlag) await page.evaluate(() => localStorage.setItem('oga_hist_idtoken', '1'));
  const req = page.waitForRequest(r => r.url().startsWith('https://accounts.google.com/'));
  await page.locator('#btnLogin').click();
  return new URL((await req).url()).searchParams;
}

test('sign-in asks for an ID token only when the score history flag is set', async ({ page }) => {
  const plain = await signInUrl(page, false);
  expect(plain.get('response_type')).toBe('token');
  expect(plain.get('scope')).not.toMatch(/\bopenid\b/);
  expect(plain.has('nonce')).toBe(false);

  const opted = await signInUrl(page, true);
  expect(opted.get('response_type')).toBe('token id_token');
  expect(opted.get('scope')).toMatch(/\bopenid\b/);
  expect(opted.get('nonce')).toMatch(/^[0-9a-f]{32}$/);
});

// Signed out, the switch stays hidden: it only shows once the teacher's school is known.
test('signed out, the score history switch is hidden', async ({ page }) => {
  await page.goto('/index.html');
  await page.waitForFunction(() => 'HubHistory' in window);
  await page.locator('#btn-settings').click();
  await expect(page.locator('#share-history-row')).toBeHidden();
});
