// checkers.js for Seasonal/Christmas/Christmas_Card.html: a one-off Christmas Photoshop lesson for Y8 (first time in
// Photoshop) and Y9 (met it in Creative Media L1). Pure (no DOM): checkers.test.js covers it. The .psd checks are in
// checkers_card.js.
//
// Part 1 (no word): meet Photoshop's screen, stack a card's layers, fix three cards stacked in the wrong order. Part 2 (UNLOCK[2], on the
// deck's task slide): make the card in Photoshop and check the .psd.

// ── Tasks, in panel order (panel-<i>). level: optional, never in the score. weight: counts n times. ──
export const TASKS = [
  { key: 'screen', kind: 'zones', part: 1 },                     // 1 · Meet Photoshop
  { key: 'stack', kind: 'stack', part: 1 },                      // 2 · Stack the layers
  { key: 'wrong', kind: 'fix', part: 1 },                        // 3 · What went wrong? (fix the stacks)
  { key: 'plan', kind: 'plan', part: 1, level: 'challenge' },    // ★ Plan your card
  { key: 'make', kind: 'guide', part: 2, level: 'guide' },       // 4 · Make the card (the step card: Task 5 marks it)
  { key: 'card', kind: 'card', part: 2, weight: 2 },             // 5 · Check your card
  { key: 'sparkle', kind: 'sparkle', part: 2, level: 'challenge' }, // ★ Make it sparkle
];
export const TASK_COUNT = TASKS.length;

// The hub's Live view reads UNLOCK to show the word on the board (never copy it elsewhere).
export const UNLOCK = { 2: 'tinsel' };
export const TEACHER_WORD = 'outwood';
export const partOf = i => TASKS[i]?.part || 1;
const squashWord = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// The highest part this word opens (0 if none). Case, spaces and punctuation don't matter.
export function unlockedBy(word) {
  const w = squashWord(word);
  if (!w) return 0;
  if (w === TEACHER_WORD) return Math.max(1, ...TASKS.map(t => t.part || 1));
  return Number(Object.entries(UNLOCK).find(([, x]) => squashWord(x) === w)?.[0] || 0);
}

// ── Task 1 · Meet Photoshop: drag each job onto the part of the screen that does it ──
export const ZONES = [
  { id: 'menu', name: 'Menu bar', job: 'Open, save and export your file' },
  { id: 'tools', name: 'Toolbar', job: 'Pick the Move tool or the Type tool' },
  { id: 'canvas', name: 'Canvas', job: 'Your picture, the card you are making' },
  { id: 'props', name: 'Properties panel', job: 'Change the font, size and colour' },
  { id: 'layers', name: 'Layers panel', job: 'Every part of your picture, in a stack' },
];
// placed: { zoneId: jobZoneId }. Returns { zoneId: true/false } for every zone (unfilled = false).
export function markZones(placed = {}) {
  return Object.fromEntries(ZONES.map(z => [z.id, placed[z.id] === z.id]));
}

// ── Task 2 · Stack the layers: top of the Layers panel first ──
export const LAYERS = [
  { id: 'words', name: 'Merry Christmas', kind: 'text', note: 'Text layer' },
  { id: 'snow', name: 'Snow', kind: 'pic', note: 'Blend mode: Screen' },
  { id: 'snowman', name: 'Snowman', kind: 'pic', note: 'Cut out with a layer mask' },
  { id: 'bg', name: 'Background', kind: 'pic', note: 'The snowy forest photo' },
];
// Any order where the background is at the bottom, the snowman is on it, and the snow and the words are both above
// the snowman: snow over the words is fine too (Screen only adds light, so the words still show).
export const STACK_ORDERS = [['words', 'snow', 'snowman', 'bg'], ['snow', 'words', 'snowman', 'bg']];
// order: ids top first. Returns { ok, rows: { id: true/false } }, each row marked against the nearest right order.
export function markStack(order = []) {
  const best = STACK_ORDERS.map(o => ({ o, hits: o.filter((id, k) => order[k] === id).length }))
    .sort((a, b) => b.hits - a.hits)[0].o;
  const rows = Object.fromEntries(LAYERS.map(l => [l.id, order.indexOf(l.id) === best.indexOf(l.id)]));
  return { ok: Object.values(rows).every(Boolean) && order.length === LAYERS.length, rows };
}
// A hint for the first thing wrong, bottom up (the order students should build in).
export function stackHint(order = []) {
  const at = id => order.indexOf(id);
  if (at('bg') !== order.length - 1) return 'The background photo covers everything above it, so it goes at the bottom.';
  return 'The snowman stands on the background: put him just above it, so the snow and the words are on top of him.';
}

// ── Task 3 · What went wrong? Three cards saved with their layers in the wrong order: fix each stack (Task 2 again,
// on purpose: Nick wants the order drilled). Each card has its own words, so it isn't the same card three times.
// start: top first, always wrong. Marked with markStack, so snow over the words is fine here too.
export const FIXES = [
  { id: 'f_words', q: 'Where have the words gone?', words: ['Let it', 'snow!'], start: ['snow', 'snowman', 'bg', 'words'] },
  { id: 'f_snowman', q: 'Where is the snowman?', words: ['Happy', 'Holidays'], start: ['words', 'snow', 'bg', 'snowman'] },
  { id: 'f_forest', q: 'All you can see is the forest!', words: ['Merry', 'Christmas'], start: ['bg', 'words', 'snowman', 'snow'] },
];
// orders: { cardId: ids top first } (a card not moved yet keeps its start). Returns { cardId: true/false }.
export function markFixes(orders = {}) {
  return Object.fromEntries(FIXES.map(f => [f.id, markStack(orders[f.id] || f.start).ok]));
}

// ── ★ Plan your card: who it's for, and why the picture suits them, in a real sentence ──
export const PLAN_FIELDS = [
  { id: 'plan_who', label: 'Who will you give your card to?', min: 1 },
  { id: 'plan_words', label: 'What will the words on the front say?', min: 2 },
  { id: 'plan_why', label: 'Which background and subject will you pick, and why do they suit that person?', min: 6 },
];
// Words of 2+ letters, so "a a a a" and keyboard mashing don't count; a word typed over and over doesn't either.
export function sentenceProblem(text, min) {
  const words = String(text || '').toLowerCase().match(/[a-z']{2,}/g) || [];
  if (words.length < min) return min === 1 ? 'Write who it is for.' : `Write at least ${min} words.`;
  if (min >= 4 && new Set(words).size < Math.ceil(words.length / 2)) return 'Write a real sentence, not the same words again.';
  if (min >= 4 && words.some(w => w.length > 18 || /(.)\1{3}/.test(w) || !/[aeiouy]/.test(w))) return 'Check your spelling: some of that isn\'t a word.';
  return '';
}
export function markPlan(given = {}) {
  return Object.fromEntries(PLAN_FIELDS.map(f => [f.id, !sentenceProblem(given[f.id], f.min)]));
}

// ── Guessing costs time: 5, then 10, then 15 seconds after each wrong check on a task (never more than 15 s) ──
export function cooldownSeconds(wrongs) {
  return Math.min(15, 5 * Math.max(1, Number(wrongs) || 1));
}

// ── Score: 80 for each core task done + 20 if right first time; Check your card scores its best upload (0–100),
// part by part. Each part of a task right adds its share at once (partDone, 0–1) and never goes down. ──
const coreTasks = () => TASKS.map((t, i) => (t.level ? -1 : i)).filter(i => i >= 0);
export const CORE = coreTasks();
export function calcScore(completed = [], firstAttempt = [], partDone = [], cardBest = 0) {
  const w = i => TASKS[i].weight || 1;
  const total = CORE.reduce((s, i) => s + w(i), 0);
  const pts = CORE.reduce((s, i) => {
    if (TASKS[i].kind === 'card') return s + w(i) * Math.max(0, Math.min(100, Number(cardBest) || 0));
    if (completed[i]) return s + w(i) * (80 + (firstAttempt[i] ? 20 : 0));
    return s + w(i) * 80 * Math.max(0, Math.min(1, Number(partDone[i]) || 0));
  }, 0);
  return Math.round(pts / total);
}
export const coreDone = completed => CORE.every(i => completed[i]);
export const coreGold = firstAttempt => CORE.every(i => firstAttempt[i]);
// The Live view's "task" field: core tasks done, out of how many.
export const liveTask = completed => `${CORE.filter(i => completed[i]).length}/${CORE.length}`;

// ── Per-student order (seeded, so neighbours see different orders) ──
export function seededRandom(seed) {
  let s = 0;
  for (const ch of String(seed).toUpperCase()) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  if (!s) s = 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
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
// Never in the answer order: a shuffle that lands on a right answer is turned once more.
export function shuffledNot(arr, isRight, rnd = Math.random) {
  let a = shuffled(arr, rnd);
  for (let k = 0; k < 6 && isRight(a); k++) a = shuffled(arr, rnd);
  if (isRight(a)) a = [...a.slice(1), a[0]];
  return a;
}

// ── Task 4's files: a background, a subject to cut out, and the snow (everyone gets the same snow). ──
// drive = the file's ID in Drive › Key Stage 3 › Y9 Creative Media › Assets › Christmas (Outwood accounts only; Y8 can
// open it too). Photos: Pexels (free, no credit needed); Snow and Glitter were drawn for the lesson. Re-upload with
// _presentations/Y9_Creative_Media/upload_assets.cjs --to Christmas <file> (a same-name file is replaced, IDs kept). img = the thumbnail's key in window.IMG.
export const BACKGROUNDS = [
  { id: 'forest', name: 'Snowy forest', file: 'Background_Forest.jpg', drive: '1baIco1eLYNyZeY7rC2cRk4B_ZQFJkthf' },
  { id: 'village', name: 'Snowy village', file: 'Background_Village.jpg', drive: '1QA_KP3Wqx2VLMxrOzs6LF4P29iqgfBzN' },
  { id: 'lights', name: 'Fairy lights', file: 'Background_Lights.jpg', drive: '1WOiy93M_uq1DrcHbSxydbGuCHgPBeaTa' },
  { id: 'tree', name: 'Christmas tree', file: 'Background_Tree.jpg', drive: '166pkcHK5y_Q8MPd5SGx0Zz4CpzDs07ls' },
  { id: 'fireplace', name: 'Fireplace', file: 'Background_Fireplace.jpg', drive: '19tKubR8C8SZ8R__ySApmrzUNet7SONef' },
  { id: 'cabin', name: 'Snowy cabin', file: 'Background_Cabin.jpg', drive: '1eLgEP0XJFUs_OfiU2nFyNr2nIrwekGXp' },
  { id: 'market', name: 'Christmas market', file: 'Background_Market.jpg', drive: '1vH4Nk-9ccY6793DZguLRnu8yE7L9d3-F' },
];
export const SUBJECTS = [
  { id: 'dog', name: 'Dog in a hat', file: 'Subject_Dog.jpg', drive: '15ojQHLtvB4P7iOdkcWb5yKz8TbdZyzfR' },
  { id: 'robin', name: 'Robin', file: 'Subject_Robin.jpg', drive: '1gSWNrLa3soJZR6mh1i2lxRIREkQ6yuyR' },
  { id: 'penguin', name: 'Penguin', file: 'Subject_Penguin.jpg', drive: '1p-7JGLqpUT5xpdk1roGpx-EHUF4HnDko' },
  { id: 'reindeer', name: 'Reindeer', file: 'Subject_Reindeer.jpg', drive: '1FXBrojN-N7l2woSzq48vLmNHKp1yO4RI' },
  { id: 'yorkie', name: 'Dog in a jumper', file: 'Subject_Yorkie.jpg', drive: '1t7UVBu115RArxcwwBlch2an25OJvFRP0' },
  { id: 'owl', name: 'Snowy owl', file: 'Subject_Owl.jpg', drive: '1kWl0I6S3_Xk6ESQAuJ7B7Qi2avJVpe9N' },
  { id: 'cat', name: 'Cat in a hat', file: 'Subject_Cat.jpg', drive: '1yHmHD0j8Sy_pGcnKcWOZvHXOhfDCfvUQ' },
];
export const SNOW = { id: 'snow', name: 'Snow', file: 'Snow.png', drive: '1U8Kz0iuEB2MiutFQUluDBDbgeUgmM_Ql' };
export const SPARKLE = { id: 'glitter', name: 'Gold glitter', file: 'Glitter.jpg', drive: '1RKrAoIoBt7DQEPc5M3RIrWRPeeun_5lr' };
export const driveDownloadUrl = id => `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
export const driveViewUrl = id => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;

// ── Hover meanings for tricky words (a 13-year-old's level). Patterns are case-sensitive, so "Screen" (the blend
// mode) is glossed but "the screen" is not. Longer patterns first: "layer mask" before "layer". ──
// The ISYS phrases on the deck (_presentations/Seasonal_Christmas/build_L1.cjs) start these meanings word for word:
// Layer … a see-through sheet, Layer mask … hides without deleting, Screen … makes black disappear.
export const GLOSSARY = [
  ['[Ll]ayer masks?', 'Hides without deleting: black on the mask hides part of a layer, white shows it.'],
  ['[Bb]lend modes?', 'How a layer mixes with the layers under it. Normal just covers them.'],
  ['Place Embedded', 'Puts a photo into your file as a new layer.'],
  ['[Ll]ayers?', 'A see-through sheet: one part of your picture. Photoshop stacks the sheets, and the top one covers the ones under it.'],
  ['Screen', 'A blend mode that makes black disappear: only the light parts stay. Perfect for snow.'],
  ['[Cc]anvas', 'The picture you are making, in the middle of the screen.'],
  ['[Ss]ubject', 'The main thing in a photo: here, the animal you cut out.'],
  ['\\.psd', "Photoshop's own file type. It keeps every layer, so you can change things later."],
  ['\\.jpg', 'A normal picture file. It squashes the layers flat, so you can share it but not change the layers.'],
];
// One regex for every term (not inside a longer word); the page glosses the first of each in a panel.
export const GLOSSARY_RE = new RegExp(`(?<![\\w.])(?:${GLOSSARY.map(g => g[0]).join('|')})(?!\\w)`, 'g');
export function glossaryDef(word) {
  return GLOSSARY.find(([re]) => new RegExp(`^(?:${re})$`).test(String(word || '')))?.[1] || '';
}
