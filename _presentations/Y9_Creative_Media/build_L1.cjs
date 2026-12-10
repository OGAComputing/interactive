// Y9 Creative Media taster, Lesson 1: What Is Creative Media? Hub page: Y9/Creative_Media/L1_What_Is_Creative_Media/.
// Run make_cover_example.py first: it makes the ex_*.jpg and deck_*.jpg pictures from the approved images.
//
//   node build_L1.cjs   → L1_What_Is_Creative_Media.pptx

const path = require('path');
const { createDeck } = require('./cm_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L1_What_Is_Creative_Media.pptx');
const AI = 'AI-generated, not a real artist';
const LESSON = 'What do people who make media actually make, and could you?';

const K = createDeck({ lesson: 1, title: 'Lesson 1: What Is Creative Media?', setup: [
  'Assign "What Is Creative Media?" from the hub, so scores and evidence come back to Classroom.',
  'Check a student account can download from the asset folder (the Download both button in Task 4 fetches the artist photo and texture from it).',
  'Open Photoshop 2024 before the lesson: the first start is slow. Have Kairo\'s photo and the city texture ready for the demo.',
  'Unlock words: SIGNED opens Part 2 (create your artist), after the artist slide; ENCORE opens Part 3 (Photoshop), straight after the SOUR cover; teach layer masks, the demo and export while they work. ENCORE opens Part 2 as well, so tell it to anyone who was absent.',
  'Timings: recap 4 min, sectors and jobs 8, Part 1 tasks 8, the artist 8, SOUR cover 3, Part 3 tasks 26 (with the layer mask, demo and export pauses), sharing and exit 3.',
] });

// ── Recap & Recall: the first lesson of a new subject, so it recalls what students already do with media on their
// phones, not school work (Nick, 2026-12-04: the Year 8 Premiere and pixel questions were too hard). Every answer is used today.
const RECALL = [
  { tag: 'Music apps', q: 'On Spotify, every new song has a square picture beside it. What is that picture called?', options: ['The banner', 'The cover', 'The icon', 'The logo'], a: 1 },
  { tag: 'Your phone', q: 'On Snapchat or TikTok, what changes all the colours of your photo in one tap?', options: ['A sticker', 'A caption', 'A filter', 'A hashtag'], a: 2 },
  { tag: 'Files', q: 'Which of these files is a picture?', options: ['song.mp3', 'film.mp4', 'essay.docx', 'dog.jpg'], a: 3 },
  { tag: 'Music', q: 'An artist puts out one new song on its own, before the album. What is it called?', options: ['A single', 'A remix', 'A playlist', 'A podcast'], a: 0 },
];
K.recall({ questions: RECALL,
  notes: 'Nothing to recall from earlier lessons yet, so these come from media students use every day. Every answer is used today: they make a cover for their artist\'s first single, a Color Lookup works like a filter, and a JPG is what they hand in. Everyone writes four letters.' });
K.recall({ questions: RECALL, answers: true, notes: 'Tick or fix. Ask: what does a filter change? (The colours, and so the mood.) Today you will do the same in Photoshop, on the cover for your artist\'s first single.' });

K.cover({ line: 'What Is Creative Media?', standfirst: 'By the end of today you will have made a single cover like this one.',
  img: 'ex_mood1.jpg', alt: 'A single cover: a rapper with a city at night showing inside his jacket, under the word KAIRO', credit: `Kairo: ${AI}`,
  notes: 'This cover is one photo and one texture, made with the same steps students follow. Say it: Kairo is AI-generated, not a real artist.' });

K.questions({ topic: 'How do media teams get people to notice something new?', lesson: LESSON,
  notes: 'The topic question runs through the whole unit: students launch a new music artist. Today\'s question comes back in the exit ticket.' });

// ── Part 1: sectors, jobs, the course ──
// One story in all three sectors (Nick, 2026-12-04: real examples; Spider-Man, not Minecraft, which felt like a
// computing lesson). None of these is in the hub page's sort, which students do themselves.
const sSector = K.columns({ title: 'Media has three sectors', lead: 'A sector is part of an industry. Ask: what do you do with it?',
  cols: [{ head: 'Audio / moving image', img: 'spiderverse_film.jpg', alt: 'A still from Spider-Man: Across the Spider-Verse: Miles and Gwen in front of a pink sky full of Spider-People',
    points: ['Across the Spider-Verse, a film', 'You watch or listen to it.'] },
  { head: 'Print', img: 'spider_gwen_comic.jpg', alt: 'The cover of the comic Spider-Gwen issue 1: Gwen in a white suit against a pink city',
    points: ['Spider-Gwen, a comic', 'You read it on paper.'] },
  { head: 'Interactive', img: 'spiderman2_game.jpg', alt: "Marvel's Spider-Man 2, the PlayStation game: Spider-Man above New York",
    points: ['Spider-Man 2, a game', 'You make choices; it reacts.'] }],
  credit: 'Sony Pictures Animation (film, TMDB)  ·  Marvel Comics (comic)  ·  Insomniac Games / PlayStation (game)',
  notes: `One click per sector. Say: Spider-Man is in all three. Before the first click ask: who has seen a Spider-Verse film, read a comic, played a Spider-Man game? Hands up for each.
The Spider-Verse films look like moving comic books: artists drew over every frame. Gwen in the film started in this comic.
Same character, three products, three sectors: the sector depends on what the audience does, not the name on it.
Ask for one more example of each before moving on (a podcast, a magazine, an app). Keep off the products on the hub page: students sort those themselves.` });
K.isys(sSector, { term: 'Sector', fact: 'part of an industry', check: 'What do we call part of an industry?', reverse: 'What is a sector?',
  say: 'A sector is part of an industry. Media has three.' });

K.hinge({ title: 'Which sector?', question: 'You watch a YouTuber play Spider-Man 2. You don\'t touch the game. Which sector is the video?',
  options: ['Audio / moving image', 'Print', 'Interactive'], answer: 'A',
  notes: 'Whiteboards: one letter. Answer A: you only watch it. Anyone who says C is going by the game, not by what they do. Ask: what if you pick up the controller and play? (Then it is C.) And the Spider-Verse poster at the bus stop? (B: print.)' });

K.columns({ title: 'Somebody is paid to make it', lead: 'Each sector needs different people.',
  cols: [{ head: 'Audio / moving image', points: ['Video editor: cuts the film', 'Animator: makes characters move', 'Sound engineer: looks after the sound'] },
    { head: 'Print', points: ['Photographer: takes the pictures', 'Graphic designer: puts words and pictures together'] },
    { head: 'Interactive', points: ['Games artist: designs how a game looks'] }],
  notes: 'One click per sector. These are the six jobs in Task 2. Ask: which would you do for a week? Jobs cross sectors too: photographers also work for websites.' });

K.columns({ title: 'You could take this in Year 10', lead: 'BTEC Tech Award in Creative Media Production. It has three components (parts).',
  cols: [{ head: '1  Explore', points: ['Exploring Media Products', 'Take real films, games and magazines apart.'] },
    { head: '2  Build skills', points: ['Developing Digital Media Production Skills', 'Get good at making media.'] },
    { head: '3  Make', points: ['Create a Media Product in Response to a Brief', 'Make your own for a client.'] }],
  foot: 'Year 10 right now: they have made a magazine cover, and are taking real products apart.',
  notes: 'The options message. Be honest about the balance: Component 1 has a lot of looking closely and writing; 2 and 3 are mostly making. If the options video is finished, show it here. Never mention the live Component 1 assignment or its theme.' });

const ART = [['LUMINA', 'LUMI.NA'], ['VANTA7', 'VANTA7'], ['NovaRae', 'Nova Rae'], ['Kairo', 'Kairo'], ['StaticHearts', 'The Static Hearts'],
  ['PaperSatellites', 'Paper Satellites'], ['Duskwave', 'DUSKWAVE'], ['AmaraSol', 'Amara Sol'], ['TobiAde', 'Tobi Ade'], ['HarbourPine', 'Harbour & Pine']];
K.task({ title: 'Part 1: sort and match', mins: 8,
  steps: [['Warm-up', 'New to sectors? Start here.'], ['Task 1', 'Sort 16 products into their sectors.'],
    ['Task 2', 'Read the clues. Whose job is it?']],
  extra: '★ Finished? Do Tricky cases while you wait for Part 2.',
  notes: 'Open the page from the Classroom assignment. A wrong check costs 10 seconds, so reading beats guessing.' });

// ── Part 2: the artist, a part of its own: students spend a long time on it (Nick, 2026-12-05) ──
K.artists({ title: 'Your job: launch a new artist', lead: 'A record label has signed someone new. You are their media team.', label: `Every one of these: ${AI}`,
  list: ART.map(([f, name]) => ({ img: `deck_${f}.jpg`, name })),
  notes: 'Say it out loud: every photo here is AI-generated, not a real artist. Students make up their own artist (name, genre, three mood words) and borrow the closest photo. "Can\'t decide?" on the page suggests one of these ten.' });

K.task({ title: 'Part 2: create your artist', mins: 8, unlock: 'SIGNED',
  steps: [['Name', 'Give your artist a name and a genre.'], ['Moods', 'Pick three mood words for their music.'],
    ['Photo', 'Pick the photo closest to your artist.']],
  extra: 'Save it! Your artist stays with you all unit.',
  notes: 'Task 3 on the page. Everyone needs a saved artist before Part 3: their photo is the one they cut out. "Can\'t decide?" suggests one. With 2 minutes left, check every screen has the artist saved. Anyone who finished Task 2 late can go back to it after saving.' });

// ── Part 3: the cover ──
K.look({ title: 'What does this cover make you feel?', img: 'deck_sour.jpg',
  alt: 'SOUR album cover: Olivia Rodrigo, arms folded, with stickers on her face and tongue, on a plain purple background',
  credit: 'Olivia Rodrigo, SOUR (2021), Geffen Records',
  points: [['One person', 'Is she happy, bored or fed up?'], ['One colour', 'Purple can feel moody, dreamy or sad. Which fits?'], ['One word', 'The title is hidden. Can you find it?']],
  notes: `The model cover. One click per question; pairs talk for 20 seconds each. Each question offers words, so nobody is stuck for one.
1. Fed up, sulky, a bit "whatever": arms folded, no smile.
2. Moody (or sad): purple feels moody and a bit bruised, like her face. Then ask: why PLAIN? Nothing else to look at, so your eyes go straight to her. Colours carry moods: red = angry or love, blue = sad or calm, yellow = happy, black = serious. They'll pick their own colour for their cover.
3. The title is in stickers on her tongue.
Take away: one person, one colour, one word, one clear mood. Show the cover only: the album has an Explicit label, so don't play it.` });

K.task({ title: 'Part 3: make your cover', mins: 26, unlock: 'ENCORE',
  steps: [['Task 4', 'Follow the steps. Make your cover.'], ['Task 5', 'Check your PSD. Fix anything red.'], ['Task 6', 'Upload both moods and explain them.']],
  extra: '★ Finished? Make a third mood.',
  notes: 'Everyone should see their double exposure within 10 minutes of opening Photoshop. If not, stop and show Screen and the clipping mask again. Task 5 reads their saved PSD and says exactly what to fix; it hands the PSD in to Classroom. Give a 5-minute warning to export. This slide comes straight after the SOUR cover (Nick, 2026-12-10): get them going in Photoshop with the Watch it clips on the step card, then teach the next slides (double exposure, layer mask, demo, export, Fix the mask) to the class as short hands-off pauses.' });

// Taught once students are working: hands off the mouse for each one.
K.pictures({ title: 'One photo + one texture = a cover', lead: 'This look is a double exposure: two photos in one.',
  pics: [{ img: 'ex_photo.jpg', alt: 'A rapper in a green jacket on an orange background', cap: 'A photo' },
    { img: 'deck_city.jpg', alt: 'A city at night', cap: 'A texture', link: '+' },
    { img: 'ex_blend.jpg', alt: 'The rapper on white, with the city showing inside his jacket', cap: 'A double exposure', link: '=' }],
  foot: `Kairo: ${AI}  ·  City photo: Erik Mclean, Pexels`,
  notes: 'One click per picture. Before the last one, ask: how could you get the city inside the jacket and nowhere else?' });

const sMask = K.pictures({ title: 'A layer mask hides without deleting', lead: 'Black hides. White shows.',
  pics: [{ img: 'ex_photo.jpg', alt: 'The photo with its orange background', cap: 'The photo' },
    { img: 'ex_mask.jpg', alt: 'The layer mask: a white shape of the artist on black', cap: 'Its layer mask', link: '+' },
    { img: 'ex_cut.jpg', alt: 'The artist with the background hidden', cap: 'What you see', link: '=' }],
  foot: `Kairo: ${AI}`,
  notes: 'One click per picture. The artist is white on the mask, so the artist shows; the background is black, so it hides.' });
K.isys(sMask, { term: 'Layer mask', fact: 'hides without deleting', check: 'What hides without deleting?', reverse: 'What does a layer mask do?',
  say: 'A layer mask hides without deleting.' });

K.columns({ title: 'Watch the demo', lead: 'Hands off the mouse. Watch, then carry on.',
  cols: [{ head: 'Cut out', points: ['1. Place the photo', '2. Select the subject', '3. Add a layer mask'] },
    { head: 'Blend', points: ['1. Place the texture', '2. Change Normal to Screen', '3. Clip it to the artist'] },
    { head: 'Words and grade', points: ['1. Type the name', '2. Add a Color Lookup', '3. Pick a look you like'] }],
  notes: `LIVE DEMO in Photoshop 2024, about 3 minutes. Click to show each group, then do it.
Set-up: File > New. It opens on A4 in Millimeters: change the unit to Pixels FIRST, then 2000 x 2000 (typing 2000 in mm, then switching, gives 23622 px). File > Save As: Home Folder (H:) > New folder 'Creative Media' (every lesson's work goes in it) > L1_Cover_Mood1.
CUT OUT: File > Place Embedded, Kairo's photo, drag the corners until he fills the square, Enter. Select > Subject. Add a layer mask (bottom of the Layers panel). Click Background > New fill or adjustment layer > Solid Color: pick a colour, OK.
BLEND: click his layer again (so the city goes on top), File > Place Embedded, the city, drag it until it covers him, Enter. Blend mode Normal > Screen. Layer > Create Clipping Mask (Alt + Ctrl + G).
WORDS AND GRADE: Type tool, his name; font, size and colour in Properties. New fill or adjustment layer > Color Lookup. Properties > 3DLUT File: try Moonlight, then Crisp_Warm. Then his name layer > fx > Stroke, about 5 px, OK.
Say the group names aloud as you go: they are the headings on the step card in Task 4.` });

const sExport = K.columns({ title: 'Save it, then export it', lead: 'Two files, two jobs.',
  cols: [{ head: 'Save: a PSD', points: ['Keeps every layer, so you can change it later.', 'Opens in Photoshop.'] },
    { head: 'Export: a JPG', points: ['One flat picture, for sharing. Hand this one in.', 'Opens anywhere.'] }],
  notes: 'Show both on the demo file: File > Save, then File > Export > Export As > JPG. Handing in the PSD is the mistake to head off.' });
K.isys(sExport, { term: 'Export', fact: 'save for sharing', check: 'What word means "save for sharing"?', reverse: 'What does export mean?',
  say: 'Export means save for sharing.' });

K.hinge({ title: 'Fix the mask', question: 'Your layer mask has hidden your artist\'s hand as well. How do you get it back?',
  options: ['Start again: the hand is gone', 'Paint white on the mask', 'Paint black on the mask'], answer: 'B',
  notes: 'Whiteboards: one letter. Answer B: white shows. A thinks a mask deletes; C has black and white the wrong way round. If many say A or C, go back to the layer mask slide before they carry on.' });

// ── Feedback and exit ──
K.pictures({ title: 'Same picture, two moods', lead: 'Show a partner your covers. Can they guess your three mood words?', pillar: 'feedback', reveal: false,
  pics: [{ img: 'ex_mood1.jpg', alt: 'The Kairo cover in warm cream and red, with a bold name in capitals', cap: 'Warm and bold' },
    { img: 'ex_mood2.jpg', alt: 'The same cover in cold blue, with a thin lower-case name', cap: 'Cold and lonely' }],
  foot: `Kairo: ${AI}`,
  notes: 'Ask first: what changed? (The colours and the font; the photo is the same.) Then pairs, 2 minutes. If a partner guesses other moods, change the Color Lookup or the font.' });

K.plenary({ lesson: LESSON, ask: 'Write one thing you made today, the sector it belongs to, and the job you would pick.',
  starter: 'I made …, which is in the … sector. I would be a … because …',
  notes: 'Take three answers. A printed cover is print; accept other sectors with a good reason. Next lesson: Premiere Pro, and why a music video shows you that shot.' });

K.write(OUT);
