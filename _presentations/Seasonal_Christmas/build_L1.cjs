// One-off Christmas lesson for Years 8 and 9: a Christmas card front in Photoshop. Hub page: Seasonal/Christmas/Christmas_Card.html.
// Run make_pictures.py first: it makes images/ (the worked example, its layers, the decorations) from the lesson's files.
//
//   node build_L1.cjs   → L1_Christmas_Card.pptx (published by publish_to_drive.cjs)

const path = require('path');
const { createDeck } = require('./xmas_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L1_Christmas_Card.pptx');
const LESSON = 'How does Photoshop stack a photo, snow and words into one card?';

const K = createDeck({ title: 'Christmas card in Photoshop', setup: [
  'Assign "Christmas Card in Photoshop" from the hub (the Other section, Seasonal › Christmas), so scores and each student\'s .psd come back to Classroom.',
  'Check a student account can download from Drive: Y9 Creative Media › Assets › Christmas (the "Download my files" button in Task 4 fetches the files from it).',
  'Open Photoshop 2024 before the lesson: the first start is slow. Have Background_Cabin, Subject_Yorkie and Snow.png from that folder ready for the demo.',
  'Unlock word: TINSEL opens Part 2 (Photoshop), on the Part 2 slide. Year 8 have never used Photoshop: everyone gets the Part 1 tasks first, and the demo before they start.',
  'Timings: recap 4, screen and layers 6, Part 1 10, mask and Screen 6, demo 5, Part 2 30 (checked by minute 50), share and exit 4.',
] });

// ── Recap & Recall: a one-off for two year groups, so it recalls what both know (files, phones, shortcuts, screens).
// Every answer is used today: a .jpg, hiding without deleting (a layer mask), saving, and black as no light (Screen).
const RECALL = [
  { tag: 'Files', q: 'Which of these files is a picture?', options: ['song.mp3', 'card.jpg', 'essay.docx', 'film.mp4'], a: 1 },
  { tag: 'Your phone', q: 'You put a sticker on a photo. What happens to the part of the photo under it?', options: ['It is deleted', 'It turns black', 'It is hidden', 'It shrinks'], a: 2 },
  { tag: 'Shortcuts', q: 'Ctrl + C copies. What does Ctrl + S do?', options: ['Saves', 'Selects all', 'Searches', 'Shrinks'], a: 0 },
  { tag: 'Screens', q: 'On a screen, which colour is no light at all?', options: ['White', 'Black', 'Grey', 'Yellow'], a: 1 },
];
K.recall({ questions: RECALL,
  notes: 'Year 8 and Year 9 together, so these come from things everyone knows. Every answer is used today: the sticker is a layer (it hides, it does not delete), black is no light (that is how Screen makes snow), Ctrl + S saves the .psd. Everyone writes four letters.' });
K.recall({ questions: RECALL, answers: true,
  notes: 'Tick or fix. Ask about question 2: if you peel the sticker off, is the photo still there? (Yes.) Today\'s card is made of stickers like that, called layers.' });

K.cover({ line: 'Christmas card in Photoshop', standfirst: 'By the end of today you will have made a card front like this one.',
  img: 'card_wow.jpg', alt: 'A Christmas card: a Yorkshire terrier in a Christmas jumper and Santa hat, big in front of a snowy cabin at night, snow falling behind it and softly in front, Merry Christmas in outlined gold glitter at the top',
  credit: 'Photos: Pexels (free to use)',
  notes: 'This is the card with every ★ touch: snow behind the dog as well as in front, an outline and glitter in the words, a colour grade. The core is one background, one animal cut out, a snow layer and some words; the ★ steps add the rest. Students pick their own background and animal from seven of each.' });

K.questions({ topic: 'How do designers build one picture out of many parts?', lesson: LESSON,
  notes: 'Year 9 met layers and layer masks in Creative Media; Year 8 have not used Photoshop at all, so teach from scratch and let Year 9 help. Today\'s question comes back in the exit ticket.' });

// ── Part 1: Photoshop's screen and layers (Tasks 1–3 on the page) ──
const sLayer = K.stack({ title: 'A layer is a see-through sheet', lead: 'The card is four layers in a stack. The top one covers the ones under it.',
  img: 'layers_exploded.jpg', alt: 'The card pulled apart into four slanted sheets: the words at the top, then the snow on black, then the dog with see-through checks round it, then the cabin photo at the bottom',
  labels: [['Words', 'Type on see-through'], ['Snow', 'A black photo of snow'], ['Dog', 'Cut out, checks round it'], ['Background', 'The cabin photo']],
  result: 'card_final.jpg', resultAlt: 'The finished card',
  notes: `One click per layer, from the bottom up, then the finished card.
The grey checks are Photoshop's way of showing see-through: nothing there, so you see the layer underneath.
Ask: what would happen if the cabin photo were the top layer? (It would cover everything.) That is Task 2 on the page; next, where the layers live in Photoshop.` });
K.isys(sLayer, { term: 'Layer', fact: 'a see-through sheet', check: 'In Photoshop, what is a see-through sheet called?', reverse: 'What is a layer?',
  say: 'A layer is a see-through sheet, and the top one covers the ones under it.' });

K.screenMap({ title: 'Photoshop has five main areas', lead: 'Know where to look before you start.',
  alt: 'Photoshop 2024 as it looks on the school computers, with the finished card open',
  zones: [{ name: 'Menu bar', job: 'Open, save and export your file' }, { name: 'Toolbar', job: 'Pick the Move tool or the Type tool' },
    { name: 'Canvas', job: 'Your picture, the card you are making' }, { name: 'Properties panel', job: 'Change the font, size and colour' },
    { name: 'Layers panel', job: 'Every part of your picture, in a stack' }],
  notes: 'One click per area: point at it on the screen and say its job. These are the five jobs in Task 1 on the page, word for word, so keep to them. Ask after the last click: where would you go to save? (The menu bar.) To make the words bigger? (Properties.)' });

K.hinge({ title: 'Which layer goes on top?', question: 'You can see the snow and the dog, but not your words. What is wrong?',
  options: ['The words are white on snow', 'The dog is in front of them', 'The words layer is under the background'], answer: 'C',
  notes: 'Whiteboards: one letter. Answer C: the background is a whole photo with no see-through parts, so it covers everything under it. Fix: drag the words layer to the top of the Layers panel.' });

K.task({ title: 'Part 1: the areas and the stack', mins: 10,
  steps: [['Task 1', 'Drag each job to its area of Photoshop.'], ['Task 2', 'Stack the layers in the right order.'], ['Task 3', 'Fix three cards with layers in the wrong order.']],
  extra: '★ Finished? Plan your card while you wait for Part 2.',
  notes: 'Open the page from the Classroom assignment. A wrong check means a short wait, so reading beats guessing. Year 9 who finish fast: the ★ plan, then help a Year 8 neighbour.' });

// ── Part 2: the card in Photoshop ──
const sMask = K.pictures({ title: 'A layer mask hides without deleting', lead: 'Black hides. White shows. Select › Subject makes the mask for you.',
  pics: [{ img: 'animal_photo.jpg', alt: 'The dog photo on its plain black backdrop', cap: 'The photo' },
    { img: 'animal_mask.jpg', alt: 'Its layer mask: the dog in white on black', cap: 'Its layer mask', link: '+' },
    { img: 'animal_cut.jpg', alt: 'The dog with the black backdrop hidden: grey checks where the backdrop was', cap: 'What you see', link: '=' }],
  foot: 'Photo: Pexels (free to use)',
  notes: 'One click per picture. The dog is white on the mask, so the dog shows; the backdrop is black, so it hides. Nothing is deleted: paint white on the mask and it comes back. Year 9 did this with their artist in Creative Media.' });
K.isys(sMask, { term: 'Layer mask', fact: 'hides without deleting', check: 'What hides without deleting?', reverse: 'What does a layer mask do?',
  say: 'A layer mask hides without deleting.' });

const sScreen = K.pictures({ title: 'Screen makes black disappear', lead: 'Screen is a blend mode. It keeps the light and drops the black.',
  pics: [{ img: 'snow_black.jpg', alt: 'Snow.png: white flakes on black', cap: 'Snow.png (Normal)' },
    { img: 'card_nosnow.jpg', alt: 'The card without snow', cap: 'Your card', link: '+' },
    { img: 'card_snow.jpg', alt: 'The card with snow falling over the dog and the cabin', cap: 'Snow set to Screen', link: '=' }],
  notes: `One click per picture. Link it to the recap: black is no light at all, so Screen adds nothing there; white is all light, so it stays.
Ask: on Normal, what would you see? (A black square.)` });
K.isys(sScreen, { term: 'Screen', fact: 'makes black disappear', check: 'Which blend mode makes black disappear?', reverse: 'What does Screen do?',
  say: 'Screen makes black disappear, so only the snow stays.' });

K.hinge({ title: 'Black square?', question: 'You place Snow.png and your whole card goes black with white dots. What do you change?',
  options: ['Set the snow\'s blend mode to Screen', 'Add a layer mask to the snow', 'Drag the snow under the background'], answer: 'A',
  notes: 'Whiteboards: one letter. Answer A. B would hide the snow, not the black; C hides the snow behind the cabin photo. The blend mode list is at the top of the Layers panel and says Normal.' });

K.columns({ title: 'Watch the demo', lead: 'Hands off the mouse. Watch, then follow the steps on the page.',
  cols: [{ head: 'Set up', points: ['1. File › Open your background', '2. Save As a .psd'] },
    { head: 'Cut out', points: ['1. Place your animal', '2. Select › Subject', '3. Add a layer mask'] },
    { head: 'Snow and words', points: ['1. Place Snow.png', '2. Normal to Screen', '3. Type your message'] }],
  notes: `LIVE DEMO in Photoshop 2024, about 5 minutes. Click to show each group, then do it.
SET UP: File > Open > Downloads > Background_Cabin > Open (it is already card-shaped). File > Save As > Home Folder (H:) (Year 9: into Creative Media) > Christmas_Card, Save as type Photoshop (*.PSD) > Save.
CUT OUT: File > Place Embedded > Subject_Yorkie. Drag a corner to make it big (most of the card), the middle to move it to the bottom, Enter. Select > Subject, wait for the dotted line. Add a layer mask (bottom of the Layers panel).
SNOW AND WORDS: File > Place Embedded > Snow.png, Enter: a black square. Blend mode Normal > Screen. Type tool, click near the top, type Merry Christmas over Lorem Ipsum. Ctrl + A, font, size and colour in Properties. Move tool, drag to the middle. File > Save.
Every group has a Watch it button on the step card: point it out for anyone who gets stuck.` });

const sSave = K.columns({ title: 'Save a .psd, check it, hand it in', lead: 'Two files, two jobs.', reveal: false,
  cols: [{ head: '.psd: keep working', points: ['Keeps every layer, so you can change it later.', 'Task 5 reads this one.'] },
    { head: '.jpg: share it', points: ['One flat picture, easy to send or print.', '★ Export it at the end.'] }],
  notes: 'Task 5 on the page reads the .psd and marks it out of 5 (cut out, snow on Screen, words, a colour that is not black, no stray Lorem Ipsum); it also hands the .psd in to Classroom. A .jpg can\'t be checked: its layers are squashed flat.' });

K.task({ title: 'Part 2: make your card', mins: 30, unlock: 'TINSEL',
  steps: [['Task 4', 'Pick your files. Follow the steps in Photoshop.'], ['Task 5', 'Check your .psd. Fix anything red.']],
  extra: '★ Finished? Make it sparkle: an outline, glitter in the words, snow behind your animal, a grade.',
  notes: 'Everyone should have the background open and saved within 5 minutes; check Year 8 screens first. Task 5 reads their saved .psd and says exactly what to fix; their best mark is kept. Give a 5-minute warning to save and check.' });

// ── Feedback and exit ──
K.pictures({ title: 'Same card, two moods', lead: 'Show a partner your card. Which mood did you go for?', pillar: 'feedback', reveal: false,
  pics: [{ img: 'card_warm.jpg', alt: 'The card in warm, golden colours', cap: 'Warm (Candlelight)' },
    { img: 'card_cold.jpg', alt: 'The same card in cold, frosty blue', cap: 'Cold (Crisp_Winter)' }],
  notes: 'Ask first: what changed? (Only the colours: a Color Lookup layer on top, from the ★ Make it sparkle task.) Then pairs, 2 minutes: one thing that works, one thing to change.' });

K.plenary({ lesson: LESSON, ask: 'Name your card\'s layers from the top down, and say what one of them does.',
  starter: 'My top layer is …, then … The … layer …',
  notes: 'Take three answers. Listen for the words on top (or nothing covers them), Screen for the snow, the layer mask hiding the photo\'s backdrop. Merry Christmas!' });

K.write(OUT);
