// J277 revision lesson data: copy beside the page as checkers.js and replace the examples.
// The page is drawn by Y11/J277_Revision/exam-room.js and marked by exam-room-marking.js: this file
// holds data only. Plan, question types and the rules behind them:
// Knowledge Base/project_y11_j277_revision_plan.md. Working example: Y11/J277_Revision/L4_Networks_and_Topologies.
//
// Where content comes from: the area's organiser in the Question-Engine repo,
// knowledge/ocr-j277/<area>.organiser.yaml (facts, glossary) and <area>.targets.yaml (what the spec
// requires). Mark points copy the STYLE of OCR's mark schemes (point // alternative, "…" expansions,
// NE/TV notes); questions are our own, never copied from a paper.
//
// Read the schemes with _teacher/j277-mark-schemes/ms_format.py, never pdftotext: it keeps the scheme's
// **bold** (a concept the answer must have, in any words) and __underlined__ (exact words) markup, which
// pdftotext throws away. The PDFs are in the Question-Engine repo, sources/PDF/J277.
//
// How a lesson is built: write the exam questions first, then work back to what they need.
// Split that knowledge into pools (chunks). Each chunk is a tab: a warm-up that teaches one pool (each
// warm-up part shows a knowledge card once it is checked), then exam questions on only that pool. The last
// chunk (combines: [ids]) asks questions that need several pools at once. While a chunk's exam questions
// are still to do, its cards fold away, so the first go is from memory; after a check they can come back.
//
// Rules every lesson keeps (checked by dataProblems in checkers.test.js):
//   - exam-style questions (style: 'exam') carry at least half of the core marks (warm-ups left out)
//   - every part has a spec key from SPEC, so the Spec check tab can RAG each organiser topic
//   - every warm-up part has a card and feeds: [part ids], and every core exam/technique part is fed by a
//     warm-up in its own chunk or an earlier one (a lost mark links back to that card)
//   - the lesson ends with a ★ question (level: 'challenge') for students who finish

export const PAPER = { code: 'J277/01', area: '1.4', title: 'FILL IN: area title', spec: '1.4.1–1.4.2' };

// One line per organiser topic: key → title. Parts name their key in spec: 'key' (or a list).
export const SPEC = {
  threats: 'FILL IN: Forms of attack',
  prevent: 'FILL IN: Preventing vulnerabilities',
};

// Optional lesson parts: give a chunk part: 2 and UNLOCK = { 2: 'word' } (the word goes on the task
// slide); teacher mode opens every part. Leave UNLOCK empty for one open page.
export const UNLOCK = {};

// Hover meanings, from the organiser's glossary: [regex pattern, meaning]. Command words are automatic.
export const GLOSSARY = [
  ['phishing', 'Sending fake messages that trick people into giving away personal data.'],
];

// Exam Rush, the game that opens when every question is done, asks the page's own 1-mark items (tick, grid
// rows, gaps, match the reason, table cells). Add extra quick-fire ones from the organiser here (aim for
// 40+ items in all); a part with rush: false is left out. Add the lesson's folder to ../series.js too.
//   { q, a: the right answer, wrong: [1–3 others, similar length], lead?: 'Which is it?', spec }
export const RUSH = [
  { spec: 'threats', lead: 'Which attack?', q: 'Floods a server with requests until it stops responding.', a: 'Denial of service', wrong: ['Phishing', 'Brute-force attack', 'SQL injection'] },
];

const SCENARIO = '<p>FILL IN: a short scenario, like the paper\'s, that the exam questions refer to.</p>';

// ── Chunks ────────────────────────────────────────────────────────────────────────
// A chunk: { id, title, combines?: [chunk ids], part?, warmup: [parts], questions: [sheets] }
// A sheet (one sheet of paper): { id, style, title, context?, level?, parts: [...] }
//   style:   'exam' (paper-style question) or 'technique' (marker, slips, make it worth 2)
//   context: a scenario paragraph (HTML) shown above the parts, as on the paper
//   level:   'challenge' for the ★ question that ends the lesson (not counted in the score)
// A part: { id, label: '(a)', kind, spec, stem, ... } and the kind's own fields below. The stem is HTML;
// start it with the command word ("Explain…", "Tick (✓)…") and it gets its meaning on hover.
// A warm-up part also has feeds: [the part ids its card teaches for] and
//   card: { title, body: HTML (put the words that earn the marks in <mark>), trap: the NE/TV trap (HTML) }
//     trapSrc: where the trap comes from: 'ER 2024/01 Q6b' (a row in _teacher/j277-mark-schemes/examiner_report_tags.csv;
//     'ER 2022/01 overview' for a report's overview), 'MS 2024/01 Q6b' (mark-scheme guidance) or 'ours'. An ER trap shows
//     "Seen in OCR's <year> examiners' report." under it.
//
// Writing mark points (short, explain): accept is a list of rules; any one matching earns the point.
//   'few/less collision'    every group (space) must appear, / is "or", words match as prefixes
//   'single_point fail'     _ joins a phrase       '=lan'  whole word only
// Write rules for the wording students actually use (try 5–10 real answers in checkers.test.js).
//
// Tracing it to the real scheme (checked by dataProblems):
//   src on the part: the scheme question it follows, e.g. src: '2025/01 Q4(d)' (optional, but write it).
//   Copy the scheme's markup into the mark point (or expansion) text: 'No **control** over **security**'.
//   Each **bold** concept needs a key rule, all of which must match as well as an accept rule:
//     key: ['control/rel/depend/provider', 'secur']      (the concept, in any words a student might use)
//   __underlined__ words are checked from the text itself: whole words, exactly ('storing in __message__').
//   Underlining in a mark point is an exact-word rule; in the Guidance column or a heading it is only
//   emphasis, so don't copy it. Paper 1 schemes hardly underline; Paper 2 underlines identifiers and code.
//   The page shows the bold and underlining in the mark scheme, with a line saying what each means.
// open: how the scheme lists the answers (every short and explain part says; dataProblems checks it).
//   Read the scheme's own words for the part:
//   open: false     closed: "Mark any two correct points", "1 mark per bullet": only the points listed earn.
//   open: { category, fit }   an open list: "1 mark each to max N e.g.": the points are examples, and any
//                   valid answer of the kind earns. category finishes "Any other valid …" ('drawback of the
//                   cloud for the surgery'); fit is the scheme's rule for what counts, in a student's words
//                   ('"less secure" on its own is not enough.'). A space may set its own: { label, only, open }.
//   An answer of 3+ words on an open list that matches nothing is shown amber, "NR" (not recognised: 0 marks,
//   "Check yours" with the fit; the page then asks the flag's examiner by itself, using no flag, 4 a tab), never
//   a cross; the scheme gets an
//   "e.g. Any other valid …" row. Write accept rules for every point the scheme lists, plus the obvious
//   others: an open list's NR should be rare.
//   byExample: true on a mark point the scheme writes "// by example" (earned in general words or as an
//   instance from the scenario): put the instance rules in accept too ('remove/move furniture/wall').
//   At most 2 open-list parts in a tab (MAX_OPEN_PER_CHUNK, dataProblems): keep most of a topic's marks closed.
//   The id 'other' is kept for an answer the flag's examiner accepts on an open list.
// refuse: answers to turn down when a space earns nothing: { m: rule, src, ann?, why }.
//   src: the guidance line, quoted: '2024/01 Q2(c)(ii): "Speed, cheaper etc. on its own is NE"'.
//   ann: 'NE' or 'TV' only when that line says so (dataProblems checks the src says it); a "do not
//   accept" line has no ann, so the space gets a cross. TV is rare in J277 schemes: most refusals are NE.
//   src: 'ours' is our own hint (e.g. "connecting to the internet is the router's job"): it may never
//   carry NE or TV, and it isn't shown as part of the mark scheme or sent to the flag's examiner.
export const CHUNKS = [
  // ── 1. Pool A ──────────────────────────────────────────────────────────────────
  {
    id: 'threats', title: 'FILL IN: Threats',
    warmup: [
      // tick: "Tick one box" (a: key) or "Tick two boxes" (a: [keys], 1 mark each, none if too many).
      // opts: [key, text, why?]; why shows under a chosen option after a check (use it for "make it worth 2").
      { id: 'w1a', label: '', kind: 'tick', spec: 'threats', feeds: ['q1a', 'q2a'],
        stem: 'Tick (✓) <b>one</b> box to identify the attack that floods a server with requests.',
        opts: [['dos', 'Denial of service'], ['phish', 'Phishing'], ['brute', 'Brute-force attack'], ['sql', 'SQL injection']], a: 'dos',
        card: { title: 'Name the attack', body: '<p>Name the attack, not "hacking": <mark>malware</mark>, <mark>phishing</mark>, <mark>brute-force</mark>, <mark>denial of service</mark>, <mark>SQL injection</mark>.</p>',
          trap: '"Hacker" is a threat on its own, but "hacking" doesn\'t say how: in a Describe, name the attack.', trapSrc: 'ours' } },
      // gaps: "Complete the description using the words in the box". [[answer]] or [[answer|also accepted]];
      // the bank must hold every answer plus extra words that don't fit. 1 mark per gap.
      { id: 'w1b', label: '', kind: 'gaps', spec: 'threats', feeds: ['q1a', 'q2a'],
        stem: 'Complete the description using the words in the box. Not all words are used.',
        bank: ['tricks', 'password', 'floods', 'virus'],
        text: 'Phishing [[tricks]] the user into giving away personal details, such as a [[password]].',
        card: { title: 'Phishing', body: '<p>Phishing is a fake message that <mark>tricks the user into giving away personal details</mark>.</p>',
          trap: 'Trying every password is a brute-force attack, not phishing.', trapSrc: 'ours' } },
    ],
    questions: [
      {
        id: 'q1', style: 'exam', title: 'FILL IN: scenario', context: SCENARIO,
        parts: [
          // short: State / Identify / Give / Describe "1 mark each". boxes: n numbered spaces, or labels
          // ['Benefit', 'Drawback'] or { label, only: [mpIds] } so a space earns only its own points.
          // perBox: marks one space can earn (one big "Describe [3]" space: boxes: 1, perBox: 3). lines: dotted lines.
          { id: 'q1a', label: '(a)', kind: 'short', spec: 'threats', boxes: 2, lines: 2, src: '2023/01 Q4(c), threat names',
            // "1 mark for threat … e.g.": the threats listed are examples. "If threat is vague award matching description."
            open: { category: 'threat to the company\'s network', fit: 'name the threat itself, e.g. a kind of malware or attack.' },
            stem: 'Identify <b>two</b> threats to the company\'s network.',
            mps: [
              { id: 'mal', text: 'Malware // virus // ransomware', accept: ['malware/virus/worm/trojan/spyware/ransomware'] },
              { id: 'phish', text: 'Phishing // social engineering', accept: ['phish/social_engineer'] },
              // A bold word on the scheme: copy the markup, and give each bold concept a key rule.
              { id: 'brute', text: '**Brute-force** attack // trying every password', accept: ['brute', 'every/all/many/lots password/combination'], key: ['brute/every/all/many/lots/repeated/guess'] },
              { id: 'dos', text: 'Denial of service // DOS // DDOS', accept: ['denial', '=dos', '=ddos', 'flood server/requests/network'] },
              { id: 'hacker', text: 'Hacker // unauthorised access', accept: ['hack', 'unauthoris access'] },
              { id: 'shoulder', text: 'Shoulder surfing // pharming', accept: ['shoulder', 'pharm'] },
              // "// by example" in the scheme: earned in general words or as an instance (a flood, a fire, a dropped laptop).
              { id: 'physical', text: 'Physical threat // by example', byExample: true, accept: ['physical/damag/theft/stolen/steal/fire/flood/water hardware/computer/laptop/server/device/threat', 'fire/flood/spill'] },
            ],
            // Our own hint (no scheme line): no NE/TV. A scheme line would be src: '<paper> <question>: "<the line>"'.
            refuse: [{ m: 'internet/online/web', src: 'ours', why: 'The internet isn\'t a threat in itself: name what attacks the network, e.g. malware.' }] },
        ],
      },
      {
        id: 'q2', style: 'technique', title: 'Spot the slips',
        parts: [
          // slips: the candidate's answer as sentences; those with a fix are slips. Stage 1 flag them (only the
          // flagged ones are coloured), stage 2 pick each fix. 2 marks per slip: 1 found, 1 fixed. Keep the three
          // fix options a similar length.
          { id: 'q2a', label: '', kind: 'slips', spec: 'threats', by: 'Ali',
            q: 'Describe what is meant by phishing. [2]',
            parts: [
              { id: 'q2s1', text: 'Phishing is a fake email or message that pretends to be from a real company.' },
              { id: 'q2s2', text: 'It tries all of the possible passwords until it finds the right one.',
                fix: { a: 'a', opts: [['a', 'It tricks the user into giving away personal details, such as a password.'], ['b', 'It floods the user\'s computer with requests until the computer stops.'], ['c', 'It types SQL code into a form to get into the company\'s database.']] } },
            ] },
        ],
      },
    ],
  },

  // ── 2. Pool B ──────────────────────────────────────────────────────────────────
  {
    id: 'prevent', title: 'FILL IN: Prevention',
    warmup: [
      // grid: "Tick one box in each row" (1 mark per row). a is the column index (or a list of allowed ones).
      { id: 'w2a', label: '', kind: 'grid', spec: 'prevent', feeds: ['q3a', 'q4a', 'q4b'],
        stem: 'Tick (✓) one box in each row to show whether each method is software or physical security.',
        cols: ['Software', 'Physical'],
        rows: [{ id: 'w2a1', text: 'Firewall', a: 0 }, { id: 'w2a2', text: 'Locked server room', a: 1 }],
        card: { title: 'Prevention methods', body: '<ul><li><b>Firewall</b>: <mark>checks traffic in and out, blocks what breaks the rules</mark></li><li><b>Encryption</b>: <mark>scrambles data, unreadable without the key</mark></li></ul>',
          trap: '"Stops hackers" says what, not how: too vague (TV).', trapSrc: 'ours' } },
      // pairs: match each point to the reason that follows from it (teaches point + expansion). The bank holds
      // every reason plus decoys (true-sounding but wrong). 1 mark per pair. pick: the empty slot's words.
      { id: 'w2b', label: '', kind: 'pairs', spec: 'prevent', feeds: ['q4c'],
        stem: 'Match each point to the reason that explains it.',
        pairs: [
          { point: 'Users only get the access they need…', reason: '…so fewer people can leak or change the data.' },
          { point: 'Data is encrypted…', reason: '…so it can\'t be understood without the key.' },
        ],
        decoys: ['…because encryption makes the files smaller.'],
        card: { title: 'Point, then reason', body: '<p>The second mark is for the reason that follows from the point: access levels <mark>so fewer people can leak it</mark>.</p>',
          trap: 'A reason that is true but doesn\'t follow from the point adds nothing.', trapSrc: 'ours' } },
    ],
    questions: [
      {
        id: 'q3', style: 'technique', title: 'You be the marker',
        parts: [
          // marker: a candidate's answer and the mark scheme; students decide Mark / No mark for each piece.
          // line: the scheme line (1-based) that earns or refuses it, or [a, b] when two lines both decide it; students pick it too.
          // One mark per right decision with its line. why (each piece) shows once that decision is right: write it as the examiner.
          { id: 'q3a', label: '', kind: 'marker', spec: 'prevent', by: 'Sam',
            q: 'Describe how a firewall protects a network. [2]',
            scheme: ['Checks incoming and outgoing traffic …', '… and blocks traffic that breaks the rules.', '"Stops hackers" on its own is too vague (TV).'],
            answer: 'A firewall stops hackers. It checks the data coming into the network.',
            mps: [{ id: 'm1', text: '"A firewall stops hackers."', line: 3 }, { id: 'm2', text: '"It checks the data coming into the network."', line: 1 }],
            award: ['m2'],
            why: { m1: 'No mark (line 3): too vague. It doesn\'t say how.', m2: 'Mark (line 1): checking incoming traffic is on the scheme.' } },
        ],
      },
      {
        id: 'q4', style: 'exam', title: 'FILL IN: scenario, continued', context: SCENARIO,
        parts: [
          { id: 'q4a', label: '(a)', kind: 'gaps', spec: 'prevent',
            stem: 'Complete the description using the words in the box. Not all words are used.',
            bank: ['encryption', 'key', 'firewall', 'password'],
            text: '[[Encryption]] scrambles data so that it cannot be understood without the [[key]].' },
          // table: "Complete the table" (conversions, trace tables, test plans, truth tables, protocols).
          // A plain string cell is printed; an object is a box: { a: 'x|y' } text, { num, tol } a number,
          // { working: value } a calculation that must give value, { rule } a mark-point rule; mono: true for binary/code.
          // markBy: 'row' gives 1 mark per fully right row (trace tables); default is 1 per box.
          { id: 'q4b', label: '(b)', kind: 'table', spec: 'prevent',
            stem: 'Complete the table by identifying the prevention method for each threat.',
            head: ['Threat', 'Prevention method'],
            rows: [['Malware', { a: 'anti-malware|anti malware|antivirus|anti-virus' }], ['SQL injection', { a: 'input validation|validation' }]] },
          // explain: Explain / Describe "point + expansion". Each space: 1 for a point, 1 more for one of that
          // point's exp. per: marks per space (2). needExp: the note when a point has no expansion.
          { id: 'q4c', label: '(c)', kind: 'explain', spec: 'prevent', boxes: 1, per: 2, lines: 3, src: '2022/01 Q5(b), user access levels',
            // "1 mark for each name, 1 per bullet … e.g.": the bullets are examples, so this is an open list.
            open: { category: 'way user access levels protect the data', fit: 'say what the levels limit, then how that protects the data.' },
            stem: 'Explain how user access levels help to protect the company\'s data.',
            mps: [
              { id: 'lvl', text: 'Limits the data users can access', accept: ['only/limit/restrict/certain access/see/view/data/files'],
                exp: [{ text: '…prevents accidental changes // fewer people can leak or change it', accept: ['accident/mistake change/delet/edit', 'leak/change/delet/edit/steal fewer/less/only/cannot/cant'] }] },
              // "Data can be read/write/read-write // by example": an instance (receptionists can only read the files) earns it.
              { id: 'rw', text: 'Data can be read / write / read-write // by example', byExample: true, accept: ['read/write/edit/view only/write/edit', 'read_only/read_write'],
                exp: [{ text: '…so it cannot be changed or deleted by mistake', accept: ['accident/mistake/cannot/cant/not change/delet/edit/alter'] }] },
            ] },
        ],
      },
    ],
  },

  // ── 3. Put it together: needs pools A and B at once ────────────────────────────
  {
    id: 'all', title: 'Put it together', combines: ['threats', 'prevent'],
    warmup: [
      { id: 'w3a', label: '', kind: 'pairs', spec: ['threats', 'prevent'], feeds: ['q5a'], pick: 'Pick a defence',
        stem: 'Match each threat to the method that prevents it.',
        pairs: [{ point: 'Malware', reason: 'Anti-malware software' }, { point: 'Phishing', reason: 'Staff training' }],
        decoys: ['A faster router'],
        card: { title: 'Threat → defence', body: '<p>Name the threat, then <mark>the method that prevents it</mark>, then <mark>how</mark>.</p>',
          trap: 'A method that doesn\'t stop that threat earns nothing.', trapSrc: 'ours' } },
    ],
    questions: [
      {
        id: 'q5', style: 'exam', title: 'FILL IN: scenario, the big one', context: SCENARIO,
        parts: [{ id: 'q5a', label: '', kind: 'explain', spec: ['threats', 'prevent'], boxes: 1, per: 2, lines: 4,
          open: { category: 'way to protect staff from phishing', fit: 'say what the company would do and how it stops phishing.' },
          stem: 'Explain how the company could protect its staff from phishing.',
          mps: [{ id: 'train', text: 'Train staff to spot fake emails', accept: ['train/teach/educat staff/users/employees/people'],
            exp: [{ text: '…so they don\'t click links or give away details', accept: ['not/dont/never click/give/enter/open'] }] }] }],
      },
      {
        id: 'q6', level: 'challenge', style: 'exam', title: '★ FILL IN',
        parts: [{ id: 'q6a', label: '', kind: 'short', spec: 'prevent', boxes: 1, perBox: 2, lines: 3, open: false,
          stem: 'Describe what is meant by penetration testing.',
          mps: [{ id: 'p1', text: 'Attacking your own system', accept: ['own/their/company system/network', 'authoris/permission/pretend/simulat'] },
            { id: 'p2', text: 'To find weaknesses', accept: ['weak/vulnerab/hole/flaw'] }] }],
      },
    ],
  },
];
