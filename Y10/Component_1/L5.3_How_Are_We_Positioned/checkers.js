// checkers.js for 5.3 How Are We Positioned? (built from _templates/BTEC_Y10.html; the kinds' data shapes are
// documented in _templates/BTEC_Y10_checkers.js). Pure functions and data only (no DOM), so checkers.test.js
// can test every answer in Vitest.

// ── Task list ───────────────────────────────────────────────────────────────
// 5.3 Representation 2: How Are We Positioned? (x.3, week 5's single; B1 representation).
// Part 1 teaches audience positioning and perspective, and audience identification. Part 2 teaches positive and
// negative representations. Stereotypes, under- and misrepresentation were 5.2.
// The MTP's make: compare two representations of one group (older people: Grampa Simpson and Carl in Up, Task 4).
// Kinds: sort (Warm-up), choice, fix, write (★), spectrum, write, write (★); 5.2 ran sort, choice, spot, sort, write.
export const TASKS = [
  { key: 'side', kind: 'choice' },                                // 1 · Whose side are we on?
  { key: 'cruella', kind: 'fix' },                                // 2 · Cruella, then and now
  { key: 'teachers', kind: 'spectrum', part: 2 },                 // 3 · Teachers on screen: positive or negative?
  { key: 'older', kind: 'write', part: 2 },                       // 4 · One group, two representations: older people
  { key: 'warm', kind: 'sort', level: 'support' },                // Warm-up · On their side, or not?
  { key: 'flip', kind: 'write', level: 'challenge' },             // ★ Flip the story (Part 1, while waiting)
  { key: 'mygroup', kind: 'write', level: 'challenge', part: 2 }, // ★ A group you know
];
export const TASK_COUNT = TASKS.length;

// ── Lesson parts: teach → tasks → teach → tasks (Nick, 2026-11-06) ──
// Part 2 (positive and negative representations) opens with its word, shown on the Part 2 task slide.
export const UNLOCK = { 2: 'chalk' };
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
export const CHOICES = {
  // Task 1: four real products that put us on a side, then two questions on identification.
  side: {
    q_bad: { q: 'The Bad Guys (2022) opens with Mr Wolf chatting to his best friend, Snake. Then he talks straight to us and introduces his gang of thieves. Whose side does this put us on?',
      a: 'gang', opts: [['gang', 'The thieves\' side'], ['police', 'The police officers\' side'], ['bank', 'The bank workers\' side'], ['none', 'Nobody\'s side at all']],
      img: 'badguys', alt: 'Poster for The Bad Guys (2022)', credit: 'The Bad Guys (2022) · DreamWorks Animation' },
    q_stray: { q: 'In Stray (2022) you play as a cat. The camera stays close to the ground, so robots and doors tower over you. What does the low camera do?',
      a: 'cat', opts: [['cat', 'It gives us the cat\'s perspective'], ['robot', 'It gives us the robots\' perspective'],
        ['bad', 'It turns us against the little cat'], ['all', 'It shows us everyone\'s side equally']],
      img: 'stray', alt: 'Stray (2022): the cat, tiny in a narrow alley between tall walls', credit: 'Stray (2022), launch trailer · BlueTwelve Studio / Annapurna Interactive' },
    q_kitch: { q: 'On this 1914 poster, Lord Kitchener points straight out at us: "Your country needs YOU". How does it position the person looking at it?',
      a: 'act', opts: [['act', 'As the person who must act'], ['watch', 'As a person watching from far away'],
        ['joke', 'As a friend who is sharing a joke'], ['boss', 'As the person who is in charge']],
      img: 'kitchener', alt: 'A 1914 poster for the magazine London Opinion: Lord Kitchener pointing straight at you', credit: 'London Opinion poster, September 1914 · Alfred Leete' },
    q_iguana: { q: 'In Planet Earth II (2016), we follow a baby iguana running from hungry snakes, so we want it to escape. How could the programme put us on the snakes\' side instead?',
      a: 'snake', opts: [['snake', 'Follow one hungry snake as it hunts'], ['far', 'Film the snakes from much further away'],
        ['more', 'Show more snakes chasing the iguana'], ['hide', 'Keep the snakes hidden until the end']],
      img: 'iguana', alt: 'Planet Earth II (2016): a young iguana running from a snake', credit: 'Planet Earth II (2016) · BBC' },
    q_riley: { q: 'In Inside Out 2 (2024), Riley is 13 and worries about fitting in. Amira, who is 13 too, watches and thinks: "That\'s exactly how I feel." What is happening?',
      a: 'ident', opts: [['ident', 'Amira identifies with Riley'], ['stereo', 'Amira is stereotyping Riley'],
        ['rep', 'Amira is representing Riley'], ['pos', 'Amira is positioning Riley']],
      img: 'insideout', alt: 'Poster for Inside Out 2 (2024)', credit: 'Inside Out 2 (2024) · Disney / Pixar' },
    q_dad: { q: 'Amira\'s dad watches Inside Out 2 with her. He sees himself in Riley\'s parents, who can\'t work out why she is suddenly so moody. What does this show?',
      a: 'diff', opts: [['diff', 'People can identify with different characters'], ['kids', 'Only children can identify with cartoon characters'],
        ['main', 'Everyone identifies with the main character'], ['never', 'Adults never identify with anyone in a film']] },
  },
};

// ── Sorts: { taskKey: { bins: [[key, label], …], items: [{ id, label, bin, note? }] } } ──
export const SORTS = {
  // Warm-up: does the film put us on this character's side? What to look for is open above the cards.
  warm: {
    bins: [['on', 'On their side'], ['off', 'Not on their side']],
    items: [
      { id: 'w_padd', label: 'Paddington: he waits alone at the station, and nobody stops to help him.', bin: 'on' },
      { id: 'w_marlin', label: 'Marlin (Finding Nemo): we follow him across the ocean as he looks for his son.', bin: 'on' },
      { id: 'w_harry', label: 'Harry Potter: we see him sleeping in a cupboard under the stairs.', bin: 'on' },
      { id: 'w_elsa', label: 'Elsa (Frozen): she sings about how hard it is to hide who she is.', bin: 'on' },
      { id: 'w_storm', label: 'Stormtroopers (Star Wars): we hardly ever see their faces or learn their names.', bin: 'off' },
      { id: 'w_dud', label: 'Dudley (Harry Potter): he shouts because he only got 36 presents.', bin: 'off' },
      { id: 'w_farq', label: 'Lord Farquaad (Shrek): he is cruel to the Gingerbread Man.', bin: 'off' },
      { id: 'w_gulls', label: 'The seagulls (Finding Nemo): all they ever say is "Mine!"', bin: 'off' },
    ],
  },
};

// ── Writing: { taskKey: [{ id, prompt, starter?, minWords, group?, ask?, words? } | { id, prompt, short: true }] } ──
// One form each: usesWord accepts the word's other endings (positioned, identifies, stereotypes…).
const POS = ['positions'];
const IDENT = ['identify'];
export const WRITING = {
  // Task 4 (the MTP's make): two representations of one group. Each of today's terms used by the student.
  older: [
    { id: 'o_gram', group: 'Grampa Simpson', prompt: 'How does The Simpsons show Grampa?',
      ask: '(What does he do? How do other people treat him?)', starter: 'This is a negative representation because …',
      words: [['negative']], minWords: 12 },
    { id: 'o_carl', group: 'Carl', prompt: 'How does Up show Carl by the end of the film?',
      ask: '(What does he do? How does he change?)', starter: 'This is a more positive representation because …',
      words: [['positive']], minWords: 12 },
    { id: 'o_side', group: 'Perspective and positioning', prompt: 'Whose perspective does Up give us, and whose side does that put us on?',
      ask: '(Who do we follow? What do we know about his life?)', starter: 'We get … perspective, which positions us …',
      words: [['perspective'], POS], minWords: 12 },
    { id: 'o_ident', group: 'Identification', prompt: 'Who in the audience might see themselves in Carl, and why?',
      ask: '(It doesn\'t have to be an older person.)', starter: '… might identify with Carl because …',
      words: [IDENT], minWords: 10 },
    { id: 'o_eff', group: 'The effect', prompt: 'If an audience only ever saw older people shown like Grampa, what might they start to believe?',
      ask: '(Think back to 5.2: a fixed, simple idea about a whole group.)', starter: 'They might believe the stereotype that …',
      words: [['stereotype']], minWords: 12 },
  ],
  // ★ Part 1: the same story from the other side.
  flip: [
    { id: 'f_story', prompt: 'Which story, and who is its villain? (A film, show, game or fairy tale.)', short: true },
    { id: 'f_now', prompt: 'Whose side does it put us on now, and how?', starter: 'It positions us …', words: [POS], minWords: 12 },
    { id: 'f_open', prompt: 'Write a new opening from the villain\'s perspective: two or three sentences.', minWords: 20 },
    { id: 'f_change', prompt: 'Who might the audience identify with now, and why?', starter: 'Now the audience might …', words: [IDENT], minWords: 12 },
  ],
  // ★ Part 2: one group the student knows, shown two ways.
  mygroup: [
    { id: 'g_group', prompt: 'Which group? (For example: gamers, football fans, little brothers, dog owners.)', short: true },
    { id: 'g_pos', prompt: 'Name a product that shows this group in a good light. How does it do it?', starter: '… is a positive representation because …',
      words: [['positive']], minWords: 12 },
    { id: 'g_neg', prompt: 'Name a product that shows the same group in a bad light. How does it do it?', starter: '… is a negative representation because …',
      words: [['negative']], minWords: 12 },
    { id: 'g_fair', prompt: 'Which one is closer to real life, and what effect could the other one have on its audience?', words: [['audience']], minWords: 14 },
  ],
};

// ── Reveals and spots: none ──
export const REVEALS = {};
export const SPOTS = {};

// ── Fix the slip (kind 'fix'): Priya's notes on Cruella, then and now ──
// Three slips: positioning as where someone stands in a picture, perspective that "pushes us away", and identifying
// with someone as recognising who they are. 'fix' because 5.2 met representation with a 'spot'.
export const FIXES = {
  cruella: {
    by: 'Priya, Year 10 · Notes on Cruella de Vil, then and now',
    lines: [
      { id: 'c1', text: 'In One Hundred and One Dalmatians (1961), Pongo the dog tells the story, so we get his perspective.', a: 'keep', opts: [
        ['cru', 'In One Hundred and One Dalmatians (1961), Pongo the dog tells the story, so we get Cruella\'s perspective.'],
        ['none', 'In One Hundred and One Dalmatians (1961), Pongo the dog tells the story, so we get nobody\'s perspective.'],
        ['all', 'In One Hundred and One Dalmatians (1961), Pongo the dog tells the story, so we get everyone\'s perspective.']] },
      { id: 'c2', text: 'It positions us against Cruella, because she stands in the middle of the poster.', a: 'coat', opts: [
        ['coat', 'It positions us against Cruella, because she wants a coat made of puppies.'],
        ['hair', 'It positions us against Cruella, because her hair is black and white.'],
        ['old', 'It positions us against Cruella, because the film came out in 1961.']] },
      { id: 'c3', text: 'We want the puppies to escape, so the film has put us on the dogs\' side.', a: 'keep', opts: [
        ['cru', 'We want the puppies to escape, so the film has put us on Cruella\'s side.'],
        ['none', 'We want the puppies to escape, so the film has put us on nobody\'s side.'],
        ['caught', 'We want the puppies to be caught, so the film has put us on the dogs\' side.']] },
      { id: 'c4', text: 'In Cruella (2021), she tells her own story, starting when she is a little girl called Estella.', a: 'keep', opts: [
        ['pongo', 'In Cruella (2021), Pongo tells her story, starting when she is a little girl called Estella.'],
        ['bar', 'In Cruella (2021), the Baroness tells her story, starting when she is a little girl called Estella.'],
        ['rich', 'In Cruella (2021), she tells her own story, starting when she is already rich and famous.']] },
      { id: 'c5', text: 'This new perspective positions us against Cruella, because we know why she acts as she does.', a: 'with', opts: [
        ['with', 'This new perspective positions us with Cruella, because we know why she acts as she does.'],
        ['bar', 'This new perspective positions us with the Baroness, because we know why Cruella acts as she does.'],
        ['none', 'This new perspective positions us with nobody, because we know why she acts as she does.']] },
      { id: 'c6', text: 'Some viewers identify with Cruella, which means they know who she is from her hair.', a: 'self', opts: [
        ['self', 'Some viewers identify with Cruella, which means they see themselves in her.'],
        ['meet', 'Some viewers identify with Cruella, which means they would like to meet her.'],
        ['bad', 'Some viewers identify with Cruella, which means they think she is the villain.']] },
      { id: 'c7', text: 'She is the same character in both films, but each film puts us on a different side.', a: 'keep', opts: [
        ['same', 'She is the same character in both films, so each film puts us on the same side.'],
        ['real', 'She is a real person in both films, but each film puts us on a different side.'],
        ['view', 'She is the same character in both films, but neither film puts us on a side.']] },
    ],
  },
};

// ── Spectrum (Task 3): one group, teachers, shown in a good light or a bad light ──
export const SPECTRUMS = {
  teachers: {
    ends: ['Positive', 'Negative'],
    zones: [['z1', 'Very positive'], ['z2', 'Mostly positive'], ['z3', 'Mixed'], ['z4', 'Mostly negative'], ['z5', 'Very negative']],
    items: [
      { id: 't_honey', img: 'honey', label: 'Miss Honey (Matilda the Musical, 2022): kind, notices how clever Matilda is and stands up for her.', ok: ['z1', 'z2'],
        note: 'Shown in a good light all the way through' },
      { id: 't_calypso', img: 'calypso', label: 'Calypso (Bluey): calm and patient, and lets the children lead their own games.', ok: ['z1', 'z2'],
        note: 'A teacher who listens' },
      { id: 't_mcg', img: 'mcgonagall', label: 'Professor McGonagall (Harry Potter): strict, but fair and brave, and protects her students.', ok: ['z1', 'z2', 'z3'],
        note: 'Strict isn\'t the same as bad' },
      { id: 't_dewey', img: 'dewey', label: 'Dewey Finn (School of Rock, 2003): lies to get the job, but finds what each child is good at.', ok: ['z2', 'z3'],
        note: 'A bad start, then a good light' },
      { id: 't_snape', img: 'snape', label: 'Professor Snape (Harry Potter): picks on Harry for years, but was secretly protecting him.', ok: ['z2', 'z3', 'z4'],
        note: 'The last film changes how we see him' },
      { id: 't_krupp', img: 'krupp', label: 'Mr Krupp (Captain Underpants, 2017): a head teacher who hates fun and tries to split up two best friends.', ok: ['z4', 'z5'],
        note: 'Shown as the enemy of fun' },
      { id: 't_trunch', img: 'trunchbull', label: 'Miss Trunchbull (Matilda the Musical, 2022): throws children by their hair and locks them up.', ok: ['z4', 'z5'],
        note: 'Shown in a bad light all the way through' },
    ],
    why: [
      { id: 'why_pos', prompt: 'The card you put nearest "Positive": which detail shows this teacher in a good light?',
        starter: 'It is a positive representation because …', minWords: 10, words: [['positive']] },
      { id: 'why_neg', prompt: 'The card you put nearest "Negative": which detail shows this teacher in a bad light?',
        starter: 'It is a negative representation because …', minWords: 10, words: [['negative']] },
    ],
  },
};

// ── Hunts, profiles, numbers, pilots, hotspots and orders: none ──
export const HUNTS = {};
export const PROFILES = {};
export const NUMBERS = {};
export const PILOTS = {};
export const HOTSPOTS = {};
export const ORDERS = {};

// ── Glossary: [pattern, meaning] for every word a typical 13-year-old might not know ──
// The three ISYS facts are worded as on the deck: Positioning … whose side we're on; Identification … seeing yourself
// in someone; Positive representation … in a good light.
export const GLOSSARY = [
  ['positive representation', 'In a good light: the product makes the person or group look good.'],
  ['negative representation', 'In a bad light: the product makes the person or group look bad.'],
  ['representations?|represents?|represented', 'A chosen version: how a product shows people, places, issues and events.'],
  ['positioning|positions|positioned', 'Whose side we\'re on: how a product makes us feel for or against someone.'],
  ['perspectives?', 'Whose view we get: the person whose eyes we see the story through.'],
  ['identification|identify|identifies', 'Seeing yourself in someone: "That\'s just like me."'],
  ['stereotypes?|stereotyping|stereotypical', 'A fixed, simple idea about a whole group, as if they are all the same.'],
  ['Lord Kitchener', 'The man in charge of Britain\'s army when the First World War began.'],
  ['iguanas?', 'A large lizard.'],
  ['tower over', 'Look much taller than you.'],
  ['moody', 'Grumpy or upset, and quick to change.'],
  ['Baroness', 'A rich woman with a title. In Cruella she is the cruel fashion boss.'],
  ['retirement home', 'A place where older people live and are looked after.'],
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
