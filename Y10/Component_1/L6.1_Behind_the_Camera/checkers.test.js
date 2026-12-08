import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  TASKS, TASK_COUNT, SORTS, CHOICES, WRITING, HOTSPOTS, FRAMES, markSort, markChoices, markWriting, markHotspot, hotspotBlocker,
  hotspotDataProblems, zoneAt, markFrame, frameBlocker, frameProblem, frameSolution, frameDataProblems, frameH, frameMaxW,
  allCorrect, calcScore, GLOSSARY, glossaryDef, UNLOCK, unlockedBy, partOf,
} from './checkers.js';

const html = readFileSync(new URL('./1_Behind_the_Camera.html', import.meta.url), 'utf8');
const optLen = (opts, k) => opts.find(o => o[0] === k)[1].length;
const rightIsLongest = (opts, a) => opts.every(([k]) => k === a || optLen(opts, a) > optLen(opts, k));
const idx = key => TASKS.findIndex(t => t.key === key);
const centre = z => [z.box[0] + z.box[2] / 2, z.box[1] + z.box[3] / 2];

describe('page identity and tabs', () => {
  test('title matches ACTIVITY_TITLE, the page opens on the warm-up, and every task has a tab and panel', () => {
    expect(html).toContain('title:  Behind the Camera');
    expect(html).toContain("const ACTIVITY_TITLE = 'Behind the Camera';");
    expect(html).toContain("const STORAGE_KEY    = 'y10_l6_1_behind_the_camera';");
    expect(html).toMatch(/class="tab support active" data-idx="6"/);
    expect(html).toMatch(/class="panel active" id="panel-6"/);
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

  test('every image the page uses is inlined, and the page stays under 1 MB', () => {
    const keys = new Set([
      ...Object.values(CHOICES).flatMap(qs => Object.values(qs).map(c => c.img)),
      ...HOTSPOTS.scene.pics.map(p => p.img),
      ...Object.values(FRAMES).flatMap(f => Object.values(f.pics).map(p => p.img)),
    ].filter(Boolean));
    expect(keys.size).toBe(14);
    for (const k of keys) expect(html, k).toMatch(new RegExp(`['"]${k}['"]:\\s*['"]data:image/(jpeg|png);base64,`));
    expect(html.length).toBeLessThan(1_000_000);
  });

  test('the four clips and the three Shot hunt trailers are embedded, each with its Open in Drive link', () => {
    for (const id of ['1HvnGCoQemky9k_lRRfGAbmOZKMwSiT4H', '1vIU4yIjd6Vzcr2jZ6OkDxcDJn0Fcr1t3', '1B_RUDJIxwm17U-ie-AVtFhwBN9WXJxZM', '1r4260WARQ3FgguAWYxMuVRvqYdQpXQN9',
      '1RXphX0H4F8IdKglsww98zJiZT_v5u4Da', '12L5AzTyPe6WYAkGkH6qS5jT5doI1aOww', '1PnqsvfAYwwwnJZr3YtXxHmbj-GM_HqyF']) {
      expect(html, id).toContain(`drive.google.com/file/d/${id}/preview?t=0`);
      expect(html, id).toContain(`drive.google.com/file/d/${id}/view?t=0`);
    }
  });
});

describe('parts', () => {
  test('each part opens with its word (any case) or the teacher word, and Parts 1 and 2 end with a challenge', () => {
    expect(unlockedBy(UNLOCK[2])).toBe(2);
    expect(unlockedBy(' Gauntlet')).toBe(2);
    expect(unlockedBy(UNLOCK[3])).toBe(3);
    expect(unlockedBy('outwood')).toBe(3);
    expect(unlockedBy('camera')).toBe(0);
    for (const p of [1, 2, 3]) expect(TASKS.some((t, i) => partOf(i) === p && t.level === 'challenge'), `part ${p}`).toBe(true);
    for (const k of ['warm', 'name', 'cam', 'hunt']) expect(partOf(idx(k)), k).toBe(1);
    for (const k of ['angles', 'thirds', 'power']) expect(partOf(idx(k)), k).toBe(2);
    for (const k of ['scene', 'analyse', 'remake']) expect(partOf(idx(k)), k).toBe(3);
  });
  test('Part 1 never uses the later terms', () => {
    expect(JSON.stringify([CHOICES.name, FRAMES.cam, SORTS.warm, WRITING.hunt])).not.toMatch(/angle|tracking|low-key|high-key|props?\b|costume/i);
  });
});

describe('warm-up (sort)', () => {
  test('two cards a box; right answers pass and a wrong card fails', () => {
    const s = SORTS.warm, right = Object.fromEntries(s.items.map(it => [it.id, it.bin]));
    for (const [bin] of s.bins) expect(s.items.filter(it => it.bin === bin)).toHaveLength(2);
    expect(allCorrect(markSort('warm', right))).toBe(true);
    expect(markSort('warm', { ...right, k9: 'cu' }).k9).toBe(false);
  });
});

describe('Tasks 1 and 3 (choice)', () => {
  for (const key of ['name', 'angles']) {
    const qs = Object.entries(CHOICES[key]);
    test(`${key}: every option list holds its answer, a "why" answer is never the longest, and every still has its source`, () => {
      for (const [id, c] of qs) {
        expect(c.opts.map(o => o[0]), id).toContain(c.a);
        if (!c.img) {
          expect(c.opts, id).toHaveLength(4);
          expect(rightIsLongest(c.opts, c.a), id).toBe(false);
        } else expect(c.alt && c.credit, id).toBeTruthy();
      }
    });
    test(`${key}: right answers pass and a wrong one fails`, () => {
      const right = Object.fromEntries(qs.map(([id, c]) => [id, c.a]));
      expect(allCorrect(markChoices(key, right))).toBe(true);
      const [id, c] = qs[0], wrong = c.opts.find(o => o[0] !== c.a)[0];
      expect(markChoices(key, { ...right, [id]: wrong })[id]).toBe(false);
    });
  }
  test('the "why" answers use different letters', () => {
    const letters = Object.values({ ...CHOICES.name, ...CHOICES.angles }).filter(c => !c.img).map(c => c.a);
    expect(new Set(letters).size).toBeGreaterThanOrEqual(3);
  });
});

describe("Task 2: you're the camera (frame)", () => {
  const fr = FRAMES.cam, aspect = s => fr.pics[s.pic].aspect;
  const right = Object.fromEntries(fr.shots.map(s => [s.id, frameSolution(s, aspect(s))]));
  const shot = id => fr.shots.find(s => s.id === id);
  test('the data is sound and every shot can be framed', () => {
    expect(frameDataProblems(fr)).toEqual([]);
    expect(fr.shots).toHaveLength(5);
    expect(JSON.stringify(fr)).not.toMatch(/third/i);
  });
  test('a frame is never taller than the picture, whatever its width', () => {
    for (const p of Object.values(fr.pics)) expect(frameH(p.aspect, frameMaxW(p.aspect))).toBeLessThanOrEqual(100.01);
  });
  test('good frames pass; Check waits for every shot', () => {
    expect(allCorrect(markFrame('cam', right))).toBe(true);
    expect(frameBlocker(fr, { ...right, c3: undefined })).not.toBe('');
    expect(frameBlocker(fr, right)).toBe('');
  });
  test('the whole picture is an extreme long shot but nothing closer; a cut-off person says so', () => {
    const whole = a => [0, 0, frameMaxW(a)];
    expect(frameProblem(shot('c1'), whole(aspect(shot('c1'))), aspect(shot('c1')))).toBe('');
    for (const id of ['c2', 'c3', 'c4', 'c5']) expect(frameProblem(shot(id), whole(aspect(shot(id))), aspect(shot(id))), id).toBe(shot(id).tooWide);
    expect(frameProblem(shot('c1'), right.c2, aspect(shot('c1')))).toBe(shot('c1').tooTight);
    expect(frameProblem(shot('c2'), [60, 20, 30], aspect(shot('c2')))).toBe(shot('c2').include[0].msg);
    expect(frameProblem(shot('c5'), [0, 0, 20], aspect(shot('c5')))).toBe(shot('c5').include[0].msg);
  });
  test('a medium shot is not a long shot: a frame that passes the medium shot is too tight for her whole body', () => {
    expect(frameProblem(shot('c2'), right.c3, aspect(shot('c2')))).toBe(shot('c2').include[0].msg);
  });
});

describe('Task 4: rule of thirds (frame)', () => {
  const fr = FRAMES.thirds, aspect = s => fr.pics[s.pic].aspect;
  const right = Object.fromEntries(fr.shots.map(s => [s.id, frameSolution(s, aspect(s))]));
  test('the data is sound, every shot can be framed, and every shot needs a third line', () => {
    expect(frameDataProblems(fr)).toEqual([]);
    for (const s of fr.shots) expect(s.thirds?.msg, s.id).toBeTruthy();
    expect(allCorrect(markFrame('thirds', right))).toBe(true);
  });
  test('each subject in the middle of the frame fails with the thirds hint', () => {
    for (const s of fr.shots) {
      const [, y, w] = right[s.id], mid = s.thirds.x - w / 2;
      expect(frameProblem(s, [mid, y, w], aspect(s)), s.id).toBe(s.thirds.msg);
    }
  });
  test('the long shot with her in the middle fails, on a third line passes', () => {
    const s = fr.shots[0], a = aspect(s), w = 60, mid = 30.7 - w / 2, third = 30.7 - w / 3;
    expect(frameProblem(s, [mid, 30, w], a)).toBe(s.thirds.msg);
    expect(frameProblem(s, [third, 30, w], a)).toBe('');
  });
});

describe("Task 4: what's in the frame (hotspot)", () => {
  const hs = HOTSPOTS.scene;
  const right = Object.fromEntries(hs.pics.flatMap(p => p.finds.map(f => [f.id, f.ok[0]])));
  test('the data is sound', () => expect(hotspotDataProblems(hs)).toEqual([]));
  test('a click in the middle of any right zone counts', () => {
    for (const p of hs.pics) for (const f of p.finds) for (const z of f.ok)
      expect(f.ok, `${f.id} ${z}`).toContain(zoneAt(p, ...centre(p.zones[z])));
  });
  test('right pins pass, a wrong one fails, and Check waits for every pin', () => {
    expect(allCorrect(markHotspot('scene', right))).toBe(true);
    expect(markHotspot('scene', { ...right, s1: 'dad' }).s1).toBe(false);
    expect(markHotspot('scene', { ...right, s6: 'miss' }).s6).toBe(false);
    expect(hotspotBlocker(hs, { ...right, s4: undefined })).not.toBe('');
  });
});

describe('writing', () => {
  const good = {
    w1: 'The director uses an extreme long shot from a high angle, so he looks tiny above the huge drop and we feel scared for him.',
    w2: 'The camera is fixed to a crane arm on a car, tracking beside the bike, so it feels like we are racing along with him.',
    w3: 'The lighting in the real world is low-key, with one lamp, and the blocking puts Dad with his back to Coraline, so it feels lonely.',
    w4: 'In the Other World the lighting is high-key and the colours are warm gold, and the props are a big dinner, so it feels safe.',
  };
  test('Task 5 takes real answers and needs each term in its box', () => {
    expect(allCorrect(markWriting('analyse', good))).toBe(true);
    expect(markWriting('analyse', { ...good, w1: 'The director films him from very far away and from above so we feel scared for him on the bike.' }).w1).toBe(false);
    expect(markWriting('analyse', { ...good, w2: 'The camera moves along with the bike, so it feels like we are racing with him and we feel the speed.' }).w2).toBe(false);
    expect(markWriting('analyse', { ...good, w2: 'The camera is tracking beside the bike the whole way, so it feels like we are racing along with him.' }).w2).toBe(false);
    expect(markWriting('analyse', { ...good, w4: 'In the Other World the lighting is high-key and golden, and the props are a big dinner, so it feels warm and safe.' }).w4).toBe(false);
    expect(markWriting('analyse', { ...good, w4: good.w3 }).w4).toBe(false);
    expect(markWriting('analyse', { ...good, w3: 'The lighting in the real world is low-key, with one lamp on the desk, and the blocking keeps them far apart.' }).w3).toBe(false);
    expect(markWriting('analyse', { ...good, w3: 'The lighting in the real world is low-key, with one lamp, and the set is grey and empty, so it feels gloomy and lonely.' }).w3).toBe(false);
  });
  test('every box has a prompt, and the non-short ones a minimum length', () => {
    for (const list of Object.values(WRITING)) for (const w of list) {
      expect(w.prompt).toBeTruthy();
      if (!w.short) expect(w.minWords).toBeGreaterThanOrEqual(8);
    }
  });
  test('each spec term is needed in two core tasks', () => {
    const core = JSON.stringify([CHOICES.name, CHOICES.angles, FRAMES.cam, HOTSPOTS.scene, WRITING.analyse]);
    for (const t of ['extreme long shot', 'close-up', 'high angle', 'tracking', 'handheld', 'crane', 'low-key', 'high-key', 'props', 'costume', 'colour', 'blocking'])
      expect(core.toLowerCase(), t).toContain(t);
  });
});

describe('scoring', () => {
  test('challenge tabs never count; the Warm-up does; all core tasks first time is 100, with retries 80', () => {
    const done = TASKS.map(t => t.level !== 'challenge'), first = TASKS.map(() => true);
    expect(calcScore(done, first)).toBe(100);
    expect(calcScore(done, TASKS.map(() => false))).toBe(80);
    expect(calcScore(TASKS.map(t => t.level === 'challenge'), first)).toBe(0);
  });
});

describe('glossary', () => {
  test('the terms and the ISYS facts are defined, each under 80 characters', () => {
    expect(glossaryDef('close-up')).toMatch(/it shows feelings/);
    expect(glossaryDef('low angle')).toMatch(/they look powerful/);
    expect(glossaryDef('low-key')).toMatch(/^Dark and shadowy/);
    expect(glossaryDef('extreme close-up')).toMatch(/one small part/);
    expect(glossaryDef('mise en scène')).toMatch(/set, props, costume, lighting/);
    for (const [p, m] of GLOSSARY) expect(m.length, p).toBeLessThanOrEqual(80);
  });
  test('every glossary word turns up in the task content', () => {
    const text = JSON.stringify({ CHOICES, SORTS, WRITING, HOTSPOTS, FRAMES }) + html.slice(html.indexOf('<body>'), html.indexOf('<!-- IMG-DATA'));
    for (const [p] of GLOSSARY) expect(new RegExp(`\\b(?:${p})\\b`, 'i').test(text), p).toBe(true);
  });
});
