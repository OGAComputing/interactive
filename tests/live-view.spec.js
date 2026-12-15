import { test, expect } from '@playwright/test';
import { mockAsStudent } from './helpers/mockClassroom.js';

// The Live view: classroom.js puts setLive fields on the evidence file, and the hub's
// Live panel reads them back. hub-live.test.js covers the row/leaderboard logic.

const HOST = '/Y8/Python Unit 2/L4_Functions/1_Functions.html';
const COURSE_ID = 'test-course-123';
const AUTH_TIMEOUT = 15000;

// Every evidence upload's metadata part (the JSON with appProperties).
async function captureUploads(page) {
  const uploads = [];
  await page.route('https://www.googleapis.com/upload/drive/**', route => {
    const body = route.request().postData() || '';
    const meta = body.match(/\{"name".*?"appProperties":\{.*?\}\}/);
    uploads.push(meta ? JSON.parse(meta[0]).appProperties : null);
    route.fulfill({ json: { id: 'mock-drive-file-id' } });
  });
  return uploads;
}

test.describe('classroom.js setLive', () => {
  test.beforeEach(async ({ page }) => {
    await mockAsStudent(page, COURSE_ID, `http://127.0.0.1:3001${HOST}`);
    // mockAsStudent's handler matches '/courseWork' before '/studentSubmissions', so the
    // submission lookup never finds one; answer it properly (a later route wins).
    await page.route('https://classroom.googleapis.com/**/studentSubmissions**', r => r.fulfill({ json: { studentSubmissions: [{ id: 'mock-submission-123' }] } }));
    // The host page loads Pyodide, which freezes the page for 5 s or more on a busy machine and
    // holds up setLive's 1 s timer. Nothing here runs Python, so never load it (local copy or CDN).
    await page.route('**/pyodide/**', r => r.abort());
  });

  test('live fields go up with the grade', async ({ page }) => {
    const uploads = await captureUploads(page);
    await page.goto(`${HOST}?courseId=${COURSE_ID}`);
    await expect(page.locator('#classroom-text')).toContainText('Connected', { timeout: AUTH_TIMEOUT });
    await page.evaluate(() => {
      window.Classroom.setLive({ task: '1/5' }, 'Live Test');
      window.Classroom.submitGrade(20, 'Live Test');
    });
    await expect.poll(() => uploads.length).toBe(1);
    expect(uploads[0]).toMatchObject({ ogaScore: '20', ogaLtask: '1/5', ogaWork: 'mock-cw-123', ogaSub: 'mock-submission-123' });
    await page.waitForTimeout(1500);   // the fields went with the grade: no live-only upload follows
    expect(uploads).toHaveLength(1);
  });

  test('watchGhosts opens the file from the ID in the assignment, and says how each check went', async ({ page }) => {
    let description = 'Play.\n\n👻 Think Town ghosts file: ghostfile_123456';
    const searches = [];
    await page.route(/classroom\.googleapis\.com\/v1\/courses\/[^/]+\/courseWork\/mock-cw-123\?fields=description/, r => r.fulfill({ json: { description } }));
    await page.route('https://www.googleapis.com/drive/v3/files?*', r => { searches.push(r.request().url()); r.fulfill({ json: { files: [] } }); });
    await page.route('https://www.googleapis.com/drive/v3/files/ghostfile_123456?*', r =>
      r.fulfill({ json: { appProperties: { ogaGhost: COURSE_ID, ogaGW: 'mock-cw-123', ogaGT: String(Date.now()), ogaGP0: 'ab2.3.0.0' } } }));
    await page.goto(`${HOST}?courseId=${COURSE_ID}`);
    await expect(page.locator('#classroom-text')).toContainText('Connected', { timeout: AUTH_TIMEOUT });
    const firstCheck = () => page.evaluate(() => new Promise(done => {
      const stop = window.Classroom.watchGhosts((props, why) => { stop(); done({ props, why }); }, 60000);
    }));
    const found = await firstCheck();
    expect(found.why).toBe('id.ok');
    expect(found.props.ogaGP0).toBe('ab2.3.0.0');
    expect(searches).toEqual([]);   // no Drive search when the assignment names the file
    // No line in the assignment and nothing found by search: 'none', with no ghosts.
    description = 'Play.';
    expect(await firstCheck()).toEqual({ props: null, why: 'none' });
    expect(searches).toHaveLength(1);
  });

  test('a live-only update keeps the saved score and waits its turn', async ({ page }) => {
    const uploads = await captureUploads(page);
    await page.goto(`${HOST}?courseId=${COURSE_ID}`);
    await expect(page.locator('#classroom-text')).toContainText('Connected', { timeout: AUTH_TIMEOUT });
    await page.evaluate(() => window.Classroom.setLive({ board: 1840, boardLabel: 'Carry Rush', 'bad key': 1 }, 'Live Test'));
    await expect.poll(() => uploads.length).toBe(1);
    expect(uploads[0]).toMatchObject({ ogaLboard: '1840', ogaLboardLabel: 'Carry Rush' });
    expect(uploads[0]).not.toHaveProperty('ogaScore');   // Drive keeps the score already on the file
    expect(Object.keys(uploads[0]).some(k => k.includes(' '))).toBe(false);

    // The next one is held for the 20-second limit, and an unchanged one is never sent.
    await page.evaluate(() => {
      window.Classroom.setLive({ board: 2000 }, 'Live Test');
      window.Classroom.setLive({ board: 2000 }, 'Live Test');
    });
    await page.waitForTimeout(1500);
    expect(uploads).toHaveLength(1);
  });
});

// ── Hub Live panel ───────────────────────────────────────────────────────────

const now = Date.now();
const evidence = (sub, name, minsAgo, props, work = 'cw-new') => ({
  id: 'f-' + sub + work, modifiedTime: new Date(now - minsAgo * 60000).toISOString(),
  lastModifyingUser: { displayName: name }, owners: [{ displayName: name, permissionId: 'p-' + name }],
  appProperties: { ogaCourse: COURSE_ID, ogaWork: work, ogaSub: sub, ogaSync: '1', ...props },
});
const FILES = [
  evidence('s1', 'Amelia Smith', 1, { ogaScore: '100', ogaLtask: '5/5', ogaLboard: '2400', ogaLboardLabel: 'Carry Rush X7' }),
  evidence('s2', 'Ben Jones', 2, { ogaScore: '60', ogaLtask: '3/5', ogaLboard: '3100', ogaLboardLabel: 'Carry Rush X7' }),
  evidence('s3', 'Cara Lee', 25, { ogaScore: '20', ogaLtask: '1/5' }),
  evidence('s4', 'Dan Ward', 3, { ogaScore: '80', ogaLtask: '5/5' }),
  // Another class's file must not show up.
  { ...evidence('s9', 'Zed Other', 1, { ogaScore: '90' }), appProperties: { ogaCourse: 'other', ogaWork: 'cw-new', ogaSub: 's9' } },
];
// The Drone, weeks earlier: Amelia 1st, Ben 2nd, Dan 3rd, Cara 4th. Now Dan is 2nd.
const OLD_FILES = [['o1', 'Amelia Smith', 100], ['o2', 'Ben Jones', 90], ['o3', 'Dan Ward', 30], ['o4', 'Cara Lee', 10]]
  .map(([sub, name, score]) => evidence(sub, name, 60 * 24 * 40, { ogaScore: String(score) }, 'cw-old'));

async function mockHubTeacher(page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('oga_oauth_token', JSON.stringify({ access_token: 'mock-teacher', scope: '', expires_at: Date.now() + 3600000 }));
    localStorage.setItem('oga_hub_last_course', 'test-course-123');
  });
  await page.route('https://accounts.google.com/**', r => r.abort());
  await page.route('https://www.googleapis.com/oauth2/v3/userinfo', r => r.fulfill({ json: { sub: 't1', email: 'teacher@test.com' } }));
  const driveQueries = [];
  await page.route('https://www.googleapis.com/drive/**', r => {
    const q = new URL(r.request().url()).searchParams.get('q') || '';
    driveQueries.push(q);
    r.fulfill({ json: { files: q.includes("value='cw-old'") ? OLD_FILES : q.includes("key='ogaWork'") ? FILES : [] } });
  });
  const classroomUrls = [];
  await page.route('https://classroom.googleapis.com/**', r => {
    const url = r.request().url();
    classroomUrls.push(url);
    if (url.includes('/studentSubmissions')) return r.fulfill({ json: { studentSubmissions: [{ id: 's1' }, { id: 's2' }, { id: 's3' }, { id: 's4' }] } });
    if (url.includes('/courseWork')) return r.fulfill({ json: { courseWork: [
      { id: 'cw-old', title: 'The Drone', creationTime: '2026-10-01T09:00:00Z', associatedWithDeveloper: true,
        materials: [{ link: { url: 'https://x.github.io/interactive/Y9/Python/L5_Functions/1_The_Drone_PRIMM.html?courseId=c' } }] },
      { id: 'cw-new', title: 'Binary Addition', creationTime: '2026-11-17T09:00:00Z', associatedWithDeveloper: true,
        materials: [{ link: { url: 'https://x.github.io/interactive/Y8/Data_Representation/L2_Binary_Addition/1_Binary_Addition.html?courseId=c' } }] },
      { id: 'cw-hand', title: 'Made by hand', creationTime: '2026-11-17T10:00:00Z' },
    ] } });
    if (url.includes('/topics')) return r.fulfill({ json: { topic: [] } });
    return r.fulfill({ json: { courses: [{ id: COURSE_ID, name: '8X Computing' }, { id: 'course-9y', name: '9Y Computing' }] } });
  });
  driveQueries.classroomUrls = classroomUrls;
  return driveQueries;
}

test.describe('Hub Live panel', () => {
  test('shows progress for the newest hub assignment and a leaderboard', async ({ page }) => {
    const driveQueries = await mockHubTeacher(page);
    await page.goto('/index.html');
    await expect(page.locator('#btn-live')).toBeVisible();
    await expect(page.locator('#course-search')).toHaveValue('8X Computing');
    await page.locator('#btn-live').click();

    const panel = page.locator('#live-panel');
    await expect(panel).toBeVisible();
    await expect(page.locator('#live-work')).toHaveValue('cw-new');
    await expect(page.locator('#live-work option')).toHaveCount(2);   // the hand-made post is left out
    expect(driveQueries.some(q => q.includes("key='ogaWork' and value='cw-new'"))).toBe(true);

    await expect(page.locator('#live-summary')).toHaveText('4 of 4 started · 2 finished · 1 with no save in 10 min');
    // Needs help first: Cara (20%, idle), Ben (60%), then the finished: Dan (80%, all done), Amelia (100%).
    await expect(page.locator('.live-card .live-name')).toHaveText(['Cara L.', 'Ben J.', 'Dan W.', 'Amelia S.']);
    await expect(page.locator('.live-card').first()).toContainText('No save 10 min');
    await expect(page.locator('.live-card').nth(1)).toContainText('60% · Task 3/5');
    await expect(page.locator('.live-card').nth(2).locator('.live-chip.done')).toHaveText('✓ Done');
    await expect(page.locator('.live-card').last().locator('.live-chip.perfect')).toHaveText('★ 100% perfect');
    // Amelia has finished and is on the game: her game score replaces the bar. Ben still has tasks left.
    await expect(page.locator('.live-card').last().locator('.live-game')).toContainText('2,400');
    await expect(page.locator('.live-card').last()).toContainText('Carry Rush X7');
    await expect(page.locator('.live-card').last().locator('.live-bar')).toHaveCount(0);
    await expect(page.locator('.live-game')).toHaveCount(1);
    await expect(panel).not.toContainText('Zed');

    await page.locator('#live-tab-board').click();
    await expect(page.locator('#live-tab-board')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.live-board-title')).toHaveText('Carry Rush X7');
    await expect(page.locator('.live-board li .live-who')).toHaveText(['Ben J.', 'Amelia S.']);
    await expect(page.locator('.live-board li').first()).toContainText('3,100');
    // Every assignment also has a Top 10 by score.
    await page.locator('.live-board-pick [data-board="Top 10"]').click();
    await expect(page.locator('.live-board-title')).toHaveText('Top 10 · Score');
    await expect(page.locator('.live-board li .live-who')).toHaveText(['Amelia S.', 'Dan W.', 'Ben J.', 'Cara L.']);
    await expect(page.locator('.live-board li').nth(1)).toContainText('80%');

    // Most improved, against the assignment set at least 2 days earlier: Dan climbed 3rd → 2nd.
    await page.locator('#live-tab-improved').click();
    await expect(page.locator('#live-compare')).toBeVisible();
    await expect(page.locator('#live-compare')).toHaveValue('cw-old');
    await expect(page.locator('.live-improved li')).toHaveCount(1);
    await expect(page.locator('.live-improved li').first()).toContainText('Dan W.');
    await expect(page.locator('.live-improved li').first()).toContainText('3rd → 2nd place');
    await expect(page.locator('.live-improved li').first()).toContainText('30% → 80%');
    await expect(page.locator('.live-improved li').first()).toContainText('Already top 2');
    await page.locator('#live-tab-board').click();

    // The board says nothing about most improved until the teacher reveals it: then the name
    // (no places or scores) in a banner, and their row marked when they're on the board.
    await expect(page.locator('.live-mi-banner')).toHaveCount(0);
    await page.getByRole('button', { name: 'Reveal most improved' }).click();
    await expect(page.locator('.live-mi-banner')).toContainText('Dan W.');
    await expect(page.locator('.live-mi-banner')).not.toContainText('%');
    await page.locator('.live-board-pick [data-board="Top 10"]').click();
    await expect(page.locator('.live-board li.is-mi .live-who')).toHaveText('Dan W.Most improved');
    await page.getByRole('button', { name: 'Hide most improved' }).click();
    await expect(page.locator('.live-mi-banner')).toHaveCount(0);
    await expect(page.locator('.live-board li.is-mi')).toHaveCount(0);

    // Dressed as the lesson: Y8 Data Representation's light theme and indigo accent.
    await expect(panel).toHaveAttribute('data-year', '8');
    await expect(panel).toHaveAttribute('data-topic', 'Data_Representation');
    await expect(panel).not.toHaveAttribute('data-skin', /./);
    expect(await panel.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(238, 245, 251)');
    expect(await page.locator('.live-top').evaluate(el => getComputedStyle(el).borderBottomColor)).toBe('rgb(99, 102, 241)');

    // A Y9 Python chapter switches to Station Zero.
    await page.locator('#live-work').selectOption('cw-old');
    await expect(panel).toHaveAttribute('data-skin', 'station-zero');
    await expect(page.locator('#live-heading')).toHaveText('Station Zero · Crew monitor');

    // The hub itself keeps its own look: shared.css is layered under it.
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(15, 28, 46)');

    // A class with no hub assignments, picked from the panel's own class list.
    await page.locator('#live-course').selectOption('course-9y');
    await expect.poll(() => driveQueries.classroomUrls.some(u => u.includes('/courses/course-9y/courseWork'))).toBe(true);

    // Closing the Live view syncs the grades the lesson saved.
    const syncs = () => driveQueries.filter(q => q.includes("key='ogaSync'")).length;
    const before = syncs();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect.poll(syncs).toBeGreaterThan(before);
  });

  test('a hidden student appears nowhere until shown again from the Hidden list', async ({ page }) => {
    await mockHubTeacher(page);
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('.live-card')).toHaveCount(4);
    await expect(page.locator('#live-hidden-btn')).toBeHidden();

    // Hidden from their Progress card: gone from Progress, every board, Most improved and the reveal.
    await page.getByRole('button', { name: 'Hide Ben Jones from the Live view' }).click();
    await page.getByRole('button', { name: 'Hide Dan Ward from the Live view' }).click();
    await expect(page.locator('.live-card')).toHaveCount(2);
    await expect(page.locator('#live-body')).not.toContainText(/Ben|Dan/);
    await expect(page.locator('#live-hidden-btn')).toContainText('2');
    await expect(page.locator('#live-hidden-pop')).toBeHidden();   // names only when asked for
    await page.locator('#live-tab-board').click();
    await expect(page.locator('.live-board li .live-who')).toHaveText(['Amelia S.']);
    await expect(page.locator('.live-board li').first()).toContainText('🥇');
    await page.locator('.live-board-pick [data-board="Top 10"]').click();
    await expect(page.locator('#live-body')).not.toContainText(/Ben|Dan/);
    await page.getByRole('button', { name: 'Reveal most improved' }).click();
    await expect(page.locator('.live-mi-banner')).toContainText('Not decided yet');   // Dan was the one
    await page.locator('#live-tab-improved').click();
    await expect(page.locator('#live-body')).not.toContainText('Dan');

    // Remembered next time; the Hidden list shows how they're doing, for the teacher to check.
    await page.reload();
    await page.locator('#btn-live').click();
    await page.locator('#live-hidden-btn').click();
    await expect(page.locator('#live-hidden-btn')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#live-hidden-pop li')).toHaveCount(2);
    await expect(page.locator('#live-hidden-pop li').first()).toContainText('Ben Jones');
    await expect(page.locator('#live-hidden-pop li').first()).toContainText('60% · Task 3/5');
    await page.keyboard.press('Escape');   // closes the list, not the Live view
    await expect(page.locator('#live-hidden-pop')).toBeHidden();
    await expect(page.locator('#live-panel')).toBeVisible();

    // Shown again from the list, which stays open for the next one.
    await page.locator('#live-hidden-btn').click();
    await page.getByRole('button', { name: 'Show Ben Jones again' }).click();
    await expect(page.locator('#live-hidden-pop li')).toHaveCount(1);
    await page.getByRole('button', { name: 'Show Dan Ward again' }).click();
    await expect(page.locator('#live-hidden-btn')).toBeHidden();
    await expect(page.locator('.live-card')).toHaveCount(4);
  });

  test('Station Zero L7: the docking time goes into the assignment, and only for that page', async ({ page }) => {
    await mockHubTeacher(page);
    const L7 = { id: 'cw-l7', title: 'Last Stand', creationTime: '2026-12-02T09:00:00Z', associatedWithDeveloper: true, description: 'Open the link.',
      materials: [{ link: { url: 'https://x.github.io/interactive/Y9/Python/L7_Targeted_Practice/1_Targeted_Practice.html?courseId=c' } }] };
    const patches = [];
    await page.route('https://classroom.googleapis.com/**', r => {
      const url = r.request().url();
      if (r.request().method() === 'PATCH') {
        const body = JSON.parse(r.request().postData());
        patches.push({ url, body });
        L7.description = body.description;
        return r.fulfill({ json: { ...L7 } });
      }
      if (/\/courseWork\?/.test(url)) return r.fulfill({ json: { courseWork: [L7] } });
      return r.fallback();
    });
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('#live-work')).toHaveValue('cw-l7');
    const row = page.locator('#live-dock-row');
    await expect(row).toBeVisible();
    await expect(page.locator('#live-dock-note')).toContainText('5 minutes before the bell');
    await expect(page.locator('#live-dock-clear')).toBeHidden();

    // A time later today (unless the test runs in the last minutes of the day).
    const later = new Date(Date.now() + 30 * 60000);
    test.skip(later.getDate() !== new Date().getDate(), 'too close to midnight');
    const hhmm = `${String(later.getHours()).padStart(2, '0')}:${String(later.getMinutes()).padStart(2, '0')}`;
    await page.locator('#live-dock').fill(hhmm);
    await page.locator('#live-dock-set').click();
    await expect.poll(() => patches.length).toBe(1);
    expect(patches[0].url).toContain('/courseWork/cw-l7?updateMask=description');
    expect(patches[0].body.description.startsWith('Open the link.\n\n⏱ Station Zero: the rescue ship docks at ' + hhmm + ' on ')).toBe(true);
    await expect(page.locator('#live-dock-note')).toContainText('Countdown starts at');
    await expect(page.locator('#live-dock-clear')).toBeVisible();

    // A time already gone is refused; Clear takes the line out and keeps the rest.
    await page.locator('#live-dock').fill('00:00');
    await page.locator('#live-dock-set').click();
    await expect(page.locator('#live-dock-note')).toContainText('already passed');
    await page.locator('#live-dock-clear').click();
    await expect.poll(() => patches.length).toBe(2);
    expect(patches[1].body.description).toBe('Open the link.');
  });

  test('the Leaderboard shows each lesson part unlock word, hidden until clicked', async ({ page }) => {
    await mockHubTeacher(page);
    const CM = { id: 'cw-cm', title: 'What is creative media?', creationTime: '2026-12-08T09:00:00Z', associatedWithDeveloper: true,
      materials: [{ link: { url: 'https://x.github.io/interactive/Y9/Creative_Media/L1_What_Is_Creative_Media/1_What_Is_Creative_Media.html?courseId=c' } }] };
    await page.route('https://classroom.googleapis.com/**', r => /\/courseWork\?/.test(r.request().url()) ? r.fulfill({ json: { courseWork: [CM] } }) : r.fallback());
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('#live-work')).toHaveValue('cw-cm');
    await page.locator('#live-tab-board').click();
    const btn2 = page.locator('[data-word="2"]');
    await expect(btn2).toHaveText(/Show Part 2 word/);
    await expect(page.locator('[data-word="3"]')).toHaveText(/Show Part 3 word/);
    await expect(page.locator('.live-words')).toHaveCount(0);   // nothing on the projector until clicked
    await btn2.click();
    await expect(page.locator('.live-word-text')).toHaveText(['signed']);
    await expect(btn2).toHaveAttribute('aria-pressed', 'true');
    await btn2.click();
    await expect(page.locator('.live-words')).toHaveCount(0);
  });

  test('Y7 Decomposition: Progress and the Leaderboard show the Part 2 word (UNLOCK_WORDS)', async ({ page }) => {
    await mockHubTeacher(page);
    const TT = { id: 'cw-tt', title: 'Decomposition', creationTime: '2026-12-08T09:00:00Z', associatedWithDeveloper: true,
      materials: [{ link: { url: 'https://x.github.io/interactive/Y7/Computational_Thinking/L1_Decomposition/1_Decomposition.html?courseId=c' } }] };
    await page.route('https://classroom.googleapis.com/**', r => /\/courseWork\?/.test(r.request().url()) ? r.fulfill({ json: { courseWork: [TT] } }) : r.fallback());
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('#live-work')).toHaveValue('cw-tt');
    const tb = page.locator('#live-words-bar [data-word="2"]');   // on Progress: small, in the toolbar
    await expect(tb).toHaveText(/Show Part 2 word/);
    await tb.click();
    await expect(tb).toHaveText(/Part 2:\s*kickoff/);
    await expect(tb).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.live-words')).toHaveCount(0);   // no big banner on Progress
    await page.locator('#live-tab-board').click();              // the Leaderboard shows it big
    await expect(page.locator('#live-words-bar')).toBeHidden();
    await expect(page.locator('.live-word-text')).toHaveText(['kickoff']);
    await expect(page.locator('#live-body [data-word="2"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('a lesson with no unlock words has no word buttons', async ({ page }) => {
    await mockHubTeacher(page);
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('#live-work')).toHaveValue('cw-new');
    await page.locator('#live-tab-board').click();
    await expect(page.locator('.live-board-title')).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('[data-word]')).toHaveCount(0);
  });

  test('the docking row stays hidden for other assignments', async ({ page }) => {
    await mockHubTeacher(page);
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('#live-work')).toHaveValue('cw-new');
    await expect(page.locator('#live-dock-row')).toBeHidden();
  });

  // Think Town's ghosts: the class's file ID goes into the assignment, and the Leaderboard shows
  // how each step of the relay is going. Only for Y7 Computational Thinking.
  const ttFile = (sub, name, ghost) => evidence(sub, name, 1, { ogaScore: '40', ogaLtask: '5/5', ogaLboard: '30', ogaLboardLabel: 'Think Town',
    ogaLtt: '3.0.0.1', ogaLttMe: `1.2.${sub}x`, ...(ghost ? { ogaLttG: ghost } : {}) }, 'cw-tt');
  async function mockThinkTown(page, link) {
    await mockHubTeacher(page);
    const TT = { id: 'cw-tt', title: 'Decomposition', creationTime: '2026-12-08T09:00:00Z', associatedWithDeveloper: true, description: 'Play Think Town.',
      materials: [{ link: { url: `https://x.github.io/interactive/${link}?courseId=c` } }] };
    const patches = [];
    await page.route('https://classroom.googleapis.com/**', r => {
      const url = r.request().url();
      if (r.request().method() === 'PATCH') { patches.push(url); TT.description = JSON.parse(r.request().postData()).description; return r.fulfill({ json: { ...TT } }); }
      if (/\/courseWork\?/.test(url)) return r.fulfill({ json: { courseWork: [TT] } });
      if (/\/courseWork\/cw-tt\?/.test(url)) return r.fulfill({ json: { description: TT.description } });
      if (new RegExp(`/courses/${COURSE_ID}\\?`).test(url)) return r.fulfill({ json: { name: '7k/Cs2', courseGroupEmail: '7k@example.invalid' } });
      return r.fallback();
    });
    await page.route('https://www.googleapis.com/drive/**', r => {
      const req = r.request(), q = new URL(req.url()).searchParams.get('q') || '';
      if (req.method() === 'POST') return r.fulfill({ json: { id: 'ghostfile_123456' } });
      if (req.method() === 'PATCH') return r.fulfill({ json: { id: 'ghostfile_123456' } });
      r.fulfill({ json: { files: q.includes("key='ogaWork'") ? [ttFile('s1', 'Amelia Smith', 'search.ok'), ttFile('s2', 'Ben Jones', 'none'), ttFile('s3', 'Cara Lee', '')] : [] } });
    });
    return { TT, patches };
  }

  test('Think Town: the Leaderboard shows the ghost check, and the file ID goes into the assignment', async ({ page }) => {
    const { TT, patches } = await mockThinkTown(page, 'Y7/Computational_Thinking/L1_Decomposition/1_Decomposition.html');
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('#live-work')).toHaveValue('cw-tt');
    await page.locator('#live-tab-board').click();
    const check = page.locator('.live-ghostcheck');
    await expect(check).toContainText('1 see the others · 1 can\'t find the file · 1 not in the game yet');
    await expect(check).toContainText('by search: 1');
    await expect.poll(() => patches.length).toBe(1);
    expect(patches[0]).toContain('/courseWork/cw-tt?updateMask=description');
    expect(TT.description).toBe('Play Think Town.\n\n👻 Think Town ghosts file: ghostfile_123456');
    await page.locator('#live-refresh').click();
    await expect(check).toContainText(/Hub: sent 3 players at .*; file ID is in the assignment ✓/);
  });

  test('no other lesson gets the ghost check, and its assignment is never changed', async ({ page }) => {
    // The same Think Town fields, but on a Y9 page: nothing.
    const { patches } = await mockThinkTown(page, 'Y9/Python/L5_Functions/1_The_Drone_PRIMM.html');
    await page.goto('/index.html');
    await page.locator('#btn-live').click();
    await expect(page.locator('#live-work')).toHaveValue('cw-tt');
    await page.locator('#live-tab-board').click();
    await expect(page.locator('.live-board-title')).toBeVisible();
    await page.locator('#live-refresh').click();
    await page.waitForTimeout(500);
    await expect(page.locator('.live-ghostcheck')).toHaveCount(0);
    expect(patches).toEqual([]);
  });
});
