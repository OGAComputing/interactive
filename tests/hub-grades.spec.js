// The hub's ⚙ Suggested grades panel (hub-history.js), Overall view: a Y8 class's hub
// assessment (placed across the trust by the collector) and a project marked in Classroom,
// combined by the strands in grade-weights.json. hub-history.test.js covers the sums; this
// checks the wiring: what is fetched, what is shown, and a strand chosen by hand.
import { test, expect } from '@playwright/test';

const COURSE = '555';
const SUB = '1001';
const ASSESS = 'Y8/Python Unit 1/L6_Assessment/1_Python_Assessment.html';
const b64url = o => Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const idToken = nonce => `${b64url({ alg: 'RS256' })}.${b64url({ sub: SUB, nonce, exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;

const works = [
  { id: '11', title: 'Python assessment', creationTime: '2026-11-10T09:00:00Z', maxPoints: 100, associatedWithDeveloper: true,
    materials: [{ link: { url: `https://example.github.io/interactive/${encodeURI(ASSESS)}` } }] },
  { id: '22', title: 'Media project', creationTime: '2026-11-20T09:00:00Z', maxPoints: 20, topicId: 't1' },
  { id: '33', title: 'Homework quiz', creationTime: '2026-11-21T09:00:00Z', maxPoints: 10, topicId: 't2' },
];
const subs = {
  11: [{ id: 's1', userId: 'u1' }, { id: 's2', userId: 'u2' }, { id: 's3', userId: 'u3' }],
  22: [{ id: 'm1', userId: 'u1', assignedGrade: 18 }, { id: 'm2', userId: 'u2', assignedGrade: 10 }, { id: 'm3', userId: 'u3' }],
  33: [{ id: 'q1', userId: 'u1', assignedGrade: 3 }, { id: 'q2', userId: 'u2', assignedGrade: 9 }, { id: 'q3', userId: 'u3', assignedGrade: 5 }],
};
const files = [
  { id: 'f1', owners: [{ displayName: 'Amy Zed' }], appProperties: { ogaSub: 's1', ogaWork: '11', ogaScore: '90', ogaLver: '1' } },
  { id: 'f2', owners: [{ displayName: 'Ben Young' }], appProperties: { ogaSub: 's2', ogaWork: '11', ogaScore: '50', ogaLver: '1' } },
  { id: 'f3', owners: [{ displayName: 'Cat Xu' }], appProperties: { ogaSub: 's3', ogaWork: '11', ogaScore: '60', ogaLver: '1' } },
];
const places = Array.from({ length: 101 }, (_, x) => Math.round((x - 50) / 20 * 100) / 100);
const collector = { ok: true, source: 'GCSE Mathematics (test)', cumulative: [4.48, 12.62, 22.30, 34.42, 53.77, 71.76, 84.10, 92.35, 98.08],
  tests: { 11: { n: 400, tagged: null, versions: { 1: { cuts: [], nVersion: 200, classes: 4, shift: 0, anchored: true, places } } } } };

async function signedInTeacher(page) {
  const asked = [];
  await page.route('https://accounts.google.com/**', r => r.abort());
  await page.route('https://script.google.com/**', r => {
    const body = JSON.parse(r.request().postData() || '{}');
    asked.push(body);
    r.fulfill({ json: body.tests ? collector : { ok: true, grades: { ...collector.tests[body.workId], source: collector.source } } });
  });
  await page.route('https://www.googleapis.com/**', r => {
    const url = decodeURIComponent(r.request().url());
    if (url.includes('/oauth2/v3/userinfo')) return r.fulfill({ json: { sub: SUB, email: 'a.teacher@grange.outwood.com' } });
    if (url.includes('/drive/v3/files?')) return r.fulfill({ json: { files: files.filter(f => url.includes(`value='${f.appProperties.ogaWork}'`)) } });
    return r.fulfill({ json: {} });
  });
  await page.route('https://classroom.googleapis.com/**', r => {
    const url = decodeURIComponent(r.request().url());
    const sub = /courseWork\/(\d+)\/studentSubmissions/.exec(url);
    if (sub) return r.fulfill({ json: { studentSubmissions: subs[sub[1]] || [] } });
    if (/courses\/\d+\/courseWork\?/.test(url)) return r.fulfill({ json: { courseWork: works } });
    if (/courses\/\d+\/topics/.test(url)) return r.fulfill({ json: { topic: [{ topicId: 't1', name: 'Media' }, { topicId: 't2', name: 'Homework' }] } });
    if (/\/v1\/courses\?/.test(url)) return r.fulfill({ json: { courses: [{ id: COURSE, name: '8X/Cs1', ownerId: SUB, courseState: 'ACTIVE' }] } });
    return r.fulfill({ json: {} });
  });
  await page.addInitScript(([token, course, sub]) => {
    if (sessionStorage.getItem('oga_hub_token')) return;
    sessionStorage.setItem('oga_hist_nonce', 'n1');
    sessionStorage.setItem('oga_hub_token', JSON.stringify({ access_token: 'tok', expires_at: Date.now() + 3600000, id_token: token }));
    localStorage.setItem('oga_hub_last_course', course);
    localStorage.setItem('oga_hist_optin_' + sub, '1');
  }, [idToken('n1'), COURSE, SUB]);
  await page.goto('/index.html');
  return asked;
}

test('the overall grade combines the hub assessment and work marked in Classroom, by strand', async ({ page }) => {
  const asked = await signedInTeacher(page);
  await page.locator('#btn-settings').click();
  await page.locator('#btn-grades').click();
  const body = page.locator('#grades-body');
  await expect(page.locator('#grades-work')).toHaveValue('overall');
  await expect(body.locator('.grades-table').first()).toBeVisible();

  // One request for every hub test of the class, never names.
  const req = asked.find(a => a.tests);
  expect(req.tests).toEqual([{ work: ASSESS, workId: '11' }]);
  expect(JSON.stringify(asked)).not.toMatch(/Amy|Zed|u1/);

  // Programming (the assessment, by its hub topic) and Media (the Classroom topic "Media").
  const head = body.locator('.grades-table').first().locator('th');
  await expect(head).toHaveText(['Student', 'Programming', 'Media', 'Overall']);
  const rows = body.locator('.grades-table').first().locator('tbody tr');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0).locator('td').first()).toHaveText('Cat Xu');   // surname order
  await expect(rows.nth(2)).toContainText('Amy Zed');
  await expect(rows.nth(0).locator('.grades-flag')).toHaveAttribute('title', /Missed or not marked yet: Media project/);
  await expect(body).toContainText(/Media project is marked in Classroom/);

  // The homework quiz's topic is in no strand, so it isn't counted until the teacher chooses one.
  const quiz = body.locator('select[aria-label="Strand for Homework quiz"]');
  await body.getByText(/^Work counted/).click();
  await expect(quiz).toHaveValue('-');
  await quiz.selectOption('Data representation');
  await expect(body.locator('.grades-table').first().locator('th')).toHaveText(['Student', 'Programming', 'Data representation', 'Media', 'Overall']);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('oga_grade_strands')))).toEqual({ 33: 'Data representation' });

  // Each test's own view is still there.
  await page.locator('#grades-work').selectOption('11');
  await expect(body.locator('.grades-table').first().locator('th')).toHaveText(['Student', 'Score', 'Suggested grade']);
});
