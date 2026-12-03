import { describe, it, expect } from 'vitest';
import { planFour, toFour, extList, decisions, NEEDED, TOPICS, LESSONS, EXTENSION, STEPS, evalStep, liveLines, tabsOf, hasBlank, evalTrap, TRAP_CODE, makeTask, evalMake,
  calcScore, repairOver, GLOSSARY, glossaryDef, FINALE_WORD, TEACHER_WORD, codeWord } from './checkers_last_stand.js';
import { SECTIONS } from '../L6_Assessment/checkers.js';
import { isEvacuationWord, makeLevel, rollCall } from './checkers.js';

const run = (out, inputs = [], extra = {}) => ({ ok: true, output: [].concat(out).join('\n') + '\n', inputs, ...extra });
const sections = (over = {}) => ({
  errors: { earned: 3, max: 5 }, sequence: { earned: 6, max: 12 }, selection: { earned: 7, max: 7 },
  while: { earned: 2, max: 8 }, for: { earned: 0, max: 8 }, functions: { earned: 4, max: 8 }, ...over,
});
const all = Object.entries(LESSONS).flatMap(([t, l]) => ['fix', 'fill', 'build', 'star'].map(k => [t, k, l[k]]));

describe('the repairs', () => {
  it('takes the three lowest sections, one topic each, then an optional fourth', () => {
    expect(planFour(sections()).topics).toEqual(['range', 'while', 'cast', 'turtle']);
    expect(planFour(sections({ errors: { earned: 0, max: 5 }, for: { earned: 8, max: 8 } })).topics).toEqual(['errors', 'while', 'cast', 'str']);
  });
  it('uses the fourth weakest section when none of the three has a second topic', () => {
    const top = { earned: 8, max: 8 }, low = { earned: 0, max: 8 };
    expect(planFour({ errors: low, while: low, functions: low, selection: { earned: 4, max: 8 }, for: top, sequence: top }).topics).toEqual(['errors', 'while', 'functions', 'selection']);
  });
  it('never sends anyone to functions with loops inside', () => {
    expect(planFour(sections({ functions: { earned: 0, max: 8 } })).topics).not.toContain('funcloop');
    expect(TOPICS.map(t => t.id)).not.toContain('funcloop');
  });
  it('gives everyone four, and nothing without results', () => {
    expect(planFour(Object.fromEntries(SECTIONS.map(s => [s.id, { earned: 9, max: 10 }]))).topics).toHaveLength(4);
    expect(planFour({ while: { earned: 1, max: 8 } }).topics).toHaveLength(4);
    expect(planFour(null)).toBeNull();
  });
  it('adds a fourth to three picked by hand, from the same sections if it can', () => {
    expect(toFour(['while', 'range', 'errors'])).toEqual(['while', 'range', 'errors', 'turtle']);
    expect(toFour(['while', 'errors', 'functions'])).toHaveLength(NEEDED + 1);
    expect(toFour(['while', 'range', 'errors', 'str'])).toEqual(['while', 'range', 'errors', 'str']);
  });
});

describe('the content', () => {
  it('has all the steps for every topic', () => {
    expect(Object.keys(LESSONS).sort()).toEqual(TOPICS.map(t => t.id).sort());
    for (const l of Object.values(LESSONS)) for (const s of [...STEPS, 'star']) expect(l[s]).toBeTruthy();
  });
  it('never indents a required line twice (only the two extensions do)', () => {
    for (const l of Object.values(LESSONS)) for (const code of [l.see.code, l.fix.starter, l.fill.starter, l.build.starter]) expect(code).not.toMatch(/^ {5,}/m);
    for (const l of Object.values(LESSONS)) for (const s of STEPS) for (const x of l[s].lines || []) expect(x.at || 0).toBeLessThan(2);
    expect(Math.max(...Object.values(EXTENSION).flatMap(s => s.lines.map(x => x.at)))).toBe(2);
  });
  it('has gaps only in the Fill the gaps steps, with a checklist line for each gap', () => {
    for (const [, k, s] of all) {
      expect(hasBlank(s.starter)).toBe(k === 'fill');
      if (k === 'fill') expect(s.lines).toHaveLength(s.starter.match(/_{4}/g).length);
    }
  });
  it('gives every required step a hint, and 4 different options to every question', () => {
    for (const [, k, s] of all) if (k !== 'star') expect(s.hint).toBeTruthy();
    for (const l of Object.values(LESSONS)) { expect(new Set(l.see.opts).size).toBe(4); expect(l.see.opts[l.see.a]).toBeTruthy(); }
  });
  it('doesn’t make the right option the longest one', () => {
    const longest = Object.values(LESSONS).filter(l => l.see.opts.every((o, i) => i === l.see.a || o.length < l.see.opts[l.see.a].length));
    expect(longest.length).toBeLessThan(Object.keys(LESSONS).length / 4);
  });
  it('ticks nothing on a build step before the student types, except lines already given', () => {
    for (const [t, k, s] of all) if (k === 'build' && s.lines) expect(liveLines(t, k, s.starter).some(x => x.ok), t).toBe(false);
  });
  it('defines its hover words in 80 characters or fewer', () => {
    for (const [w, d] of GLOSSARY) { expect(glossaryDef(w.toUpperCase())).toBe(d); expect(d.length).toBeLessThanOrEqual(80); }
  });
});

describe('checking a step', () => {
  const build = 'wire = input("Which wire? ")\nwhile wire != "red":\n    print("Wrong wire")\n    wire = input("Which wire? ")\nprint("Power on")\n';
  const runs = [run(['Which wire? blue', 'Wrong wire', 'Which wire? red', 'Power on'], ['blue', 'red']), run(['Which wire? red', 'Power on'], ['red'])];
  it('passes on what the program prints, whatever the variable is called', () => {
    expect(evalStep('while', 'build', build, runs).pass).toBe(true);
    expect(evalStep('while', 'build', build.replaceAll('wire =', 'w =').replace('while wire', 'while w'), runs).pass).toBe(true);
  });
  it('forgives capitals, spaces and punctuation in what is printed, but not a wrong number', () => {
    const fill = 'word = input("Password: ")\nwhile word != "comet":\n    print("Wrong!")\n    word = input("Password: ")\nprint("Welcome back.")\n';
    const out = (wrong, last) => [run(['Password: mars', wrong, 'Password: comet', last], ['mars', 'comet'])];
    for (const last of ['Welcome back.', 'welcome back!', 'Welcomeback']) expect(evalStep('while', 'fill', fill, out('Wrong!', last)).pass, last).toBe(true);
    expect(evalStep('while', 'fill', fill, out('Wrong', 'Goodbye')).pass).toBe(false);
    expect(evalStep('while', 'fill', fill, out('Wrong', 'Goodbye')).msg).toMatch(/Welcome back$/);   // the message adds no full stop of its own
    const cast = n => evalStep('cast', 'build', 'b = int(input("Boxes? "))\nprint(b * 10)\n', [run(['Boxes? 3', n], ['3'])]).pass;
    expect([cast('30'), cast('3.0'), cast('3 0')]).toEqual([true, false, false]);
  });
  it('says what it printed and what it should print', () => {
    const r = evalStep('while', 'build', build, [run(['Which wire? red', 'Hello'], ['red'])]);
    expect(r).toMatchObject({ pass: false });
    expect(r.msg).toContain('printed: Hello');
    expect(r.msg).toContain('should print: Power on');
  });
  it('asks for the gaps first, and keeps the practice on the topic', () => {
    expect(evalStep('range', 'fill', LESSONS.range.fill.starter, []).msg).toContain('____');
    const five = run(['HELP', 'HELP', 'HELP', 'HELP', 'HELP', 'Message sent']);
    expect(evalStep('range', 'build', 'print("HELP")\n'.repeat(5) + 'print("Message sent")', [five]).msg).toContain('for loop');
  });
  it('reads strings but not comments for the live ticks', () => {
    expect(liveLines('functions', 'build', 'def alarm():\n    print("RED ALERT")\nalarm()\n').map(x => x.ok)).toEqual([true, true, true, false]);
    expect(liveLines('functions', 'build', '# def alarm():\n').some(x => x.ok)).toBe(false);
  });
});

describe('the roll call: the decisions behind each person', () => {
  const KEYS = { shield: ['pod3', 'pod5'], lockdown: ['cryo', 'sensors'], power: ['sensors', 'pods'], seals: ['warden', 'override'], fuel: ['orbit', 'pods'], signal: ['mayday', 'quarantine'],
    flare: ['warning', 'medical'], wake: ['awake', 'under'], drone: ['scout', 'guard'], priority: ['pod1', 'camera'], bait: ['crew', 'you'], trap: ['airlock', 'maintenance'], dock: ['now', 'hold'] };
  const everyPath = function* (keys = Object.keys(KEYS), c = {}) {
    if (!keys.length) { yield c; return; }
    for (const v of KEYS[keys[0]]) yield* everyPath(keys.slice(1), { ...c, [keys[0]]: v });
  };
  it('on every path: a bad end has a bad decision and no good one, and a good end has no bad one', () => {
    const wrong = new Set();
    for (const c of everyPath()) {
      const rc = rollCall(c), d = decisions(c);
      for (const p of [...rc.people, rc.you]) {
        const g = d[p.who].list.some(x => x.good), b = d[p.who].list.some(x => !x.good);
        const good = !p.survives ? b && !g : ['injured', 'saved'].includes(p.fate) ? b : g && !b;
        if (!good) wrong.add([p.who, p.fate, rc.ending.tier, JSON.stringify(d[p.who].list)].join(' '));
      }
    }
    expect([...wrong].slice(0, 8)).toEqual([]);
  });
  it('says what happened, and blames nothing the student never chose', () => {
    const d = decisions({ shield: 'pod5', lockdown: 'sensors', power: 'sensors', trap: 'airlock', dock: 'now', bait: 'you' });
    expect(d.chen.list[0]).toMatchObject({ good: false, lesson: 2 });
    expect(d.you.note).toMatch(/Chen was the medic/);
    const none = decisions({ dock: 'now', dockby: 'clock' });
    for (const who of ['okafor', 'chen', 'patel']) expect(none[who]).toMatchObject({ list: [], note: expect.stringMatching(/None of your/) });
  });
});

describe('the order of the extensions', () => {
  const R = { see: 'done', fix: 'done', fill: 'skip', build: 'done' };
  const open = (t, s) => extList(t, s).filter(x => x.open).map(x => x.topic + '_' + x.step);
  it('a harder task for each repaired topic, then the two big ones, one after the other', () => {
    const t = ['while', 'range', 'turtle'], S = R2 => ({ while: R, range: { ...R, ...R2 }, turtle: { see: 'done' } });
    expect(extList(t, S({})).map(x => x.topic + '_' + x.step)).toEqual(['while_star', 'range_star', 'ext_tab1', 'ext_tab2']);
    expect(open(t, S({}))).toEqual(['while_star', 'range_star']);
    const done = { ...S({ star: 'skip' }), while: { ...R, star: 'done' } };
    expect(open(t, done)).toEqual(['while_star', 'range_star', 'ext_tab1']);
    // a repair finished later adds its task without locking what was open
    expect(open(t, { ...done, turtle: R, ext: { tab1: 'done' } })).toEqual(['while_star', 'range_star', 'turtle_star', 'ext_tab1', 'ext_tab2']);
  });
  it('no repairs finished: straight to the big ones', () => expect(open(undefined, {})).toEqual(['ext_tab1']));
});

describe('the ★ extensions: the double indent', () => {
  it('counts the Tabs in front of a line', () => {
    expect(tabsOf('def beep():\n    for i in range(3):\n        print("BEEP")', /print/)).toBe(2);
    expect(tabsOf('x = 1', /print/)).toBeNull();
  });
  it('shows which line is at the wrong indent before anything is run', () => {
    const half = 'def beep():\n    for i in range(3):\n    print("BEEP")\n\nbeep()\n';
    expect(liveLines('ext', 'tab1', half)).toEqual([{ ok: true, tabs: 0 }, { ok: true, tabs: 1 }, { ok: false, tabs: 1 }, { ok: true, tabs: 0 }]);
  });
  it('needs the loop inside the function, not round the call or three prints', () => {
    const out = [run(['BEEP', 'BEEP', 'BEEP'])];
    expect(evalStep('ext', 'tab1', 'def beep():\n    for i in range(3):\n        print("BEEP")\n\nbeep()\n', out).pass).toBe(true);
    expect(evalStep('ext', 'tab1', 'def beep():\n    print("BEEP")\n\nfor i in range(3):\n    beep()\n', out).pass).toBe(false);
    expect(evalStep('ext', 'tab1', 'def beep():\n    for i in range(1):\n        print("BEEP")\n        print("BEEP")\n        print("BEEP")\nbeep()\n', out).pass).toBe(false);
  });
});

describe('Trap it', () => {
  it('needs the chosen trap called, and only that one', () => {
    expect(evalTrap(TRAP_CODE + 'trap_airlock()\n', run('AIRLOCK: VENTING'), 'airlock').pass).toBe(true);
    expect(evalTrap(TRAP_CODE, run(''), 'airlock').pass).toBe(false);
    expect(evalTrap(TRAP_CODE + 'trap_maintenance()\n', run('MAINTENANCE: SEALED'), 'airlock').msg).toContain('wrong trap');
    expect(evalTrap(TRAP_CODE, run(''), undefined).pass).toBe(false);
  });
  it('keeps its code words apart', () => {
    expect(codeWord(' Contain! ')).toBe(FINALE_WORD);
    expect(new Set([FINALE_WORD, TEACHER_WORD]).size).toBe(2);
    expect(isEvacuationWord(FINALE_WORD)).toBe(false);
  });
});

describe('Make: radio the ship', () => {
  const R = 'def radio():\n    print("DOCK NOW")\n\n', L = 'def lights():\n    print("LIGHTS ON")\n\n';
  const THREE = R + L + 'on = input("Radio on? ")\nif on == "y":\n    radio()\n    lights()\nelse:\n    print("NO SIGNAL")\n';
  const yes = run(['Radio on? y', 'DOCK NOW', 'LIGHTS ON'], ['y']), nope = run(['Radio on? n', 'NO SIGNAL'], ['n']);
  it('picks the level from the assessment, and the middle one without results', () => {
    expect([null, undefined, 0, 34, 35, 64, 65, 100].map(makeLevel)).toEqual([2, 2, 1, 1, 2, 2, 3, 3]);
  });
  it('passes a model answer at each level, with every line ticked', () => {
    for (const [lv, code, runs] of [[1, R + 'radio()\n', [run('DOCK NOW')]], [2, R + L + 'radio()\nlights()\n', [run(['DOCK NOW', 'LIGHTS ON'])]], [3, THREE, [yes, nope]]]) {
      expect(evalMake(lv, 'now', code, runs).pass, 'level ' + lv).toBe(true);
      expect(makeTask(lv, 'now').lines.map(l => l.test(code)), 'level ' + lv).not.toContain(false);
      expect(makeTask(lv, 'now').lines.some(l => l.test(makeTask(lv, 'now').starter)), 'starter ' + lv).toBe(false);
    }
  });
  it('names every function the student has to define, in the task', () => {
    for (const lv of [1, 2, 3]) for (const f of lv === 1 ? ['radio()'] : ['radio()', 'lights()']) expect(makeTask(lv, 'hold').task).toContain(f);
    expect(evalMake(2, 'now', R + 'radio()\nprint("LIGHTS ON")\n', [run(['DOCK NOW', 'LIGHTS ON'])]).msg).toContain('lights()');
  });
  it('wants the message that matches the call', () => {
    expect(evalMake(1, 'hold', R + 'radio()\n', [run('DOCK NOW')]).msg).toContain('STAY BACK');
    expect(evalMake(1, undefined, R, []).pass).toBe(false);
  });
});

describe('score', () => {
  const done = Object.fromEntries(STEPS.map(s => [s, 'done']));
  const topics = ['while', 'range', 'functions', 'turtle'], finale = { bait: true, trap: true, dock: true };
  it('is 80% repairs and 20% Trap it, so skipping ahead doesn’t pay', () => {
    expect(calcScore({ topics })).toEqual({ pct: 0, done: 0, total: 15 });
    expect(calcScore({ topics, finale }).pct).toBe(20);
  });
  it('gives 100% for three repairs and Trap it; the fourth repair adds nothing more', () => {
    const three = { while: done, range: done, functions: done };
    expect(calcScore({ topics, steps: three, finale })).toEqual({ pct: 100, done: 15, total: 15 });
    expect(calcScore({ topics, steps: { ...three, turtle: done }, finale })).toEqual({ pct: 100, done: 15, total: 15 });
  });
  it('a step the teacher skipped opens the next one but earns nothing; extensions aren’t scored', () => {
    const steps = { while: { ...done, build: 'skip' }, ext: { tab1: 'done', tab2: 'done' } };
    expect(repairOver(steps, 'while')).toBe(true);
    expect(calcScore({ topics, steps }).pct).toBe(20);
  });
});
