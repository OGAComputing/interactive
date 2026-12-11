// Publishes a unit's lesson decks to its Drive folder as Google Slides. Each unit has a small publish_to_drive.cjs
// that calls this with its own naming (Y10_BTEC_CDM, Y9_Python):
//
//   node publish_to_drive.cjs                  rebuild every lesson deck, then upload each deck (and its resources) that changed
//   node publish_to_drive.cjs L3_While_Loops.pptx [--force]
//   node publish_to_drive.cjs --dry-run        rebuild and list what would be uploaded, without signing in
//   node publish_to_drive.cjs --discard-slides-edits   replace decks even if someone has edited them in Google Slides
//
// Every deck is rebuilt from its build_L<n>.cjs first, so Drive always gets the latest builder and kit; a build
// that fails (usually: the deck is open in PowerPoint) stops the run before anything is uploaded.
// Each deck goes to <course folder>/[<term folder>/]<lesson folder>, converted to Google Slides. Files in
// resources/<deck name>/ go in the same folder (Word, Excel and PowerPoint files are converted to Docs, Sheets and
// Slides). Drive IDs and content hashes are kept in the unit's drive.json, so a republish replaces the contents of
// the same Slides file and links posted in Classroom keep working. Decks listed in drive.json's "manual" were put on
// Drive by hand and are left alone. Anything changed by hand in the Slides copy would be overwritten, so each upload
// records the Slides file's modifiedTime; if a deck has been edited in Slides since, the run stops before uploading
// anything and names it. Move those edits into the builder (or check them), then use --discard-slides-edits.
// (2026-11-18: an ISYS republish replaced hand edits made to the Y9 L4 deck in Slides.)
//
// One-time setup (see Y10_BTEC_CDM/README.md): a Desktop OAuth client JSON at ~/.oga-drive/client_secret.json. The
// first run opens a browser to sign in; the token is kept in ~/.oga-drive/token.json, outside the repo.

const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const os = require('os');
const zlib = require('zlib');
const { spawn, execFileSync } = require('child_process');

let HERE, CONFIG;
const LESSON_SLIDES = path.join(__dirname, 'lesson-slides.json');
const AUTH_DIR = path.join(os.homedir(), '.oga-drive');
const SCOPE = 'https://www.googleapis.com/auth/drive';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const ALL_DRIVES = 'supportsAllDrives=true';
const FOLDER = 'application/vnd.google-apps.folder';
const CONVERT = {
  '.pptx': ['application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.google-apps.presentation'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.google-apps.document'],
  '.xlsx': ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.google-apps.spreadsheet'],
};
const PLAIN = { '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.txt': 'text/plain' };

const args = process.argv.slice(2);
const force = args.includes('--force'), dryRun = args.includes('--dry-run'), discardEdits = args.includes('--discard-slides-edits');
const named = args.filter((a) => !a.startsWith('--')).map((a) => path.basename(a));

const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
// A rebuilt deck differs from the last build only in its save time (docProps/core.xml) and the random section IDs
// in ppt/presentation.xml, so a deck's hash covers every other file in the .pptx (by CRC) and presentation.xml
// without those IDs. Unchanged slides then hash the same and are not uploaded again.
function deckSig(file) {
  const b = fs.readFileSync(file), rows = [];
  let e = b.length - 22;
  while (b.readUInt32LE(e) !== 0x06054b50) e--;
  for (let i = 0, p = b.readUInt32LE(e + 16); i < b.readUInt16LE(e + 10); i++) {
    const crc = b.readUInt32LE(p + 16), nl = b.readUInt16LE(p + 28), name = b.toString('utf8', p + 46, p + 46 + nl);
    if (name === 'ppt/presentation.xml') {
      const lo = b.readUInt32LE(p + 42), data = b.subarray(lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28)).subarray(0, b.readUInt32LE(p + 20));
      const xml = (b.readUInt16LE(p + 10) ? zlib.inflateRawSync(data) : data).toString('utf8');
      rows.push(name + ':' + xml.replace(/ id="\{[0-9a-fA-F-]+\}"/g, ''));
    } else if (name !== 'docProps/core.xml') rows.push(`${name}:${crc}`);
    p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return crypto.createHash('sha256').update(rows.sort().join('\n')).digest('hex');
}
// Pictures placed on each slide of a .pptx (from the slide relationship files), e.g. { 3: 1, 5: 2 }.
function slideImages(b) {
  const counts = {};
  let e = b.length - 22;
  while (b.readUInt32LE(e) !== 0x06054b50) e--;
  for (let i = 0, p = b.readUInt32LE(e + 16); i < b.readUInt16LE(e + 10); i++) {
    const nl = b.readUInt16LE(p + 28), name = b.toString('utf8', p + 46, p + 46 + nl);
    const m = name.match(/^ppt\/slides\/_rels\/slide(\d+)\.xml\.rels$/);
    if (m) {
      const lo = b.readUInt32LE(p + 42), data = b.subarray(lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28)).subarray(0, b.readUInt32LE(p + 20));
      const xml = (b.readUInt16LE(p + 10) ? zlib.inflateRawSync(data) : data).toString('utf8');
      counts[m[1]] = (xml.match(/Target="\.\.\/media\//g) || []).length;
    }
    p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return counts;
}
// Runs build_L<n>.cjs, which rewrites L<n>_<Name>.pptx. Shows the builder's warnings (images still to supply).
function rebuild(builder) {
  try {
    const out = execFileSync(process.execPath, [builder], { cwd: HERE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    console.log(`rebuilt ${builder}`);
    out.split('\n').filter((l) => l.trim() && !l.startsWith('Wrote')).forEach((l) => console.log('  ' + l.trim()));
  } catch (e) {
    const busy = /EBUSY/.test(e.stderr);
    throw new Error(`${builder} failed${busy ? ': its deck is open in PowerPoint. Close it and run again.' : ':\n' + e.stderr}`);
  }
}
// Records a published deck in lesson-slides.json (the hub attaches it to the lesson's Classroom post), keeping the
// file's one-line-per-lesson layout.
function recordLessonSlides(folder, id, deck) {
  const lines = fs.readFileSync(LESSON_SLIDES, 'utf8').trimEnd().split(/\r?\n/);
  const key = JSON.stringify(folder) + ':', entry = `{ "id": "${id}", "deck": "${deck}" }`;
  const at = lines.findIndex((l) => l.trim().startsWith(key));
  if (at >= 0) lines[at] = lines[at].replace(/\{.*\}/, entry);
  else {
    lines[lines.length - 2] += ',';               // the last entry, above the closing brace
    lines.splice(lines.length - 1, 0, `  ${key.padEnd(42)}${entry}`);
  }
  const s = lines.join('\n') + '\n';
  JSON.parse(s);
  fs.writeFileSync(LESSON_SLIDES, s);
}

// ── Sign-in (OAuth loopback flow for a Desktop client) ────────────────────────
async function accessToken() {
  const secretFile = path.join(AUTH_DIR, 'client_secret.json'), tokenFile = path.join(AUTH_DIR, 'token.json');
  if (!fs.existsSync(secretFile)) throw new Error(`No OAuth client at ${secretFile}. See "Publishing to Drive" in README.md.`);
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
      res.end('Signed in. You can close this tab and go back to the terminal.');
      server.close();
      u.searchParams.get('code') ? resolve(u.searchParams.get('code')) : reject(new Error(u.searchParams.get('error')));
    });
    server.listen(0, '127.0.0.1', () => {
      port = server.address().port;
      const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id, scope: SCOPE,
        redirect_uri: `http://127.0.0.1:${port}`, response_type: 'code', access_type: 'offline', prompt: 'consent' });
      console.log('Opening the browser to sign in to Google. If it does not open, visit:\n' + url);
      spawn('rundll32', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore' }).unref();
    });
  });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({
    client_id, client_secret, code, redirect_uri: `http://127.0.0.1:${port}`, grant_type: 'authorization_code' }) });
  if (!r.ok) throw new Error('Sign-in failed: ' + await r.text());
  const t = await r.json();
  fs.mkdirSync(AUTH_DIR, { recursive: true });
  fs.writeFileSync(tokenFile, JSON.stringify({ refresh_token: t.refresh_token }));
  return t.access_token;
}

// ── Drive calls ────────────────────────────────────────────────────────────────
let TOKEN;
async function drive(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers: { Authorization: `Bearer ${TOKEN}`, ...opts.headers } });
  if (!r.ok) { const e = new Error(`${opts.method || 'GET'} ${url.split('?')[0]} → ${r.status} ${await r.text()}`); e.status = r.status; throw e; }
  return r.status === 204 ? null : r.json();
}

async function exists(id) {
  if (!id) return false;
  try { const f = await drive(`${API}/files/${id}?${ALL_DRIVES}&fields=id,trashed`); return !f.trashed; }
  catch (e) { if (e.status === 404) return false; throw e; }
}

async function folder(parentId, name, knownId) {
  if (await exists(knownId)) return knownId;
  const q = `'${parentId}' in parents and name = '${name.replace(/'/g, "\\'")}' and mimeType = '${FOLDER}' and trashed = false`;
  const found = await drive(`${API}/files?${ALL_DRIVES}&includeItemsFromAllDrives=true&corpora=allDrives&fields=files(id)&q=${encodeURIComponent(q)}`);
  if (found.files.length) return found.files[0].id;
  const made = await drive(`${API}/files?${ALL_DRIVES}&fields=id`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, mimeType: FOLDER, parents: [parentId] }) });
  console.log(`  made folder "${name}"`);
  return made.id;
}

// Resumable upload (multipart is limited to 5 MB). New file: converted on create. Existing file: its contents are
// replaced and Drive imports them into the same Google file, so its ID and links stay the same.
async function upload(file, { parentId, name, existingId }) {
  const ext = path.extname(file).toLowerCase();
  const [contentType, googleType] = CONVERT[ext] || [PLAIN[ext] || 'application/octet-stream'];
  const replace = await exists(existingId);
  const meta = replace ? {} : { name, parents: [parentId], ...(googleType && { mimeType: googleType }) };
  const start = await fetch(replace ? `${UPLOAD}/files/${existingId}?uploadType=resumable&${ALL_DRIVES}` : `${UPLOAD}/files?uploadType=resumable&${ALL_DRIVES}`, {
    method: replace ? 'PATCH' : 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': contentType },
    body: JSON.stringify(meta) });
  if (!start.ok) throw new Error(`Upload of ${path.basename(file)} refused: ${start.status} ${await start.text()}`);
  const r = await fetch(start.headers.get('location'), { method: 'PUT', headers: { 'Content-Type': contentType }, body: fs.readFileSync(file) });
  if (!r.ok) throw new Error(`Upload of ${path.basename(file)} failed: ${r.status} ${await r.text()}`);
  const f = await r.json();
  return drive(`${API}/files/${f.id}?${ALL_DRIVES}&fields=id,name,webViewLink`);
}

// Google's import sometimes drops pictures from a deck (2026-11-03: most of L1.1's images and icons went, though the
// upload succeeded). Exports the Slides copy and lists the slides with fewer pictures than the .pptx.
async function missingImages(file, id) {
  const r = await fetch(`${API}/files/${id}/export?mimeType=${encodeURIComponent(CONVERT['.pptx'][0])}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
  if (!r.ok) { console.log(`  (could not export ${path.basename(file)} to check its pictures: ${r.status})`); return []; }
  const want = slideImages(fs.readFileSync(file)), got = slideImages(Buffer.from(await r.arrayBuffer()));
  return Object.keys(want).filter((n) => (got[n] || 0) < want[n]).map(Number).sort((a, b) => a - b);
}
async function uploadDeck(file, opts) {
  for (let attempt = 1; ; attempt++) {
    const f = await upload(file, opts);
    const missing = await missingImages(file, f.id);
    if (!missing.length) return f;
    if (attempt === 3) throw new Error(`Google Slides dropped pictures from ${path.basename(file)} three times (slides ${missing.join(', ')}). Run again later.`);
    console.log(`  pictures missing on slides ${missing.join(', ')} after import; uploading again`);
    opts = { ...opts, existingId: f.id };
  }
}

// A clip slide (Y10's K.clip with video:) carries a picture and a play button that link to the Drive clip, which
// opened it in a new tab. In Google Slides the clip can play on the slide itself, beside its questions (Nick,
// 2026-12-01), so after each upload every picture linked to a Drive file's /view?t=<s> becomes that Drive video,
// 16:9, centred where the picture was, starting at <s>; the play button shapes with the same link go. Needs the
// Google Slides API enabled in the OAuth client's Cloud project. A failure only warns: the links still work.
const SLIDES = 'https://slides.googleapis.com/v1/presentations';
async function embedClips(id) {
  const fields = 'slides(objectId,pageElements(objectId,size,transform,image(imageProperties/link),shape(shapeProperties/link)))';
  let p;
  try { p = await drive(`${SLIDES}/${id}?fields=${encodeURIComponent(fields)}`); }
  catch (e) { console.log(`  (clips not embedded: ${e.status === 403 ? 'the Google Slides API is off in the Cloud project' : e.message.slice(0, 200)})`); return 0; }
  const clipOf = (url) => url?.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)\/view(?:\?t=(\d+))?/);
  // Slides only embeds video: an audio clip (3.3's War of the Worlds MP3s) keeps its link to Drive's player.
  const isVideo = {};
  for (const s of p.slides || []) for (const e of s.pageElements || []) {
    const m = clipOf(e.image?.imageProperties?.link?.url);
    if (m && !(m[1] in isVideo)) {
      try { isVideo[m[1]] = (await drive(`${API}/files/${m[1]}?${ALL_DRIVES}&fields=mimeType`)).mimeType.startsWith('video/'); }
      catch { isVideo[m[1]] = false; }
    }
  }
  const requests = [];
  let n = 0;
  for (const s of p.slides || []) {
    const els = s.pageElements || [];
    for (const pic of els.filter((e) => isVideo[clipOf(e.image?.imageProperties?.link?.url)?.[1]])) {
      const [, video, t] = clipOf(pic.image.imageProperties.link.url), tf = pic.transform || {};
      const w0 = pic.size.width.magnitude * (tf.scaleX ?? 1), h0 = pic.size.height.magnitude * (tf.scaleY ?? 1);
      const cx = (tf.translateX || 0) + w0 / 2, cy = (tf.translateY || 0) + h0 / 2;
      const [w, h] = w0 / h0 >= 16 / 9 ? [w0, w0 * 9 / 16] : [h0 * 16 / 9, h0];
      const objectId = `clip_${s.objectId}_${n++}`.replace(/[^\w-]/g, '_');
      requests.push(
        { createVideo: { objectId, source: 'DRIVE', id: video, elementProperties: { pageObjectId: s.objectId,
          size: { width: { magnitude: Math.round(w), unit: 'EMU' }, height: { magnitude: Math.round(h), unit: 'EMU' } },
          transform: { scaleX: 1, scaleY: 1, translateX: Math.round(cx - w / 2), translateY: Math.round(cy - h / 2), unit: 'EMU' } } } },
        { updateVideoProperties: { objectId, videoProperties: { start: Number(t || 0), autoPlay: false }, fields: 'start,autoPlay' } },
        ...els.filter((e) => clipOf(e.image?.imageProperties?.link?.url || e.shape?.shapeProperties?.link?.url)?.[1] === video)
          .map((e) => ({ deleteObject: { objectId: e.objectId } })));
    }
  }
  if (!requests.length) return 0;
  try { await drive(`${SLIDES}/${id}:batchUpdate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requests }) }); }
  catch (e) { console.log(`  (clips not embedded: ${e.message.slice(0, 300)})`); return 0; }
  console.log(`  embedded ${n} clip${n === 1 ? '' : 's'} on the slides`);
  return n;
}

// ── Main ───────────────────────────────────────────────────────────────────────
// unit: { here: the unit folder, folderName(key) and deckName(key): the Drive names for deck <key>.pptx,
//         lessonSlides?: the site folder holding the lesson folders, to record each deck in lesson-slides.json
//         (or a function from the deck's key to its lesson folder, when a deck isn't named after its folder) }
module.exports = (unit) => (async () => {
  HERE = unit.here;
  CONFIG = path.join(HERE, 'drive.json');
  const cfg = JSON.parse(fs.readFileSync(CONFIG, 'utf8'));
  cfg.lessons ||= {};
  // build_L1.1.cjs writes L1.1_<Name>.pptx; a named deck rebuilds only its own builder.
  const lessonId = (f) => f.match(/^(?:build_)?(L[\d.]*\d[A-Z]?)[_.]/)?.[1];
  const wanted = named.map(lessonId);
  fs.readdirSync(HERE).filter((f) => /^build_L.+\.cjs$/.test(f) && (!named.length || wanted.includes(lessonId(f)))).forEach(rebuild);
  const manual = cfg.manual || [];
  const decks = fs.readdirSync(HERE).filter((f) => /^L[\d.]+[A-Z]?_.+\.pptx$/.test(f) && (!named.length || named.includes(f))
    && !manual.includes(path.basename(f, '.pptx')));
  if (named.length && decks.length < named.length) throw new Error(`Not a lesson deck in this folder: ${named.filter((n) => !decks.includes(n)).join(', ')}`);

  // Work out what changed before signing in, so a run with nothing to do needs no browser.
  const jobs = [];
  for (const deck of decks) {
    const key = path.basename(deck, '.pptx'), rec = cfg.lessons[key] || {};
    const resDir = path.join(HERE, 'resources', key);
    const resources = fs.existsSync(resDir) ? fs.readdirSync(resDir).filter((f) => fs.statSync(path.join(resDir, f)).isFile()) : [];
    const files = [{ file: path.join(HERE, deck), name: unit.deckName(key), slot: 'deck' },
      ...resources.map((r) => ({ file: path.join(resDir, r), name: path.basename(r, path.extname(r)), slot: r }))];
    files.forEach((f) => { f.sha = f.slot === 'deck' ? deckSig(f.file) : sha(f.file); });
    const todo = files.filter((f) => force || (f.slot === 'deck' ? rec.sha : rec.resources?.[f.slot]?.sha) !== f.sha);
    if (todo.length) jobs.push({ deck, key, todo });
  }
  if (!jobs.length) { console.log('Drive is up to date: no deck or resource has changed since it was published.'); return; }
  for (const j of jobs) console.log(`${j.deck}: ${j.todo.map((t) => t.slot === 'deck' ? 'deck' : t.slot).join(', ')}`);
  if (dryRun) return;

  TOKEN = await accessToken();

  // Edited in Slides since it was last published? Stop before anything is replaced.
  const modified = async (id) => (await drive(`${API}/files/${id}?${ALL_DRIVES}&fields=modifiedTime`)).modifiedTime;
  const edited = [];
  for (const { key, todo } of jobs) {
    const rec = cfg.lessons[key];
    if (!todo.some((t) => t.slot === 'deck') || !rec?.slidesId || !(await exists(rec.slidesId))) continue;
    const now = await modified(rec.slidesId);
    if (!rec.modified) { rec.modified = now; continue; }   // published before this check existed: nothing to compare
    // Google finishes converting an upload a few seconds after it returns, which moves modifiedTime on
    // again; only a change more than a minute after the publish counts as an edit made in Slides.
    if (Date.parse(now) - Date.parse(rec.modified) > 60000) edited.push(`${key} (edited ${now}, published ${rec.modified}): ${rec.link}`);
  }
  if (edited.length && !discardEdits) {
    throw new Error('These decks have been edited in Google Slides since they were published, and uploading would '
      + 'replace those edits:\n  ' + edited.join('\n  ') + '\nCopy the edits into the deck’s builder (or check the Slides '
      + 'version history), then run again with --discard-slides-edits.');
  }
  const parent = cfg.termFolder ? (cfg.termId = await folder(cfg.courseFolderId, cfg.termFolder, cfg.termId)) : cfg.courseFolderId;
  const save = () => fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + '\n');
  for (const { deck, key, todo } of jobs) {
    const rec = cfg.lessons[key] ||= {};
    rec.folderId = await folder(parent, unit.folderName(key), rec.folderId);
    for (const t of todo) {
      const prev = t.slot === 'deck' ? rec.slidesId : rec.resources?.[t.slot]?.id;
      const f = await (t.slot === 'deck' ? uploadDeck : upload)(t.file, { parentId: rec.folderId, name: t.name, existingId: prev });
      if (t.slot === 'deck') {
        await embedClips(f.id);   // before modifiedTime is recorded, so the embedding doesn't count as an edit in Slides
        Object.assign(rec, { slidesId: f.id, sha: t.sha, link: f.webViewLink, modified: await modified(f.id) });
        if (unit.lessonSlides) recordLessonSlides(typeof unit.lessonSlides === 'function' ? unit.lessonSlides(key) : `${unit.lessonSlides}/${key}`, f.id, key);
      }
      else (rec.resources ||= {})[t.slot] = { id: f.id, sha: t.sha };
      console.log(`  ${prev === f.id ? 'updated' : 'uploaded'} ${f.name}: ${f.webViewLink}`);
      save();
    }
    console.log(`  folder: https://drive.google.com/drive/folders/${rec.folderId}`);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });

// For other scripts (Y10/upload_media.cjs): sign in once, then upload a plain file or call the Drive API.
module.exports.signIn = async () => { TOKEN ||= await accessToken(); };
module.exports.upload = (file, opts) => upload(file, opts);
module.exports.folder = (parentId, name) => folder(parentId, name);
module.exports.drive = (url, opts) => drive(url, opts);
module.exports.API = API;
module.exports.ALL_DRIVES = ALL_DRIVES;
module.exports.embedClips = (id) => embedClips(id);
