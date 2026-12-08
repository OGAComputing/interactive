// checkers.js for 5.1 Who's Telling It? (built from _templates/BTEC_Y10.html; the kinds' data shapes are
// documented in _templates/BTEC_Y10_checkers.js). Pure functions and data only (no DOM), so checkers.test.js
// can test every answer in Vitest.

// ── Task list ───────────────────────────────────────────────────────────────
// 5.1 Who's Telling It? (a single lesson, B1 narrative). Part 1 teaches characters: character functions (hero,
// villain, helper, mentor: plain words, as the spec names only "character functions") and characterisation through
// STEAL (the Teacher Guide's acronym, named in the MTP). Part 2 teaches point of view, theme, setting and mode of
// address. The MTP's make: map a film's characters (The Wild Robot), compare the address of a news bulletin, a
// magazine cover and a game (the spectrum). "Privileged spectator" is only in the Teacher Guide, so it isn't named.
// Kinds: sort (Warm-up), sort, choice, write (★), spectrum, profile, write, write (★); 4.3 ended order, write, write (★).
export const TASKS = [
  { key: 'chars', kind: 'sort' },                                 // 1 · Map the characters: The Wild Robot (2024)
  { key: 'steal', kind: 'choice' },                               // 2 · STEAL the clues
  { key: 'address', kind: 'spectrum', part: 2 },                  // 3 · Formal or informal? Seven real voices
  { key: 'card', kind: 'profile', part: 2 },                      // 4 · Narrative card: Subnautica and Blue Planet II
  { key: 'words', kind: 'write', part: 2 },                       // 5 · Use the words
  { key: 'warm', kind: 'sort', level: 'support' },                // Warm-up · Who does which job?
  { key: 'stealme', kind: 'write', level: 'challenge' },          // ★ STEAL a character (Part 1, while waiting)
  { key: 'voices', kind: 'write', level: 'challenge', part: 2 },  // ★ One story, three voices
];
export const TASK_COUNT = TASKS.length;

// ── Lesson parts: teach → tasks → teach → tasks (Nick, 2026-11-06) ──
// Part 2 (POV, theme, setting, mode of address) opens with its word, shown on the Part 2 task slide.
export const UNLOCK = { 2: 'address' };
export const TEACHER_WORD = 'outwood';
export const partOf = i => TASKS[i]?.part || 1;
// The highest part this word opens (0 if none). Case, spaces and punctuation don't matter.
export function unlockedBy(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!w) return 0;
  if (w === TEACHER_WORD) return Math.max(1, ...TASKS.map(t => t.part || 1));
  return Number(Object.entries(UNLOCK).find(([, x]) => x.toLowerCase().replace(/[^a-z0-9]/g, '') === w)?.[0] || 0);
}

const FUNCS = ['hero', 'villain', 'helper', 'mentor'];
const STEAL = ['speech', 'thoughts', 'effect on others', 'actions', 'looks'];

// ── Multiple choice: { taskKey: { questionId: { q, a, opts: [[key, text], …], img?, alt?, credit? } } } ──
// Option order is seeded per student. Keep the options a similar length: the right answer must not be the longest.
const S = ['s', 'Speech'], T = ['t', 'Thoughts'], E = ['e', 'Effect on others'], A = ['a', 'Actions'], L = ['l', 'Looks'];
export const CHOICES = {
  // Task 2: one clue per STEAL letter. Four come from The Wild Robot (Task 1's film); Thoughts comes from Diary of a
  // Wimpy Kid, because The Wild Robot never lets us hear what a character is thinking.
  steal: {
    q_looks: { q: 'At the start of The Wild Robot, Roz is shiny, smooth and grey. By the end, she is covered in moss, mud and scratches. Which STEAL clue is this?',
      a: 'l', opts: [L, A, S, E] },
    q_effect: { q: 'When the island\'s animals first see Roz, they scream "Monster!" and run away to hide. Which STEAL clue is this?',
      a: 'e', opts: [E, A, T, L] },
    q_actions: { q: 'In a deadly winter storm, Roz builds a lodge and lets every animal on the island shelter inside, even ones that hunt each other. Which STEAL clue is this?',
      a: 'a', opts: [A, E, S, T] },
    q_speech: { q: 'Fink the fox makes sarcastic jokes about everyone, even when things are going wrong. Which STEAL clue is this?',
      a: 's', opts: [S, L, T, A] },
    q_thoughts: { q: 'In Diary of a Wimpy Kid (2010), we hear Greg\'s private worries about middle school, read from his diary. Nobody else in the film hears them. Which STEAL clue is this?',
      a: 't', opts: [T, S, E, L] },
  },
};

// ── Sorts: { taskKey: { bins: [[key, label], …], items: [{ id, label, bin, note? }] } } ──
const FUNC_BINS = [['hero', 'Hero'], ['villain', 'Villain'], ['helper', 'Helper'], ['mentor', 'Mentor']];
export const SORTS = {
  // Task 1: The Wild Robot (2024). Each card says what the character does, so students who haven't seen the film
  // can still work out the function: the task tests character functions, not knowing the film.
  chars: {
    bins: FUNC_BINS,
    items: [
      { id: 'c_roz', label: 'Roz: a robot washed up on a wild island, who sets out to raise an orphaned gosling and keep him alive.', bin: 'hero',
        note: 'The story follows her: she has the goal.' },
      { id: 'c_vontra', label: 'Vontra: a robot sent by the company that made Roz, to capture her and take her away from the island.', bin: 'villain',
        note: 'She stands in the way of Roz\'s goal.' },
      { id: 'c_fink', label: 'Fink: a lonely fox who first wants to eat the gosling, then stays to help Roz raise him.', bin: 'helper',
        note: 'He goes along with Roz and helps her.' },
      { id: 'c_animals', label: 'The island\'s animals: once scared of Roz, in the end they fight side by side to protect her from the robots.', bin: 'helper',
        note: 'They help Roz when she needs it most.' },
      { id: 'c_pinktail', label: 'Pinktail: an opossum mum of seven, who gives Roz advice on how to be a parent.', bin: 'mentor',
        note: 'She knows more than Roz, and passes it on.' },
      { id: 'c_thunder', label: 'Thunderbolt: a falcon who trains the young goose to fly fast enough to migrate.', bin: 'mentor',
        note: 'He teaches a skill the young goose needs.' },
    ],
  },
  // Warm-up: two familiar examples per function; the definitions are open above the cards.
  warm: {
    bins: FUNC_BINS,
    items: [
      { id: 'w_mario', label: 'Mario, who travels to a strange world to rescue his brother Luigi (The Super Mario Bros. Movie).', bin: 'hero' },
      { id: 'w_moana', label: 'Moana, who sails across the ocean to save her island (Moana).', bin: 'hero' },
      { id: 'w_bowser', label: 'Bowser, who captures Luigi and wants to rule the Mushroom Kingdom (The Super Mario Bros. Movie).', bin: 'villain' },
      { id: 'w_scar', label: 'Scar, who gets rid of his brother Mufasa so that he can be king (The Lion King).', bin: 'villain' },
      { id: 'w_donkey', label: 'Donkey, who never stops talking, but goes with Shrek to rescue Princess Fiona (Shrek).', bin: 'helper' },
      { id: 'w_olaf', label: 'Olaf, the snowman who goes with Anna on her journey to find Elsa (Frozen).', bin: 'helper' },
      { id: 'w_shifu', label: 'Master Shifu, who trains Po in kung fu so he can become the Dragon Warrior (Kung Fu Panda).', bin: 'mentor' },
      { id: 'w_yoda', label: 'Yoda, who teaches Luke Skywalker to use the Force (Star Wars).', bin: 'mentor' },
    ],
  },
};

// ── Writing: { taskKey: [{ id, prompt, starter?, minWords, group?, ask?, words? } | { id, prompt, short: true }] } ──
export const WRITING = {
  // Task 5: each spec term used by the student on a product of their own (Tasks 1–4 identify them).
  words: [
    { id: 'u_prod', prompt: 'Which film, show or game will you write about?', short: true },
    { id: 'u_char', group: 'Characters', prompt: 'Name one of its characters. What is their character function, and which STEAL clue shows what they are like?',
      ask: '(What job do they do in the story? What do they say, think or do, and how do they look?)', starter: '… is the … of the story. One STEAL clue is …',
      words: [FUNCS, STEAL], minWords: 14 },
    { id: 'u_pov', group: 'Point of view', prompt: 'Whose point of view is it told from, and how can you tell?',
      ask: '(Do we see through a character\'s eyes, or does someone outside the story tell it?)', starter: 'Its point of view is … person, because …',
      words: [['point of view', 'POV'], ['first person', 'third person']], minWords: 12 },
    { id: 'u_theme', group: 'Theme and setting', prompt: 'What big idea is it about underneath, and where and when is it set?',
      ask: '(Friendship, survival, growing up, good against evil…? A place, a time, a world?)', starter: 'One theme is … It is set …',
      words: [['theme'], ['setting', 'set in', 'set on', 'set at']], minWords: 12 },
    { id: 'u_mode', group: 'Mode of address', prompt: 'How does it talk to its audience?',
      ask: '(Formal or informal? Does it speak straight to us?)', starter: 'Its mode of address is … because …',
      words: [['mode of address'], ['formal', 'informal', 'direct address']], minWords: 12 },
  ],
  // ★ Part 1: STEAL a character of the student's choice.
  stealme: [
    { id: 'm_who', prompt: 'Which character, and from which film, show or game?', short: true },
    { id: 'm_one', prompt: 'Pick one letter of STEAL. What clue does it give about your character?',
      starter: 'Their … show that …', words: [STEAL], minWords: 10 },
    { id: 'm_two', prompt: 'Pick a different letter. What does that clue add?',
      starter: 'Their … show that …', words: [STEAL], minWords: 10, differentFrom: 'm_one' },
    { id: 'm_func', prompt: 'So what is your character\'s function, and how do your clues show it?',
      starter: 'They are the … because …', words: [FUNCS], minWords: 10 },
  ],
  // ★ Part 2: one made-up piece of news, told in three modes of address.
  voices: [
    { id: 'v_news', prompt: 'A formal TV newsreader tells the news.', starter: 'Good evening. …', minWords: 10 },
    { id: 'v_mag', prompt: 'A magazine cover line, using direct address: it talks straight to the reader as "you".', minWords: 6 },
    { id: 'v_game', prompt: 'A cheeky game character tells the player, in an informal voice.', minWords: 8 },
    { id: 'v_why', prompt: 'Which voice would suit an audience of 13-year-olds best, and why?',
      starter: 'The … mode of address suits them best because …', words: [['mode of address']], minWords: 12 },
  ],
};

// ── Reveals, spots and fixes: none in this lesson ──
export const REVEALS = {};
export const SPOTS = {};
export const FIXES = {};

// ── Spectrum (kind 'spectrum'): place cards on a line between two ends ──
// Task 3: seven real products, from the most formal voice to the most informal. Clear cases take an end zone and
// its neighbour; middle cases take three zones.
export const SPECTRUMS = {
  address: {
    ends: ['Formal', 'Informal'],
    zones: [['z1', 'Very formal'], ['z2', 'Mostly formal'], ['z3', 'In between'], ['z4', 'Mostly informal'], ['z5', 'Very informal']],
    items: [
      { id: 'a_king', label: 'The King\'s Christmas Message: the King, sitting still in a palace room, reads a careful speech to the nation.', ok: ['z1', 'z2'],
        note: 'No jokes, no slang: a speech to the whole country' },
      { id: 'a_bbc', label: 'BBC News at Six: a newsreader in a suit, behind a desk, reads the news in full sentences.', ok: ['z1', 'z2'],
        note: 'Formal: we trust it to be serious' },
      { id: 'a_newsround', label: 'Newsround: a presenter explains the news in short, simple words for young viewers, and sometimes smiles.', ok: ['z2', 'z3', 'z4'],
        note: 'Still news, but friendlier' },
      { id: 'a_empire', label: 'Empire, the film magazine: the cover star looks straight at you, and the cover lines are full of puns.', ok: ['z3', 'z4'],
        note: 'Direct address: it talks straight to the reader' },
      { id: 'a_duo', label: 'Duolingo, after you skip your lessons: "These reminders don\'t seem to be working. We\'ll stop sending them for now."', ok: ['z3', 'z4'],
        note: 'Talks to you like a cheeky friend' },
      { id: 'a_splat', label: 'Splatoon 3: three cartoon presenters read out the game\'s news, joking, arguing and shouting at the player.', ok: ['z4', 'z5'],
        note: 'A game copies the news, but informally' },
      { id: 'a_sidemen', label: 'A Sidemen video: seven friends shout over each other, mess about and make fun of each other.', ok: ['z4', 'z5'],
        note: 'Talks like mates hanging out' },
    ],
    why: [
      { id: 'why_formal', prompt: 'The card you put nearest "Formal": why does that mode of address suit its audience?',
        starter: 'Its mode of address is formal because …', minWords: 10, words: [['mode of address', 'formal']] },
      { id: 'why_inf', prompt: 'The card you put nearest "Informal": why does that mode of address suit its audience?',
        starter: 'Its mode of address is informal because …', minWords: 10, words: [['informal']] },
    ],
  },
};

// ── Hunts: none ──
export const HUNTS = {};

// ── Profile (kind 'profile'): a narrative card for two real products, field by field ──
// Task 4: a game and a documentary, both set in the ocean, so the setting field needs careful reading.
// Every accepted answer follows from the evidence file.
const POV = [['first', 'First person: we see through a character\'s eyes'], ['third', 'Third person: a narrator tells it from outside'],
  ['none', 'No point of view: nobody sees or tells it']];
const THEMES = [['surv', 'Survival: staying alive on your own'], ['harm', 'People harming the natural world'],
  ['fame', 'Fame, and wanting to fit in'], ['dys', 'Dystopia: a ruined, frightening future']];
const SETTINGS = [['alien', 'An alien ocean planet, to explore freely'], ['real', 'Real oceans all over the Earth'],
  ['school', 'A secondary school in England'], ['city', 'A busy city, a hundred years from now']];
const MODES = [['fdir', 'Formal, and speaks straight to us'], ['find', 'Formal, and talks about its subject'],
  ['idir', 'Informal, and speaks straight to us'], ['iind', 'Informal, and talks about its subject']];
export const PROFILES = {
  card: {
    cards: [
      { id: 'sub', label: 'Subnautica (2018)', sector: 'Interactive · game', img: 'subnautica', credit: 'Subnautica (2018), screenshot: the player\'s view through the diving mask · Unknown Worlds Entertainment', evidence: [
        'You play a survivor whose spaceship has crashed on a planet covered in ocean.',
        'The camera is your character\'s eyes: you see their hands holding tools, but never their face.',
        'You can swim wherever you like, from shallow reefs to deep, dark caves full of strange creatures.',
        'Food, water and oxygen run out, and sea creatures attack: you must stay alive and find a way home.',
        'The only voice is your PDA, a computer, which tells you in a calm, polite voice when your oxygen is low or danger is near.',
      ], fields: [
        { id: 's_pov', group: 'Narrative', label: 'Point of view', ask: '(whose eyes do we see through?)', opts: POV, ok: ['first'] },
        { id: 's_theme', label: 'Theme', ask: '(what is it about underneath?)', opts: THEMES, ok: ['surv'] },
        { id: 's_set', label: 'Setting', ask: '(where does it happen?)', opts: SETTINGS, ok: ['alien'] },
        { id: 's_mode', label: 'Mode of address', ask: '(how does it talk to the audience?)', opts: MODES, ok: ['fdir'] },
      ] },
      { id: 'bp2', label: 'Blue Planet II (2017)', sector: 'Audio/moving image · TV', img: 'blueplanet', credit: 'Blue Planet II (2017) poster · BBC Studios Natural History Unit', evidence: [
        'A BBC One nature series about life in the oceans, filmed over four years.',
        'David Attenborough is never part of the action: we hear his voice explain what the animals are doing, and why.',
        'It was filmed in real oceans all over the world, from coral reefs to the deepest, darkest sea.',
        'Its last episode shows how plastic and warmer seas are harming sea life.',
        'Attenborough speaks calmly, in full sentences, about the animals, never to the viewer.',
      ], fields: [
        { id: 'b_pov', group: 'Narrative', label: 'Point of view', ask: '(who tells it?)', opts: POV, ok: ['third'] },
        { id: 'b_theme', label: 'Theme', ask: '(what big idea comes back?)', opts: THEMES, ok: ['harm'] },
        { id: 'b_set', label: 'Setting', ask: '(where does it happen?)', opts: SETTINGS, ok: ['real'] },
        { id: 'b_mode', label: 'Mode of address', ask: '(how does it talk to the audience?)', opts: MODES, ok: ['find'] },
      ] },
    ],
  },
};

// ── Numbers, pilots, hotspots and orders: none ──
export const NUMBERS = {};
export const PILOTS = {};
export const HOTSPOTS = {};
export const ORDERS = {};

// ── Glossary: [pattern, meaning] for every word a typical 13-year-old might not know ──
// The three ISYS facts are worded as on the deck: Point of view … who tells it; Mode of address … how it talks;
// Character function … a character's job.
export const GLOSSARY = [
  ['point of view|POV', 'Who tells it: whose eyes we see the story through.'],
  ['first person', 'Told by a character, as "I": we see through their eyes.'],
  ['third person', 'Told from outside, as "he", "she" or "they", by a narrator.'],
  ['narrator', 'The voice that tells the story.'],
  ['character functions?', 'A character\'s job in the story: hero, villain, helper or mentor.'],
  ['characterisation', 'How a product shows us what a character is like (STEAL).'],
  ['STEAL', 'Speech, Thoughts, Effect on others, Actions, Looks: clues to a character.'],
  ['villain', 'The character who stands in the hero\'s way.'],
  ['mentor', 'An older or wiser character who teaches or advises the hero.'],
  ['themes?', 'A big idea a product is about underneath: friendship, survival, family…'],
  ['setting', 'Where and when it happens.'],
  ['mode of address', 'How it talks: how a product speaks to its audience.'],
  ['formal', 'Serious and careful: full sentences, no slang or jokes.'],
  ['informal', 'Relaxed and chatty, like friends talking.'],
  ['direct address', 'Talking straight to the audience, as "you", or looking into the camera.'],
  ['dystopia', 'An imagined future where life has gone badly wrong.'],
  ['sarcastic', 'Saying the opposite of what you mean, to mock someone.'],
  ['orphaned', 'Whose parents have died.'],
  ['gosling', 'A baby goose.'],
  ['opossum', 'A small furry animal, a bit like a large rat, that carries its babies.'],
  ['migrate', 'Fly far away for the winter, as geese do every year.'],
  ['lodge', 'A small shelter made of wood.'],
  ['puns?', 'A joke that plays on a word with two meanings.'],
  ['PDA', 'A small handheld computer: in the game it talks to you.'],
  ['documentary', 'A factual film or programme about real life.'],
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
