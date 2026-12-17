// checkers.js for Y9 Creative Media L2, Lights, Camera, Shot Types (Knowledge Base/project_y9_creative_media_taster_mtp.md).
// Built from L1's checkers.js: the engine's functions at the bottom are the same, plus part-by-part scoring (partShare).
// Pure functions and data only (no DOM), so checkers.test.js can test every answer in Vitest.

// ── Task list (one entry per tab; see _templates/BTEC_Y10_checkers.js for the kinds) ──
// Part 1 (after shot types and angles are taught): name, angle, why. Part 2 (unlock word on the task slide): plan the cut,
// make it in Premiere Pro, explain it. The Warm-up (level 'support') is required; a ★ ('challenge') and the step card
// ('guide') never count.
export const TASKS = [
  { key: 'name', kind: 'reveal' },                                // 0 · Task 1
  { key: 'angle', kind: 'hotspot' },                              // 1 · Task 2
  { key: 'why', kind: 'choice' },                                 // 2 · Task 3
  { key: 'plan', kind: 'write', part: 2 },                        // 3 · Task 4 (custom form: PAGE block)
  { key: 'make', kind: 'guide', level: 'guide', part: 2 },        // 4 · Task 5, the Premiere step card: not marked
  { key: 'explain', kind: 'write', part: 2 },                     // 5 · Task 6
  { key: 'sizes', kind: 'order', level: 'support' },              // 6 · Warm-up
  { key: 'director', kind: 'write',  level: 'challenge' },        // 7 · ★ Part 1
  { key: 'closer', kind: 'write', level: 'challenge', part: 2 },  // 8 · ★ Part 2
];
export const TASK_COUNT = TASKS.length;

// ── Lesson parts: teach → tasks → teach → tasks ──
export const UNLOCK = { 2: 'action' };
export const TEACHER_WORD = 'outwood';
export const partOf = i => TASKS[i]?.part || 1;
// The highest part this word opens (0 if none). Case, spaces and punctuation don't matter.
export function unlockedBy(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!w) return 0;
  if (w === TEACHER_WORD) return Math.max(1, ...TASKS.map(t => t.part || 1));
  return Number(Object.entries(UNLOCK).find(([, x]) => x.toLowerCase().replace(/[^a-z0-9]/g, '') === w)?.[0] || 0);
}

// ── The stills: real music videos, approved frame by frame by Nick, 2026-12-16 ──
const DL = 'Olivia Rodrigo, "drivers license" (Geffen Records)';
const YE = 'Coldplay, "Yellow" (Parlophone)';
const GU = 'Photo from Pexels';
const SK = 'Coldplay, "A Sky Full of Stars" (Parlophone)';

// ── Multiple choice: { taskKey: { questionId: { q, a, opts, img?, alt?, credit? } } } ──
export const CHOICES = {
  // Task 3: what each choice does to the audience.
  why: {
    w_road: { q: 'Why might a music video start with a shot like this?', a: 'place',
      img: 'road', alt: 'A tiny person on a long road with mountains behind', credit: DL,
      opts: [['place', 'To show us where we are'], ['feel', 'To show us how the singer feels'], ['hold', 'To show us what the singer is holding']] },
    w_red: { q: 'What does this close-up make us notice most?', a: 'feel',
      img: 'red', alt: 'A face filling most of the frame', credit: DL,
      opts: [['feel', 'The feeling in her eyes'], ['town', 'The town she is standing in'], ['move', 'The way her whole body moves']] },
    w_low: { q: 'The camera looks up at this guitarist. How does a low angle make them seem?', a: 'power',
      img: 'low', alt: 'A guitarist seen from the ground, towering over the camera', credit: GU,
      opts: [['power', 'Powerful and important'], ['small', 'Small and a long way away'], ['weak', 'Weak, lonely and a bit lost']] },
    w_high: { q: 'The camera looks down on the crowd. How does a high angle make each person seem?', a: 'small',
      img: 'high', alt: 'A crowd in the street seen from above', credit: SK,
      opts: [['small', 'Small, just one of many'], ['power', 'Powerful and in charge'], ['close', 'Close to us, like a friend']] },
  },
};

export const SORTS = {};

// ── Reveal, Task 1: name the shot. The still is shown from the start; clues help if they're stuck ──
// No timer: the picture is the evidence, so there is nothing to wait for. Each clue costs a star.
export const SHOTS = [['els', 'Extreme long shot'], ['ls', 'Long shot'], ['ms', 'Mid shot'], ['cu', 'Close-up'], ['ecu', 'Extreme close-up']];
export const REVEALS = {
  name: {
    showFirst: true,
    prompt: 'Which shot type is this?',
    opts: SHOTS,
    rounds: [
      { id: 's_road', a: 'els', label: 'Still A', img: 'road', credit: DL, clues: [
        'Which fills more of the picture: the place or the person?',
        'You can see mountains, fields and a long road.',
        'The person is so tiny that you can\'t see her face.'],
        note: 'The place is the star. At the start of a video, this is the establishing shot.' },
      { id: 's_long', a: 'ls', label: 'Still B', img: 'beach_long', credit: YE, clues: [
        'How much of his body can you see?',
        'You can see his shoes and the top of his head.',
        'His whole body fits, and it fills most of the height of the picture.'],
        note: 'Head to toe: good for showing how someone moves.' },
      { id: 's_diner', a: 'ms', label: 'Still C', img: 'diner', credit: DL, clues: [
        'Where does the bottom edge of the picture cut her body?',
        'You can\'t see her legs or her shoes.',
        'You can see her from about the waist up, and some of the place behind her.'],
        note: 'Waist up: we see her face, her hands and where she is.' },
      { id: 's_red', a: 'cu', label: 'Still D', img: 'red', credit: DL, clues: [
        'What fills the picture?',
        'You can see her whole face, but almost nothing below her neck.',
        'The place behind her is only a blur.'],
        note: 'The whole face: we look at how she feels.' },
      { id: 's_face', a: 'ecu', label: 'Still E', img: 'face', credit: DL, clues: [
        'Does her whole face fit in the picture?',
        'The edges of the picture cut off the top of her head.',
        'The camera only cares about her eyes, nose and mouth.'],
        note: 'Part of the face: the strongest feeling of all.' },
      { id: 's_beach', a: 'cu', label: 'Still F', img: 'beach_close', credit: YE, clues: [
        'What would you look at first: his face, his hands or the beach?',
        'You can see his whole face, his hair and the tops of his shoulders.',
        'You can\'t see his hands or his waist.'],
        note: 'The same shot as Still B: he walked right up to the camera.' },
    ],
  },
};

// ── Hotspot, Task 2: the clues in the frame that give the camera angle away (boxes in % of the picture) ──
export const HOTSPOTS = {
  angle: { pics: [
    { id: 'low', img: 'low', label: 'Low angle: the camera looks up', alt: 'A guitarist seen from the ground, with tall buildings and the sky above', credit: GU,
      zones: {
        sky: { box: [22, 0, 37, 9], label: 'The sky' },
        sky2: { box: [38, 9, 15, 10], label: 'The sky' },
        sky3: { box: [42.5, 19, 5.5, 9], label: 'The sky' },
        left: { box: [0, 8, 37, 84], label: 'A building' },
        right: { box: [60, 0, 40, 52], label: 'A building' },
        guitar: { box: [35, 70, 27, 30], label: 'The guitar' },
        neck: { box: [42, 48, 9, 24], label: 'The guitar' },
        face: { box: [48.5, 19, 14.5, 24], label: 'The face' },
        shirt: { box: [51, 43, 42, 17], label: 'The shirt' },
        hand: { box: [89, 63, 11, 21], label: 'A hand' },
        jeans: { box: [51, 60, 45, 40], label: 'The jeans' },
      },
      finds: [
        { id: 'a_sky', q: 'Tilt your head back and what do you see? Click the part of this picture that is above everything, even the tall buildings.', ok: ['sky', 'sky2', 'sky3'] },
        { id: 'a_near', q: 'The camera is down near the floor. Click the object that looks huge because it is closest to the camera.', ok: ['guitar', 'neck'] },
      ] },
    { id: 'high', img: 'high', label: 'High angle: the camera looks down', alt: 'A crowd in the street seen from above, with white confetti', credit: SK,
      zones: {
        crowd: { box: [34, 60, 66, 40], label: 'The tops of the crowd\'s heads' },
        crowd2: { box: [52, 34, 45, 26], label: 'The tops of the crowd\'s heads' },
        alone: { box: [9.5, 11, 6.5, 20], label: 'One person standing alone' },
        confetti: { box: [13, 0, 33, 95], label: 'The confetti' },
        wall: { box: [63, 0, 37, 34], label: 'The building' },
      },
      finds: [
        { id: 'a_heads', q: 'Click where you can see the tops of lots of people\'s heads.', ok: ['crowd', 'crowd2'] },
        { id: 'a_alone', q: 'From up here, one person looks tiny. Click the person standing on their own, away from the crowd.', ok: ['alone'] },
      ] },
  ] },
};

// ── Order, Warm-up: from the furthest camera to the closest ──
// Five stills from one video, the same singer in each (Nick, 2026-12-16: words alone didn't work, it needs pictures). None of
// them is a Task 1 still. img = a picture on the card (added to the engine's order kind for this page).
export const ORDERS = {
  sizes: { lists: [{ id: 'near', ends: ['Camera furthest away', 'Camera closest'], credit: `Images shown for teaching. ${DL}.`,
    items: [
      { id: 'n_els', img: 'wu_lamp', label: 'A huge place, and she is tiny (extreme long shot)', at: 1 },
      { id: 'n_ls', img: 'wu_night', label: 'Her whole body, from head to toe (long shot)', at: 2 },
      { id: 'n_ms', img: 'wu_jacket', label: 'Her body from the waist up (mid shot)', at: 3 },
      { id: 'n_cu', img: 'wu_close', label: 'Her whole face (close-up)', at: 4 },
      { id: 'n_ecu', img: 'wu_eyes', label: 'Only part of her face (extreme close-up)', at: 5 },
    ] }] },
};

// ── Writing ──
export const WRITING = {
  // Task 4 has its own form (the page's PAGE block): it fills these, and the engine marks them as names.
  plan: [...[1, 2, 3, 4].map(n => ({ id: 'p' + n, prompt: 'Shot ' + n, short: true })), { id: 'ps', prompt: 'Your artist', short: true }],
  explain: [
    { id: 'e1', prompt: 'Which clip did you put first, and why?', starter: 'I started with … because …', minWords: 8 },
    { id: 'e2', prompt: 'Which Look did you choose, and how does it suit your artist?',
      starter: 'I chose … because my artist is … and the video feels …', minWords: 8, differentFrom: 'e1' },
  ],
  // The ★s are long writing (Nick, 2026-12-16): they keep quick students busy while the others catch up.
  // long: a big box with a word counter.
  director: [
    { id: 'd_idea', prompt: '1. The idea', ask: 'What is the song about, where does the video happen, and how should people feel when they watch it?',
      starter: 'The song is about … The video happens in … I want people to feel …', minWords: 25, long: true },
    { id: 'd_shots', prompt: '2. The shots', ask: 'Describe your first five shots in order. For each one: what we see, the shot type, the camera angle if it matters, and why you chose it.',
      starter: 'Shot 1 is a … We see … I chose it because …', minWords: 100, long: true,
      words: [['extreme long shot', 'long shot', 'mid shot', 'close-up', 'extreme close-up'], ['low angle', 'high angle']] },
    { id: 'd_best', prompt: '3. Your most important shot', ask: 'Pick one of your five. What would the audience miss, or feel differently, if you filmed it with another shot type or angle?',
      starter: 'My most important shot is … If I used a … instead, the audience would …', minWords: 40, long: true },
    { id: 'd_flip', prompt: '4. Same song, opposite feeling', ask: 'The record label wants a second video that feels the opposite. Which shots would you change, what would you change them to, and why?',
      starter: 'The new video should feel … I would change shot …', minWords: 50, long: true },
  ],
  closer: [
    { id: 'c1', prompt: '1. Your three shots', ask: 'For each one: which clip is it, what do we see, how long does it last, and what does the audience notice?',
      starter: 'My long shot is … It lasts … The audience notices …', minWords: 50, long: true },
    { id: 'c2', prompt: '2. Moving closer', ask: 'How does the feeling change from the first shot to the last? What do the shorter and shorter clips do to the audience?',
      starter: 'At first we see …, but then we feel …', minWords: 40, long: true },
    { id: 'c3', prompt: '3. Going the other way', ask: 'Imagine the same clips in the opposite order, from close-up to long shot. What would the audience think was happening? When might a director choose that?',
      starter: 'If my video started with the close-up, …', minWords: 40, long: true },
  ],
};

// ── The clip pack (12 Pexels clips, approved by Nick 2026-12-16: 8 s or less, 1080p, 25 fps, no sound) ──
// size: 'wide' (extreme long or long), 'mid' or 'close'. img = 'clip_' + id. drive = its file in the asset
// folder's Clips/.
export const ARTIST_KEY = 'oga_y9cm_artist';   // L1's artist, shared by every taster page
export const CLIPS = [
  { id: 'city', name: 'City', size: 'wide', file: 'Clip_City.mp4', drive: '1wr1jSCOo2TrvlG40rH0Dhqx29r8LGxvf' },
  { id: 'night_drive', name: 'Night drive', size: 'wide', file: 'Clip_Night_Drive.mp4', drive: '1Re1j9DsjnP5txIvSWFLt0DdQV_1URTxh' },
  { id: 'red_crowd', name: 'Red crowd', size: 'wide', file: 'Clip_Red_Crowd.mp4', drive: '1jAxXco4ZUiz_JppYtAiuB2hZ56H2r4BV' },
  { id: 'stage', name: 'Stage', size: 'wide', file: 'Clip_Stage.mp4', drive: '1MmemDXdl_EDB5yzoXMyWSR-SGD3ldchn' },
  { id: 'walker', name: 'Walker', size: 'wide', file: 'Clip_Walker.mp4', drive: '1TFAEnEuYILa_S5Z_eJXRjkCZsWsYsioj' },
  { id: 'hands', name: 'Hands up', size: 'mid', file: 'Clip_Hands.mp4', drive: '1ujLuE7XaLyhxDhz_uRsXq-X-WBut1eGV' },
  { id: 'drummer', name: 'Drummer', size: 'mid', file: 'Clip_Drummer.mp4', drive: '1aRmZLGSjl1i3QFIJKYKDhuN-kznj0LBT' },
  { id: 'singer', name: 'Singer', size: 'close', file: 'Clip_Singer.mp4', drive: '1pXnVQ6sLbEYL0kCYAoEVyP7yjaN27EDQ' },
  { id: 'mic', name: 'Microphone', size: 'close', file: 'Clip_Mic.mp4', drive: '1zAziXhMy5r8qwkLbCcrOXLtDQqTne6xZ' },
  { id: 'guitar', name: 'Guitar', size: 'close', file: 'Clip_Guitar.mp4', drive: '1ISTbDKFFsuPuNMEOZo1OIN7a0vqkhE7c' },
  { id: 'dj', name: 'DJ', size: 'close', file: 'Clip_DJ.mp4', drive: '1Z5fZWJUhsdcUOIcmZ0mTVco9TK_EPNDf' },
  { id: 'keys', name: 'Keyboard', size: 'close', file: 'Clip_Keys.mp4', drive: '1JeDN5OMW7tXP9KjuQUeBwjgzfQ4vRF3o' },
];
export const PLAN_SIZE = 4;
export const clipById = id => CLIPS.find(c => c.id === id);
export const driveDownloadUrl = id => `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}`;
// ── The student's artist, made in Lesson 1 (Nick, 2026-12-16: the artist has to carry through the whole unit) ──
// id = the bank photo they picked. file = them cut out, 1920 x 1080 with no background (_presentations/Y9_Creative_Media/
// make_artist_cutouts.py), drive = that file in the asset folder's Artists/.
export const ARTISTS = [
  ['lumina', 'LUMI.NA', 'LUMINA', '1V5fqG060dXRbP_aBlPIJgTVvGlJNav0V'],
  ['vanta7', 'VANTA7', 'VANTA7', '1WB_hf3P6bZF_WgyAgzr_weDwIszpKKTL'],
  ['novarae', 'Nova Rae', 'NovaRae', '1BFIu3TakGv3Ce924rdN_RHdEVKJXJHMa'],
  ['kairo', 'Kairo', 'Kairo', '1v_x1eBTMbeZLvI_6XUulIWzN8xOuDQ9g'],
  ['statichearts', 'The Static Hearts', 'StaticHearts', '1VpjGvt7VDvBA2BXbwVDyL6oHxQ7pvdEk'],
  ['papersatellites', 'Paper Satellites', 'PaperSatellites', '1Q31UKbGbNzKTz68eUmBNB0X2uIwyHjmp'],
  ['duskwave', 'DUSKWAVE', 'Duskwave', '1qpJgBW3c5FaeWyx2nHJVwpnwYMQfKf13'],
  ['amarasol', 'Amara Sol', 'AmaraSol', '19isMvonEVNoClOZFfE1wxgAPQyCzIcJU'],
  ['tobiade', 'Tobi Ade', 'TobiAde', '1DYpSN1nqgtyunFkDMEpdUBxFCOES37YU'],
  ['harbourpine', 'Harbour & Pine', 'HarbourPine', '1YMZ07hseEHTd0n7C3b5WI77lEx5pgWAz'],
].map(([id, name, f, drive]) => ({ id, name, file: `AI_${f}_cutout.png`, drive }));
// The artist from what is saved ({ name, photo, moods }, by this page or Lesson 1): null when there is no known photo.
export function readArtist(a) {
  const art = ARTISTS.find(x => x.id === a?.photo);
  if (!art) return null;
  const moods = (Array.isArray(a.moods) ? a.moods : []).filter(m => typeof m === 'string' && m.trim());
  return { ...art, name: String(a.name || '').trim().slice(0, 30) || art.name, moods };
}
// Lesson 1's artist out of its work evidence (the Google Doc as plain text), for a student on another computer: null if the
// photo isn't there. The labels are L1's form labels; checkers.test.js checks that L1 still has them.
export function artistFromEvidence(text) {
  const t = String(text || '').replace(/\r/g, '');
  const after = label => {
    const i = t.indexOf(label);
    const line = i < 0 ? '' : /Response\s+([^\n]+)/.exec(t.slice(i))?.[1].trim() || '';
    return line.startsWith('(no answer') ? '' : line;
  };
  const art = ARTISTS.find(x => after('Their photo').startsWith(x.name));
  return art ? { v: 1, name: after('Their name') || art.name, photo: art.id,
    moods: after('Three mood words').split(',').map(m => m.trim()).filter(Boolean).slice(0, 3) } : null;
}
export const cleanPlan = ids => (Array.isArray(ids) ? ids : []).filter(clipById);
// The artist's cut-out stands in front of one of the four clips (star = its id), but never a close-up: no room for them.
export const starFits = (ids, star) => cleanPlan(ids).includes(star) && clipById(star).size !== 'close';
// What still stops the plan ('' when it's ready): four different clips, a wide one first, a close-up, and a place for the artist.
export function planProblem(ids, star) {
  const p = cleanPlan(ids);
  if (p.length < PLAN_SIZE || new Set(p).size < PLAN_SIZE) return `Pick ${PLAN_SIZE} different clips.`;
  if (clipById(p[0]).size !== 'wide') return 'Shot 1 is the establishing shot: swap it for a clip that shows a whole place.';
  if (!p.some(id => clipById(id).size === 'close')) return 'Add a close-up: swap one clip for one where a single thing fills the picture.';
  if (!starFits(p, star)) return 'Your artist is missing: click ★ Put them here under the clip they should stand in front of.';
  return '';
}
// The five engine answers: each is filled only when it's right, so Check colours each one.
export function planAnswers(ids, star) {
  const p = cleanPlan(ids), whole = p.length >= PLAN_SIZE, close = p.some(id => clipById(id).size === 'close');
  return Object.fromEntries([0, 1, 2, 3].map(n => {
    const c = clipById(p[n]);
    return ['p' + (n + 1), c && (n ? !whole || close : c.size === 'wide') ? c.name : ''];
  }).concat([['ps', starFits(p, star) ? clipById(star).name : '']]));
}

// Kinds this lesson doesn't use (the engine still looks them up).
export const SPOTS = {}, FIXES = {}, SPECTRUMS = {}, HUNTS = {}, PROFILES = {}, NUMBERS = {}, PILOTS = {};

// ── Glossary: [pattern, meaning] (see the template for the rules) ──
export const GLOSSARY = [
  ['shot types?', 'How much we see: the whole place, a whole person, or just a face.'],
  ['camera angles?', 'Where the camera points: up, down or level.'],
  ['establishing shot', 'A wide shot at the start that shows us where we are.'],
  ['timeline', 'Your clips in order, in Premiere Pro. It plays from left to right.'],
  ['first cut', 'The first rough version of a video, before it is polished.'],
  ['adjustment layer', 'A see-through clip. Its effects change everything under it.'],
  ['Lumetri(?: Color)?', 'Premiere Pro\'s tools for changing the colour of a video.'],
  ['trim(?:med|ming)?', 'Cut off the parts of a clip you don\'t want.'],
  ['ripple delete', 'Delete a piece and close the gap it leaves.'],
  ['export(?:ed|ing)?', 'Save as a finished file that anyone can open.'],
  ['MP4', 'A video file that plays on almost anything.'],
  ['confetti', 'Tiny bits of paper thrown in the air at a party or a show.'],
  ['audience', 'The people who watch, listen to or use a product.'],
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

// How many words the counter under a long box shows (counted the same way as isRealSentence).
export const wordCount = text => wordsOf(text).length;

// A real answer, not "asdf asdf asdf": enough words, mostly different, mostly made of letters.
export function isRealSentence(text, minWords = 4) {
  const words = String(text || '').toLowerCase().match(/[a-z][a-z'’-]*/g) || [];
  if (words.length < minWords) return false;
  // A long answer repeats "the", "shot", "because"… naturally, so it needs a smaller share of different words.
  if (new Set(words).size < Math.ceil(words.length * (words.length > 30 ? 0.3 : 0.6))) return false;
  if (words.some(w => w.length > 25)) return false;
  return words.filter(w => /[aeiouy]/.test(w)).length >= Math.ceil(words.length * 0.8);
}

// A wrong check costs 10 s, every time: enough to stop guessing, not so long it punishes (Nick, 2026-11-12).
export function cooldownSeconds() {
  return 10;
}

// House scoring: 80 for finishing every task, 20 more for getting them right first time. A task part-way through scores
// its best share of the 80 so far (partShare), so every right part counts at once and never drops.
export function calcScore(completed, firstAttempt, answers = {}) {
  const idx = coreTasks(), w = i => TASKS[i].weight || 1;
  const total = idx.reduce((sum, i) => sum + w(i), 0);
  const pts = idx.reduce((sum, i) => sum + w(i) * (!completed[i] ? 80 * partShare(TASKS[i].key, answers)
    : TASKS[i].once ? onceShare(TASKS[i].key, answers) * 100 : 80 + (firstAttempt[i] ? 20 : 0)), 0);
  return Math.round(pts / total);
}
// The best share (0–1) of a task's parts right so far: the page keeps it in answers['_best_' + key] (notePart).
export const partShare = (key, answers) => Math.max(0, Math.min(1, Number(answers?.['_best_' + key]) || 0));
export const rightShare = res => { const v = Object.values(res); return v.length ? v.filter(Boolean).length / v.length : 0; };
// The share (0–1) of an assessment choice task's questions answered right.
export function onceShare(taskKey, given) {
  const v = Object.values(markChoices(taskKey, given));
  return v.length ? v.filter(Boolean).length / v.length : 0;
}

// The Warm-up (level: 'support') counts like a core task (Nick, 2026-12-08: it checks the knowledge the tasks need).
// A ★ challenge and the step card (level: 'guide') never count towards the score, gold or "all done".
const coreTasks = () => TASKS.map((t, i) => (t.level && t.level !== 'support' ? -1 : i)).filter(i => i >= 0);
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
