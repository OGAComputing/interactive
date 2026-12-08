// Y10 BTEC Component 1 — Lesson 5.1 Who's Telling It? (spec B1: narrative; point of view, characterisation and
// character functions, themes, setting, mode of address).
// Hub page: Y10/Component_1/L5.1_Whos_Telling_It/.
// The deck follows the page's two parts: characters (Warm-up hero/villain/helper/mentor, Task 1 map The Wild Robot,
// Task 2 STEAL the clues, ★ STEAL a character), then point of view, theme, setting and mode of address (Task 3
// formal ↔ informal, Task 4 narrative cards, Task 5 use the words, ★ One story, three voices; unlock word ADDRESS).
// Hero, villain, helper and mentor are plain words: the spec only says "character functions". STEAL is the Teacher
// Guide's acronym (named in the MTP). "Privileged spectator" is Teacher Guide only, so it is never named.
// The page's own answers are not worked through here: the deck teaches on other products (Harry Potter, How to Train
// Your Dragon, Shrek, Beetlejuice Beetlejuice, Five Nights at Freddy's, Mario Kart World, Animal Crossing, Horrible
// Histories), so Task 2's clues, Task 3's seven voices and Task 4's Subnautica and Blue Planet II stay unanswered.
// The Wild Robot: a trailer clip before Task 1, so students who haven't seen it know the characters (Nick, 2026-11-30).
//
//   node build_L5.1.cjs   → L5.1_Whos_Telling_It.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L5.1_Whos_Telling_It.pptx');
const K = createDeck({ lesson: '5.1', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 5.1: Who\'s Telling It?' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'Who is in a story, who tells it, and how does it talk to us?';
const WHERE = 'Hub › Year 10 › Lesson 5.1 › Who\'s Telling It?';

// Clips (Y10/media.md). The Wild Robot trailer is still to be cut by Nick (90 s at most) and uploaded with /add-clip.
const WILD_CLIP = '1uohb74s8Twd51wS4-0ZfKgcM-22imxiZ';   // "The Wild Robot - Trailer.mp4" (1:15), cut from Universal's Official and Final Trailers

// Recap: four earlier lessons, one question each: 4.3 and 4.1 (recent), 3.2 and 1.2 (a while ago).
// Four options each, all real terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 4.3', q: 'Inside Out 2 (2024) ends with Riley happy and nothing left to sort out. Which term?', options: ['open ending', 'closed ending', 'circular', 'multi-strand'], a: 'Closed ending: the story is finished' },
  { tag: 'Lesson 4.1', q: 'A horror poster: a dark house, a full moon, a bloody knife. Which term?', options: ['genre', 'iconography', 'conventions', 'sector'], a: 'Iconography: the things we can see that signal the genre' },
  { tag: 'Lesson 3.2', q: 'You watch I\'m a Celebrity to chat about it at school. Which need?', options: ['information', 'escapism', 'personal identity', 'social interaction'], a: 'Social interaction: it gives you something to share with others' },
  { tag: 'Lesson 1.2', q: 'A photo of an empty street in the rain seems lonely. Which term?', options: ['denotation', 'connotation', 'anchorage', 'polysemy'], a: 'Connotation: the idea a picture suggests' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 4.3, Q2 at 4.1, Q3 at 3.2 and Q4 at 1.2, so two come from a while ago. Each has four options; no notes.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: nothing is left unsolved, so it is closed (open would leave us asking what happens next). Q2: the objects we can see are iconography; conventions are everything we expect from the genre, including the story. Q3: talking about it with others is social interaction; escapism would be watching to forget your own worries. Q4: what is actually in the photo (a street, rain) is the denotation; the lonely feeling it suggests is the connotation.' });

K.titleSlide({ coverLine: 'Who\'s Telling It?', issueLine: 'Lesson 5.1  ·  Y10 BTEC Creative Media',
  standfirst: 'A robot raises a baby goose on a wild island. Who is the hero, who is in her way, and who is telling the story?', puff: 'Lesson 5.1',
  img: img('the_wild_robot_2024.jpg'), imgLabel: 'The Wild Robot (2024) poster · DreamWorks Animation / Universal Pictures',
  notes: 'Cover: The Wild Robot, the film in Task 1. Two parts today: the characters in a story and the jobs they do, then who tells it, what it is about, where it happens and how it talks to us. All of it is narrative, spec B1, like story and plot last lesson.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. Last lesson was story, plot and structure; today is the rest of narrative.' });

// ── Part 1: characters (Warm-up, Task 1, Task 2, ★ STEAL a character) ──
// Concrete first (README 2026-11-17): a story students have lived (a cup final) before the words.
K.info({ title: 'Every story needs a team', standfirst: 'Tell the story of a cup final. Who has to be in it?',
  points: [['The one we follow', 'The striker who wants to score the winner.'],
    ['The one in the way', 'The other team\'s defender, who stops every shot.'],
    ['The one who helps', 'The teammate who passes her the ball.'],
    ['The one who teaches', 'The coach, who showed her how to shoot.']],
  notes: 'One per click. Ask first: who would your story be about? Then: who makes it hard for her? who helps? who taught her? Every story has people doing these four jobs. Next slide: the name for a character\'s job.' });

const sFunc = K.keyTerm({ term: 'Character function', say: 'KA-rik-ter FUNK-shun',
  definition: 'A character\'s job in the story. Four jobs: the hero we follow, the villain in the way, the helper, and the mentor who teaches.',
  example: 'Harry Potter and the Philosopher\'s Stone (2001): Harry is the hero, Voldemort the villain, Ron and Hermione the helpers, and Dumbledore the mentor.',
  img: img('harry_potter_philosophers_stone_2001.jpg'), imgLabel: 'Harry Potter and the Philosopher\'s Stone (2001) poster · Warner Bros.',
  notes: 'Spec B1: characterisation, character functions. Example on click. Map the cup final onto the four jobs: striker = hero, defender = villain, teammate = helper, coach = mentor. A character can have more than one job, or change job over a film: go by what they do to the hero\'s goal.' });
K.isys(sFunc, { term: 'Character function', fact: 'a character\'s job', check: 'What do we call a character\'s job in a story?', reverse: 'What is a character function?',
  say: 'A character function is a character\'s job in the story: hero, villain, helper or mentor.' });

K.choice({ title: "What is Gobber's job?", question: 'How to Train Your Dragon (2025): Gobber runs dragon training, and teaches Hiccup how to face a dragon. What is Gobber\'s function?',
  options: ['Hero', 'Villain', 'Helper', 'Mentor'], answer: 'D',
  notes: 'Answer D: he teaches the hero a skill, so he is the mentor. C is the slip: a helper goes along with the hero and helps; a mentor teaches or advises. Hiccup is the hero; Toothless, the dragon who flies with him, is the helper.' });

const sChar = K.keyTerm({ term: 'Characterisation', say: 'KA-rik-ter-eye-ZAY-shun',
  definition: 'How a product shows us what a character is like. Look for five clues, STEAL: Speech, Thoughts, Effect on others, Actions, Looks.',
  example: 'Shrek (2001): huge, green and scruffy (Looks). The villagers run at him with pitchforks (Effect on others). He still rescues Princess Fiona (Actions).',
  img: img('shrek_2001.jpg'), imgLabel: 'Shrek (2001) key art · DreamWorks',
  notes: 'Spec B1: characterisation (direct and indirect; STEAL is from Pearson\'s Teacher Guide). Example on click. Ask: what does each clue tell us? Looks say "scary ogre"; the villagers think so too; but his actions show he is kinder than he looks. Thoughts: we only get them when a character narrates or talks to themselves, so films often leave them out. Task 2 asks which STEAL clue each sentence is.' });

K.choice({ title: 'Which STEAL clue?', question: 'Beetlejuice Beetlejuice (2024): Beetlejuice wears a black-and-white striped suit, and his hair is wild and green. Which STEAL clue is that?',
  options: ['Speech', 'Looks', 'Actions', 'Effect on others'], answer: 'B',
  notes: 'Answer B: what he looks like. C is the slip: actions are what he does, not what he wears. Ask: what do the stripes and the green hair tell us about him? (messy, wild, not to be trusted)' });

K.clip({ title: 'Meet The Wild Robot', from: '0:00', to: 'end', where: 'Click to play · official trailer', video: WILD_CLIP,
  img: img('the_wild_robot_2024.jpg'), imgLabel: 'The Wild Robot (2024) · DreamWorks Animation / Universal Pictures',
  questions: ['The robot is called Roz. What becomes her goal?', 'Who comes to take Roz away, and what does she say back?'],
  notes: 'Drive clip "The Wild Robot - Trailer.mp4" (1:15, Y10/media.md), cut from Universal\'s Official Trailer and Final Trailer. 0:00–0:23 the robot switches on in her crate on the shore while otters peer in. 0:23–1:06 a gosling hatches and thinks she is his mum; "I do not have the programming to be a mother"; an opossum mum tells her what babies need; "I will protect him"; a fox joins them by the fire. 1:06–1:15 robots from the company that made her come for her: "You are ordered to return home." "I am already home." The trailer never says her name, so tell the class: the robot is called Roz. Q1: to raise the gosling and keep him alive. Q2: the robots (their leader is Vontra); she says she is already home. Before Task 1, so everyone knows the characters; don\'t sort them as a class.' });

K.task({ title: 'Map the characters', mins: 15, where: WHERE,
  steps: ['The page opens on the Warm-up: hero, villain, helper or mentor? The meanings are open.',
    'Task 1 · Map the characters: The Wild Robot\'s six characters into the four jobs.',
    'Task 2 · STEAL the clues: which kind of clue is each one?',
    'Finished? ★ STEAL a character. Tasks 3, 4 and 5 open later.'],
  criteria: ['Ask: what does this character do to Roz\'s goal?', 'Go by what they end up doing', 'Actions = what they do; Effect = how others react'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: the number on each box says how many cards it takes; a character can change (Fink first wants to eat the gosling). Task 2: five clues, one per STEAL letter; Thoughts comes from Diary of a Wimpy Kid, because The Wild Robot never lets us hear a character think. ★ STEAL a character: two clues and a function for a character of their own. Tasks 3–5 are locked until the Part 2 word.' });

K.info({ title: 'The Wild Robot: who does which job?', standfirst: 'Go by what each character does to Roz\'s goal: raising the gosling.',
  points: [['Hero', 'Roz: the story follows her, and her goal.'],
    ['Villain', 'Vontra: sent to capture Roz and take her away.'],
    ['Helpers', 'Fink, and in the end the island\'s animals.'],
    ['Mentors', 'Pinktail (how to be a parent) and Thunderbolt (how to fly).']],
  img: img('the_wild_robot_2024.jpg'), imgLabel: 'The Wild Robot (2024) poster · DreamWorks Animation / Universal Pictures',
  notes: 'One per click, as the feedback for Task 1. Ask before each: who did you put here, and why? Fink is the one most students argue about: he starts by wanting to eat the gosling, but what he ends up doing is helping.' });

// ── Part 2: point of view, theme, setting, mode of address (Tasks 3–5, ★ One story, three voices) ──
// Concrete first: one goal told three ways, before the words.
K.info({ title: 'Same goal, three voices', standfirst: 'One goal in a cup final. Three ways you might hear about it.',
  points: [['Your mate\'s voice note', '"I was THERE! I saw it go in!"'],
    ['The TV commentator', '"She shoots… and she scores!"'],
    ['The club\'s post', '"This one\'s for YOU, fans!"'],
    ['So…', 'Who is telling it? And how do they talk to you?']],
  img: img('lionesses_front_pages_2025.jpg'), imgLabel: 'Front pages after the Lionesses\' Euro 2025 win',
  notes: 'One per click. Ask after each: who is telling it? (someone who was there, saying "I"; someone watching from outside; the club, talking to you). Then: which sounds most like a mate? which most serious? Those two questions are today\'s two words: point of view and mode of address.' });

const sPov = K.keyTerm({ term: 'Point of view', say: 'POYNT ov VYOO',
  definition: 'Who tells it. First person: told by a character, as "I": we see through their eyes. Third person: told from outside, by a narrator or a camera that watches.',
  example: 'The Five Nights at Freddy\'s games are first person: we see the office through the guard\'s eyes. Mario Kart World is third person: we watch Mario from behind.',
  img: img('five_nights_at_freddys_2023.jpg'), imgLabel: 'Five Nights at Freddy\'s (2023) poster · Universal / Blumhouse',
  notes: 'Spec B1: point of view (POV). Example on click. The voice note was first person ("I was there"); the commentator was third person (watching from outside). Ask: in a first-person game, can you see your own face? (no) Task 4 asks for the point of view of a game and a TV series.' });
K.isys(sPov, { term: 'Point of view', fact: 'who tells it', check: 'What do we call who tells a story?', reverse: 'What does point of view tell us?',
  say: 'Point of view is who tells it: a character, as "I", or someone outside the story.' });

K.compare({ title: 'Theme and setting',
  a: { name: 'The Wild Robot (2024)', img: img('the_wild_robot_2024.jpg'), imgLabel: 'The Wild Robot (2024) poster · DreamWorks / Universal' },
  b: { name: 'Animal Crossing: New Horizons', img: img('animal_crossing_nh.jpg'), imgLabel: 'Animal Crossing: New Horizons · Nintendo' },
  rows: [['', 'Film', 'Game'],
    ['Theme: the big idea underneath', 'Being a family, even when you\'re different', 'Starting a new life, together'],
    ['Setting: where and when', 'A wild island, where no people live', 'An island you build, in real time: night in the game when it\'s night for you']],
  notes: 'One row per click. Theme: what it is about underneath, the idea that keeps coming back (spec examples: dystopia in sci-fi, identity in music magazines). Setting: where and when it happens, and it changes how characters act (on a wild island, Roz has to learn to survive). Both are islands: same kind of place, different big ideas.' });

const sMode = K.keyTerm({ term: 'Mode of address', say: 'MODE ov a-DRESS',
  definition: 'How it talks: how a product speaks to its audience. Formal (serious, full sentences) or informal (chatty, jokes). Direct address talks straight to "you".',
  example: 'Horrible Histories: the presenters look into the camera, joke and say "you": informal, with direct address. It makes history feel like a laugh with friends.',
  img: img('horrible_histories_clip.jpg'), imgLabel: 'Horrible Histories · Lion Television / BBC',
  notes: 'Spec B1: mode of address (formal TV news, the direct address of a magazine cover, the informal address of a game). Example on click. Back to the goal: the commentator is fairly formal, the voice note very informal, the club\'s post uses direct address ("YOU"). Mode of address builds a relationship with the audience: a friend, a teacher, an expert. Task 3 puts seven real products on a line from formal to informal.' });
K.isys(sMode, { term: 'Mode of address', fact: 'how it talks', check: 'What do we call how a product talks to its audience?', reverse: 'What does mode of address mean?',
  say: 'Mode of address is how it talks: formal or informal, and whether it talks straight to you.' });

K.choice({ title: 'The YouTuber', question: 'A YouTuber looks straight into the camera and says: "You won\'t believe what happens next!" Which is this?',
  options: ['Third person', 'Setting', 'Theme', 'Direct address'], answer: 'D',
  notes: 'Answer D: talking straight to "you", into the camera. A is the slip: the YouTuber is in the video, talking to us, not a narrator outside it. B and C are what and where, not how it talks.' });

K.task({ title: 'Who\'s telling it?', mins: 20, unlock: 'address', where: WHERE,
  steps: ['Task 3 · Formal or informal? Seven real products on a line, then explain the two ends.',
    'Task 4 · Narrative card: point of view, theme, setting and mode of address for a game and a TV series.',
    'Task 5 · Use the words, on a film, show or game you know.',
    'Finished? ★ One story, three voices.'],
  criteria: ['Read the evidence: it holds every answer', 'Some voices sit in the middle', 'Task 5 uses the words in each box'],
  notes: 'Unlock word ADDRESS opens Tasks 3, 4, 5 and ★ One story, three voices. Teacher mode or "outwood" opens every part. Task 3: clear cases take an end zone and its neighbour; Newsround, Empire and Duolingo sit in the middle. Task 4: both products are set in the ocean, so the setting needs careful reading. Task 5 is evidence for Classroom: each box must use its words (a function and a STEAL clue; point of view; theme and setting; mode of address).' });

K.plenary({ lesson: LESSON, task: 'Pick a film, show or game. Who is its hero, who tells it, and how does it talk to its audience?',
  starter: '"In ___, the hero is ___. It is told in the ___ person, and its mode of address is ___ because ___."',
  notes: 'Exit ticket. Listen for a character function, first or third person with a reason, and formal or informal with a reason. Push: why would a game for teenagers choose an informal mode of address? (to feel like a friend, not a teacher)' });

K.write(OUT);
