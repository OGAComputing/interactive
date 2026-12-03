// Y9 Python L7 — Last Stand (targeted practice + the containment protocol). Pure functions,
// no DOM, tested by checkers.test.js. The page (1_Targeted_Practice.html) imports them.
//
//   1. Your place in the school (the results card)              cohortMessage
//   2. The damage scan: which topics each student repairs      planRepairs
//   3. The repairs: Task A (worked) + Task B (on your own)     REPAIRS, evalRepair
//   4. The containment protocol (a short PRIMM)                P_KEY, evalInv, evalMod, evalMake, evalExt
//   5. The story: trap, ending and roll call                   trapState, ending, rollCall, crewNow
//   6. The evacuation clock and the panic level                parseDock, clockPhase, panicLevel
//   7. Score                                                   calcScore
//
// The score NEVER changes the story (MTP rule 1 for L7): which topics a student repairs depends
// on their assessment, but the ending and the roll call come only from their choices.

import { SECTIONS, stationState, breachTools, BREACH_PROBLEMS, normalise, printedLines, definedFunctions, calledAfterDef, loose } from '../L6_Assessment/checkers.js';
import { polygonsIn, describe as describeDrawing } from '../L4_For_Loops/checkers.js';

export { SECTIONS, stationState, breachTools, BREACH_PROBLEMS };

// ═════════════════════════════════════════════════════════════════════════════
// 1. Your place in the school (planned 2026-11-30)
// After the assessment, each student sees one results card. A student in the top half of
// everyone at their school who has sat the test sees their band (top 10%, top quarter, top
// half). Everyone else sees their strongest section, in a card of the same look and size, so
// nobody's screen shows they were left out. No exact percentile is ever shown.
//
// bands: Classroom.cohortBands(work, version) → { top10, top25, top50 } (scores on the version
// the student sat), or null: too few sittings yet, the teacher posted the page with
// &cohort=off, or anything failed. Then everyone gets the strongest-section card.
// ═════════════════════════════════════════════════════════════════════════════

export const ASSESSMENT_WORK = 'Y9/Python/L6_Assessment/1_Python_Assessment.html';
export const ASSESSMENT_TITLE = 'Python Assessment — Systems Check';   // L6's ACTIVITY_TITLE (its Drive results file)
export const ASSESSMENT_KEY = 'oga_y9py_assess_v1';                    // L6's localStorage key

// Until a version has 60 sittings at the school, the collector answers with the data owner's
// estimate (the Sheet's Estimate tab), marked provisional: true. The numbers are kept out of
// this public code on purpose (DPIA R11).

const BANDS = [
  { band: 'top10', title: 'Top 10%',     text: 'Your score is in the top 10% of everyone at your school who has sat this test.' },
  { band: 'top25', title: 'Top quarter', text: 'Your score is in the top quarter of everyone at your school who has sat this test.' },
  { band: 'top50', title: 'Top half',    text: 'Your score is in the top half of everyone at your school who has sat this test.' },
];

// The band a score is in, or null (below the top half, or no usable bands).
export function bandOf(pct, bands) {
  if (!bands || !Number.isFinite(pct)) return null;
  if (![bands.top10, bands.top25, bands.top50].every(Number.isFinite)) return null;
  return BANDS.find(b => pct >= bands[b.band])?.band || null;
}

// The section with the highest share of its marks (the first, on a tie). Bonus sections and
// sections with no marks available are left out. sections: L6's summarise(...).sections, as
// saved by submitResults; labels: L6's SECTIONS.
export function strongestSection(sections, labels) {
  let best = null;
  for (const s of labels || []) {
    const r = sections?.[s.id];
    if (s.bonus || !r || !(r.max > 0) || !(r.earned > 0)) continue;
    if (!best || r.earned / r.max > best.earned / best.max) best = { id: s.id, label: s.label, earned: r.earned, max: r.max };
  }
  return best;
}

// result: L6's saved summary { pct, sections } → { kind: 'band', band, title, text } or
// { kind: 'strength', title, text }. Always a card, never nothing.
export function cohortMessage(result, bands, labels) {
  const band = bandOf(Number(result?.pct), bands);
  if (band) {
    const b = BANDS.find(x => x.band === band);
    return { kind: 'band', band, title: b.title, text: b.text };
  }
  const s = strongestSection(result?.sections, labels);
  if (s) {
    return { kind: 'strength', title: `Strongest: ${s.label}`,
      text: `You got ${s.earned} of ${s.max} marks in ${s.label}, your best section.` };
  }
  return { kind: 'strength', title: 'Your practice today',
    text: 'Today starts with the topics where you can gain the most marks.' };
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. The damage scan (MTP L7: lowest-scoring topics first, capped at 4; ≈25 min)
// Routing uses the per-SECTION totals that L6 saved (its own summarise() for the version the
// student sat), so it works for every version without a per-version item list.
// ═════════════════════════════════════════════════════════════════════════════

// Each topic: the L6 section it repairs, and the room it's framed in (MTP "Topic → room").
export const TOPICS = [
  { id: 'errors',    section: 'errors',    room: 'core',    label: 'Reading errors',              fault: 'diagnostics corrupted' },
  { id: 'cast',      section: 'sequence',  room: 'life',    label: 'Casting input with int()',     fault: 'O2 recycler can’t count' },
  { id: 'str',       section: 'sequence',  room: 'life',    label: 'str() in sentences',          fault: 'readouts garbled' },
  { id: 'selection', section: 'selection', room: 'sensors', label: 'Selection with elif',         fault: 'threat levels in the wrong order' },
  { id: 'while',     section: 'while',     room: 'airlock', label: 'while loops',                 fault: 'airlock keypad stuck' },
  { id: 'range',     section: 'for',       room: 'nav',     label: 'for loops and range()',       fault: 'beacon miscounting' },
  { id: 'turtle',    section: 'for',       room: 'nav',     label: 'Turtle loops',                fault: 'signal shapes broken' },
  { id: 'functions', section: 'functions', room: 'drone',   label: 'Defining and calling functions', fault: 'drone forgot its commands' },
  { id: 'funcloop',  section: 'functions', room: 'drone',   label: 'Functions with loops inside', fault: 'drone routines half-run' },
];
export const topicById = id => TOPICS.find(t => t.id === id);
export const ROOM_NAMES = { core: 'WARDEN Core', life: 'Life Support', sensors: 'Sensor Ops', airlock: 'Airlock', nav: 'Navigation', drone: 'Drone Bay' };
export const MAX_REPAIRS = 4;
export const STRONG_PCT = 80;   // every section at or above this: "minor faults only"

// sections: { errors: { earned, max }, … } → { topics: [ids], minor, scored: [{ section, pct }] }
// The lowest sections come first; each brings its first topic, and the second topic of the
// lowest sections fills any room left, up to MAX_REPAIRS. null/empty sections → null (no data).
export function planRepairs(sections) {
  if (!sections || typeof sections !== 'object') return null;
  const scored = SECTIONS.filter(s => !s.bonus)
    .map(s => ({ section: s.id, r: sections[s.id] }))
    .filter(x => x.r && Number(x.r.max) > 0)
    .map(x => ({ section: x.section, pct: Math.round(100 * (Number(x.r.earned) || 0) / Number(x.r.max)) }));
  if (!scored.length) return null;
  const order = [...scored].sort((a, b) => a.pct - b.pct);   // stable: SECTIONS order on a tie
  const minor = order.every(x => x.pct >= STRONG_PCT);
  const lowest = order.slice(0, 3);
  const byS = s => TOPICS.filter(t => t.section === s);
  const topics = lowest.map(x => byS(x.section)[0].id);
  for (const x of lowest) {
    const second = byS(x.section)[1];
    if (second && topics.length < MAX_REPAIRS && !minor) topics.splice(topics.indexOf(byS(x.section)[0].id) + 1, 0, second.id);
  }
  return { topics: topics.slice(0, MAX_REPAIRS), minor, scored };
}

// L6's saved state on this computer → sections, worked out with L6's own summarise. Pass it in
// (the page imports summarise) so this stays pure. Returns null when nothing was answered.
export function sectionsFromLocal(saved, summarise) {
  if (!saved || typeof saved !== 'object' || !saved.pts || !Object.keys(saved.pts).length) return null;
  try { return summarise(saved.pts, saved.seed || 0).sections; } catch (e) { return null; }
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. The repairs. Each topic: Task A, a worked example to finish (the "walkthrough"), then
// Task B, a similar task on your own (faded example pair, MTP). Every check runs the program
// (tests = the answers typed into input(), one run each) and judges what it printed, so any
// valid code passes. evalRepair(topic, task, raw, runs) → { pass, msg }.
// ═════════════════════════════════════════════════════════════════════════════

const lines = run => printedLines(run).map(l => l.trim());
const words = loose;   // printed text: capitals, spaces and punctuation are forgiven, as in the assessment
const count = (raw, re) => (normalise(raw).match(re) || []).length;
const countLines = (ls, re) => ls.filter(l => re.test(l) || re.test(l.replace(/[^\w\s]+/g, '').trim())).length;   // "PING!" counts as PING
const hasFor = raw => /^\s*for\s+\w+\s+in\s+range\s*\(/m.test(normalise(raw));
const hasWhile = raw => /^\s*while\b/m.test(normalise(raw));
const hasInput = raw => /\binput\s*\(/.test(normalise(raw));
const hasIntInput = raw => /\bint\s*\(\s*input\s*\(/.test(normalise(raw)) || (/\binput\s*\(/.test(normalise(raw)) && /\bint\s*\(/.test(normalise(raw)));
// A def whose body holds a for loop (any names).
function defWithFor(raw) {
  const ls = normalise(raw).split('\n');
  for (let i = 0; i < ls.length; i++) {
    if (!/^def\s+\w+\s*\(\s*\)\s*:/.test(ls[i])) continue;
    for (let j = i + 1; j < ls.length && (/^\s+\S/.test(ls[j]) || !ls[j].trim()); j++) if (/^\s+for\s+\w+\s+in\s+range\s*\(/.test(ls[j])) return true;
  }
  return false;
}
const ok = msg => ({ pass: true, msg: '✅ ' + msg });
const no = msg => ({ pass: false, msg: '❌ ' + msg });
const said = run => (run?.inputs || []).length ? `With ${run.inputs.join(' then ')} typed, ` : 'When it ran, ';

export const REPAIRS = {
  // ── WARDEN Core: reading errors ──
  errors: {
    A: {
      starter: 'crew = 4\nprint(crwe)\n',
      tests: [[]],
      check(raw, runs) {
        const ls = lines(runs[0]);
        if (!/\bcrew\b[\s\S]*\bcrew\b/.test(normalise(raw))) return no('Keep the variable crew, and print crew itself: fix the spelling on line 2, don’t type the number.');
        if (ls.join(' ') !== '4') return no(`${said(runs[0])}it printed ${ls.join(' ') || 'nothing'}. It should print 4.`);
        return ok('Fixed. The error’s last line named crwe and its line number pointed to line 2.');
      },
    },
    B: {
      starter: 'name = input("Name: ")\nif name == "Okafor"\n    print("Welcome, Commander")\nPrint("Door open")\n',
      tests: [['Okafor'], ['Chen']],
      check(raw, runs) {
        const [a, b] = runs.map(lines);
        if (!a.some(l => /welcome, commander/i.test(l))) return no('Typing Okafor should print Welcome, Commander. Is the if line finished with a colon?');
        if (b.some(l => /welcome/i.test(l))) return no('Typing Chen printed Welcome, Commander: only Okafor should get it. Keep the if.');
        if (!a.some(l => /door open/i.test(l)) || !b.some(l => /door open/i.test(l))) return no('Door open should print for everyone, after the if. Python is case-sensitive: is it print, with a small p?');
        return ok('Both errors fixed: the missing colon (a SyntaxError) and Print with a capital P (a NameError).');
      },
    },
  },
  // ── Life Support: casting input ──
  cast: {
    A: {
      starter: 'tanks = input("How many tanks? ")\nprint(tanks * 50)\n',
      tests: [['3'], ['5']],
      check(raw, runs) {
        const [a, b] = runs.map(lines);
        if (!hasInput(raw)) return no('Keep the input() line: the program must still ask.');
        if (a.some(l => /^3{10,}$/.test(l))) return no('3 was joined 50 times: input() gives text. Put int( ) round the input( ).');
        if (!a.includes('150')) return no(`${said(runs[0])}it printed ${a.join(' ').slice(0, 40) || 'nothing'}. 3 tanks × 50 should print 150: is the input turned into a number with int()?`);
        if (!b.includes('250')) return no('With 5 typed it should print 250.');
        return ok('int(input(…)) turns the typed text into a number, so * 50 multiplies.');
      },
    },
    B: {
      starter: '# Ask how many crew are awake, then print the litres of oxygen they need an hour (60 each)\n',
      tests: [['2'], ['4']],
      check(raw, runs) {
        const [a, b] = runs.map(lines);
        if (!hasInput(raw)) return no('Ask how many crew are awake with input().');
        if (!hasIntInput(raw)) return no('The answer to input() is text: turn it into a number with int() before you multiply.');
        if (!a.some(l => /\b120\b/.test(l))) return no(`${said(runs[0])}it should print 120 (2 × 60). It printed: ${a.join(' / ').slice(0, 60) || 'nothing'}`);
        if (!b.some(l => /\b240\b/.test(l))) return no('With 4 typed it should print 240.');
        return ok('Asked, converted, calculated, printed.');
      },
    },
  },
  // ── Life Support: str() in sentences ──
  str: {
    A: {
      starter: 'oxygen = 72\nprint("Oxygen: " + oxygen + "%")\n',
      tests: [[]],
      check(raw, runs) {
        const l = lines(runs[0]).join(' ');
        if (!/\bstr\s*\(/.test(normalise(raw))) return no('Put str( ) round oxygen where it is joined with +.');
        if (words(l) !== words('Oxygen: 72%')) return no(`It printed ${l || 'nothing'}. It should print Oxygen: 72%`);
        return ok('str(oxygen) turns the number into text, so + can join it.');
      },
    },
    B: {
      starter: '# Ask how many hours of air are left, then print: Air left: ___ minutes\n',
      tests: [['3'], ['2']],
      check(raw, runs) {
        const [a, b] = runs.map(lines);
        if (!hasIntInput(raw)) return no('Ask with input(), and turn the answer into a number with int(), so you can times it by 60.');
        if (!a.some(l => words(l) === words('Air left: 180 minutes'))) return no(`${said(runs[0])}it should print Air left: 180 minutes. It printed: ${a.join(' / ').slice(0, 60) || 'nothing'}`);
        if (!b.some(l => words(l) === words('Air left: 120 minutes'))) return no('With 2 typed it should print Air left: 120 minutes');
        return ok('A number calculated, then joined into a sentence.');
      },
    },
  },
  // ── Sensor Ops: selection with elif (order matters) ──
  selection: {
    A: {
      starter: 'distance = int(input("Distance: "))\nif distance >= 20:\n    print("Movement detected")\nelif distance >= 50:\n    print("All clear")\nelse:\n    print("RUN")\n',
      tests: [['85'], ['50'], ['49'], ['20'], ['19']],
      check(raw, runs) {
        const want = ['All clear', 'All clear', 'Movement detected', 'Movement detected', 'RUN'];
        for (let i = 0; i < runs.length; i++) {
          const got = lines(runs[i]);
          if (got.length !== 1 || words(got[0]) !== words(want[i]))
            return no(`${said(runs[i])}it printed ${got.join(' + ') || 'nothing'}. It should print ${want[i]}. ${i === 0 ? 'Python stops at the first True test: which test should come first?' : 'Check the boundaries: 50 is All clear, 20 is Movement detected.'}`);
        }
        return ok('The biggest band is tested first, so 85 never stops at >= 20.');
      },
    },
    B: {
      starter: '# Ask for the temperature. 30 or more: OVERHEAT, 10 or more: NORMAL, anything else: FREEZING\n',
      tests: [['30'], ['29'], ['10'], ['9'], ['45'], ['-5']],
      check(raw, runs) {
        if (!/\belif\b/.test(normalise(raw))) return no('Use if, elif and else: three bands.');
        const want = t => (t >= 30 ? 'OVERHEAT' : t >= 10 ? 'NORMAL' : 'FREEZING');
        for (const run of runs) {
          const t = Number(run.inputs[0]), got = lines(run);
          if (got.length !== 1 || words(got[0]) !== words(want(t)))
            return no(`${said(run)}it printed ${got.join(' + ') || 'nothing'}. It should print ${want(t)}.`);
        }
        return ok('Every band right, including the boundaries 30 and 10.');
      },
    },
  },
  // ── Airlock: while loops ──
  while: {
    A: {
      starter: 'code = input("Code: ")\nwhile code != "4271":\n    print("ACCESS DENIED")\nprint("Airlock open")\n',
      tests: [['1111', '4271'], ['4271'], ['0000', '9999', '4271']],
      check(raw, runs) {
        for (const run of runs) {
          const got = lines(run), wrong = run.inputs.length - 1;
          if (countLines(got, /access denied/i) !== wrong || words(got.at(-1) || '') !== words('Airlock open'))
            return no(`${said(run)}it should print ACCESS DENIED ${wrong} time${wrong === 1 ? '' : 's'}, then Airlock open. Inside the loop, ask for the code again.`);
        }
        return ok('Asking again inside the loop gives the condition a chance to become False.');
      },
    },
    B: {
      starter: '# Ask for the pressure. While it is under 100, print Too low and ask again. Then print Pressure OK\n',
      tests: [['50', '99', '100'], ['120'], ['10', '101']],
      check(raw, runs) {
        if (!hasWhile(raw)) return no('Use a while loop: it repeats until the pressure is high enough.');
        for (const run of runs) {
          const got = lines(run), low = run.inputs.length - 1;
          if (countLines(got, /too low/i) !== low || !/pressure ok/i.test(got.at(-1) || ''))
            return no(`${said(run)}it should print Too low ${low} time${low === 1 ? '' : 's'}, then Pressure OK. ${run.inputs.includes('100') ? '100 is not under 100.' : ''}`.trim());
        }
        return ok('It keeps asking while the pressure is under 100, and stops at 100.');
      },
    },
  },
  // ── Navigation: for and range() ──
  range: {
    A: {
      starter: 'for i in range(3):\n    print("PING")\n',
      tests: [[]],
      check(raw, runs) {
        const got = lines(runs[0]);
        if (!hasFor(raw)) return no('Keep the for loop.');
        if (countLines(got, /^ping$/i) !== 5) return no(`It printed PING ${countLines(got, /^ping$/i)} times. Change the number in range() so it prints 5.`);
        if (countLines(got, /beacon sent/i) !== 1 || !/beacon sent/i.test(got.at(-1) || '')) return no('Beacon sent should print once, at the end: put it under the loop, not indented.');
        return ok('range(5) repeats 5 times, and the unindented line runs once afterwards.');
      },
    },
    B: {
      starter: '# Use a for loop to print the numbers 1 to 5, then print Signal locked once\n',
      tests: [[]],
      check(raw, runs) {
        const got = lines(runs[0]);
        if (!hasFor(raw)) return no('Use a for loop with range().');
        if (count(raw, /\bprint\s*\(/g) > 2) return no('Use the loop to print the numbers: no more than two print lines.');
        if (got.slice(0, 5).join(',') !== '1,2,3,4,5') return no(`The numbers printed were ${got.filter(l => /^\d+$/.test(l)).join(', ') || 'none'}. They should be 1, 2, 3, 4, 5. range(1, 6) starts at 1 and stops before 6.`);
        if (got.length !== 6 || !/signal locked/i.test(got[5])) return no('Then print Signal locked once, after the loop.');
        return ok('range(1, 6) gives 1 to 5: it stops before the second number.');
      },
    },
  },
  // ── Navigation: turtle loops (judged on the drawing, as L4) ──
  turtle: {
    A: {
      turtle: true,
      starter: 'import turtle\nt = turtle.Turtle()\n\nfor i in range(4):\n    t.forward(100)\n    t.left(90)\n',
      tests: [[]],
      check(raw, runs) {
        const d = runs[0]?.drawing;
        if (!hasFor(raw)) return no('Keep the for loop.');
        if (!polygonsIn(d).some(p => p.n === 3)) return no(`It drew ${describeDrawing(d)}. A triangle has 3 sides, and the turns add up to 360°: 360 ÷ 3 = ?`);
        return ok('3 sides, and 360 ÷ 3 = 120° each turn.');
      },
    },
    B: {
      turtle: true,
      starter: 'import turtle\nt = turtle.Turtle()\n\n# Use a for loop to draw a hexagon (6 sides)\n',
      tests: [[]],
      check(raw, runs) {
        const d = runs[0]?.drawing;
        if (!hasFor(raw)) return no('Draw it with a for loop, so the two lines inside repeat.');
        if (!polygonsIn(d).some(p => p.n === 6)) return no(`It drew ${describeDrawing(d)}. A hexagon has 6 sides: how many degrees is each turn?`);
        return ok('6 sides, 60° each: 6 × 60 = 360.');
      },
    },
  },
  // ── Drone Bay: defining and calling functions ──
  functions: {
    A: {
      starter: 'def scan():\n    print("Scanning...")\n    print("Nothing found")\n',
      tests: [[]],
      check(raw, runs) {
        const got = lines(runs[0]);
        if (!definedFunctions(raw).includes('scan')) return no('Keep the def scan(): lines.');
        if (!got.length) return no('Nothing printed: a def only teaches Python the command. Add a line at the bottom, not indented, that calls scan()');
        if (countLines(got, /scanning/i) !== 2) return no(`Scanning... printed ${countLines(got, /scanning/i)} times. Call scan() twice, below the def.`);
        return ok('Each call runs the whole command: two calls, four lines.');
      },
    },
    B: {
      starter: '# Define a function called alarm that prints two lines. Then call it 3 times\n',
      tests: [[]],
      check(raw, runs) {
        const got = lines(runs[0]);
        const fns = definedFunctions(raw);
        if (!fns.length) return no('Start with def alarm(): and two indented print lines.');
        const name = fns.includes('alarm') ? 'alarm' : fns[0];
        if (!calledAfterDef(raw, name)) return no(`Call ${name}() below its def, not indented.`);
        if (got.length !== 6) return no(`It printed ${got.length} line${got.length === 1 ? '' : 's'}. Two lines, called 3 times, is 6.`);
        return ok('Defined once, called three times.');
      },
    },
  },
  // ── Drone Bay: functions with loops inside ──
  funcloop: {
    A: {
      starter: 'def beep():\n    for i in range(2):\n        print("BEEP")\n\nbeep()\n',
      tests: [[]],
      check(raw, runs) {
        const got = lines(runs[0]);
        if (!defWithFor(raw)) return no('Keep the for loop inside beep().');
        const n = countLines(got, /^beep$/i);
        if (n !== 6) return no(`BEEP printed ${n} times. It should be 6: each beep() prints 3 BEEPs, and it’s called twice.`);
        return ok('3 BEEPs per call, 2 calls: 6.');
      },
    },
    B: {
      starter: '# Define flash(): a for loop prints FLASH 4 times, then DONE prints once. Call flash() twice\n',
      tests: [[]],
      check(raw, runs) {
        const got = lines(runs[0]);
        if (!defWithFor(raw)) return no('Put a for loop inside a function: def flash(): then an indented for loop.');
        const want = ['FLASH', 'FLASH', 'FLASH', 'FLASH', 'DONE'];
        const ok2 = got.length === 10 && got.every((l, i) => words(l) === words(want[i % 5]));
        if (!ok2) {
          if (countLines(got, /^done$/i) > 2) return no('DONE printed more than once per call: it should be inside the function but not inside the loop (less indented than the FLASH line).');
          return no(`It printed ${got.join(', ').slice(0, 80) || 'nothing'}. It should print FLASH 4 times then DONE, twice over.`);
        }
        return ok('The loop repeats inside the function, and DONE runs once per call.');
      },
    },
  },
};

export function evalRepair(topic, task, raw, runs) {
  const t = REPAIRS[topic]?.[task];
  if (!t) return { pass: false, msg: 'Unknown task.' };
  const bad = runs.find(r => !r.ok);
  if (bad) return { pass: false, msg: '❌ ' + said(bad) + 'it stopped with an error. Read its last line: what kind of error, and on which line?' };
  return t.check(raw, runs);
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. The containment protocol: a short PRIMM (functions with a loop inside, the unit's last
// idea). Predict 3 · Run 1 · Investigate 2 (the bait crisis is on step 1) · Modify 2 (the trap
// call is Modification 1) · Make (the docking call) · Extension.
// ═════════════════════════════════════════════════════════════════════════════

export const PROTOCOL = 'def seal_door():\n    for i in range(3):\n        print("BOLT LOCKED")\n    print("DOOR SEALED")\n\nprint("CONTAINMENT PROTOCOL")\nseal_door()\n';

// Investigate: tick-lists (one req per <li>), live. Step 1: a second call at the bottom.
// Step 2 is the bug step: WARDEN's corruption indents DOOR SEALED into the loop.
const unindentedCalls = (raw, name) => normalise(raw).split('\n').filter(l => new RegExp(`^${name}\\s*\\(\\s*\\)\\s*$`).test(l)).length;
export const INV_CHECKS = {
  inv1: [raw => unindentedCalls(raw, 'seal_door') >= 2],
};
export function evalInv(n, raw) {
  return (INV_CHECKS['inv' + n] || []).map(f => !!f(raw));
}
// Break it: DOOR SEALED moves into the loop (a logic error: no message, the wrong output).
export function breakCode(raw) {
  return String(raw).replace(/^( {4})print\("DOOR SEALED"\)/m, '        print("DOOR SEALED")');
}
const doorSealedIndent = raw => { const m = /^( *)print\s*\(\s*["']DOOR SEALED["']\s*\)/m.exec(raw); return m ? m[1].length : -1; };
export const hasBugLine = raw => doorSealedIndent(raw) === 8;
// Fixed: the line is back in the function, under the loop (4 spaces), not deleted.
export const isBugFixed = raw => doorSealedIndent(raw) === 4 && hasFor(raw);

export const P_KEY = { p1: 'a', p2: 'b', p3: 'c' };
export const R_KEY = 'b';
export const I_KEY = { i1: 'c', i2: 'a' };

// Modify: the trap call (choice 1), then 5 bolts.
export const TRAPS = {
  airlock:     { fn: 'trap_airlock',     line: 'AIRLOCK: VENTING' },
  maintenance: { fn: 'trap_maintenance', line: 'MAINTENANCE: SEALED' },
};
export const MODIFY_STARTER = 'def seal_door():\n    for i in range(3):\n        print("BOLT LOCKED")\n    print("DOOR SEALED")\n\ndef trap_airlock():\n    print("AIRLOCK: VENTING")\n    seal_door()\n\ndef trap_maintenance():\n    print("MAINTENANCE: SEALED")\n    seal_door()\n\nprint("CONTAINMENT PROTOCOL")\n';

export function evalMod(step, raw, run, choice) {
  const got = run?.ok ? lines(run) : [];
  if (!run?.ok) return { results: [false, false], pass: false, msg: '❌ It stopped with an error. Read its last line.' };
  if (step === 1) {
    const t = TRAPS[choice];
    if (!t) return { results: [false, false], pass: false, msg: '⚠️ Make your call above first.' };
    const other = TRAPS[choice === 'airlock' ? 'maintenance' : 'airlock'];
    const called = got.some(l => l === t.line);
    const bolts = countLines(got, /^bolt locked$/i) === 3 && countLines(got, /^door sealed$/i) > 0;
    const results = [called && !got.includes(other.line), bolts];
    if (!called) return { results, pass: false, msg: `❌ ${t.line} didn’t print. Add ${t.fn}() at the bottom, not indented.` };
    if (got.includes(other.line)) return { results, pass: false, msg: '❌ Both traps ran. Call only the one you chose.' };
    if (!bolts) return { results, pass: false, msg: '❌ The trap should still seal the door: 3 BOLT LOCKED, then DOOR SEALED. Did a line in seal_door() change?' };
    return { results, pass: true, msg: `✅ ${t.fn}() ran its own line, then called seal_door() from inside it.` };
  }
  const bolts = countLines(got, /^bolt locked$/i), sealed = countLines(got, /^door sealed$/i);
  const results = [bolts === 5, sealed === 1];
  if (bolts !== 5) return { results, pass: false, msg: `❌ BOLT LOCKED printed ${bolts} times. The door needs 5 bolts.` };
  if (sealed !== 1) return { results, pass: false, msg: `❌ DOOR SEALED printed ${sealed} times: it should print once, after the bolts.` };
  return { results, pass: true, msg: '✅ 5 bolts: one number changed, and every trap that calls seal_door() gets them.' };
}

// How much help a student's Make task gives, from their assessment %: 1 most, 3 least (no results: 2).
export const makeLevel = pct => (pct == null ? 2 : pct < 35 ? 1 : pct < 65 ? 2 : 3);
// The same docking script for everyone, with more or less of it already written.
const COUNTDOWN = 'def countdown():\n    for i in range(3):\n        print("Docking...")\n\n';
export const DOCK_STARTERS = {
  1: '# Replace each ____\n' + COUNTDOWN + 'def hatch():\n    print("____")\n\nanswer = input("Ready to dock? ")\nif answer == "y":\n    countdown()\n    ____()\nelse:\n    print("____")\n\nprint("____")\n',
  2: COUNTDOWN + '# Define hatch() here\n\n\n# Ask if the crew are ready\n\n# if the answer is y: call countdown(), then hatch()\n\n# else: print HOLDING\n\n# Last line: your call\n',
  3: '# Define countdown() here\n\n\n# Define hatch() here\n\n\n# Main program\n',
};

// Make: the docking script. Asks if the crew are ready; y → a countdown function (a for loop)
// then HATCH OPEN, anything else → HOLDING. Plus the docking call's line, last, on every run.
export const DOCK_CHOICES = { now: 'DOCKING: NOW', hold: 'DOCKING: HOLD' };
export const MAKE_TEST_BANK = [[['y'], ['n']], [['n'], ['y']], [['y'], ['no']], [['maybe'], ['y']]];
export const MAKE_REQS = 6;
export function evalMake(raw, runs, choice, tests = MAKE_TEST_BANK[0]) {
  const results = Array(MAKE_REQS).fill(false);
  results[0] = definedFunctions(raw).length >= 2;
  results[1] = defWithFor(raw);
  results[2] = hasInput(raw);
  const yRun = runs.find((r, i) => tests[i]?.[0] === 'y'), nRun = runs.find((r, i) => tests[i]?.[0] !== 'y');
  const y = yRun ? lines(yRun) : [], n = nRun ? lines(nRun) : [];
  const hatch = y.findIndex(l => /hatch open/i.test(l));
  results[3] = hatch >= 3;   // at least 3 countdown lines came first
  results[4] = !n.some(l => /hatch open/i.test(l)) && n.some(l => /^holding$/i.test(l));
  const want = DOCK_CHOICES[choice];
  results[5] = !!want && [y, n].every(ls => ls.at(-1) === want);
  const pass = results.every(Boolean);
  const msgs = [
    'Define two functions: countdown() and hatch().',
    'Put a for loop inside countdown().',
    'Ask with input() whether the crew are ready.',
    `Typing y should run the countdown (at least 3 lines) and then print HATCH OPEN. It printed: ${y.join(' / ').slice(0, 80) || 'nothing'}`,
    'Anything but y should print HOLDING, and never HATCH OPEN.',
    want ? `The very last line, every run, must be ${want}` : 'Make your call above first.',
  ];
  const i = results.indexOf(false);
  return { results, pass, msg: pass ? '✅ The docking script works both ways, and your call is in.' : '❌ ' + msgs[i], show: runs.indexOf(i === 4 ? nRun : yRun) };
}
// Extension: the countdown prints 5, 4, 3, 2, 1 from its loop.
export function evalExt(raw, runs, tests = MAKE_TEST_BANK[0]) {
  const yRun = runs.find((r, i) => tests[i]?.[0] === 'y');
  const y = yRun ? lines(yRun) : [];
  const nums = y.filter(l => /^\d+$/.test(l)).join(',');
  const pass = nums.includes('5,4,3,2,1') && count(raw, /\bprint\s*\(/g) <= 6 && defWithFor(raw);
  return { results: [pass], pass, msg: pass ? '✅ 5, 4, 3, 2, 1 from one loop.' : `❌ Typing y should count 5, 4, 3, 2, 1 from the loop (it printed ${nums || 'no numbers'}). Hint: each time round, print 5 - i` };
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. The story. stationState (L6, from The Drone's predicates) gives the crew after L5. L7 adds
// the bait (crisis), the trap (choice 1), the dock (choice 2), and dockby: 'clock' when the
// evacuation clock docked the ship before the student made the call.
// ═════════════════════════════════════════════════════════════════════════════

// Can each trap hold? airlock: WARDEN holds the seals (L3). maintenance: nest known (L5) and the
// sensors online (L2/L4).
export function trapNeeds(st) {
  return {
    airlock: [{ text: 'WARDEN controls the airlock seals', met: !!st.wardenSeals }],
    maintenance: [{ text: 'The nest’s location is known', met: !!st.nestKnown }, { text: 'The sensors are online', met: st.sensors === 'online' }],
  };
}
// 'holding' | 'failing' | 'none' (no trap set: counts as failing at the ending).
export function trapState(c, st = stationState(c)) {
  const t = c.trap === 'airlock' || c.trap === 'maintenance' ? c.trap : null;
  if (!t) return 'none';
  return trapNeeds(st)[t].every(r => r.met) ? 'holding' : 'failing';
}
// The bait: the crew's heat is impossible when Locked In burnt the heaters out. Missing = you.
export const baitOf = (c, st = stationState(c)) => (c.bait === 'crew' && !st.heatersOut ? 'crew' : c.bait ? 'you' : null);
// The better docking call: dock now if the trap holds or the ship is ready to contain it; hold
// the ship off if the trap is failing and the ship isn't warned.
export const betterDock = (c, st = stationState(c)) => (trapState(c, st) === 'holding' || st.shipPrepared ? 'now' : 'hold');

// The ending. dock: the choice, or 'now' if the clock docked the ship.
export function ending(c) {
  const st = stationState(c);
  const trap = trapState(c, st);
  const dock = c.dock === 'hold' ? 'hold' : 'now';
  const holding = trap === 'holding';
  let tier;
  if (holding) tier = dock === 'now' ? 'good' : 'good_wait';
  else if (dock === 'hold') tier = 'recovered';
  else tier = st.shipPrepared ? 'uneasy' : 'bad';
  return { tier, trap, dock, clock: c.dockby === 'clock', st, bait: baitOf(c, st) };
}

// The final roll call. Critical crew (the bait drew it to them and the trap failed) survive only
// if the ship is fast AND docks now (MTP roll-call rule). Injured crew survive (Decision 15).
// Each crew member's line says what they did: their breach tool (Decision 17), or the fallback.
export function rollCall(c) {
  const e = ending(c), st = e.st;
  const atRisk = e.bait === 'crew' && !(e.trap === 'holding');
  const saved = st.shipFast && e.dock === 'now';
  const people = [];
  const DID = {
    patel: ['Patel took the helm and steered the station out of the storm', 'WARDEN’s autopilot dragged the station clear of the storm, slow and rough'],
    chen: ['Chen patched you up', 'The med kit only slowed the bleeding'],
    okafor: ['Okafor’s command codes took the docking clamps back', 'You cut the clamps’ power by hand'],
  };
  const NAMES = { okafor: 'Okafor', chen: 'Chen', patel: 'Patel' };
  for (const who of ['okafor', 'chen', 'patel']) {
    const s = st.crew[who];
    let fate;
    if (s === 'dead') fate = 'lost';
    else if (atRisk) fate = saved ? 'saved' : 'lost_now';
    else fate = s === 'injured' ? 'injured' : 'alive';
    const helped = s !== 'dead';
    const did = helped ? DID[who][0] + (s === 'injured' ? ', injured as they were' : '') + '.' : DID[who][1] + `: ${NAMES[who]} died before today.`;
    const end = fate === 'lost' ? '' : fate === 'lost_now' ? ` Its cold reached ${NAMES[who]} before the medics did.`
      : fate === 'saved' ? ` It reached ${NAMES[who]}, but the medics got there first.` : '';
    people.push({ who, name: NAMES[who], fate, survives: fate !== 'lost' && fate !== 'lost_now', line: did + end });
  }
  // You: hurt in the breach on every path. Chen alive patches you; without her you leave on a
  // stretcher. As the bait, a failing trap hurts you again.
  // The bad ending (trap failed, ship docked at once and not ready for it): it gets aboard by
  // taking YOU over (teacher's call, 2026-12-02: otherwise you'd just warn the ship). You try to
  // warn them in Hale's voice, the scanner says NO MATCH (Hale's voiceprint, L5), and nobody
  // stops it. You are no longer counted as alive.
  const chenHelps = st.crew.chen !== 'dead';
  const hunted = e.bait === 'you' && e.trap !== 'holding';
  const you = e.tier === 'bad'
    ? { who: 'you', name: 'You', fate: 'taken', survives: false,
      line: 'You walk onto the rescue ship and try to warn them, but the words come out in Hale’s voice. The medic’s scanner says NO MATCH. Nobody reads it.' }
    : { who: 'you', name: 'You', fate: hunted || !chenHelps ? 'injured' : 'ok', survives: true,
      line: hunted ? 'You were the bait, and it caught you on the way out. You leave on a stretcher.'
        : chenHelps ? 'You walk onto the rescue ship.' : 'You are carried onto the rescue ship.' };
  // Hale: the creature's first host. Where it ends up says where the creature is.
  const hale = { who: 'hale', name: 'Hale', fate: 'host', survives: false, line: {
    good: 'The creature, still in Hale’s body, is sealed inside Station Zero for good.',
    good_wait: 'The creature, still in Hale’s body, is sealed inside Station Zero for good.',
    recovered: 'You and WARDEN sealed the creature in by hand. Hale’s body stays on Station Zero with it.',
    uneasy: 'The containment team carry the creature aboard in a sealed box. It is going to Earth, to be studied.',
    bad: 'Hale’s body lies empty by the airlock. The creature doesn’t need it any more.',
  }[e.tier] };
  const alive = (you.survives ? 1 : 0) + people.filter(p => p.survives).length;
  return { people, you, hale, alive, ending: e };
}

// The header crew readout for this chapter: { pod: status }, gated on what's been seen.
//   seen: the reports closed so far. Pods: 1 Okafor, 3 Chen, 5 Patel, 4 you.
export function crewNow(c, seen = []) {
  const st = stationState(c);
  const POD = { okafor: 1, chen: 3, patel: 5 };
  const out = { 2: 'compromised', 4: 'injured' };
  for (const [who, pod] of Object.entries(POD)) {
    if (st.crew[who] === 'dead') out[pod] = 'dead';
    else if (st.crew[who] === 'injured') out[pod] = 'injured';
  }
  const ended = seen.includes('M2');
  if (!ended) {
    if (seen.includes('fix_2') && st.crew.chen !== 'dead') out[4] = 'you';   // Chen has patched you
    const bait = baitOf(c, st);
    if (bait && seen.includes('I1')) {
      if (bait === 'you') out[4] = 'hunted';
      else for (const pod of [1, 3, 5]) if (out[pod] !== 'dead') out[pod] = seen.includes('M1') && trapState(c, st) !== 'holding' ? 'critical' : 'risk';
    }
    return out;
  }
  const rc = rollCall(c);
  for (const p of rc.people) out[POD[p.who]] = !p.survives ? 'dead' : p.fate === 'injured' ? 'injured' : 'alive';
  out[4] = rc.you.fate === 'taken' ? 'compromised' : rc.you.fate === 'injured' ? 'injured' : 'you';
  for (const pod of [1, 3, 5]) if (out[pod] === 'alive') delete out[pod];
  return out;
}

// ═════════════════════════════════════════════════════════════════════════════
// 6. The evacuation clock. The hub writes the docking time into the assignment's description
// (hub-live.js dockLine; same pattern). The countdown runs for the last COUNTDOWN_MIN minutes
// and the ending plays at the docking time, finished or not (decided 2026-12-02). The word on
// the deck's last slide (EVACUATE) starts the same countdown for a student who isn't signed in.
// ═════════════════════════════════════════════════════════════════════════════

export const COUNTDOWN_MIN = 10;
export const EVACUATION_WORD = 'evacuate';
const DOCK_RE = /⏱ Station Zero: the rescue ship docks at (\d{1,2}):(\d{2}) on (\d{4})-(\d{2})-(\d{2})\.?/;
export function parseDock(description) {
  const m = DOCK_RE.exec(String(description || ''));
  if (!m) return null;
  const d = new Date(+m[3], +m[4] - 1, +m[5], +m[1], +m[2]);
  return Number.isNaN(+d) || +m[1] > 23 || +m[2] > 59 ? null : d;
}
export const isEvacuationWord = s => String(s || '').trim().toLowerCase().replace(/[^a-z]/g, '') === EVACUATION_WORD;

// Where the clock is: 'none' (no time set, or another day), 'waiting', 'countdown' (msLeft until
// docking) or 'docked'. A time from another day is ignored, so last week's line can't end a lesson.
export function clockPhase(dock, now = new Date()) {
  if (!dock || Number.isNaN(+dock)) return { phase: 'none', msLeft: null };
  const sameDay = dock.getFullYear() === now.getFullYear() && dock.getMonth() === now.getMonth() && dock.getDate() === now.getDate();
  if (!sameDay) return { phase: 'none', msLeft: null };
  const msLeft = +dock - +now;
  if (msLeft <= 0) return { phase: 'docked', msLeft: 0 };
  return { phase: msLeft <= COUNTDOWN_MIN * 60000 ? 'countdown' : 'waiting', msLeft };
}
export const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

// The panic level, 0 (calm) to 1 (the countdown), for the screen effects. It rises with time
// in the lesson and with repairs done (progress), never with a wrong answer (MTP rule 3).
export function panicLevel({ minutesIn = 0, repairsDone = 0, phase = 'none' } = {}) {
  if (phase === 'countdown' || phase === 'docked') return 1;
  // Time: a gentle rise to 0.25 (clearly visible) by 10 minutes in, then slowly on to 0.7 at
  // 50 minutes. The red pulse (0.5) comes at about 32 minutes, sooner with repairs done.
  const m = Math.max(0, minutesIn);
  const t = m <= 10 ? 0.25 * m / 10 : 0.25 + 0.45 * Math.min(1, (m - 10) / 40);
  const r = Math.min(4, Math.max(0, repairsDone)) * 0.04;
  return Math.round(Math.min(0.85, t + r) * 100) / 100;
}
// The header's CONTACT readout, in metres: it closes in as the level rises.
export const contactMetres = level => Math.max(4, Math.round(80 - level * 76));

// ═════════════════════════════════════════════════════════════════════════════
// 7. Score: repairs 60% (each routed task an equal share), containment 40%.
// progress: { repairs: { topic: { A, B } }, topics: [ids], p, r, i1, i2, m1, m2, make }
// ═════════════════════════════════════════════════════════════════════════════
export const CONTAIN_WEIGHTS = { p: 6, r: 4, i1: 5, i2: 5, m1: 5, m2: 5, make: 10 };
export function calcScore(pr) {
  const topics = pr?.topics || [];
  const tasks = topics.length * 2;
  const doneRep = topics.reduce((n, t) => n + (pr.repairs?.[t]?.A ? 1 : 0) + (pr.repairs?.[t]?.B ? 1 : 0), 0);
  const rep = tasks ? 60 * doneRep / tasks : 0;
  const con = Object.entries(CONTAIN_WEIGHTS).reduce((n, [k, w]) => n + (pr?.[k] ? w : 0), 0);
  return { pct: Math.round(rep + con), done: doneRep + Object.keys(CONTAIN_WEIGHTS).filter(k => pr?.[k]).length, total: tasks + Object.keys(CONTAIN_WEIGHTS).length };
}
