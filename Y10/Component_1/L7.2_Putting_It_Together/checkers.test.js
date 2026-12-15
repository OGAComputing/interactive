import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, WRITING, FIXES, FRAMES, markSort, markWriting, markFix, fixLeft, fixDataProblems,
  markFrame, frameDataProblems, frameSolution, frameProblem, allCorrect, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf,
} from './checkers.js';

const html = readFileSync(new URL('./1_Putting_It_Together.html', import.meta.url), 'utf8');
const idx = key => TASKS.findIndex(t => t.key === key);

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  Putting It Together');
    expect(html).toContain("const ACTIVITY_TITLE = 'Putting It Together';");
    expect(html).toContain("const STORAGE_KEY    = 'y10_l7_2_putting_it_together';");
    expect(html).toMatch(/class="tab support active" data-idx="4"/);
    expect(html).toMatch(/class="panel active" id="panel-4"/);
    for (let i = 0; i < TASK_COUNT; i++) {
      expect(html, `tab ${i}`).toContain(`data-idx="${i}"`);
      expect(html, `panel ${i}`).toContain(`id="panel-${i}"`);
      expect(html, `button ${i}`).toContain(`id="check-${i}"`);
    }
    expect(html).not.toMatch(/FILL IN|TODO/);
  });
  test('no two core tabs in a row use the same kind, and at most one core sort', () => {
    const core = TASKS.filter(t => !t.level);
    for (let i = 1; i < core.length; i++) expect(core[i].kind, core[i].key).not.toBe(core[i - 1].kind);
    expect(core.filter(t => t.kind === 'sort').length).toBeLessThanOrEqual(1);
  });
  test('every picture is inlined, and the page stays under 1 MB', () => {
    const keys = [...html.matchAll(/data-img="([^"]+)"/g)].map(m => m[1]).concat(Object.values(FRAMES.crop.pics).map(p => p.img));
    for (const k of new Set(keys)) expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/(jpeg|png);base64,`));
    expect(html.length).toBeLessThan(1_000_000);
  });
});

describe('parts', () => {
  test('each part opens with its word (any case) or the teacher word, and every part ends with a challenge', () => {
    expect(unlockedBy(UNLOCK[2])).toBe(2);
    expect(unlockedBy(' HISS ')).toBe(2);
    expect(unlockedBy(UNLOCK[3])).toBe(3);
    expect(unlockedBy('outwood')).toBe(3);
    expect(unlockedBy('gromit')).toBe(0);
    for (const p of [1, 2, 3]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    for (const k of ['warm', 'links', 'another']) expect(partOf(idx(k)), k).toBe(1);
    for (const k of ['snake', 'compare']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['crop', 'ps', 'square']) expect(partOf(idx(k)), k).toBe(3);
  });
  test('Parts 1 and 2 never use the Part 3 Photoshop terms before they are taught', () => {
    expect(JSON.stringify([SORTS.warm, FIXES.links, WRITING.another, WRITING.snake, WRITING.compare])).not.toMatch(/\bcrop|\bJPG|\bPSD|export|third/i);
  });
});

describe('warm-up (sort)', () => {
  test('two cards a box; right answers pass and a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin), bin).toHaveLength(2);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, w1: 'nar' }).w1).toBe(false);
  });
  test('no card names its own area', () => {
    for (const it of SORTS.warm.items) expect(it.label, it.id).not.toMatch(/genre|narrative|represent|technique/i);
  });
});

describe("Task 1: fix Ali's notes (fix)", () => {
  const lines = FIXES.links.lines;
  test('the data has no mistakes; three slips among seven lines', () => {
    expect(fixDataProblems(lines)).toEqual([]);
    expect(lines).toHaveLength(7);
    expect(lines.filter(l => l.a !== 'keep')).toHaveLength(3);
  });
  test("each line's four versions are a similar length, and the fix is not the longest", () => {
    for (const l of lines) {
      const lens = [l.text, ...l.opts.map(o => o[1])].map(t => t.length);
      expect(Math.max(...lens) - Math.min(...lens), l.id).toBeLessThanOrEqual(25);
      if (l.a !== 'keep') {
        const right = l.opts.find(o => o[0] === l.a)[1].length;
        expect(l.opts.every(([k, t]) => k === l.a || right > t.length), l.id).toBe(false);
      }
    }
  });
  test('the right fixes pass; changing a right line or picking a wrong fix fails', () => {
    const right = Object.fromEntries(lines.filter(l => l.a !== 'keep').map(l => [l.id, l.a]));
    expect(allCorrect(markFix('links', right))).toBe(true);
    expect(fixLeft('links', {})).toBe(3);
    expect(markFix('links', { ...right, l2: 'lowf' }).l2).toBe(false);
    expect(markFix('links', { ...right, l1: 'com' }).l1).toBe(false);
  });
});

describe('Task 2: Zootopia 2 (write)', () => {
  const good = {
    z1: 'The police uniforms and the chase are iconography of a crime comedy, and the fast editing of the chase makes it exciting and funny.',
    z2: 'When Gary first appears he hides in the shadows with low-key lighting, so he looks like a scary villain, but a close-up shows his worried eyes, a positive representation.',
    z3: 'Together, the mystery about the snake and the jokes between Judy and Nick give families a funny story with a message, so children and fans of the first film will want to watch.',
  };
  test('answers that link an area to a technique pass', () => {
    expect(allCorrect(markWriting('snake', good))).toBe(true);
  });
  test('an answer with no technique word fails', () => {
    const z1 = 'The police uniforms are iconography of a crime comedy, which is a genre that lots of people really enjoy watching.';
    expect(markWriting('snake', { ...good, z1 }).z1).toBe(false);
  });
  test('the last box must name the audience', () => {
    const z3 = 'Together, the mystery about the snake and the jokes between Judy and Nick make a funny story with a message that is clever.';
    expect(markWriting('snake', { ...good, z3 }).z3).toBe(false);
  });
});

describe('Task 3: crop it two ways (frame)', () => {
  const fr = FRAMES.crop, aspect = fr.pics.lounge.aspect;
  const [k1, k2] = fr.shots;
  test('the data has no mistakes, and each crop can be made', () => {
    expect(frameDataProblems(fr)).toEqual([]);
  });
  test('the comedy crop: the whole picture is too wide, and Wallace in the middle is off the thirds', () => {
    expect(frameProblem(k1, [5.5, 0, 88.9], aspect)).toBe(k1.tooWide);
    expect(frameProblem(k1, [26.8, 0, 62.5], aspect)).toBe('');
    expect(frameProblem(k1, [33, 0, 60], aspect)).toBe(k1.thirds.msg);
  });
  test('the mystery crop: with Wallace still in it, it is too wide; without Gromit, it fails', () => {
    expect(frameProblem(k2, [8.2, 27, 46.9], aspect)).toBe('');
    expect(frameProblem(k2, [10, 10, 70], aspect)).toBe(k2.tooWide);
    expect(frameProblem(k2, [30, 40, 30], aspect)).toBe(k2.include[1].msg);
  });
  test('the answers the Photoshop clips use pass here too', () => {
    const toPct = c => [c.x / 19.2, c.y / 9.6, c.w / 19.2];
    const res = markFrame('crop', { k1: toPct({ x: 515, y: 0, w: 1200 }), k2: toPct({ x: 158, y: 260, w: 900 }) });
    expect(allCorrect(res)).toBe(true);
    for (const s of fr.shots) expect(frameSolution(s, aspect), s.id).not.toBeNull();
  });
});

describe('Task 4: Photoshop (write)', () => {
  const good = {
    p1: 'My comedy crop keeps Wallace on a third line with Norbot, so the audience expects a funny family comedy about a proud inventor.',
    p2: 'My mystery crop leaves out Wallace and puts Norbot on a third line with Gromit watching him, so he looks like a villain in a mystery.',
    p3: 'The JPG is one flat layer and small, so it opens anywhere, but the PSD keeps the layer and what I cropped so I can edit it again.',
  };
  test('full answers pass; the two crops must say different things', () => {
    expect(allCorrect(markWriting('ps', good))).toBe(true);
    expect(markWriting('ps', { ...good, p2: good.p1 }).p2).toBe(false);
  });
  test('the JPG box needs both file types', () => {
    const p3 = 'The JPG is one flat layer and small, so it opens anywhere and is quick to upload to the Classroom post.';
    expect(markWriting('ps', { ...good, p3 }).p3).toBe(false);
  });
  test('the step card has a Watch it for the export and the save, and names the still students open', () => {
    for (const c of ['export', 'save']) expect(html).toContain(`data-clip="${c}"`);
    expect(html).toContain('wallace_gromit_lounge.jpg');
    expect(html).toMatch(/<script src="\.\.\/\.\.\/\.\.\/watch-it\.js"><\/script>/);
  });
});

describe('glossary', () => {
  test('short meanings, whole-word patterns that compile, and the ISYS facts worded as on the slides', () => {
    for (const [p, m] of GLOSSARY) {
      expect(() => new RegExp(p, 'i'), p).not.toThrow();
      expect(p, p).not.toMatch(/\((?!\?:)/);
      expect(m.length, p).toBeLessThanOrEqual(80);
    }
    expect(glossaryDef('combine')).toMatch(/^Work together/);
    expect(glossaryDef('crop')).toMatch(/^Cut off the edges/);
    expect(glossaryDef('JPG')).toMatch(/^One flat layer/);
  });
});
