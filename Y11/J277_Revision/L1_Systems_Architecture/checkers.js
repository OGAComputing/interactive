// J277 revision, 1.1 Systems architecture: the chunks, questions and mark schemes (data only).
// The page is drawn by ../exam-room.js and marked by ../exam-room-marking.js; every kind's data is
// documented in _templates/J277_Revision_checkers.js. Content from the Question-Engine organiser
// knowledge/ocr-j277/1-1-systems-architecture.organiser.yaml; mark points modelled on OCR's own mark
// schemes (J277/01 sample Q1, Q3; 2022 Q2; 2023 Q7; 2024 Q6, Q7a; 2025 Q6c), in our own words, read with
// _teacher/j277-mark-schemes/ms_format.py. Each open part names the scheme it follows (src), keeps its
// **bold** words (key rules) and says whether the scheme is an open "e.g." list or a closed one.
//
// ISYS phrases (Nick, 2026-12-13), worded the same on the cards and in the deck:
//   CPU … fetches, decodes, executes instructions · Program counter … address of next instruction ·
//   Embedded system … computer inside a device

export const PAPER = { code: 'J277/01', area: '1.1', title: 'Systems architecture', spec: '1.1.1–1.1.3' };

export const SPEC = {
  purpose: 'The purpose of the CPU: the fetch-execute cycle',
  components: 'CPU components: ALU, CU, cache, registers',
  vonneumann: 'Von Neumann registers: PC, MAR, MDR, accumulator',
  performance: 'CPU performance: clock speed, cache size, number of cores',
  embedded: 'Embedded systems: purpose and characteristics',
  examples: 'Examples of embedded systems',
};

export const UNLOCK = {};

export const GLOSSARY = [
  ['CPU', 'Central Processing Unit: fetches, decodes and executes instructions.'],
  ['ALU', 'Arithmetic Logic Unit: the part of the CPU that does maths and logic calculations.'],
  ['control unit', 'The part of the CPU that decodes instructions and sends signals to control the other parts.'],
  ['register', 'A very small, fast store in the CPU that holds the data, instructions and addresses in use.'],
  ['cache', 'High-speed memory that stores instructions and data the CPU has used recently or often.'],
  ['MAR', 'Memory Address Register: holds the address of the data or instruction to be fetched or stored.'],
  ['MDR', 'Memory Data Register: holds the data or instruction fetched from, or going to, memory.'],
  ['accumulator', 'A register that holds the result of ALU calculations.'],
  ['clock speed', 'The number of fetch-execute cycles a CPU can carry out each second.'],
  ['core', 'A single processor inside a CPU.'],
  ['embedded system', 'A computer inside a device: built into a larger device to do a dedicated job.'],
  ['microprocessor', 'A small processor built on a single chip.'],
  ['von Neumann architecture', 'A computer design where data and instructions are stored together in the same memory, and the CPU uses registers such as the PC, MAR, MDR and accumulator.'],
];

// Exam Rush extras: quick-fire 1-mark items from the organiser.
export const RUSH = [
  { spec: 'purpose', q: 'Fetches, decodes and executes instructions.', lead: 'Which part of the computer?', a: 'CPU', wrong: ['RAM', 'Hard drive', 'Cache'] },
  { spec: 'purpose', q: 'The three stages the CPU repeats, in order.', lead: 'Which order?', a: 'Fetch, decode, execute', wrong: ['Decode, fetch, execute', 'Fetch, execute, decode', 'Execute, fetch, decode'] },
  { spec: 'components', q: 'Carries out the arithmetic and logical calculations.', lead: 'Which part of the CPU?', a: 'ALU', wrong: ['Control unit', 'Cache', 'Program counter'] },
  { spec: 'components', q: 'Decodes instructions and sends control signals to the other parts.', lead: 'Which part of the CPU?', a: 'Control unit', wrong: ['ALU', 'Accumulator', 'MDR'] },
  { spec: 'components', q: 'Very small, fast stores inside the CPU that hold the data and addresses in use.', lead: 'What are they?', a: 'Registers', wrong: ['Cache', 'RAM', 'Cores'] },
  { spec: 'components', q: 'High-speed memory holding data and instructions used often or recently.', lead: 'What is it?', a: 'Cache', wrong: ['Registers', 'ROM', 'Virtual memory'] },
  { spec: 'vonneumann', q: 'Holds the address of the next instruction.', lead: 'Which register?', a: 'Program counter', wrong: ['MDR', 'Accumulator', 'MAR'] },
  { spec: 'vonneumann', q: 'Holds the data or instruction fetched from memory.', lead: 'Which register?', a: 'MDR', wrong: ['MAR', 'Program counter', 'Accumulator'] },
  { spec: 'vonneumann', q: 'Holds the address of the data or instruction to be fetched.', lead: 'Which register?', a: 'MAR', wrong: ['MDR', 'Accumulator', 'ALU'] },
  { spec: 'vonneumann', q: 'Holds the result of the ALU\'s calculations.', lead: 'Which register?', a: 'Accumulator', wrong: ['Program counter', 'MAR', 'Cache'] },
  { spec: 'vonneumann', q: 'Each fetch, the program counter…', lead: 'Finish the sentence', a: '…goes up by one (is incremented)', wrong: ['…is copied into the ALU', '…is reset back to zero', '…stores the fetched data'] },
  { spec: 'performance', q: 'A clock speed of 3 GHz means…', lead: 'Finish the sentence', a: '…3 billion cycles each second', wrong: ['…3 million cycles each second', '…3 thousand cycles each second', '…3 cycles each nanosecond'] },
  { spec: 'performance', q: 'A quad-core processor has…', lead: 'How many cores?', a: 'Four', wrong: ['Two', 'Eight', 'Six'] },
  { spec: 'performance', q: 'Several cores each executing a separate instruction at the same time.', lead: 'What is this called?', a: 'Parallel processing', wrong: ['Multitasking', 'Overclocking', 'Caching'] },
  { spec: 'performance', q: 'More cores don\'t always make a computer faster, because…', lead: 'Finish the sentence', a: '…some programs can\'t be split between cores', wrong: ['…cores share one clock speed', '…cores need more cache to start', '…each core has fewer registers'] },
  { spec: 'performance', q: 'Data can be fetched from cache faster than from…', lead: 'Finish the sentence', a: '…RAM', wrong: ['…registers', '…the ALU', '…the accumulator'] },
  { spec: 'embedded', q: 'A computer inside a device, with one dedicated job.', lead: 'What is it?', a: 'Embedded system', wrong: ['General-purpose computer', 'Server', 'Peripheral'] },
  { spec: 'embedded', q: 'An embedded system\'s program is usually kept in…', lead: 'Finish the sentence', a: '…ROM, so it is there at start-up', wrong: ['…RAM, so it can change often', '…cache, so it runs faster', '…the cloud, so it is backed up'] },
  { spec: 'embedded', q: 'A small processor on a single chip, dedicated to one task.', lead: 'What is it?', a: 'Microprocessor', wrong: ['Accumulator', 'Server', 'Register'] },
  { spec: 'examples', q: 'Which of these is NOT usually an embedded system?', lead: 'Pick one', a: 'A desktop PC', wrong: ['A washing machine', 'A car\'s cruise control', 'A smart watch'] },
  { spec: 'examples', q: 'Which of these contains an embedded system?', lead: 'Pick one', a: 'A dishwasher', wrong: ['A laptop', 'A desktop PC', 'A games PC'] },
];

const LAPTOPS = `<p>A student is choosing between two laptops.</p>
  <table class="xr-table"><thead><tr><th></th><th>Laptop A</th><th>Laptop B</th></tr></thead><tbody>
  <tr><th>Clock speed</th><td>2.4 GHz</td><td>3.6 GHz</td></tr>
  <tr><th>Number of cores</th><td>8</td><td>2</td></tr>
  <tr><th>Cache size</th><td>16 MB</td><td>4 MB</td></tr></tbody></table>`;

const COFFEE = `<p>An office has a coffee machine with a touch screen. Staff choose a drink, and the machine
  heats the water, grinds the beans and pours the drink by itself.</p>`;

export const CHUNKS = [
  // ── 1. The CPU and its registers ─────────────────────────────────────────────────
  {
    id: 'cpu', title: 'The CPU and registers',
    warmup: [
      {
        id: 'w1a', label: '', kind: 'gaps', spec: ['purpose', 'components'], feeds: ['q1a', 'q2a', 'q2c'],
        stem: 'Complete the description of the fetch-execute cycle, using the words in the box. Not all words are used.',
        bank: ['fetched', 'decodes', 'executed', 'control unit', 'ALU', 'cache', 'stored', 'printed'],
        text: 'An instruction is [[fetched]] from memory. Inside the CPU, the [[control unit]] works out what it means: it [[decodes]] the instruction. Next it is [[executed]]: any calculations are done by the [[ALU]]. Data and instructions used often are kept in [[cache]], which is faster to reach than RAM.',
        card: {
          title: 'The CPU and the fetch-execute cycle',
          body: `<p>The <b>CPU</b> <mark>fetches, decodes, executes instructions</mark>, over and over: the <b>fetch-execute cycle</b>. Say <i>the instruction</i> at every stage: each mark in the scheme names it.</p>
            <ul><li><b>Fetch</b>: the instruction is <mark>fetched from memory (RAM)</mark>.</li>
            <li><b>Decode</b>: the <b>control unit</b> <mark>decodes</mark> the instruction, to work out what it means.</li>
            <li><b>Execute</b>: the instruction is <mark>carried out</mark>; the <b>ALU</b> does any <mark>arithmetic and logical calculations</mark>.</li></ul>
            <p>The <b>control unit</b> also <mark>sends signals to coordinate / synchronise</mark> the other parts. <b>Cache</b> is <mark>high-speed memory for frequently used data and instructions</mark>.</p>`,
          trap: 'The control unit does <b>not</b> execute the instructions or "do" the fetch-execute cycle: it <b>decodes</b> them and <b>controls / coordinates</b> the other parts. "It sends signals" alone is not enough: say what the signals do.',
          trapSrc: 'ER 2022/01 Q2',
        },
      },
      {
        id: 'w1b', label: '', kind: 'pairs', spec: 'vonneumann', feeds: ['q1a', 'q2a', 'q2b'], pick: 'Pick a purpose',
        stem: 'Match each register to its purpose.',
        pairs: [
          { point: 'Program counter (PC)', reason: 'Stores the address of the next instruction' },
          { point: 'Memory address register (MAR)', reason: 'Stores the address of the data or instruction to be fetched' },
          { point: 'Memory data register (MDR)', reason: 'Stores the data or instruction fetched from memory' },
          { point: 'Accumulator (ACC)', reason: 'Stores the result of the ALU\'s calculations' },
        ],
        decoys: ['Fetches the next instruction from memory', 'Decodes the instruction in the CPU'],
        card: {
          title: 'The von Neumann registers',
          body: `<ul><li><b>Program counter (PC)</b>: <mark>stores the address of the next instruction</mark>; it goes up by one each cycle.</li>
            <li><b>MAR</b>: <mark>stores the address</mark> of the data or instruction to be fetched (or where data is to be stored).</li>
            <li><b>MDR</b>: <mark>stores the data or instruction</mark> fetched from memory (or waiting to be written to it).</li>
            <li><b>Accumulator</b>: <mark>stores the result</mark> of the ALU's calculations.</li></ul>`,
          trap: 'A register\'s purpose is what it <b>stores</b>. The PC does <b>not</b> count the instructions or the programs run, and "the PC fetches the next instruction" is an action, not a purpose.',
          trapSrc: 'ER 2024/01 Q6b',
        },
      },
    ],
    questions: [
      {
        id: 'q1', style: 'technique', title: 'You be the marker',
        parts: [
          {
            id: 'q1a', label: '', kind: 'marker', spec: ['vonneumann', 'components'], by: 'Sam',
            q: 'State the purpose of the program counter (PC), the memory address register (MAR) and the control unit (CU). [3]',
            scheme: [
              'PC: <b>stores</b> the <b>address</b> of the <b>current/next</b> instruction to be fetched.',
              'MAR: <b>stores</b> the <b>address</b> of the data/instruction to be fetched // where data is to be stored.',
              'CU: (sends signals to) <b>synchronise / control / coordinate</b> the hardware/F-E cycle // <b>decodes</b> instructions.',
              'Careful that the purpose is not an action such as fetches, takes, retrieves.',
              'CU "sends signals to components" is not enough: it isn\'t saying what the signal\'s purpose is.',
            ],
            // Sam's own words, not the scheme's (Nick, 2026-12-13): a mark is earned by the scheme's bold words being there.
            answer: 'The PC fetches the next instruction from memory. The MAR stores the address of where the data is in memory. The CU decodes what it receives from the CPU.',
            mps: [
              { id: 'pc', text: 'PC: "fetches the next instruction from memory"', line: [4, 1] },
              { id: 'mar', text: 'MAR: "stores the address of where the data is in memory"', line: 2 },
              { id: 'cu', text: 'CU: "decodes what it receives from the CPU"', line: 3 },
            ],
            award: ['mar', 'cu'],
            why: {
              pc: 'No mark (line 4). Fetching is an action, not a purpose: the PC <b>stores the address</b> of the next instruction.',
              mar: 'Mark (line 2). Not the scheme\'s words, but its bold ones are there: the MAR <b>stores</b> an <b>address</b> (where the data is).',
              cu: 'Mark (line 3). The rest is muddled (the CU is part of the CPU), but the bold word <b>decodes</b> is there, and that is what earns the mark. "Sends signals to the other components" would not have scored (line 5): it doesn\'t say what the signals do.',
            },
          },
        ],
      },
      {
        id: 'q2', style: 'exam', title: 'Inside the CPU',
        context: '<p>A computer is built with the von Neumann architecture.</p>',
        parts: [
          {
            id: 'q2a', label: '(a)', kind: 'table', spec: ['components', 'vonneumann'],
            stem: 'Complete the table by identifying the CPU component or register for each description.',
            head: ['Description', 'Component or register'],
            rows: [
              ['Performs the mathematical and logical calculations', { a: 'ALU|arithmetic logic unit|an ALU|the ALU|arithmetic and logic unit' }],
              ['Decodes instructions and sends signals to control the other parts of the CPU', { a: 'CU|control unit|the control unit|the CU' }],
              ['Stores the result of calculations from the ALU', { a: 'accumulator|ACC|the accumulator' }],
              ['Stores the data or instruction fetched from memory', { a: 'MDR|memory data register|the MDR|memory buffer register' }],
            ],
          },
          {
            id: 'q2b', label: '(b)', kind: 'short', spec: 'vonneumann', lines: 2, src: '2024/01 Q6(b); 2025/01 Q6(c)',
            open: false, // closed: "1 mark for naming register, 1 for matching purpose" (the registers are given here)
            stem: 'State the purpose of each register.',
            boxes: [{ label: 'Program counter (PC)', only: ['pc'] }, { label: 'Memory data register (MDR)', only: ['mdr'] }],
            mps: [
              { id: 'pc', text: '**Stores** the **address** of the **current/next** instruction to be fetched // **stores** the **address** of the instruction for the **current/next** FE **cycle**',
                accept: ['stor/hold/keep/contain/point/record address next/current/following', 'address next/current/following instruction', 'point/points next/current instruction'],
                key: ['stor/hold/keep/contain/point/record/has/where', 'address/location/where/point/points/pointer', 'next/current/following/to_be_fetched/about_to'] },
              { id: 'mdr', text: '**Stores** the **data/instruction** fetched from memory // **stores data/instruction** to be stored in memory // stores the **data/instruction** located in the **memory** location in the **MAR**',
                accept: ['stor/hold/keep/contain data/instruction fetch/from/memory/ram/written/write/sent/going/mar', 'data/instruction fetched/read from memory/ram'],
                key: ['stor/hold/keep/contain/has', 'data/instruction'] },
            ],
            refuse: [
              { m: 'fetch/fetches/take/takes/retriev/get/gets/collect', src: '2024/01 Q6(b): "Careful that the purpose is not an action such as fetches, takes, retrieves"', why: 'That is an action, not a purpose: say what the register stores, e.g. "stores the address of…".' },
              // OCR's 2024 examiners' report (Q6(b)) names this misconception; not a scheme line, so it is ours.
              { m: 'count/counts/counting/how_many/number_of_programs/number_of_instructions', src: 'ours', why: 'The PC doesn\'t count instructions or programs: it stores the address of the next instruction.' },
              { m: 'address', src: 'ours', why: 'Which address? Say what it stores the address of, e.g. the next instruction.' },
            ],
          },
          {
            id: 'q2c', label: '(c)', kind: 'short', spec: 'purpose', boxes: 1, perBox: 2, lines: 4, src: '2024/01 Q6(a); J277/01 sample Q1(d)',
            open: false, // closed: "1 mark each" (2024), "1 mark … for each correct answer" (sample)
            stem: 'Describe what happens during the fetch-execute cycle.',
            mps: [
              { id: 'fetch', text: '**Data/instructions** are fetched from **memory/RAM/primary storage**', accept: ['fetch/fetched/get/taken/copied/retriev memory/ram/primary/main', 'instruction/data fetch/fetched'],
                key: ['data/instruction/instructions', 'memory/ram/primary/main/fetch'] },
              { id: 'regs', text: '**Data/instructions** are stored using the registers // **correct example** of a register storing address/data', accept: ['=mar/=mdr/program_counter/=pc/register/registers/accumulator'],
                key: ['=mar/=mdr/program_counter/=pc/register/registers/accumulator'] },
              { id: 'decode', text: '**Data/instructions** are decoded // split into opcode and operand', accept: ['decod', 'opcode/operand'], key: ['decod/opcode/operand'] },
              { id: 'exec', text: '**Data/instructions** are **executed/processed** // the CPU carries it out', accept: ['execut/carried_out/carries_out/carry_out/run/performed/processed'],
                key: ['execut/carri/carry/run/perform/process'] },
              { id: 'alu', text: '**ALU** performs the logical/arithmetic calculations', accept: ['=alu', 'arithmetic logic'], key: ['=alu/arithmetic'] },
              { id: 'pcinc', text: 'The program counter is incremented', accept: ['program_counter/=pc increment/increase/add/plus/goes_up/up_by/next'] },
              { id: 'repeat', text: 'The process is repeated', accept: ['repeat/again/loop/over_and_over/continu/cycle_starts'] },
            ],
            refuse: [{ m: 'process/processes/processing', src: 'ours', why: 'Say what happens to the instruction: it is fetched, decoded, then executed.' }],
          },
        ],
      },
    ],
  },

  // ── 2. CPU performance ───────────────────────────────────────────────────────────
  {
    id: 'perf', title: 'CPU performance',
    warmup: [
      {
        id: 'w2a', label: '', kind: 'gaps', spec: 'performance', feeds: ['q3a', 'q4a', 'q4b'],
        stem: 'Complete the description of CPU performance, using the words in the box. Not all words are used.',
        bank: ['billion', 'million', 'higher', 'lower', 'four', 'eight', 'cache', 'RAM'],
        text: 'A clock speed of 3 GHz means 3 [[billion]] fetch-execute cycles each second, and the [[higher]] the clock speed, the more instructions are processed each second. A quad-core processor has [[four]] cores. A larger [[cache]] holds more of the data used often, so the CPU waits less for [[RAM]].',
        card: {
          title: 'Three things that make a CPU faster',
          body: `<ul><li><b>Clock speed</b>: <mark>the number of fetch-execute cycles each second</mark> (3 GHz = 3 billion). Higher → <mark>more instructions processed each second</mark>.</li>
            <li><b>Cache size</b>: more cache → <mark>more frequently used data/instructions</mark> kept close to the CPU, <mark>faster to reach than RAM</mark>.</li>
            <li><b>Number of cores</b>: each core is a processor, so more cores → <mark>more instructions processed at the same time</mark> (parallel processing). But <mark>some programs can't be split between cores</mark>.</li></ul>`,
          trap: '"Clock", "cache", "speed" or "cores" on its own is not enough (NE): say <i>clock speed</i>, <i>cache size</i>, <i>number of cores</i>.',
          trapSrc: 'ER 2024/01 Q6c',
        },
      },
      {
        id: 'w2b', label: '', kind: 'pairs', spec: 'performance', feeds: ['q4a', 'q4b'], pick: 'Pick a reason',
        stem: 'Match each change to the reason it can make a CPU faster.',
        pairs: [
          { point: 'A higher clock speed…', reason: '…so more fetch-execute cycles happen each second.' },
          { point: 'A larger cache…', reason: '…so more data is fetched from cache instead of slower RAM.' },
          { point: 'More cores…', reason: '…so several instructions can be processed at the same time.' },
        ],
        decoys: ['…so the program counter can hold more addresses.', '…so the computer has more RAM to store files.'],
        card: {
          title: 'Point, then reason',
          body: `<p>An Explain question wants the characteristic, then <mark>how it changes performance</mark>:</p>
            <ul><li>larger cache <mark>so frequently used data is fetched faster than from RAM</mark></li>
            <li>more cores <mark>so more instructions are processed at the same time</mark></li></ul>`,
          trap: '"It\'s faster" is not a reason: say <i>what</i> happens faster, or more often.',
          trapSrc: 'ER 2022/01 overview',
        },
      },
    ],
    questions: [
      {
        id: 'q3', style: 'exam', title: 'CPU characteristics',
        parts: [
          {
            id: 'q3a', label: '', kind: 'short', spec: 'performance', boxes: 3, lines: 1, src: '2024/01 Q6(c)',
            open: false, // closed: "1 mark each to max 3"
            stem: 'Identify <b>three</b> characteristics of a CPU that affect its performance.',
            mps: [
              { id: 'clock', text: 'Clock speed', accept: ['clock speed/rate/frequency', 'ghz/hertz/=hz'] },
              { id: 'cache', text: 'Cache size', accept: ['cache size/amount/capacity/memory/bigger/larger/more/much', 'size/amount/more cache'] },
              { id: 'cores', text: 'Number of cores', accept: ['number/amount/how_many/more cores/core', 'cores number/amount', 'dual/quad/octa/multi core', '=multicore'] },
            ],
            refuse: [
              { m: 'clock/cache/speed/core/cores', ann: 'NE', src: '2024/01 Q6(c): "\'clock\' \'cache\' \'speed\' \'cores\' on its own is NE"', why: 'On its own that is not enough: say clock speed, cache size or number of cores.' },
            ],
          },
        ],
      },
      {
        id: 'q4', style: 'exam', title: 'Choosing a laptop', context: LAPTOPS,
        parts: [
          {
            id: 'q4a', label: '(a)', kind: 'explain', spec: 'performance', boxes: 1, per: 2, lines: 3, src: 'J277/01 sample Q1(c)',
            open: false, // closed: "1 mark … for each correct identification and 1 mark … for the associated explanation"
            stem: 'Laptop A has a larger cache than Laptop B. Explain why a larger cache can improve a CPU\'s performance.',
            needExp: 'Good point. Now say why that helps: compare cache with RAM, or say what it does for the CPU.',
            mps: [
              { id: 'fast', text: 'Data is transferred faster // faster to transfer to and from cache…', accept: ['fast/quick/quicker/speed transfer/access/fetch/reach/get/read/retriev/data', 'cache fast/quick/quicker'],
                exp: [{ text: '…than transferring to and from RAM // …which makes the CPU more efficient', accept: ['=ram/main_memory/primary/memory than/instead/slower', 'efficien/less_time_waiting/wait_less/waits_less/fewer_trips'] }] },
              { id: 'more', text: 'More frequently used data/instructions can be stored (in cache)…', accept: ['more/larger/bigger data/instruction/stor/hold/fit', 'frequent/often/recent/commonly'],
                exp: [{ text: '…so fewer have to be fetched from slower RAM', accept: ['less/fewer/not ram/main_memory/memory', 'ram/main_memory slow/slower'] }] },
            ],
            refuse: [{ m: 'fast/speed/quick/better', src: 'ours', why: 'Say what is faster: data is fetched faster from cache than from RAM.' }],
          },
          {
            id: 'q4b', label: '(b)', kind: 'explain', spec: 'performance', boxes: 1, per: 2, lines: 3, src: 'J277/01 sample Q1(a), with our own expansions',
            open: false, // the two laptops differ only in their cores and cache: the answer is one of those
            stem: 'Laptop A has a lower clock speed than Laptop B. Explain why Laptop A could still run some programs faster.',
            needExp: 'Good point. Now say how that makes it faster, e.g. "…so more instructions are processed at the same time".',
            mps: [
              { id: 'cores', text: 'It has more cores…', accept: ['more/eight/=8/extra/greater/higher core/cores', 'core/cores more/eight/=8', 'number/amount/=no core/cores'],
                exp: [{ text: '…so more instructions can be processed at the same time // the program can be split between cores (parallel processing)', accept: ['same_time/at_once/simultaneous/parallel/together', 'split/divid/shar/spread program/task/work/process/instruction/between', 'multitask/more_than_one_task/several_tasks'] }] },
              { id: 'cache', text: 'It has a larger cache…', accept: ['larger/bigger/more/16 cache', 'cache larger/bigger/more/16', 'cache size/sizes/=mb'],
                exp: [{ text: '…so more frequently used data is fetched faster than from RAM', accept: ['ram/main_memory/memory', 'frequent/often/recent', 'fast/quick/less_time/wait'] }] },
            ],
            refuse: [{ m: 'clock/ghz', src: 'ours', why: 'Laptop A\'s clock speed is lower: look at what else is different in the table.' }],
          },
        ],
      },
    ],
  },

  // ── 3. Embedded systems ──────────────────────────────────────────────────────────
  {
    id: 'emb', title: 'Embedded systems',
    warmup: [
      {
        id: 'w3a', label: '', kind: 'grid', spec: ['embedded', 'examples'], feeds: ['q5b'],
        stem: 'Tick (✓) one box in each row to show whether each one is an embedded system or a general-purpose computer.',
        cols: ['Embedded system', 'General-purpose computer'],
        rows: [
          { id: 'w3a1', text: 'The controller in a washing machine', a: 0 },
          { id: 'w3a2', text: 'A laptop used for homework and games', a: 1 },
          { id: 'w3a3', text: 'The cruise control in a car', a: 0 },
          { id: 'w3a4', text: 'A desktop PC in an office', a: 1 },
        ],
        card: {
          title: 'Embedded system or general-purpose?',
          body: `<p>An <b>embedded system</b> is a <mark>computer inside a device</mark>: built into a larger device or machine to do a <mark>dedicated job</mark>.
            Examples: <mark>washing machines, dishwashers, smart watches, mobile phones, sat navs, cruise control, engine management</mark>, manufacturing equipment.</p>
            <p>A <b>general-purpose computer</b> (laptop, desktop PC) has general hardware and <mark>runs many different programs</mark>.</p>`,
          trap: 'A laptop or PC is <b>not</b> an embedded system: it isn\'t inside another device, and it does many jobs. Being controlled from a phone app doesn\'t make a device embedded either.',
          trapSrc: 'ER 2026/01 Q7b',
        },
      },
      {
        id: 'w3b', label: '', kind: 'tick', spec: 'embedded', feeds: ['q5a'],
        stem: 'Tick (✓) <b>two</b> boxes to identify two characteristics of an embedded system.',
        opts: [
          ['dedicated', 'It has a dedicated purpose, doing only one or a few tasks'],
          ['rom', 'Its program is kept in ROM and is hard to change'],
          ['many', 'It can install and run many different programs'],
          ['keyboard', 'It always has a keyboard, mouse and monitor'],
          ['upgrade', 'Its hardware is easy to upgrade and replace'],
        ],
        a: ['dedicated', 'rom'],
        card: {
          title: 'What makes it embedded',
          body: `<ul><li>It has a <mark>dedicated / specific purpose</mark>: it only does one or a few tasks.</li>
            <li>It is <mark>built into a larger device</mark>.</li>
            <li>It has <mark>dedicated hardware, such as sensors</mark>, and a <mark>microprocessor</mark>.</li>
            <li>Its software is <mark>built in (firmware, in ROM)</mark>, so its function is <mark>hard to change or update</mark>.</li>
            <li>It is often a <mark>control system</mark> that is <mark>automated</mark> (works by itself).</li></ul>`,
          trap: '"Single purpose" is only one point. For a second mark give another characteristic: built into a larger device, or dedicated hardware such as its sensors. "It\'s small" or "it\'s simple" earns nothing.',
          trapSrc: 'ER 2024/01 Q7a',
        },
      },
    ],
    questions: [
      {
        id: 'q5', style: 'exam', title: 'The coffee machine', context: COFFEE,
        parts: [
          {
            id: 'q5a', label: '(a)', kind: 'short', spec: 'embedded', boxes: 2, lines: 2, src: '2024/01 Q7(a)',
            open: false, // closed: "1 mark each to max 3" (no e.g.)
            stem: 'Give <b>two</b> reasons why the coffee machine\'s control system is an embedded system.',
            mps: [
              { id: 'purpose', text: 'Has a specific purpose // it only performs one/limited task // dedicated to making drinks', accept: ['specific/dedicated/single/one/limited/few/only purpose/task/job/function/thing', 'only make/makes/making drink/drinks/coffee', 'one/single/specific/dedicated job/task/purpose/function'] },
              { id: 'built', text: 'Built within a larger device / the machine', accept: ['built/inside/within/part_of/embedded machine/device/larger/bigger', 'inside/in the coffee/machine'] },
              { id: 'hardware', text: '**Dedicated** / specific / its own hardware / sensors', accept: ['own/dedicated/specific/special hardware/sensor/sensors/components', 'sensor/sensors'], key: ['dedicated/specific/own/special/sensor'] },
              { id: 'micro', text: 'Has a microprocessor', accept: ['microprocessor/microcontroller/micro_processor/microchip'] },
              { id: 'rom', text: 'Built-in software // software in firmware / ROM…', accept: ['firmware/=rom/read_only', 'built_in/inbuilt/built-in software/program/os/operating'],
                exp: [] },
              { id: 'change', text: '…its instructions / function is hard to change / update', accept: ['hard/difficult/cannot/cant/not/unable change/update/upgrade/reprogram/modif', 'fixed/permanent function/program/software/task/instruction'] },
              { id: 'control', text: 'It is a control system // it is automated', accept: ['control system', 'automat/by_itself/on_its_own/itself/without_human/no_human'] },
            ],
            refuse: [
              { m: 'small/simple/cheap/tiny', src: 'ours', why: 'Size or price doesn\'t make it embedded: give a characteristic, e.g. it has one dedicated job.' },
              { m: 'touch/screen', src: 'ours', why: 'A touch screen isn\'t what makes it embedded: say what kind of job it does, or where its program is kept.' },
            ],
          },
          {
            id: 'q5b', label: '(b)', kind: 'short', spec: 'examples', boxes: 3, lines: 1, src: 'J277/01 sample Q3(c)',
            // "Three devices from: e.g. …", "There are many other examples of devices with embedded systems which may be acceptable."
            open: { category: 'device that contains an embedded system', fit: 'it must have one dedicated job, not be a general-purpose computer such as a laptop, PC or tablet.' },
            stem: 'Identify <b>three</b> other devices, not in the office, that contain an embedded system.',
            mps: [
              { id: 'wash', text: 'Washing machine', accept: ['washing/washer'] },
              { id: 'dish', text: 'Dishwasher', accept: ['dishwasher/dish_washer'] },
              { id: 'watch', text: 'Smart watch // fitness tracker', accept: ['watch/fitbit/tracker'] },
              { id: 'phone', text: 'Mobile phone', accept: ['phone/mobile/smartphone'] },
              { id: 'satnav', text: 'Sat nav / GPS', accept: ['sat/satnav/gps/navigation'] },
              { id: 'car', text: 'Car systems: cruise control, engine management, automatic lights / wipers, airbags, ABS', accept: ['cruise', 'engine', 'wiper/wipers', 'airbag/=abs/brake/brakes', 'car/vehicle light/lights/system/computer/control'] },
              { id: 'factory', text: 'Manufacturing equipment // robot', accept: ['manufactur/factory/robot/assembly'] },
              { id: 'home', text: 'Microwave / oven / fridge / kettle / toaster / thermostat / central heating / air conditioning / alarm', accept: ['microwave/oven/fridge/freezer/kettle/toaster/thermostat/heating/boiler/air_con/aircon/air_conditioning/alarm/cooker/hob'] },
              { id: 'media', text: 'TV / set-top box / smart speaker / games console / MP3 player / camera / printer', accept: ['tv/television/set_top/smart_speaker/speaker/alexa/console/=mp3/camera/printer/doorbell/smart_bulb/light_bulb'] },
              { id: 'misc', text: 'Traffic lights / pacemaker / lift / ATM / vending machine', accept: ['traffic/pacemaker/lift/elevator/=atm/cash_machine/vending/ticket'] },
            ],
            refuse: [
              { m: 'laptop/desktop/=pc/=pcs/computer/computers/tablet/ipad/server', src: 'ours', why: 'That is a general-purpose computer, not an embedded system: name a device with one dedicated job.' },
              { m: 'coffee', src: 'ours', why: 'The question asks for <i>other</i> devices: not the coffee machine.' },
            ],
          },
        ],
      },
    ],
  },

  // ── 4. Put it together: architecture + performance + embedded ───────────────────
  {
    id: 'all', title: 'Put it together', combines: ['cpu', 'perf', 'emb'],
    warmup: [
      {
        id: 'w4a', label: '', kind: 'pairs', spec: ['performance', 'embedded'], feeds: ['q6a'], pick: 'Pick a reason',
        stem: 'Match each fact about the coffee machine\'s CPU to the reason it is enough.',
        pairs: [
          { point: 'It only needs one core…', reason: '…because it only does one dedicated task at a time.' },
          { point: 'It has a low clock speed…', reason: '…because its program is short and simple, so it needs few instructions each second.' },
          { point: 'A cheaper, simpler CPU is better…', reason: '…because it keeps the cost of making each machine down.' },
        ],
        decoys: ['…because it needs to run many different programs.', '…because its program is updated every day.'],
        card: {
          title: 'Putting the pools together',
          body: `<p>A question like this needs two pools: <b>what an embedded system is</b> (one dedicated job) and <b>what makes a CPU fast</b> (clock speed, cores, cache).</p>
            <p>Write: <mark>the characteristic</mark> + <mark>why the device doesn't need more</mark>. For example: <i>"It only needs one core, <mark>because it only makes one drink at a time, so there's nothing to process in parallel</mark>."</i></p>`,
          trap: '"It doesn\'t need to be fast" says nothing: say which characteristic, and why the job doesn\'t need it.',
          trapSrc: 'ER 2023/01 overview',
        },
      },
    ],
    questions: [
      {
        id: 'q6', style: 'exam', title: 'The right CPU for the job',
        context: `${COFFEE}<p>The coffee machine's microprocessor has <b>one core</b> and a clock speed of <b>100 MHz</b>. The office laptops have <b>8 cores</b> and a clock speed of <b>3.6 GHz</b>.</p>`,
        parts: [
          {
            id: 'q6a', label: '', kind: 'explain', spec: ['performance', 'embedded'], boxes: 2, per: 2, lines: 3, src: 'ours (2024/01 Q6(c) and Q7(a) together)',
            open: { category: 'reason the coffee machine doesn\'t need a laptop\'s CPU', fit: 'link what the machine does (one dedicated job) to a characteristic of its CPU (cores, clock speed, cost, power).' },
            stem: 'Explain <b>two</b> reasons why the coffee machine does not need a CPU as powerful as the laptops\'.',
            needExp: 'Good point. Now link it to the CPU: "…so it doesn\'t need more cores" or "…so a low clock speed is enough".',
            mps: [
              { id: 'one', text: 'It only does one / a few dedicated tasks…', accept: ['one/single/few/limited/dedicated/specific/only task/tasks/job/purpose/thing/function', 'only make/makes/making drink/drinks/coffee'],
                exp: [{ text: '…so it doesn\'t need more than one core / parallel processing // nothing to multitask', accept: ['core/cores/parallel/multitask/at_once/same_time', 'doesnt_need/no_need/not_need/dont_need more'] }] },
              { id: 'simple', text: 'Its program is short / simple, with few instructions…', accept: ['simple/short/small/few/basic/less program/instruction/instructions/code/software/processing', 'not_much processing/to_process'],
                exp: [{ text: '…so a low clock speed is enough // few FDE cycles each second needed', accept: ['clock/mhz/cycles', 'slow/low/lower speed/enough/fine', 'enough/fine/fast_enough'] }] },
              { id: 'cost', text: 'A less powerful CPU is cheaper…', accept: ['cheap/cheaper/cost/costs/price/money/expens'],
                exp: [{ text: '…keeping the cost of making each machine down', accept: ['machine/each/making/manufactur/product/sell/make/build/profit', 'down/low/less/save'] }] },
              { id: 'power', text: 'A less powerful CPU uses less power / makes less heat…', accept: ['power/energy/electric/heat/hot/battery'],
                exp: [{ text: '…so it needs no fan / costs less to run / is safer in the machine', accept: ['fan/cool/cooling', 'run/bill/electricity/save', 'safe/fire/overheat'] }] },
            ],
            refuse: [{ m: 'fast/speed/powerful/power', src: 'ours', why: 'Say which characteristic (cores, clock speed) and why the job doesn\'t need more of it.' }],
          },
        ],
      },
      {
        id: 'q7', level: 'challenge', style: 'exam', title: '★ The fetch stage',
        parts: [
          {
            id: 'q7a', label: '', kind: 'short', spec: ['purpose', 'vonneumann'], boxes: 1, perBox: 4, lines: 5, src: 'J277/01 sample Q1(d); 2024/01 Q6(b)',
            open: false, // closed: the sample's list of fetch-execute steps
            stem: 'Describe the <b>fetch</b> stage of the fetch-execute cycle. Name each register it uses.',
            mps: [
              { id: 'pcmar', text: 'The address in the program counter is copied to the MAR', accept: ['program_counter/=pc =mar', 'address =mar copied/placed/put/sent/moved/stored/goes', '=mar address'] },
              { id: 'mem', text: 'The instruction is fetched from memory, at the address in the MAR', accept: ['fetch/fetched/get/taken/copied/retriev/read memory/ram/main/primary', 'instruction/data from memory/ram'] },
              { id: 'mdr', text: 'The instruction is copied into the MDR', accept: ['=mdr'] },
              { id: 'inc', text: 'The program counter is incremented // goes up by one', accept: ['program_counter/=pc increment/increase/add/plus/goes_up/up_by/next/one/=1'] },
              { id: 'cir', text: 'The instruction is copied from the MDR to the CIR', accept: ['=cir/current_instruction/instruction_register'] },
            ],
          },
        ],
      },
    ],
  },
];
