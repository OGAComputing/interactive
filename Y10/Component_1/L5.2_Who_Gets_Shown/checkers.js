// checkers.js for 5.2 Who Gets Shown? (built from _templates/BTEC_Y10.html; the kinds' data shapes are
// documented in _templates/BTEC_Y10_checkers.js). Pure functions and data only (no DOM), so checkers.test.js
// can test every answer in Vitest.

// ── Task list ───────────────────────────────────────────────────────────────
// 5.2 Representation 1: Who Gets Shown? (x.2, the later half of week 5's double; B1 representation).
// Part 1 teaches representation (a chosen version of people, places, issues and events) and stereotyping (the spec's
// "use of stereotyping") and its consequences. Part 2 teaches under-representation and misrepresentation: these two
// are in the Teacher Guide's B1 content, not the spec's bullets, but the MTP names them for this lesson.
// The MTP's make: what's included and left out in one cover (FIFA 23's two covers, Task 4).
// Moderators penalise writing about the real person (a star's own life) instead of how the product represents them:
// Task 2 has that slip. Positive/negative representation, positioning and identification are 5.3.
// Kinds: sort (Warm-up), choice, spot, write (★), sort, write, write (★); 5.1 ran sort, choice, spectrum, profile, write.
export const TASKS = [
  { key: 'stereo', kind: 'choice' },                              // 1 · Spot the stereotype
  { key: 'peach', kind: 'spot' },                                 // 2 · Peach, then and now
  { key: 'kinds', kind: 'sort', part: 2 },                        // 3 · Stereotyped, left out or shown wrongly?
  { key: 'make', kind: 'write', part: 2 },                        // 4 · In and out: FIFA 23's covers
  { key: 'warm', kind: 'sort', level: 'support' },                // Warm-up · A whole group, or one person?
  { key: 'stereome', kind: 'write', level: 'challenge' },         // ★ A stereotype you've seen (Part 1, while waiting)
  { key: 'lineup', kind: 'write', level: 'challenge', part: 2 },  // ★ Fix the line-up
  { key: 'ps', kind: 'write', level: 'challenge', part: 2 },      // ★ Photoshop: add who was left out (week 5 filler)
];
export const TASK_COUNT = TASKS.length;

// ── Lesson parts: teach → tasks → teach → tasks (Nick, 2026-11-06) ──
// Part 2 (under-representation and misrepresentation) opens with its word, shown on the Part 2 task slide.
export const UNLOCK = { 2: 'emoji' };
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
// Option order is seeded per student. Keep the options a similar length: the right answer must not be the longest.
const JOCK = ['jock', 'The strong one with no brains'], STEP = ['step', 'The wicked stepmother'],
  NERD = ['nerd', 'The awkward genius'], MAD = ['mad', 'The mad scientist'],
  DAMSEL = ['damsel', 'The princess who needs saving'];
export const CHOICES = {
  // Task 1: four real characters, each built on a stereotype, then two questions on what stereotypes do.
  stereo: {
    q_gaston: { q: 'Gaston in Beauty and the Beast (1991) has huge muscles, wins every fight and loves looking at himself in the mirror. He picks up Belle\'s book and asks how she can read it with no pictures. Which stereotype is he built on?',
      a: 'jock', opts: [JOCK, NERD, MAD, DAMSEL], img: 'gaston', alt: 'Gaston from Beauty and the Beast (1991), flexing his muscles in the tavern',
      credit: 'Beauty and the Beast (1991) · Walt Disney Animation Studios' },
    q_tremaine: { q: 'In Cinderella (1950), Lady Tremaine makes Cinderella cook, clean and scrub floors, and spoils her own two daughters. She has married Cinderella\'s father. Which stereotype is she built on?',
      a: 'step', opts: [STEP, DAMSEL, JOCK, NERD], img: 'tremaine', alt: 'Lady Tremaine from Cinderella (1950), looking down coldly',
      credit: 'Cinderella (1950) · Walt Disney Productions' },
    q_sheldon: { q: 'Sheldon Cooper in The Big Bang Theory (2007–2019) is a brilliant physicist, but he finds friendship, jokes and small talk confusing, and has a fixed spot on the sofa. Which stereotype is he built on?',
      a: 'nerd', opts: [NERD, MAD, JOCK, STEP], img: 'sheldon', alt: 'Jim Parsons as Sheldon Cooper in a publicity picture for The Big Bang Theory',
      credit: 'The Big Bang Theory (2007–2019), publicity still · Chuck Lorre Productions / Warner Bros. Television' },
    q_doof: { q: 'Dr Doofenshmirtz in Phineas and Ferb (2007–) wears a white lab coat, builds a new "-inator" machine every episode and plans to take over the Tri-State Area. Which stereotype is he built on?',
      a: 'mad', opts: [MAD, NERD, STEP, JOCK], img: 'doofenshmirtz', alt: 'Dr Doofenshmirtz from Phineas and Ferb in his lab coat, beside one of his machines',
      credit: 'Phineas and Ferb (2007–) · Disney Television Animation' },
    q_draw: { q: 'In the 1960s and 70s, when children were asked to "draw a scientist", fewer than 1 in 100 drew a woman. By 2016 it was about 1 in 4. Why do so many children still draw a man in a lab coat?',
      a: 'seen', opts: [['seen', 'Films and TV keep showing them that way'], ['true', 'Only men are allowed to work as scientists'],
        ['coat', 'A lab coat is hard to draw on a woman'], ['old', 'The children had never met any grown-up']] },
    q_lego: { q: 'A survey for LEGO in 2021 found that 71% of boys worried they would be made fun of if they played with toys seen as "for girls". What does this show about stereotypes?',
      a: 'limit', opts: [['limit', 'They can stop people enjoying things'], ['true', 'They prove some toys really are for girls'],
        ['joke', 'They are only jokes, so they hurt nobody'], ['help', 'They help children pick the best toys']] },
  },
};

// ── Sorts: { taskKey: { bins: [[key, label], …], items: [{ id, label, bin, note? }] } } ──
export const SORTS = {
  // Task 3: nine real cases, three of each. Each card says what the product did, never which kind it is.
  kinds: {
    bins: [['stereo', 'Stereotype'], ['under', 'Under-representation'], ['mis', 'Misrepresentation']],
    items: [
      { id: 'k_lego', label: 'LEGO Friends (2012): a range made for girls, full of pink cafés, beauty salons and horse stables, as if all girls like the same things.', bin: 'stereo',
        note: 'One fixed, simple idea about a whole group: girls.' },
      { id: 'k_dads', label: 'Homer Simpson and Daddy Pig: dads shown as lazy, clumsy and clueless, while the mums sort everything out.', bin: 'stereo',
        note: 'The same simple idea about dads, repeated in show after show.' },
      { id: 'k_accent', label: 'Shere Khan (The Jungle Book, 1967) and Captain Hook (Peter Pan, 1953): Disney\'s villains often speak with a posh English accent.', bin: 'stereo',
        note: 'Repeated so often that "posh English = baddie" became a fixed idea.' },
      { id: 'k_emoji', label: 'Emoji: until 2015, every face and hand emoji came in only one pale or yellow skin colour.', bin: 'under',
        note: 'Most of the world\'s people couldn\'t show themselves at all. Skin tones came in 2015.' },
      { id: 'k_fifa', label: 'FIFA games: the first came out in 1993, but there were no women\'s teams to play as until FIFA 16, in 2015.', bin: 'under',
        note: 'Women footballers were left out of the game for 22 years.' },
      { id: 'k_barbie', label: 'Barbie: until 2016, every Barbie doll had the same tall, thin body. Dolls in other shapes, and one in a wheelchair, came later.', bin: 'under',
        note: 'Most body shapes, and disabled people, were hardly shown.' },
      { id: 'k_jaws', label: 'Jaws (1975): a great white shark hunts people on purpose. Real sharks very rarely attack people, and the book\'s writer later said he regretted it.', bin: 'mis',
        note: 'Sharks shown in a false way: Peter Benchley spent years campaigning to protect them.' },
      { id: 'k_wotw', label: 'War of the Worlds (1938): the next day\'s newspapers said the radio play caused mass panic across America. Most listeners weren\'t fooled at all.', bin: 'mis',
        note: 'An event shown in a false way: the papers exaggerated the panic.' },
      { id: 'k_aladdin', label: 'Aladdin (1992): its first song said the Arabian city was a place "where they cut off your ear if they don\'t like your face". Disney changed the line in 1993.', bin: 'mis',
        note: 'A place and its people shown as cruel. Arab Americans complained, so the line went.' },
    ],
  },
  // Warm-up: is it a stereotype about a whole group, or about one person? The definitions are open above the cards.
  warm: {
    bins: [['group', 'Stereotype: a whole group'], ['one', 'Not a stereotype: one person']],
    items: [
      { id: 'w_gamers', label: 'Gamers are all boys who never go outside.', bin: 'group' },
      { id: 'w_old', label: 'Old people can\'t work a smartphone.', bin: 'group' },
      { id: 'w_girls', label: 'Girls aren\'t into football.', bin: 'group' },
      { id: 'w_teens', label: 'Teenagers are lazy and rude.', bin: 'group' },
      { id: 'w_nan', label: 'My nan plays Candy Crush every morning.', bin: 'one' },
      { id: 'w_kai', label: 'Kai in my class hates football.', bin: 'one' },
      { id: 'w_kerr', label: 'Sam Kerr has scored more goals for Australia than any other player.', bin: 'one' },
      { id: 'w_bro', label: 'My brother never tidies his room.', bin: 'one' },
    ],
  },
};

// ── Writing: { taskKey: [{ id, prompt, starter?, minWords, group?, ask?, words? } | { id, prompt, short: true }] } ──
const REP = ['representation', 'represents', 'represented'];
export const WRITING = {
  // Task 4 (the MTP's make): what FIFA 23's covers include and leave out. Each spec term used by the student.
  make: [
    { id: 'm_shown', group: 'Who is shown', prompt: 'Who does the Ultimate Edition cover show, and how are they shown?',
      ask: '(Where do they stand? How big are they? What are they wearing? How do they look at us?)', starter: 'The cover represents …',
      words: [REP], minWords: 14 },
    { id: 'm_left', group: 'Who is left out', prompt: 'Who is left out of the Standard Edition, and of FIFA games before 2015?',
      ask: '(Who is missing? Who was hardly ever shown?)', starter: 'Women footballers were under-represented because …',
      words: [['under-representation', 'under-represented']], minWords: 14 },
    { id: 'm_stereo', group: 'Stereotypes', prompt: 'Does the Ultimate cover use a stereotype about who plays football, or break one?',
      ask: '(What simple idea do lots of people have about footballers?)', starter: 'The stereotype is that … The cover …',
      words: [['stereotype', 'stereotypical']], minWords: 14 },
    { id: 'm_mis', group: 'Shown wrongly?', prompt: 'Is anyone misrepresented on the covers: shown in a false way? Explain.',
      ask: '(Is anything about Mbappé or Kerr shown falsely, or just left out?)', starter: 'I think … misrepresented, because …',
      words: [['misrepresented', 'misrepresentation']], minWords: 12 },
    { id: 'm_why', group: 'Why and the effect', prompt: 'Why do you think EA put Sam Kerr on the cover, and what effect could it have on its audience?',
      ask: '(Think about who buys and plays FIFA, and who EA wanted to reach.)', starter: 'EA chose to … because … This could make …',
      words: [['audience', 'players', 'fans']], minWords: 16 },
  ],
  // ★ Part 1: a stereotype in a product the student knows, and its consequence.
  stereome: [
    { id: 's_prod', prompt: 'Which film, show, game or advert?', short: true },
    { id: 's_what', prompt: 'Which group does it stereotype, and what simple idea does it show about them?',
      starter: 'It shows … as …', words: [['stereotype', 'stereotypical', 'stereotyped']], minWords: 12 },
    { id: 's_how', prompt: 'How does the product show it? Give one detail: a look, a line, an action or a joke.',
      starter: 'For example, …', minWords: 12 },
    { id: 's_cons', prompt: 'What could be the consequence for people in that group, or for the audience watching?',
      starter: 'This could make people think …', minWords: 12 },
  ],
  // ★ Part 2: a cover, poster or thumbnail the student would change.
  lineup: [
    { id: 'l_prod', prompt: 'Which cover, poster or thumbnail? (A game, film, magazine or YouTube channel.)', short: true },
    { id: 'l_in', prompt: 'Who does it show, and how?', starter: 'It represents …', words: [REP], minWords: 12 },
    { id: 'l_out', prompt: 'Who is left out or hardly shown?', starter: '… are under-represented because …',
      words: [['under-representation', 'under-represented', 'left out']], minWords: 12 },
    { id: 'l_change', prompt: 'What would you change, and what effect would it have on the audience?',
      starter: 'I would … This would make …', words: [['audience']], minWords: 14 },
  ],
  // ★ Photoshop (the week 5 filler: Select and Mask, building on 3.2's Object Selection and layer mask).
  ps: [
    { id: 'p_who', prompt: 'Which cover did you change, and who did you add?', short: true },
    { id: 'p_out', prompt: 'Why was that person, or a group like them, left out of the cover before?', ask: 'Who did the producer choose to show, and who did they leave out?',
      starter: 'They were under-represented because …', words: [['under-represented', 'under-representation']], minWords: 12 },
    { id: 'p_change', prompt: 'What does your cover say now, and who in the audience might feel it is for them?', ask: 'What has changed?',
      starter: 'Now the cover …', words: [['audience']], minWords: 12 },
  ],
};

// ── Reveals: none ──
export const REVEALS = {};

// ── Spot the slip (kind 'spot'): Kai's notes on Princess Peach, then and now ──
// Three slips: representation as "a real person", stereotype as "the only one", and writing about the real voice
// actor instead of how the film represents the character (the slip moderators penalise).
export const SPOTS = {
  peach: {
    by: 'Kai, Year 10 · Notes on how Princess Peach is represented',
    parts: [
      { id: 'p1', text: 'In Super Mario Bros. (1985), Bowser kidnaps Princess Peach, and she waits in his castle for Mario to save her.' },
      { id: 'p2', text: 'This is a representation because Princess Peach is a real person.', fix: { a: 'chose', opts: [
        ['chose', 'It is a representation: Nintendo chose how to show her.'],
        ['real', 'It is a representation: the game shows her exactly as she is.'],
        ['bad', 'It is a representation: Peach is one of the bad characters.']] } },
      { id: 'p3', text: 'It uses a stereotype, because Peach is the only princess in the game.', fix: { a: 'damsel', opts: [
        ['damsel', 'Its stereotype is the woman who waits for a hero.'],
        ['only', 'Its stereotype is that Peach is the only one of her kind.'],
        ['first', 'Its stereotype is that nobody had made a princess before.']] } },
      { id: 'p4', text: 'Nintendo used this story in game after game, so players kept seeing the same simple idea of what women in games do.' },
      { id: 'p5', text: 'In The Super Mario Bros. Movie (2023), Peach rules the Mushroom Kingdom and trains Mario to fight.' },
      { id: 'p6', text: 'This is a better representation because Anya Taylor-Joy, who voices Peach, is a famous film star.', fix: { a: 'leader', opts: [
        ['leader', 'It\'s a new representation: the film shows Peach as a leader.'],
        ['pink', 'It\'s a new representation: Peach still wears a pink dress in the film.'],
        ['money', 'It\'s a new representation: the film made more money than the game.']] } },
      { id: 'p7', text: 'Princess Peach: Showtime! (2024) goes further, because Peach is the hero of her own game and nobody has to save her.' },
    ],
  },
};
export const FIXES = {};

// ── Spectrums, hunts, profiles, numbers, pilots, hotspots and orders: none ──
export const SPECTRUMS = {};
export const HUNTS = {};
export const PROFILES = {};
export const NUMBERS = {};
export const PILOTS = {};
export const HOTSPOTS = {};
export const ORDERS = {};

// ── Glossary: [pattern, meaning] for every word a typical 13-year-old might not know ──
// The three ISYS facts are worded as on the deck: Representation … a chosen version; Stereotype … a fixed, simple
// idea; Under-representation … shown too little.
export const GLOSSARY = [
  ['representations?|represents?|represented', 'A chosen version: how a product shows people, places, issues and events.'],
  ['stereotypes?|stereotyped|stereotyping|stereotypical', 'A fixed, simple idea about a whole group, as if they are all the same.'],
  ['under-representation|under-represented', 'Shown too little: a group left out, or shown much less than in real life.'],
  ['misrepresentation|misrepresented', 'Shown in a false or twisted way.'],
  ['consequences?', 'What happens because of something.'],
  ['physicist', 'A scientist who studies energy, space, light and how things move.'],
  ['kidnaps?|kidnapped', 'Takes someone away by force.'],
  ['regretted', 'Wished he hadn\'t done it.'],
  ['campaigning', 'Working hard, in public, to change something.'],
  ['exaggerated', 'Made it sound bigger or worse than it really was.'],
  ['mass panic', 'Huge numbers of people terrified at the same time.'],
  ['Arab Americans', 'Americans whose families come from Arab countries, such as Egypt or Lebanon.'],
  ['Arabian', 'From Arabia: the part of the Middle East where Arabic is spoken.'],
  ['Tri-State Area', 'The made-up area where Phineas and Ferb is set.'],
  ['stepmother', 'A woman who has married your dad, but isn\'t your mum.'],
  ['awkward', 'Unsure how to act with people, so it feels uncomfortable.'],
  ['Ultimate Edition', 'A dearer version of a game, with extras.'],
  ['Standard Edition', 'The normal, cheapest version of a game.'],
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
