// checkers.js for Y9 Creative Media L1, What Is Creative Media? (the first lesson of the taster:
// Knowledge Base/project_y9_creative_media_taster_mtp.md). Built on _templates/BTEC_Y10.html; the engine's
// functions below are the template's, unchanged. Pure functions and data only (no DOM), so checkers.test.js
// can test every answer in Vitest.

// ── Task list ───────────────────────────────────────────────────────────────
// One entry per tab, in order. kind: 'choice' (radio questions), 'sort' (cards into bins),
// 'write' (open writing: completion only, never auto-marked, always gold), 'reveal' (clue-by-clue
// rounds), 'spot' (find and fix the slips in a paragraph), 'fix' (the harder spot: change any line to the
// right version), 'spectrum' (cards placed on a line between
// two ends), 'hunt' (live research: find a fact, paste its link), 'profile' (an audience profile card) or
// 'numbers' (questions answered from a real table of statistics), 'hotspot' (click the part of a picture
// that shows X) or 'order' (put cards into a running order). Vary them: no lesson should run the
// same kind in two tabs in a row (Y10/CLAUDE.md).
// once: true makes a choice task an assessment (a check of what students remember): it is marked once, every
// question goes green or red without showing the right option, there is no cooldown or Try for Gold, and it scores
// the share of questions right (onceShare) instead of 80 for finishing + 20 for first time. weight: n counts a
// task n times in the score (default 1). Built for 3.3's Unit A check (Nick, 2026-11-19).
// Optional extra tabs take level: 'support' (a Warm-up for students who need a way in) or
// 'challenge' (an extension). They don't count towards the score; put them at the END of this
// list so the core tasks keep indexes 0, 1, 2…, and give their tabs class="tab support|challenge".
// Part 1 (after the sectors and jobs teaching): sort, reveal, create the artist. Part 2 (after the live Photoshop
// demo): find it in Photoshop, make the cover, hand in the two moods. Kinds never repeat in two core tabs in a row.
export const TASKS = [
  { key: 'sectors', kind: 'sort' },                                       // 0 · Task 1
  { key: 'jobs', kind: 'reveal' },                                        // 1 · Task 2
  { key: 'artist', kind: 'write' },                                       // 2 · Task 3 (custom form: PAGE block)
  { key: 'ps', kind: 'hotspot', part: 2 },                                // 3 · Task 4
  { key: 'fixit', kind: 'choice', part: 2 },                              // 4 · Task 5 (beside the step card)
  { key: 'moods', kind: 'write', part: 2 },                               // 5 · Task 6
  { key: 'snap', kind: 'sort', level: 'support' },                        // 6 · Warm-up
  { key: 'tricky', kind: 'choice', level: 'challenge' },                  // 7 · ★ Tricky cases (part 1)
  { key: 'third', kind: 'write', level: 'challenge', part: 2 },           // 8 · ★ Third mood (part 2)
];
export const TASK_COUNT = TASKS.length;

// ── Lesson parts: teach → tasks → teach → tasks (Nick, 2026-11-06) ──
// Give a task part: 2 (3, …) and it stays locked until the student types that part's word from UNLOCK,
// shown on the part's task slide (the deck kit's task recipe takes unlock: '…'). Part 1 needs no word.
// Every part except the last should end with an optional ★ challenge (level: 'challenge'), so students who
// finish early have work on what has been taught while they wait: the lock box links to it.
// TEACHER_WORD (or teacher mode in classroom.js) opens every part.
export const UNLOCK = { 2: 'encore' };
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
const SECTOR_OPTS = [['ami', 'Audio / moving image'], ['print', 'Print'], ['int', 'Interactive']];
export const CHOICES = {
  // Task 5: one problem per step of the double exposure. Students answer while they work in Photoshop.
  fixit: {
    f_mask: { q: 'You clicked Select › Subject and your artist has a dotted line round them. How do you hide the background without deleting it?',
      a: 'mask', opts: [['mask', 'Click Add a layer mask in Layers'], ['del', 'Press Delete to rub the background out'],
        ['crop', 'Drag the Crop tool in round them'], ['flat', 'Choose Layer › Flatten Image']] },
    f_black: { q: 'You paint black with the Brush on a layer mask. What happens to that part of the layer?',
      a: 'hide', opts: [['hide', 'It is hidden, but still there'], ['gone', 'It is deleted for good'],
        ['paint', 'It turns black in the picture'], ['fade', 'It goes see-through for export only']] },
    f_screen: { q: 'You dragged the city photo on top. Now you can only see the city: your artist has vanished under it.',
      a: 'screen', opts: [['screen', 'Set the city blend mode to Screen'], ['size', 'Make the canvas bigger in Image › Canvas Size'],
        ['lookup', 'Add a Color Lookup layer on top'], ['type', 'Click on it with the Type tool']] },
    f_clip: { q: 'The city now shows across the whole square, not only inside your artist. Which step did you miss?',
      a: 'clip', opts: [['clip', 'Layer › Create Clipping Mask'], ['subject', 'Select › Subject on the city photo'],
        ['normal', 'Blend mode back to Normal'], ['export', 'File › Export › Export As']] },
    f_jpg: { q: 'Your cover is finished. Which file do you upload to Google Classroom?',
      a: 'jpg', opts: [['jpg', 'The JPG from Export As'], ['psd', 'The PSD from File › Save'],
        ['shot', 'A photo of the screen'], ['png', 'The city photo you used']] },
    f_save: { q: 'Why save the PSD as well as exporting the JPG?',
      a: 'layers', opts: [['layers', 'It keeps the layers, to change later'], ['small', 'A PSD is smaller, so it uploads faster'],
        ['need', 'Classroom only takes PSD files'], ['print', 'A JPG cannot be printed']] },
    f_mood: { q: 'Mood 2 is the same picture with a different feel. What do you change?',
      a: 'grade', opts: [['grade', 'The Color Lookup and headline'], ['photo', 'Start again with a new photo'],
        ['canvas', 'The canvas size and resolution'], ['name', 'Only the file name you save it as']] },
  },
  // ★ Part 1: products that are harder to sort. The picture decides nothing: what you do with the product does.
  tricky: {
    k_poster: { q: 'The Inside Out 2 card showed the film\'s poster. That poster, printed on a bus stop, is in which sector?',
      a: 'print', img: 'insideout', alt: 'Inside Out 2 poster', credit: 'Disney / Pixar', opts: SECTOR_OPTS },
    k_beano: { q: 'Beano.com, the website where you play games and take quizzes, is in which sector?',
      a: 'int', img: 'beano', alt: 'The Beano comic', credit: 'Beano Studios', opts: SECTOR_OPTS },
    k_sleeve: { q: 'Olivia Rodrigo, SOUR: the album cover, printed on the vinyl record\'s sleeve, is in which sector?',
      a: 'print', img: 'sour', alt: 'SOUR album cover', credit: 'Geffen Records', opts: SECTOR_OPTS },
    k_insta: { q: 'The Traitors\' Instagram page, where fans comment and vote in polls, is in which sector?',
      a: 'int', img: 'traitors', alt: 'The Traitors', credit: 'BBC', opts: SECTOR_OPTS },
    k_trailer: { q: 'The Mario Kart 8 Deluxe trailer on YouTube is in which sector?',
      a: 'ami', img: 'mariokart', alt: 'Mario Kart 8 Deluxe', credit: 'Nintendo', opts: SECTOR_OPTS },
    k_phone: { q: 'You watch a Mark Rober video on your phone. Does the phone make it interactive?',
      a: 'ami', img: 'rober', alt: 'A Mark Rober video', credit: 'Mark Rober / YouTube', opts: [
        ['ami', 'No: you only watch it, so audio / moving image'], ['int', 'Yes: anything you watch on a phone is interactive'],
        ['print', 'No: a phone screen counts as print']] },
  },
};

// ── Sorts: { taskKey: { bins: [[key, label], …], items: [{ id, label, bin, img?, credit?, note? }] } } ──
// img = a key in the page's IMG-DATA block; credit = its source (shown under the bins);
// note = shown on the card once the task is done (e.g. the year it came out).
// The 16 real products (Task 1). Chosen for 13-year-olds and kept apart from Y10 1.1's board (no Minecraft,
// Fortnite, Stranger Things or MrBeast). Images approved by Nick, 2026-12-04.
export const SECTORS = [['ami', 'Audio / moving image'], ['print', 'Print'], ['int', 'Interactive']];
export const PRODUCTS = [
  { id: 'insideout', label: 'Inside Out 2 (film)', bin: 'ami', img: 'insideout', credit: 'Disney / Pixar', note: 'Film, 2024' },
  { id: 'wednesday', label: 'Wednesday (Netflix series)', bin: 'ami', img: 'wednesday', credit: 'Netflix', note: 'Streaming series, 2022' },
  { id: 'traitors', label: 'The Traitors (BBC One)', bin: 'ami', img: 'traitors', credit: 'BBC', note: 'TV show, 2022' },
  { id: 'gladiators', label: 'Gladiators (BBC One)', bin: 'ami', img: 'gladiators', credit: 'BBC', note: 'TV show, 2024' },
  { id: 'capital', label: 'Capital Breakfast (radio show)', bin: 'ami', img: 'capital', credit: 'Global', note: 'Radio, live every weekday' },
  { id: 'rober', label: 'A Mark Rober YouTube video', bin: 'ami', img: 'rober', credit: 'Mark Rober / YouTube', note: 'Online video' },
  { id: 'beano', label: 'The Beano (comic)', bin: 'print', img: 'beano', credit: 'Beano Studios / DC Thomson', note: 'Comic, weekly since 1938' },
  { id: 'match', label: 'Match! (football magazine)', bin: 'print', img: 'match', credit: 'Kelsey Media', note: 'Magazine, since 1979' },
  { id: 'firstnews', label: 'First News (newspaper for young people)', bin: 'print', img: 'firstnews', credit: 'First News', note: 'Newspaper, weekly' },
  { id: 'weekjunior', label: 'The Week Junior (news magazine)', bin: 'print', img: 'weekjunior', credit: 'Future plc', note: 'Magazine, weekly' },
  { id: 'cocacola', label: 'Coca-Cola Christmas billboard', bin: 'print', img: 'cocacola', credit: 'Coca-Cola; photo by Velkiira, Wikimedia Commons, CC BY-SA 2.0', note: 'Advert, printed poster' },
  { id: 'mariokart', label: 'Mario Kart 8 Deluxe (game)', bin: 'int', img: 'mariokart', credit: 'Nintendo', note: 'Video game, 2017' },
  { id: 'pokemongo', label: 'Pokémon GO (app)', bin: 'int', img: 'pokemongo', credit: 'Scopely / The Pokémon Company', note: 'Mobile game, 2016' },
  { id: 'duolingo', label: 'Duolingo (app)', bin: 'int', img: 'duolingo', credit: 'Duolingo', note: 'App, 2012' },
  { id: 'bitesize', label: 'BBC Bitesize (revision app)', bin: 'int', img: 'bitesize', credit: 'BBC', note: 'App and website' },
  { id: 'rocket', label: 'Rocket League (game)', bin: 'int', img: 'rocket', credit: 'Psyonix', note: 'Video game, 2015' },
];
// The Warm-up: six of the same products, two per sector, with the definitions open beside them.
export const SNAP = ['insideout', 'capital', 'beano', 'cocacola', 'mariokart', 'duolingo'];
export const SORTS = {
  sectors: { bins: SECTORS, items: PRODUCTS },
  snap: { bins: SECTORS, items: SNAP.map(id => ({ ...PRODUCTS.find(p => p.id === id), id: 'snap_' + id, note: undefined })) },
};

// ── Writing: { taskKey: [{ id, prompt, starter?, minWords } | { id, prompt, short: true }] } ──
// short = a one-line name (a product, a caption), checked only for being a real name.
// differentFrom = another answer's id that this one must not repeat.
// Structure for longer writing (Nick, 2026-11-06): group = a heading before the question (e.g. a sector);
// tone = 'pur' | 'mot' | 'aim' colours the box like the decks; ask = the question to ask yourself;
// words = [[word, …], …] word banks shown under the starter: the answer must use one word from each bank.
export const WRITING = {
  // Task 3 has its own form (the page's PAGE block): it fills these four answers, and the engine marks them as names.
  artist: [
    { id: 'a_name', prompt: 'Your artist\'s name', short: true },
    { id: 'a_genre', prompt: 'Genre', short: true },
    { id: 'a_moods', prompt: 'Three mood words', short: true },
    { id: 'a_photo', prompt: 'Their photo', short: true },
  ],
  moods: [
    { id: 'm1', prompt: 'Mood 1: which Color Lookup did you choose, and what feeling does it give your cover?',
      starter: 'I chose … because it makes my cover feel …', minWords: 8 },
    { id: 'm2', prompt: 'Mood 2: what did you change, and how does the cover feel different now?',
      starter: 'For mood 2 I changed … so now it feels …', minWords: 8, differentFrom: 'm1' },
    { id: 'm3', prompt: 'Which file did you export and upload, and why that kind of file?',
      starter: 'I exported …', minWords: 6 },
  ],
  third: [
    { id: 'g1', prompt: 'Mood 3: which gradient did you pick, at what opacity, and what feeling does it give?',
      starter: 'I picked … at …% opacity, which feels …', minWords: 8 },
    { id: 'g2', prompt: 'Which of your three moods suits your artist best? Why?', starter: 'Mood … suits my artist best because …', minWords: 8 },
  ],
};

// ── The artist (Task 3): shared by every taster page ──
// One localStorage key for the whole unit (written into the MTP): L2–L4 pages and the PSD checker read the artist's name
// and genre from it. { v: 1, name, genre, moods: [3 words], photo: ARTISTS id, from: ARTISTS id when suggested }
export const ARTIST_KEY = 'oga_y9cm_artist';
export const GENRES = [['pop', 'Pop'], ['hiphop', 'Hip-hop'], ['rock', 'Rock'], ['electronic', 'Electronic']];
export const MOOD_BANK = ['bright', 'dark', 'dreamy', 'fierce', 'playful', 'moody', 'calm', 'wild', 'hopeful', 'mysterious',
  'warm', 'cool', 'electric', 'rebellious', 'sad', 'retro'];
// The ten made-up artists of the AI artist bank (MTP table): the "can't decide" choices, and the photos everyone picks from.
// photo = the studio shot in the students' asset folder (cut out with Select Subject in Part 2).
export const ARTISTS = [
  { id: 'lumina', name: 'LUMI.NA', genre: 'pop', moods: ['bright', 'playful', 'dreamy'], photo: 'AI_LUMINA_studio.jpg', look: 'Five-member girl group in pastel and silver' },
  { id: 'vanta7', name: 'VANTA7', genre: 'electronic', moods: ['dark', 'electric', 'fierce'], photo: 'AI_VANTA7_studio.jpg', look: 'Seven-member boy group in black and white streetwear' },
  { id: 'novarae', name: 'Nova Rae', genre: 'pop', moods: ['fierce', 'bright', 'wild'], photo: 'AI_NovaRae_studio.jpg', look: 'Solo singer with pink hair and a sequinned jacket' },
  { id: 'kairo', name: 'Kairo', genre: 'hiphop', moods: ['dark', 'moody', 'cool'], photo: 'AI_Kairo_studio.jpg', look: 'Rapper in a green puffer jacket, arms folded' },
  { id: 'statichearts', name: 'The Static Hearts', genre: 'rock', moods: ['rebellious', 'warm', 'moody'], photo: 'AI_StaticHearts_studio.jpg', look: 'Four-piece indie band with guitars' },
  { id: 'papersatellites', name: 'Paper Satellites', genre: 'rock', moods: ['wild', 'playful', 'rebellious'], photo: 'AI_PaperSatellites_studio.jpg', look: 'Pop-punk trio, jumping' },
  { id: 'duskwave', name: 'DUSKWAVE', genre: 'electronic', moods: ['electric', 'mysterious', 'cool'], photo: 'AI_Duskwave_studio.jpg', look: 'DJ duo in glowing visors' },
  { id: 'amarasol', name: 'Amara Sol', genre: 'hiphop', moods: ['warm', 'calm', 'dreamy'], photo: 'AI_AmaraSol_studio.jpg', look: 'R&B singer in a cream coat with a vintage mic' },
  { id: 'tobiade', name: 'Tobi Ade', genre: 'pop', moods: ['bright', 'warm', 'playful'], photo: 'AI_TobiAde_studio.jpg', look: 'Afrobeats singer, mid-dance, patterned shirt' },
  { id: 'harbourpine', name: 'Harbour & Pine', genre: 'pop', moods: ['calm', 'hopeful', 'warm'], photo: 'AI_HarbourPine_studio.jpg', look: 'Folk-pop duo with a guitar and a banjo' },
];
// The suggestion for the n-th click of "Can't decide?": a seeded run through all ten, so neighbours get different ones
// and nobody sees the same artist twice in a row.
export function suggestArtist(rnd, n) {
  const order = shuffled(ARTISTS, rnd);
  return order[((n % order.length) + order.length) % order.length];
}
// Three different mood words, each a real word: lower case, trimmed, empty ones dropped.
export function cleanMoods(list) {
  return (list || []).map(w => String(w || '').trim().toLowerCase()).filter(Boolean);
}
// What still stops the artist being saved ('' when it's ready). Typed moods must be words, not a sentence.
export function artistProblem(a) {
  const moods = cleanMoods(a?.moods);
  if (!isRealName(a?.name) || String(a.name).trim().length > 30) return 'Give your artist a name (up to 30 letters).';
  if (!GENRES.some(([k]) => k === a.genre)) return 'Pick a genre.';
  if (moods.length !== 3) return 'Pick three mood words.';
  if (new Set(moods).size !== 3) return 'Your three mood words must be different.';
  if (moods.some(w => !/^[a-z][a-z'-]{1,19}$/.test(w))) return 'Each mood is one word, like "dreamy".';
  if (!ARTISTS.some(x => x.id === a.photo)) return 'Pick the photo you will use in Photoshop.';
  return '';
}
// The four engine answers: each field filled only once that field is right, so Check colours each part.
export function artistAnswers(a) {
  const moods = cleanMoods(a?.moods), name = String(a?.name || '').trim();
  const moodsOk = moods.length === 3 && new Set(moods).size === 3 && moods.every(w => /^[a-z][a-z'-]{1,19}$/.test(w));
  return {
    a_name: isRealName(name) && name.length <= 30 ? name : '',
    a_genre: GENRES.find(([k]) => k === a?.genre)?.[1] || '',
    a_moods: moodsOk ? moods.join(', ') : '',
    a_photo: ARTISTS.find(x => x.id === a?.photo)?.name ? `${ARTISTS.find(x => x.id === a.photo).name}'s photo` : '',
  };
}

// ── Reveals (kind 'reveal'): clue-by-clue rounds, one at a time, no Check button ──
// { taskKey: { prompt, opts: [[key, text], …], rounds: [{ id, clues: [3+, vaguest first], a, label, img?, credit?, note? }] } }
// showFirst: true shows each round's img and label from the start, and {who} in the prompt becomes the round's who.
// Use it when the thing is easy to name and the task is to classify it ("What type of producer is {who}?"):
// clues should then be facts that decide the answer, so students make one leap, not two (Nick, 2026-11-06).
// Students guess after any clue: earlier = more stars (starsFor); a wrong guess shows the next clue, costs
// gold and starts the cooldown. Solved rounds become "case files" showing img, label, answer and note.
// Markup: <div class="reveal-game" data-reveal="t3"></div>, a feedback div and a reset button, but no check-N button.
// auto: n shows the next clue by itself every n seconds, with a shrinking bar, and a wrong guess then shows no extra clue
// (Nick, 2026-11-24: students guessed on clue 1 without reading). Keep n under cooldownSeconds(), so waiting beats guessing.
// Use for: identifying from evidence (producer type, genre from the first shot, audience from clues).
// Task 2: who made it? The product is shown from the start (showFirst); the clues are about the work, so students
// decide the job, not the product. One round per job.
export const JOBS = [['editor', 'Video editor'], ['photographer', 'Photographer'], ['designer', 'Graphic designer'],
  ['games', 'Games artist'], ['animator', 'Animator'], ['sound', 'Sound engineer']];
const product = id => PRODUCTS.find(p => p.id === id);
const round = (id, pid, a, clues, note) => ({ id, a, clues, note, label: product(pid).label, img: product(pid).img, credit: product(pid).credit });
export const REVEALS = {
  jobs: {
    showFirst: true,
    prompt: 'Whose job is this?',
    opts: JOBS,
    rounds: [
      round('r_edit', 'traitors', 'editor', [
        'Cameras film the castle for whole days at a time.',
        'This person picks the best moments and cuts hours of footage down to one hour.',
        'They decide which shot comes next, on a timeline like the one in Premiere Pro.',
      ], 'Video editors work after filming, in post-production.'),
      round('r_photo', 'match', 'photographer', [
        'The cover needs a great picture of every star player.',
        'This person chooses the moment, the light and the camera angle.',
        'They take hundreds of pictures, so the designer can pick the best one.',
      ], 'Photographers take the pictures; someone else puts the page together.'),
      round('r_design', 'cocacola', 'designer', [
        'People driving past have about two seconds to read it.',
        'This person chose the font, the colours and where each word goes.',
        'They put the picture, the logo and the words together.',
      ], 'Graphic designers lay out print products: posters, covers, adverts.'),
      round('r_games', 'mariokart', 'games', [
        'Every kart, track and character had to be designed before anyone could play.',
        'This person decided what Rainbow Road looks like.',
        'They made the 3D models and the textures of the game world.',
      ], 'Games artists design how a game looks; programmers make it work.'),
      round('r_anim', 'insideout', 'animator', [
        'Nothing in this film was filmed with a camera.',
        'This person makes the characters move, one frame at a time.',
        'A few seconds of Joy jumping can take them a whole week.',
      ], 'Animators bring drawn or 3D characters to life.'),
      round('r_sound', 'capital', 'sound', [
        'The show goes out live every weekday morning.',
        'This person sets how loud each microphone and each song is.',
        'They make sure the music never drowns out the presenters\' voices.',
      ], 'Sound engineers look after everything you hear.'),
    ],
  },
};

// ── Spot the slip (kind 'spot'): a paragraph with planted mistakes ──
// { taskKey: { by, parts: [{ id, text, fix?: { a, opts: [[key, text], …] } }] } }; parts with a fix are the slips.
// Stage 1: click every wrong sentence and nothing else, then Check. A wrong check marks only the flagged
// sentences (green = a slip, red = fine) and says how many slips are still hiding. Stage 2: the fixes appear as radio questions.
// Say on the page who "wrote" it (an imaginary student) and keep each fix's options a similar length.
// Markup: <div class="spot" data-spot="t4"></div> with the usual check, reset and feedback.
// lines: true puts each sentence on its own line (a research log, a list of survey questions).
// Use for: the common slips (profit as a purpose, wrong producer type, leading survey questions, weak evidence).
export const SPOTS = {};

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
// Task 4: find your way round Photoshop 2024 before opening it. The picture is a drawing of the window
// (_presentations/Y9_Creative_Media/photoshop_window.svg, 1200 × 750): every box is its coordinates in percent.
const px = (x, y, w, h) => [+(x / 12).toFixed(2), +(y / 7.5).toFixed(2), +(w / 12).toFixed(2), +(h / 7.5).toFixed(2)];
const menu = (x, w, label) => ({ box: px(x, 0, w, 30), label: `The ${label} menu` });
const tool = (y, label, h = 32) => ({ box: px(0, y, 46, h), label: `The ${label} tool` });
const button = (x, label, w = 30) => ({ box: px(x, 716, w, 34), label });
export const HOTSPOTS = {
  ps: {
    pics: [{
      id: 'window', img: 'pswindow', label: 'Photoshop 2024: find these before you open it',
      alt: 'A drawing of the Photoshop 2024 window: menus along the top, tools down the left, a square cover in the middle, the Layers panel on the right.',
      credit: 'A drawing of the Photoshop 2024 window, made for this lesson. Your screen will look like this.',
      zones: {
        file: menu(40, 42, 'File'), edit: menu(84, 42, 'Edit'), image: menu(128, 50, 'Image'), layer: menu(180, 50, 'Layer'),
        typemenu: menu(232, 44, 'Type'), select: menu(278, 52, 'Select'), filter: menu(332, 48, 'Filter'),
        view: menu(410, 44, 'View'), plugins: menu(456, 60, 'Plugins'), window: menu(518, 62, 'Window'), help: menu(582, 40, 'Help'),
        options: { box: px(0, 30, 860, 36), label: 'The options bar' },
        move: tool(74, 'Move'), marquee: tool(108, 'Rectangular Marquee'), lasso: tool(144, 'Lasso'), objsel: tool(180, 'Object Selection'),
        crop: tool(214, 'Crop'), eyedropper: tool(252, 'Eyedropper'), heal: tool(288, 'Spot Healing Brush'), brush: tool(322, 'Brush'),
        clone: tool(360, 'Clone Stamp'), eraser: tool(398, 'Eraser'), gradient: tool(432, 'Gradient'), dodge: tool(468, 'Dodge'),
        pen: tool(504, 'Pen'), type: tool(542, 'Type'), path: tool(578, 'Path Selection'), shape: tool(616, 'Rectangle'),
        hand: tool(660, 'Hand'), zoom: tool(694, 'Zoom'),
        tab: { box: px(46, 66, 814, 28), label: 'The document tab (the file name)' },
        canvas: { box: px(232, 140, 460, 460), label: 'The canvas (your cover)' },
        props: { box: px(862, 66, 338, 236), label: 'The Properties panel' },
        blend: { box: px(872, 370, 150, 26), label: 'The blend mode menu (Normal)' },
        opacity: { box: px(1030, 368, 160, 30), label: 'Opacity' },
        lock: { box: px(870, 404, 330, 24), label: 'Lock and Fill' },
        city: { box: px(862, 434, 338, 54), label: 'The City layer' },
        portrait: { box: px(862, 488, 338, 54), label: 'The Portrait layer' },
        bg: { box: px(862, 542, 338, 54), label: 'The Background layer' },
        link: button(930, 'Link layers'), fx: button(962, 'Add a layer style (fx)', 28),
        mask: button(1002, 'Add a layer mask', 34), adjust: button(1042, 'New fill or adjustment layer', 28),
        group: button(1078, 'New group'), newlayer: button(1112, 'New layer'), trash: button(1148, 'Delete layer'),
      },
      finds: [
        { id: 'p_select', q: 'The menu with Subject in it, to cut your artist out', ok: ['select', 'objsel'] },
        { id: 'p_mask', q: 'The button that adds a layer mask', ok: ['mask', 'layer'] },
        { id: 'p_blend', q: 'Where you change the blend mode to Screen', ok: ['blend'] },
        { id: 'p_adjust', q: 'The button for a new adjustment layer (Color Lookup)', ok: ['adjust', 'layer'] },
        { id: 'p_type', q: 'The tool for your headline', ok: ['type'] },
        { id: 'p_export', q: 'The menu with Export As in it', ok: ['file'] },
      ],
    }],
  },
};

// ── Order (kind 'order'): put cards into a running order, marked position by position ──
// { taskKey: { lists: [{ id, title?, img?, alt?, credit?, ends: [top label, bottom label], keep?: true, shown?,
//   items: [{ id, label, at: n | [n, …], note? }] }] } }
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

// ── Glossary: [pattern, meaning] for every word a typical 13-year-old might not know ──
// The page underlines each match in the task content (questions, options, clues, paragraphs, prompts,
// goals) and shows the meaning on hover, focus or tap; the .terms boxes and help panels are skipped.
// pattern is a case-insensitive regex fragment matched as whole words: 'shareholders?', 'TV licence|licence fee'.
// Use (?:…) for groups, never (…). Keep each meaning under about 80 characters and in plain words.
// Include the lesson's spec terms wherever they turn up as answer options, plus everyday-but-tricky words
// (shareholders, poverty, box office); leave out words students know (entertain, volunteers, streaming).
export const GLOSSARY = [
  ['sectors?', 'Part of an industry. Media has audio / moving image, print and interactive.'],
  ['layer masks?', 'Hides without deleting: black hides part of a layer, white shows it.'],
  ['export(?:ed|ing)?', 'Save for sharing, as a file anyone can open (like a JPG).'],
  ['blend mode', 'How a layer mixes with the layers under it. Screen keeps only the light parts.'],
  ['clipping mask', 'Shows a layer only inside the shape of the layer under it.'],
  ['adjustment layer', 'A layer that changes the colours of everything under it.'],
  ['Color Lookup', 'An adjustment layer with ready-made colour grades, like a film look.'],
  ['double exposure', 'Two photos blended into one, e.g. a city showing inside a person.'],
  ['opacity', 'How see-through a layer is: 100% solid, 0% invisible.'],
  ['gradient', 'Colours that fade smoothly from one to another.'],
  ['genre', 'A type of music (or film, or game), like pop or rock.'],
  ['footage', 'Video that has been filmed.'],
  ['post-production', 'Everything done after filming: editing, sound, colour.'],
  ['textures?', 'A picture or pattern laid over something, like a photo or a 3D model.'],
  ['frames?', 'One still picture; a video shows many every second.'],
  ['billboard', 'A huge printed advert beside a road.'],
  ['canvas', 'The whole picture area of your Photoshop file.'],
  ['PSD', 'Photoshop\'s own file type. It keeps every layer.'],
  ['JPG', 'A picture file anyone can open. It has no layers.'],
  ['headline', 'The biggest words on a cover or poster.'],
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

// Optional tasks (level: 'support' or 'challenge') never count towards the score, gold or "all done",
// so nobody loses marks for skipping a Warm-up or a Challenge. They still send their evidence.
const coreTasks = () => TASKS.map((t, i) => (t.level ? -1 : i)).filter(i => i >= 0);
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
