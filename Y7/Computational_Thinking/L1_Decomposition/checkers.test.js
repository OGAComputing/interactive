import { describe, it, expect } from 'vitest';
import {
  TASK_COUNT, calcScore, taskSteps, cooldownSeconds, isUnlockWord, shuffle,
  CHAINS, drawChain, chainOptions, allChainQuestions,
  LADDERS, PROBLEMS, jobsOf, checkBuild, clickAnswer, drawnTree, checkClick,
  CITY_SUBS, checkSub, quizSubs, checkSubs, OWN_TREES, ownStart, ownTree, ownBoxes, checkOwnTree,
  TT_KEY, TT_APPLY, TT_RECENT, ttQuestion, ttPick, ttIsRight, ttAnswerText, ttPay, ttLapCoins, ttMove, ttStart,
  ttNewTag, ttLiveFields, ttGhostsFrom, isCityPart, isJob,
} from './checkers.js';

const solvedCols = (prob, order = prob.parts) => order.map(p => ({ label: p.id, jobs: p.jobs.map(j => j.id) }));

describe('scoring', () => {
  it('gives 80 for finishing and 20 for first-time', () => {
    const all = Array(TASK_COUNT).fill(true), none = Array(TASK_COUNT).fill(false);
    expect(calcScore(all, all)).toBe(100);
    expect(calcScore(all, none)).toBe(80);
    expect(calcScore([true, false, false, false, false, false], all)).toBe(Math.round(80 / 6 + 20 / 6));
    expect(calcScore(none, all)).toBe(0);
  });
  it('counts each step of an unfinished task', () => {
    const none = Array(TASK_COUNT).fill(false), all = Array(TASK_COUNT).fill(true);
    expect(calcScore(none, all, [0.5, 0, 0, 0, 0, 0])).toBe(Math.round(0.5 * 80 / 6));
    expect(calcScore(none, all, [0.25, 1 / 3, 0.2, 0.5, 0.4, 0])).toBe(Math.round((0.25 + 1 / 3 + 0.2 + 0.5 + 0.4) * 80 / 6));
    expect(calcScore([true, false, false, false, false, false], all, [1, 2 / 3, 0, 0, 0, 0])).toBe(Math.round(80 / 6 * (5 / 3) + 20 / 6));
    expect(calcScore(all, all, [0, 0, 0, 0, 0, 0])).toBe(100);   // a finished task counts in full
    expect([0, 1, 2, 3, 4, 5].map(taskSteps)).toEqual([4, 3, 5, 2, 5, 1]);   // the City builder is one diagram
  });
  it('waits 5, 10, then 15 s, never longer', () => expect([1, 2, 3, 4, 9].map(cooldownSeconds)).toEqual([5, 10, 15, 15, 15]));
});

describe('unlock word', () => {
  it('accepts kick off however it is typed', () => {
    for (const w of ['kickoff', 'Kick off', 'KICK-OFF', ' kick off! ', 'outwood']) expect(isUnlockWord(w)).toBe(true);
    for (const w of ['kick', '', 'goal']) expect(isUnlockWord(w)).toBe(false);
  });
});

describe('seeded order', () => {
  it('is the same for one student and different between students', () => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(shuffle(a, 42, 'x')).toEqual(shuffle(a, 42, 'x'));
    expect(shuffle(a, 42, 'x')).not.toEqual(shuffle(a, 43, 'x'));
    expect([...shuffle(a, 42, 'x')].sort()).toEqual(a);
  });
});

describe('chains', () => {
  it('draw different questions, and a new set each round', () => {
    for (const task of [0, 4]) {
      const r0 = drawChain(task, 7, 0);
      expect(r0).toHaveLength(CHAINS[task].len);
      expect(new Set(r0).size).toBe(CHAINS[task].len);
      expect(new Set([0, 1, 2, 3, 4].map(r => drawChain(task, 7, r).join())).size).toBeGreaterThan(1);
    }
  });
  it('the key ideas only use Part 1 ideas', () => {
    for (const id of CHAINS[0].pool) expect(['big', 'top', 'bottom', 'toobig', 'under']).not.toContain(id);
  });
  it('every question has one right answer and 3 different wrong ones', () => {
    for (const q of allChainQuestions()) {
      expect(new Set([q.a, ...q.w]).size).toBe(4);
      expect(chainOptions(q, 1, 0)).toContain(q.a);
    }
  });
  it('the right answer is not usually the longest option', () => {
    const qs = allChainQuestions();
    const longest = qs.filter(q => q.w.every(w => q.a.length > w.length)).length;
    expect(longest / qs.length).toBeLessThan(0.5);
  });
});

describe('build a diagram', () => {
  it('passes every ladder problem when solved, with the parts in any order', () => {
    for (const prob of Object.values(PROBLEMS)) {
      expect(checkBuild(prob, solvedCols(prob)).allRight).toBe(true);
      expect(checkBuild(prob, solvedCols(prob, prob.parts.slice().reverse())).allRight).toBe(true);
    }
  });
  it('marks a job under the wrong part', () => {
    const prob = PROBLEMS.FOOTBALL, c = solvedCols(prob);
    c[0].jobs.push('nets'); c[1].jobs = c[1].jobs.filter(j => j !== 'nets');
    const r = checkBuild(prob, c);
    expect(r.wrong).toEqual(['nets']);
    expect(r.allRight).toBe(false);
  });
  it('a part with jobs but no name is wrong', () => {
    const prob = PROBLEMS.QUIZ, c = solvedCols(prob);
    c[2].label = null;
    const r = checkBuild(prob, c);
    expect(r.noName).toEqual([2]);
    expect(r.wrong).toHaveLength(3);
    expect(r.allPlaced).toBe(false);
  });
  it('every problem has 3 jobs per part, and the hinted steps have a hint on every job', () => {
    for (const prob of Object.values(PROBLEMS)) for (const p of prob.parts) expect(p.jobs).toHaveLength(3);
    for (const L of LADDERS[1]) for (const j of jobsOf(PROBLEMS[L.prob])) expect(j.hint).toBeTruthy();
  });
  it('the help fades: examples, then names only, then nothing', () => {
    const s = LADDERS[1];
    expect([s[0].examples, s[1].examples, s[2].examples]).toEqual([true, false, false]);
    expect([s[0].names, s[1].names, s[2].names]).toEqual([true, true, false]);
    expect(LADDERS[3][0].hints).toBe(false);
  });
});

describe('read the levels', () => {
  const steps = LADDERS[2].filter(s => s.kind === 'click');
  it('passes the right boxes and nothing else', () => {
    for (const s of steps) {
      expect(checkClick(s, clickAnswer(s)).allRight).toBe(true);
      expect(checkClick(s, [...clickAnswer(s).slice(1), 'boost']).allRight).toBe(false);
    }
  });
  it('the wrong-place step moves exactly 2 jobs into the wrong part', () => {
    const s = steps.find(x => x.want === 'swapped');
    const tree = drawnTree(s), real = PROBLEMS.RACING;
    const moved = tree.parts.flatMap(p => p.jobs.filter(j => !real.parts.find(r => r.id === p.id).jobs.some(x => x.id === j.id)).map(j => j.id));
    expect(moved.sort()).toEqual(clickAnswer(s).slice().sort());
    expect(tree.parts.flatMap(p => p.jobs)).toHaveLength(12);
  });
  it('a worked-example box is one of the right answers', () => {
    for (const s of steps.filter(x => x.model)) expect(clickAnswer(s)).toContain(s.model);
  });
  it('the too-big job is a racing job', () => {
    const s = steps.find(x => x.want === 'city');
    expect(jobsOf(PROBLEMS.RACING).map(j => j.id)).toContain(clickAnswer(s)[0]);
  });
});

describe('break it down again', () => {
  it('needs exactly the 3 city-track jobs', () => {
    expect(checkSub(['roads', 'buildings', 'lights']).allRight).toBe(true);
    const r = checkSub(['roads', 'buildings', 'helmet']);
    expect(r.wrong).toEqual(['helmet']);
    expect(r.missing).toEqual(['lights']);
    for (const c of CITY_SUBS.filter(c => !c.belongs)) expect(c.hint).toBeTruthy();
  });
  it('each quiz app job names its own part and no other', () => {
    const word = { questions: 'question', scores: 'score', screens: 'screen' };
    for (const p of PROBLEMS.QUIZ.parts) for (const j of p.jobs) {
      const has = Object.values(word).filter(w => j.t.toLowerCase().includes(w));
      expect(has, j.t).toEqual([word[p.id]]);
    }
  });
  it('each quiz smaller job must go under its own job', () => {
    const subs = quizSubs();
    expect(subs).toHaveLength(4);
    const right = Object.fromEntries(subs.map(s => [s.id, s.job]));
    expect(checkSubs(right).allRight).toBe(true);
    const r = checkSubs({ ...right, topic: 'start' });
    expect(r.wrong).toEqual(['topic']);
    expect(checkSubs({ topic: 'write' }).allPlaced).toBe(false);
  });
});

describe('your own diagram (extensions)', () => {
  const words = [['Travel', 'Book the coach', 'Plan the route'], ['Food', 'Order lunches', 'Check allergies'], ['Money', 'Collect payments', 'Buy tickets']];
  const filled = () => ({ parts: words.map(([p, a, b]) => ({ t: p, jobs: [{ t: a, subs: [] }, { t: b, subs: [] }] })) });
  it('starts with 3 parts of 2 jobs, and keeps a saved tree', () => {
    expect(ownBoxes(ownStart(OWN_TREES.trip))).toHaveLength(9);
    const t = filled();
    expect(ownTree(t, OWN_TREES.trip)).toBe(t);
    expect(ownTree({ p0: 'old shape' }, OWN_TREES.trip).parts).toHaveLength(3);
  });
  it('accepts a real diagram, with extra parts and jobs', () => {
    expect(checkOwnTree(filled(), OWN_TREES.trip).ok).toBe(true);
    const t = filled();
    t.parts[0].jobs.push({ t: 'Pick a museum', subs: [] });
    t.parts.push({ t: 'Parents', jobs: [{ t: 'Send letters home', subs: [] }, { t: 'Get consent forms', subs: [] }] });
    expect(checkOwnTree(t, OWN_TREES.trip).ok).toBe(true);
  });
  it('rejects empty, mashed or repeated boxes', () => {
    const t = filled(); t.parts[0].t = '';
    expect(checkOwnTree(t, OWN_TREES.trip).bad).toEqual(['p0']);
    const m = filled(); m.parts[1].jobs[0].t = 'sdfghj';
    expect(checkOwnTree(m, OWN_TREES.trip).bad).toEqual(['p1j0']);
    const d = filled(); d.parts[2].t = 'Travel';
    expect(checkOwnTree(d, OWN_TREES.trip).bad.sort()).toEqual(['p0', 'p2']);
  });
  it('needs enough parts and jobs', () => {
    const t = filled(); t.parts.pop();
    expect(checkOwnTree(t, OWN_TREES.trip).ok).toBe(false);
    const j = filled(); j.parts[1].jobs.pop();
    expect(checkOwnTree(j, OWN_TREES.trip).bad).toEqual(['p1']);
  });
  // A sensible city diagram, as a Y7 might write it.
  const city = () => ({ parts: [
    { t: 'Roads', jobs: [{ t: 'Draw the roads', subs: ['Pick where the road goes', 'Join it to other roads'] }, { t: 'Move the cars', subs: [] }] },
    { t: 'Money', jobs: [{ t: 'Show how much money', subs: [] }, { t: 'Take £100 for a house', subs: [] }] },
    { t: 'Buildings', jobs: [{ t: 'Place a house', subs: [] }, { t: 'Building the school', subs: [] }] },
  ] });
  it('a job broken down needs 2 smaller jobs, and the city needs one', () => {
    const t = city(); t.parts[0].jobs[0].subs = [];
    expect(checkOwnTree(t, OWN_TREES.city).msg).toMatch(/Break one job down/);
    t.parts[0].jobs[0].subs = ['Pick where the road goes'];
    expect(checkOwnTree(t, OWN_TREES.city).bad).toEqual(['p0j0s0']);
    t.parts[0].jobs[0].subs.push('Join it to other roads');
    expect(checkOwnTree(t, OWN_TREES.city).ok).toBe(true);
  });
  it('city parts must be in a city-building game, however they are worded', () => {
    for (const p of ['Roads', 'Money', 'The screen', 'Happiness', 'Traffic and cars', 'Sounds', 'People', 'The map']) expect(isCityPart(p), p).toBe(true);
    for (const p of ['Pizza', 'asdf', 'My mum', 'Football']) expect(isCityPart(p), p).toBe(false);
    const t = city(); t.parts[1].t = 'Pizza';
    expect(checkOwnTree(t, OWN_TREES.city)).toMatchObject({ ok: false, bad: ['p1'] });
    expect(checkOwnTree(t, OWN_TREES.city).msg).toMatch(/Pizza/);
  });
  it('city jobs must say what to do and what to do it to', () => {
    for (const j of ['Draw the roads', 'Take £100', 'Player picks a house', 'Building the school', 'Show score', 'Choose where the house goes', 'Make people happy'])
      expect(isJob(j), j).toBe(true);
    for (const j of ['roads', 'Money', 'hello', 'Draw it', 'lol', 'Houses and cars']) expect(isJob(j), j).toBe(false);
    const t = city(); t.parts[2].jobs[1].t = 'Houses';
    expect(checkOwnTree(t, OWN_TREES.city)).toMatchObject({ ok: false, bad: ['p2j1'] });
    const s = city(); s.parts[0].jobs[0].subs[1] = 'stuff';
    expect(checkOwnTree(s, OWN_TREES.city)).toMatchObject({ ok: false, bad: ['p0j0s1'] });
  });
  it('the school trip keeps its own, looser check', () => {
    const t = filled(); t.parts[0].t = 'Pizza';
    expect(checkOwnTree(t, OWN_TREES.trip).ok).toBe(true);
  });
});

describe('Think Town', () => {
  const ids = ['k:def', ...TT_KEY.map(k => 'k:' + k), ...Object.keys(TT_APPLY)];
  it('every question has exactly one right answer on screen', () => {
    for (const id of ids) {
      const q = ttQuestion(id, 7);
      if (q.kind === 'tap') expect(q.tree[1].flatMap(([, j]) => j).filter(j => j === q.a)).toHaveLength(1);
      else if (q.kind === 'col') expect(q.tree[1][q.a]).toBeTruthy();
      else expect(q.opts[q.a]).toBeTruthy();
      expect(ttIsRight(q, q.kind === 'tap' ? q.a : String(q.a))).toBe(true);
      expect(q.why).toBeTruthy();
    }
  });
  it("key ideas are Task 1 and 5's own questions, with the definition and the reason twice as often", () => {
    const q = ttQuestion('k:def', 1);
    expect(q.tag).toBe('Key idea');
    expect(ttAnswerText(q)).toBe('Breaking a problem into smaller parts');
    expect(q.opts).toHaveLength(4);
    expect(TT_KEY.filter(k => k === 'def')).toHaveLength(2);
    expect(TT_KEY.filter(k => k === 'why')).toHaveLength(2);
  });
  it('shuffles options the same way for the same student', () => {
    expect(ttQuestion('k:why', 42).opts).toEqual(ttQuestion('k:why', 42).opts);
    expect(ttQuestion('m1', 42).opts).toEqual(ttQuestion('m1', 42).opts);
  });
  it('the right option is never the longest in an application question', () => {
    for (const [id, q] of Object.entries(TT_APPLY)) if (q.kind === 'mc') {
      const right = q.opts[q.a].length;
      expect(q.opts.some((o, k) => k !== q.a && o.length >= right), id).toBe(true);
    }
  });
  it('asks the definition first, then alternates key ideas and diagrams, skipping recent ones', () => {
    const r = () => 0;
    expect(ttPick(0, [], r)).toBe('k:def');
    for (let t = 1; t < 40; t++) expect(ttPick(t, [], Math.random).startsWith('k:')).toBe(t % 2 === 1);
    const recent = TT_KEY.slice(0, TT_RECENT).map(k => 'k:' + k);
    for (let i = 0; i < 50; i++) expect(recent).not.toContain(ttPick(1, recent, Math.random));
    expect(ttPick(2, Object.keys(TT_APPLY), r)).toBeTruthy();   // all recent: still picks one
  });
  it('pays 10, ×2 from 3 in a row, ×3 from 5, and doubles on a Double square', () => {
    expect([1, 2, 3, 4, 5, 9].map(s => ttPay(s, false))).toEqual([10, 10, 20, 20, 30, 30]);
    expect(ttPay(3, true)).toBe(40);
  });
  it('gives 20 for a lap, 70 with every badge', () => expect([ttLapCoins(false), ttLapCoins(true)]).toEqual([20, 70]));
  it('wraps round the town hall', () => {
    expect(ttMove(20, 3)).toEqual({ to: 23, laps: 0 });
    expect(ttMove(26, 5)).toEqual({ to: 3, laps: 1 });
    expect(ttMove(27, 1)).toEqual({ to: 0, laps: 1 });
  });
  it('starts at the town hall with no coins', () => expect(ttStart()).toMatchObject({ pos: 0, coins: 0, streak: 0, turn: 0 }));
});

describe('Think Town ghosts', () => {
  it('sends square, character and recent wrong squares, but no name', () => {
    expect(ttLiveFields({ pos: 7, laps: 1, badge: true, streak: 3, tag: 'k7f', wx: [1, 2, 3, 4, 5, 6] }, 2, 5))
      .toEqual({ tt: '7.1.1.3', ttMe: '2.5.k7f', ttX: '2.3.4.5.6' });
  });
  it('makes a 3-character tag', () => {
    expect(ttNewTag(() => 0.5)).toMatch(/^[0-9a-z]{3}$/);
  });
  it('reads the snapshot, leaving out my own ghost and anything malformed', () => {
    const g = ttGhostsFrom({ ogaGP0: 'k7f.3.1.2,abc.30.1.1,zz9.4.9.1,q1w.27.5.7', ogaGX: '3:2,99:1,4:x', ogaGE: 'ab1.2.3.l,bad' }, 'k7f');
    expect(g.players).toEqual([{ tag: 'q1w', sq: 27, ch: 5, co: 7 }]);
    expect(g.wrong).toEqual({ 3: 2 });
    expect(g.events).toEqual([{ id: 'ab1', ch: 2, co: 3, t: 'l' }]);
    expect(ttGhostsFrom(null, 'k7f')).toEqual({ players: [], wrong: {}, events: [] });
  });
});
