import { test, expect } from '@playwright/test';
import path from 'node:path';
import { mockAsStudent } from './helpers/mockClassroom.js';
import { ARTIST_KEY, UNLOCK, TASKS } from '../Y9/Creative_Media/L1_What_Is_Creative_Media/checkers.js';

// Task 4 (Check your cover) on the lesson page. The checks themselves are in checkers_cover.test.js; this covers the
// tab: upload, results, best score, the page's score, hand-in.
const PAGE = '/Y9/Creative_Media/L1_What_Is_Creative_Media/1_What_Is_Creative_Media.html';
const COVER = TASKS.findIndex(t => t.kind === 'cover');
const FIX = name => path.join(import.meta.dirname, 'fixtures', 'psd', name);
const artist = name => `localStorage.setItem('${ARTIST_KEY}', JSON.stringify({ v: 1, name: '${name}', genre: 'electronic', moods: [], photo: 'duskwave', from: null }))`;
async function openTask(page) {
  await page.locator(`.tab[data-idx="${COVER}"]`).click();
  await expect(page.locator('.tab.active')).toHaveText(/4 · Check your cover/);
  await page.locator(`#panel-${COVER} .unlock-word`).fill(UNLOCK[3]);
  await page.locator(`#panel-${COVER} .unlock-form button`).click();
  await expect(page.locator('#cv-drop')).toBeVisible();
}

test('reads a PSD, marks each check, shows its layers, and keeps the best score', async ({ page }) => {
  await page.addInitScript(artist('Artist Name'));
  await page.goto(PAGE);
  await openTask(page);
  await expect(page.locator('#cv-name')).toHaveValue('Artist Name');   // from Task 2

  await page.locator('#cv-file').setInputFiles(FIX('cover_complete.psd'));
  await expect(page.locator('#cv-now')).toHaveText('8 / 9');
  await expect(page.locator('.cv-check.is-correct')).toHaveCount(8);
  await expect(page.locator('.cv-check.is-wrong')).toHaveCount(1);
  await expect(page.locator('.cv-check.is-wrong textarea')).toHaveValue(/Lorem Ipsum.*outside the picture/);
  await expect(page.locator('.cv-check.is-wrong .step')).toHaveText(/Task 3 › Words/i);
  await expect(page.locator('#cv-layers li')).toHaveCount(7);
  await expect(page.locator('#cv-layers li.flag')).toHaveText(/Lorem Ipsum/);
  await expect(page.locator('#cv-best')).toHaveText('Your best: 89%');
  await expect(page.locator('#cv-status')).toContainText('Open this page from your Classroom assignment');
  // Part credit straight away: 8 of 9 is 89% of one of the page's three core tasks.
  await expect(page.locator('#activity-ui-score')).toContainText(`${Math.round(89 / 3)}%`);

  // A worse file doesn't lower the best.
  await page.locator('#cv-file').setInputFiles(FIX('cover_half.psd'));
  await expect(page.locator('#cv-now')).toHaveText('2 / 9');
  await expect(page.locator('#cv-best')).toHaveText('Your best: 89%');
  await expect(page.locator('.cv-check.is-wrong textarea').first()).toHaveValue(/Solid Color/);

  // Changing the artist's name re-checks the same file; Task 2's artist is left alone.
  await page.locator('#cv-file').setInputFiles(FIX('cover_complete.psd'));
  await page.locator('#cv-name').fill('Duskwave');
  await page.locator('#cv-name').blur();
  await expect(page.locator('#cv-now')).toHaveText('7 / 9');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).name, ARTIST_KEY)).toBe('Artist Name');

  // A reload shows the last check again, and the name typed here.
  await page.reload();
  await page.locator(`.tab[data-idx="${COVER}"]`).click();
  await expect(page.locator('#cv-now')).toHaveText('7 / 9');
  await expect(page.locator('#cv-name')).toHaveValue('Duskwave');
  await expect(page.locator(`.tab[data-idx="${COVER}"]`)).not.toHaveClass(/done/);
});

test('a JPG or a random file gets a message, not a crash', async ({ page }) => {
  await page.goto(PAGE);
  await openTask(page);
  await page.locator('#cv-file').setInputFiles({ name: 'L1_Cover_Mood1.jpg', mimeType: 'image/jpeg', buffer: Buffer.from([0xff, 0xd8, 0xff]) });
  await expect(page.locator('#cv-status')).toHaveText(/the picture you exported.*Pick the \.psd/);
  await page.locator('#cv-file').setInputFiles({ name: 'cover.psd', mimeType: 'application/octet-stream', buffer: Buffer.from('not a psd at all, honest') });
  await expect(page.locator('#cv-status')).toHaveText(/isn't a Photoshop file/);
  await expect(page.locator('#cv-results')).toBeHidden();
});

test('in Classroom: the evidence goes first, then the PSD is uploaded and attached; a worse file is not handed in', async ({ page }) => {
  const COURSE = 'test-course-123';
  await page.addInitScript(artist('Artist Name'));
  await mockAsStudent(page, COURSE, `http://127.0.0.1:3001${PAGE}`);
  const calls = [];
  await page.route('https://www.googleapis.com/upload/drive/**', async route => {
    const req = route.request(), url = req.url();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } });
    if (url.includes('uploadType=resumable')) {
      calls.push(`start ${req.method()} ${JSON.parse(req.postData()).name}`);
      return route.fulfill({ status: 200, body: '', headers: {
        Location: 'https://www.googleapis.com/upload/drive/v3/files?upload_id=session-1',
        'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Location' } });
    }
    if (url.includes('upload_id=session-1')) {
      // The type is the browser's guess: none on Windows (application/octet-stream), image/vnd.adobe.photoshop on Linux
      const type = /^(application\/octet-stream|image\/vnd\.adobe\.photoshop)$/.test(req.headers()['content-type']) ? 'psd-type' : req.headers()['content-type'];
      calls.push(`bytes ${req.method()} ${type}`);   // (Playwright can't see a File body)
      return route.fulfill({ json: { id: 'psd-file-1' }, headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    calls.push('evidence');
    return route.fulfill({ json: { id: 'evidence-file-1' } });
  });
  // mockAsStudent answers every /courseWork URL with the assignment list, submissions included, so this answers those.
  await page.route('https://classroom.googleapis.com/**', route => {
    const url = route.request().url();
    if (url.includes(':modifyAttachments')) {
      calls.push('attach ' + JSON.parse(route.request().postData()).addAttachments[0].driveFile.id);
      return route.fulfill({ json: {} });
    }
    if (url.includes('/studentSubmissions')) return route.fulfill({ json: { studentSubmissions: [{ id: 'mock-submission-123' }] } });
    return route.fallback();
  });
  await page.goto(`${PAGE}?courseId=${COURSE}`);
  await expect(page.locator('#classroom-text')).toContainText('Connected', { timeout: 15000 });
  await openTask(page);

  await page.locator('#cv-file').setInputFiles(FIX('cover_complete.psd'));
  await expect(page.locator('#cv-status')).toHaveText(/Handed in: your file is attached/, { timeout: 15000 });
  expect(calls).toEqual(['evidence', 'attach evidence-file-1', 'start POST L1_Cover_Mood1.psd', 'bytes PUT psd-type', 'attach psd-file-1']);

  // A worse file: checked, scored, but Classroom keeps the better one.
  calls.length = 0;
  await page.locator('#cv-file').setInputFiles(FIX('cover_half.psd'));
  await expect(page.locator('#cv-status')).toHaveText(/Classroom keeps your better file/);
  expect(calls.filter(c => c.startsWith('start'))).toEqual([]);

  // The same score again replaces the file in place: no second attachment.
  await page.locator('#cv-file').setInputFiles(FIX('cover_complete.psd'));
  await expect(page.locator('#cv-status')).toHaveText(/replaced the old one/, { timeout: 15000 });
  expect(calls.filter(c => c.startsWith('start'))).toEqual(['start PATCH L1_Cover_Mood1.psd']);
  expect(calls.filter(c => c === 'attach psd-file-1')).toEqual([]);
});
