// hub-ghosts.js — Think Town's ghosts: while the teacher's Live view is open on a Think Town
// assignment, the other players appear on every student's board, anonymously.
// Plan and data protection: Knowledge Base/project_think_town_ghosts_plan.md.
//
// Students' pages put three live fields on their evidence file (ogaLtt, ogaLttMe, ogaLttX;
// ttLiveFields in the Y7 L1 checkers.js). Each time the Live view reads the class's files
// (hub-live.js, every 20 s), it hands them here. This module:
//   - keeps one file per class in the teacher's Drive ("Think Town ghosts · <class>"), made and
//     shared (view only, no emails) with the class's Classroom group the first time it is needed,
//     then reused every lesson: the teacher never creates, shares or deletes anything;
//   - writes an anonymous snapshot onto that file's appProperties: each player's square, character,
//     colour and the random tag their page made up; the class's wrong answers added up per square;
//     the last few good-news events. No names, emails or IDs; hidden students are left out;
//   - empties it when the Live view closes. Pages also ignore a snapshot over 2 minutes old.
//   - puts the file's ID in the assignment's description (ghostLine), so students' pages open it
//     straight away: a file shared with a group can be missing from its members' Drive searches;
//   - keeps a status (status()) that the Live view's Leaderboard shows on Think Town assignments.
// It must fail silently: nothing here may interrupt the Live view. It never runs in ?demo.
//
// The pure functions are exported for hub-ghosts.test.js; initGhosts() does the Drive work.

export const GHOST_KEY = 'ogaGhost';       // the class's file: ogaGhost = the class's ID
export const PLAYER_FIELDS = 6;            // ogaGP0–ogaGP5
export const PER_FIELD = 9;                // players per field: 9 × 11 bytes stays under Drive's 124 (key + value)
export const MAX_EVENTS = 4;
const FIELD_MAX = 118;                     // bytes of key + value we allow (Drive's limit is 124)
export const RETRY_MS = 5 * 60 * 1000;     // after a failure, try again this much later

const fits = (key, value) => key.length + value.length <= FIELD_MAX;

// The class's file ID, as one line of the assignment's description. classroom.js's watchGhosts
// reads it with the same pattern (GHOST_LINE_RE there): change both together.
const GHOST_LINE_RE = /👻 Think Town ghosts file: ([\w-]{10,})/;
export const ghostLine = id => `👻 Think Town ghosts file: ${id}`;
export const parseGhostId = description => GHOST_LINE_RE.exec(String(description || ''))?.[1] || '';
// The description with the line set to id. Everything else is kept.
export function withGhostLine(description, id) {
  const rest = String(description || '').split('\n').filter(l => !GHOST_LINE_RE.test(l)).join('\n').replace(/\s+$/, '');
  return rest ? `${rest}\n\n${ghostLine(id)}` : ghostLine(id);
}

// One student's game, from their evidence file's appProperties, or null if they aren't playing.
export function readPlayer(p) {
  const at = String(p?.ogaLtt || '').match(/^(\d{1,2})\.(\d{1,3})\.([01])\.(\d{1,3})$/);
  const me = String(p?.ogaLttMe || '').match(/^(\d)\.(\d)\.([0-9a-z]{3})$/);
  if (!at || !me) return null;
  const wx = String(p.ogaLttX || '').split('.').filter(s => /^\d{1,2}$/.test(s)).map(Number);
  return { sq: +at[1], laps: +at[2], badge: at[3] === '1', streak: +at[4], ch: +me[1], co: +me[2], tag: me[3], wx };
}

// A student's newest file only (the Live view's buildRows does the same), skipping hidden students.
// isHidden(file) → true for a student the teacher hid with the eye button.
export function players(files, isHidden = () => false) {
  const newest = new Map();
  for (const f of files || []) {
    if (isHidden(f)) continue;
    const key = f.appProperties?.ogaSub || f.id;
    const prev = newest.get(key);
    if (!prev || Date.parse(f.modifiedTime) > Date.parse(prev.modifiedTime)) newest.set(key, f);
  }
  const out = [];
  for (const f of newest.values()) { const p = readPlayer(f.appProperties); if (p) out.push(p); }
  return out;
}

// Good news since the last snapshot: a badge (b), a lap (l), 5 in a row (s). prev: Map tag → player.
export function newEvents(list, prev, idBase) {
  const out = [];
  for (const p of list) {
    const was = prev.get(p.tag);
    if (!was) continue;   // first sight of this player: nothing to compare with
    const add = t => out.push({ id: idBase + out.length.toString(36), ch: p.ch, co: p.co, t });
    if (p.badge && !was.badge) add('b');
    if (p.laps > was.laps) add('l');
    if (p.streak >= 5 && was.streak < 5) add('s');
  }
  return out;
}

// The class's wrong answers, added up per square: { square: count }.
export function wrongCounts(list) {
  const out = {};
  for (const p of list) for (const s of p.wx) out[s] = (out[s] || 0) + 1;
  return out;
}

// Fisher–Yates with the given random source, so the file's order says nothing about who is who.
export function shuffled(list, rand = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// The file's appProperties for one snapshot. Every field is always written (null deletes it), so an
// older, bigger snapshot can't leave players behind.
export function packGhosts({ courseId, workId, now, list, events = [] }, rand = Math.random) {
  const props = { [GHOST_KEY]: String(courseId), ogaGW: String(workId), ogaGT: String(now) };
  const entries = shuffled(list, rand).map(p => `${p.tag}.${p.sq}.${p.ch}.${p.co}`);
  for (let f = 0; f < PLAYER_FIELDS; f++) {
    const v = entries.slice(f * PER_FIELD, (f + 1) * PER_FIELD).join(',');
    props['ogaGP' + f] = v || null;
  }
  // The busiest squares first, as many as fit.
  let gx = '';
  for (const [s, n] of Object.entries(wrongCounts(list)).sort((a, b) => b[1] - a[1])) {
    const next = (gx ? gx + ',' : '') + `${s}:${Math.min(n, 999)}`;
    if (!fits('ogaGX', next)) break;
    gx = next;
  }
  props.ogaGX = gx || null;
  const ge = events.slice(-MAX_EVENTS).map(e => `${e.id}.${e.ch}.${e.co}.${e.t}`).join(',');
  props.ogaGE = ge || null;
  return props;
}

// Nothing to show: the file stays (for next lesson) but every snapshot field goes.
export function emptyGhosts(courseId) {
  const props = { [GHOST_KEY]: String(courseId), ogaGW: null, ogaGT: null, ogaGX: null, ogaGE: null };
  for (let f = 0; f < PLAYER_FIELDS; f++) props['ogaGP' + f] = null;
  return props;
}

// deps: { request(url, options) → parsed JSON (throws on an error status), isDemo() }.
export function initGhosts(deps) {
  const DRIVE = 'https://www.googleapis.com/drive/v3/files';
  const json = body => ({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const state = { courseId: '', workId: '', prev: new Map(), events: [], busy: false, shown: new Set(), off: new Map(), linked: new Map(), linkOff: new Map() };
  // For the Leaderboard's ghost check: what the hub last managed, or why not.
  let status = { players: 0, wrote: 0, error: '', offUntil: 0, linked: false, linkError: '' };
  const cacheKey = id => 'oga_ghost_file_' + id;

  // The class's file: remembered on this computer, else found by its tag, else made. It is shared
  // with the class once; a file whose share failed is remembered as "<id>|share" and the share retried.
  async function fileFor(courseId) {
    let saved = '';
    try { saved = localStorage.getItem(cacheKey(courseId)) || ''; } catch (_) {}
    let [id, todo] = saved.split('|');
    const course = async () => deps.request(`https://classroom.googleapis.com/v1/courses/${courseId}?fields=name,courseGroupEmail`);
    if (!id) {
      const q = `appProperties has { key='${GHOST_KEY}' and value='${String(courseId).replace(/['\\]/g, '')}' } and 'me' in owners and trashed = false`;
      const found = await deps.request(`${DRIVE}?fields=files(id)&q=${encodeURIComponent(q)}`);
      id = found.files?.[0]?.id || '';
      if (!id) {
        const c = await course();
        const made = await deps.request(`${DRIVE}?fields=id`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: `Think Town ghosts · ${c.name || 'class'}`, mimeType: 'text/plain',
            description: "The hub's Live view uses this for Think Town's ghosts. It holds no names and is emptied after each lesson.",
            appProperties: { [GHOST_KEY]: String(courseId) },
          }),
        });
        id = made.id; todo = 'share';
      }
    }
    if (todo === 'share') {
      try { localStorage.setItem(cacheKey(courseId), id + '|share'); } catch (_) {}
      const c = await course();
      if (!c.courseGroupEmail) throw new Error('no class group');
      await deps.request(`${DRIVE}/${id}/permissions?sendNotificationEmail=false&fields=id`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'group', role: 'reader', emailAddress: c.courseGroupEmail }),
      });
    }
    try { localStorage.setItem(cacheKey(courseId), id); } catch (_) {}
    return id;
  }

  async function write(courseId, props) {
    const id = await fileFor(courseId);
    try {
      await deps.request(`${DRIVE}/${id}?fields=id`, json({ appProperties: props }));
      return id;
    } catch (e) {
      // Deleted or no longer ours: forget it, so the next update finds or makes another.
      if (/^40[34] /.test(e.message)) try { localStorage.removeItem(cacheKey(courseId)); } catch (_) {}
      throw e;
    }
  }

  // The file's ID into the assignment's description, once per assignment (the hub made it, so it
  // may change it). A failure leaves the search as the pages' only way in, and is retried later.
  async function link(courseId, workId, id) {
    const key = courseId + '/' + workId;
    if (state.linked.get(key) === id || (state.linkOff.get(key) || 0) > Date.now()) return;
    try {
      const url = `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork/${workId}`;
      const w = await deps.request(`${url}?fields=description`);
      if (parseGhostId(w?.description) !== id) {
        await deps.request(`${url}?updateMask=description`, json({ description: withGhostLine(w?.description, id) }));
      }
      state.linked.set(key, id);
      status.linked = true; status.linkError = '';
    } catch (e) {
      console.info('Think Town ghosts: could not put the file in the assignment', e);
      status.linked = false; status.linkError = String(e.message || e).slice(0, 80);
      state.linkOff.set(key, Date.now() + RETRY_MS);
    }
  }

  // Called by the Live view after every read of the class's files.
  async function update(courseId, workId, files, isHidden) {
    try {
      if (deps.isDemo?.() || state.busy || (state.off.get(courseId) || 0) > Date.now()) return;
      if (courseId !== state.courseId || workId !== state.workId) {
        state.courseId = courseId; state.workId = workId; state.prev = new Map(); state.events = [];
        status = { players: 0, wrote: 0, error: '', offUntil: 0, linked: false, linkError: '' };
      }
      const list = players(files, isHidden);
      if (!list.length) {
        if (state.shown.has(courseId)) { state.busy = true; await write(courseId, emptyGhosts(courseId)); state.shown.delete(courseId); }
        return;
      }
      const now = Date.now();
      state.events = state.events.concat(newEvents(list, state.prev, Math.floor(now / 1000).toString(36).slice(-4))).slice(-MAX_EVENTS);
      state.prev = new Map(list.map(p => [p.tag, p]));
      state.busy = true;
      const id = await write(courseId, packGhosts({ courseId, workId, now, list, events: state.events }));
      state.shown.add(courseId);
      status.players = list.length; status.wrote = now; status.error = ''; status.offUntil = 0;
      await link(courseId, workId, id);
    } catch (e) {
      // Sharing refused, no permission yet, Drive down: no ghosts for this class for a few minutes.
      console.info('Think Town ghosts: off for this class for now', e);
      state.off.set(courseId, Date.now() + RETRY_MS);
      status.error = String(e.message || e).slice(0, 80); status.offUntil = Date.now() + RETRY_MS;
    } finally {
      state.busy = false;
    }
  }

  // The Live view closed: the ghosts fade from every board.
  async function close() {
    const ids = [...state.shown];
    state.shown.clear(); state.prev = new Map(); state.events = [];
    for (const id of ids) {
      try { await write(id, emptyGhosts(id)); } catch (e) { console.info('Think Town ghosts: could not empty', e); }
    }
  }

  // For the Leaderboard's ghost check, on the assignment the Live view is watching.
  const getStatus = (courseId, workId) => (courseId === state.courseId && workId === state.workId ? { ...status } : null);

  return { update, close, status: getStatus };
}
