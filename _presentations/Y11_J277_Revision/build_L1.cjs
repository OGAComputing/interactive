// Y11 J277 revision ("Exam Room") · Lesson 1 · 1.1 Systems architecture (topic hour).
// Teaches the page Y11/J277_Revision/L1_Systems_Architecture/1_Systems_Architecture.html, tab by tab:
// The CPU and registers → CPU performance → Embedded systems → Put it together.
//
//   node build_L1.cjs   → L1_Systems_Architecture.pptx

const path = require('path');
const { createDeck } = require('../Y9_Python/sz_kit.cjs');
const S = require('../Y9_Python/sz_slides.cjs');
const T = require('./xr_theme.cjs').forArea('1.1');

const K = createDeck({ ...T, title: 'Y11 J277 revision — L1 Systems architecture', footerText: 'Y11 J277 revision · L1 Systems architecture',
  hub: { card: 'J277 Revision: Systems Architecture', year: 'Year 11', topic: 'J277 Revision' } });
const { P, M, HEAD } = K;
const X = require('./xr_kit.cjs')(K, S, { activity: 'Systems architecture', area: T.area });

const TOPIC = 'How do I turn what I know into marks in the J277 exams?';
const LESSON = 'What does the CPU do, what makes it fast, and what is an embedded system?';

// ISYS (Nick, 2026-12-13): worded as on the page's cards.
const ISYS_CPU = { term: 'CPU', fact: 'fetches, decodes, executes instructions', check: 'What fetches, decodes and executes instructions?', reverse: 'What does the CPU do?',
  say: 'The CPU fetches, decodes, executes instructions: fetch the instruction, decode the instruction, execute the instruction.' };
const ISYS_PC = { term: 'Program counter', fact: 'address of next instruction', check: 'What holds the address of the next instruction?', reverse: 'What does the program counter hold?',
  say: 'Program counter: address of next instruction. It holds the address of the next instruction to fetch.' };
const ISYS_EMB = { term: 'Embedded system', fact: 'computer inside a device', check: 'What is a computer built inside a larger device?', reverse: 'What is an embedded system?',
  say: 'Embedded system: computer inside a device, doing one dedicated job.' };

// 0–5 · Recap & Recall. Lesson 1 has no earlier lessons: questions from GCSE topics taught before (Nick, 2026-12-13:
// two from data representation, one from defensive design, one free choice: memory). Written, 1 or 2 marks, no MCQ.
const RECALL = [
  { pill: '1.2 DATA', type: 'write', lines: 2, q: 'State what is meant by the colour depth of an image. [1]', a: 'Bits used to store each pixel\'s colour', why: 'not "number of colours"' },
  { pill: '1.2 DATA', type: 'write', lines: 2, q: 'Convert the hexadecimal number 3A to denary. Show your working. [2]', a: '58', why: '3 × 16 = 48, A = 10, 48 + 10', aMono: true },
  { pill: '2.3 DEFENSIVE', type: 'write', lines: 2, q: 'Describe what is meant by input validation. [2]', a: 'Checks data meets set rules', why: '+ before it is accepted' },
  { pill: '1.2 MEMORY', type: 'write', lines: 2, q: 'State one difference between RAM and ROM. [1]', a: 'RAM is volatile, ROM is not', why: 'or: RAM can be written to, ROM is read only' },
];
S.recallStarter(K, { section: 'Recap & Recall', questions: RECALL, time: '4 MIN',
  intro: 'No notes. Answer in full exam words — a guess beats a blank.',
  notes: 'Minutes 0–4. Do now, on paper, as they come in. The first lesson of the series, so the questions come from topics met '
    + 'in Year 10: two data representation, one defensive design, one memory. Marks are shown: 2 marks means two points.' });
S.recallAnswers(K, { section: 'Recap & Recall', questions: RECALL,
  intro: 'Mark your own. Wrong ones go on your revision list.',
  notes: 'Minutes 4–5. Q1: "how many colours" scores nothing; it is the number of BITS per pixel. Q2: one mark for the working '
    + '(3 × 16 + 10), one for 58. Q3: two points: checking against rules, before it is accepted. Q4: volatile is the word the scheme wants.' });

// 5–6 · Title and questions
{
  const s = K.newSlide('SZ_COVER', 'Intro');
  K.coverTitle(s, [K.kickerRun('Year 11 · J277 Paper 1 · 1.1'), K.bigRun('Systems architecture', 54),
    { text: 'The CPU, performance and embedded systems', options: { fontFace: HEAD, fontSize: 28, color: P.muted, paraSpaceBefore: 6 } }],
  { x: M + 0.1, y: 2.3, w: 9, h: 2.5 });
  X.specBadge(s);
  s.addNotes('Minute 5. Lesson 1 of 33. Every lesson works the same way: a tab per pool of knowledge, each a warm-up then exam '
    + 'questions from memory, then one question that needs all of them. Today three pools.');
}
S.questionsSlide(K, { section: 'Intro', topic: TOPIC, lesson: LESSON,
  notes: 'Minute 6. The topic question is the same every lesson: the series is about marks. The lesson question is today\'s three pools.' });

// A small box with a label, for the pictures.
const node = (s, x, y, w, h, t, o = {}) => {
  K.box(s, { x, y, w, h, fill: o.fill || P.code, line: o.line || P.line, r: 0.06 });
  K.text(s, t, { x, y, w, h, fontSize: o.size || 18, bold: true, align: 'center', valign: 'middle', color: o.color });
};

// ═══ Chunk 1 · The CPU and registers (6–23) ═══
X.taskSlide({ section: 'The CPU', tab: 'tab 1: the warm-up', time: '4 MIN', mins: '6–10',
  steps: [[1, 'Warm-up', 'answer first, even if you\'re not sure'], [2, 'Check', 'then read the cards that open'], [3, 'Stop', 'when you see the cards: eyes on the board']],
  note: 'The warm-up isn\'t in your exam mark. It shows you what you need.',
  notes: 'Students open the lesson from Classroom (the hub post). First lesson: show them the tabs and the warm-up. Having a go '
    + 'first makes the card stick. Circulate: who left a gap blank?' });
// Two slides, not one (Nick, 2026-12-13: one slide with the cycle, the CU, the ALU and two registers was too dense).
// Each: two short points, one highlight each, a picture of only what the words name.
X.knowSlide({ section: 'The CPU', title: 'The fetch-execute cycle', mins: '10–11',
  card: { head: 'The fetch-execute cycle', points: [
    'The ==CPU fetches, decodes, executes instructions==, over and over.',
    'The ==control unit decodes==; the ==ALU== does any calculations.'] },
  trap: 'The control unit doesn\'t execute: it ==decodes== and ==controls== the other parts.', trapSrc: 'ER 2022/01 Q2', trapClick: 1,
  draw: (s, a) => {
    // The cycle, said as it is taught: fetch the instruction → decode the instruction → execute the instruction, and
    // back round. Under each, who does it.
    const steps = [['Fetch', 'from memory'], ['Decode', 'control unit'], ['Execute', 'ALU calculates']];
    const bw = 1.6, gap = (a.w - 3 * bw) / 2, y = a.y + 0.9;
    steps.forEach(([t, by], i) => {
      const x = a.x + i * (bw + gap);
      K.box(s, { x, y, w: bw, h: 0.75, fill: P.code, line: P.line, r: 0.06 });
      K.text(s, [{ text: t, options: { bold: true, fontSize: 20, breakLine: true } }, { text: 'the instruction', options: { fontSize: 14 } }],
        { x, y, w: bw, h: 0.75, align: 'center', valign: 'middle' });
      K.text(s, by, { x: x - 0.2, y: y + 0.85, w: bw + 0.4, h: 0.4, fontSize: 16, color: P.muted, align: 'center' });
      if (i < 2) s.addShape(K.pres.shapes.LINE, { x: x + bw + 0.05, y: y + 0.375, w: gap - 0.1, h: 0, line: { color: P.muted, width: 2, endArrowType: 'triangle' } });
    });
    // the loop back from Execute to Fetch
    const x0 = a.x + bw / 2, x1 = a.x + 2 * (bw + gap) + bw / 2, yb = y + 1.55;
    s.addShape(K.pres.shapes.LINE, { x: x1, y: y + 1.3, w: 0, h: yb - y - 1.3 + 0.3, line: { color: P.muted, width: 2 } });
    s.addShape(K.pres.shapes.LINE, { x: x0, y: yb + 0.3, w: x1 - x0, h: 0, line: { color: P.muted, width: 2 } });
    s.addShape(K.pres.shapes.LINE, { x: x0, y: y + 1.3, w: 0, h: yb - y - 1.3 + 0.3, line: { color: P.muted, width: 2, beginArrowType: 'triangle' } });
    K.text(s, 'next instruction', { x: x0, y: yb + 0.35, w: x1 - x0, h: 0.4, fontSize: 16, color: P.muted, align: 'center' });
  },
  isys: [ISYS_CPU],
  notes: 'Teach from the card they have just read. Point along the cycle, saying the instruction every time: fetch the instruction from memory, the control unit decodes the '
    + 'instruction, execute the instruction (the ALU does any calculation), then round again for the next one. ISYS on CPU. Click 1: the trap.' });
// The four von Neumann registers the spec names, on two slides of two (Nick, 2026-12-13: all four, not two). Split by
// what they store, an address or data: the spec's "difference between storing data and an address".
const memRows = (s, mx, my, rh) => {
  K.text(s, 'Memory', { x: mx, y: my - 0.05, w: 2.3, h: 0.35, fontSize: 16, bold: true, color: P.muted, align: 'center' });
  [['11', 'instr. A'], ['12', 'instr. B'], ['13', 'instr. C']].forEach(([ad, v], i) => {
    const y = my + 0.35 + i * rh, on = ad === '12';
    K.box(s, { x: mx, y, w: 0.75, h: rh, fill: P.panel, line: on ? P.gold : P.line });
    K.text(s, ad, { x: mx, y, w: 0.75, h: rh, fontSize: 16, color: P.muted, align: 'center', valign: 'middle' });
    K.box(s, { x: mx + 0.75, y, w: 1.55, h: rh, fill: P.code, line: on ? P.gold : P.line });
    K.text(s, v, { x: mx + 0.75, y, w: 1.55, h: rh, fontFace: K.MONO, fontSize: 16, bold: on, align: 'center', valign: 'middle' });
  });
};
const reg = (s, x, y, name, val, label) => {
  K.text(s, name, { x, y, w: 1.0, h: 0.6, fontSize: 18, bold: true, valign: 'middle' });
  node(s, x + 1.0, y, 1.3, 0.6, val, { size: 18, line: P.gold });
  K.text(s, label, { x: x + 1.0, y: y + 0.62, w: 1.3, h: 0.35, fontSize: 16, color: P.muted, align: 'center' });
};
const arrow = (s, x, y, w, h) => s.addShape(K.pres.shapes.LINE, { x, y, w, h, line: { color: P.muted, width: 2, endArrowType: 'triangle' } });
X.knowSlide({ section: 'The CPU', title: 'Registers that store an address', mins: '11–12',
  card: { head: 'Registers that store an address', points: [
    'The ==program counter== stores the ==address of the next instruction==.',
    'The ==MAR== stores the ==address== of what to fetch.'] },
  trap: 'A purpose is what it ==stores==: "the PC fetches" scores nothing.', trapSrc: 'ER 2024/01 Q6b', trapClick: 1,
  draw: (s, a) => {
    // The PC holds 12; it is copied into the MAR; the MAR points at row 12 of memory.
    const mx = a.x + a.w - 2.4, my = a.y + 0.35, rh = 0.55;
    memRows(s, mx, my, rh);
    reg(s, a.x, my + 0.35, 'PC', '12', 'an address');
    reg(s, a.x, my + 1.7, 'MAR', '12', 'an address');
    arrow(s, a.x + 1.65, my + 1.33, 0, 0.36);                                  // PC → MAR: copied (below its label)
    arrow(s, a.x + 2.35, my + 2.0, mx - a.x - 2.4, -(2.0 - 0.35 - 1.5 * rh));  // MAR → row 12
  },
  isys: [ISYS_PC],
  notes: 'Point at the picture: the PC holds 12, an address: where the next instruction is. It is copied into the MAR, which '
    + 'points memory at row 12. Both hold an address, never the instruction itself. Click 1: the trap. ISYS on program counter.' });
X.knowSlide({ section: 'The CPU', title: 'Registers that store data', mins: '12–13',
  card: { head: 'Registers that store data', points: [
    'The ==MDR== stores the data fetched from memory.',
    'The ==accumulator== stores the ==result== of calculations.'] },
  trap: 'The ==MAR== holds an address, the ==MDR== holds data: don\'t swap them.', trapSrc: 'ER 2022/01 Q2', trapClick: 1,
  draw: (s, a) => {
    // Row 12's contents arrive in the MDR; the ALU's answer lands in the accumulator.
    const mx = a.x + a.w - 2.4, my = a.y + 0.35, rh = 0.55;
    memRows(s, mx, my, rh);
    reg(s, a.x, my + 0.35, 'MDR', 'instr. B', 'the data');
    arrow(s, mx - 0.05, my + 0.35 + 1.5 * rh, -(mx - a.x - 2.4), 0.3 + 0.3 - 1.5 * rh + 0.0001);  // row 12 → MDR
    node(s, mx + 0.4, my + 2.45, 1.5, 0.6, 'ALU: 5 + 3', { size: 16 });
    reg(s, a.x, my + 2.45, 'ACC', '8', 'the result');
    arrow(s, mx + 0.35, my + 2.75, -(mx + 0.35 - a.x - 2.4), 0);               // ALU → ACC
  },
  notes: 'Point at the picture: what was at address 12 (instruction B) arrives in the MDR: data, not an address. Then the ALU '
    + 'works out 5 + 3 and the 8 lands in the accumulator. Click 1: the trap: OCR\'s examiners saw students give the MAR '
    + 'where the PC was described, then the MDR for the MAR: one slip, two marks lost.' });
// The I do uses only what the cycle slide taught (the CU and the ALU), on a question the page doesn't ask.
X.marksSlide({ section: 'The CPU', title: 'How the marks go: two parts of the CPU', mins: '13–14',
  question: { stem: 'State the purpose of the control unit and of the ALU.', marks: 2 },
  lines: [
    { text: 'The control unit does the calculations.', ann: '✗', why: 'ALU' },
    { text: 'The control unit ==decodes the instructions==.', ann: '✓' },
    { text: 'The ALU ==does the calculations==.', ann: '✓' }],
  rule: 'One job each: the CU ==decodes==, the ALU ==calculates==.',
  notes: 'I do, a fresh question (not one on the page). The whole answer is there: read it aloud, say how many marks you think it gets and which words earn them. Then click by click, mark each line. '
    + 'Line 1 is the slip to break, from the trap: the control unit decodes; the ALU calculates. Last click: 2 / 2 and the rule.' });
X.boardsSlide({ section: 'The CPU', title: 'Which earns the MDR mark?', mins: '14–15',
  q: 'Which answer earns the mark for the purpose of the MDR?',
  opts: ['It fetches data from memory', 'It stores the data or instruction fetched from memory', 'It stores the address of the next instruction', 'It decodes the instruction'],
  a: 1, why: 'the MDR ==stores the data fetched==.',
  notes: 'Hinge: boards up together on 3, 2, 1. A is the trap from the card (an action). C is the PC. D is the CU. '
    + 'If more than a few miss it, reteach from the card before tab 1\'s exam questions.' });
X.taskSlide({ section: 'The CPU', tab: 'tab 1: the exam questions', time: '7 MIN', mins: '15–22',
  steps: [[1, 'You be the marker', 'mark Sam\'s answer, and name the scheme line'], [2, 'Exam questions', 'the cards fold away: answer from memory'], [3, 'Lost a mark?', '"You needed" shows the card']],
  note: 'One go counts for your exam mark.',
  notes: 'From memory: the cards fold away until their first go. Watch the Live view for who is stuck. Early finishers go on to tab 2\'s warm-up.' });
// The slip is from OCR's examiners' report (June 2024, J277/01 Q6(b)): the PC described as counting instructions or
// programs, or as an action. src is checked against examiner_report_tags.csv when the deck builds.
X.marksSlide({ section: 'The CPU', title: 'The mark most students drop', mins: '22–23', icon: 'feedback', by: 'Alex\'s answer',
  src: 'ER 2024/01 Q6b',
  question: { stem: 'State the purpose of the program counter (PC).', marks: 1 },
  lines: [
    { text: 'It counts the instructions.', ann: '✗', why: 'counts?' },
    { text: 'It ==stores the address of the next instruction==.', ann: '✓' }],
  ruleLead: 'For the mark: ', rule: 'it ==stores the address==. Not "counts", and not an action like "fetches".',
  notes: 'Stop the class: eyes on the board. Alex wrote line 1 first, then crossed it out and wrote line 2. OCR\'s June 2024 '
    + 'examiners\' report (Paper 1, Q6(b)) found many students thought the PC counts instructions or programs, or gave an action '
    + 'such as "fetches". If the Live view showed a different slip, swap it in (src: \'live\'). Then back to the page.' });

// ═══ Chunk 2 · CPU performance (23–38) ═══
X.taskSlide({ section: 'Performance', tab: 'tab 2: the warm-up', time: '4 MIN', mins: '23–27',
  steps: [[1, 'Warm-up', 'answer first, even if you\'re not sure'], [2, 'Check', 'then read the cards that open'], [3, 'Stop', 'when you see the cards: eyes on the board']],
  notes: 'Same routine as tab 1.' });
// Three separate ideas: one on screen at a time, each with its row of the picture (Nick, 2026-12-13: reveal, not split).
X.knowSlide({ section: 'Performance', title: 'Three things that make a CPU faster', mins: '27–29',
  card: { head: 'Three things that make a CPU faster', points: [
    'Higher ==clock speed==: ==more instructions== each second.',
    'Larger ==cache size==: more ==frequently used data==, faster than RAM.',
    'More ==cores==: instructions at the same time, if the program ==can be split==.'] },
  reveal: true,
  trap: 'Name it in full: ==clock speed, cache size, number of cores==.', trapSrc: 'ER 2024/01 Q6c', trapClick: 3,
  draw: (s, a) => {
    // Three rows, each arriving with its point: the number on a spec sheet.
    const rows = [['3.6 GHz', '= 3.6 billion cycles a second'], ['16 MB cache', ''], ['8 cores', '']];
    rows.forEach(([big, small], i) => a.at(i, () => {
      const y = a.y + 0.2 + i * 1.12;
      node(s, a.x + 0.1, y, 2.1, 0.8, big, { size: 20, color: P.gold });
      if (small) K.text(s, small, { x: a.x + 2.35, y, w: a.w - 2.4, h: 0.8, fontSize: 17, color: P.muted, valign: 'middle' });
    }));
  },
  notes: 'Teach from the card, one point at a time; point at its row: the number on a spec sheet, then what it means. Check each '
    + 'before the next click ("What does a higher clock speed let the CPU do?"). Click 1: cache. Click 2: cores; say aloud that a '
    + 'program that can\'t be split runs on one core, so more cores don\'t help it. Click 3: the trap: "clock", "cache" or '
    + '"cores" alone scores nothing.' });
// You mark it (the I do was the CU and ALU slide). Scores vary across the deck: this one 1 / 2, the right CPU 0 / 2.
X.markItSlide({ section: 'Performance', title: 'You mark it: clock speed', mins: '29–31', by: 'Sam\'s answer',
  question: { stem: 'Explain how a higher clock speed can improve the performance of a CPU.', marks: 2 },
  lines: [
    { text: 'A higher clock speed makes the CPU faster…', ann: 'NE', why: 'how?' },
    { text: '…so it can ==process more instructions each second==.', ann: '✓' }],
  rule: 'The ==change==, then ==what it lets the CPU do==.',
  notes: 'You do, a fresh question: boards up on 3, 2, 1 with the mark AND the words. Click 1: 1 / 2. Anyone with 2: which words '
    + 'did you credit in line 1? "Faster" says nothing the question didn\'t. Ask: what would earn the missing mark? (more '
    + 'fetch-execute cycles each second.) Click 2: the rule.' });
X.boardsSlide({ section: 'Performance', title: 'Which upgrade helps?', mins: '31–32',
  q: 'A program can\'t be split between cores. Which upgrade is most likely to make it run faster?',
  opts: ['Two cores instead of one', 'Four cores instead of two', 'A higher clock speed', 'More cores and the same cache'],
  a: 2, why: 'more cores only help a program that ==can be split==.',
  notes: 'Hinge, a fresh example. A, B and D are all "more cores": no help to a program that can\'t be split. Anyone who chose them: '
    + 'back to the card\'s third point before the exam questions.' });
X.taskSlide({ section: 'Performance', tab: 'tab 2: the exam questions', time: '6 MIN', mins: '32–38',
  steps: [[1, 'Exam questions', 'the laptops: two Explain questions'], [2, 'Check', 'one go counts for your exam mark'], [3, 'Lost a mark?', '"You needed" shows the card']],
  notes: 'Watch q4(b) on the Live view: Laptop A is slower in clock speed, so the marks are for its cores and cache.' });

// ═══ Chunk 3 · Embedded systems (38–49) ═══
X.taskSlide({ section: 'Embedded', tab: 'tab 3: the warm-up', time: '3 MIN', mins: '38–41',
  steps: [[1, 'Warm-up', 'answer first, even if you\'re not sure'], [2, 'Check', 'then read the cards that open'], [3, 'Stop', 'when you see the cards: eyes on the board']],
  notes: 'Same routine.' });
X.knowSlide({ section: 'Embedded', title: 'Embedded systems', mins: '41–43',
  card: { head: 'Embedded systems', points: [
    'An ==embedded system== is a ==computer inside a device==.',
    'It has a ==dedicated purpose==, and its program is ==hard to change==.'] },
  trap: 'A ==laptop or PC is not== embedded: it runs many programs.', trapSrc: 'ours', trapClick: 1,
  draw: (s, a) => {
    // A washing machine with its chip inside.
    const x = a.x + 0.6, y = a.y + 0.1, w = a.w - 1.2, h = 2.95;
    K.box(s, { x, y, w, h, fill: P.panel, line: P.muted, r: 0.1 });
    K.text(s, 'Washing machine', { x, y: y + 0.1, w, h: 0.4, fontSize: 18, bold: true, align: 'center' });
    s.addShape(K.pres.shapes.OVAL, { x: x + w / 2 - 0.8, y: y + 0.6, w: 1.6, h: 1.6, fill: { color: P.code }, line: { color: P.muted, width: 2 } });
    node(s, x + w - 1.35, y + 2.2, 1.15, 0.55, 'chip', { size: 16, line: P.gold, color: P.gold });
  },
  isys: [ISYS_EMB],
  notes: 'Teach from the card; say the examples aloud (washing machine, sat nav, cruise control). Point at the chip: the computer is inside the machine and does one job. ROM: the program comes built '
    + 'in, so you can\'t install apps on a washing machine. Click 1: the trap. ISYS on embedded system.' });
X.boardsSlide({ section: 'Embedded', title: 'Which one is embedded?', mins: '43–44',
  q: 'Which of these contains an embedded system?',
  opts: ['A school\'s desktop PC', 'A laptop used for homework', 'A tablet that runs many apps', 'A microwave oven'],
  a: 3, why: 'the ==microwave==: a computer inside, for one job.',
  notes: 'Hinge, fresh examples (none on the page). The tablet is the one to discuss: it runs many programs, so it is general-purpose.' });
X.taskSlide({ section: 'Embedded', tab: 'tab 3: the exam questions', time: '5 MIN', mins: '44–49',
  steps: [[1, 'Exam questions', 'the office coffee machine'], [2, 'Check', 'one go counts for your exam mark'], [3, 'Lost a mark?', '"You needed" shows the card']],
  notes: 'q5(b) asks for other devices: an amber NR means the page is asking the examiner AI; it answers in a few seconds.' });

// ═══ Put it together (49–56) ═══
// You mark it, on a fresh device (the page's question is the coffee machine): a 0 that sounds good, then the full answer
// modelled aloud after the reveal.
X.markItSlide({ section: 'Put it together', title: 'You mark it: the right CPU', mins: '49–51', by: 'Sam\'s answer',
  question: { stem: 'A smart doorbell\'s CPU has one core. Explain why it does not need more cores.', marks: 2 },
  lines: [
    { text: 'The doorbell is an embedded system…', ann: 'NE', why: 'so?' },
    { text: '…so it doesn\'t need a powerful, fast CPU.', ann: 'NE', why: 'why not?' }],
  rule: 'Name the ==one dedicated job==, then ==why that needs no more cores==.',
  notes: 'You do. This question needs two pools: embedded systems (one dedicated job) and CPU performance (cores). Boards up on '
    + '3, 2, 1 with the mark AND the words. Click 1: 0 / 2: it sounds right but only repeats the question. Then model the full '
    + 'answer aloud: it only does one dedicated job (1), with a short, simple program, so one core is fast enough (1). Click 2: the rule.' });
X.taskSlide({ section: 'Put it together', tab: 'tab 4: Put it together', time: '5 MIN', mins: '51–56',
  steps: [[1, 'Warm-up', 'match each fact to its reason'], [2, 'Exam question', 'Explain [4]: two reasons, each with why'], [3, '★ Challenge', 'the fetch stage, register by register']],
  notes: 'Early finishers: the Spec check tab, then ★ Exam Rush (it opens when every question is done).' });

// 56–60 · Plenary
X.plenary({ lesson: LESSON, mins: '56–60',
  tasks: ['State the purpose of the program counter. [1]', 'Explain why more cores may not make a program run faster. [2]'],
  answers: ['It ==stores the address of the next instruction==.', '==Some programs can\'t be split== between cores, ==so they run on one core== only.'],
  notes: 'Boards, then click for each answer in exam words. Then the Spec check tab: reds go on their revision list.' });

K.write(process.env.DECK_OUT || path.join(__dirname, 'L1_Systems_Architecture.pptx'));
