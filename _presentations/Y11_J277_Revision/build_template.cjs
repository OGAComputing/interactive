// Y11 J277 revision ("Exam Room") · deck TEMPLATE: the slide order of both kinds of hour, one example of every
// slide type, each labelled with its recipe and timed in its notes. Examples come from the 1.3a networks page
// (topic hour) and Programming 2 (skills hour). See README.md for the hours, minute by minute.
//
//   node build_template.cjs   → J277_Deck_Template.pptx

const path = require('path');
const { createDeck } = require('../Y9_Python/sz_kit.cjs');
const S = require('../Y9_Python/sz_slides.cjs');
const T = require('./xr_theme.cjs').forArea('1.3a');   // the lesson's spec area: its colour (Y11/J277_Revision/spec-colours.css)

const K = createDeck({ ...T, title: 'Y11 J277 revision — deck template', footerText: 'Y11 J277 revision · Deck template', template: true,
  hub: { card: 'Networks and topologies', year: 'Year 11', topic: 'J277 Revision' } });
const { P, M, HEAD, templateNote } = K;
const X = require('./xr_kit.cjs')(K, S, { activity: 'Networks and topologies', area: T.area });

const TOPIC = 'How do I turn what I know into marks in the J277 exams?';
const LESSON = 'What makes up a network, and what slows it down?';
const tag = (s, t) => { templateNote(s, t, true); return s; };

// ═══ TOPIC HOUR (an Exam Room page) ═══════════════════════════════════════════

// 0–5 · Recap & Recall: four earlier lessons, at least two from a while ago. No multiple choice (Nick, 2026-12-13):
// written exam questions on knowledge points, 1 or 2 marks each.
const RECALL = [
  { pill: 'LESSON 1', type: 'write', q: 'State the purpose of the program counter. [1]', a: 'Stores the address of the next instruction', why: 'a purpose is what it stores, not "fetches"' },
  { pill: 'LESSON 3', type: 'write', q: 'Give one reason a phone uses solid state storage.', a: 'No moving parts', why: 'so it is durable if dropped' },
  { pill: 'LESSON 4', type: 'write', q: 'Convert 1011 0110 to hexadecimal.', a: 'B6', why: '1011 = 11 = B, 0110 = 6', aMono: true },
  { pill: 'LAST LESSON', type: 'write', q: '10 × 10 pixels, colour depth 2 bits: size in bits?', a: '200', why: '10 × 10 × 2' },
];
tag(S.recallStarter(K, { section: 'Recap & Recall', questions: RECALL, time: '4 MIN',
  intro: 'No notes. Answer in full exam words — a guess beats a blank.',
  notes: 'Minutes 0–4. Do now, on paper, as they come in. One question from each of four earlier lessons, at least two from a '
    + 'while ago (spacing). Written exam questions on knowledge points, 1 or 2 marks each: no multiple choice. RECIPE: S.recallStarter.' }), 'S.recallStarter');
tag(S.recallAnswers(K, { section: 'Recap & Recall', questions: RECALL,
  intro: 'Mark your own. Wrong ones go on your revision list.',
  notes: 'Minutes 4–5. Read each answer in exam words. Q2: "faster" alone is never enough. Q4: anyone with 40 added instead of timesing. '
    + 'RECIPE: S.recallAnswers.' }), 'S.recallAnswers');

// 5–6 · Title and questions
{
  const s = K.newSlide('SZ_COVER', 'Intro');
  K.coverTitle(s, [K.kickerRun('Year 11 · J277 Paper 1 · 1.3a'), K.bigRun('Networks and topologies', 54),
    { text: 'LANs, hardware and performance', options: { fontFace: HEAD, fontSize: 28, color: P.muted, paraSpaceBefore: 6 } }],
  { x: M + 0.1, y: 2.3, w: 9, h: 2.5 });
  X.specBadge(s);
  tag(s, 'title (cover)');
  s.addNotes('Minute 5. Lesson 7 of 33. Today: two pools of knowledge, each a warm-up then exam questions, then one question that needs both.');
}
tag(S.questionsSlide(K, { section: 'Intro', topic: TOPIC, lesson: LESSON,
  notes: 'Minute 6. The topic question is the same every lesson: the series is about marks. The lesson question is today\'s pools. '
    + 'RECIPE: S.questionsSlide.' }), 'S.questionsSlide');

// 6–25 · Chunk 1: warm-up first (a pre-test: they try, then read the cards), then the teacher models one answer, a hinge,
// then the exam questions from memory.
tag(X.taskSlide({ section: 'Chunk 1', tab: 'tab 1: the warm-up', time: '6 MIN', mins: '6–12',
  steps: [[1, 'Warm-up', 'answer first, even if you\'re not sure'], [2, 'Check', 'then read the cards that open'], [3, 'Stop', 'when you see the cards: eyes on the board']],
  note: 'The warm-up isn\'t in your exam mark. It shows you what you need.',
  notes: 'Students open the lesson from Classroom (the hub post). The warm-up is a pre-test: having a go first makes the card stick. '
    + 'Circulate: who left a warm-up blank? RECIPE: X.taskSlide.' }), 'X.taskSlide');
X.knowSlide({ section: 'Chunk 1', title: 'LANs and their hardware', mins: '12–14',
  card: { head: 'LANs and their hardware', points: [
    'A ==LAN== covers a ==small geographical area== (one building) on its ==own hardware==.',
    'A ==switch== connects the devices; it ==sends data only to its destination==, using the ==MAC address==.',
    'A ==router== connects ==different networks==, such as the LAN to the internet.'] },
  trap: '"Connects to the internet" never scores for a switch: that is the ==router==.', trapSrc: 'ER 2025/01 Q4ei', trapClick: 1,
  draw: (s, a) => {
    // A star LAN: a switch in the middle, three devices, a router out to the internet.
    const cx = a.x + a.w / 2, cy = a.y + 2.0;
    const node = (x, y, t, w = 1.5) => { K.box(s, { x: x - w / 2, y: y - 0.3, w, h: 0.6, fill: P.code, line: P.line, r: 0.06 });
      K.text(s, t, { x: x - w / 2, y: y - 0.3, w, h: 0.6, fontSize: 18, bold: true, align: 'center', valign: 'middle' }); };
    const wire = (x1, y1, x2, y2) => s.addShape(K.pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      flipH: x2 < x1, line: { color: P.muted, width: 2 } });
    [[cx - 1.9, cy + 1.4, 'PC'], [cx, cy + 1.4, 'Printer'], [cx + 1.9, cy + 1.4, 'Tablet']].forEach(([x, y, t]) => { wire(cx, cy + 0.3, x, y - 0.3); node(x, y, t, 1.3); });
    wire(cx, cy - 0.3, cx, cy - 0.95);
    node(cx, cy, 'Switch');
    node(cx, cy - 1.25, 'Router');
    K.text(s, 'to the internet ↑', { x: cx - 1.5, y: a.y + 0.05, w: 3, h: 0.35, fontSize: 16, color: P.muted, align: 'center' });
  },
  isys: [{ term: 'LAN', fact: 'network on one site', check: 'What is a network on one site called?', reverse: 'What is a LAN?',
    say: 'A LAN is a network on one site: it covers a small geographical area, like one building.' }],
  notes: 'Teach from the card they have just read: the highlighted words are the ones that earn marks. Point at the picture: '
    + 'devices to the switch, switch to the router, router out. Click 1: the trap. ISYS on LAN. RECIPE: X.knowSlide (one ISYS '
    + 'phrase in the template; a lesson has 1–3).' });   // no template label: the ISYS phrase sits there
tag(X.marksSlide({ section: 'Chunk 1', title: 'How the marks go: a router', mins: '14–16',
  question: { stem: 'Describe the role of the router in a school\'s network.', marks: 2 },
  lines: [
    { text: 'It connects the school\'s ==LAN to the internet== (another network).', ann: '✓' },
    { text: 'It makes the network faster.', ann: 'NE', why: 'how?' },
    { text: 'It sends ==packets between networks==, using their ==IP addresses==.', ann: '✓' }],
  rule: '"Describe the role" is ==what it does==, one mark per fact. "Faster" on its own never scores.',
  notes: 'I do, a fresh question (not one on the page). The whole answer is there: read it aloud, say how many marks you think it gets and which words earn them. Then click by click, mark each line. '
    + 'The NE line is the habit to break: name what it does. Last click: 2 / 2 and the rule. RECIPE: X.marksSlide.' }), 'X.marksSlide');
tag(X.boardsSlide({ section: 'Chunk 1', title: 'Which is a reason it is a WAN?', mins: '16–17',
  q: 'Which of these is a reason a network is a WAN?',
  opts: ['It covers a single building', 'It uses third-party infrastructure, such as telephone lines', 'It uses a switch', 'Every device has a MAC address'],
  a: 1, why: 'a WAN ==uses third-party infrastructure== (it joins networks far apart). C and D are true of a LAN too.',
  notes: 'Hinge: boards up together on 3, 2, 1. A: that is a LAN. C and D are true but don\'t tell a LAN from a WAN. '
    + 'If more than a few miss it, reteach from the card before tab 1\'s exam questions. RECIPE: X.boardsSlide.' }), 'X.boardsSlide');
tag(X.taskSlide({ section: 'Chunk 1', tab: 'tab 1: the exam questions', time: '8 MIN', mins: '17–25',
  steps: [[1, 'Exam questions', 'the cards fold away: answer from memory'], [2, 'Check', 'one go counts for your exam mark'], [3, 'Lost a mark?', '"You needed" shows the card']],
  notes: 'From memory: the cards fold away until their first go. Watch the Live view for who is stuck. RECIPE: X.taskSlide.' }), 'X.taskSlide');

// 25–27 · Stop: the mark most of the class dropped (Feedback)
tag(X.marksSlide({ section: 'Chunk 1', title: 'The mark most of you dropped', mins: '25–27', icon: 'feedback', by: 'Alex\'s answer',
  src: 'live', // or 'ER 2024/01 Q6b': a row of examiner_report_tags.csv, checked when the deck builds
  question: { stem: 'Describe the role of the switch in the surgery\'s network.', marks: 3 },
  lines: [
    { text: 'It connects the surgery to the internet.', ann: '✗', why: 'router' },
    { text: 'It connects all the computers together.', ann: '✓' },
    { text: 'It sends the data to the computers.', ann: 'NE', why: 'which one?' }],
  ruleLead: 'For the marks: ', rule: 'it ==receives== the data and sends it ==only to its destination==, using the ==MAC address==.',
  notes: 'Stop the class: eyes on the board. A made-up answer with the slips most of you made (from the scheme\'s guidance and '
    + 'what you saw on the Live view). Ask: what would make line 3 worth the mark? Then back to the page. RECIPE: X.marksSlide, icon: feedback.' }), 'X.marksSlide (stop)');

// Chunk 2 (27–45) repeats the five chunk slides for the second pool: task (warm-up), knowSlide, markItSlide (you mark it:
// the I do was chunk 1's marksSlide), boardsSlide, task (exam questions). Vary the score across a deck's markItSlides.
tag(X.markItSlide({ section: 'Chunk 2', title: 'You mark it: wireless or wired?', mins: '31–33', by: 'Sam\'s answer',
  question: { stem: 'Give two reasons a school might use wired connections rather than Wi-Fi in its computer rooms.', marks: 2 },
  lines: [
    { text: 'Wired is better and more reliable.', ann: 'NE', why: 'how?' },
    { text: 'It has ==faster data transfer speeds==.', ann: '✓' }],
  rule: 'Name ==what is better==: "better" alone never scores.',
  notes: 'You do, a fresh question: boards up on 3, 2, 1 with the mark AND the words. Click 1: the examiner\'s marks; ask '
    + 'someone who wrote 2 which words they credited for line 1. Ask: what would make line 1 worth the mark? (less interference, '
    + 'harder to intercept.) Click 2: the rule. RECIPE: X.markItSlide (after a marksSlide I do).' }), 'X.markItSlide');
// Then: boardsSlide, task (exam questions). Put it together (45–55): a knowSlide on combining pools and a task slide.
tag(X.knowSlide({ section: 'Put it together', title: 'Point, then effect', mins: '45–47',
  card: { head: 'Point, then effect', points: [
    'An ==Explain== mark comes in two halves: the ==change== (hardware or topology) and its ==effect== on performance.',
    'Name exactly what they would do: "==add a second access point==", not "improve the Wi-Fi".'] },
  notes: 'The last question needs both pools: a change from pool 1 and its effect from pool 2. Model one pair aloud: '
    + 'add a second access point, so devices are nearer one and get a stronger signal. RECIPE: X.knowSlide without a picture.' }), 'X.knowSlide (no picture)');
tag(X.taskSlide({ section: 'Put it together', tab: 'tab 3: Put it together', time: '8 MIN', mins: '47–55',
  steps: [[1, 'Warm-up', 'match each problem to its fix'], [2, 'Exam question', 'Explain [4]: two changes, each with its effect']],
  notes: 'One warm-up and one Explain question. Early finishers: the Spec check tab, then ★ Exam Rush. RECIPE: X.taskSlide.' }), 'X.taskSlide');

// 55–60 · Plenary
tag(X.plenary({ lesson: LESSON, mins: '55–60',
  tasks: ['Give one reason the surgery\'s network is a LAN.', 'Explain one factor that affects a network\'s performance. [2]'],
  answers: ['It covers a ==small geographical area==, such as one building.', 'More ==users== share the ==bandwidth==, so each gets less.'],
  notes: 'Boards, then click for each answer in exam words. Then the Spec check tab: reds go on their revision list. RECIPE: X.plenary.' }), 'X.plenary');

// ═══ SKILLS HOUR (a programming page) ════════════════════════════════════════
// Its Recap & Recall, title and questions use the same recipes as above (one card: "what does this print?").

tag(X.workedSlide({ section: 'Skills hour', title: 'Worked example: pass or try again', mins: '7–15',
  erl: ['score = int(input("Score: "))', 'if score >= 50 then', '    print("Pass")', 'else', '    print("Try again")', 'endif'],
  tests: [{ input: 50, output: 'Pass' }, { input: 49, output: 'Try again' }],
  strip: ['Input, then cast', 'Test the condition', 'One output for each branch'],
  notes: 'Worked example: type it live in the page\'s pseudocode editor, thinking aloud, then run it. Click 1–2: the tests the page will '
    + 'run: 50 (the boundary) and 49. Say what each line is for: then and endif close the if. RECIPE: X.workedSlide.' }), 'X.workedSlide');
const CODE = ['x = 3', 'y = 0', 'if x > 2 then', '    y = x * 2', 'endif', 'print(y)'];
tag(X.traceSlide({ section: 'Skills hour', title: 'Trace it', mins: '15–20',
  code: CODE, table: { cols: ['Line', 'x', 'y', 'Output'], colW: [1.0, 1.2, 1.2, 1.9], rows: [['1', '', '', ''], ['2', '', '', ''], ['4', '', '', ''], ['6', '', '', '']] },
  prompt: 'fill the table. Write a value only on the line that ==changes it==.',
  notes: 'We do the first row together, then they finish it. Line 3 has no row: nothing changes on it. RECIPE: X.traceSlide.' }), 'X.traceSlide');
tag(X.traceSlide({ section: 'Skills hour', title: 'Trace it — answers', mins: '20–25', reveal: true, hl: [4],
  code: CODE, table: { cols: ['Line', 'x', 'y', 'Output'], colW: [1.0, 1.2, 1.2, 1.9], rows: [['1', '3', '', ''], ['2', '', '0', ''], ['4', '', '6', ''], ['6', '', '', '6']] },
  takeaway: 'One row per line that changes something. The exam marks ==each row==.',
  notes: 'Mark it row by row, as the exam does. Anyone with 0 in the output missed that line 4 runs (3 > 2 is true). RECIPE: X.traceSlide, reveal.' }), 'X.traceSlide (reveal)');
tag(X.taskSlide({ section: 'Skills hour', kicker: 'Your task · Google Classroom', tab: 'Programming 2', time: '25 MIN', mins: '25–50',
  steps: [[1, 'Complete it', 'fill the gaps, then run the tests'], [2, 'Fix it', 'three errors: find them with the tests'], [3, 'Write it', 'from the description, tests as you go']],
  note: 'Every test you pass is a mark.',
  notes: 'Stop the class once, about minute 37, on the most common failed test. RECIPE: X.taskSlide.' }), 'X.taskSlide (skills)');
tag(X.timedSlide({ section: 'Skills hour', title: 'Exam question, timed', mins: '50–57', time: '7 MIN', marks: 3, label: '4',
  stem: 'Write an algorithm that asks the user for a temperature and outputs "Hot" if it is over 25, or "Not hot" otherwise.',
  how: 'write it on the page\'s last step. No notes. Run the tests when you have finished.',
  notes: 'Silence, the timer on the board. A Section B-style question, marked by its tests: input and cast, the condition, both outputs. '
    + 'Minutes 57–60: the most common failed test, then the plenary. RECIPE: X.timedSlide.' }), 'X.timedSlide');

K.write(process.env.DECK_OUT || path.join(__dirname, 'J277_Deck_Template.pptx'));
