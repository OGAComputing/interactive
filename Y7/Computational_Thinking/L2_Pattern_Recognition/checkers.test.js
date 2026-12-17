import { describe, it, expect } from 'vitest';
import {
  TASK_COUNT, UNLOCK_WORDS, calcScore, taskSteps, cooldownSeconds, isUnlockWord, shuffle,
  CHAINS, drawChain, chainOptions, allChainQuestions,
  DAYS, GENERAL, pairsOf, checkPairs, FOOTBALL, CONCERT, CONCERT_PARTS, BINS, checkSort, sortHint, likeJobs,
  CODE_STEPS, codeQuestion, LADDERS, slotRows, slotCards, checkSlots,
  sharedStep, checkThirdDay, PUZZLES, puzzleGaps, checkPuzzle, puzzleHints, gapHint, normCode, PUZZLE_TASK,
  BUILDS, buildCards, buildCode, checkBuild, buildHint, runProgram, ownCode, checkOwn, upgradeSave,
  TT_KEY, TT_APPLY, TT_KEY_DEC, TT_APPLY_DEC, TT_RECENT, TT_DISTRICTS, TT_SQUARES, ttDistrict, ttQuestion, ttPick, ttIsRight, ttAnswerText,
  ttPay, ttLapCoins, ttMove, ttStart, ttAllBadges, ttNewTag, ttLiveFields, ttGhostsFrom,
} from './checkers.js';

describe('scoring', () => {
  it('gives 80 for finishing and 20 for first-time', () => {
    const all = Array(TASK_COUNT).fill(true), none = Array(TASK_COUNT).fill(false);
    expect(calcScore(all, all)).toBe(100);
    expect(calcScore(all, none)).toBe(80);
    expect(calcScore([true, false, false, false, false, false, false], all)).toBe(Math.round(80 / 7 + 20 / 7));
    expect(calcScore(none, all)).toBe(0);
  });
  it('counts each step of an unfinished task, and a finished task in full', () => {
    const none = Array(TASK_COUNT).fill(false), all = Array(TASK_COUNT).fill(true);
    expect(calcScore(none, all, [0.5, 0, 0, 0, 0, 0, 0])).toBe(Math.round(0.5 * 80 / 7));
    expect(calcScore(all, all, [0, 0, 0, 0, 0, 0, 0])).toBe(100);
    expect([0, 1, 2, 3, 4, 5, 6].map(taskSteps)).toEqual([4, 3, 3, 5, PUZZLES.length, BUILDS.length + 1, 5]);
  });
  it('waits 5, 10, then 15 s, never longer', () => expect([1, 2, 3, 4, 9].map(cooldownSeconds)).toEqual([5, 10, 15, 15, 15]));
});

describe('unlock word', () => {
  it('accepts encore however it is typed, and the slide word comes first for the hub', () => {
    expect(UNLOCK_WORDS[0]).toBe('encore');
    for (const w of ['encore', 'Encore', ' ENCORE! ', 'en-core', 'outwood']) expect(isUnlockWord(w)).toBe(true);
    for (const w of ['', 'kickoff', 'concert']) expect(isUnlockWord(w)).toBe(false);
  });
});

describe('seeded order', () => {
  it('is the same for one student and different between students', () => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(shuffle(a, 42, 'x')).toEqual(shuffle(a, 42, 'x'));
    expect(shuffle(a, 42, 'x')).not.toEqual(shuffle(a, 43, 'x'));
  });
});

describe('chains', () => {
  it('draw different questions, and a new set each round', () => {
    for (const task of [0, 6]) {
      const r0 = drawChain(task, 7, 0);
      expect(new Set(r0).size).toBe(CHAINS[task].len);
      expect(new Set([0, 1, 2, 3, 4].map(r => drawChain(task, 7, r).join())).size).toBeGreaterThan(1);
    }
  });
  it('the key ideas only use Part 1 ideas', () => {
    for (const id of CHAINS[0].pool) expect(['detail', 'concert', 'spot', 'code1', 'code2', 'code3', 'input']).not.toContain(id);
  });
  it('every question has one right answer and 3 different wrong ones', () => {
    for (const q of allChainQuestions()) {
      expect(new Set([q.a, ...q.w]).size).toBe(4);
      expect(chainOptions(q, 1, 0)).toContain(q.a);
      expect(q.why).toBeTruthy();
    }
  });
  it('the right answer is not usually the longest option', () => {
    const qs = allChainQuestions();
    expect(qs.filter(q => q.w.every(w => q.a.length > w.length)).length / qs.length).toBeLessThan(0.5);
  });
});

describe('Task 2: two days', () => {
  it("Mia's days have 4 alike steps and Ben's 5, each with steps of their own", () => {
    expect(pairsOf('monday', 'tuesday')).toHaveLength(4);
    expect(pairsOf('wednesday', 'saturday')).toHaveLength(5);
    for (const d of Object.values(DAYS)) expect(d.steps.filter(s => !s.pair).length).toBeGreaterThanOrEqual(1);
  });
  it('alike steps are never word for word the same: a detail always changes', () => {
    for (const [a, b] of [['monday', 'tuesday'], ['wednesday', 'saturday']]) for (const p of pairsOf(a, b))
      expect(DAYS[a].steps.find(s => s.pair === p).t).not.toBe(DAYS[b].steps.find(s => s.pair === p).t);
  });
  it('passes the right links in any order and marks a wrong one', () => {
    const links = pairsOf('monday', 'tuesday').map(p => [DAYS.monday.steps.find(s => s.pair === p).id, DAYS.tuesday.steps.find(s => s.pair === p).id]);
    expect(checkPairs('monday', 'tuesday', links.reverse()).allRight).toBe(true);
    const bad = checkPairs('monday', 'tuesday', [...links.slice(1), ['m3', 't3']]);
    expect(bad.allRight).toBe(false);
    expect(bad.wrong).toEqual([['m3', 't3']]);   // two steps with no match are never alike
    expect(bad.missing).toBe(1);
  });
  it('step 3: each pair takes its general step; the 2 extra cards fit nowhere', () => {
    const rows = slotRows('ben');
    expect(rows).toHaveLength(5);
    expect(slotCards('ben')).toHaveLength(7);
    const place = Object.fromEntries(rows.map(r => [r.want, r.id]));
    expect(checkSlots('ben', place).allRight).toBe(true);
    const wrong = checkSlots('ben', { ...place, 'g:home': rows[0].id });
    expect(wrong.wrong).toContain('g:home');
    expect(checkSlots('ben', {}).allPlaced).toBe(false);
  });
  it('the general step is never the same words as either day', () => {
    const W = DAYS.wednesday.steps, S = DAYS.saturday.steps;
    for (const g of GENERAL.filter(g => g.pair)) {
      expect(W.find(s => s.pair === g.pair).t).not.toBe(g.t);
      expect(S.find(s => s.pair === g.pair).t).not.toBe(g.t);
    }
  });
});

describe('Task 3: rock concert', () => {
  it('step 1: each football part has a concert part like it, and 1 card is spare', () => {
    const rows = slotRows('parts'), cards = slotCards('parts');
    expect(rows.map(r => r.left[0].t)).toEqual(FOOTBALL.parts.map(p => p.name));
    expect(cards).toHaveLength(rows.length + 1);
    const place = Object.fromEntries(rows.map(r => [r.want, r.id]));
    expect(place).toEqual({ 'cp:bands': 'r:teams', 'cp:stage': 'r:pitch', 'cp:crowd': 'r:fans' });
    expect(checkSlots('parts', place).allRight).toBe(true);
    expect(checkSlots('parts', { ...place, 'cp:prizes': 'r:teams' }).allRight).toBe(false);
  });
  it('sorts 9 jobs: 6 like a football job (two from each part), 3 new', () => {
    expect(CONCERT).toHaveLength(9);
    expect(BINS.map(b => b.id)).toEqual(['like', 'new']);
    expect(likeJobs()).toHaveLength(6);
    const jobs = FOOTBALL.parts.flatMap(p => p.jobs.map(j => ({ ...j, part: p.id })));
    for (const part of FOOTBALL.parts) expect(likeJobs().filter(c => jobs.find(j => j.id === c.like).part === part.id)).toHaveLength(2);
    const place = Object.fromEntries(CONCERT.map(c => [c.id, c.kind]));
    expect(checkSort(place).allRight).toBe(true);
    expect(checkSort({ ...place, 'c:bands': 'new' }).wrong).toEqual(['c:bands']);
  });
  it('a wrong sort says which way round the mistake was', () => {
    const place = Object.fromEntries(CONCERT.map(c => [c.id, c.kind]));
    expect(sortHint(place)).toBe('');
    expect(sortHint({ ...place, 'c:bands': 'new' })).toMatch(/same job, with new details/);   // the usual one (17 Dec)
    expect(sortHint({ ...place, 'c:mics': 'like' })).toMatch(/nothing like them/);
    expect(sortHint({ ...place, 'c:bands': 'new', 'c:mics': 'like' })).toMatch(/new details.*nothing like/);
  });
  it('no concert job is word for word a football job: the details always change', () => {
    const fb = FOOTBALL.parts.flatMap(p => p.jobs.map(j => j.t));
    for (const c of CONCERT) expect(fb).not.toContain(c.t);
  });
  it('step 3 matches each job to the football job it is like, with 3 spare cards', () => {
    const rows = slotRows('concert'), cards = slotCards('concert');
    expect(rows.map(r => r.id)).toEqual(likeJobs().map(c => c.id));
    expect(cards).toHaveLength(9);
    for (const r of rows) expect(cards.map(c => c.id)).toContain(r.want);
    expect(checkSlots('concert', Object.fromEntries(rows.map(r => [r.want, r.id]))).allRight).toBe(true);
  });
  it('the spare concert part is one neither event has', () => expect(CONCERT_PARTS.filter(c => !c.like).map(c => c.t)).toEqual(['Prizes']));
});

describe('Task 4: code patterns', () => {
  it('has 5 steps, one per code pattern', () => expect(LADDERS[3]).toHaveLength(CODE_STEPS.length));
  it('every version has 4 different options with the right one among them, and the same for one student', () => {
    for (let step = 0; step < CODE_STEPS.length; step++) for (let attempt = 0; attempt < 30; attempt++) for (const seed of [1, 99, 12345]) {
      const q = codeQuestion(step, seed, attempt);
      expect(new Set(q.opts).size, `${step}:${attempt}`).toBe(4);
      expect(q.opts).toContain(q.a);
      expect(codeQuestion(step, seed, attempt)).toEqual(q);
    }
  });
  it('every wrong option says what it misses', () => {
    for (let step = 0; step < CODE_STEPS.length; step++) for (let a = 0; a < 20; a++) {
      const q = codeQuestion(step, 11, a);
      for (const o of q.opts.filter(o => o !== q.a)) expect(q.miss[o], `${step}:${a} ${o}`).toBeTruthy();
    }
  });
  it('a wrong answer brings a new version of the step', () => {
    const vs = new Set(Array.from({ length: 6 }, (_, a) => JSON.stringify(codeQuestion(0, 5, a).lines)));
    expect(vs.size).toBeGreaterThan(1);
  });
  it('the answers are what Python really prints', () => {
    for (let a = 0; a < 20; a++) {
      const sum = codeQuestion(1, 7, a), [, x, y] = sum.ask.match(/print\((\d+) \+ (\d+)\)/);
      expect(sum.a).toBe(String(+x + +y));
      const quoted = codeQuestion(2, 7, a);
      expect(quoted.a).toBe(quoted.ask.match(/print\("(.*)"\)/)[1]);
      const rep = codeQuestion(4, 7, a), [, s, k] = rep.ask.match(/print\("(\w+)" \* (\d)\)/);
      expect(rep.a).toBe(s.repeat(+k));
      const which = codeQuestion(3, 7, a), [, w, n] = which.a.match(/print\("(\w+)", (\d)\)/);
      expect(which.out).toBe(`${w} ${n}`);   // print with a comma puts one space between
    }
  });
  it('the right answer is not usually the longest option', () => {
    let longest = 0, n = 0;
    for (let step = 0; step < CODE_STEPS.length; step++) for (let a = 0; a < 10; a++) {
      const q = codeQuestion(step, 3, a); n++;
      if (q.opts.every(o => o === q.a || q.a.length > o.length)) longest++;
    }
    expect(longest / n).toBeLessThan(0.5);
  });
});

describe('★ Third day', () => {
  it('spots a step it shares with Mia\'s days, however it is worded', () => {
    for (const s of ['Wake up at 10', 'Have cereal', 'Eat breakfast in bed', 'Walk to school', 'Go to sleep']) expect(sharedStep(s), s).toBeTruthy();
    for (const s of ['Visit Grandma', 'Watch a film', 'Feed the dog']) expect(sharedStep(s), s).toBeNull();
  });
  it('needs 2 shared steps and 2 of its own', () => {
    expect(checkThirdDay(['Wake up at 10', 'Eat breakfast', 'Visit Grandma', 'Watch a film']).ok).toBe(true);
    expect(checkThirdDay(['Wake up at 10', 'Visit Grandma', 'Watch a film', 'Feed the dog']).msg).toMatch(/at least 2 steps/);
    expect(checkThirdDay(['Wake up at 10', 'Have cereal', 'Go to bed', 'Watch a film']).msg).toMatch(/of its own/);
    expect(checkThirdDay(['Wake up', 'Eat breakfast', 'Visit Grandma']).msg).toMatch(/at least 4/);
  });
  it('rejects empty, one-word, mashed or repeated steps', () => {
    expect(checkThirdDay(['', 'Eat breakfast', 'Visit Grandma', 'Watch a film']).bad).toEqual([0]);
    expect(checkThirdDay(['Wake', 'Eat breakfast', 'Visit Grandma', 'Watch a film']).bad).toEqual([0]);
    expect(checkThirdDay(['sdfgh jklm', 'Eat breakfast', 'Visit Grandma', 'Watch a film']).bad).toEqual([0]);
    expect(checkThirdDay(['Eat breakfast', 'Eat breakfast', 'Visit Grandma', 'Watch a film']).bad).toEqual([0, 1]);
  });
});

describe('Task 5: fill the code', () => {
  it('is a scored task', () => expect(PUZZLE_TASK).toBe(4));
  it('every puzzle passes with its answers, however they are spaced, and with single quotes', () => {
    for (const p of PUZZLES) {
      expect(checkPuzzle(p, puzzleGaps(p)).ok).toBe(true);
      expect(checkPuzzle(p, puzzleGaps(p).map(g => ` ${g.replace(/, /g, ',').replace(/\(/g, ' (')} `)).ok, p.id).toBe(true);
      expect(checkPuzzle(p, puzzleGaps(p).map(g => g.replace(/"/g, "'"))).ok, p.id).toBe(true);
    }
  });
  it('capitals, quotes and spaces inside quotes matter, as in Python', () => {
    expect(normCode('Print("Hi")')).not.toBe(normCode('print("Hi")'));
    expect(normCode('print(Hi)')).not.toBe(normCode('print("Hi")'));
    expect(normCode('print("Hi  Sam")')).toBe(normCode('print("Hi Sam")'));
    expect(normCode('print("HiSam")')).not.toBe(normCode('print("Hi Sam")'));
    const sums = PUZZLES.find(p => p.id === 'sums');
    expect(checkPuzzle(sums, ['print(8 + 1)', '"3 + 3"']).wrong).toEqual([0]);   // no quotes prints 9
    expect(checkPuzzle(sums, ['print("8 + 1")', '3 + 3']).wrong).toEqual([1]);
  });
  it('a wrong gap says what to fix, as students got them wrong on 17 Dec', () => {
    const hint = (id, ans) => puzzleHints(PUZZLES.find(p => p.id === id), ans).map(h => `${h.line}: ${h.msg}`);
    expect(hint('names', ['leo', '"Hello Zara"', 'print("Hello Omar")'])).toEqual(['Line 3: Check the capitals. Python prints them exactly as you type them.']);
    expect(hint('names', ['Leo', "''Hello Zara''", 'print["Hello Omar"]'])).toEqual([
      'Line 4: Use one " at each end, not two \'.', 'Line 5: print uses round brackets: ( and ).']);
    expect(hint('names', ['Leo"', '"Hello Zara"', 'print("Hello Omar ")'])).toEqual([
      'Line 3: The quotes are already in the code round this gap. Take yours out.',
      'Line 5: Check the spaces inside the quotes: they are printed exactly as you type them. Match what it prints.']);
    expect(hint('sums', ['print("8+1")', '"3 + 3"'])[0]).toMatch(/spaces inside the quotes/);
    expect(hint('sums', ['print(9)', '"3 + 3"'])[0]).toMatch(/Python works out the sum/);
    expect(hint('repeat', ['3', 'la', 'print("na" * 5']).map(h => h.replace(/^[^:]+: /, ''))).toEqual(['Words need a " at each end.', 'Check the brackets: every ( needs a ).']);
    expect(hint('laps', ['"of",', '"Lap"', 'print("Lap", 4, "of", 3)'])).toEqual([
      'Line 2: Take out the comma at the end: it is already in the code.',
      'Your new line: The race now has 4 laps. Which lap is the last one, and out of how many?']);
    expect(hint('laps', ['"of"', '"Lap"', 'print("Lap",,4,"of",4)'])).toEqual(['Your new line: There are two commas in a row.']);
    expect(gapHint({ g: 'Leo' }, '')).toBe('This gap is empty.');
    for (const p of PUZZLES) expect(puzzleHints(p, puzzleGaps(p))).toEqual([]);
  });
  it('the gaps are code, not sums: no gap is a number worked out from other numbers', () => {
    for (const p of PUZZLES) for (const g of puzzleGaps(p)) if (/^\d+$/.test(g)) expect(p.lines.flat().join('') + p.out.join(''), p.id).toContain(g);
  });
  it('the race asks for 4 laps: its last line is the next lap', () => {
    const race = PUZZLES.find(p => p.id === 'laps');
    expect(race.then.ask).toMatch(/4 laps/);
    expect(puzzleGaps(race).at(-1)).toBe('print("Lap", 4, "of", 4)');
  });
  it('the finished code prints the output shown', () => {
    // A small Python print: a, b joins with one space; "s" * n repeats; a + b adds; "…" prints without quotes.
    const val = x => {
      let m;
      if ((m = x.match(/^"(.*)" \* (\d+)$/))) return m[1].repeat(+m[2]);
      if ((m = x.match(/^"(.*)"$/))) return m[1];
      if ((m = x.match(/^(\d+) \+ (\d+)$/))) return String(+m[1] + +m[2]);
      if (/^\d+$/.test(x)) return x;
      throw new Error('cannot run ' + x);
    };
    const run = line => line.replace(/^print\((.*)\)$/, '$1').split(/,\s*/).map(val).join(' ');
    for (const p of PUZZLES) {
      let k = 0; const gaps = puzzleGaps(p);
      const lines = p.lines.map(l => l.map(x => (typeof x === 'object' ? gaps[k++] : x)).join(''));
      expect(lines.map(run), p.id).toEqual(p.out);
    }
  });
});

describe('Task 6: reuse a program', () => {
  const solve = b => {
    const place = {}, cards = buildCards(b);
    b.lines.flat().filter(x => x.g).forEach((x, i) => { place[cards.find(c => c.t === x.g && !place[c.id]).id] = 'z' + i; });
    return place;
  };
  it('each program is right with its blocks, and spare blocks are marked wrong', () => {
    for (const b of BUILDS) {
      const place = solve(b), spare = buildCards(b).at(-1).id, [first] = Object.keys(place);
      expect(checkBuild(b, place).allRight, b.id).toBe(true);
      expect(checkBuild(b, {}).allPlaced).toBe(false);
      const bad = { ...place, [spare]: place[first] };
      delete bad[first];
      expect(checkBuild(b, bad)).toMatchObject({ wrong: [spare], allPlaced: true, allRight: false });
    }
  });
  it('a wrong program names the spare block used, else gives the program\'s reason', () => {
    const age = BUILDS.find(x => x.id === 'age'), cards = buildCards(age), id = t => cards.find(c => c.t === t).id;
    expect(buildHint(age, { [id('"age"')]: 'z0', b1: 'z1', b2: 'z2', b3: 'z3' })).toMatch(/prints the word age/);
    expect(buildHint(age, { b0: 'z0', b1: 'z1', b3: 'z2', b2: 'z3' })).toBe(age.why);   // the words before the age
    for (const b of BUILDS) for (const t of Object.keys(b.hints || {})) expect(b.spare, b.id).toContain(t);
  });
  it('two blocks that say the same can be swapped', () => {
    const b = BUILDS.find(x => x.id === 'age');
    expect(checkBuild(b, { b2: 'z0', b1: 'z1', b0: 'z2', b3: 'z3' }).allRight).toBe(true);
  });
  it('the programs print what they should', () => {
    expect(BUILDS.map(b => runProgram(buildCode(b), b.answers).screen.at(-1).t)).toEqual(['I like Star Wars', '12 is not old!', 'My cat eats pizza']);
    expect(BUILDS.map(b => runProgram(b.from.lines, b.from.answers).screen.at(-1).t)).toEqual(['Hello Bob', 'I like Star Wars', 'Hello Zara Khan']);
  });
  it('waits for each answer in turn', () => {
    const code = buildCode(BUILDS[2]);
    expect(runProgram(code, []).waiting).toBe('What animal do you like? ');
    expect(runProgram(code, ['dog']).waiting).toBe('What food do you like? ');
    expect(runProgram(code, ['dog', 'a "big" bun, print(x)']).screen.at(-1).t).toBe('My dog eats a "big" bun, print(x)');
  });
  it('your own bot: any real question and reply works, and it runs', () => {
    const ok = { v: 'game', q: 'What game do you play?', m: 'I love', v2: 'game' };
    expect(checkOwn(ok).ok).toBe(true);
    expect(checkOwn({ ...ok, m: "Let's play (now)", v2: ' game ' }).ok).toBe(true);
    expect(runProgram(ownCode({ ...ok, q: 'What (one) game?', m: 'I love (a lot)' }), ['FIFA']).screen.at(-1).t).toBe('I love (a lot) FIFA');
    for (const [k, v] of [['v', ''], ['v', 'my game'], ['v', '"game"'], ['v', '2game'], ['v', 'print'], ['v', 'name'], ['q', 'sdfghj'],
      ['q', '"What game?"'], ['m', 'xxxxxx'], ['v2', 'Game'], ['v2', '"game"']]) expect(checkOwn({ ...ok, [k]: v }).bad, `${k}=${v}`).toEqual([k]);
  });
  it('progress saved before this task was added moves on, and a finished student stays finished', () => {
    const old = { done: [true, true, true, true, true, false], first: [true, true, false, true, true, true], passed: [0, 1, 2, 3, 4], tab: 6,
      cp: { 0: {}, 5: { round: 1, pos: 3 } }, best: { 0: 4, 5: 3 }, wait: {}, log: { 6: ['a'] }, ld: { 3: { step: 4 } } };
    const s = upgradeSave(old);
    expect(s).toMatchObject({ done: [true, true, true, true, true, false, false], tab: 7, cp: { 6: { pos: 3 } }, best: { 0: 4, 6: 3 }, log: { 7: ['a'] }, ld: { 5: { step: 0 } } });
    expect(upgradeSave(s)).toBe(s);
    const end = upgradeSave({ ...old, done: Array(6).fill(true), first: Array(6).fill(true), passed: [0, 1, 2, 3, 4, 5], tab: 7 });
    expect(calcScore(end.done, end.first)).toBe(100);
    expect(end.tab).toBe(8);
    expect(upgradeSave(null)).toBe(null);
  });
});

describe('Think Town', () => {
  const ids = ['k:def', ...TT_KEY.map(k => 'k:' + k), ...Object.keys(TT_APPLY), ...TT_KEY_DEC.map(k => 'dk:' + k), ...Object.keys(TT_APPLY_DEC)];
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
  it('the newest district comes first after the town hall, and the squares are shared out', () => {
    expect(ttDistrict(0)).toBe('pat');
    expect(ttDistrict(1)).toBe('pat');
    expect(ttDistrict(27)).toBe('dec');
    const counts = TT_DISTRICTS.map(d => d.to - d.from + 1);
    expect(counts.reduce((a, b) => a + b)).toBe(TT_SQUARES - 1);
    expect(Math.abs(counts[0] - counts[1])).toBeLessThanOrEqual(1);
  });
  it('asks "What is pattern recognition?" first, then questions from the square you stand on', () => {
    expect(ttQuestion(ttPick(0, [], () => 0, 'dec'), 1).text).toBe('What is pattern recognition?');
    for (let t = 1; t < 40; t++) {
      expect(ttPick(t, [], Math.random, 'pat').startsWith('k:')).toBe(t % 2 === 1);
      expect(ttQuestion(ttPick(t, [], Math.random, 'dec'), 1).district).toBe('dec');
      expect(ttQuestion(ttPick(t, [], Math.random, 'pat'), 1).district).toBe('pat');
    }
    const recent = TT_KEY.slice(0, TT_RECENT).map(k => 'k:' + k);
    for (let i = 0; i < 50; i++) expect(recent).not.toContain(ttPick(1, recent, Math.random, 'pat'));
  });
  it('the definition and the reason come up twice as often', () => {
    expect(TT_KEY.filter(k => k === 'def')).toHaveLength(2);
    expect(TT_KEY.filter(k => k === 'why')).toHaveLength(2);
    expect(ttAnswerText(ttQuestion('dk:def', 1))).toBe('Breaking a problem into smaller parts');
  });
  it('the right option is never the longest in an application question', () => {
    for (const [id, q] of Object.entries({ ...TT_APPLY, ...TT_APPLY_DEC })) if (!q.kind || q.kind === 'mc') {
      const right = q.opts[q.a].length;
      expect(q.opts.some((o, k) => k !== q.a && o.length >= right), id).toBe(true);
    }
  });
  it('pays as Lesson 1, and a full lap needs both badges', () => {
    expect([1, 3, 5].map(s => ttPay(s, false))).toEqual([10, 20, 30]);
    expect([ttLapCoins(false), ttLapCoins(true)]).toEqual([20, 70]);
    expect(ttMove(26, 5)).toEqual({ to: 3, laps: 1 });
    expect(ttStart()).toMatchObject({ pos: 0, coins: 0, badges: {} });
    expect(ttAllBadges({ pat: true })).toBe(false);
    expect(ttAllBadges({ pat: true, dec: true })).toBe(true);
  });
});

describe('Think Town ghosts', () => {
  it('sends the badge bit only with every badge', () => {
    const t = { pos: 7, laps: 1, streak: 3, tag: 'k7f', wx: [1, 2] };
    expect(ttLiveFields({ ...t, badges: { pat: true } }, 2, 5)).toEqual({ tt: '7.1.0.3', ttMe: '2.5.k7f', ttX: '1.2' });
    expect(ttLiveFields({ ...t, badges: { pat: true, dec: true } }, 2, 5).tt).toBe('7.1.1.3');
  });
  it('makes a tag and reads the snapshot, leaving out my own ghost', () => {
    expect(ttNewTag(() => 0.5)).toMatch(/^[0-9a-z]{3}$/);
    const g = ttGhostsFrom({ ogaGP0: 'k7f.3.1.2,q1w.27.5.7', ogaGX: '3:2', ogaGE: 'ab1.2.3.b' }, 'k7f');
    expect(g.players).toEqual([{ tag: 'q1w', sq: 27, ch: 5, co: 7 }]);
    expect(g.wrong).toEqual({ 3: 2 });
    expect(g.events).toEqual([{ id: 'ab1', ch: 2, co: 3, t: 'b' }]);
  });
});
