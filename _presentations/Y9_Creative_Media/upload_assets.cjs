// Uploads the students' asset pack to the unit's Drive folder: Y9 Creative Media/Assets/<subfolder>/.
//
//   node upload_assets.cjs --to Artists images/AI_Kairo_studio.jpg …
//   node upload_assets.cjs --to Textures <dir>/city.jpg …
//
// The unit folder sits in the shared drive's "Key Stage 3" folder, which is shared view-only with outwood.com, so
// everything in it is Outwood-only by inheritance (the run prints each file's sharing to check). A file whose name is
// already in the subfolder is replaced in place, so links keep working. Folder IDs are kept in drive.json (also used
// by publish_to_drive.cjs); the Assets folder's link is the L1 page's ASSETS_URL. Full-size images are never put in
// the repo: they stay in the git-ignored images/ (artists: _drafts/Y9_Creative_Media/artist_bank/images/).
// Signs in with drive_publish.cjs's saved Google sign-in (~/.oga-drive).
const path = require('path');
const fs = require('fs');
const D = require('../drive_publish.cjs');

const KS3_FOLDER = '179hKBsj-jyNvpepRiuF5VVgrIEIh-lD2';   // "Key Stage 3", shared with outwood.com, view-only
const UNIT = 'Y9 Creative Media', ASSETS = 'Assets';
const CONFIG = path.join(__dirname, 'drive.json');
const q = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const list = (query) => D.drive(`${D.API}/files?${D.ALL_DRIVES}&includeItemsFromAllDrives=true&corpora=allDrives`
  + `&fields=files(id,name)&q=${encodeURIComponent(query + ' and trashed = false')}`).then((r) => r.files);
async function folder(parentId, name) {
  const found = (await list(`'${parentId}' in parents and name = '${q(name)}' and mimeType = 'application/vnd.google-apps.folder'`))[0];
  if (found) return found.id;
  const made = await D.drive(`${D.API}/files?${D.ALL_DRIVES}&fields=id`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder', parents: [parentId] }) });
  console.log(`made folder "${name}"`);
  return made.id;
}

(async () => {
  const args = process.argv.slice(2), at = args.indexOf('--to');
  const to = at >= 0 ? args[at + 1] : null, files = args.filter((a, i) => a !== '--to' && i !== at + 1);
  if (!to || !files.length) throw new Error('Usage: node upload_assets.cjs --to <subfolder, e.g. Artists> <file> [<file> …]');
  for (const f of files) if (!fs.existsSync(f)) throw new Error(`No such file: ${f}`);
  const cfg = fs.existsSync(CONFIG) ? JSON.parse(fs.readFileSync(CONFIG, 'utf8')) : { lessons: {} };
  await D.signIn();
  cfg.courseFolderId ||= await folder(KS3_FOLDER, UNIT);
  const assets = cfg.assets ||= {};
  assets.folderId ||= await folder(cfg.courseFolderId, ASSETS);
  const dest = assets[to] ||= await folder(assets.folderId, to);
  fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + '\n');
  for (const file of files) {
    const name = path.basename(file);
    const existing = (await list(`'${dest}' in parents and name = '${q(name)}'`))[0];
    const up = await D.upload(file, { parentId: dest, name, existingId: existing?.id });
    const perms = await D.drive(`${D.API}/files/${up.id}/permissions?${D.ALL_DRIVES}&fields=permissions(type,role,domain)`)
      .then((r) => r.permissions).catch(() => []);
    const domains = perms.filter((p) => p.type === 'domain').map((p) => `${p.domain} (${p.role})`);
    console.log(`${existing ? 'replaced' : 'uploaded'} ${to}/${name}: ${domains.join(', ') || 'NOT shared with the Outwood domain'}`
      + (perms.some((p) => p.type === 'anyone') ? '  WARNING: anyone with the link' : ''));
  }
  console.log(`Assets folder (the L1 page's ASSETS_URL): https://drive.google.com/drive/folders/${assets.folderId}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
