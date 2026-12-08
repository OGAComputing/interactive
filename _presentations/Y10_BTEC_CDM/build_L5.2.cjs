// Y10 BTEC Component 1 — Lesson 5.2 Who Gets Shown? (spec B1: representation; use of stereotyping; plus the Teacher
// Guide's under-representation and misrepresentation, which the MTP names for this lesson).
// Hub page: Y10/Component_1/L5.2_Who_Gets_Shown/.
// The deck follows the page's two parts: representation and stereotypes (Warm-up a whole group or one person?, Task 1
// spot the stereotype, Task 2 Peach then and now, ★ A stereotype you've seen), then under-representation and
// misrepresentation (Task 3 stereotyped, left out or shown wrongly?, Task 4 in and out: FIFA 23, ★ Fix the line-up,
// ★ Photoshop; unlock word EMOJI). Second lesson of the week 5 double, so it carries the week's Photoshop filler
// (Select and Mask, building on 3.2's Object Selection tool and layer mask).
// The page's own examples (Gaston, Lady Tremaine, Sheldon, Doofenshmirtz, Peach, the nine sort cards, FIFA 23) are not
// worked through here, so no slide gives a task's answer away. Worked models: Bluey (representation), Disney princesses
// and Frozen (stereotype), Marvel's leads and Black Panther (under-representation), The Lion King's hyenas (misrepresentation).
// Positive and negative representations, positioning and identification are 5.3.
//
//   node build_L5.2.cjs   → L5.2_Who_Gets_Shown.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L5.2_Who_Gets_Shown.pptx');
const K = createDeck({ lesson: '5.2', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 5.2: Who Gets Shown?' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'Who gets shown in the media, who gets left out, and who gets shown wrongly?';
const WHERE = 'Hub › Year 10 › Lesson 5.2 › Who Gets Shown?';

// Recap: four earlier lessons, one question each: 5.1 and 4.2 (recent), 2.2 and 1.3 (a while ago).
// Four options each, all real terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 5.1', q: 'In Wicked, the other students stare and whisper when Elphaba walks in. Which STEAL clue is that?', options: ['speech', 'thoughts', 'effect on others', 'looks'], a: 'Effect on others: how other characters react to her' },
  { tag: 'Lesson 4.2', q: 'Plants vs. Zombies is a strategy game where you plant a garden to stop cartoon zombies from horror films. Which term?', options: ['sub-genre', 'hybrid', 'subvert', 'repetition'], a: 'Hybrid: strategy and horror together' },
  { tag: 'Lesson 2.2', q: 'A Match of the Day magazine reader\'s mum is a GP, a family doctor. Which socio-economic group is she in?', options: ['AB', 'C1', 'C2', 'DE'], a: 'AB: doctors, lawyers and other professionals' },
  { tag: 'Lesson 1.3', q: 'Disney makes Marvel films, runs Disney+ and has theme parks all over the world. Which type of producer?', options: ['media conglomerate', 'public service broadcaster', 'independent producer', 'community media'], a: 'Media conglomerate: one huge company across many kinds of media' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 5.1, Q2 at 4.2, Q3 at 2.2 and Q4 at 1.3, so two come from a while ago. Each has four options; no notes.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: the clue is in how the others react to her, so effect on others (looks would be her green skin itself). Q2: two genres at once, strategy and horror, so a hybrid; a sub-genre stays inside one genre. Q3: doctors are professionals, so AB; C1 is supervisory and office jobs. Q4: one company across films, streaming and theme parks is a media conglomerate; an independent producer is small and not owned by one.' });

K.titleSlide({ coverLine: 'Who Gets Shown?', issueLine: 'Lesson 5.2  ·  Y10 BTEC Creative Media',
  standfirst: 'For years Princess Peach waited in a castle to be rescued. Now she races, fights and stars in her own game. What changed, and who decided?', puff: 'Lesson 5.2',
  img: img('peach_mario_movie_2023.jpg'), imgLabel: 'The Super Mario Bros. Movie (2023) · Illumination / Nintendo',
  notes: 'Cover: Peach in The Super Mario Bros. Movie, the character in Task 2. Two parts today: how media show people (and the simple ideas they repeat), then who gets left out and who gets shown wrongly. All of it is representation, spec B1. 5.3 comes back to it: positive and negative representations, and how we are positioned.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. Last lesson was the rest of narrative; today starts representation, the third part of B1.' });

// ── Part 1: representation and stereotypes (Warm-up, Task 1, Task 2, ★ A stereotype you've seen) ──
// Concrete first (README 2026-11-17): the pictures already in students' heads, before the words.
K.info({ title: 'Picture this', standfirst: 'Close your eyes for five seconds each. What do you see?',
  points: [['A scientist', 'A lab coat? Glasses? A man or a woman?'],
    ['A gamer', 'How old? A boy or a girl? Where are they sitting?'],
    ['A footballer', 'Who did you picture first?'],
    ['So…', 'Where did those pictures come from? Mostly not from real life: from films, TV, adverts and games.']],
  notes: 'One per click. Give five seconds per picture, then take a show of hands: who pictured a man in a lab coat? a boy in a dark bedroom? a man on the pitch? Don\'t judge: the point is that we all carry the same pictures, and we got them from the media. Next slide: the word for how the media show people.' });

const sRep = K.keyTerm({ term: 'Representation', say: 'rep-ri-zen-TAY-shun',
  definition: 'A chosen version: how a product shows people, places, issues and events. The makers choose what to put in, what to leave out and how to show it.',
  example: 'Bluey (2018–): Bandit, the dad, plays made-up games with his kids for hours. The makers chose to show a dad who joins in: a chosen version of family life.',
  img: img('bluey_keepy_uppy.jpg'), imgLabel: 'Bluey · Ludo Studio / BBC Studios',
  notes: 'Spec B1: representation of people, places, issues and events. Example on click. A representation is never the whole truth: it is built, like a photo someone framed. Ask: what else could the makers have shown about a dad? (at work, on his phone, cross) Every choice is a representation. Task 2 checks this word.' });
K.isys(sRep, { term: 'Representation', fact: 'a chosen version', check: 'What do we call a chosen version of people, places, issues and events?', reverse: 'What is a representation?',
  say: 'A representation is a chosen version: the makers choose what we see.' });

const sSter = K.keyTerm({ term: 'Stereotype', say: 'STEH-ree-oh-type',
  definition: 'A fixed, simple idea about a whole group, as if they are all the same, repeated until it seems normal.',
  example: 'For decades Disney princesses waited for a prince to save them (Snow White, 1937). Frozen (2013) breaks it: Anna saves her sister, and the prince is the villain.',
  img: img('frozen_2013.jpg'), imgLabel: 'Frozen (2013) poster · Walt Disney Animation Studios',
  notes: 'Spec B1: use of stereotyping. Example on click. Back to Picture this: the man in the lab coat is a stereotype of scientists. A stereotype needs a whole group (all princesses, all scientists) and repetition: one character isn\'t a stereotype, but the same character in film after film is. You met Frozen in 4.2 as subverting a convention: breaking a stereotype works the same way.' });
K.isys(sSter, { term: 'Stereotype', fact: 'a fixed, simple idea', check: 'What do we call a fixed, simple idea about a whole group?', reverse: 'What is a stereotype?',
  say: 'A stereotype is a fixed, simple idea about a whole group.' });

K.turnTalk({ lead: 'People say stereotypes are "only films". But what do they do to the real people watching?',
  prompt: 'If film after film shows the girl waiting to be saved, what might a young girl watching start to believe?',
  notes: 'Listen for: that girls don\'t do the saving; that she should wait; that the exciting jobs are for boys. Then: what might a boy believe? The same works for any group: if gamers are always shown as lonely boys, girls who game feel they don\'t belong. Task 1 ends with two questions on real consequences (a LEGO survey and the "draw a scientist" studies).' });

K.choice({ title: 'Stereotype or not?', question: 'Which of these is a stereotype?',
  options: ['Gru in Despicable Me adopts three girls', 'Our school\'s netball team won the league', 'In adverts, it\'s always mum who cleans', 'My nan plays football every Sunday'], answer: 'C',
  notes: 'Answer C: a whole group (mums), the same simple idea, repeated in advert after advert. A, B and D are about one character, one team or one person: true or not, they say nothing about everyone in a group. D even breaks a stereotype. The Warm-up sorts sentences in the same way.' });

K.task({ title: 'Spot the stereotype', mins: 15, where: WHERE,
  steps: ['The page opens on the Warm-up: a whole group, or one person? The meanings are open.',
    'Task 1 · Spot the stereotype: four real characters, then two questions on what stereotypes do.',
    'Task 2 · Peach, then and now: find the three slips in Kai\'s notes, then fix them.',
    'Finished? ★ A stereotype you\'ve seen. Tasks 3 and 4 open later.'],
  criteria: ['A stereotype is about a whole group', 'A representation is chosen by the makers', 'Write about the product, not the star in real life'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: a wrong check costs 10 s. Task 2: Check waits until exactly three sentences are flagged; one slip writes about the voice actor instead of the character, the slip moderators mark down ("what is being represented in relation to the product", not the person). ★ A stereotype you\'ve seen: their own example, with a detail and a consequence. Tasks 3 and 4 are locked until the Part 2 word.' });

// ── Part 2: under-representation and misrepresentation (Tasks 3–4, ★ Fix the line-up, ★ Photoshop) ──
// Concrete first: real products that left people out, before the word.
K.info({ title: 'Who were these made for?', standfirst: 'Two everyday products. Who could find themselves in them, and who couldn\'t?',
  points: [['Crayons', 'Crayola\'s crayon called "flesh" was one pale pink. In 1962 it was renamed "peach".'],
    ['Plasters', 'Most "skin colour" plasters matched pale skin only. Band-Aid made a range for darker skin in 2020.'],
    ['So…', 'Who was missing? How would it feel to be left out of something called "skin colour"?']],
  notes: 'One per click. Ask: who were these made for? Who was missing? The products didn\'t say anything bad about anyone; they just left most people out. Media products do the same: next slide, the word for it.' });

const sUnder = K.keyTerm({ term: 'Under-representation', say: 'UN-der rep-ri-zen-TAY-shun',
  definition: 'Shown too little: a group left out, or shown much less than in real life.',
  example: 'Marvel\'s first 17 films (2008–2017) all had a white man in the lead. Black Panther (2018) was the first with a Black lead, and Captain Marvel (2019) the first led by a woman.',
  img: img('black_panther_2018.jpg'), imgLabel: 'Black Panther (2018) poster · Marvel Studios',
  notes: 'Teacher Guide B1: under-representation (the MTP names it for this lesson). Example on click. Ask: who was in those films, just not in the lead? (women and Black characters were sidekicks and helpers, from 5.1) Under-representation is about who is missing, or how rarely they get the big parts. Task 3 sorts it from stereotypes and misrepresentation; Task 4 uses the word.' });
K.isys(sUnder, { term: 'Under-representation', fact: 'shown too little', check: 'What do we call it when a group is shown too little?', reverse: 'What does under-representation mean?',
  say: 'Under-representation is when a group is shown too little, or left out.' });

K.keyTerm({ term: 'Misrepresentation', say: 'MISS-rep-ri-zen-TAY-shun',
  definition: 'Shown in a false or twisted way: people, places, issues or events shown as something they are not.',
  example: 'The Lion King (1994) shows hyenas as stupid, cowardly scavengers. Real spotted hyenas are clever and hunt most of their own food. Scientists who study them complained.',
  img: img('the_lion_king_1994.jpg'), imgLabel: 'The Lion King (1994) poster · Walt Disney Feature Animation',
  notes: 'Teacher Guide B1: misrepresentation. Example on click. The difference from under-representation: there, a group is missing; here, it is there but shown wrongly. The difference from a stereotype: a stereotype is a simple idea repeated about a whole group; a misrepresentation is shown as false, often by one product. They can overlap: ask which fits best.' });

K.choice({ title: 'Which kind is it?', question: 'A newspaper headline says a whole school "rioted". The video shows two pupils arguing at the gate. Which is it?',
  options: ['Stereotype', 'Misrepresentation', 'Under-representation'], answer: 'B',
  notes: 'Answer B: the event is shown as something it wasn\'t (two pupils, not a riot). A is the slip: no whole group is shown the same way again and again; this is one false story. C: nobody is missing. Task 3 has nine real cases like this.' });

K.task({ title: 'Who gets shown?', mins: 20, unlock: 'emoji', where: WHERE,
  steps: ['Task 3 · Stereotyped, left out or shown wrongly? Nine real cases, three in each box.',
    'Task 4 · In and out: FIFA 23\'s two covers. One box for each word.',
    'Finished? ★ Fix the line-up, or ★ Photoshop: who was left out?'],
  criteria: ['Missing or hardly there = under-representation', 'Shown as something it isn\'t = misrepresentation', 'Every Task 4 box uses its word'],
  notes: 'Unlock word EMOJI opens Tasks 3, 4, ★ Fix the line-up and ★ Photoshop. Teacher mode or "outwood" opens every part. Task 3: three cards per box; a wrong check costs 10 s. Each card says what the product did, never which kind it is. Task 4 is evidence for Classroom: each box must use its word (represents, under-represented, stereotype, misrepresented, audience). It is the MTP\'s make: what one cover includes and leaves out.' });

// Made by make_leftout_example.py on a different cover from the students' FIFA 23, so there is nothing to trace.
K.annotate({ title: 'Before and after', pillar: 'info', img: img('leftout_example_pair.jpg'),
  imgLabel: 'Match of the Day magazine · BBC / Immediate Media, with a woman from the Photo Bank added',
  marks: [{ at: [0.175, 0.39], label: 'Before', note: 'Every footballer on the cover is a man' },
    { at: [0.475, 0.86], label: 'After', note: 'A woman at the front, like a cover star' },
    { at: [0.75, 0.24], label: 'The edge', note: 'Clean round every curl: Select and Mask' }],
  prompt: 'Who was left out, and what does the cover say now?',
  notes: 'One marker per click. Made for this lesson on a different cover from theirs (they use FIFA 23 or their FIZZIKAL cover), so there is nothing to trace. Point at the close-up: Select › Subject on its own leaves grey wall caught in the curls; the Refine Edge Brush in Select and Mask clears it, and Output To: Layer Mask keeps the original photo safe underneath. Ask: who reads Match of the Day magazine? (8–14-year-olds, boys and girls) So who is left out of this cover, and what might a girl reading it think?' });

K.task({ title: '★ Photoshop: who was left out?', mins: 15, where: 'Hub › Lesson 5.2 › ★ Photoshop  ·  Drive › Images: fifa_23_standard.jpg',
  steps: ['File › Open fifa_23_standard.jpg (or your FIZZIKAL cover).',
    'Place Embedded… a person who was left out. Right-click › Rasterize Layer, then Select › Subject.',
    'New: Select › Select and Mask… Paint the Refine Edge Brush round the hair. Output To: Layer Mask. OK.',
    'Ctrl+T to size, name the layer. Export As… JPG, screenshot the Layers panel, upload both.'],
  criteria: ['Clean edges, even round hair', 'A layer mask, not erased pixels', 'The layer named', 'JPG + Layers screenshot on Classroom'],
  notes: 'The week\'s optional Photoshop filler for early finishers (skill: Select and Mask with the Refine Edge Brush; the Object Selection tool and layer mask were met in 3.2, Place Embedded in 4.2). Demo in two minutes on a photo with loose hair: Select › Subject, then Select and Mask, brush the hair, Output To Layer Mask. The steps and two short questions are on the page. Photopea at home: Select › Refine Edge does the same job.' });

K.plenary({ lesson: LESSON, task: 'Pick a cover, poster or advert you know. Who does it show, and who is left out or shown wrongly?',
  starter: '"___ represents ___ as ___. ___ are under-represented because ___."',
  notes: 'Exit ticket. Listen for a representation described as a choice, and a named group left out. Push: is anyone misrepresented, or just missing? Is that a stereotype? 5.3 next: positive and negative representations, and how a product positions us.' });

K.write(OUT);
