// Y10 BTEC Component 1 — Lesson 5.3 How Are We Positioned? (spec B1: representation; audience positioning and
// perspective; audience identification; positive and negative representations).
// Hub page: Y10/Component_1/L5.3_How_Are_We_Positioned/.
// The deck follows the page's two parts: perspective, positioning and identification (Warm-up on their side, or not?,
// Task 1 whose side are we on?, Task 2 Cruella then and now, ★ Flip the story), then positive and negative
// representations (Task 3 teachers on screen, Task 4 one group, two representations, ★ A group you know; unlock word
// CHALK). Week 5's single, about 60 minutes.
// The page's own examples (The Bad Guys, Stray, Kitchener, Planet Earth II, Inside Out 2, Cruella, the seven teachers,
// Grampa and Carl) are not worked through here, so no slide gives a task's answer away. Worked models: The Wizard of Oz
// and Wicked (perspective), Despicable Me (positioning), How to Train Your Dragon (identification), and London in
// Paddington and EastEnders (one place, a positive and a negative representation).
//
//   node build_L5.3.cjs   → L5.3_How_Are_We_Positioned.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L5.3_How_Are_We_Positioned.pptx');
const K = createDeck({ lesson: '5.3', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 5.3: How Are We Positioned?' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'How do media products put us on somebody\'s side?';
const WHERE = 'Hub › Year 10 › Lesson 5.3 › How Are We Positioned?';

// Recap: four earlier lessons, one question each: 5.2 and 4.3 (recent), 3.3 and 2.1 (a while ago).
// Four options each, all terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 5.2', q: 'Mario Kart 64 (1996) has eight racers. Princess Peach is the only woman. Which term fits best?', options: ['misrepresentation', 'stereotype', 'under-representation', 'consequence'], a: 'Under-representation: women are there, but shown too little' },
  { tag: 'Lesson 4.3', q: 'One episode of Casualty cuts between a wedding, a car crash and a doctor\'s secret. Which term?', options: ['multi-strand', 'circular', 'interactive', 'inverted pyramid'], a: 'Multi-strand: several storylines at once' },
  { tag: 'Lesson 3.3', q: 'Ella sees a burger advert: "It looks tasty, but it\'s never that big in real life." Which reading?', options: ['preferred', 'oppositional', 'passive', 'negotiated'], a: 'Negotiated: she accepts some of it, but not all' },
  { tag: 'Lesson 2.1', q: 'You use a BBC report to find out how many people watch Strictly. What kind of research?', options: ['primary', 'secondary', 'a research log', 'a reference'], a: 'Secondary: the BBC collected it, not you' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 5.2, Q2 at 4.3, Q3 at 3.3 and Q4 at 2.1, so two come from a while ago. Each has four options; no notes.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: one woman out of eight is too few, so under-representation; nothing false is shown about her, so it isn\'t misrepresentation. Q2: several storylines, cut between. Q3: "tasty, but…" accepts part and questions part, so negotiated; oppositional would reject the advert. Q4: somebody else collected the numbers, so secondary.' });

K.titleSlide({ coverLine: 'How Are We Positioned?', issueLine: 'Lesson 5.3  ·  Y10 BTEC Creative Media',
  standfirst: 'One villain, two films, sixty years apart. Do we feel the same about her in both?', puff: 'Lesson 5.3',
  img: img('cruella_2021.jpg'), imgLabel: 'Cruella (2021) poster · Walt Disney Pictures',
  notes: 'Cover: Cruella, the character in Task 2. Two parts today: how products put us on a side, then how they show people in a good or a bad light. This finishes representation (spec B1).' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. Last lesson: who gets shown. Today: how we are made to feel about them.' });

// ── Part 1: perspective, positioning and identification (Warm-up, Task 1, Task 2, ★ Flip the story) ──
// Concrete first (README 2026-11-17): an argument at home, before the words.
K.info({ title: 'Who broke the TV?', standfirst: 'One broken TV. Two people tell Mum what happened.',
  points: [['You', '"I was just sitting there, and he threw a ball at me!"'],
    ['Your brother', '"My ball was hidden for a week! I was only getting it back."'],
    ['So…', 'Whose side is Mum on? It depends whose story she hears.']],
  notes: 'One per click. After the first, ask: whose side are you on? After the second: has anyone changed their mind? Nothing about the TV changed, only who told the story. Media products do this on purpose. Next slide: the word for whose view we get.' });

K.keyTerm({ term: 'Perspective', say: 'per-SPEK-tiv',
  definition: 'Whose view we get: the person whose eyes we see the story through.',
  example: 'The Wizard of Oz (1939) follows Dorothy, so we meet a wicked witch. Wicked (2024) follows Elphaba, the same witch, so we see how people treated her first.',
  img: img('wicked_2024.jpg'), imgLabel: 'Wicked (2024) poster · Universal Pictures',
  notes: 'Spec B1: audience positioning and perspective. Example on click. Students know Wicked from 4.3. Same witch, different perspective. How is it different from point of view (5.1)? Point of view is who tells it (first or third person); perspective is whose view of events we get, even when nobody is narrating.' });

const sPos = K.keyTerm({ term: 'Positioning', say: 'puh-ZISH-un-ing',
  definition: 'Whose side we\'re on: how a product makes us feel for or against someone.',
  example: 'In Despicable Me (2010), Gru plans to steal the Moon. But we go home with him, see his dreams and watch him look after three girls, so we want him to win.',
  img: img('despicable_me_2010.jpg'), imgLabel: 'Despicable Me (2010) poster · Illumination',
  notes: 'Spec B1: audience positioning. Example on click. Gru is a criminal, so why do we like him? Because of what the film chose to show us. Perspective is whose view we get; positioning is the side it puts us on. Careful: positioning has nothing to do with where someone stands in the picture (a slip in Task 2).' });
K.isys(sPos, { term: 'Positioning', fact: 'whose side we\'re on', check: 'What is the word for whose side we\'re on?', reverse: 'What does positioning tell us?',
  say: 'Positioning is whose side we\'re on when we watch, read or play.' });

K.info({ title: 'Four ways to put us on a side', standfirst: 'Look for these in any product. Gru gets the first three.',
  points: [['Who do we follow?', 'We go home with Gru, not with his rival, Vector.'],
    ['Whose eyes do we see through?', 'We see Vector the way Gru does: smug and annoying.'],
    ['Whose feelings do we know?', 'We see him as a boy, dreaming of going to the Moon.'],
    ['Who talks to us?', 'Nobody here, but YouTubers do it all the time: "Hey guys!"']],
  notes: 'One per click. These are the four questions in Task 1\'s help panel. Ask after each: what if the film had followed Vector instead? Any one of the four can put us on a side; most products use several.' });

const sIdent = K.keyTerm({ term: 'Identification', say: 'eye-den-tif-ih-KAY-shun',
  definition: 'Seeing yourself in someone: "That\'s just like me."',
  example: 'In How to Train Your Dragon (2025), Hiccup is the odd one out among the Vikings. Anyone who has felt left out might identify with him.',
  img: img('how_to_train_your_dragon_2025.jpg'), imgLabel: 'How to Train Your Dragon (2025) poster · Universal Pictures',
  notes: 'Spec B1: audience identification. Example on click. Nobody in the room is a Viking, but plenty have felt left out: we identify with feelings and situations, not only with people who look like us. Careful: identifying with someone doesn\'t mean recognising who they are (another slip in Task 2).' });
K.isys(sIdent, { term: 'Identification', fact: 'seeing yourself in someone',
  say: 'Identification is seeing yourself in someone on screen or on the page.' });

K.choice({ title: 'Which word fits?', question: 'In Turning Red, Mei\'s mum embarrasses her in front of her friends. Josh thinks, "My mum does that to me!" Which is it?',
  options: ['Identification', 'Positioning', 'Perspective'], answer: 'A',
  notes: 'Answer A: Josh sees himself in Mei. B would be about whose side the film puts him on, and C about whose view he gets (Mei\'s). All three are happening in the film, but what Josh says is identification.' });

K.task({ title: 'Whose side are we on?', mins: 15, where: WHERE,
  steps: ['The page opens on the Warm-up: on their side, or not? What to look for is open.',
    'Task 1 · Whose side are we on? Four real products, then two questions on identification.',
    'Task 2 · Cruella, then and now: three lines in Priya\'s notes have a slip. Click a line to change it.',
    'Finished? ★ Flip the story. Tasks 3 and 4 open later.'],
  criteria: ['Perspective = whose view we get', 'Positioning = whose side we\'re on', 'Identification = seeing yourself in someone'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: a wrong check costs 10 s. Task 2: every line opens a menu, so opening one gives nothing away; changing a right line is marked wrong. ★ Flip the story: retell an opening from the villain\'s perspective. Tasks 3 and 4 are locked until the Part 2 word.' });

// ── Part 2: positive and negative representations (Task 3, Task 4, ★ A group you know) ──
// Concrete first: two true headlines about one school, before the words.
K.info({ title: 'Two headlines, one school', standfirst: 'Both stories are true. Both are about the same pupils.',
  points: [['Monday', '"Pupils raise £2,000 for local food bank"'],
    ['Tuesday', '"Noisy pupils block pavement after school"'],
    ['So…', 'What would a stranger think of the school if they only read Monday\'s? Only Tuesday\'s?']],
  notes: 'One per click. The headlines are made up. Neither is false, so neither is a misrepresentation (5.2): each chooses what to show. Next: the words for showing people in a good or a bad light.' });

const sGood = K.keyTerm({ term: 'Positive representation', say: 'POZ-uh-tiv',
  definition: 'In a good light: the product makes the person, group or place look good.',
  example: 'The Paddington films show London as colourful and friendly: the Browns take in a bear they have never met, and the neighbours help him.',
  img: img('paddington_in_peru.jpg'), imgLabel: 'Paddington in Peru (2024) poster · StudioCanal',
  notes: 'Spec B1: positive and negative representations. Example on click. Places are represented too, not just people. Ask: what do the films leave out about London? Keep London in mind for the next slide.' });
K.isys(sGood, { term: 'Positive representation', fact: 'in a good light', check: 'What do we call it when someone is shown in a good light?', reverse: 'How does a positive representation show someone?',
  say: 'A positive representation shows someone in a good light.' });

K.keyTerm({ term: 'Negative representation', say: 'NEG-uh-tiv',
  definition: 'In a bad light: the product makes the person, group or place look bad.',
  example: 'EastEnders shows London too, but as a place of rows, secrets and crime, where a happy day never lasts.',
  img: img('eastenders.jpg'), imgLabel: 'EastEnders (1985–) poster · BBC',
  notes: 'Example on click. One city, two representations. Neither is the whole truth. Some are mixed: EastEnders also shows neighbours helping each other, so ask where they would place it on a line from positive to negative. Task 3 is that line, with seven screen teachers.' });

K.choice({ title: 'Good light or bad light?', question: 'Horrid Henry shows his little brother, Perfect Peter, as a whining tell-tale. Which is it?',
  options: ['Positive representation', 'Negative representation', 'Under-representation'], answer: 'B',
  notes: 'Answer B: Peter is made to look bad. A is the slip for anyone who goes by the name "Perfect". C: he is in almost every story, so he isn\'t left out. Follow-up: whose perspective do we get? (Henry\'s, which is why Peter looks so annoying.)' });

K.modelAnswer({ title: 'What a good comparison sounds like', question: 'How do Paddington and EastEnders represent London?', key: ['Representation', 'Evidence', 'Effect'],
  parts: [['Representation', 'Paddington gives a positive representation of London, but EastEnders gives a negative one.'],
    ['Evidence', 'In Paddington the neighbours help a bear they have never met. In EastEnders they argue and keep secrets.'],
    ['Effect', 'We get Paddington\'s perspective, which positions us on the side of the kind Londoners who help him.']],
  notes: 'Read it once, then ask students to find the four words from today (positive, negative, perspective, positions). Task 4 does the same with two older men. Moderators reward links between how something is shown and its effect on the audience, not a list of features.' });

K.task({ title: 'Good light, bad light', mins: 18, unlock: 'chalk', where: WHERE,
  steps: ['Task 3 · Teachers on screen: place seven teachers on the line, then say why.',
    'Task 4 · One group, two representations: Grampa Simpson and Carl from Up.',
    'Finished? ★ A group you know.'],
  criteria: ['Good and bad together = nearer the middle', 'Every Task 4 box uses its word', 'Give a detail from the product'],
  notes: 'Unlock word CHALK opens Tasks 3 and 4 and ★ A group you know. Teacher mode or "outwood" opens every part. Task 3: a wrong place costs 10 s; middle cards accept a range. Task 4 is evidence for Classroom: five short boxes, and a summary of both characters is on the page for anyone who hasn\'t seen them. Short of time? Do the first three boxes in class. Up begins with Carl losing his wife: have a quiet word first with anyone recently bereaved.' });

K.plenary({ lesson: LESSON, task: 'Pick a film, show or game you know. Whose side does it put you on, and how?',
  starter: '"___ positions us on ___\'s side, because we ___."',
  notes: 'Exit ticket. Listen for a how: who we follow, whose eyes, whose feelings, who talks to us. Push: who might identify with them? Is anyone shown in a bad light because of it? 6.1 next: how the camera does this.' });

K.write(OUT);
