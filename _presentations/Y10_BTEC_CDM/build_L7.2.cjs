// Y10 BTEC Component 1 — Lesson 7.2 Putting It Together (spec B1–B2: how genre, narrative, representation and production
// techniques combine to create meaning for an audience).
// Hub page: Y10/Component_1/L7.2_Putting_It_Together/.
// The deck follows the page's three parts: linking two things in one moment, modelled on the Wallace & Gromit: Vengeance
// Most Fowl trailer (Warm-up, Task 1 Fix Ali's notes, ★ Your own trailer); the Zootopia 2 trailer together (Task 2, ★ Two
// crime comedies; unlock word HISS); then one still cropped two ways, in the browser and in Photoshop (Task 3, Task 4,
// ★ A square crop; unlock word NORBOT).
// Part 3 teaches the rule of thirds again: 6.1 taught it, but it didn't land. Teach the effect and why it happens (the eye
// stops in the middle; a third across, it moves into the gap and we wonder); the lines are only a tool (Nick, 2026-12-15).
// The page's answers stay unanswered (the cell's lighting, Norbot's close-ups and Wallace's gadgets in Ali's notes; Gary the
// snake; both crops of the sitting-room still). Worked models: Jaws, Wallace in the firelight, The Bad Guys, Planet Earth II.
// Its drawn pictures come from make_l7.2_visuals.py.
//
//   node build_L7.2.cjs   → L7.2_Putting_It_Together.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L7.2_Putting_It_Together.pptx');
const K = createDeck({ lesson: '7.2', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 7.2: Putting It Together' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'How do all the parts of a trailer work together on its audience?';
const WHERE = 'Hub › Year 10 › Lesson 7.2 › Putting It Together';
const WG = 'Wallace & Gromit: Vengeance Most Fowl (2024) · Aardman / BBC / Netflix';
const ZOO = 'Zootopia 2 (2025) · Walt Disney Animation Studios';
const CLIP_WG = '1WHB_Joc3-3lkbn2tfe8KWHK-YerbIvYo', CLIP_ZOO = '1gMnHMo8aLsgxs3dQO8u7jhYlHhaMnM0R';   // Y10/media.md

// Recap: four earlier lessons, one question each: 7.1 and 6.2 (recent), 5.1 and 4.2 (a while ago).
// Four options each, all terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 7.1', q: 'Overcooked! All You Can Eat: switch on Assist Mode and each round lasts longer, for players who need it. Which part?', options: ['controls', 'accessibility', 'navigation', 'rules'], a: 'Accessibility: everyone can use it' },
  { tag: 'Lesson 6.2', q: 'In Finding Nemo, Dory sings "Just keep swimming" and Marlin asks her to stop. Which kind of sound is her song?', options: ['non-diegetic', 'sound bridge', 'diegetic', 'foley'], a: 'Diegetic: the characters can hear it' },
  { tag: 'Lesson 5.1', q: 'In Matilda, Miss Trunchbull throws a girl over a fence by her plaits. Which STEAL clue is that?', options: ['speech', 'thoughts', 'looks', 'actions'], a: 'Actions: what she does tells us who she is' },
  { tag: 'Lesson 4.2', q: 'Shaun of the Dead: zombies are everywhere, and it is full of jokes. Which term?', options: ['hybrid', 'repetition', 'subvert', 'sub-genre'], a: 'Hybrid: two genres mixed' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 7.1, Q2 at 6.2, Q3 at 5.1 and Q4 at 4.2, so two come from a while ago. Each has four options; no notes. Hybrid comes back today: both trailers are one.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: it lets more people play, so accessibility. Q2: Marlin hears it, so it is in the story\'s world. Q3: throwing someone is something she does; speech is what she says. Q4: horror and comedy in one film. Keep "hybrid" on the board for today.' });

K.titleSlide({ coverLine: 'Putting It Together', issueLine: 'Lesson 7.2  ·  Y10 BTEC Creative Media',
  standfirst: 'One villain, one army, one trailer. What is each part doing to you?', puff: 'Lesson 7.2',
  img: img('l72_cover.jpg'), imgLabel: WG,
  notes: 'Cover: Feathers McGraw in Wallace & Gromit: Vengeance Most Fowl, today\'s first trailer. Three parts: link two things in one moment, do it together on a second trailer, then change a picture\'s meaning in Photoshop. TIMING: this is a full lesson, about 75 minutes with everything in. If you have 60, set Task 2\'s last two boxes as catch-up and protect 25 minutes for Photoshop.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. Weeks 4 to 6 taught genre, narrative, representation and techniques one at a time. The coursework\'s top marks go to students who link them.' });

// ── Part 1: link two things in one moment (Warm-up, Task 1 Fix Ali's notes, ★ Your own trailer) ──
K.turnTalk({ title: 'Change one thing', lead: 'Think of the shark in Jaws, swimming up under a swimmer.',
  prompt: 'Swap the scary music for circus music. What happens to the scene?', img: img('jaws_1975.jpg'), imgLabel: 'Jaws (1975) poster · Universal Pictures',
  notes: 'Hum the two-note Jaws tune, then something silly. Same shark, same water, same swimmer: but now it is funny. So the picture alone didn\'t make it scary: the picture and the music did it as a pair. That is the idea of the whole lesson.' });

const sCom = K.keyTerm({ term: 'Combine', say: 'kum-BINE',
  definition: 'Work together: two or more parts making one meaning.',
  example: 'Jaws: legs kick in dark water, and two low notes get faster. Together they say: danger!',
  img: img('jaws_1975.jpg'), imgLabel: 'Jaws (1975) poster · Universal Pictures',
  notes: 'Example on click. The spec asks how techniques combine to create meaning. Neither part does it alone: legs in water could be a holiday advert. Ask: what else in that scene adds to it? (We can\'t see the shark; the swimmer doesn\'t know.)' });
K.isys(sCom, { term: 'Combine', fact: 'work together', check: 'Which word means to work together to make one meaning?', reverse: 'What do parts do when they combine?',
  say: 'When two parts combine, they work together.' });

K.clip({ title: 'Wallace & Gromit: the trailer', from: '0:00', to: '1:12', where: 'Click to play · Task 1 is about this trailer', video: CLIP_WG,
  img: img('wallace_gromit_gromit_home.jpg'), imgLabel: WG,
  questions: ['Which moment felt like a crime story?', 'Which moment made you laugh?'],
  notes: 'Drive clip "Wallace and Gromit - Vengeance Most Fowl trailer" (1:12, Y10/media.md). Play it once with sound. Take a few answers and write them under Crime and Comedy on the board. Don\'t discuss the lighting in the prison cell, the shots of Norbot or Wallace\'s gadgets: Task 1 asks about those.' });

K.annotate({ title: 'Worked model: one moment', pillar: 'info', img: img('wallace_gromit_wallace_scared.jpg'), imgLabel: WG,
  marks: [{ at: [0.3, 0.8], label: 'What I see', note: 'Flames, and orange light on his face' },
    { at: [0.64, 0.3], label: 'What I see too', note: 'Wide eyes and big gritted teeth' }],
  prompt: 'See it → what it tells us → what it does to us',
  notes: 'Think aloud, one thing per click. "First I find two things in the same moment: the fire and his face. Then I ask what they tell us together: danger, but funny. Then who it is for: families, so nobody is too frightened." The next slide turns it into a sentence.' });

K.modelAnswer({ title: 'From notes to a linked sentence', question: 'How do two things work together in this moment?', key: ['What we see', 'What it tells us', 'The audience'],
  parts: [['What we see', 'The orange firelight and Wallace\'s wide eyes and gritted teeth'],
    ['What it tells us', 'show that he is in real danger, but his silly face keeps it a comedy,'],
    ['The audience', 'so families feel excited instead of frightened.']],
  notes: 'Read it once. Ask: which small words do the linking? ("show that", "but", "so".) Cover them up and it falls apart into a list. Ali\'s notes in Task 1 work the same way, except where they go wrong.' });

K.choice({ title: 'Link or list?', question: 'The Batman: which note shows two things working together?',
  options: ['The Batman is dark, it rains a lot and it has a big car in it', 'The rain and dim light make Gotham feel dangerous, so we feel tense', 'The Batman came out in 2022 and it is set in a city called Gotham'], answer: 'B',
  notes: 'Answer B: two things (rain, dim light), what they tell us (dangerous), what it does to us (tense). A lists three things. C lists two facts. Ask: how could you turn A into a link? (Add "so we feel…".)' });

K.task({ title: 'Fix Ali\'s notes', mins: 10, where: WHERE,
  steps: ['Warm-up: sort eight examples into four areas.',
    'Task 1 · Fix Ali\'s notes: three slips about the trailer.',
    'Finished? ★ Your own trailer. Tasks 2–4 open later.'],
  criteria: ['Is the term right for what you see?', 'Does it say what it does?', 'A link, not a list'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: click a line, pick what it should say, then Check; a wrong check costs 10 s. There are three slips: a wrong term, a line that only lists, and a wrong idea about a character. Tasks 2 to 4 are locked until the Part 2 and Part 3 words.' });

// ── Part 2: Zootopia 2, together (Task 2, ★ Two crime comedies) ──
K.modelAnswer({ title: 'When a character changes', question: 'How does The Bad Guys (2022) show Mr Wolf, and how does that change?', key: ['At first', 'Later', 'The audience'],
  parts: [['At first', 'At first a whole café hides from Wolf in silence, the stereotype of a big bad wolf.'],
    ['Later', 'Later he helps people and his tail wags, so he becomes a positive representation.'],
    ['The audience', 'This makes us like him, and think again about judging people by how they look.']],
  notes: 'The worked example for Task 2\'s second box, on a different film. Ask: what do we see or hear at first? (Silence, people hiding.) What changes? Then: "Now watch for a character who changes in the next trailer." Don\'t say which one.' });

K.clip({ title: 'Zootopia 2: the trailer', from: '0:00', to: '1:09', where: 'Click to play · Task 2 is about this trailer', video: CLIP_ZOO,
  img: img('zootopia2_gala.jpg'), imgLabel: ZOO,
  questions: ['What is there to solve?', 'How do you feel about the snake at first? And at the end?'],
  notes: 'Drive clip "Zootopia 2 - trailer" (1:09, Y10/media.md). Play it once with sound, then once more if time allows, pausing when the snake first appears. Take feelings only ("scared", "sorry for him"). Don\'t explain how the trailer does it: that is box 2.' });

K.annotate({ title: 'Build box 1 together', img: img('zootopia2_car.jpg'), imgLabel: ZOO,
  marks: [{ at: [0.5, 0.45], label: 'Two partners', note: 'Crime stories love an odd pair of detectives' },
    { at: [0.33, 0.53], label: 'Costume', note: 'A silly disguise: they are undercover' },
    { at: [0.85, 0.6], label: 'The road', note: 'A blur: they are going fast' },
    { at: [0.28, 0.18], label: 'Faces', note: 'Panic, and it is funny' }],
  prompt: 'Which genre, or genres? Which technique shows it?',
  notes: 'One per click; ask what each one tells us before the note. Then write box 1 as a class, on the board, from students\' words: genre word + technique + what it does. They type the finished sentence into Task 2\'s first box themselves. The T-shirts read "Dad" and "Don\'t worry be happy". Boxes 2 and 3 are theirs.' });

K.task({ title: 'Zootopia 2: your turn', mins: 12, unlock: 'hiss', where: WHERE,
  steps: ['Task 2 · Box 1: type the sentence we built.',
    'Boxes 2 and 3: the snake, then everything together.',
    'Finished? ★ Two crime comedies.'],
  criteria: ['Name a technique in each box', 'At first…, then…', 'Finish with the audience'],
  notes: 'Unlock word HISS opens Task 2 and ★ Two crime comedies. Teacher mode or "outwood" opens every part. Each box has a word bank: the answer must use a word from each one. The trailer is on the page, so they can watch again with headphones. Short of time? Boxes 2 and 3 can be finished later; move on to Part 3.' });

// ── Part 3: one still, two crops (Task 3 in the browser, Task 4 in Photoshop, ★ A square crop) ──
const sCrop = K.visualPoints({ title: 'Crop it, change it', standfirst: 'To crop is to cut off the edges. One photo, two crops.',
  points: [['A lizard in the sun', 'Calm. Nothing is going on.', img('l72_iguana_alone.jpg'), 'Planet Earth II (2016) · BBC'],
    ['The same lizard…', 'Run! What you leave out changes the story.', img('l72_iguana_snake.jpg'), 'Planet Earth II (2016) · BBC']],
  notes: 'Show the first crop and ask: what kind of film is this? Then click. It is the same photo. The first crop left out the snake. Ask: who decides what we see? (Whoever crops it.) Task 3 does this with one still from Wallace & Gromit.' });
K.isys(sCrop, { term: 'Crop', fact: 'cut off the edges', check: 'Which word means to cut off the edges of a picture?', reverse: 'What do you do when you crop a picture?',
  say: 'When you crop a picture, you cut off the edges.' });

K.visualPoints({ title: 'Where does your eye go?', standfirst: 'Which one makes you wonder what he is up to?', reveal: false,
  points: [['Picture one', '', img('l72_eye_middle_plain.jpg'), WG],
    ['Picture two', '', img('l72_eye_third_plain.jpg'), WG]],
  notes: 'Ask before you explain anything. 10 seconds looking at each: where does your eye go first? Where does it go next? Then hands up for one or two. Most pick two, but few can say why. Take a couple of ideas; the next slide gives the reason.' });

K.visualPoints({ title: 'The rule of thirds: why it works', standfirst: 'Put the main thing a third of the way across, and the eye moves.',
  points: [['In the middle: the eye stops', 'Same space each side. It feels still, like a passport photo.', img('l72_eye_middle.jpg'), WG],
    ['A third across: the eye moves', 'We look into the gap. What is he planning?', img('l72_eye_third.jpg'), WG]],
  notes: 'One per click. 1: the space on each side is the same, so the picture is balanced. Your eye lands on him and has nowhere else to go. Effect: still, calm, posed. 2: now one side has far more space. Your eye lands on him, then follows his look into the gap. Nothing is there, so your brain asks a question: what is he looking at, what is coming? Effect: it feels as if something is about to happen. So whatever you put in the gap is what the audience thinks about next: empty space makes us wonder; another character makes us ask what is going on between them. The middle isn\'t wrong: directors choose it to make someone look still, powerful or creepy. It is a guide, not a law.' });

K.choice({ title: 'Why move him?', question: 'Wallace sees the fire. Why put his face a third of the way across, not in the middle?',
  options: ['The picture looks balanced, so the moment feels calm and still', 'His face looks bigger, so we can see every detail of it clearly', 'Our eye moves from him to the fire, so we fear what is coming'], answer: 'C',
  notes: 'Answer C: it says where the eye goes and what we feel. A is the effect of the middle, the exact opposite. B is a close-up: that is about size, not position. If many chose A, go back one slide and trace the eye\'s path with your finger.' });

K.visualPoints({ title: 'Finding the spot', standfirst: 'Two lines cut the picture into three. Which face is on a line?', reveal: false,
  points: [['Picture one', '', img('l72_which_edge.jpg'), WG],
    ['Picture two', '', img('l72_which_line.jpg'), WG],
    ['Picture three', '', img('l72_which_middle.jpg'), WG]],
  notes: 'Quick: the lines are only a tool for finding the spot. Photoshop and phone cameras can show them. Fingers up: it is picture 2, where the right-hand line goes through his face. Then ask the question that matters: what does that do to us? (Our eye goes from his face into the room and the fire: what is going to happen?) In 3 he is in the middle, so the eye stops. In 1 he is squashed against the edge.' });

const sJpg = K.visualPoints({ title: 'Two ways to save', standfirst: 'You will save both today.',
  points: [['PSD', 'Photoshop\'s own file. Every layer is kept, so you can change it later.', img('l72_psd.png'), 'A PSD: separate layers'],
    ['JPG', 'One flat layer. Small, and opens anywhere, so this is what you hand in.', img('l72_jpg.png'), 'A JPG: one flat layer']],
  notes: 'One per click. Ask: your client wants the title moved tomorrow. Which file do you need? (The PSD.) Which one do you post on Classroom? (The JPG.) Task 4\'s last box asks this.' });
K.isys(sJpg, { term: 'JPG', fact: 'one flat layer', check: 'Which file has just one flat layer?', reverse: 'What is in a JPG?',
  say: 'A JPG has one flat layer.' });

K.visualPoints({ title: 'Watch me: the Crop tool', standfirst: 'Three things that catch people out.',
  points: [['Set the shape', 'Open the Ratio list and pick 16 : 9.', img('l72_ps_ratio.png'), 'Photoshop: the ratio list'],
    ['Keep what you cut', 'Untick Delete Cropped Pixels. No lines? Click #.', img('l72_ps_overlay.png'), 'Photoshop: the # menu'],
    ['Two drags', 'A corner changes the size. Inside moves the picture.', img('l72_ps_box.png'), 'Photoshop: the crop box']],
  takeaway: 'Enter = crop it. Ctrl + Z = get the whole picture back.',
  notes: 'Do it live in Photoshop on the still (Drive › Photo Bank › wallace_gromit_lounge.jpg), but stop before either crop is finished: where to put the box is Task 3. Show Ctrl + Z after Enter: the whole still comes back, which is how they start crop 2. Don\'t click Generative Expand: it uses AI to add to the picture. Every step on the page has a ▶ Watch it button.' });

K.task({ title: 'One picture, two stories', mins: 30, unlock: 'norbot', where: WHERE,
  steps: ['Task 3 · Crop it two ways: a comedy, then a mystery.',
    'Task 4 · Do the same in Photoshop. Stuck? Press Watch it.',
    'Hand in both JPGs. Finished? ★ A square crop.'],
  criteria: ['Where does the eye go next?', 'Nothing in that spoils the story', 'Two JPGs, one PSD'],
  notes: 'Unlock word NORBOT opens Tasks 3 and 4 and ★ A square crop. Task 3: about 5 minutes; a wrong check costs 10 s and says what to change. Task 4: about 25 minutes, double the first guess as Photoshop always takes longer. It says "Shot 1" in Task 3: that means crop 1. They attach both JPGs to the Classroom post. If time runs out, the PSD lets them carry on next lesson.' });

K.plenary({ lesson: LESSON, task: 'Pick one of your crops, or one moment from a trailer. Say how two things in it work together.',
  starter: '"The ___ and the ___ work together to show ___, so the audience ___."',
  notes: 'Exit ticket. Listen for two things, what they show, and the audience at the end. Push a list into a link: "so what does that make us feel?" 7.3 next.' });

K.write(OUT);
