// checkers.js for 6.3 Print: Layout, Type and Photos, built from _templates/BTEC_Y10_checkers.js.
// Pure functions and data only (no DOM), so
// checkers.test.js can test every answer in Vitest.

// ── Task list ───────────────────────────────────────────────────────────────
// One entry per tab, in order. kind: 'choice' (radio questions), 'sort' (cards into bins),
// 'write' (open writing: completion only, never auto-marked, always gold), 'reveal' (clue-by-clue
// rounds), 'spot' (find and fix the slips in a paragraph), 'fix' (the harder spot: change any line to the
// right version), 'spectrum' (cards placed on a line between
// two ends), 'hunt' (live research: find a fact, paste its link), 'profile' (an audience profile card) or
// 'numbers' (questions answered from a real table of statistics), 'hotspot' (click the part of a picture
// that shows X), 'order' (put cards into a running order) or 'frame' (drag and zoom a viewfinder to frame a
// shot). Vary them: no lesson should run the
// same kind in two tabs in a row (Y10/CLAUDE.md).
// once: true makes a choice task an assessment (a check of what students remember): it is marked once, every
// question goes green or red without showing the right option, there is no cooldown or Try for Gold, and it scores
// the share of questions right (onceShare) instead of 80 for finishing + 20 for first time. weight: n counts a
// task n times in the score (default 1). Built for 3.3's Unit A check (Nick, 2026-11-19).
// Extra tabs take level: 'support' (the Warm-up: required, since it checks the knowledge the tasks need;
// Nick, 2026-12-08) or 'challenge' (an optional extension, which doesn't count towards the score); put them at the END of this
// list so the core tasks keep indexes 0, 1, 2…, and give their tabs class="tab support|challenge".
export const TASKS = [
  { key: 'layout', kind: 'hotspot' },                                 // 0 · Part 1: layout rules on MOTD magazine and the Elio poster
  { key: 'type', kind: 'choice', part: 2 },                           // 1 · Part 2: typography and photos
  { key: 'log', kind: 'spot', part: 3 },                              // 2 · Part 3: spot the slips in Zara's Photoshop log
  { key: 'moods', kind: 'write', part: 3 },                           // 3 · Part 3: Photoshop, one cover two moods
  { key: 'warm', kind: 'sort', level: 'support' },                    // 4 · Warm-up
  { key: 'balance', kind: 'write', level: 'challenge' },              // 5 · ★ Part 1
  { key: 'typedet', kind: 'write', level: 'challenge', part: 2 },     // 6 · ★ Part 2
  { key: 'third', kind: 'write', level: 'challenge', part: 3 },       // 7 · ★ Part 3
];
export const TASK_COUNT = TASKS.length;

// ── Lesson parts: teach → tasks → teach → tasks (Nick, 2026-11-06) ──
// Give a task part: 2 (3, …) and it stays locked until the student types that part's word from UNLOCK,
// shown on the part's task slide (the deck kit's task recipe takes unlock: '…'). Part 1 needs no word.
// Every part except the last should end with an optional ★ challenge (level: 'challenge'), so students who
// finish early have work on what has been taught while they wait: the lock box links to it.
// TEACHER_WORD (or teacher mode in classroom.js) opens every part.
export const UNLOCK = { 2: 'beam', 3: 'astronaut' };
export const TEACHER_WORD = 'outwood';
export const partOf = i => TASKS[i]?.part || 1;
// The highest part this word opens (0 if none). Case, spaces and punctuation don't matter.
export function unlockedBy(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!w) return 0;
  if (w === TEACHER_WORD) return Math.max(1, ...TASKS.map(t => t.part || 1));
  return Number(Object.entries(UNLOCK).find(([, x]) => x.toLowerCase().replace(/[^a-z0-9]/g, '') === w)?.[0] || 0);
}


// ── Multiple choice: { taskKey: { questionId: { q, a, opts: [[key, text], …], img?, alt?, credit? } } } ──
// img = a key in the page's IMG-DATA block: the question shows that picture beside it (alt = its description,
// credit = its source, shown under it). Use it when each question is about a different real product.
// Keep the options a similar length: the right answer must not be the longest.
export const CHOICES = {
  // Task 2: typography (mastheads and cover lines), then photographic techniques (Photo Bank photos).
  type: {
    q1: { q: 'Zoom in on the ends of the letters in The Times masthead. What kind of typeface is it?', a: 'a',
      img: 'times', alt: 'The Times masthead: THE TIMES in black capitals either side of a royal coat of arms', credit: 'The Times masthead · News UK, via Wikimedia Commons',
      opts: [['a', 'Serif: its letters have small feet'], ['b', 'Sans serif: its letters have small feet'], ['c', 'Serif: its letters have plain ends'], ['d', 'Sans serif: its letters have plain ends']] },
    q2: { q: 'Now zoom in on the Metro masthead. What kind of typeface is it?', a: 'd',
      img: 'metro', alt: 'The Metro masthead: METRO in heavy blue capitals', credit: 'Metro masthead · DMG Media, via Wikimedia Commons',
      opts: [['a', 'Serif: its letters have small feet'], ['b', 'Sans serif: its letters have small feet'], ['c', 'Serif: its letters have plain ends'], ['d', 'Sans serif: its letters have plain ends']] },
    q3: { q: "Vogue is a fashion magazine. Its masthead is a serif with very thick and very thin strokes. What does that type say about the magazine?", a: 'e',
      img: 'vogue', alt: 'A British Vogue cover with VOGUE across the top in tall, thin black capitals', credit: 'British Vogue, Condé Nast, November 2026',
      opts: [['e', 'Classy and elegant'], ['l', 'Loud and silly'], ['s', 'Sporty and fast'], ['c', 'Cheap and cheerful']] },
    q4: { q: "Match of the Day's cover lines are in big bold capitals with no serifs, on bright colours. Why?", a: 'r',
      img: 'motd', alt: 'A Match of the Day magazine cover packed with players, bright cover lines and a yellow and red headline', credit: 'Match of the Day magazine, issue 743 · Immediate Media / BBC',
      opts: [['o', 'So they look old and traditional'], ['r', 'So they read well at a glance'], ['q', 'So more words fit on each line'], ['c', 'So the cover feels calm and quiet']] },
    q5: { q: 'On a magazine cover, which text usually has the biggest font size?', a: 'm',
      opts: [['p', 'The price'], ['b', 'The barcode number'], ['d', 'The issue date'], ['m', 'The masthead']] },
    q6: { q: 'A designer spreads out the letters of a masthead, so there are wide gaps between them. Which setting did they change?', a: 'ls',
      opts: [['fs', 'The font size'], ['ls', 'The letter spacing'], ['lh', 'The line height'], ['al', 'The alignment of the text']] },
    q7: { q: "A paragraph's lines are squashed so close that the letters nearly touch the line above. Which setting needs to be bigger?", a: 'lh',
      opts: [['ls', 'The letter spacing'], ['al', 'The alignment of the text'], ['lh', 'The line height'], ['fs', 'The font size']] },
    q8: { q: 'Look at the background behind the girl. What depth of field does this photo have, and what does it do?', a: 's',
      img: 'binoc', alt: 'A girl looks through green binoculars; the wall and sky behind her are a soft blur', credit: 'Photo Bank (Pexels)',
      opts: [['d', 'Deep: it makes her stand out'], ['s', 'Shallow: it makes her stand out'], ['d2', 'Deep: everything is sharp and clear'], ['s2', 'Shallow: everything is sharp and clear']] },
    q9: { q: 'Now look at the buildings behind the dolphin. What depth of field does this photo have?', a: 'd2',
      img: 'dolphin', alt: 'A dolphin leaps out of the sea in front of a beach with palm trees and white buildings', credit: 'Photo Bank (Pexels)',
      opts: [['s', 'Shallow: it makes the dolphin stand out'], ['d2', 'Deep: everything is sharp and clear'], ['d', 'Deep: it hides where the dolphin is'], ['s2', 'Shallow: everything is sharp and clear']] },
    q10: { q: 'This photo was taken at night, lit by street lamps and neon signs. What mood do the lighting effects give it?', a: 't',
      img: 'running', alt: 'A man runs down a wet city street at night under green street lamps and neon signs', credit: 'Photo Bank (Pexels)',
      opts: [['c', 'Bright, calm and sunny'], ['t', 'Tense and mysterious'], ['h', 'Happy and very cheerful'], ['p', 'Plain, flat and dull']] },
  },
};

// ── Sorts: { taskKey: { bins: [[key, label], …], items: [{ id, label, bin, img?, credit?, note? }] } } ──
// img = a key in the page's IMG-DATA block; credit = its source (shown under the bins);
// note = shown on the card once the task is done (e.g. the year it came out).
export const SORTS = {
  // Warm-up: two examples for each layout rule (the definitions stay open above).
  warm: {
    bins: [['al', 'Alignment'], ['co', 'Contrast'], ['ws', 'White space'], ['pr', 'Proximity']],
    items: [
      { id: 'w1', label: 'A film poster: the title, the date and the credits are all centred.', bin: 'al' },
      { id: 'w2', label: 'A newspaper: every column starts on one straight line at the top.', bin: 'al' },
      { id: 'w3', label: 'A game cover: one huge title, and tiny small print at the bottom.', bin: 'co' },
      { id: 'w4', label: 'A poster: bright yellow words on a black background.', bin: 'co' },
      { id: 'w5', label: 'A phone advert: one phone in the middle of a big plain page.', bin: 'ws' },
      { id: 'w6', label: 'A book cover: a small title with a wide gap all round it.', bin: 'ws' },
      { id: 'w7', label: 'A magazine cover: the issue number, price and barcode share one corner.', bin: 'pr' },
      { id: 'w8', label: "A cinema poster: all the actors' names are in one small block near the bottom.", bin: 'pr' },
    ],
  },
};

// ── Writing: { taskKey: [{ id, prompt, starter?, minWords } | { id, prompt, short: true }] } ──
// short = a one-line name (a product, a caption), checked only for being a real name.
// differentFrom = another answer's id that this one must not repeat.
// Structure for longer writing (Nick, 2026-11-06): group = a heading before the question (e.g. a sector);
// tone = 'pur' | 'mot' | 'aim' colours the box like the decks; ask = the question to ask yourself;
// words = [[word, …], …] word banks shown under the starter: the answer must use one word from each bank.
export const WRITING = {
  // Task 4: the Photoshop cover. One box per technique, each with its spec words.
  moods: [
    { id: 'm0', prompt: "Your magazine's name (the masthead)", short: true },
    { id: 'm1', group: 'Typography', prompt: 'How did you change the type between the calm and the exciting version, and why?',
      ask: 'Which font, size and spacing did each version get?', starter: 'In the calm version the masthead is…', minWords: 15,
      words: [['serif', 'sans serif'], ['font size', 'letter spacing', 'line height']] },
    { id: 'm2', group: 'Image editing', prompt: 'What did you change in the colours, and what did the filter add to the exciting version?',
      ask: 'Which adjustment layers and which filter did you use?', starter: 'In the exciting version I raised the…', minWords: 15,
      words: [['colour', 'contrast', 'saturation'], ['filter']] },
    { id: 'm3', group: 'Layout and photo', prompt: 'What stayed the same in both versions, and why does it work?',
      ask: 'Where is the white space? What lines up? How much of the photo is sharp?', starter: 'In both versions…', minWords: 15,
      words: [['alignment', 'white space', 'proximity'], ['depth of field', 'lighting']] },
  ],
  // ★ Part 1: balance and repetition on a product the student chooses.
  balance: [
    { id: 'b0', prompt: 'Which cover or poster did you choose?', short: true },
    { id: 'b1', prompt: 'Balance: is it symmetrical or asymmetrical? Say what is on each side.', starter: 'The layout is…', minWords: 10,
      words: [['symmetrical', 'asymmetrical', 'balance']] },
    { id: 'b2', prompt: 'Repetition: what does it use again and again (a colour, a shape, a style of picture), and why?', starter: 'It repeats…', minWords: 10,
      words: [['repeat', 'repetition']] },
  ],
  // ★ Part 2: two products' typography compared.
  typedet: [
    { id: 'd0', prompt: 'The serif one: which cover or poster?', short: true },
    { id: 'd1', prompt: 'The sans serif one: which cover or poster?', short: true, differentFrom: 'd0' },
    { id: 'd2', prompt: 'Compare their type. What mood does each typeface give, and which is easier to read from far away?',
      starter: 'The serif type on … feels…', minWords: 15, words: [['serif'], ['readability', 'readable', 'font size', 'letter spacing', 'line height']] },
  ],
  // ★ Part 3: a third version with a distort.
  third: [
    { id: 'x1', prompt: 'What did you distort, and which menu did you use?', starter: 'I distorted…', minWords: 10, words: [['distort', 'warp', 'twirl']] },
    { id: 'x2', prompt: 'What mood does your third version have, and what in it makes that mood?', starter: 'My third version feels…', minWords: 12 },
  ],
};

// ── Reveals (kind 'reveal'): clue-by-clue rounds, one at a time, no Check button ──
// { taskKey: { prompt, opts: [[key, text], …], rounds: [{ id, clues: [3+, vaguest first], a, label, img?, credit?, note? }] } }
// showFirst: true shows each round's img and label from the start, and {who} in the prompt becomes the round's who.
// Use it when the thing is easy to name and the task is to classify it ("What type of producer is {who}?"):
// clues should then be facts that decide the answer, so students make one leap, not two (Nick, 2026-11-06).
// Students guess after any clue: earlier = more stars (starsFor); a wrong guess shows the next clue, costs
// gold and starts the cooldown. Solved rounds become "case files" showing img, label, answer and note.
// Markup: <div class="reveal-game" data-reveal="t3"></div>, a feedback div and a reset button, but no check-N button.
// auto: n shows the next clue by itself every n seconds, with a shrinking bar, and a wrong guess then shows no extra clue
// (Nick, 2026-11-24: students guessed on clue 1 without reading). Use 12–14 s (Nick, 2026-12-15: 6–7 s was too quick to
// read); a wrong guess still loses stars and gold, so reading the clues is what pays.
// Use for: identifying from evidence (producer type, genre from the first shot, audience from clues).
export const REVEALS = {};

// ── Spot the slip (kind 'spot'): a paragraph with planted mistakes ──
// { taskKey: { by, parts: [{ id, text, fix?: { a, opts: [[key, text], …] } }] } }; parts with a fix are the slips.
// Stage 1: click every wrong sentence and nothing else, then Check. A wrong check marks only the flagged
// sentences (green = a slip, red = fine) and says how many slips are still hiding. Stage 2: the fixes appear as radio questions.
// Say on the page who "wrote" it (an imaginary student) and keep each fix's options a similar length.
// Markup: <div class="spot" data-spot="t4"></div> with the usual check, reset and feedback.
// lines: true puts each sentence on its own line (a research log, a list of survey questions).
// Use for: the common slips (profit as a purpose, wrong producer type, leading survey questions, weak evidence).
export const SPOTS = {
  // Task 3: three slips (letter spacing vs line height, a filter, layer order); the other lines are right.
  log: {
    by: 'Zara, Year 10 · Edit log for my astronaut cover',
    lines: true,
    parts: [
      { id: 'l1', text: 'I placed the astronaut photo on an A4 page and gave the masthead and every cover line its own layer.' },
      { id: 'l2', text: 'For the calm version I used a thin serif font and left plenty of white space round the masthead.' },
      { id: 'l3', text: 'To spread out the letters of my masthead, I made the leading bigger in the Character panel.', fix: { a: 'track', opts: [
        ['track', 'To spread out the letters, I made the tracking (letter spacing) bigger.'],
        ['size', 'To spread out the letters, I made the font size of all the letters smaller.'],
        ['lead', 'To spread out the letters, I made the leading (line height) smaller.']] } },
      { id: 'l4', text: 'I added a Hue/Saturation adjustment layer and lowered the saturation, so the calm colours look softer.' },
      { id: 'l5', text: 'For the exciting version I added a filter: I typed the cover lines in bright red.', fix: { a: 'zoom', opts: [
        ['hue', 'For the exciting version I added a filter: a Hue/Saturation layer.'],
        ['zoom', 'For the exciting version I added a filter: a Radial Blur zoom.'],
        ['font', 'For the exciting version I added a filter: a bold sans serif font.']] } },
      { id: 'l6', text: 'Then I added a Brightness/Contrast adjustment layer, so the darks got darker and the brights brighter.' },
      { id: 'l7', text: 'I put the cover-line layers at the bottom of the Layers panel, so they show in front of the photo.', fix: { a: 'top', opts: [
        ['merge', 'I merged all of the layers into one, so the cover lines show in front of the photo.'],
        ['hide', 'I put the photo layer above the cover lines, so the cover lines show in front.'],
        ['top', 'I put the cover-line layers at the top of the Layers panel, so they show in front.']] } },
      { id: 'l8', text: 'Both versions use the same photo and layout; only the type, the colours and the filter change.' },
    ],
  },
};

// ── Fix the slip (kind 'fix'): the harder spot the slip; swap each wrong line for the right version ──
// { taskKey: { by, lines: [{ id, text, a, opts: [[key, whole replacement line], …] }] } }
// a = the key of the right version, or 'keep' when the line is already right. Every line has exactly three
// opts, each the WHOLE line rewritten, so opening a line never shows whether it is a slip: on a slip one opt
// is the fix and two add other mistakes; on a right line all three add a mistake. The page adds "Keep it as
// it is" and highlights the words each version changes. Students click a line, pick a version (it replaces
// the line at once), then Check. Only changed lines are marked: a right change locks green; a wrong one goes
// red with the reason ("This line was right. Put it back." or "Right line, wrong fix."), and the message says
// how many slips are still hiding. A wrong check costs the cooldown. Make each wrong version a slip students
// really make, and keep a line's four versions a similar length. Always one sentence per line.
// Markup: <div class="fix" data-fix="t9"></div> with the usual check, reset and feedback.
// Use for: a later lesson that comes back to an idea first met in a 'spot' task (both kinds stay available).
// fixDataProblems(FIXES.t9.lines) in checkers.test.js catches a line without three opts or with a bad answer key.
export const FIXES = {};

// ── Spectrum (kind 'spectrum'): place cards on a line between two ends ──
// { taskKey: { ends: [left, right], zones: [[key, label], …], items: [{ id, label, ok: [zoneKey, …], note? }], why?: [writing] } }
// Zones run left to right. A clear case accepts the one or two zones at its end; a middle case accepts a wider
// range (that's what makes it a spectrum, not a sort). why = writing questions (as in WRITING, usually with word
// banks) shown under the line: students justify their placements. A wrong place costs gold and starts the
// cooldown; a why box that isn't a real sentence goes red but is never penalised. note shows on the card once done.
// Markup: <div class="sort spectrum" data-spectrum="t5"><div class="tray"></div><div class="bins"></div></div>,
// with the usual check, reset and feedback. Clicks, keys 1–9 and drags work as in a sort.
// Use for: reliable ↔ unreliable sources, passive ↔ active audiences, preferred ↔ oppositional readings.
export const SPECTRUMS = {};

// ── Hunt (kind 'hunt'): a live research mission; each row becomes a research-log entry and a reference ──
// { taskKey: { note?: { prompt, starter, words, minWords, primaryPrompt?, primaryStarter?, primaryWords? },
//   rows: [{ id, label, sector?, img?, credit?, q, accept?: [answer, …], primary?: true, pick?: 'label', note? }] } }
// For each row students write the fact (q), paste the link to the page it came from, say who made that page,
// and write the note (why the source can be trusted). accept = accepted answers (a match anywhere, ignoring case,
// spaces and punctuation): a wrong fact costs gold and starts the cooldown. Without accept the fact must be a
// real sentence. primary: a primary-research row (what a person said; no link; uses the primary… note fields).
// pick: the student chooses the product, and pick is the label of that box. number: true = the fact must
// contain a number (a statistic), checked softly like any fact without accept. Links must be real web addresses,
// different on each row, and not a search results page. Done hunts show a reference list; the task can be saved
// again, and Try for Gold clears only the checked facts.
// Markup: <div class="hunt" data-hunt="t6"></div> with the usual check, reset and feedback.
export const HUNTS = {};

// ── Profile (kind 'profile'): build an audience profile card for a real product, field by field ──
// { taskKey: { cards: [{ id, label, sector?, img?, credit?, evidence: [fact, …],
//   fields: [{ id, group?, label, ask?, opts: [[key, text], …], ok: [key, …] }] }], why?: [writing] } }
// The evidence file (facts about the product and its audience) is what students reason from, so every
// accepted answer must follow from it. group = a heading before the field ('Primary audience', 'Secondary
// audience', 'Lifestyle'); ok = the accepted options (more than one where the evidence allows it).
// Lifestyle fields work best with distractors from the wrong field (an attitude offered as an interest), so
// students have to know what each term means, not just what fits the product. A wrong field costs gold and
// starts the cooldown; why boxes (as in a spectrum) are soft. Markup: <div class="profile" data-profile="t7"></div>
// with the usual check, reset and feedback. Use for: audience profiles (2.2), and any "fill in the card" analysis.
export const PROFILES = {};

// ── Numbers (kind 'numbers'): real tables of audience statistics, then questions answered from them ──
// { taskKey: { tables: [{ id, title, sector?, img?, head: [col, …], rows: [[cell, …], …], source }],
//   qs: [{ id, q, a: number, tol?: number, before?: '£', unit?: 'million' } | { id, q, a: key, opts: [[key, text], …] }] } }
// A number question takes what the student types ("56.9", "£56.9m", "1,200") and accepts it within tol of a
// (default 0: exact). opts makes it a radio question instead (what the table does and doesn't tell you).
// Columns whose cells are all numbers are right-aligned. Every table needs its real source (who, report, date).
// A wrong answer costs gold and starts the cooldown. Markup: <div class="numbers" data-numbers="t8"></div> with the
// usual check, reset and feedback. Use for: box office, circulation, subscribers, survey results (2.3, 7.3).
export const NUMBERS = {};

// ── Test a survey (kind 'pilot'): run an imaginary student's survey, spot the useless results, rewrite them ──
// { taskKey: { by, run: button label, lines: [{ id, text, result, slip?: { prompt, rules: [{ must | not: regex, msg }],
//   again: [{ when?: regex, show }] } }] } }
// result / show = { title?, bars: [[label, count], …] } | { title?, quotes: [text, …] } | { title?, people: [text, …] },
// or a list of them. Stage 1: Run (free) shows each line's results; the student clicks the ones that are no use to
// the researcher (a wrong check costs time; only flagged cards go green or red). Stage 2: each slip is rewritten in a
// box that starts as the original line. Rules are tested in order (ignoring case) and the first one broken shows its
// msg under the box; a rewrite that works "runs again" and shows the first `again` whose `when` matches it. A rewrite
// that doesn't work costs time. Markup: <div class="pilot" data-pilot="t5"></div>, with the usual check, reset and
// feedback. Built for 2.3 (Jay's Fortnite survey); use for any question-writing slip (surveys, interviews).
export const PILOTS = {};

// ── Hotspot (kind 'hotspot'): click the part of a real poster, still or screen that shows X ──
// { taskKey: { pics: [{ id, img, label, alt?, credit?, zones: { zoneId: { box: [x, y, w, h], label } },
//   finds: [{ id, q, ok: [zoneId, …] }] }] } }
// box = a rectangle in percent of the picture (x, y = its top-left corner), so it fits at any size. Give every
// part a student might click its own zone, not only the right ones: a click in a wrong zone or in no zone
// is wrong, and zone labels name what was clicked in the evidence. Where zones overlap, the smallest wins.
// Students pick a find (a numbered pin), then click the picture to place it; the next unplaced find is picked
// for them. Check marks each pin; a wrong one costs the cooldown. Done pictures outline the right zones.
// ?zones=show outlines every zone, for setting the boxes. hotspotDataProblems(HOTSPOTS.t2) in checkers.test.js
// catches a find whose answer isn't a zone and a box off the picture. Markup: <div class="hotspot"
// data-hotspot="t2"></div> with the usual check, reset and feedback. Built for 4.1 (iconography on a poster).
// Use for: iconography, anchorage, a layout's parts, a camera shot's framing, a game or app screen's parts.
export const HOTSPOTS = {
  // Task 1: a packed magazine cover, then a nearly empty film poster. Boxes are [x, y, w, h] in percent;
  // every part a student might click has a zone, and the smallest zone wins where they overlap.
  layout: {
    pics: [
      { id: 'p_motd', img: 'motd', label: 'Match of the Day magazine: a packed cover',
        alt: 'Match of the Day magazine cover: the masthead top left, four cover lines in a list under it, Harry Kane holding a shirt among other players, a big yellow and red headline A.I. TRANSFER CHAOS!, and the price and barcode bottom right',
        credit: 'Match of the Day magazine, issue 743 · Immediate Media / BBC',
        zones: {
          cover: { box: [0, 0, 100, 100], label: 'Somewhere else on the cover' },
          masthead: { box: [0, 0, 45, 33], label: 'The masthead, MATCH OF THE DAY' },
          cards: { box: [45, 0, 55, 13], label: 'The free cards offer' },
          photo: { box: [41, 9, 59, 48], label: 'The main photo of the players' },
          list: { box: [0, 33, 42, 21], label: 'The list of four cover lines' },
          quiz: { box: [0, 56, 38, 18], label: 'The "Snood are ya?" quiz' },
          headline: { box: [39, 58, 61, 19], label: 'The main headline, A.I. TRANSFER CHAOS!' },
          striker: { box: [0, 75, 33, 18], label: "The Europe's best striker story" },
          nah: { box: [38, 77, 26, 15], label: 'The "Nah, no way bro" story' },
          signings: { box: [80, 76, 20, 12], label: 'The Signings Special bubble' },
          posters: { box: [38, 92, 37, 8], label: 'The free posters along the bottom' },
          banner: { box: [0, 93, 38, 7], label: 'The EPIC UCL POSTERS! banner' },
          price: { box: [75, 88, 25, 12], label: 'The issue number, price and barcode' },
        },
        finds: [
          { id: 'h_align', q: 'Alignment: a list of lines that all start at the same left edge', ok: ['list'] },
          { id: 'h_prox', q: 'Proximity: small details that belong together, grouped in one corner', ok: ['price'] },
          { id: 'h_contrast', q: "Contrast: the main story's headline, which jumps out from the colours around it", ok: ['headline'] },
        ] },
      { id: 'p_elio', img: 'elio', label: 'Elio (2025): a nearly empty film poster',
        alt: 'Elio poster: a dark starry night sky fills the top half; a beam of light from the top right lifts a boy into the air; below are rocks, the sea, a dark beach and the title ELIO in lilac letters across the middle',
        credit: 'Elio (2025) poster · Disney / Pixar',
        zones: {
          sky: { box: [0, 0, 100, 54], label: 'The night sky' },
          beam: { box: [55, 0, 45, 30], label: 'The beam of light' },
          beam2: { box: [38, 28, 40, 13], label: 'The beam of light' },
          beam3: { box: [18, 40, 40, 14], label: 'The beam of light' },
          elio: { box: [66, 21, 22, 13], label: 'Elio, floating up' },
          rocks: { box: [0, 40, 33, 22], label: 'The rocks' },
          sea: { box: [0, 54, 100, 18], label: 'The sea' },
          beach: { box: [0, 72, 100, 28], label: 'The dark beach' },
          title: { box: [13, 70, 75, 24], label: 'The title, ELIO' },
        },
        finds: [
          { id: 'h_white', q: 'White space: the biggest area left empty on purpose', ok: ['sky'] },
          { id: 'h_bright', q: 'Contrast: the brightest part of the poster, against the dark night', ok: ['beam', 'beam2', 'beam3', 'elio'] },
          { id: 'h_centre', q: "Alignment: the part that sits on the poster's centre line", ok: ['title'] },
        ] },
    ],
  },
};

// ── Order (kind 'order'): put cards into a running order, marked position by position ──
// { taskKey: { lists: [{ id, title?, img?, alt?, credit?, ends: [top label, bottom label], keep?: true, shown?,
//   items: [{ id, label, at: n | [n, …], note?, img?, alt? }] }] } }
// img on an item = a key in the page's IMG-DATA block: the card shows that picture beside its label, like a clip on an
// edit timeline (6.2: put a scene's shots into continuity order). Give the list its credit.
// at = the card's right place, counting from the top (1 = first); a list of places where two cards could fairly
// swap (two details of a news story). Cards start in a seeded shuffle with fewer than half in a right place;
// keep: true starts them in the order listed instead (e.g. the order a film shows its scenes, to be put in story
// order). Students drag a card, or use its ▲ ▼ buttons (or the arrow keys on a focused card). Check needs a card
// moved in every list; each card then goes green or red for its place, and each red one says "goes earlier" or
// "goes later" (orderHints); a wrong check costs the cooldown. note shows on each card once the task is done.
// shown: { title, rightTitle?, whereShown?, order: [ids], summary } puts another order of the same cards (a film's
// plot) beside the right one (its story) once done, with the cards it moves picked out (orderMoved) and the summary. Markup: <div class="order"
// data-order="t3"></div> with the usual check, reset and feedback. Put expect(orderDataProblems(ORDERS.t3)).toEqual([])
// in the page's checkers.test.js. Built for 4.3 (a film's story order; an inverted-pyramid news story); use for 6.2 editing.
export const ORDERS = {};

// ── Frame (kind 'frame'): you're the camera. Drag and zoom a 16:9 viewfinder over a film still to frame a shot ──
// { taskKey: { pics: { picId: { img, aspect: width / height, alt?, credit? } },
//   shots: [{ id, pic, ask, include?: [{ box: [x, y, w, h], msg }], minH?, maxH?, tooTight?, tooWide?,
//             thirds?: { x, tol?, msg } }] } }
// A frame is [x, y, w] in percent of the picture (its height follows from the 16:9 shape: frameH). A shot is
// right when every include box is inside the frame and the frame's height (in percent of the picture's height)
// is between minH and maxH; thirds puts the point x (percent of the picture's width) on one of the frame's two
// upright third lines, within tol (a share of the frame's width, default 0.07). Rules are tested in that order
// and the first one broken gives the hint shown under the shot after a check, so give every rule a msg that says
// what to change, never the answer. Shots start un-framed; Check needs every one framed. A wrong check costs the
// cooldown. ?zones=show outlines the include boxes, for setting them. Put
// expect(frameDataProblems(FRAMES.<key>)).toEqual([]) in the page's checkers.test.js: it checks that every box
// is on its picture and that each shot can be framed. Markup: <div class="frame" data-frame="cam"></div> with
// the usual check, reset and feedback. Built for 6.1 (shot types, the rule of thirds); use for any "frame it" task.
export const FRAMES = {};
export const FRAME_SHAPE = 16 / 9;
// The frame's height in percent of the picture's height, for a frame w percent of its width.
export const frameH = (aspect, w) => w * aspect / FRAME_SHAPE;
// The widest frame that fits on the picture, in percent of its width.
export const frameMaxW = aspect => Math.min(100, 100 * FRAME_SHAPE / aspect);
// '' when the frame f = [x, y, w] gives the shot asked for; otherwise the hint for the first rule it breaks.
export function frameProblem(shot, f, aspect) {
  if (!Array.isArray(f) || f.length < 3) return 'Frame this shot first.';
  const [x, y, w] = f, h = frameH(aspect, w), e = 0.3;
  for (const inc of shot.include || []) {
    const [bx, by, bw, bh] = inc.box;
    if (bx < x - e || by < y - e || bx + bw > x + w + e || by + bh > y + h + e) return inc.msg;
  }
  if (shot.minH && h < shot.minH) return shot.tooTight;
  if (shot.maxH && h > shot.maxH) return shot.tooWide;
  if (shot.thirds) {
    const at = (shot.thirds.x - x) / w, tol = shot.thirds.tol ?? 0.07;
    if (Math.abs(at - 1 / 3) > tol && Math.abs(at - 2 / 3) > tol) return shot.thirds.msg;
  }
  return '';
}
// given[shotId] = [x, y, w].
export function markFrame(taskKey, given) {
  const fr = FRAMES[taskKey];
  return Object.fromEntries(fr.shots.map(s => [s.id, !frameProblem(s, given[s.id], fr.pics[s.pic].aspect)]));
}
// '' once every shot has been framed.
export const frameBlocker = (fr, given) =>
  fr.shots.some(s => !Array.isArray(given[s.id])) ? '🎥 Frame every shot first: drag the viewfinder and zoom it.' : '';
// A frame that gives the shot (searching in steps of 1%), or null: proves each shot can be done.
export function frameSolution(shot, aspect) {
  const maxW = frameMaxW(aspect);
  for (let w = maxW; w >= 3; w -= 0.5) {
    const h = frameH(aspect, w);
    for (let x = 0; x + w <= 100.01; x += 1) for (let y = 0; y + h <= 100.01; y += 1)
      if (!frameProblem(shot, [x, y, w], aspect)) return [x, y, w];
  }
  return null;
}
// Data mistakes: a box off its picture, an unknown picture, a rule with no hint, or a shot nobody could frame.
export function frameDataProblems(fr) {
  const out = [];
  for (const s of fr.shots) {
    const pic = fr.pics[s.pic];
    if (!pic) { out.push(`${s.id}: no picture '${s.pic}'`); continue; }
    for (const inc of s.include || []) {
      const [x, y, w, h] = inc.box;
      if (!(w > 0 && h > 0 && x >= 0 && y >= 0 && x + w <= 100.01 && y + h <= 100.01)) out.push(`${s.id}: box off the picture`);
      if (!inc.msg) out.push(`${s.id}: an include box has no msg`);
    }
    if (s.minH && !s.tooTight) out.push(`${s.id}: minH needs tooTight`);
    if (s.maxH && !s.tooWide) out.push(`${s.id}: maxH needs tooWide`);
    if (s.thirds && !s.thirds.msg) out.push(`${s.id}: thirds needs a msg`);
    if (!frameSolution(s, pic.aspect)) out.push(`${s.id}: no frame gives this shot`);
  }
  return out;
}

// ── Glossary: [pattern, meaning] for every word a typical 13-year-old might not know ──
// The page underlines each match in the task content (questions, options, clues, paragraphs, prompts,
// goals) and shows the meaning on hover, focus or tap; the .terms boxes and help panels are skipped.
// pattern is a case-insensitive regex fragment matched as whole words: 'shareholders?', 'TV licence|licence fee'.
// Use (?:…) for groups, never (…). Keep each meaning under about 80 characters and in plain words.
// Include the lesson's spec terms wherever they turn up as answer options, plus everyday-but-tricky words
// (shareholders, poverty, box office); leave out words students know (entertain, volunteers, streaming).
export const GLOSSARY = [
  ['masthead', "A magazine's or newspaper's name, in big letters across the top"],
  ['cover lines?', 'The short lines on a cover that say what is inside'],
  ['typefaces?', 'A design of letters, such as Arial or Times New Roman'],
  ['fonts?', 'A typeface in one style, chosen in the software'],
  ['sans serif', 'Plain ends, no feet on the letters (Metro)'],
  ['serifs?', 'Small feet on letters (The Times)'],
  ['letter spacing', 'The gaps between letters'],
  ['line height', 'The gaps between lines of text'],
  ['readab(?:ility|le)', 'How easy the words are to read, at a glance and from far away'],
  ['depth of field', 'How much is sharp, from front to back'],
  ['lighting effects?', 'How the light falls on a scene; it sets the mood'],
  ['filters?', 'An effect from the Filter menu that changes the whole picture'],
  ['adjustment layers?', 'A layer that changes the colours of the layers under it'],
  ['saturation', 'How strong the colours are: low saturation looks greyish'],
  ['tracking', "Photoshop's name for letter spacing"],
  ['leading', "Photoshop's name for line height"],
  ['opacity', 'How see-through a layer is: 100% is solid'],
  ['alignment', 'Lining things up along the same edge or centre line'],
  ['white space', 'Empty on purpose'],
  ['proximity', 'Grouped close together'],
  ['contrast', 'Very different things side by side, so one stands out'],
  ['symmetrical', 'The same on both sides'],
  ['asymmetrical', 'Different on each side, but still steady'],
  ['repetition', 'Using the same colour, shape or style again and again'],
  ['elegant', 'Stylish and graceful'],
  ['mysterious', 'Strange and hard to explain'],
  ['neon', 'Bright glowing light from coloured tube signs'],
  ['distort(?:ed|ing)?', 'Bend or stretch part of a picture'],
];
export function glossaryDef(word) {
  return GLOSSARY.find(([p]) => new RegExp(`^(?:${p})$`, 'i').test(word))?.[1];
}

// ── Marking ─────────────────────────────────────────────────────────────────
// Each returns { questionId: true/false } so the page can colour every question.
export function markReveal(taskKey, given) {
  return Object.fromEntries(REVEALS[taskKey].rounds.map(r => [r.id, given[r.id] === r.a]));
}
// Stars for solving a round after seeing `shown` clues: 3 on the first clue, 2 on the second, then 1.
export const starsFor = shown => Math.max(1, 4 - shown);

export function markSpotFlags(taskKey, given) {
  return Object.fromEntries(SPOTS[taskKey].parts.map(p => [p.id, !!given[p.id] === !!p.fix]));
}
export function markSpot(taskKey, given) {
  const res = markSpotFlags(taskKey, given);
  for (const p of SPOTS[taskKey].parts) if (p.fix) res[p.id + '_fix'] = given[p.id + '_fix'] === p.fix.a;
  return res;
}

// Fix the slip: given[lineId] = the chosen version's key (absent = kept as it is).
// Marks only the changed lines; a slip left alone isn't marked, so a check never shows where it is.
export function markFixLines(lines, given) {
  return Object.fromEntries(lines.filter(l => given[l.id]).map(l => [l.id, given[l.id] === l.a]));
}
export const markFix = (taskKey, given) => markFixLines(FIXES[taskKey].lines, given);
// How many slips haven't been changed yet.
export const fixLeftLines = (lines, given) => lines.filter(l => l.a !== 'keep' && !given[l.id]).length;
export const fixLeft = (taskKey, given) => fixLeftLines(FIXES[taskKey].lines, given);
// Data mistakes that would give the slips away or make a line impossible: [] when the lines are fine.
export function fixDataProblems(lines) {
  const out = [];
  for (const l of lines) {
    const keys = l.opts.map(o => o[0]);
    if (l.opts.length !== 3) out.push(`${l.id}: needs exactly 3 opts, has ${l.opts.length}`);
    if (new Set(keys).size !== keys.length || keys.includes('keep')) out.push(`${l.id}: opt keys must be different and not 'keep'`);
    if (l.a !== 'keep' && !keys.includes(l.a)) out.push(`${l.id}: answer '${l.a}' isn't one of its opts`);
    if (l.opts.some(o => o[1].trim() === l.text.trim())) out.push(`${l.id}: an opt is the same as the line`);
  }
  if (!lines.some(l => l.a !== 'keep')) out.push('no line is a slip');
  return out;
}

// ── Guards against gaming a check (Nick, 2026-11-17) ─────────────────────────
// Seen in 3.1: every card into the first box, check, every red card into the second, check, the rest into the
// third. That finishes a sort without reading a card. So a check can't run until the task is really attempted
// (no time lost), and a check with more than half wrong says how many, not which.
const wordsOf = t => String(t || '').toLowerCase().match(/[a-z][a-z'’-]*/g) || [];
// How many cards each box of a sort takes (each box shows it: "2 / 3").
export function binCounts(items) {
  const n = {};
  for (const it of items) n[it.bin] = (n[it.bin] || 0) + 1;
  return n;
}
// '' when a sort or spectrum can be checked: every card placed and, in a sort, each box holding its share.
export function sortBlocker(sort, given) {
  if (sort.items.some(it => !given[it.id])) return sort.zones ? '📥 Place every card on the line first.' : '📥 Put every card in a box first.';
  if (!sort.bins) return '';
  const want = binCounts(sort.items);
  const off = sort.bins.some(([b]) => sort.items.filter(it => given[it.id] === b).length !== (want[b] || 0));
  return off ? '📥 Each box takes the number of cards shown on it. Move cards until every box is full.' : '';
}
// '' when every question has an answer.
export const unansweredBlocker = (ids, given) =>
  ids.some(id => !String(given[id] ?? '').trim()) ? '📥 Answer every question first.' : '';
// '' unless more are flagged (or changed) than there are slips: flagging everything would show where they are.
export function overBlocker(n, slips, noun, verb = 'flagged', thing = '', undo = 'Un-flag the ones you are least sure of.') {
  if (n <= slips) return '';
  return `📥 You've ${verb} ${n}${thing}, but there ${slips === 1 ? `is only 1 ${noun}` : `are only ${slips} ${noun}s`}. ${undo}`;
}
// More than half of these marked answers wrong: the check says how many, not which.
export const tooManyWrong = (res, ids) => ids.length > 0 && ids.filter(id => res[id] === false).length * 2 > ids.length;
// Writing must be mostly the student's own words: at least half its minimum length outside any run of four
// words copied from the question, its "ask" line or its starter (pasting the question back in isn't an answer;
// reusing its key words is fine).
export function ownWords(w, text) {
  if (w.short) return true;
  const runs = new Set();
  for (const part of [w.prompt, w.ask, w.starter].join('.').split(/[.,;:?!…()"“”]+/)) {
    const ws = wordsOf(part);
    for (let k = 0; k + 4 <= ws.length; k++) runs.add(ws.slice(k, k + 4).join(' '));
  }
  const ws = wordsOf(text), copied = new Array(ws.length).fill(false);
  for (let k = 0; k + 4 <= ws.length; k++) if (runs.has(ws.slice(k, k + 4).join(' '))) copied.fill(true, k, k + 4);
  return copied.filter(c => !c).length >= Math.ceil((w.minWords || 4) / 2);
}
// The same answer pasted into two boxes of one task: the later box doesn't count.
export function pastedTwice(list, given) {
  const seen = new Set(), out = new Set();
  for (const w of list) {
    if (w.short) continue;
    const s = String(given[w.id] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!s) continue;
    if (seen.has(s)) out.add(w.id); else seen.add(s);
  }
  return out;
}

export function markChoices(taskKey, given) {
  return Object.fromEntries(Object.entries(CHOICES[taskKey]).map(([id, c]) => [id, given[id] === c.a]));
}

export function markSort(taskKey, given) {
  return Object.fromEntries(SORTS[taskKey].items.map(it => [it.id, given[it.id] === it.bin]));
}

export function markWriting(taskKey, given) {
  const twice = pastedTwice(WRITING[taskKey], given);
  return Object.fromEntries(WRITING[taskKey].map(w => [w.id, markWriteQ(w, given) && !twice.has(w.id)]));
}
// One writing question: a real sentence (or name), not a copy of another answer, with a word from each bank.
export function markWriteQ(w, given) {
  const real = w.short ? isRealName(given[w.id]) : isRealSentence(given[w.id], w.minWords) && ownWords(w, given[w.id]);
  const differs = !w.differentFrom || squash(given[w.id]) !== squash(given[w.differentFrom]);
  const worded = (w.words || []).every(bank => bank.some(x => usesWord(given[w.id], x)));
  return real && differs && worded;
}
const squash = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function markSpectrum(taskKey, given) {
  const sp = SPECTRUMS[taskKey];
  const res = Object.fromEntries(sp.items.map(it => [it.id, it.ok.includes(given[it.id])]));
  for (const w of sp.why || []) res[w.id] = markWriteQ(w, given);
  return res;
}

export function markPilotFlags(taskKey, given) {
  return Object.fromEntries(PILOTS[taskKey].lines.map(l => [l.id, !!given[l.id] === !!l.slip]));
}
export function markPilot(taskKey, given) {
  const res = markPilotFlags(taskKey, given);
  for (const l of PILOTS[taskKey].lines) if (l.slip) res[l.id + '_re'] = !pilotProblem(l, given[l.id + '_re'] ?? l.text);
  return res;
}
// What's still wrong with a rewritten line ('' when it works).
export function pilotProblem(line, text) {
  const t = String(text ?? '');
  if (squash(t) === squash(line.text)) return 'This is still the original: change it.';
  if (!isRealSentence(t, 4)) return 'Write it out in full.';
  for (const r of line.slip.rules) {
    const hit = new RegExp(r.must ?? r.not, 'i').test(t);
    if (r.must ? !hit : hit) return r.msg;
  }
  return '';
}
// The new results a working rewrite gets when it runs again.
export function pilotAgain(line, text) {
  const a = line.slip.again.find(x => !x.when || new RegExp(x.when, 'i').test(String(text ?? '')));
  return a ? [].concat(a.show) : [];
}

export function markNumbers(taskKey, given) {
  return Object.fromEntries(NUMBERS[taskKey].qs.map(q => [q.id, q.opts ? given[q.id] === q.a
    : Math.abs(parseNumber(given[q.id]) - q.a) <= (q.tol || 0)]));
}
// The first number in what was typed, ignoring £, %, spaces and thousands commas ("£56.9m" → 56.9); NaN if none.
export function parseNumber(text) {
  const m = String(text ?? '').replace(/(\d),(?=\d{3}\b)/g, '$1').match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : NaN;
}

export function markProfile(taskKey, given) {
  const pr = PROFILES[taskKey], res = {};
  for (const c of pr.cards) for (const f of c.fields) res[f.id] = f.ok.includes(given[f.id]);
  for (const w of pr.why || []) res[w.id] = markWriteQ(w, given);
  return res;
}

// The zone under a point (x, y in percent of the picture): the smallest box holding it, or 'miss'.
export function zoneAt(pic, x, y) {
  let best = 'miss', area = Infinity;
  for (const [id, z] of Object.entries(pic.zones)) {
    const [zx, zy, w, h] = z.box;
    if (x >= zx && x <= zx + w && y >= zy && y <= zy + h && w * h < area) { best = id; area = w * h; }
  }
  return best;
}
// given[findId] = the zone its pin is in ('miss' outside every zone).
export function markHotspot(taskKey, given) {
  return Object.fromEntries(HOTSPOTS[taskKey].pics.flatMap(p => p.finds.map(f => [f.id, f.ok.includes(given[f.id])])));
}
// '' when every pin has been placed.
export function hotspotBlocker(hs, given) {
  return hs.pics.some(p => p.finds.some(f => !given[f.id])) ? '📍 Place every pin on its picture first.' : '';
}
// Data mistakes: a find whose answer isn't one of its picture's zones, or a box off the picture. [] when fine.
export function hotspotDataProblems(hs) {
  const out = [];
  for (const p of hs.pics) {
    for (const [id, z] of Object.entries(p.zones)) {
      const [x, y, w, h] = z.box;
      if (!(w > 0 && h > 0 && x >= 0 && y >= 0 && x + w <= 100.01 && y + h <= 100.01)) out.push(`${p.id}.${id}: box off the picture`);
      if (!z.label) out.push(`${p.id}.${id}: no label`);
    }
    for (const f of p.finds) {
      if (!f.ok.length) out.push(`${f.id}: no right zone`);
      for (const z of f.ok) if (!p.zones[z]) out.push(`${f.id}: '${z}' isn't a zone of ${p.id}`);
    }
  }
  return out;
}

// ── Order ──
const placesOf = it => [].concat(it.at);
// { itemId: true/false } for the cards in this order (item ids, top first).
export function markOrderList(list, ids) {
  const order = Array.isArray(ids) ? ids : [];
  return Object.fromEntries(list.items.map(it => [it.id, placesOf(it).includes(order.indexOf(it.id) + 1)]));
}
// given[listId] = the student's order (item ids, top first).
export function markOrder(taskKey, given) {
  return Object.assign({}, ...ORDERS[taskKey].lists.map(l => markOrderList(l, given[l.id])));
}
// One right order (cards sorted by their first right place).
export const orderAnswer = list => list.items.slice().sort((a, b) => Math.min(...placesOf(a)) - Math.min(...placesOf(b))).map(it => it.id);
// The cards one order moves compared with another: those outside the longest run both keep in the same order.
// Used for a done list's `shown` order (the plot beside the story): Wicked's plot moves one card, the party.
export function orderMoved(from, to) {
  const n = from.length, m = to.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i][j] = from[i] === to[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const kept = new Set();
  for (let i = 0, j = 0; i < n && j < m;) {
    if (from[i] === to[j]) { kept.add(from[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  return from.filter(id => !kept.has(id));
}
export function ordinal(n) {
  if (n % 100 >= 11 && n % 100 <= 13) return n + 'th';
  return n + (['th', 'st', 'nd', 'rd'][n % 10] || 'th');
}
// Which way each misplaced card should move: { id: 'up' | 'down' } (cards already in a right place are left out).
// Position marking is harsh (one card too high pushes every card under it a place down), so a wrong check shows
// every card's mark plus these arrows rather than hiding which are wrong (Nick, 2026-11-27: 4.3's Wicked task).
export function orderHints(list, ids) {
  const order = Array.isArray(ids) ? ids : [], out = {};
  for (const it of list.items) {
    const pos = order.indexOf(it.id) + 1, places = placesOf(it);
    if (!pos || places.includes(pos)) continue;
    const near = places.reduce((best, p) => Math.abs(p - pos) < Math.abs(best - pos) ? p : best);
    out[it.id] = near < pos ? 'up' : 'down';
  }
  return out;
}
// The order the cards start in: as listed (keep), or a seeded shuffle with fewer than half in a right place.
export function orderStart(list, rnd = Math.random) {
  if (list.keep) return list.items.map(it => it.id);
  let ids = list.items.map(it => it.id);
  for (let k = 0; k < 60; k++) {
    ids = shuffled(list.items, rnd).map(it => it.id);
    if (Object.values(markOrderList(list, ids)).filter(Boolean).length * 2 < ids.length) break;
  }
  return ids;
}
// '' once a card has been moved in every list (given[listId + '_moved']).
export const orderBlocker = (od, given) =>
  od.lists.some(l => !given[l.id + '_moved']) ? '📥 Put the cards in order first: drag them, or use the ▲ ▼ buttons.' : '';
// Data mistakes: a place off the list, no right order, a duplicate id, or a kept start that is already right.
export function orderDataProblems(od) {
  const out = [], seen = new Set();
  for (const l of od.lists) {
    const n = l.items.length;
    if (n < 3) out.push(`${l.id}: needs at least 3 cards`);
    if (!Array.isArray(l.ends) || l.ends.length !== 2) out.push(`${l.id}: needs ends: [top, bottom]`);
    for (const it of l.items) {
      if (seen.has(it.id)) out.push(`${it.id}: id used twice`);
      seen.add(it.id);
      if (!placesOf(it).length || placesOf(it).some(p => !Number.isInteger(p) || p < 1 || p > n)) out.push(`${it.id}: at must be places 1–${n}`);
    }
    if (!Object.values(markOrderList(l, orderAnswer(l))).every(Boolean)) out.push(`${l.id}: the places don't make one right order`);
    if (l.keep && Object.values(markOrderList(l, orderStart(l))).every(Boolean)) out.push(`${l.id}: keep starts it already in order`);
    if (l.shown) {
      const ids = l.items.map(it => it.id), o = l.shown.order || [];
      if (o.length !== ids.length || !ids.every(id => o.includes(id))) out.push(`${l.id}: shown.order must list every card once`);
      else if (!orderMoved(o, orderAnswer(l)).length) out.push(`${l.id}: shown.order is the same as the right order`);
      if (!l.shown.title || !l.shown.summary) out.push(`${l.id}: shown needs a title and a summary`);
    }
  }
  return out;
}

export function markHunt(taskKey, given) {
  const hunt = HUNTS[taskKey], res = {}, seen = new Set();
  for (const r of hunt.rows) {
    const g = f => given[`${r.id}_${f}`], note = r.note || hunt.note;
    if (r.pick) res[r.id + '_prod'] = isRealName(g('prod'));
    res[r.id + '_fact'] = r.accept ? factMatches(g('fact'), r.accept)
      : isRealSentence(g('fact'), r.minWords || 5) && (!r.number || /\d/.test(g('fact') || ''));
    if (!r.primary) {
      const u = linkKey(g('url'));
      res[r.id + '_url'] = isRealUrl(g('url')) && !seen.has(u);
      seen.add(u);
    }
    res[r.id + '_who'] = isRealName(g('who'));
    if (note) {
      const words = (r.primary && note.primaryWords) || note.words || [];
      res[r.id + '_note'] = isRealSentence(g('note'), note.minWords || 8) && words.every(bank => bank.some(x => usesWord(g('note'), x)));
    }
  }
  return res;
}

// The answers that are writing, links or names: they go red when missing but never cost gold or time.
export function softIds(task) {
  if (task.kind === 'spectrum') return new Set((SPECTRUMS[task.key].why || []).map(w => w.id));
  if (task.kind === 'profile') return new Set((PROFILES[task.key].why || []).map(w => w.id));
  if (task.kind === 'hunt') return new Set(HUNTS[task.key].rows.flatMap(r =>
    ['_prod', '_url', '_who', '_note', ...(r.accept ? [] : ['_fact'])].map(f => r.id + f)));
  return new Set();
}

// A fact matches if any accepted answer appears in it, ignoring case, spaces and punctuation ("Hawkins, Indiana").
export function factMatches(text, accept) {
  const t = squash(text);
  return !!t && accept.some(a => t.includes(squash(a)));
}

// A real web address copied from the address bar: no spaces, a proper domain, and not a search results page.
export function isRealUrl(text) {
  const u = parseUrl(text);
  return !!u && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname) && !isSearchLink(text);
}
// A Google, Bing, DuckDuckGo or Yahoo results page: the search, not the source.
export function isSearchLink(text) {
  const u = parseUrl(text);
  return !!u && /(^|\.)(google|bing|duckduckgo|yahoo|ecosia)\./i.test(u.hostname) && (/^\/search/i.test(u.pathname) || u.searchParams.has('q'));
}
function parseUrl(text) {
  const t = String(text || '').trim();
  if (!t || /\s/.test(t)) return null;
  try { return new URL(/^https?:\/\//i.test(t) ? t : 'https://' + t); } catch { return null; }
}
// Two links are the same page if they match without http(s)://, www. and a trailing slash.
const linkKey = t => String(t || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');

// Does the text use this word or phrase in any form? Each word of 3+ letters must appear as the start
// of a word ("generating a profit" uses "generate profit"; "accessibility" uses "accessible").
export function usesWord(text, phrase) {
  const words = String(text || '').toLowerCase().split(/[^a-z]+/);
  return phrase.toLowerCase().split(/[^a-z]+/).filter(x => x.length >= 3)
    .every(x => words.some(w => w.startsWith(x.slice(0, Math.max(4, Math.min(x.length - 3, 5))))));
}

// A name such as "EA FC 25" or "Metro": at least two letters, not one key held down.
export function isRealName(text) {
  const t = String(text || '').trim();
  return (t.match(/[a-z]/gi) || []).length >= 2 && new Set(t.toLowerCase().replace(/\s/g, '')).size >= 2;
}

export function allCorrect(result) {
  const v = Object.values(result);
  return v.length > 0 && v.every(Boolean);
}

// A real answer, not "asdf asdf asdf": enough words, mostly different, mostly made of letters.
export function isRealSentence(text, minWords = 4) {
  const words = String(text || '').toLowerCase().match(/[a-z][a-z'’-]*/g) || [];
  if (words.length < minWords) return false;
  if (new Set(words).size < Math.ceil(words.length * 0.6)) return false;
  if (words.some(w => w.length > 25)) return false;
  return words.filter(w => /[aeiouy]/.test(w)).length >= Math.ceil(words.length * 0.8);
}

// A wrong check costs 10 s, every time: enough to stop guessing, not so long it punishes (Nick, 2026-11-12).
export function cooldownSeconds() {
  return 10;
}

// House scoring: 80 for finishing every task, 20 more for getting them right first time. An assessment task
// (once: true) scores the share of its questions right instead; weight: n counts a task n times.
export function calcScore(completed, firstAttempt, answers = {}) {
  const idx = coreTasks(), w = i => TASKS[i].weight || 1;
  const total = idx.reduce((sum, i) => sum + w(i), 0);
  const pts = idx.filter(i => completed[i]).reduce((sum, i) =>
    sum + w(i) * (TASKS[i].once ? onceShare(TASKS[i].key, answers) * 100 : 80 + (firstAttempt[i] ? 20 : 0)), 0);
  return Math.round(pts / total);
}
// The share (0–1) of an assessment choice task's questions answered right.
export function onceShare(taskKey, given) {
  const v = Object.values(markChoices(taskKey, given));
  return v.length ? v.filter(Boolean).length / v.length : 0;
}

// The Warm-up (level: 'support') counts like a core task (Nick, 2026-12-08: it checks the knowledge the
// tasks need). Challenges (level: 'challenge') never count towards the score, gold or "all done", so nobody
// loses marks for skipping one. They still send their evidence.
const coreTasks = () => TASKS.map((t, i) => (t.level === 'challenge' ? -1 : i)).filter(i => i >= 0);
export const coreDone = completed => coreTasks().every(i => completed[i]);
export const coreGold = firstAttempt => coreTasks().every(i => firstAttempt[i]);

// ── Per-student order (seeded, so neighbours see different orders) ──────────
export function seededRandom(seed) {
  let s = 0;
  for (const ch of String(seed).toUpperCase()) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  if (!s) s = 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;  s >>>= 0;
    return s / 4294967296;
  };
}

export function shuffled(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
