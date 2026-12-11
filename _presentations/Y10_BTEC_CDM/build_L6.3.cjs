// Y10 BTEC Component 1 — Lesson 6.3 Print: Layout, Type and Photos (spec B2: layout principles — alignment,
// contrast, white space, proximity, balance, repetition; typography — serif / sans serif, font size, letter spacing,
// line height, readability; photography — depth of field, lighting; image editing — colour, contrast, filters,
// layering, distorting).
// Hub page: Y10/Component_1/L6.3_Print_Layout_Type_and_Photos/.
// The deck follows the page's three parts: layout (Warm-up four layout rules, Task 1 read the layout,
// ★ Balance and repetition), type and photos (Task 2, ★ Type detective; unlock word BEAM), then Photoshop
// (Task 3 check Zara's edit log, Task 4 one cover two moods, ★ A third mood; unlock word ASTRONAUT).
// The page's own examples stay unanswered (Match of the Day magazine, Elio, The Times, Metro, Vogue, the Photo Bank
// binoculars / dolphin / night-run photos). Worked models: Smash Hits (1989), The Hunger Games: Sunrise on the
// Reaping, How to Train Your Dragon (2025), Superman (2025), Buzz Aldrin on the Moon and Photo Bank photos.
// Dual coding (Nick, 2026-12-11): each point that can be shown has its own picture (visualPoints); the diagrams,
// type samples and the two-mood model covers are made by make_l6.3_visuals.py (run it before building).
//
//   node build_L6.3.cjs   → L6.3_Print_Layout_Type_and_Photos.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L6.3_Print_Layout_Type_and_Photos.pptx');
const K = createDeck({ lesson: '6.3', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 6.3: Print: Layout, Type and Photos' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'How do layout, type and photos make a cover catch your eye?';
const WHERE = 'Hub › Year 10 › Lesson 6.3 › Print: Layout, Type and Photos';

// Recap: four earlier lessons, one question each: 6.2 and 5.3 (recent), 4.2 and 3.2 (a while ago).
// Four options each, all terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 6.2', q: 'A travel vlog: a whole week in Spain in 40 seconds, set to music. Which term?', options: ['pace', 'montage', 'continuity editing', 'transition'], a: 'Montage: lots of short shots cut together' },
  { tag: 'Lesson 5.3', q: 'In Bluey, Bandit plays, cooks and cares for his kids, and the show makes him look great at it. Which term?', options: ['positioning', 'identification', 'positive representation', 'negative representation'], a: 'Positive representation: the group is shown in a good light' },
  { tag: 'Lesson 4.2', q: 'Shrek: the ogre is the hero and the princess does kung fu. Which term?', options: ['sub-genre', 'hybrid', 'subvert', 'repetition'], a: 'Subvert: it turns the fairy-tale conventions upside down' },
  { tag: 'Lesson 3.2', q: 'Jay plays Stormzy on the way to school because the lyrics feel like his own life. Which need?', options: ['information', 'escapism', 'personal identity', 'social interaction'], a: 'Personal identity: it says who he is' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 6.2, Q2 at 5.3, Q3 at 4.2 and Q4 at 3.2, so two come from a while ago. Each has four options; no notes.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: a week squashed into seconds of shots is a montage; pace is how fast the shots change. Q2: Bandit is shown in a good light, a positive representation of dads; identification is when a viewer sees themselves in a character. Q3: the fairy-tale conventions are turned upside down, so subvert; a hybrid mixes two genres. Q4: the music says who Jay is, so personal identity; escapism would be using it to get away from his life.' });

K.titleSlide({ coverLine: 'Layout, Type and Photos', issueLine: 'Lesson 6.3  ·  Y10 BTEC Creative Media',
  standfirst: 'A cover has two seconds to catch your eye on the shelf. How does it do it?', puff: 'Lesson 6.3',
  img: img('photo_bank_cutouts/kid_astronaut_pointing.jpg'), imgLabel: 'Photo Bank: kid astronaut (Pexels)',
  notes: 'Cover: the astronaut photo students turn into a magazine cover in Photoshop in Task 4, twice: once calm, once exciting. Three parts today: layout, then type and photos, then Photoshop. Spec B2: print techniques.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. 6.1 and 6.2 were moving image: camera, sound and editing. Today: print, the techniques on a cover or a poster.' });

// ── Part 1: layout (Warm-up four layout rules, Task 1 read the layout, ★ Balance and repetition) ──
// Concrete first (README 2026-11-17): students' own eyes on a shelf, before the words.
K.info({ title: 'Two seconds on the shelf', standfirst: 'You walk past the magazines in the shop. One makes you stop. Why that one?',
  points: [['Your eye goes somewhere first', 'One thing is big, bright or different from the rest.'],
    ['It doesn\'t look messy', 'Things line up, and things that belong together sit together.'],
    ['It can breathe', 'There is space round the important bit.'],
    ['So…', 'Designers follow layout rules. Four of them today.']],
  img: img('l63_shelf.jpg'), imgLabel: 'Beano, F1 25, The Wild Robot and Wicked on a shelf',
  notes: 'Show the shelf first: which one do you look at first, and why? (Beano 2026 · DC Thomson, F1 25 · EA Sports, The Wild Robot · DreamWorks, Wicked · Universal.) Then one per click. Ask: which magazine, game box or poster made you stop and look recently? What did you see first? Take answers, then reveal. Each point is one of the four rules on the next slide: contrast, alignment and proximity, white space.' });

const sWhite = K.visualPoints({ title: 'Four layout rules',
  points: [['Alignment', 'Lining things up along the same edge or centre line.', img('l63_rule_align.png'), 'Diagram: lines sharing one left edge'],
    ['Contrast', 'Very different things side by side, so one stands out.', img('l63_rule_contrast.png'), 'Diagram: one big red block among small grey lines'],
    ['White space', 'Empty on purpose. It doesn\'t have to be white.', img('l63_rule_white.png'), 'Diagram: one small shape with empty space all round it'],
    ['Proximity', 'Grouped close together: things that belong together.', img('l63_rule_prox.png'), 'Diagram: three small lines grouped in one corner']],
  notes: 'One per click: each diagram with its rule. Ask before reading the words: what do you notice? Spec B2: layout principles. The same wording as the page\'s Warm-up, where the four definitions stay open. White space: a black night sky can be white space; what matters is that it is empty on purpose. Next: all four on two real products.' });
K.isys(sWhite, { term: 'White space', fact: 'empty on purpose', check: 'What do we call space left empty on purpose?', reverse: 'What is white space?',
  say: 'White space means empty on purpose.' });

K.annotate({ title: 'Worked model: Smash Hits, 1989', pillar: 'info', img: img('smash_hits_1989.jpg'), imgLabel: 'Smash Hits, 3–16 May 1989 · EMAP', tall: true,
  marks: [{ at: [0.04, 0.09], label: 'Contrast', note: 'Huge red masthead on a pale photo: you see it first' },
    { at: [0.88, 0.545], label: 'Alignment', note: 'Six starred lines share one right-hand edge' },
    { at: [0.31, 0.3], label: 'Alignment', note: 'The songwords list shares one left-hand edge' },
    { at: [0.04, 0.89], label: 'Proximity', note: 'Four posters, grouped in one strip' }],
  prompt: 'A packed cover can still look tidy. How?',
  notes: 'Worked model. Smash Hits was the biggest pop magazine of the 1980s. One per click; ask "what is this part doing?" before each note. A packed cover stays readable because things line up (two lists, two edges) and belong together (the posters). The red masthead is the contrast: big, bright, nothing else like it. Hub Task 1 asks for the same rules on two different covers, so don\'t look at those here.' });

K.annotate({ title: 'Worked model: The Hunger Games poster', pillar: 'info', img: img('hunger_games_sunrise_on_the_reaping_2026.jpg'), imgLabel: 'The Hunger Games: Sunrise on the Reaping (2026) · Lionsgate', tall: true,
  marks: [{ at: [0.75, 0.14], label: 'White space', note: 'Half the poster is cloud and sky, empty on purpose' },
    { at: [0.27, 0.42], label: 'Contrast', note: 'The bright sun against the dark clouds: your eye goes there' },
    { at: [0.5, 0.79], label: 'Alignment', note: 'Title and building share the centre line' }],
  prompt: 'A nearly empty poster: what does the space do?',
  notes: 'Worked model: the opposite of Smash Hits. The space makes it feel huge, quiet and serious, and it pulls your eye to the one bright spot and the title. Ask: why would a film poster leave half of itself empty when a magazine fills every corner? (A magazine sells lots of stories; a poster sells one feeling.)' });

K.choice({ title: 'Plain blue sky', question: 'A Lilo & Stitch poster: Stitch sits on the beach, with plain blue sky all round him. Which rule is the empty sky?',
  options: ['White space', 'Alignment', 'Proximity', 'Contrast'], answer: 'A',
  notes: 'Answer A: the sky is empty on purpose, so Stitch stands out. B is lining things up. C is grouping things that belong together. D is very different things side by side; the sky helps Stitch stand out, but the sky itself is the empty space.' });

K.task({ title: 'Read the layout', mins: 15, where: WHERE,
  steps: ['The page opens on the Warm-up: four layout rules. The definitions are open.',
    'Task 1 · Read the layout: place six pins on a packed cover and a nearly empty poster.',
    'Finished? ★ Balance and repetition, on a cover you like. Tasks 2–4 open later.'],
  criteria: ['Alignment = same edge or centre line', 'White space = empty on purpose', 'Contrast = what you see first'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: pick a pin, then click the part of the picture; a wrong check costs 10 s. ★ Balance and repetition teaches two more rules (symmetrical / asymmetrical, repetition) on the page itself. Tasks 2 to 4 are locked until the Part 2 and Part 3 words.' });

// ── Part 2: type and photos (Task 2, ★ Type detective) ──
// Concrete first: their own name in two styles.
K.visualPoints({ title: 'Same words, different feel', standfirst: 'Write your name twice: in big blocky capitals, then in curly joined-up writing.',
  points: [['Blocky capitals', 'Strong and loud: a football shirt, a game logo.', img('l63_blocky.png'), '"SEE YOU SATURDAY!" in blocky yellow capitals on black'],
    ['Curly and joined up', 'Soft and fancy: a wedding invite, a birthday card.', img('l63_curly.png'), '"See you Saturday!" in curly purple handwriting']],
  takeaway: 'So… the same words feel different in a different typeface.',
  notes: 'Mini whiteboards: 30 seconds. Hold them up. Ask which would suit a horror film, a football magazine, a wedding. Then reveal one per click: the same three words, two invitations, one to a football match and one to a party. A typeface is a design of letters (Arial, Times New Roman); it sets the mood before anyone reads a word.' });

const sSerif = K.keyTerm({ term: 'Serif', say: 'SERR-if',
  definition: 'Small feet on the ends of the letters. Sans serif: plain ends, no feet ("sans" means without).',
  example: 'How to Train Your Dragon (2025): the title has sharp serifs, like letters carved in stone. It feels old, like a legend. Superman (2025) is sans serif: plain, strong, modern.',
  img: img('l63_serif.png'), imgLabel: 'A serif T with its feet circled beside a sans serif T; the How to Train Your Dragon (2025, Universal / DreamWorks) and Superman (2025, Warner Bros. / DC Studios) titles',
  notes: 'Example on click. Spec B2: typography, serif and sans serif. The two Ts first: point to the circled feet. Then DRAGON: point to the feet on the ends of the letters. Serif type often feels traditional, serious or classy (newspapers, books, fashion). Sans serif feels modern, clear and bold (games, sport, kids\' magazines). Don\'t name a newspaper: Task 2 asks about two mastheads.' });
K.isys(sSerif, { term: 'Serif', fact: 'small feet on letters', check: 'What do we call small feet on the ends of letters?', reverse: 'What is a serif?',
  say: 'A serif is small feet on letters.' });

K.visualPoints({ title: 'Size, spacing and readability',
  points: [['Font size', 'How big the letters are, in points (pt).', img('l63_size.png'), '"GOAL!" huge, then "goal!" small'],
    ['Letter spacing', 'The gaps between letters.', img('l63_spacing.png'), '"SPACE" squashed, then spread wide'],
    ['Line height', 'The gaps between lines of text.', img('l63_lines.png'), 'Three lines squashed together, then three with room'],
    ['Readability', 'How easy the words are to read, from far away.', img('l63_read.png'), 'Faint small words on a busy photo, then bold white words on black']],
  notes: 'One per click. The same wording as the page. Each picture shows the setting changed: point at the difference before reading the words. Letter spacing: the Superman title on the last slide is spread wide, so it feels grand and calm. The masthead usually has the biggest font size. Readability: a poster in a bus shelter is read in two seconds from across the road, so big plain letters on a dark background win.' });

K.choice({ title: 'From across the shop', question: 'A cover line is too small to read from across the shop. Which setting needs to go up?',
  options: ['Letter spacing', 'Line height', 'Alignment', 'Font size'], answer: 'D',
  notes: 'Answer D: font size makes the letters bigger. A spreads the letters out but keeps them small. B is the gap between lines. C is lining things up. All four can change readability, but only one makes the words bigger.' });

const sDof = K.keyTerm({ term: 'Depth of field', say: '',
  definition: 'How much of a photo is sharp, from front to back. Shallow: only the subject is sharp. Deep: everything is.',
  example: 'The cheetah is sharp and the grass behind it is a blur: shallow, so it stands out. On the Moon in 1969, Buzz Aldrin and the ground behind him are all sharp: deep.',
  img: img('l63_dof.png'), imgLabel: 'Shallow: a cheetah (Photo Bank, Pexels). Deep: Buzz Aldrin on the Moon (NASA, 1969)',
  notes: 'Example on click. Spec B2: depth of field. Phone portrait mode fakes a shallow depth of field. Deep: a landscape where the near rocks and the far mountains are both sharp. Shallow makes one thing stand out (a face on a cover); deep shows where we are (a travel advert). Task 2 has two more photos to judge.' });
K.isys(sDof, { term: 'Depth of field', fact: 'how much is sharp', check: 'What do we call how much of a photo is sharp?', reverse: 'What is depth of field?',
  say: 'Depth of field means how much is sharp.' });

K.visualPoints({ title: 'Lighting sets the mood', standfirst: 'Where the light comes from, and how strong it is.', side: true,
  points: [['Soft daylight', 'From one window: gentle, no hard shadows. Calm and thoughtful.', img('photo_window.jpg'), 'Photo Bank: girl at a window (Pexels)'],
    ['Dim light from above', 'Dark shadows all round him. Alone and worried.', img('photo_stairs.jpg'), 'Photo Bank: boy on the stairs (Pexels)']],
  takeaway: 'Change the light and you change the mood.',
  notes: 'One per click. Ask for each before revealing: where is the light coming from? How does it make you feel? Spec B2: lighting. Try it: hold a phone torch under your chin (horror) then beside a window (calm). The same face, a different mood. Task 2\'s last question is a photo at night: don\'t describe it here.' });

K.choice({ title: 'The goal celebration', question: 'A photo of a striker celebrating: he is sharp, and the crowd behind him is one big blur. Which?',
  options: ['Deep: everything is sharp', 'Shallow: only he is sharp', 'Deep: only he is sharp', 'Shallow: everything is sharp'], answer: 'B',
  notes: 'Answer B: only the subject is sharp, so the depth of field is shallow, and it makes him stand out from the crowd. A and C call it deep. D mixes the words up: shallow means only the subject is sharp.' });

K.task({ title: 'Type and photos', mins: 15, unlock: 'beam', where: WHERE,
  steps: ['Task 2 · Type and photos: zoom in on two mastheads, then judge three photos. Ten questions.',
    'Finished? ★ Type detective: one serif and one sans serif cover you know.'],
  criteria: ['Feet or plain ends?', 'Blurry background = shallow', 'Say what the type or light does'],
  notes: 'Unlock word BEAM (the beam of light on the Elio poster in Task 1) opens Task 2 and ★ Type detective. Teacher mode or "outwood" opens every part. A wrong check costs 10 s. Tip for Task 2: zoom in on the ends of the letters.' });

// ── Part 3: Photoshop (Task 3 check the edit log, Task 4 one cover two moods, ★ A third mood) ──
K.info({ title: 'The Photoshop words', standfirst: 'You met layers and adjustment layers in 3.2. Two new things today.',
  points: [['Layering', 'Each part on its own layer. The layer at the top of the Layers panel shows in front.'],
    ['Adjustment layer', 'Changes colour and contrast: Hue/Saturation, Brightness/Contrast.'],
    ['Filter', 'An effect from the Filter menu that changes the whole picture: a blur, a zoom, a texture.'],
    ['Character panel', 'Window › Character. Tracking = letter spacing. Leading = line height.']],
  notes: 'One per click. Layering and adjustment layers are a recap of 3.2 (the thumbnails). New: the Filter menu and the Character panel. Tracking and leading are Photoshop\'s names for the letter spacing and line height from Part 2: students mix them up, and Task 3 checks it.' });

K.visualPoints({ title: 'Two moods, one photo', standfirst: 'Same photo, same layout. Change the type, the colours and add a filter.', side: true,
  points: [['Calm', 'Cool blues, low saturation (greyer colours), a thin serif, wide letter spacing.', img('l63_moods_calm.jpg'), 'The astronaut cover, calm: pale blue, thin spaced-out serif masthead'],
    ['Exciting', 'High contrast, bright reds and yellows, a bold sans serif, a zoom blur.', img('l63_moods_exciting.jpg'), 'The astronaut cover, exciting: bright, zoom blur, bold red and yellow masthead']],
  takeaway: 'Save both (Calm.psd, Exciting.psd) and export each as a JPG.',
  notes: `One per click. A model made from the photo students use (make_l6.3_visuals.py): ask what changed and what stayed the same. Demo the first steps live (3 minutes): File › New › A4; Place Embedded the astronaut; the Type tool for the masthead; Window › Character for the tracking. Every step has a ▶ Watch it clip on the page, so students can follow on their own.
Save and export the calm version before changing anything for the exciting one. The filter: Ctrl+J copies the photo layer, then Filter › Blur › Radial Blur, Zoom, then lower the Opacity.` });

K.modelAnswer({ title: 'What a good answer sounds like', question: 'How does the type on the How to Train Your Dragon poster suit the film?', key: ['Technique', 'Evidence', 'Effect'],
  parts: [['Technique', 'The title uses a serif typeface with a large font size.'],
    ['Evidence', 'The letters have sharp feet and look carved in stone, and DRAGON fills the width of the poster.'],
    ['Effect', 'This makes the audience expect an epic adventure from long ago, like an old legend.']],
  notes: 'Read it once, then ask: which words are the technique? What can you see? What does it make the audience expect? Each box of Task 4 works the same way, about their own two covers: what they changed, where, and what mood it gives. Each box needs its spec words (shown on the page).' });

K.task({ title: 'Make your two covers', mins: 35, unlock: 'astronaut', where: WHERE,
  steps: ['Task 3 · Check the edit log: find Zara\'s three slips, then fix them.',
    'Task 4 · One cover, two moods: follow the steps and the ▶ Watch it clips in Photoshop.',
    'Attach both JPGs and a Layers panel screenshot to Classroom, then answer the boxes.',
    'Finished? ★ A third mood: distort one part.'],
  criteria: ['Same photo and layout in both', 'Type, colours and a filter change', 'Say what mood each change gives'],
  notes: 'Unlock word ASTRONAUT opens Tasks 3 and 4 and ★ A third mood. Task 3 first (5 minutes): it checks tracking vs leading, what a filter is, and layer order before they need them. Task 4 is evidence for Classroom: two JPGs, a Layers panel screenshot (Windows+Shift+S) and the boxes. Short of time? The exciting version next lesson.' });

K.plenary({ lesson: LESSON, task: 'Pick one change you made between your calm and exciting covers. What did you change, and what mood did it give?',
  starter: '"In my ___ version I changed the ___, which makes the cover feel ___ because ___."',
  notes: 'Exit ticket. Listen for a technique word (serif, letter spacing, saturation, contrast, filter) and a mood, not just "I made it red". Push: would the calm one still work with the bold sans serif? 7.1 next: interactive products.' });

K.write(OUT);
