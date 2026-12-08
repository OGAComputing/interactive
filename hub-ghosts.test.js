import { describe, it, expect } from 'vitest';
import { readPlayer, players, newEvents, wrongCounts, shuffled, packGhosts, emptyGhosts, initGhosts, PLAYER_FIELDS, PER_FIELD, GHOST_KEY, ghostLine, parseGhostId, withGhostLine } from './hub-ghosts.js';
import { readFileSync } from 'node:fs';
import { ttLiveFields, ttGhostsFrom } from './Y7/Computational_Thinking/L1_Decomposition/checkers.js';

// An evidence file as the Live view gets it, with the page's own live fields (ogaL + key).
const file = (n, t, extra = {}) => {
  const f = ttLiveFields({ pos: 3, laps: 0, badge: false, streak: 0, tag: 'a' + String(n).padStart(2, '0'), wx: [], ...t }, n % 6, n % 8);
  return {
    id: 'f' + n, modifiedTime: '2026-12-08T09:00:00Z',
    appProperties: { ogaSub: 's' + n, ogaLtt: f.tt, ogaLttMe: f.ttMe, ogaLttX: f.ttX, ...extra },
    owners: [{ permissionId: 'p' + n }],
  };
};
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const bytes = (k, v) => new TextEncoder().encode(k + v).length;

describe('reading a player', () => {
  it('reads the page\'s three live fields', () => {
    expect(readPlayer(file(1, { pos: 12, laps: 2, badge: true, streak: 4, wx: [3, 5] }).appProperties))
      .toEqual({ sq: 12, laps: 2, badge: true, streak: 4, ch: 1, co: 1, tag: 'a01', wx: [3, 5] });
  });
  it('skips files from pages that aren\'t playing, or with rubbish', () => {
    expect(readPlayer({ ogaScore: '80' })).toBeNull();
    expect(readPlayer({ ogaLtt: '3.0.0.0', ogaLttMe: 'x.y.zzz' })).toBeNull();
  });
  it('keeps each student\'s newest file and leaves out hidden students', () => {
    const old = { ...file(1, { pos: 5 }), modifiedTime: '2026-12-08T08:00:00Z' };
    const list = players([old, file(1, { pos: 9 }), file(2, {})], f => f.owners[0].permissionId === 'p2');
    expect(list.map(p => [p.tag, p.sq])).toEqual([['a01', 9]]);
  });
});

describe('the snapshot', () => {
  it('adds up wrong answers per square, never per player', () => {
    expect(wrongCounts([{ wx: [3, 3, 7] }, { wx: [3] }])).toEqual({ 3: 3, 7: 1 });
  });
  it('turns a badge, a lap and 5 in a row into news, but not on first sight', () => {
    const was = new Map([['a01', { badge: false, laps: 0, streak: 4 }]]);
    const now = [{ tag: 'a01', ch: 1, co: 2, badge: true, laps: 1, streak: 5 }, { tag: 'a02', ch: 0, co: 0, badge: true, laps: 3, streak: 9 }];
    expect(newEvents(now, was, 'k').map(e => e.t)).toEqual(['b', 'l', 's']);
    expect(new Set(newEvents(now, was, 'k').map(e => e.id)).size).toBe(3);
  });
  it('shuffles without losing anyone', () => {
    expect(shuffled([1, 2, 3, 4, 5], rand).sort()).toEqual([1, 2, 3, 4, 5]);
  });
  it('fits a class of 40 in Drive\'s 124-byte fields, and the page reads every player back', () => {
    const files = Array.from({ length: 40 }, (_, n) => file(n, { pos: (n * 5) % 28, wx: [n % 28, (n + 1) % 28, 27, 26, 25] }));
    const list = players(files);
    const props = packGhosts({ courseId: '123456789012', workId: '987654321098', now: 1765184400000, list, events: [{ id: 'abc0', ch: 2, co: 3, t: 'l' }] }, rand);
    for (const [k, v] of Object.entries(props)) if (v != null) expect(bytes(k, v)).toBeLessThanOrEqual(124);
    expect(Object.keys(props).length).toBeLessThanOrEqual(30);
    const back = ttGhostsFrom(props, 'a07');
    expect(back.players).toHaveLength(39);   // everyone but me
    expect(back.players.find(p => p.tag === 'a03')).toEqual({ tag: 'a03', sq: 15, ch: 3, co: 3 });
    expect(back.events).toEqual([{ id: 'abc0', ch: 2, co: 3, t: 'l' }]);
    expect(Object.keys(back.wrong).length).toBeGreaterThan(5);
    expect(PLAYER_FIELDS * PER_FIELD).toBeGreaterThanOrEqual(40);
  });
  it('holds no names, emails or IDs', () => {
    const props = packGhosts({ courseId: 'c1', workId: 'w1', now: 1, list: players([file(1, {}, { ogaSub: 'secret-sub' })]) }, rand);
    expect(JSON.stringify(props)).not.toMatch(/secret|p1|f1/);
  });
  it('empties every snapshot field but keeps the file\'s tag', () => {
    const e = emptyGhosts('c1');
    expect(e[GHOST_KEY]).toBe('c1');
    expect(Object.entries(e).filter(([k]) => k !== GHOST_KEY).every(([, v]) => v === null)).toBe(true);
    expect(ttGhostsFrom(e, 'zzz')).toEqual({ players: [], wrong: {}, events: [] });
  });
});

describe("the file's ID in the assignment's description", () => {
  it('reads back what it writes, and replaces an older line', () => {
    expect(parseGhostId(withGhostLine('', 'abc_DEF-1234567'))).toBe('abc_DEF-1234567');
    const twice = withGhostLine(withGhostLine('Hello', 'oldfile_1234567'), 'newfile_1234567');
    expect(twice).toBe(`Hello\n\n${ghostLine('newfile_1234567')}`);
    expect(parseGhostId('no line here')).toBe('');
  });
  it("uses the same line as classroom.js, which students' pages read it with", () => {
    const src = readFileSync(new URL('./classroom.js', import.meta.url), 'utf8');
    expect(src).toContain(String.raw`const GHOST_LINE_RE = /👻 Think Town ghosts file: ([\w-]{10,})/;`);
    expect(ghostLine('x')).toBe('👻 Think Town ghosts file: x');
  });
});

describe('the Drive work', () => {
  // A pretend Drive and Classroom: records each request.
  function fake(fail) {
    const calls = [], store = {};
    globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
    const request = async (url, o = {}) => {
      const method = o.method || 'GET';
      calls.push(`${method} ${url.replace(/\?.*/, '')}`);
      if (fail && fail(method, url)) throw new Error('403 refused');
      if (url.includes('classroom')) return { name: '7A', courseGroupEmail: '7a@example.invalid' };
      if (method === 'GET') return { files: [] };
      if (method === 'POST' && !url.includes('permissions')) return { id: 'ghostfile' };
      return {};
    };
    return { calls, request };
  }
  const files = [file(1, {}), file(2, {})];
  it('makes and shares the class\'s file once, then only writes to it', async () => {
    const d = fake();
    const g = initGhosts({ request: d.request });
    await g.update('c1', 'w1', files, () => false);
    await g.update('c1', 'w1', files, () => false);
    expect(d.calls.filter(c => c.startsWith('POST'))).toEqual(['POST https://www.googleapis.com/drive/v3/files', 'POST https://www.googleapis.com/drive/v3/files/ghostfile/permissions']);
    expect(d.calls.filter(c => c.startsWith('PATCH https://www.googleapis.com'))).toHaveLength(2);
  });
  it("puts the file's ID in the assignment's description once, keeping what was there", async () => {
    const d = fake();
    const sent = [];
    const request = async (u, o = {}) => {
      if (u.includes('/courseWork/') && (o.method || 'GET') === 'GET') { d.calls.push('GET courseWork'); return { description: 'Play Think Town.' }; }
      if (u.includes('/courseWork/')) { d.calls.push('PATCH courseWork'); sent.push(JSON.parse(o.body).description); return {}; }
      return d.request(u, o);
    };
    const g = initGhosts({ request });
    await g.update('c1', 'w1', files, () => false);
    await g.update('c1', 'w1', files, () => false);
    expect(d.calls.filter(c => c === 'PATCH courseWork')).toHaveLength(1);
    expect(sent[0]).toBe(`Play Think Town.\n\n${ghostLine('ghostfile')}`);
    expect(g.status('c1', 'w1')).toMatchObject({ players: 2, linked: true, error: '' });
    expect(g.status('c1', 'other')).toBeNull();
  });
  it('carries on writing the snapshot when the description cannot be changed, and says why', async () => {
    const d = fake((m, u) => m === 'PATCH' && u.includes('/courseWork/'));
    const g = initGhosts({ request: d.request });
    await g.update('c1', 'w1', files, () => false);
    expect(g.status('c1', 'w1')).toMatchObject({ players: 2, linked: false, linkError: '403 refused', error: '' });
    const n = d.calls.filter(c => c.startsWith('PATCH https://www.googleapis.com')).length;
    await g.update('c1', 'w1', files, () => false);
    expect(d.calls.filter(c => c.startsWith('PATCH https://www.googleapis.com'))).toHaveLength(n + 1);   // ghosts still go
    expect(d.calls.filter(c => c.startsWith('PATCH https://classroom'))).toHaveLength(1);                // the description waits
  });
  it('does nothing while no one is playing, and empties the file when the Live view closes', async () => {
    const d = fake();
    const g = initGhosts({ request: d.request });
    await g.update('c1', 'w1', [{ id: 'x', appProperties: { ogaScore: '50' } }], () => false);
    expect(d.calls).toEqual([]);
    await g.update('c1', 'w1', files, () => false);
    const before = d.calls.length;
    await g.close();
    expect(d.calls.slice(before)).toEqual(['PATCH https://www.googleapis.com/drive/v3/files/ghostfile']);
  });
  it('fails silently, and never runs in the demo', async () => {
    const d = fake((m, u) => u.includes('permissions'));
    const g = initGhosts({ request: d.request });
    await expect(g.update('c1', 'w1', files, () => false)).resolves.toBeUndefined();
    const n = d.calls.length;
    await g.update('c1', 'w1', files, () => false);   // off for a few minutes after a failure
    expect(d.calls.length).toBe(n);
    // Later, the share is tried again on the same file: never a second file.
    let shareFails = false;
    const again = initGhosts({ request: async (u, o) => { if (shareFails && u.includes('permissions')) throw new Error('403'); return d.request(u, o); } });
    const made = d.calls.filter(c => c === 'POST https://www.googleapis.com/drive/v3/files').length;
    d.calls.length = 0;
    await again.update('c1', 'w1', files, () => false);
    expect(d.calls).not.toContain('POST https://www.googleapis.com/drive/v3/files');
    expect(made).toBe(1);
    const demo = fake();
    await initGhosts({ request: demo.request, isDemo: () => true }).update('c1', 'w1', files, () => false);
    expect(demo.calls).toEqual([]);
  });
});
