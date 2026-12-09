import { test, expect } from '@playwright/test';
import path from 'node:path';
import { mockAsStudent } from './helpers/mockClassroom.js';
import { ARTIST_KEY } from '../Y9/Creative_Media/L1_What_Is_Creative_Media/checkers_cover.js';

// The checks themselves are in checkers_cover.test.js; this covers the page: upload, results, best score, hand-in.
const PAGE = '/Y9/Creative_Media/L1_What_Is_Creative_Media/2_Check_Your_Cover.html';
const FIX = name => path.join(import.meta.dirname, 'fixtures', 'psd', name);
const artist = name => `localStorage.setItem('${ARTIST_KEY}', JSON.stringify({ v: 1, name: '${name}', genre: 'electronic', moods: [], photo: 'duskwave', from: null }))`;

test('reads a PSD, marks each check, shows its layers, and keeps the best score', async ({ page }) => {
  await page.addInitScript(artist('Artist Name'));
  await page.goto(PAGE);
  await expect(page.locator('#artist-name')).toHaveValue('Artist Name');   // from page 1

  await page.locator('#psd-file').setInputFiles(FIX('cover_complete.psd'));
  await expect(page.locator('#score-now')).toHaveText('8 / 9');
  await expect(page.locator('.check.correct')).toHaveCount(8);
  await expect(page.locator('.check.wrong')).toHaveCount(1);
  await expect(page.locator('.check.wrong textarea')).toHaveValue(/Lorem Ipsum.*outside the picture/);
  await expect(page.locator('.check.wrong .step')).toHaveText(/Task 4 › Words/i);
  await expect(page.locator('#layers li')).toHaveCount(7);
  await expect(page.locator('#layers li.flag')).toHaveText(/Lorem Ipsum/);
  await expect(page.locator('#score-best')).toHaveText('Your best: 89%');
  await expect(page.locator('#status')).toContainText('Open this page from your Classroom assignment');

  // A worse file doesn't lower the best.
  await page.locator('#psd-file').setInputFiles(FIX('cover_half.psd'));
  await expect(page.locator('#score-now')).toHaveText('2 / 9');
  await expect(page.locator('#score-best')).toHaveText('Your best: 89%');
  await expect(page.locator('.check.wrong textarea').first()).toHaveValue(/Solid Color/);

  // Changing the artist's name re-checks the same file, and updates page 1's artist.
  await page.locator('#psd-file').setInputFiles(FIX('cover_complete.psd'));
  await page.locator('#artist-name').fill('Duskwave');
  await page.locator('#artist-name').blur();
  await expect(page.locator('#score-now')).toHaveText('7 / 9');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).name, ARTIST_KEY)).toBe('Duskwave');

  // A reload shows the last check again.
  await page.reload();
  await expect(page.locator('#score-now')).toHaveText('7 / 9');
});

test('a JPG or a random file gets a message, not a crash', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('#psd-file').setInputFiles({ name: 'L1_Cover_Mood1.jpg', mimeType: 'image/jpeg', buffer: Buffer.from([0xff, 0xd8, 0xff]) });
  await expect(page.locator('#status')).toHaveText(/the picture you exported.*Pick the \.psd/);
  await page.locator('#psd-file').setInputFiles({ name: 'cover.psd', mimeType: 'application/octet-stream', buffer: Buffer.from('not a psd at all, honest') });
  await expect(page.locator('#status')).toHaveText(/isn't a Photoshop file/);
  await expect(page.locator('#results')).toBeHidden();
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

  await page.locator('#psd-file').setInputFiles(FIX('cover_complete.psd'));
  await expect(page.locator('#status')).toHaveText(/Handed in: your file is attached/, { timeout: 15000 });
  expect(calls).toEqual(['evidence', 'attach evidence-file-1', 'start POST L1_Cover_Mood1.psd', 'bytes PUT psd-type', 'attach psd-file-1']);

  // A worse file: checked, scored, but Classroom keeps the better one.
  calls.length = 0;
  await page.locator('#psd-file').setInputFiles(FIX('cover_half.psd'));
  await expect(page.locator('#status')).toHaveText(/Classroom keeps your better file/);
  expect(calls.filter(c => c.startsWith('start'))).toEqual([]);

  // The same score again replaces the file in place: no second attachment.
  await page.locator('#psd-file').setInputFiles(FIX('cover_complete.psd'));
  await expect(page.locator('#status')).toHaveText(/replaced the old one/, { timeout: 15000 });
  expect(calls.filter(c => c.startsWith('start'))).toEqual(['start PATCH L1_Cover_Mood1.psd']);
  expect(calls.filter(c => c === 'attach psd-file-1')).toEqual([]);
});
