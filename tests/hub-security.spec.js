import { test, expect } from '@playwright/test';

// Hardening that GitHub Pages can't do with headers (Knowledge Base/project_security_hardening.md):
// the hub's Content-Security-Policy, its frame guard, the sign-in `state` check, and that the
// Live view shows whatever a student writes on their own evidence file as text, never as HTML.

const COURSE_ID = 'test-course-123';
// A student can set any appProperty on their own evidence file with their own token, and the
// hub shows these to a signed-in teacher. If one ran, it would set window.__xss.
const XSS = '<img src=x onerror="window.__xss=1">';

function evidence(sub, name, props) {
  return {
    id: 'f-' + sub, modifiedTime: new Date(Date.now() - 60000).toISOString(),
    lastModifyingUser: { displayName: name }, owners: [{ displayName: name, permissionId: 'p-' + sub }],
    appProperties: { ogaCourse: COURSE_ID, ogaWork: 'cw-new', ogaSub: sub, ogaSync: '1', ...props },
  };
}
const FILES = [
  evidence('s1', 'Amelia Smith', { ogaScore: '100', ogaLtask: '5/5', ogaLboard: '2400', ogaLboardLabel: XSS }),
  evidence('s2', `Ben ${XSS}`, { ogaScore: '40', ogaLtask: XSS, ogaLboardUnit: XSS }),
];

// A signed-in teacher whose class has one hub assignment, and a record of every CSP violation.
async function openHubAsTeacher(page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('oga_oauth_token', JSON.stringify({ access_token: 'mock-teacher', scope: '', expires_at: Date.now() + 3600000 }));
    localStorage.setItem('oga_hub_last_course', 'test-course-123');
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  await page.route('https://accounts.google.com/**', r => r.abort());
  await page.route('https://www.googleapis.com/oauth2/v3/userinfo', r => r.fulfill({ json: { sub: 't1', email: 'teacher@test.com' } }));
  await page.route('https://www.googleapis.com/drive/**', r => {
    const q = new URL(r.request().url()).searchParams.get('q') || '';
    r.fulfill({ json: { files: q.includes("key='ogaWork'") ? FILES : [] } });
  });
  await page.route('https://classroom.googleapis.com/**', r => {
    const url = r.request().url();
    if (url.includes('/studentSubmissions')) return r.fulfill({ json: { studentSubmissions: [{ id: 's1' }, { id: 's2' }] } });
    if (url.includes('/courseWork')) return r.fulfill({ json: { courseWork: [
      { id: 'cw-new', title: `Binary ${XSS}`, creationTime: '2026-11-17T09:00:00Z', associatedWithDeveloper: true,
        materials: [{ link: { url: 'https://x.github.io/interactive/Y8/Data_Representation/L2_Binary_Addition/1_Binary_Addition.html?courseId=c' } }] },
    ] } });
    if (url.includes('/topics')) return r.fulfill({ json: { topic: [] } });
    return r.fulfill({ json: { courses: [{ id: COURSE_ID, name: '8X Computing' }] } });
  });
  await page.goto('/index.html');
  await expect(page.locator('#btn-live')).toBeVisible();
}

test.describe('Hub security', () => {
  test('student-written fields show as text in the Live view, and the hub breaks no CSP rule', async ({ page }) => {
    await openHubAsTeacher(page);
    await page.locator('#btn-live').click();
    await expect(page.locator('.live-card')).toHaveCount(2);
    await expect(page.locator('#live-panel')).toContainText('Task <img');
    await expect(page.locator('#live-panel')).toContainText(XSS);   // Amelia's board label, as text
    await page.locator('#live-tab-board').click();
    await expect(page.locator('.live-board-title')).toBeVisible();
    await page.locator('#live-tab-improved').click();
    await page.locator('#live-tab-progress').click();
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
    expect(await page.locator('#live-panel img[src="x"]').count()).toBe(0);
    // Everything the hub did (courses, assignments, Drive, the linked page's checkers module) was allowed.
    expect(await page.evaluate(() => window.__csp)).toEqual([]);
  });

  test('Sign in sends a random state and keeps it for the callback', async ({ page }) => {
    let authUrl = null;
    // Google sends the tab straight back to the site, so its sessionStorage can be read.
    await page.route('https://accounts.google.com/**', r => {
      authUrl = new URL(r.request().url());
      r.fulfill({ status: 302, headers: { location: 'http://127.0.0.1:3001/getting-started.html' } });
    });
    await page.goto('/index.html');
    await page.locator('#btnLogin').click();
    await page.waitForURL(/getting-started\.html/);
    const state = authUrl.searchParams.get('state');
    expect(state).toMatch(/^[0-9a-f]{32}$/);
    expect(await page.evaluate(() => sessionStorage.getItem('oga_oauth_state'))).toBe(state);
  });

  test('the callback drops a token that comes back without this tab\'s state', async ({ page }) => {
    const callback = async (hash, sentState) => {
      await page.goto('/getting-started.html');   // no scripts: nothing here picks the token up
      await page.evaluate(s => {
        sessionStorage.clear();
        sessionStorage.setItem('oga_return_url', location.origin + '/getting-started.html?back');
        if (s) sessionStorage.setItem('oga_oauth_state', s);
      }, sentState);
      await page.goto('/oauth-callback.html#' + hash);
      await page.waitForURL(/getting-started\.html\?back/);
      return page.evaluate(() => JSON.parse(sessionStorage.getItem('oga_oauth_token') || 'null'));
    };
    expect(await callback('access_token=someone-elses&expires_in=3600&state=wrong', 'abc123')).toBeNull();
    expect(await callback('access_token=someone-elses&expires_in=3600', 'abc123')).toBeNull();
    expect((await callback('access_token=mine&expires_in=3600&state=abc123', 'abc123'))?.access_token).toBe('mine');
    // A page on an older cached classroom.js sent no state: the return-page check still applies.
    expect((await callback('access_token=mine&expires_in=3600', null))?.access_token).toBe('mine');
  });

  test('in another site\'s frame the hub stops loading and offers its own tab', async ({ page }) => {
    let signInTried = false;
    await page.route('https://accounts.google.com/**', r => { signInTried = true; r.abort(); });
    await page.goto('/getting-started.html');
    await page.evaluate(() => {
      localStorage.setItem('oga_hub_autosignin', '1');   // would normally start a silent sign-in
      const f = document.createElement('iframe');
      f.src = '/index.html';
      f.style.cssText = 'width:800px;height:400px';
      document.body.append(f);
    });
    const hub = page.frameLocator('iframe');
    await expect(hub.locator('#framed')).toContainText('only works in its own tab');
    await expect(hub.locator('#btnLogin')).toHaveCount(0);
    await page.waitForTimeout(1000);
    expect(signInTried).toBe(false);
  });
});
