import { describe, it, expect } from 'vitest';
import { bandOf, strongestSection, cohortMessage, ASSESSMENT_WORK, planRepairs, sectionsFromLocal, REPAIRS, evalRepair, TOPICS, evalInv, breakCode, hasBugLine, isBugFixed, PROTOCOL,
  evalMod, MODIFY_STARTER, DOCK_STARTERS, evalMake, evalExt, MAKE_TEST_BANK, trapState, trapNeeds, baitOf, betterDock, ending, rollCall, crewNow,
  parseDock, clockPhase, mmss, panicLevel, contactMetres, isEvacuationWord, calcScore, stationState } from './checkers.js';
import { SECTIONS } from '../L6_Assessment/checkers.js';
import { existsSync } from 'node:fs';

const bands = { top10: 80, top25: 66.5, top50: 48 };
const sections = (over = {}) => ({
  errors: { earned: 3, max: 5 }, sequence: { earned: 6, max: 12 }, selection: { earned: 7, max: 7 },
  while: { earned: 2, max: 8 }, for: { earned: 0, max: 8 }, functions: { earned: 4, max: 8 },
  ext: { earned: 3, max: 8 }, ...over,
});

describe('bands', () => {
  it('puts a score in the highest band it reaches, from the cut-off up', () => {
    expect(bandOf(80, bands)).toBe('top10');
    expect(bandOf(79, bands)).toBe('top25');
    expect(bandOf(66.5, bands)).toBe('top25');
    expect(bandOf(48, bands)).toBe('top50');
  });
  it('gives no band below the top half, or without usable bands', () => {
    expect(bandOf(47, bands)).toBeNull();
    expect(bandOf(90, null)).toBeNull();
    expect(bandOf(90, { top10: 80, top25: NaN, top50: 48 })).toBeNull();
    expect(bandOf(NaN, bands)).toBeNull();
  });
});

describe('strongest section', () => {
  it('picks the best share of marks, never the bonus', () => {
    expect(strongestSection(sections(), SECTIONS)).toMatchObject({ id: 'selection', earned: 7, max: 7 });
    expect(strongestSection(sections({ selection: { earned: 0, max: 7 }, ext: { earned: 8, max: 8 } }), SECTIONS).id).toBe('errors');
  });
  it('takes the first on a tie and skips sections with nothing scored', () => {
    const none = Object.fromEntries(SECTIONS.map(s => [s.id, { earned: 0, max: 8 }]));
    expect(strongestSection({ ...none, while: { earned: 4, max: 8 }, for: { earned: 4, max: 8 } }, SECTIONS).id).toBe('while');
    expect(strongestSection(none, SECTIONS)).toBeNull();
  });
});

describe('the results card', () => {
  it('shows the band to the top half', () => {
    expect(cohortMessage({ pct: 85, sections: sections() }, bands, SECTIONS)).toMatchObject({ kind: 'band', title: 'Top 10%' });
    expect(cohortMessage({ pct: 50, sections: sections() }, bands, SECTIONS)).toMatchObject({ kind: 'band', title: 'Top half' });
  });
  it('shows everyone else their strongest section, never a rank', () => {
    const m = cohortMessage({ pct: 30, sections: sections() }, bands, SECTIONS);
    expect(m).toEqual({ kind: 'strength', title: 'Strongest: Selection', text: 'You got 7 of 7 marks in Selection, your best section.' });
    expect(JSON.stringify(m)).not.toMatch(/%|half|quarter|bottom|percentile/i);
  });
  it('shows the strongest section to everyone when there are no bands', () => {
    expect(cohortMessage({ pct: 95, sections: sections() }, null, SECTIONS).kind).toBe('strength');
  });
  it('always gives a card, even with nothing scored or no saved result', () => {
    expect(cohortMessage(null, null, SECTIONS).title).toBe('Your practice today');
  });
  it('names the real assessment page', () => {
    expect(existsSync(new URL('../../../' + ASSESSMENT_WORK, import.meta.url))).toBe(true);
  });
});

// ── Last Stand: routing, repairs, containment, story, clock, score ──

// A fake run: what the program printed (no echoed prompts) and the answers it was given.
const run = (out, inputs = [], extra = {}) => ({ ok: true, output: [].concat(out).join('\n') + '\n', inputs, ...extra });

describe('damage scan (planRepairs)', () => {
  it('starts with the lowest sections, at most 4 topics, the lowest section’s second topic straight after its first', () => {
    // for 0%, while 25%, sequence 50% (functions 50% comes later in SECTIONS order)
    expect(planRepairs(sections()).topics).toEqual(['range', 'turtle', 'while', 'cast']);
    expect(planRepairs(sections()).minor).toBe(false);
  });
  it('gives "minor faults only" with no second topics when every section is 80% or more', () => {
    const all = Object.fromEntries(SECTIONS.map(s => [s.id, { earned: 9, max: 10 }]));
    all.while = { earned: 8, max: 10 };
    const p = planRepairs(all);
    expect(p.minor).toBe(true);
    expect(p.topics).toHaveLength(3);
    expect(p.topics[0]).toBe('while');
  });
  it('has no plan without data', () => {
    expect(planRepairs(null)).toBeNull();
    expect(planRepairs({})).toBeNull();
    expect(sectionsFromLocal(null, () => ({}))).toBeNull();
    expect(sectionsFromLocal({ pts: {} }, () => ({}))).toBeNull();
    expect(sectionsFromLocal({ pts: { e_line: 1 }, seed: 3 }, (pts, seed) => ({ sections: { seed } }))).toEqual({ seed: 3 });
  });
  it('maps every topic to a real L6 section', () => {
    for (const t of TOPICS) expect(SECTIONS.some(s => s.id === t.section)).toBe(true);
  });
});

describe('repairs', () => {
  const pass = (topic, task, raw, outs, extra) => evalRepair(topic, task, raw, REPAIRS[topic][task].tests.map((t, i) => run(outs[i], t, extra)));
  it('every task has a starter and tests', () => {
    for (const t of TOPICS) for (const k of ['A', 'B']) {
      expect(REPAIRS[t.id][k].starter.length).toBeGreaterThan(5);
      expect(REPAIRS[t.id][k].tests.length).toBeGreaterThan(0);
    }
  });
  it('fails any run that stopped with an error', () => {
    expect(evalRepair('errors', 'A', 'crew = 4\nprint(crwe)', [{ ok: false, output: 'NameError', inputs: [] }]).pass).toBe(false);
  });
  it('errors', () => {
    expect(pass('errors', 'A', 'crew = 4\nprint(crew)\n', ['4']).pass).toBe(true);
    expect(pass('errors', 'A', 'crew = 4\nprint(4)\n', ['4']).pass).toBe(false);
    const fixed = 'name = input("Name: ")\nif name == "Okafor":\n    print("Welcome, Commander")\nprint("Door open")\n';
    expect(pass('errors', 'B', fixed, [['Welcome, Commander', 'Door open'], ['Door open']]).pass).toBe(true);
    expect(pass('errors', 'B', fixed, [['Welcome, Commander', 'Door open'], ['Welcome, Commander', 'Door open']]).pass).toBe(false);
  });
  it('casting', () => {
    expect(pass('cast', 'A', 'tanks = int(input("How many tanks? "))\nprint(tanks * 50)', ['150', '250']).pass).toBe(true);
    expect(pass('cast', 'A', 'tanks = input("x")\nprint(tanks * 50)', ['3'.repeat(50), '5'.repeat(50)]).msg).toMatch(/int\(/);
    expect(pass('cast', 'B', 'n = int(input("Crew? "))\nprint(n * 60)', ['120', '240']).pass).toBe(true);
    expect(pass('cast', 'B', 'crew = input("Crew? ")\nlitres = int(crew) * 60\nprint("Litres:", litres)', ['Litres: 120', 'Litres: 240']).pass).toBe(true);
    expect(pass('cast', 'B', 'print(120)', ['120', '120']).pass).toBe(false);
  });
  it('str()', () => {
    expect(pass('str', 'A', 'oxygen = 72\nprint("Oxygen: " + str(oxygen) + "%")', ['Oxygen: 72%']).pass).toBe(true);
    expect(pass('str', 'B', 'h = int(input("Hours? "))\nprint("Air left: " + str(h * 60) + " minutes")', ['Air left: 180 minutes', 'Air left: 120 minutes']).pass).toBe(true);
    expect(pass('str', 'B', 'h = int(input("Hours? "))\nprint("Air left:", h * 60, "minutes")', ['Air left: 180 minutes', 'Air left: 120 minutes']).pass).toBe(true);
    expect(pass('str', 'B', 'h = int(input("Hours? "))\nprint("Air left: " + str(h) + " minutes")', ['Air left: 3 minutes', 'Air left: 2 minutes']).pass).toBe(false);
  });
  it('selection: order and boundaries', () => {
    const right = ['All clear', 'All clear', 'Movement detected', 'Movement detected', 'RUN'];
    expect(pass('selection', 'A', 'x', right).pass).toBe(true);
    expect(pass('selection', 'A', 'x', ['Movement detected', ...right.slice(1)]).msg).toMatch(/first True/);
    const temps = ['OVERHEAT', 'NORMAL', 'NORMAL', 'FREEZING', 'OVERHEAT', 'FREEZING'];
    const code = 'if a:\n  x\nelif b:\n  y\nelse:\n  z';
    expect(pass('selection', 'B', code, temps).pass).toBe(true);
    expect(pass('selection', 'B', code, ['NORMAL', ...temps.slice(1)]).pass).toBe(false);
    expect(pass('selection', 'B', 'if a:\n  x\nif b:\n  y', temps).pass).toBe(false);
  });
  it('while', () => {
    expect(pass('while', 'A', 'x', [['ACCESS DENIED', 'Airlock open'], ['Airlock open'], ['ACCESS DENIED', 'ACCESS DENIED', 'Airlock open']]).pass).toBe(true);
    const w = 'p = int(input())\nwhile p < 100:\n    print("Too low")\n    p = int(input())\nprint("Pressure OK")';
    expect(pass('while', 'B', w, [['Too low', 'Too low', 'Pressure OK'], ['Pressure OK'], ['Too low', 'Pressure OK']]).pass).toBe(true);
    expect(pass('while', 'B', w, [['Too low', 'Too low', 'Too low', 'Pressure OK'], ['Pressure OK'], ['Too low', 'Pressure OK']]).pass).toBe(false);
  });
  it('for and range()', () => {
    const f = 'for i in range(5):\n    print("PING")\nprint("Beacon sent")';
    expect(pass('range', 'A', f, [['PING', 'PING', 'PING', 'PING', 'PING', 'Beacon sent']]).pass).toBe(true);
    expect(pass('range', 'A', f, [['PING', 'Beacon sent', 'PING', 'Beacon sent', 'PING', 'Beacon sent', 'PING', 'Beacon sent', 'PING', 'Beacon sent']]).pass).toBe(false);
    const g = 'for i in range(1, 6):\n    print(i)\nprint("Signal locked")';
    expect(pass('range', 'B', g, [['1', '2', '3', '4', '5', 'Signal locked']]).pass).toBe(true);
    expect(pass('range', 'B', g, [['0', '1', '2', '3', '4', 'Signal locked']]).msg).toMatch(/range\(1, 6\)/);
  });
  it('turtle: judged on the drawing', () => {
    const poly = (n, len = 100) => {
      const segs = []; let x = 0, y = 0, a = 0;
      for (let i = 0; i < n; i++) { const nx = x + len * Math.cos(a), ny = y + len * Math.sin(a); segs.push([x, y, nx, ny, 'black', 1]); x = nx; y = ny; a += 2 * Math.PI / n; }
      return { segs };
    };
    const loop = 'for i in range(3):\n    t.forward(100)\n    t.left(120)';
    expect(pass('turtle', 'A', loop, [''], { drawing: poly(3) }).pass).toBe(true);
    expect(pass('turtle', 'A', loop, [''], { drawing: poly(4) }).pass).toBe(false);
    expect(pass('turtle', 'B', loop, [''], { drawing: poly(6, 60) }).pass).toBe(true);
  });
  it('functions', () => {
    expect(pass('functions', 'A', 'def scan():\n    print("a")\n\nscan()\nscan()', [['Scanning...', 'Nothing found', 'Scanning...', 'Nothing found']]).pass).toBe(true);
    expect(pass('functions', 'A', 'def scan():\n    print("a")\n', [[]]).msg).toMatch(/calls scan/);
    const b = 'def siren():\n    print("WOO")\n    print("WAH")\n\nsiren()\nsiren()\nsiren()';
    expect(pass('functions', 'B', b, [['WOO', 'WAH', 'WOO', 'WAH', 'WOO', 'WAH']]).pass).toBe(true);
    expect(pass('functions', 'B', 'print(1)\nprint(2)', [['1', '2', '1', '2', '1', '2']]).pass).toBe(false);
  });
  it('functions with loops', () => {
    const a = 'def beep():\n    for i in range(3):\n        print("BEEP")\n\nbeep()\nbeep()';
    expect(pass('funcloop', 'A', a, [Array(6).fill('BEEP')]).pass).toBe(true);
    expect(pass('funcloop', 'A', 'print("BEEP")', [Array(6).fill('BEEP')]).pass).toBe(false);
    const b = 'def flash():\n    for i in range(4):\n        print("FLASH")\n    print("DONE")\n\nflash()\nflash()';
    const once = ['FLASH', 'FLASH', 'FLASH', 'FLASH', 'DONE'];
    expect(pass('funcloop', 'B', b, [[...once, ...once]]).pass).toBe(true);
    expect(pass('funcloop', 'B', b, [['FLASH', 'DONE', 'FLASH', 'DONE', 'FLASH', 'DONE', 'FLASH', 'DONE', 'FLASH', 'DONE']]).msg).toMatch(/not inside the loop/);
  });
});

describe('containment protocol', () => {
  it('Investigate 1 ticks only for a second call at the bottom, typed in full', () => {
    expect(evalInv(1, PROTOCOL)).toEqual([false]);
    expect(evalInv(1, PROTOCOL + 'seal_door(')).toEqual([false]);
    expect(evalInv(1, PROTOCOL + 'seal_door()')).toEqual([true]);
  });
  it('the bug step: Break it moves DOOR SEALED into the loop; only putting it back fixes it', () => {
    const broken = breakCode(PROTOCOL);
    expect(hasBugLine(broken)).toBe(true);
    expect(isBugFixed(broken)).toBe(false);
    expect(isBugFixed(broken.replace(/^ +print\("DOOR SEALED"\)\n/m, ''))).toBe(false);   // deleted: not fixed
    expect(isBugFixed(PROTOCOL)).toBe(true);
  });
  it('Modification 1: the chosen trap’s call, and only it', () => {
    const out = trap => run(['CONTAINMENT PROTOCOL', trap, 'BOLT LOCKED', 'BOLT LOCKED', 'BOLT LOCKED', 'DOOR SEALED']);
    expect(evalMod(1, MODIFY_STARTER + 'trap_airlock()', out('AIRLOCK: VENTING'), 'airlock').pass).toBe(true);
    expect(evalMod(1, MODIFY_STARTER + 'trap_maintenance()', out('MAINTENANCE: SEALED'), 'maintenance').pass).toBe(true);
    expect(evalMod(1, MODIFY_STARTER + 'trap_maintenance()', out('MAINTENANCE: SEALED'), 'airlock').pass).toBe(false);
    expect(evalMod(1, MODIFY_STARTER, run(['CONTAINMENT PROTOCOL']), 'airlock').pass).toBe(false);
    expect(evalMod(1, MODIFY_STARTER, out('AIRLOCK: VENTING'), null).msg).toMatch(/call/);
  });
  it('Modification 2: five bolts, the door sealed once', () => {
    const five = run(['CONTAINMENT PROTOCOL', 'AIRLOCK: VENTING', ...Array(5).fill('BOLT LOCKED'), 'DOOR SEALED']);
    expect(evalMod(2, 'x', five).pass).toBe(true);
    expect(evalMod(2, 'x', run(Array(5).fill(['BOLT LOCKED', 'DOOR SEALED']).flat())).pass).toBe(false);
  });
  const MAKE = 'def countdown():\n    for i in range(3):\n        print("Docking...")\n\ndef hatch():\n    print("HATCH OPEN")\n\nready = input("Ready to dock? ")\nif ready == "y":\n    countdown()\n    hatch()\nelse:\n    print("HOLDING")\nprint("DOCKING: NOW")\n';
  const yes = ['Docking...', 'Docking...', 'Docking...', 'HATCH OPEN', 'DOCKING: NOW'], nope = ['HOLDING', 'DOCKING: NOW'];
  it('Make passes with the call’s line last on every run, in either test order', () => {
    expect(evalMake(MAKE, [run(yes, ['y']), run(nope, ['n'])], 'now', MAKE_TEST_BANK[0]).pass).toBe(true);
    expect(evalMake(MAKE, [run(nope, ['n']), run(yes, ['y'])], 'now', MAKE_TEST_BANK[1]).pass).toBe(true);
  });
  it('Make fails without functions, without the loop, with the hatch on n, or the wrong call line', () => {
    expect(evalMake('print(1)\ninput()', [run(yes, ['y']), run(nope, ['n'])], 'now').pass).toBe(false);
    const noLoop = MAKE.replace('    for i in range(3):\n        print("Docking...")', '    print("Docking...")');
    expect(evalMake(noLoop, [run(yes, ['y']), run(nope, ['n'])], 'now').results[1]).toBe(false);
    expect(evalMake(MAKE, [run(yes, ['y']), run(['HATCH OPEN', 'DOCKING: NOW'], ['n'])], 'now').results[4]).toBe(false);
    expect(evalMake(MAKE, [run(yes, ['y']), run(nope, ['n'])], 'hold').results[5]).toBe(false);
  });
  it('Extension: 5, 4, 3, 2, 1 from the loop', () => {
    expect(evalExt(MAKE, [run(['5', '4', '3', '2', '1', 'HATCH OPEN', 'DOCKING: NOW'], ['y']), run(nope, ['n'])]).pass).toBe(true);
    expect(evalExt(MAKE, [run(yes, ['y']), run(nope, ['n'])]).pass).toBe(false);
  });
});

describe('story: trap, ending and roll call', () => {
  // An absent student's defaults after L5: WARDEN has the seals, the nest was found on the
  // camera, the sensors are online, and the ship is fast and prepared.
  const failing = { seals: 'override', heat: 'cryo', airlock: 'override', trap: 'airlock' };
  it('trap needs come from the student’s own choices', () => {
    expect(trapNeeds(stationState({ seals: 'override', heat: 'cryo', airlock: 'override' })).airlock[0].met).toBe(false);
    expect(trapState(failing)).toBe('failing');
    expect(trapState({ trap: 'airlock' })).toBe('holding');
    expect(trapState({})).toBe('none');
  });
  it('the crew’s heat can’t be the bait when the heaters burnt out', () => {
    expect(baitOf({ bait: 'crew' })).toBe('crew');
    expect(baitOf({ bait: 'crew', heat: 'fast', seals: 'override' })).toBe('you');
    expect(baitOf({})).toBeNull();
  });
  it('endings: holding + now is good; failing + hold recovers; failing + now depends on the ship being warned', () => {
    expect(ending({ trap: 'airlock', dock: 'now' }).tier).toBe('good');
    expect(ending({ trap: 'airlock', dock: 'hold' }).tier).toBe('good_wait');
    expect(ending({ ...failing, dock: 'hold' }).tier).toBe('recovered');
    expect(ending({ ...failing, dock: 'now', signal: 'quarantine', flare: 'medical', fuel: 'orbit' }).tier).toBe('uneasy');
    expect(ending({ ...failing, dock: 'now', signal: 'mayday', flare: 'medical', fuel: 'orbit' }).tier).toBe('bad');
  });
  it('the clock docks the ship: no trap set counts as failing, dock = now', () => {
    const e = ending({ dock: 'now', dockby: 'clock', signal: 'mayday', flare: 'medical', fuel: 'orbit' });
    expect(e.trap).toBe('none');
    expect(e.tier).toBe('bad');
    expect(e.clock).toBe(true);
  });
  it('the better docking call follows the trap and the ship', () => {
    expect(betterDock({ trap: 'airlock' })).toBe('now');
    expect(betterDock({ ...failing, signal: 'mayday', flare: 'medical', fuel: 'orbit' })).toBe('hold');
  });
  it('roll call: every crew member gets a line from their state (alive, injured or dead)', () => {
    // Proximity lost Chen (X): shield Pod 5, lockdown Sensor Ops, power to the sensors.
    const rc = rollCall({ shield: 'pod5', lockdown: 'sensors', power: 'sensors', trap: 'airlock', dock: 'now', bait: 'you' });
    const chen = rc.people.find(p => p.who === 'chen');
    expect(chen.fate).toBe('lost');
    expect(chen.line).toMatch(/med kit/);
    expect(rc.you.line).toMatch(/carried/);
    expect(rc.people.find(p => p.who === 'patel').line).toMatch(/steered/);
    expect(rc.alive).toBe(3);
  });
  it('roll call: the crew as bait and a failing trap — they live only if the ship is fast and docks now', () => {
    const fail = { ...failing, bait: 'crew' };
    const slowNow = rollCall({ ...fail, dock: 'now', fuel: 'pods', signal: 'quarantine', flare: 'warning' });
    expect(slowNow.people.every(p => !p.survives)).toBe(true);
    expect(slowNow.alive).toBe(1);
    expect(rollCall({ ...fail, dock: 'now', signal: 'mayday', flare: 'warning', fuel: 'orbit' }).people.every(p => p.survives)).toBe(true);
    expect(rollCall({ ...fail, dock: 'hold', signal: 'mayday', flare: 'warning', fuel: 'orbit' }).people.every(p => !p.survives)).toBe(true);
  });
  it('danger made, later choice missing: you as the bait and no trap set still lands when the clock docks the ship', () => {
    const rc = rollCall({ bait: 'you', dock: 'now', dockby: 'clock' });
    expect(rc.you.fate).toBe('injured');
    expect(rc.you.line).toMatch(/bait/);
  });
  it('the bad ending: it boards the ship inside you — you are taken, not counted alive, and Hale is left behind', () => {
    const c = { ...failing, bait: 'crew', dock: 'now', signal: 'mayday', flare: 'medical', fuel: 'orbit' };   // a ship with no containment team
    expect(ending(c).tier).toBe('bad');
    const rc = rollCall(c);
    expect(rc.you.fate).toBe('taken');
    expect(rc.you.survives).toBe(false);
    expect(rc.you.line).toMatch(/Hale’s voice/);
    expect(rc.hale.line).toMatch(/doesn’t need it/);
    expect(rc.alive).toBe(rc.people.filter(p => p.survives).length);
    expect(crewNow(c, ['M2'])[4]).toBe('compromised');
    // every other ending: you survive, and Hale's line says where the creature is
    expect(rollCall({ trap: 'airlock', dock: 'now' }).hale.line).toMatch(/sealed inside Station Zero/);
    expect(rollCall({ ...failing, dock: 'hold', signal: 'mayday', flare: 'warning', fuel: 'orbit' }).you.survives).toBe(true);
  });
  it('injured crew survive the roll call (one death at a time)', () => {
    // Distress Signal: slow ship, orbit held, after X died → the saved one (Patel) is injured.
    const c = { shield: 'pod5', lockdown: 'sensors', power: 'sensors', fuel: 'orbit', signal: 'quarantine', flare: 'warning', trap: 'airlock', dock: 'now' };
    const patel = rollCall(c).people.find(p => p.who === 'patel');
    expect(patel.fate).toBe('injured');
    expect(patel.survives).toBe(true);
    expect(patel.line).toMatch(/injured as they were/);
  });
  it('the crew readout follows the reports seen', () => {
    expect(crewNow({}, [])).toMatchObject({ 2: 'compromised', 4: 'injured' });
    expect(crewNow({ bait: 'you' }, ['I1'])[4]).toBe('hunted');
    const fail = { ...failing, bait: 'crew' };
    expect(crewNow(fail, ['I1'])[1]).toBe('risk');
    expect(crewNow(fail, ['I1', 'M1'])[1]).toBe('critical');
    expect(crewNow({ trap: 'airlock', dock: 'now', bait: 'you' }, ['M2'])[4]).toBe('you');
  });
});

describe('evacuation clock and panic level', () => {
  const dock = new Date(2026, 11, 2, 10, 47);
  it('reads the hub’s line', () => {
    expect(+parseDock('Open it.\n\n⏱ Station Zero: the rescue ship docks at 10:47 on 2026-12-02.')).toBe(+dock);
    expect(parseDock('no line')).toBeNull();
  });
  it('waits, counts down for the last 10 minutes, then docks; another day is ignored', () => {
    expect(clockPhase(dock, new Date(2026, 11, 2, 10, 30)).phase).toBe('waiting');
    expect(clockPhase(dock, new Date(2026, 11, 2, 10, 37)).phase).toBe('countdown');
    expect(clockPhase(dock, new Date(2026, 11, 2, 10, 47)).phase).toBe('docked');
    expect(clockPhase(dock, new Date(2026, 11, 9, 10, 40)).phase).toBe('none');
    expect(clockPhase(null).phase).toBe('none');
    expect(mmss(9 * 60000 + 41500)).toBe('09:42');
  });
  it('the word on the slide', () => {
    expect(isEvacuationWord(' Evacuate! ')).toBe(true);
    expect(isEvacuationWord('evac')).toBe(false);
  });
  it('panic rises with time and repairs, is full in the countdown, and closes the contact', () => {
    expect(panicLevel({})).toBe(0);
    expect(panicLevel({ minutesIn: 5 })).toBeCloseTo(0.13, 2);
    expect(panicLevel({ minutesIn: 10 })).toBe(0.25);   // visible by 10 minutes in at the latest
    expect(panicLevel({ minutesIn: 25 })).toBe(0.42);
    expect(panicLevel({ minutesIn: 31 })).toBeLessThan(0.5);
    expect(panicLevel({ minutesIn: 34 })).toBeGreaterThanOrEqual(0.5);
    expect(panicLevel({ minutesIn: 60, repairsDone: 4 })).toBe(0.85);
    // it only ever rises with time
    for (let m = 0; m < 70; m++) expect(panicLevel({ minutesIn: m + 1 })).toBeGreaterThanOrEqual(panicLevel({ minutesIn: m }));
    expect(panicLevel({ phase: 'countdown' })).toBe(1);
    expect(contactMetres(0)).toBe(80);
    expect(contactMetres(1)).toBe(4);
  });
});

describe('score', () => {
  it('repairs 60%, containment 40%', () => {
    const topics = ['while', 'range'];
    const both = { while: { A: true, B: true }, range: { A: true, B: true } };
    expect(calcScore({ topics, repairs: {} }).pct).toBe(0);
    expect(calcScore({ topics, repairs: both }).pct).toBe(60);
    expect(calcScore({ topics, repairs: both, p: 1, r: 1, i1: 1, i2: 1, m1: 1, m2: 1, make: 1 }).pct).toBe(100);
    expect(calcScore({ topics, repairs: {}, make: 1 })).toMatchObject({ done: 1, total: 11 });
  });
});

describe('Make: the docking script’s starters', () => {
  it('name both functions at every level, and the gaps fill in to a program that passes', () => {
    for (const s of Object.values(DOCK_STARTERS)) { expect(s).toContain('countdown()'); expect(s).toContain('hatch()'); }
    const gaps = ['', 'HATCH OPEN', 'hatch', 'HOLDING', 'DOCKING: NOW'];   // the first ____ is in the comment
    const code = DOCK_STARTERS[1].replace(/____/g, () => gaps.shift());
    const runs = [['y', 'Docking...\nDocking...\nDocking...\nHATCH OPEN\nDOCKING: NOW'], ['n', 'HOLDING\nDOCKING: NOW']].map(([i, o]) => ({ ok: true, inputs: [i], output: `Ready to dock? ${i}\n${o}\n` }));
    expect(evalMake(code, runs, 'now').pass).toBe(true);
  });
});
