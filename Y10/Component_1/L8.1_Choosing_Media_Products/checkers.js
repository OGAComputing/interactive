// Choosing Your Media Products (8.1): a product-selection checklist. Students tick a requirement only once they
// have written a sentence that proves it. Pure functions and data (no DOM), tested in checkers.test.js.
//
// The theme and audience are typed in by the student, and every question uses them. NEVER write a live Pearson
// theme, client or audience in this folder: this repo is public and the live brief is confidential (Y10/CLAUDE.md).
// For teaching and the mock only: it is a checklist, so it isn't used in supervised coursework sessions.

// ── Tabs ──
export const TABS = ['brief', 'mi', 'pr', 'in', 'a', 'b', 'all'];

// ── Task 1: one product from each sector. bad = not a media product for this sector (shown when picked). ──
export const SECTORS = {
  mi: {
    label: 'Audio or moving image',
    types: [['film', 'Film'], ['tv', 'TV episode'], ['music', 'Music video'], ['advert', 'Advert or trailer'], ['audio', 'Podcast or radio show'],
      ['platform', 'A streaming site or app', 'That is a platform: a place to find products. Choose one film, show or video on it.']],
    hint: 'Pick one exact film, episode, video or podcast, not a whole channel.',
  },
  pr: {
    label: 'Print',
    types: [['mag', 'Magazine (one issue)'], ['comic', 'Comic'], ['news', 'Newspaper (one edition)'], ['poster', 'Poster or print advert'], ['leaflet', 'Brochure or leaflet'],
      ['novel', 'Novel or play script', 'Students who choose a novel end up writing about its story. Choose a product with pictures and layout, such as a magazine, comic or poster.']],
    hint: 'Think about the pages themselves: pictures, words, colours and layout. A film poster counts, but you write about the poster, not the film.',
  },
  in: {
    label: 'Interactive',
    types: [['game', 'Video game'], ['web', 'Website'], ['app', 'App with plenty in it'],
      ['social', 'Social media', 'That is a platform: other people post on it. Choose a game, a website or an app with its own content.']],
    hint: 'Choose something with plenty to look at: menus, levels, buttons, sound and graphics.',
  },
};

// {name}, {theme} and {audience} are filled in from what the student typed. min = fewest words.
export const T1_REQS = [
  { id: 'fit', tick: 'It fits the theme', ask: 'How does {name} link to {theme}?', tip: 'The link can be in its story, its message, its characters or who uses it.', min: 8 },
  { id: 'aud', tick: 'It suits the audience', ask: 'Why would {audience} choose {name}?', tip: 'Give a reason that comes from the product, not just “they like it”.', min: 8 },
  { id: 'made', tick: 'I know who made it, and why', ask: 'Who made {name}, and what did they want it to do?', tip: 'For example to entertain, inform, persuade, raise awareness or make a profit.', min: 7 },
  { id: 'see', tick: 'I can look at it and research it', ask: 'Where will you look at {name} yourself, and where will you find facts about it?', tip: 'Reading about it isn’t enough. You need to watch it, read it or play it.', min: 7 },
  { id: 'ok', tick: 'It is suitable for school and my age', ask: 'How do you know {name} is suitable?', tip: 'Check its age rating, or what is in it.', min: 5 },
];

// ── Task 2: two products. Moving image is the default; anything else needs the 'convince' answer too. ──
export const T2_KINDS = [
  ['live', 'Moving image: live action', 'Best choice for most people'],
  ['anim', 'Moving image: animation', ''],
  ['audio', 'Audio', ''],
  ['print', 'Print', ''],
  ['inter', 'Interactive', ''],
];
export const KIND_NOTES = {
  live: '👍 Great choice. Live action gives you the most to write about: camera, sound, editing, lighting, costume and story.',
  anim: '⚠ This can work, but camera, lighting and costume are harder to explain in animation. Make sure you can still find five techniques.',
  audio: '⚠ Moving image is the best choice for most people. Only choose this if you are really enthusiastic about it and can answer everything below.',
  print: '⚠ Moving image is the best choice for most people. Only choose this if you are really enthusiastic about it and can answer everything below.',
  inter: '⚠ Moving image is the best choice for most people. Only choose this if you are really enthusiastic about it and can answer everything below.',
};
export const T2_REQS = [
  { id: 'convince', when: 'notMoving', tick: 'It is better for me than moving image', ask: 'Why is {name} a better choice for you than a film, show, music video or advert?', tip: 'What will you be able to say about it that you couldn’t say about a film?', min: 10 },
  { id: 'fit', when: 'new', tick: 'It fits the theme', ask: 'How does {name} link to {theme}?', tip: 'The link can be in its story, its message or its characters.', min: 8 },
  { id: 'know', tick: 'I know it well and I like it', ask: 'What do you enjoy about {name}, and how well do you know it?', tip: 'You will spend about three hours on each Task 2 product.', min: 8 },
  { id: 'genre', tick: 'I can name its genre', ask: 'What genre is {name}, and how can you tell?', tip: 'Name something you see or hear that is typical of the genre.', min: 8 },
  { id: 'story', tick: 'I can explain how it tells its story', ask: 'How does {name} hook its audience, or keep them interested?', tip: 'Don’t retell the story. Think about how it starts, builds up, surprises or ends. No story? Say how its information is ordered.', min: 8 },
  { id: 'rep', tick: 'I can talk about who or what it shows', ask: 'Choose one person, group or place in {name}. How is it shown, and what message does that give?', tip: 'Is it a stereotype, or does it break one?', min: 10 },
  { id: 'tech', list: 5, tick: 'I can find five techniques', ask: 'List five techniques you noticed in {name}. Put each one on a new line.', tip: 'Moving image: shots, angles, editing, music, sound effects, lighting, costume. Print: photos, fonts, colour, layout. Interactive: menus, controls, levels, graphics, sound.' },
  { id: 'scene', tick: 'I have a short part to study closely', ask: 'Which scene, page or level of {name} will you study, and what is worth noticing in it?', tip: 'About a minute of film is enough.', min: 8 },
];
export const isMoving = kind => kind === 'live' || kind === 'anim';

// ── Platforms typed as a product's name ──
const PLATFORM = /^(you ?tube|netflix|tik ?tok|instagram|insta|snap ?chat|facebook|twitter|x|whats ?app|discord|twitch|spotify|disney( ?plus|\+)?|(amazon )?prime( video)?|(bbc )?i ?player|itvx|now ?tv|reddit|pinterest)$/i;
export const isPlatform = name => PLATFORM.test(String(name || '').trim());

const squash = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const wordsOf = t => String(t || '').toLowerCase().match(/[a-z0-9][a-z0-9'’-]*/g) || [];
export const sameName = (x, y) => !!squash(x) && squash(x) === squash(y);

export function isRealName(text) {
  const t = squash(text);
  return (t.length >= 2 && new Set(t).size >= 2) || /^\d+$/.test(t) && t.length >= 3;
}

// ── Which requirements a product has right now ──
export function reqsFor(tab, a) {
  if (SECTORS[tab]) return T1_REQS;
  const fromTask1 = Object.keys(SECTORS).some(s => sameName(a[s + '.name'], a[tab + '.name']));
  return T2_REQS.filter(r => r.when === 'notMoving' ? !!a[tab + '.kind'] && !isMoving(a[tab + '.kind'])
    : r.when === 'new' ? !fromTask1 : true);
}

// ── '' when an answer proves its requirement; otherwise what to do next ──
export function reqProblem(tab, r, a) {
  const id = `${tab}.${r.id}`, text = String(a[id] || '');
  if (!text.trim()) return r.list ? `List ${r.list} techniques to unlock the tick.` : 'Write a sentence to unlock the tick.';
  if (r.list) {
    const items = new Set(text.split(/[\n,;]+/).map(squash).filter(x => x.length >= 3));
    return items.size >= r.list ? '' : `${items.size} of ${r.list} so far. Put each technique on a new line.`;
  }
  const ws = wordsOf(text);
  if (ws.length < r.min) return `Say a little more: ${r.min - ws.length} more word${r.min - ws.length === 1 ? '' : 's'} at least.`;
  if (new Set(ws).size < Math.ceil(ws.length * 0.6) || ws.filter(w => /[aeiouy\d]/.test(w)).length < ws.length * 0.8 || ws.some(w => w.length > 25))
    return 'Write a real sentence that answers the question.';
  if (copied(r, text, a, tab) ) return 'Use your own words, not the words of the question.';
  if (Object.keys(a).some(k => k !== id && /\.(fit|aud|made|see|ok|convince|know|genre|story|rep|scene)$/.test(k) && squash(a[k]) === squash(text) && earlier(k, id)))
    return 'You have already used this sentence. Write one just for this question.';
  return '';
}
// Only the later of two identical answers is refused.
const earlier = (x, y) => {
  const rank = id => { const [t, r] = id.split('.'); return TABS.indexOf(t) * 100 + [...T1_REQS, ...T2_REQS].findIndex(q => q.id === r); };
  return rank(x) < rank(y);
};
// At least half the minimum must be the student's own words: not a run of four copied from the question.
function copied(r, text, a, tab) {
  const runs = new Set();
  for (const part of [fill(r.ask, a, tab), r.tip].join('.').split(/[.,;:?!“”]+/)) {
    const ws = wordsOf(part);
    for (let k = 0; k + 4 <= ws.length; k++) runs.add(ws.slice(k, k + 4).join(' '));
  }
  const ws = wordsOf(text), hit = ws.map(() => false);
  for (let k = 0; k + 4 <= ws.length; k++) if (runs.has(ws.slice(k, k + 4).join(' '))) hit.fill(true, k, k + 4);
  return hit.filter(h => !h).length < Math.ceil(r.min / 2);
}

// The words that replace {name}, {theme} and {audience} in a question.
export function fillValue(key, a, tab) {
  if (key === 'name') return String(a[tab + '.name'] || '').trim() || 'this product';
  if (key === 'theme') return String(a['brief.theme'] || '').trim() ? `the theme of ${a['brief.theme'].trim()}` : 'the theme';
  return String(a['brief.audience'] || '').trim() || 'your audience';
}
export const fill = (text, a, tab) => text.replace(/\{(name|theme|audience)\}/g, (_, k) => fillValue(k, a, tab));

// ── '' when the product itself is allowed (its name and type) ──
export function productProblem(tab, a) {
  const name = a[tab + '.name'];
  if (!isRealName(name)) return 'Type the name of one exact product.';
  if (isPlatform(name)) return `${String(name).trim()} is a platform, not a product. Choose one thing on it.`;
  if (SECTORS[tab]) {
    const t = SECTORS[tab].types.find(x => x[0] === a[tab + '.type']);
    return !t ? 'Choose what type of product it is.' : t[2] || '';
  }
  if (!a[tab + '.kind']) return 'Choose what kind of product it is.';
  if (tab === 'b' && sameName(name, a['a.name'])) return 'Task 2 needs two different products. You have already chosen this one.';
  return '';
}

// ── The brief: theme, audience and three different things the theme could mean ──
export const BRIEF_FIELDS = ['theme', 'audience', 'm1', 'm2', 'm3'];
export function briefDone(field, a) {
  const v = a['brief.' + field];
  if (!isRealName(v)) return false;
  return !/^m\d$/.test(field) || !['theme', 'm1', 'm2', 'm3'].some(f => f !== field && (f === 'theme' || f < field) && sameName(v, a['brief.' + f]));
}

// ── Progress: every product and every ticked, proven requirement is one step ──
export function tabSteps(tab, a, ticks) {
  if (tab === 'brief') return BRIEF_FIELDS.map(f => briefDone(f, a));
  if (tab === 'all') return [];
  const ok = !productProblem(tab, a);
  return [ok, ...reqsFor(tab, a).map(r => ok && !!ticks[`${tab}.${r.id}`] && !reqProblem(tab, r, a))];
}
export const tabDone = (tab, a, ticks) => {
  const s = tab === 'all' ? TABS.filter(t => t !== 'all').flatMap(t => tabSteps(t, a, ticks)) : tabSteps(tab, a, ticks);
  return s.every(Boolean);
};
export function percent(a, ticks) {
  const s = TABS.flatMap(t => tabSteps(t, a, ticks));
  return Math.round(s.filter(Boolean).length / s.length * 100);
}

// ── Words a 13-year-old might not know, shown on hover, focus or tap ──
export const GLOSSARY = [
  ['sectors?', 'One of the three areas of media: audio/moving image, print or interactive.'],
  ['platforms?', 'A place where you find media products, such as a streaming site.'],
  ['live action', 'Filmed with real people and places, not drawn or animated.'],
  ['genre', 'The type of story or product, such as horror, comedy or sport.'],
  ['techniques?', 'Choices the makers use, such as a close-up, music or a bold font.'],
  ['stereotype', 'A simple, fixed idea about what a group of people is like.'],
  ['raise awareness', 'Help people to notice and understand an issue.'],
  ['brief', 'The instructions that tell you the theme, the audience and the tasks.'],
];
