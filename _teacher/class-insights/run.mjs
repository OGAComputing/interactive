// Class insights: fetch one Classroom assignment's work evidence, anonymise it, write a summary.
//
//   node _teacher/class-insights/run.mjs "<Classroom link to the assignment>"
//
// Everything with a name in it stays inside this process. It writes:
//   ~/.oga-insights/<date>_<assignment>.md        the anonymised summary (what Claude reads)
//   ~/.oga-insights/keys/<date>_<assignment>.html  code → name, for the teacher only (Claude is blocked from it)
// and prints only those paths and counts, never a name. Neither file is in the repo.
//
// Sign-in: the Desktop OAuth client the deck publisher uses (~/.oga-drive/client_secret.json), with a token
// of its own (~/.oga-drive/insights-token.json) that can only read: Classroom coursework and rosters, Drive.
// The first run opens the browser to sign in. Needs the Classroom API switched on in that client's
// Google Cloud project (the error says where if it isn't).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { idsFromUrl, parseEvidence, nameTerms, scrub, scrubResponse, pseudonymise, summarise, keyHtml } from './insights.js';

const AUTH_DIR = path.join(os.homedir(), '.oga-drive');
const OUT_DIR = path.join(os.homedir(), '.oga-insights');
const SCOPES = ['https://www.googleapis.com/auth/classroom.coursework.students.readonly',
  'https://www.googleapis.com/auth/classroom.rosters.readonly', 'https://www.googleapis.com/auth/drive.readonly'].join(' ');
const CLASSROOM = 'https://classroom.googleapis.com/v1', DRIVE = 'https://www.googleapis.com/drive/v3';

// Errors say what failed and the HTTP status, never a response body (it could name a file or a person).
class Stop extends Error {}
const fail = msg => { throw new Stop(msg); };

async function accessToken() {
  const secretFile = path.join(AUTH_DIR, 'client_secret.json'), tokenFile = path.join(AUTH_DIR, 'insights-token.json');
  if (!fs.existsSync(secretFile)) fail(`No OAuth client at ${secretFile} (the one the deck publisher uses).`);
  const c = JSON.parse(fs.readFileSync(secretFile, 'utf8'));
  const { client_id, client_secret } = c.installed || c.web;
  if (fs.existsSync(tokenFile)) {
    const { refresh_token } = JSON.parse(fs.readFileSync(tokenFile, 'utf8'));
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST',
      body: new URLSearchParams({ client_id, client_secret, refresh_token, grant_type: 'refresh_token' }) });
    if (r.ok) return (await r.json()).access_token;
    console.log('Saved sign-in no longer works; signing in again.');
  }
  let port;
  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1');
      if (!u.searchParams.has('code') && !u.searchParams.has('error')) { res.end(); return; }
      res.end('Signed in for class insights. You can close this tab.');
      server.close();
      u.searchParams.get('code') ? resolve(u.searchParams.get('code')) : reject(new Stop('Sign-in was cancelled.'));
    });
    server.listen(0, '127.0.0.1', () => {
      port = server.address().port;
      const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id, scope: SCOPES,
        redirect_uri: `http://127.0.0.1:${port}`, response_type: 'code', access_type: 'offline', prompt: 'consent' });
      console.log('Opening the browser to sign in to Google (read-only: Classroom coursework, rosters, Drive).');
      spawn('rundll32', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore' }).unref();
    });
  });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({
    client_id, client_secret, code, redirect_uri: `http://127.0.0.1:${port}`, grant_type: 'authorization_code' }) });
  if (!r.ok) fail(`Sign-in failed (${r.status}).`);
  const t = await r.json();
  fs.mkdirSync(AUTH_DIR, { recursive: true });
  fs.writeFileSync(tokenFile, JSON.stringify({ refresh_token: t.refresh_token }));
  return t.access_token;
}

let TOKEN;
async function get(url, what, { text = false } = {}) {
  const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
  if (!r.ok) {
    const body = await r.text();
    if (r.status === 403 && /SERVICE_DISABLED|has not been used|is disabled/.test(body)) {
      const api = url.startsWith(CLASSROOM) ? 'classroom.googleapis.com' : 'drive.googleapis.com';
      fail(`The ${api} API is off for the OAuth client's Google Cloud project. Switch it on (APIs & Services → Library → ${api}), then run again.`);
    }
    const e = new Stop(`Could not read ${what} (HTTP ${r.status}).`); e.status = r.status; throw e;
  }
  return text ? r.text() : r.json();
}
async function all(url, what, key) {
  const out = [];
  let page = '';
  do {
    const j = await get(url + (url.includes('?') ? '&' : '?') + 'pageSize=100' + (page ? '&pageToken=' + encodeURIComponent(page) : ''), what);
    out.push(...(j[key] || []));
    page = j.nextPageToken;
  } while (page);
  return out;
}

async function evidenceText(fileId) {
  try { return await get(`${DRIVE}/files/${fileId}/export?mimeType=text/plain`, 'a work evidence file', { text: true }); }
  catch (e) { if (e.status === 400 || e.status === 403) return get(`${DRIVE}/files/${fileId}?alt=media`, 'a work evidence file', { text: true }); throw e; }
}

async function main() {
  const ids = idsFromUrl(process.argv[2] || '');
  if (!ids) fail('Give the Classroom link to the assignment, e.g. https://classroom.google.com/c/…/a/…/submissions/…');
  TOKEN = await accessToken();
  const { courseId, workId } = ids;
  const work = await get(`${CLASSROOM}/courses/${courseId}/courseWork/${workId}`, 'the assignment');
  const roster = await all(`${CLASSROOM}/courses/${courseId}/students`, 'the class list', 'students');
  const subs = await all(`${CLASSROOM}/courses/${courseId}/courseWork/${workId}/studentSubmissions`, 'the submissions', 'studentSubmissions');
  const byUser = new Map(roster.map(s => [s.userId, s.profile?.name || {}]));
  const terms = nameTerms(roster.map(s => s.profile?.name || {}));

  const found = [];
  let unread = 0;
  for (const sub of subs) {
    const files = (sub.assignmentSubmission?.attachments || []).map(a => a.driveFile).filter(Boolean);
    const ev = files.find(f => /Work Evidence/.test(f.title || '')) || files[0];
    if (!ev) continue;
    let text;
    try { text = await evidenceText(ev.id); } catch (e) { if (e instanceof Stop && e.status) { unread++; continue; } throw e; }
    const { score, sections } = parseEvidence(text);
    if (!sections.length && score === null) continue;
    found.push({ name: byUser.get(sub.userId)?.fullName || '(not on the class list)', score,
      sections: sections.map(s => ({ title: scrub(s.title, terms), response: scrubResponse(s.response, terms) })) });
  }

  const students = pseudonymise(found);
  const date = new Date().toISOString().slice(0, 10);
  const title = scrub(work.title || 'Assignment', terms);
  const slug = `${date}_${title.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '').slice(0, 60)}_${workId.slice(-4)}`;
  fs.mkdirSync(path.join(OUT_DIR, 'keys'), { recursive: true });
  const summaryFile = path.join(OUT_DIR, `${slug}.md`), keyFile = path.join(OUT_DIR, 'keys', `${slug}.html`);
  fs.writeFileSync(summaryFile, summarise({ title, date, roster: roster.length, students: students.map(({ name, ...s }) => s) }));
  fs.writeFileSync(keyFile, keyHtml({ title, date, students }));
  console.log(`Summary: ${summaryFile}`);
  console.log(`Students: ${roster.length} on the roster, ${students.length} with work evidence${unread ? `, ${unread} files could not be read` : ''}.`);
  console.log(`Key (teacher only): ${keyFile}`);
}

main().catch(e => { console.error(e instanceof Stop ? e.message : `Stopped: ${e.name}`); process.exit(1); });
