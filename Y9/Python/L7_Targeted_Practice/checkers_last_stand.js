// Y9 Python L7 — Last Stand, second version (2_Last_Stand.html). Pure functions and content, no
// DOM; tested by checkers_last_stand.test.js. The story rules (trap, ending, roll call, clock) are
// in checkers.js, shared with the first version of the page (1_Targeted_Practice.html), which one
// class is still finishing.
//
// Why a second version (teacher, 2026-12-03): students skipped to Modify / Make, the double indent
// (a loop inside a function) was new to most of them, and Task A → Task B was too big a jump.
//   • Three repairs each (a fourth is optional), four small steps: See it → Fix it → Fill the gaps → Build it.
//   • Each step uses ONLY its own topic, and no required code is indented more than once.
//   • Each step opens the next; the finale opens after three repairs, or with the teacher's code.
//   • Extensions come after Trap it: a harder task on each repair, then the double indent, one Tab at a time.

import { printedLines, definedFunctions, calledAfterDef, loose } from '../L6_Assessment/checkers.js';
import { polygonsIn, describe as describeDrawing } from '../L4_For_Loops/checkers.js';
import { TOPICS as ALL_TOPICS, REPAIRS, planRepairs, rollCall } from './checkers.js';

const words = loose;   // printed text: capitals, spaces and punctuation are forgiven, as in the assessment
const lines = run => printedLines(run).map(l => l.trim()).filter(Boolean);
const ok = msg => ({ pass: true, msg: '✅ ' + msg });
const no = msg => ({ pass: false, msg: '❌ ' + msg });
const typed = run => ((run?.inputs || []).length ? `With ${run.inputs.join(', then ')} typed, it` : 'It');
const list = ls => (ls.length ? ls.slice(0, 6).join(' / ') + (ls.length > 6 ? ' …' : '') : 'nothing');
// The code without its comments (L6's normalise() also empties the strings, which the ticks need).
const bare = raw => String(raw).replace(/#.*$/gm, '');
const has = re => raw => re.test(bare(raw));

// ═══ 1. The repairs ═══════════════════════════════════════════════════════
export const TOPICS = ALL_TOPICS.filter(t => t.id !== 'funcloop');   // the double indent is a ★ extension now
export const NEEDED = 3;   // repairs that open Trap it; the fourth is optional

// Adds topics until there are four: first another topic from a section already there, then any.
export function toFour(topics) {
  const sections = topics.map(id => TOPICS.find(t => t.id === id)?.section);
  const rest = TOPICS.filter(t => !topics.includes(t.id));
  const more = [...rest.filter(t => sections.includes(t.section)), ...rest.filter(t => !sections.includes(t.section))];
  return [...topics, ...more.map(t => t.id).slice(0, Math.max(0, NEEDED + 1 - topics.length))];
}
// L6's sections → { topics: [4 ids] }: the first topic of each of the three weakest sections, then
// the optional fourth (another topic from the weakest section that has one, else the next weakest).
export function planFour(sections) {
  const p = planRepairs(sections);
  if (!p) return null;
  const of = x => TOPICS.filter(t => t.section === x.section).map(t => t.id);
  const order = [...p.scored].sort((a, b) => a.pct - b.pct).map(of).filter(ids => ids.length);
  const weakest = order.slice(0, NEEDED);
  const fourth = weakest.find(ids => ids[1])?.[1] || order[NEEDED]?.[0];
  return { topics: toFour([...weakest.map(ids => ids[0]), fourth].filter(Boolean)) };
}

// ═══ 2. The steps ═════════════════════════════════════════════════════════════
// see:   code to watch (inputs are typed for the student), then one question (a = the right option).
//        It stays on screen as the example in Fix, Fill and Build (eg: show this instead), so it must
//        never be the answer to any of them.
// fix / fill / build / star: { task, starter, tests, want(inputs) → printed lines, must?, lines?, hint, ok }
//   lines: the checklist, ticked live as a guide; at: how many Tabs in that line goes
//   must:  [[test(raw), message]] keeps the practice on the topic
export const STEPS = ['see', 'fix', 'fill', 'build'];
export const STEP_NAMES = { see: 'See it', fix: 'Fix it', fill: 'Fill the gaps', build: 'Build it', star: 'Extension', tab1: 'One Tab at a time', tab2: 'Build your own' };

const usesWhile = [has(/^\s*while\b/m), 'Use a while loop: it repeats until the answer is right.'];
const usesFor = [has(/^\s*for\s+\w+\s+in\s+range\s*\(/m), 'Use a for loop with range().'];
const usesInput = [has(/\binput\s*\(/), 'Use input(): the program has to ask.'];
const usesInt = [has(/\bint\s*\(/), 'Use int( ) to turn the typed text into a number.'];
const usesStr = [has(/\bstr\s*\(/), 'Use str( ) to turn the number into text.'];
const T = 'import turtle\nt = turtle.Turtle()\n\n';
// The first version's Task B: the same idea with no help.
const oldStar = id => ({ starter: REPAIRS[id].B.starter, tests: REPAIRS[id].B.tests, check: REPAIRS[id].B.check });

export const LESSONS = {
  errors: {
    see: { code: 'score = 5\nprint(scroe)\n', eg: 'score = 5\nprint(score)   # was spelled scroe\n', inputs: [], crash: true,
      q: 'Read the <strong>last line</strong> of the error. What is wrong?',
      opts: ['score is spelled wrong on line 2', 'The number 5 needs quote marks', 'print needs a capital letter P at the start', 'Line 1 should go below line 2'], a: 0,
      why: 'The last line says what is wrong, and the line number says where.' },
    fix: { task: 'This program stops with an error. <strong>Line 2</strong> is missing the <strong>colon</strong> <code>:</code> at its end. Add it.',
      starter: 'oxygen = 80\nif oxygen > 50\n    print("Air is safe")\n', tests: [[]], want: () => ['Air is safe'],
      hint: 'Line 2 should end like this: > 50:', ok: 'Every if line ends with a colon.' },
    fill: { task: 'Replace each <code>____</code>. The program should print <code>open</code>, then <code>Go through</code>.',
      starter: 'door = "open"\nprint(____)\nif door == "open"____\n    print("Go through")\n', tests: [[]], want: () => ['open', 'Go through'],
      lines: [
        { text: 'Line 2: the variable’s name, spelled as it is on line 1', test: has(/print\s*\(\s*door\s*\)/) },
        { text: 'Line 3: the mark that ends every <code>if</code> line', test: has(/^if\b.*["']\s*:/m) }],
      hint: 'Line 2 needs door, with no quote marks. Line 3 needs a colon.', ok: 'Right name, right punctuation.' },
    build: { name: 'Fix two', task: 'This program has <strong>two</strong> mistakes. Fix them both.',
      starter: 'name = input("Name: ")\nprint("Hello " + nme)\nPrint("Door open")\n', tests: [['Chen'], ['Patel']], want: i => ['Hello ' + i[0], 'Door open'], must: [usesInput],
      lines: [
        { text: 'Line 2: one word is spelled wrong', test: has(/\+\s*name\s*\)/) },
        { text: 'Line 3: <code>print</code> never has a capital letter', test: has(/^print\s*\(\s*["']Door/m) }],
      hint: 'Line 2 should use name. Line 3 should start with a small p.', ok: 'Both fixed. Python needs exact spelling, capitals included.' },
    star: { task: 'This door program has two mistakes, and you’re not told where. Typing <code>Okafor</code> should print the welcome. Everyone gets <code>Door open</code>.', ...oldStar('errors') },
  },

  cast: {
    see: { code: 'tanks = int(input("How many tanks? "))\nprint(tanks * 2)\n', inputs: ['3'],
      q: 'What does <code>int( )</code> do here?',
      opts: ['Asks the same question a second time', 'Turns the typed text into a number', 'Prints the answer on the screen', 'Doubles whatever number was typed'], a: 1,
      why: 'input() always gives text. int( ) makes it a number, so you can do maths with it.' },
    fix: { task: 'This stops with an error, because <code>input()</code> gives text. On <strong>line 1</strong>, put <code>int( )</code> round the <code>input( )</code>.',
      starter: 'age = input("Age? ")\nprint(age + 1)\n', tests: [['13'], ['20']], want: i => [String(+i[0] + 1)], must: [usesInput, usesInt],
      hint: 'Line 1 should be: age = int(input("Age? ")) with two brackets at the end.', ok: 'Now age is a number, so + 1 works.' },
    fill: { task: 'Each crew member eats <strong>3</strong> meals. Replace each <code>____</code> so that typing 4 prints 12.',
      starter: 'crew = ____(input("How many crew? "))\nprint(crew * ____)\n', tests: [['4'], ['2']], want: i => [String(i[0] * 3)], must: [usesInput, usesInt],
      lines: [
        { text: 'Line 1: turns the typed text into a number', test: has(/=\s*int\s*\(\s*input/) },
        { text: 'Line 2: how many meals each', test: has(/\*\s*3\b/) }],
      hint: 'Line 1 needs int. Line 2 needs 3.', ok: 'Converted, then multiplied.' },
    build: { task: 'Each box holds <strong>10</strong> fuses. Ask how many boxes, then print how many fuses. Typing 3 prints 30.',
      starter: '# Fuses\n', tests: [['3'], ['5']], want: i => [String(i[0] * 10)], must: [usesInput, usesInt],
      lines: [
        { text: 'Make a variable that asks <code>How many boxes?</code> and turns the answer into a number', test: has(/=\s*int\s*\(\s*input\s*\(/) },
        { text: 'Print your variable times 10', test: has(/print\s*\(.*\*/) }],
      hint: 'Copy the shape of the example: int( goes first, then input(', ok: 'Asked, converted, calculated, printed.' },
    star: { task: 'Ask <strong>how many crew are awake</strong>. Print the litres of oxygen they need an hour: <strong>60 each</strong>. (2 crew → 120)', ...oldStar('cast') },
  },

  str: {
    see: { code: 'score = 9\nprint("Score: " + str(score))\n', inputs: [],
      q: 'Why is <code>str( )</code> needed?',
      opts: ['To make the number 9 bigger on screen', 'To ask the user for their score', 'To turn the number into text', 'So the score prints on a new line'], a: 2,
      why: '+ only joins text to text. str( ) turns the number into text.' },
    fix: { task: 'Line 2 stops with an error. Put <code>str( )</code> round <code>oxygen</code>.',
      starter: 'oxygen = 72\nprint("Oxygen: " + oxygen)\n', tests: [[]], want: () => ['Oxygen: 72'], must: [usesStr],
      hint: 'The end of line 2 should be: + str(oxygen))', ok: 'The number is text now, so + can join it.' },
    fill: { task: 'Replace each <code>____</code>. It should print <code>Shields: 40</code>, then <code>Fuel: 15</code>.',
      starter: 'shields = 40\nfuel = 15\nprint("Shields: " + ____(shields))\nprint("Fuel: " + str(____))\n', tests: [[]], want: () => ['Shields: 40', 'Fuel: 15'], must: [usesStr],
      lines: [
        { text: 'Line 3: turns a number into text', test: has(/str\s*\(\s*shields/) },
        { text: 'Line 4: the variable that holds the fuel', test: has(/str\s*\(\s*fuel/) }],
      hint: 'Line 3 needs str. Line 4 needs fuel, with no quote marks.', ok: 'Both numbers joined into a sentence.' },
    build: { task: 'The two variables are given. Print <code>Crew: 4</code>, then <code>Power: 90</code>.',
      starter: 'crew = 4\npower = 90\n', tests: [[]], want: () => ['Crew: 4', 'Power: 90'],
      must: [usesStr, [raw => ['crew', 'power'].every(v => (bare(raw).match(new RegExp(`\\b${v}\\b`, 'g')) || []).length >= 2), 'Use the variables crew and power: don’t type the numbers.']],
      lines: [
        { text: 'Print <code>"Crew: "</code> joined to the variable <code>crew</code>', test: has(/print\s*\(.*str\s*\(\s*crew/) },
        { text: 'Print <code>"Power: "</code> joined to the variable <code>power</code>', test: has(/print\s*\(.*str\s*\(\s*power/) }],
      hint: 'Copy the example’s line 2, then change the words and the variable.', ok: 'Text + str(number), twice.' },
    star: { task: 'Ask <strong>how many hours</strong> of air are left. Print the minutes in a sentence: typing 3 prints <code>Air left: 180 minutes</code>', ...oldStar('str') },
  },

  selection: {
    see: { code: 'heat = int(input("Heat: "))\nif heat >= 80:\n    print("DANGER")\nelif heat >= 40:\n    print("WARM")\nelse:\n    print("COLD")\n', inputs: ['90'],
      q: '90 is more than 40 too. Why didn’t it print WARM?',
      opts: ['elif only works with small numbers', 'A program can only ever print one word', 'WARM is further down the program', 'Python stops at the first True test'], a: 3,
      why: '90 >= 80 was True, so Python printed DANGER and skipped the rest.' },
    fix: { task: 'Typing 75 should print GOOD, and typing 30 should print LOW. The numbers are the wrong way round: <strong>swap the 20 and the 60</strong>.',
      starter: 'air = int(input("Air: "))\nif air >= 20:\n    print("GOOD")\nelif air >= 60:\n    print("LOW")\nelse:\n    print("EMPTY")\n',
      tests: [['75'], ['30'], ['5']], want: i => [+i[0] >= 60 ? 'GOOD' : +i[0] >= 20 ? 'LOW' : 'EMPTY'],
      hint: 'Line 2 needs 60 and line 4 needs 20. The biggest number is tested first.', ok: 'Biggest number first, so each answer gets the right word.' },
    fill: { task: '<strong>50 or more</strong> is All clear. <strong>20 or more</strong> is Movement. Replace each <code>____</code>.',
      starter: 'distance = int(input("Distance: "))\nif distance >= ____:\n    print("All clear")\n____ distance >= 20:\n    print("Movement")\nelse:\n    print("RUN")\n',
      tests: [['50'], ['49'], ['20'], ['19']], want: i => [+i[0] >= 50 ? 'All clear' : +i[0] >= 20 ? 'Movement' : 'RUN'],
      lines: [
        { text: 'Line 2: the number for All clear', test: has(/^if\b.*>=\s*50\s*:/m) },
        { text: 'Line 4: the word for a second test', test: has(/^elif\b/m) }],
      hint: 'Line 2 needs 50. Line 4 needs elif.', ok: 'if, then elif, then else.' },
    build: { task: 'Line 1 is given. <strong>70 or more</strong> prints FULL, <strong>30 or more</strong> prints HALF, and anything else prints LOW.',
      starter: 'power = int(input("Power: "))\n', tests: [['70'], ['69'], ['30'], ['29']], want: i => [+i[0] >= 70 ? 'FULL' : +i[0] >= 30 ? 'HALF' : 'LOW'],
      lines: [
        { at: 0, text: '<strong>if</strong> power is 70 or more', test: has(/^if\b.*:/m) },
        { at: 1, text: 'print <code>FULL</code>', test: has(/^\s+print\s*\(\s*["']full/mi) },
        { at: 0, text: '<strong>elif</strong> power is 30 or more', test: has(/^elif\b.*:/m) },
        { at: 1, text: 'print <code>HALF</code>', test: has(/^\s+print\s*\(\s*["']half/mi) },
        { at: 0, text: '<strong>else</strong>', test: has(/^else\s*:/m) },
        { at: 1, text: 'print <code>LOW</code>', test: has(/^\s+print\s*\(\s*["']low/mi) }],
      hint: 'It’s the same shape as the example. “70 or more” is >= 70. The if, elif and else lines all end with a colon.', ok: 'Three answers, each in the right place.' },
    star: { task: 'Ask for the temperature. <strong>30 or more</strong>: OVERHEAT. <strong>10 or more</strong>: NORMAL. Anything else: FREEZING.', ...oldStar('selection') },
  },

  while: {
    see: { code: 'key = input("Which key? ")\nwhile key != "blue":\n    print("Locked")\n    key = input("Which key? ")\nprint("Door open")\n', inputs: ['green', 'black', 'blue'],
      q: 'How many times did it print <strong>Locked</strong>?',
      opts: ['Never', 'Once', 'Twice', 'Three times'], a: 2,
      why: 'Two wrong keys, so the loop ran twice. The third key was right, so it stopped.' },
    fix: { task: 'After a wrong code, this never asks again, so it never stops. Under <strong>line 3</strong>, add a line that asks for the code again: <strong>the same as line 1, but one Tab in</strong>.',
      starter: 'code = input("Code: ")\nwhile code != "4271":\n    print("ACCESS DENIED")\nprint("Airlock open")\n',
      tests: [['1111', '4271'], ['4271'], ['0000', '9999', '4271']], want: i => [...i.slice(1).map(() => 'ACCESS DENIED'), 'Airlock open'], must: [usesWhile],
      hint: 'Press Enter at the end of line 3, then type: code = input("Code: ")', ok: 'It asks again inside the loop, so the loop can stop.' },
    fill: { task: 'The password is <strong>comet</strong>. Replace each <code>____</code>.',
      starter: 'word = input("Password: ")\nwhile word != ____:\n    print("Wrong")\n    word = ____("Password: ")\nprint("Welcome back")\n',
      tests: [['mars', 'comet'], ['comet'], ['a', 'b', 'comet']], want: i => [...i.slice(1).map(() => 'Wrong'), 'Welcome back'], must: [usesWhile],
      lines: [
        { text: 'Line 2: the password, in quote marks', test: has(/!=\s*["']comet["']/) },
        { text: 'Line 4: the word that asks a question', test: has(/^\s+\w+\s*=\s*input/m) }],
      hint: 'Line 2 needs "comet" with its quote marks. Line 4 needs input.', ok: 'It repeats until the password is right.' },
    build: { task: 'Line 1 is given. Keep asking until they cut the <strong>red</strong> wire.',
      starter: 'wire = input("Which wire? ")\n', tests: [['blue', 'red'], ['red'], ['green', 'blue', 'red']], want: i => [...i.slice(1).map(() => 'Wrong wire'), 'Power on'], must: [usesWhile],
      lines: [
        { at: 0, text: '<strong>while</strong> wire is not equal to <code>"red"</code>', test: has(/^while\b.*:/m) },
        { at: 1, text: 'print <code>Wrong wire</code>', test: has(/^\s+print\s*\(\s*["']wrong wire/mi) },
        { at: 1, text: 'ask which wire again (the same as line 1)', test: has(/^\s+\w+\s*=\s*input/m) },
        { at: 0, text: 'print <code>Power on</code>', test: has(/^print\s*\(\s*["']power on/mi) }],
      hint: '“Not equal to” is != and the while line ends with a colon.', ok: 'It keeps asking until it hears red.' },
    star: { task: 'Ask for the pressure, as a number. <strong>While</strong> it is under 100, print <code>Too low</code> and ask again. Then print <code>Pressure OK</code>', ...oldStar('while') },
  },

  range: {
    see: { code: 'for i in range(3):\n    print("PING")\nprint("Sent")\n', inputs: [],
      q: 'Why did <strong>Sent</strong> only print once?',
      opts: ['It isn’t indented, so it’s outside the loop', 'It’s a shorter word than PING, so it can’t repeat', 'It’s on line 3, and range(3) stops before line 3', 'It’s the last line, and last lines only run once'], a: 0,
      why: 'Only the indented line repeats. Sent is at the left edge, so it runs once, after the loop.' },
    fix: { task: '<code>Done</code> should print <strong>once</strong>, at the end. Take away the <strong>spaces at the start of line 3</strong>.',
      starter: 'for i in range(3):\n    print("BEEP")\n    print("Done")\n', tests: [[]], want: () => ['BEEP', 'BEEP', 'BEEP', 'Done'], must: [usesFor],
      hint: 'Click just before print on line 3 and press Backspace until it touches the left edge.', ok: 'Done is outside the loop now, so it runs once.' },
    fill: { task: 'Print <code>SIGNAL</code> <strong>4 times</strong>, then <code>Beacon on</code> once. Replace each <code>____</code>.',
      starter: 'for i in range(____):\n    ____("SIGNAL")\nprint("Beacon on")\n', tests: [[]], want: () => ['SIGNAL', 'SIGNAL', 'SIGNAL', 'SIGNAL', 'Beacon on'], must: [usesFor],
      lines: [
        { text: 'Line 1: how many times to repeat', test: has(/range\s*\(\s*4\s*\)/) },
        { text: 'Line 2: the word that shows text on the screen', test: has(/^\s+print\s*\(\s*["']SIGNAL/mi) }],
      hint: 'Line 1 needs 4. Line 2 needs print.', ok: 'range(4) repeats 4 times.' },
    build: { task: 'Print <code>HELP</code> <strong>5 times</strong>, then <code>Message sent</code> once.',
      starter: '# Call for help\n', tests: [[]], want: () => ['HELP', 'HELP', 'HELP', 'HELP', 'HELP', 'Message sent'], must: [usesFor],
      lines: [
        { at: 0, text: '<strong>for</strong> loop that repeats 5 times', test: has(/^for\s+\w+\s+in\s+range\s*\(.*\)\s*:/m) },
        { at: 1, text: 'print <code>HELP</code>', test: has(/^\s+print\s*\(\s*["']help/mi) },
        { at: 0, text: 'print <code>Message sent</code>', test: has(/^print\s*\(\s*["']message sent/mi) }],
      hint: 'Copy the example’s first line and change the number. It ends with a colon.', ok: 'Repeated, then finished with one line.' },
    star: { task: 'Use a <code>for</code> loop to print the numbers <strong>1 to 5</strong>, then <code>Signal locked</code> once. <code>range(1, 6)</code> counts 1, 2, 3, 4, 5, and <code>print(i)</code> prints the count.', ...oldStar('range') },
  },

  turtle: {
    see: { turtle: true, code: T + 'for i in range(4):\n    t.forward(100)\n    t.left(90)\n', inputs: [],
      q: 'A square has 4 sides. Where does the <strong>90</strong> come from?',
      opts: ['100 − 10 = 90', '360 ÷ 4 = 90', '45 + 45 = 90', '180 ÷ 2 = 90'], a: 1,
      why: 'Going all the way round is 360°. Share it between 4 turns: 90° each.' },
    fix: { turtle: true, task: 'This should draw a <strong>triangle</strong>, but the turn is wrong. On the last line, change the <code>90</code> to the answer to <strong>360 ÷ 3</strong>.',
      starter: T + 'for i in range(3):\n    t.forward(100)\n    t.left(90)\n', tests: [[]], sides: 3, must: [usesFor],
      hint: '360 ÷ 3 = 120. Change the last line to t.left(120)', ok: '3 turns of 120° make 360°.' },
    fill: { turtle: true, task: 'Draw a <strong>pentagon</strong> (5 sides). Replace each <code>____</code>.',
      starter: T + 'for i in range(____):\n    t.forward(80)\n    t.left(____)\n', tests: [[]], sides: 5, must: [usesFor],
      lines: [
        { text: 'Line 4: how many sides', test: has(/range\s*\(\s*5\s*\)/) },
        { text: 'Line 6: 360 ÷ how many sides', test: has(/left\s*\(\s*(72|360\s*\/\s*5)/) }],
      hint: 'Line 4 needs 5. Line 6 needs 72, because 360 ÷ 5 = 72.', ok: '5 sides, 72° each.' },
    build: { turtle: true, task: 'The first lines are given. Draw a <strong>hexagon</strong> (6 sides).',
      starter: T, tests: [[]], sides: 6, must: [usesFor],
      lines: [
        { at: 0, text: '<strong>for</strong> loop that repeats once for each side', test: has(/^for\s+\w+\s+in\s+range\s*\(.*\)\s*:/m) },
        { at: 1, text: 'move forward 80', test: has(/^\s+t\.forward\s*\(/m) },
        { at: 1, text: 'turn left 360 ÷ 6', test: has(/^\s+t\.(left|right)\s*\(/m) }],
      hint: '6 sides, and 360 ÷ 6 = 60.', ok: '6 sides, 60° each.' },
    star: { turtle: true, task: 'Draw an <strong>octagon</strong> (8 sides) with a <code>for</code> loop.', starter: T, tests: [[]], sides: 8, must: [usesFor], ok: '8 sides, 45° each.' },
  },

  functions: {
    see: { code: 'def hello():\n    print("Hi crew")\n\nhello()\nhello()\n', inputs: [],
      q: 'Why did <strong>Hi crew</strong> print twice?',
      opts: ['def always runs a function two times', 'There are two lines in the function', 'hello() is there twice at the bottom', 'Python prints whatever is in a def twice'], a: 2,
      why: 'def only makes the function. Each hello() at the bottom runs it once.' },
    fix: { task: 'Nothing prints, because the function is never called. At the <strong>bottom</strong>, at the left edge, add <code>scan()</code>',
      starter: 'def scan():\n    print("Scanning")\n\n', tests: [[]], want: () => ['Scanning'],
      must: [[raw => definedFunctions(raw).includes('scan'), 'Keep the def scan(): lines as they were.'], [raw => calledAfterDef(raw, 'scan'), 'Add scan() on its own line at the bottom, touching the left edge.']],
      hint: 'Click on the last line, make sure you’re at the left edge, and type scan()', ok: 'The call runs the function.' },
    fill: { task: 'Define a function called <code>lights()</code>, then call it. Replace each <code>____</code>.',
      starter: '____ lights():\n    print("Lights on")\n\n____()\n', tests: [[]], want: () => ['Lights on'],
      must: [[raw => definedFunctions(raw).length > 0, 'Line 1 should start with the word that makes a function.']],
      lines: [
        { text: 'Line 1: the word that makes a function', test: has(/^def\s+lights/m) },
        { text: 'Line 4: the function’s name, to call it', test: has(/^lights\s*\(\s*\)/m) }],
      hint: 'Line 1 needs def. Line 4 needs lights.', ok: 'def makes it, and its name with brackets calls it.' },
    build: { task: 'Define a function called <code>alarm()</code> that prints <code>RED ALERT</code>. Then call it <strong>twice</strong>.',
      starter: '# Alarm\n', tests: [[]], want: () => ['RED ALERT', 'RED ALERT'],
      must: [[raw => definedFunctions(raw).length > 0, 'Make a function first: start with def alarm():'], [raw => definedFunctions(raw).some(f => calledAfterDef(raw, f)), 'Call your function at the bottom, at the left edge.']],
      lines: [
        { at: 0, text: '<strong>def</strong> a function called <code>alarm</code>', test: has(/^def\s+alarm\s*\(\s*\)\s*:/m) },
        { at: 1, text: 'print <code>RED ALERT</code>', test: has(/^\s+print\s*\(\s*["']red alert/mi) },
        { at: 0, text: 'call <code>alarm</code>', test: has(/^alarm\s*\(\s*\)/m) },
        { at: 0, text: 'call <code>alarm</code> again', test: raw => (bare(raw).match(/^alarm\s*\(\s*\)/gm) || []).length > 1 }],
      hint: 'The first line is def alarm(): with brackets and a colon. Each call is just alarm()', ok: 'Made once, called twice.' },
    star: { task: 'Define <strong>two</strong> functions: <code>open_door()</code> prints <code>Door open</code>, and <code>close_door()</code> prints <code>Door closed</code>. Call them so the program prints open, closed, open.',
      starter: '# Two functions\n', tests: [[]], want: () => ['Door open', 'Door closed', 'Door open'],
      must: [[raw => definedFunctions(raw).length >= 2, 'Make two functions, each with its own def.'], [raw => definedFunctions(raw).filter(f => calledAfterDef(raw, f)).length >= 2, 'Call both functions at the bottom, at the left edge.']],
      ok: 'Two functions, called in the order you need.' },
  },
};

// ═══ 3. The two ★ extensions: a loop inside a function, one Tab at a time ═════
// `at` is how many Tabs in the line goes. The page shows it beside the Tabs the student has typed
// (tabsOf), so a wrong indent is visible before they run anything.
export function tabsOf(raw, re) {   // Tabs (4 spaces) before the first line matching re, or null if it isn't there
  const l = bare(raw).split('\n').find(x => re.test(x));
  return l === undefined ? null : l.match(/^ */)[0].length / 4;
}
const line = (at, text, re) => ({ at, text, re, test: raw => tabsOf(raw, re) === at });
// A for loop in the body of a def (so it runs each time the function is called).
const loopInDef = raw => {
  let inDef = false;
  return bare(raw).split('\n').some(l => {
    if (/^\S/.test(l)) inDef = /^def\b/.test(l);
    return inDef && /^\s+for\s+\w+\s+in\s+range\s*\(/.test(l);
  });
};
export const EXTENSION = {
  tab1: { task: 'This function beeps <strong>once</strong>. Put a loop inside it, so one call beeps <strong>3 times</strong>.',
    starter: 'def beep():\n    print("BEEP")\n\nbeep()\n', tests: [[]], want: () => ['BEEP', 'BEEP', 'BEEP'],
    must: [[loopInDef, 'The for line goes inside beep(): under the def line, 1 Tab in.'], [raw => (bare(raw).match(/\bprint\s*\(/g) || []).length === 1, 'Use one print line: the loop does the repeating.']],
    lines: [
      line(0, '<code>def beep():</code> stays where it is', /^\s*def\s+beep\b/),
      line(1, 'On a new line under it, add <code>for i in range(3):</code>', /^\s*for\b.*range/),
      line(2, 'Click at the start of the <code>print</code> line and press Tab, so it’s inside the loop', /^\s*print\s*\(/),
      line(0, '<code>beep()</code> stays where it is', /^\s*beep\s*\(\s*\)/)],
    hint: 'The for line starts 1 Tab in. The print line starts 2 Tabs in, because it’s inside the function and inside the loop.',
    ok: 'One call, 3 beeps: the loop is inside the function.' },
  tab2: { task: 'Define a function called <code>flash()</code> that prints <code>FLASH</code> <strong>4 times</strong>, then <code>DONE</code> <strong>once</strong>. Call it <strong>twice</strong>.',
    starter: '# A flashing light\n', tests: [[]], check: REPAIRS.funcloop.B.check,
    lines: [
      line(0, '<strong>def</strong> a function called <code>flash</code>', /^\s*def\s+flash\b/),
      line(1, '<strong>for</strong> loop that repeats 4 times', /^\s*for\b.*range/),
      line(2, 'print <code>FLASH</code> (inside the loop)', /^\s*print\s*\(\s*["']flash/i),
      line(1, 'print <code>DONE</code> (after the loop, still in the function)', /^\s*print\s*\(\s*["']done/i),
      { ...line(0, 'call <code>flash</code> twice', /^\s*flash\s*\(\s*\)/), test: raw => (bare(raw).match(/^flash\s*\(\s*\)/gm) || []).length >= 2 }],
    hint: 'DONE goes 1 Tab in, level with the word for. If it’s 2 Tabs in, it prints after every FLASH.' },
};
export const EXT_STEPS = ['tab1', 'tab2'];
export const isExt = step => step === 'star' || EXT_STEPS.includes(step);
// The Extensions part, in order: a harder task for each topic they repaired, then the two big ones,
// which open when the harder tasks are over (and stay open if a fourth repair adds one later).
export function extList(topics = [], steps = {}) {
  const stars = topics.filter(t => repairOver(steps, t)).map(topic => ({ topic, step: 'star', open: true }));
  const big = stars.every(x => stepOver(steps, x.topic, 'star')) || Object.keys(steps.ext || {}).length > 0;
  return [...stars, ...EXT_STEPS.map((step, i) => ({ topic: 'ext', step, open: big && EXT_STEPS.slice(0, i).every(s => stepOver(steps, 'ext', s)) }))];
}
export const stepOf = (topic, step) => (topic === 'ext' ? EXTENSION[step] : LESSONS[topic]?.[step]) || null;

// The checklist, live: [{ ok, tabs }] (tabs: where the student's line is now, for the extensions).
export function liveLines(topic, step, raw) {
  return (stepOf(topic, step)?.lines || []).map(l => ({ ok: !!l.test(raw), tabs: l.re ? tabsOf(raw, l.re) : null }));
}

export const hasBlank = raw => /_{3,}/.test(bare(raw));

// Judge one step from its test runs. Behaviour decides, so any valid program passes.
export const evalStep = (topic, step, raw, runs) => judge(stepOf(topic, step), raw, runs);
function judge(s, raw, runs) {
  if (!s) return no('Unknown step.');
  if (hasBlank(raw)) return no('There’s still a ____ to replace.');
  const bad = runs.find(r => !r.ok);
  if (bad) return no(`${typed(bad)} stopped with an error. Read the last line of the error: what is wrong, and on which line?`);
  if (s.check) return s.check(raw, runs);
  for (const [test, msg] of s.must || []) if (!test(raw)) return no(msg);
  if (s.sides) {
    const d = runs[0]?.drawing;
    return polygonsIn(d).some(p => p.n === s.sides) ? ok(s.ok) : no(`It drew ${describeDrawing(d)}. You need ${s.sides} sides, and each turn is 360 ÷ ${s.sides}.`);
  }
  for (const run of runs) {
    const got = lines(run), want = s.want(run.inputs || []);
    if (got.length !== want.length || got.some((l, i) => words(l) !== words(want[i])))
      return no(`${typed(run)} printed: ${list(got)} → It should print: ${list(want)}`);   // no full stop: students copied it
  }
  return ok(s.ok);
}

// ═══ 4. The finale: three calls, a function call, then a short program; nothing indented twice ═══
export const TRAP_CODE = 'def trap_airlock():\n    print("AIRLOCK: VENTING")\n\ndef trap_maintenance():\n    print("MAINTENANCE: SEALED")\n\n';
export const TRAP_FN = { airlock: 'trap_airlock', maintenance: 'trap_maintenance' };
const TRAP_LINE = { airlock: 'AIRLOCK: VENTING', maintenance: 'MAINTENANCE: SEALED' };
export function evalTrap(raw, run, choice) {
  if (!TRAP_FN[choice]) return no('Make your call above first.');
  if (!run?.ok) return no('It stopped with an error. Read its last line.');
  const got = lines(run).map(words), other = TRAP_LINE[choice === 'airlock' ? 'maintenance' : 'airlock'];
  if (got.includes(words(other))) return no(`That set off the wrong trap. Call only ${TRAP_FN[choice]}()`);
  if (!got.includes(words(TRAP_LINE[choice])) || !calledAfterDef(raw, TRAP_FN[choice])) return no(`The trap didn’t go off. At the bottom, at the left edge, add ${TRAP_FN[choice]}()`);
  return ok('Your call set off the trap.');
}

// Make: radio the ship. One job at three levels (makeLevel in checkers.js, from the assessment %).
// Every function is named, with what it prints, so nobody has to guess what to define.
export const RADIO_LINE = { now: 'DOCK NOW', hold: 'STAY BACK' };
const HELLO = 'def hello():\n    print("Hi crew")\n\nhello()\n';
const BEEP = 'def beep():\n    print("BEEP")\n\nanswer = input("Test the alarm? ")\nif answer == "y":\n    beep()\nelse:\n    print("Silent")\n';
const defines = f => [raw => definedFunctions(raw).includes(f), `Define a function called ${f}(): start a line with def ${f}():`];
const calls = f => [raw => calledAfterDef(raw, f), `Call ${f}() below your functions.`];
export function makeTask(level, choice) {
  const msg = RADIO_LINE[choice] || '', say = new RegExp(`^\\s+print\\s*\\(\\s*["']${msg}`, 'mi'), lights = /^\s+print\s*\(\s*["']lights on/mi;
  const both = `<code>radio()</code> prints <code>${msg}</code>, and <code>lights()</code> prints <code>LIGHTS ON</code>`;
  return {
    1: { task: `The function <code>radio()</code> should print <code>${msg}</code>. Replace each <code>____</code>.`,
      starter: 'def radio():\n    print("____")\n\n____()\n', tests: [[]], want: () => [msg], eg: HELLO,
      must: [defines('radio'), calls('radio')],
      lines: [
        { text: `Line 2: the message <code>${msg}</code>`, test: has(say) },
        { text: 'Line 4: the function’s name, to call it', test: has(/^radio\s*\(\s*\)/m) }],
      hint: `Line 2 should print "${msg}". Line 4 should be radio()`, ok: 'Message sent.' },
    2: { task: `Define <strong>two functions</strong>: ${both}. Then call them both.`,
      starter: '# Define radio() here\n\n\n# Define lights() here\n\n\n# Call radio(), then lights() here\n', tests: [[]], want: () => [msg, 'LIGHTS ON'], eg: HELLO,
      must: [defines('radio'), defines('lights'), calls('radio'), calls('lights')],
      lines: [
        { at: 0, text: '<strong>def</strong> a function called <code>radio</code>', test: has(/^def\s+radio\s*\(\s*\)\s*:/m) },
        { at: 1, text: `print <code>${msg}</code>`, test: has(say) },
        { at: 0, text: '<strong>def</strong> a function called <code>lights</code>', test: has(/^def\s+lights\s*\(\s*\)\s*:/m) },
        { at: 1, text: 'print <code>LIGHTS ON</code>', test: has(lights) },
        { at: 0, text: 'call <code>radio</code>, then call <code>lights</code>', test: has(/^radio\s*\(\s*\)[^]*^lights\s*\(\s*\)/m) }],
      hint: 'The first line is def radio(): with brackets and a colon. To call it, type radio() at the left edge.', ok: 'Message sent, lights on.' },
    3: { task: `Define <strong>two functions</strong>: ${both}. Then ask <code>Radio on?</code> and use the answer to decide what happens.`,
      starter: '# Define radio() and lights() here\n\n\n# Main program\n', tests: [['y'], ['n']], want: i => (i[0] === 'y' ? [msg, 'LIGHTS ON'] : ['NO SIGNAL']), eg: BEEP,
      must: [defines('radio'), defines('lights'), usesInput, calls('radio'), calls('lights')],
      lines: [
        { text: `<code>radio()</code> prints <code>${msg}</code>`, test: raw => definedFunctions(raw).includes('radio') && has(say)(raw) },
        { text: '<code>lights()</code> prints <code>LIGHTS ON</code>', test: raw => definedFunctions(raw).includes('lights') && has(lights)(raw) },
        { text: 'Ask <code>Radio on?</code>', test: has(/=\s*input\s*\(/) },
        { text: 'If they type <code>y</code>: call <code>radio()</code>, then <code>lights()</code>', test: has(/^if\b[^]*^\s+radio\s*\(\s*\)[^]*^\s+lights\s*\(\s*\)/m) },
        { text: 'Anything else: print <code>NO SIGNAL</code>', test: has(/^else\s*:\s*print\s*\(\s*["']no signal/mi) }],
      hint: 'Follow the example’s shape: functions first, then input, if and else. The calls go inside the if.', ok: 'Message sent, and it copes with a radio that’s off.' },
  }[level];
}
export const evalMake = (level, choice, raw, runs) => (RADIO_LINE[choice] ? judge(makeTask(level, choice), raw, runs) : no('Make your call above first.'));

// The word on the deck's Part 2 slide: it opens the finale for a student who hasn't finished.
export const FINALE_WORD = 'contain';
export const ENDING_WORD = 'touchdown';   // plays the ending at once, whatever the clock says (the teacher's fallback: in the deck's notes, never on a slide)
export const TEACHER_WORD = 'outwood';   // the PRIMM pages' skip password
export const codeWord = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');

// ═══ 5. Score: three repairs' 12 steps 80%, the finale 20%. The fourth repair and the extensions
// aren't needed for 100% (the fourth can make up for steps the teacher skipped). ═══
export const FINALE_WEIGHTS = { bait: 4, trap: 8, dock: 8 };
export const stepDone = (steps, topic, step) => steps?.[topic]?.[step] === 'done';
export const stepOver = (steps, topic, step) => ['done', 'skip'].includes(steps?.[topic]?.[step]);   // passed, or skipped by the teacher
export const repairOver = (steps, topic) => STEPS.every(s => stepOver(steps, topic, s));
export function calcScore({ topics = [], steps = {}, finale = {} } = {}) {
  const total = NEEDED * STEPS.length;
  const done = Math.min(total, topics.reduce((n, t) => n + STEPS.filter(s => stepDone(steps, t, s)).length, 0));
  const fin = Object.keys(FINALE_WEIGHTS).filter(k => finale[k]);
  return {
    pct: Math.round(80 * done / total + fin.reduce((n, k) => n + FINALE_WEIGHTS[k], 0)),
    done: done + fin.length, total: total + Object.keys(FINALE_WEIGHTS).length,
  };
}

// ═══ 6. The roll call: which of the student's decisions left each person as they are ═══
// decisions(choices) → { okafor, chen, patel, you, hale }: { note, list: [{ good, lesson, text }] }.
// It only explains the rules in L6's stationState and L7's ending / rollCall: keep it in step with them.
const good = (lesson, text) => ({ good: true, lesson, text });
const bad = (lesson, text) => ({ good: false, lesson, text });
export function decisions(c) {
  const rc = rollCall(c), e = rc.ending, st = e.st, holding = e.trap === 'holding';
  const when = (test, x) => (test ? [x] : []);
  const trap = holding ? [c.trap === 'airlock' ? good(7, 'You chose the airlock trap, and WARDEN held the seals.') : good(7, 'You trapped it in its nest, and the sensors showed it inside.')]
    : e.trap === 'none' ? [bad(7, 'You never set a trap.')]
    : c.trap === 'airlock' ? [bad(7, 'You chose the airlock trap, but WARDEN wasn’t holding the seals.'), ...when(c.seals === 'override', bad(3, 'You kept the airlock seals instead of giving them to WARDEN.'))]
    : [bad(7, `You tried to seal it in its nest, but ${st.nestKnown ? 'the sensors were damaged' : 'nobody knew where the nest was'}.`)];
  const speed = !st.shipFast ? [bad(4, 'You didn’t ask for a fast rescue, so the ship was 3 days away.')]
    : c.signal === 'mayday' ? [good(4, 'You sent MAYDAY, so the rescue ship came fast.')]
    : when(c.flare === 'medical', good(4, 'You sent the medical flare, so medics came fast.'));
  const warned = !st.shipPrepared ? [bad(4, 'You didn’t warn the rescue ship about the creature.')]
    : c.signal === 'quarantine' ? [good(4, 'You sent QUARANTINE, so the ship came ready for the creature.')]
    : when(c.flare === 'warning', good(4, 'You sent the warning flare, so the ship came ready for the creature.'));
  // Where the creature ended up
  const creature = [...trap, ...(holding ? [] : e.dock === 'hold' ? [good(7, 'You kept the ship back until the creature was sealed in.')]
    : [...when(e.tier === 'bad', bad(7, e.clock ? 'The ship docked before you made the call.' : 'You let the ship dock while the trap was failing.')), ...warned])];

  // Proximity's heaters saved one pod: the other one (frozen) could be lost in L2, the saved one in L4.
  const saved = c.shield === 'pod3' ? 'chen' : 'patel', NAME = { chen: 'Chen', patel: 'Patel' };
  const pod = who => {
    const me = NAME[who], s = st.crew[who], kept = when(c.shield, good(2, `You saved ${me}’s pod from the frost.`));
    if (who !== saved) return s === 'dead'
      ? [bad(2, `You saved ${NAME[saved]}’s pod from the frost, so ${me}’s froze.`), ...when(c.lockdown === 'sensors', bad(2, 'You locked down Sensor Ops and left the Cryo Bay open.')), ...when(c.power === 'sensors', bad(2, 'You gave the last power to the sensors, not the pods.'))]
      : [...when(c.lockdown === 'cryo', good(2, `You locked down the Cryo Bay, with ${me} safe inside.`)), ...when(c.power === 'pods', good(2, 'You gave the last power to the cryo pods.'))];
    if (s !== 'alive') return [bad(4, 'You held the orbit, so the pods dropped to reserve power.'), ...speed, ...(s === 'injured' ? kept : [])];
    return [...kept, ...(!c.fuel ? [] : c.fuel === 'pods' ? [good(4, 'You kept the cryo pods powered.')] : speed)];
  };
  const med = c.priority === 'pod1';
  const okafor = st.crew.okafor !== 'alive'
    ? [c.wake === 'under' ? bad(5, 'You left Okafor in a failing pod.') : bad(5, 'You didn’t leave the drone guarding the Cryo Bay.'), bad(5, 'You didn’t send Okafor the last med kit.')]
    : [...when(c.wake === 'awake', good(5, 'You woke Okafor before the pod failed.')), ...when(c.wake === 'awake' && c.drone === 'guard', good(5, 'You left the drone guarding the Cryo Bay.')), ...when(c.wake && med, good(5, 'You sent Okafor the last med kit.'))];

  const before = { okafor, chen: pod('chen'), patel: pod('patel') }, out = {};
  for (const p of rc.people) {
    let list = before[p.who];
    if (p.fate === 'saved' || p.fate === 'lost_now') {
      list = [bad(7, 'You used the crew’s heat as the bait.'), ...trap, ...speed,
        ...when(e.dock === 'hold', bad(7, 'You kept the ship back, so the medics couldn’t get aboard in time.')), ...when(p.fate === 'saved' && !e.clock, good(7, 'You let the ship dock at once, with its medics.'))];
      if (p.fate === 'lost_now') list = list.filter(x => !x.good);
    } else if (p.fate !== 'lost') list = [...list, ...(e.bait === 'crew' ? trap : when(e.bait === 'you' && !holding, good(7, 'You were the bait, so the creature didn’t hunt the crew.')))];
    out[p.who] = { note: list.length ? '' : `None of your decisions put ${p.name} in danger.`, list };
  }
  const chenDied = st.crew.chen === 'dead', taken = e.tier === 'bad';
  const hunted = e.bait === 'you' && !holding;
  out.you = { note: !taken && chenDied ? 'Chen was the medic, and died before the breach, so nobody could treat you.' : '',
    list: taken ? creature : [...when(hunted, bad(7, 'You made yourself the bait.')), ...(hunted ? trap : []), ...(chenDied ? before.chen : []), ...creature.filter(x => x.good)] };
  out.hale = { note: 'Nothing you chose could have saved Hale. These decided where the creature went.', list: creature };
  return out;
}

// ═══ 7. Hover definitions ═══
export const GLOSSARY = [
  ['variable', 'a named box that stores a value'],
  ['indented', 'moved in from the left edge'],
  ['colon', 'the : mark'],
  ['function', 'a named chunk of code'],
  ['loop', 'code that repeats'],
];
export const glossaryDef = w => GLOSSARY.find(g => g[0] === String(w).toLowerCase())?.[1] || '';
