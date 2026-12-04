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
  'Check students can open the asset folder: Artists (10 photos) and Textures (city, forest, smoke, neon).',
  'Open Photoshop 2024 before the lesson: the first start is slow. Have Kairo\'s photo and the city texture ready for the demo.',
  'The unlock word for Part 2 is ENCORE. Show it after the demo, and tell it to anyone who was absent.',
  'Timings: recap 4 min, sectors to the brief 9, Part 1 tasks 10, cover and demo 8, Part 2 tasks 26, sharing and exit 3.',
] });

// ── Recap & Recall: every answer is used today ──
const RECALL = [
  { tag: 'Premiere, Year 8', q: 'In Premiere you line up your clips, left to right, along the bottom. What is that strip called?', options: ['Toolbar', 'Timeline', 'Taskbar', 'Desktop'], a: 1 },
  { tag: 'Images', q: 'Zoom right into a photo and you see tiny coloured squares. What is one of them called?', options: ['A pixel', 'A byte', 'A frame', 'An icon'], a: 0 },
  { tag: 'Files', q: 'Which of these files is a picture?', options: ['song.mp3', 'film.mp4', 'essay.docx', 'dog.jpg'], a: 3 },
  { tag: 'Shortcuts, Year 7', q: 'You have worked for ten minutes. Which keys keep your work safe?', options: ['Ctrl + C', 'Ctrl + Z', 'Ctrl + S', 'Ctrl + P'], a: 2 },
];
K.recall({ questions: RECALL,
  notes: 'Pixels set the canvas size today, a JPG is what they hand in, and Ctrl + S saves their cover. Every question can be guessed, so everyone writes four letters.' });
K.recall({ questions: RECALL, answers: true, notes: 'Tick or fix. Ask: why does Ctrl + S matter most when the software is new?' });

K.cover({ line: 'What Is Creative Media?', standfirst: 'By the end of today you will have made a single cover like this one.',
  img: 'ex_mood1.jpg', alt: 'A single cover: a rapper with a city at night showing inside his jacket, under the word KAIRO', credit: `Kairo: ${AI}`,
  notes: 'This cover is one photo and one texture, made with the same steps students follow. Say it: Kairo is AI-generated, not a real artist.' });

K.questions({ topic: 'How do media teams get people to notice something new?', lesson: LESSON,
  notes: 'The topic question runs through the whole unit: students launch a new music artist. Today\'s question comes back in the exit ticket.' });

// ── Part 1: sectors, jobs, the course, the artist ──
const sSector = K.columns({ title: 'Media has three sectors', lead: 'A sector is part of an industry. To find it, ask: what do you do with the product?',
  cols: [{ head: 'Audio / moving image', points: ['You watch it or listen to it.', 'A podcast, a cartoon'] },
    { head: 'Print', points: ['You look at it on paper.', 'A leaflet, a book cover'] },
    { head: 'Interactive', points: ['You make choices and it reacts.', 'A quiz app, a website'] }],
  notes: 'One click per sector. Ask for one more example of each before moving on. Keep off the products on the hub page: students sort those themselves.' });
K.isys(sSector, { term: 'Sector', fact: 'part of an industry', check: 'What do we call part of an industry?', reverse: 'What is a sector?',
  say: 'A sector is part of an industry. Media has three.' });

K.hinge({ title: 'Which sector?', question: 'You answer a quiz on your TV with the remote, and it tells you your score.',
  options: ['Audio / moving image', 'Print', 'Interactive'], answer: 'C',
  notes: 'Whiteboards: one letter. Answer C: you make choices and it reacts. Anyone who says A is going by the TV, not by what the audience does. Ask: what if you only watched someone else play? (Then it is A.)' });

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
K.artists({ title: 'Your job: launch a new artist', lead: 'A record label has signed someone new. You are their media team.', label: `Every one of these: ${AI}`,
  list: ART.map(([f, name]) => ({ img: `deck_${f}.jpg`, name })),
  notes: 'Say it out loud: every photo here is AI-generated, not a real artist. Students make up their own artist (name, genre, three mood words) and borrow the closest photo. "Can\'t decide?" on the page suggests one of these ten.' });

K.task({ title: 'Part 1: sort, match, create', mins: 10,
  steps: [['Warm-up', 'New to sectors? Start here.'], ['Task 1', 'Sort 16 products into their sectors.'],
    ['Task 2', 'Read the clues. Whose job is it?'], ['Task 3', 'Create your artist. Three minutes!']],
  extra: '★ Finished? Do Tricky cases while you wait for Part 2.',
  notes: 'Open the page from the Classroom assignment. A wrong check costs 10 seconds, so reading beats guessing. With 4 minutes left, send everyone to Task 3, even if Task 2 isn\'t finished: Part 2 uses their artist.' });

// ── Part 2: the cover ──
K.look({ title: 'What does this cover make you feel?', img: 'deck_sour.jpg',
  alt: 'SOUR album cover: Olivia Rodrigo, arms folded, with stickers on her face and tongue, on a plain purple background',
  credit: 'Olivia Rodrigo, SOUR (2021), Geffen Records',
  points: [['One person', 'What does her face tell you?'], ['One colour', 'Why plain purple?'], ['One word', 'Can you find the title?']],
  notes: 'The model cover. One click per question; pairs talk for 20 seconds each. The title is in stickers on her tongue. Take away: one person, one colour, one word, one clear mood. Show the cover only: the album has an Explicit label, so don\'t play it.' });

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

K.columns({ title: 'Watch the demo', lead: 'Hands off the mouse. You will do exactly this next.',
  cols: [{ head: 'Cut out', points: ['1. Place the photo', '2. Select the subject', '3. Add a layer mask'] },
    { head: 'Blend', points: ['1. Place the texture', '2. Change Normal to Screen', '3. Clip it to the artist'] },
    { head: 'Words and grade', points: ['1. Type the name', '2. Add a Color Lookup', '3. Pick a look you like'] }],
  notes: `LIVE DEMO in Photoshop 2024, about 3 minutes. Click to show each group, then do it.
Set-up: File > New, 2000 x 2000 pixels. File > Save As, Single_Mood1.psd.
CUT OUT: File > Place Embedded, Kairo's photo, drag the corners until he fills the square, Enter. Select > Subject. Add a layer mask (bottom of the Layers panel).
BLEND: File > Place Embedded, the city, drag it until it covers him, Enter. Blend mode Normal > Screen. Layer > Create Clipping Mask (Alt + Ctrl + G).
WORDS AND GRADE: Type tool, his name. New fill or adjustment layer > Color Lookup. Properties > 3DLUT File: try Moonlight, then Crisp_Warm.
Say the group names aloud as you go: they are the headings on the step card in Task 5.` });

const sExport = K.columns({ title: 'Save it, then export it', lead: 'Two files, two jobs.',
  cols: [{ head: 'Save: a PSD', points: ['Keeps every layer, so you can change it later.', 'Opens in Photoshop.'] },
    { head: 'Export: a JPG', points: ['One flat picture, for sharing. Hand this one in.', 'Opens anywhere.'] }],
  notes: 'Show both on the demo file: File > Save, then File > Export > Export As > JPG. Handing in the PSD is the mistake to head off.' });
K.isys(sExport, { term: 'Export', fact: 'save for sharing', check: 'What word means "save for sharing"?', reverse: 'What does export mean?',
  say: 'Export means save for sharing.' });

K.hinge({ title: 'Fix the mask', question: 'Your layer mask has hidden your artist\'s hand as well. How do you get it back?',
  options: ['Start again: the hand is gone', 'Paint white on the mask', 'Paint black on the mask'], answer: 'B',
  notes: 'Whiteboards: one letter. Answer B: white shows. A thinks a mask deletes; C has black and white the wrong way round. If many say A or C, go back to the layer mask slide before the task.' });

K.task({ title: 'Part 2: make your cover', mins: 26, unlock: 'ENCORE',
  steps: [['Task 4', 'Find the tools in Photoshop.'], ['Task 5', 'Follow the steps. Make your cover.'], ['Task 6', 'Upload both moods and explain them.']],
  extra: '★ Finished? Make a third mood.',
  notes: 'Everyone should see their double exposure within 10 minutes of opening Photoshop. If not, stop and show Screen and the clipping mask again. The "Stuck? Fix it" questions under the steps cover the likely problems. Give a 5-minute warning to export.' });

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
