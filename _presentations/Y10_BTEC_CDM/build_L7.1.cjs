// Y10 BTEC Component 1 — Lesson 7.1 Interactive Products (spec B2: interactive features, user interface, usability and
// playability, game mise en scène (3D environments, sprites and character models, interactive objects, textures,
// lighting schemes) and sound design (soundtrack, sound effects, sounds triggered by game events)).
// Hub page: Y10/Component_1/L7.1_Interactive_Products/.
// The deck follows the page's three parts: the three headings and the parts of a screen (Warm-up sort, Task 1 Read the
// screen on Spotify and YouTube, ★ My app), the five parts of usability and playability (Task 2 Who can play?, ★ Make it
// fairer; unlock word JOYSTICK), then the look and sound of a game world (Task 3 Fix Sami's Untitled Goose Game notes,
// Task 4 Critique a game, ★ Then and now; unlock word HONK).
// The page's own examples stay unanswered (Spotify, YouTube, Wordle, Tetris, Netflix, Mario Kart World's drift, Brawl Ball,
// Forza Horizon 5, the Goose Game notes, Pac-Man). Worked models: BBC Sport's home page, Plants vs. Zombies, Mario Kart
// World's auto-accelerate, Stardew Valley and Zelda: Tears of the Kingdom, Subnautica, Stray and Animal Crossing, Splatoon 3.
// The Untitled Goose Game clip (Y10/media.md, its third and last lesson) plays before Task 3, with no answers given.
//
//   node build_L7.1.cjs   → L7.1_Interactive_Products.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L7.1_Interactive_Products.pptx');
const K = createDeck({ lesson: '7.1', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 7.1: Interactive Products' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'What makes an app or a game good to use and to play?';
const WHERE = 'Hub › Year 10 › Lesson 7.1 › Interactive Products';
const GOOSE = '1rFimJwPAKKw8UmELP_SNO4XNHzKaA_hk';   // Untitled Goose Game trailer, 0:44 (Y10/media.md)

// Recap: four earlier lessons, one question each: 6.3 and 6.1 (recent), 4.3 and 3.3 (a while ago).
// Four options each, all terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 6.3', q: 'A Christmas card in Photoshop: MERRY is spread out wide across the top. Which Character panel setting?', options: ['tracking', 'leading', 'filter', 'adjustment layer'], a: 'Tracking: Photoshop\'s name for letter spacing' },
  { tag: 'Lesson 6.1', q: 'A trailer cuts to just the villain\'s mouth as he whispers "Run." Which shot?', options: ['long shot', 'medium shot', 'close-up', 'extreme close-up'], a: 'Extreme close-up: one small part of the face' },
  { tag: 'Lesson 4.3', q: 'Across the Spider-Verse shows Gwen today, then a year earlier, when she lost her best friend. Which?', options: ['linear', 'non-linear', 'circular', 'multi-strand'], a: 'Non-linear: it jumps about in time' },
  { tag: 'Lesson 3.3', q: 'After a supermarket\'s Christmas advert, Tom says: "Lovely. It made me want to do our shop there." Which reading?', options: ['preferred', 'negotiated', 'oppositional', 'passive'], a: 'Preferred: he takes the message the makers wanted' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 6.3, Q2 at 6.1, Q3 at 4.3 and Q4 at 3.3, so two come from a while ago. Each has four options; no notes.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: tracking is letter spacing; leading is line height (the pair students mixed up in 6.3). Q2: only the mouth, so extreme close-up; a close-up shows the whole face. Q3: it jumps back in time, so non-linear; linear goes in order. Q4: Tom takes the advert the way its makers wanted, so preferred; negotiated would accept some of it and not the rest.' });

K.titleSlide({ coverLine: 'Interactive Products', issueLine: 'Lesson 7.1  ·  Y10 BTEC Creative Media',
  standfirst: 'You use apps and play games every day. What makes one easy to use, and fun to play?', puff: 'Lesson 7.1',
  img: img('zelda_totk_2023.jpg'), imgLabel: 'The Legend of Zelda: Tears of the Kingdom (2023) · Nintendo',
  notes: 'Cover: Zelda: Tears of the Kingdom, which comes back in Part 3 as a 3D game world. Three parts today: the parts of a screen, then who can play, then the look and sound of a game. Spec B2: interactive media products.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. 6.1–6.3 were film, TV and print. Today: the interactive sector, the apps, websites and games students use most.' });

// ── Part 1: the three headings and the parts of a screen (Warm-up, Task 1 Read the screen, ★ My app) ──
// Concrete first (README 2026-11-17): their own phone this morning, before the words.
K.turnTalk({ title: 'Your phone this morning', lead: 'Think of the first app you opened today.',
  prompt: 'What did you tap first, and why was it easy to find?',
  notes: 'Take three or four answers and write the apps on the board. Listen for three kinds of answer and sort them on the board, without naming them yet: things you went to (a map, a playlist, your streak), what the screen looked like (big button, red dot, bottom bar), and how easy it was (one tap, no menu). Those are the three headings on the next slide.' });

const sUi = K.info({ title: 'Three headings for any app or game',
  standfirst: 'What you can do in it, what the screen looks like, and how easy it is.',
  points: [['Interactive feature', 'A part of the product you can use or visit: an option menu, an image gallery, a navigation screen, levels.'],
    ['User interface (UI)', 'The screen you use: its buttons, graphics, layout and colour.'],
    ['Usability and playability', 'How easy it is to use or to play, and for whom.']],
  img: img('bbc_sport_home.png'), imgLabel: 'BBC Sport home page (2025) · BBC',
  notes: 'One per click: the same wording as the page\'s Warm-up, where the three definitions stay open. Point back to the board from the last slide: which answers go under which heading? Spec B2: interactive features, user interface, usability and playability. The picture is the worked model on the next slide.' });
K.isys(sUi, { term: 'User interface', fact: 'the screen you use', check: 'What do we call the screen you use?', reverse: 'What is a user interface?',
  say: 'A user interface is the screen you use.' });

K.annotate({ title: 'Worked model: BBC Sport', pillar: 'info', img: img('bbc_sport_home.png'), imgLabel: 'BBC Sport home page (2025) · BBC',
  marks: [{ at: [0.45, 0.1], label: 'Colour', note: 'Yellow: BBC Sport\'s own colour' },
    { at: [0.33, 0.2], label: 'Interactive feature', note: 'MOTD Predictor: a game you play' },
    { at: [0.97, 0.155], label: 'Option menu', note: '☰ More opens a list of every sport' },
    { at: [0.2, 0.52], label: 'Layout', note: 'The top story gets the biggest space' },
    { at: [0.98, 0.235], label: 'Interaction', note: 'You tap the ✕; the box goes away' }],
  prompt: 'Which part would you tap first?',
  notes: 'Worked model. One per click; ask "what is this part for?" before each note. Navigation: the row of sports (Football, Cricket, F1) takes you to a different part of the site, and ☰ More opens an option menu of every sport. Graphics: the photos on each story. A button: Sign in, blue so it stands out. Interaction means something you do that the product answers: a tap, a drag, a click. Task 1 asks for the same parts on Spotify and YouTube, so don\'t look at those here.' });

K.choice({ title: 'The map of your friends', question: 'Snapchat\'s Snap Map: open it to see where your friends are and what they\'re posting. Which heading?',
  options: ['User interface', 'Usability and playability', 'Interactive feature'], answer: 'C',
  notes: 'Answer C: it is a part of the app you can visit and use, like an image gallery or a navigation screen. A is how the screen looks (its buttons, graphics, layout, colour). B is how easy the app is to use. Ask: what would make Snap Map a UI point? (Talking about its colours or where its button sits.)' });

K.task({ title: 'Read the screen', mins: 15, where: WHERE,
  steps: ['The page opens on the Warm-up: sort six examples. The definitions are open.',
    'Task 1 · Read the screen: eight pins on Spotify and YouTube.',
    'Finished? ★ My app. Tasks 2–4 open later.'],
  criteria: ['Feature = something you can do or visit', 'UI = buttons, graphics, layout, colour', 'Click the exact part'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: pick a pin, then click the part of the screen; a wrong check costs 10 s. ★ My app: one thing its UI does well, one thing they would change. Tasks 2 to 4 are locked until the Part 2 and Part 3 words.' });

// ── Part 2: usability and playability (Task 2 Who can play?, ★ Make it fairer) ──
K.turnTalk({ title: 'Hand it to your gran', lead: 'Pick a game you are good at. Now imagine handing it to your gran, or a five-year-old cousin.',
  prompt: 'Where would they get stuck?',
  notes: 'Take answers and sort them on the board without naming the parts: "she wouldn\'t know which button" (controls), "he\'d get lost in the menus" (navigation), "they wouldn\'t know how to win" (rules), "too hard, too fast" (challenge), "she can\'t see the small writing" (accessibility). The next two slides name all five.' });

K.info({ title: 'Worked model: Plants vs. Zombies',
  standfirst: 'Usability and playability: how easy it is to use or to play. Four parts, in one game.',
  points: [['Navigation', 'How you find your way round. The main menu: Adventure, Mini-games, Puzzle.'],
    ['Controls', 'Which button does what. Click a seed packet, then a square of lawn to plant it.'],
    ['Rules', 'What you must do to win. Stop the zombies reaching your house.'],
    ['Challenge', 'How hard it is, and how it gets harder. Tougher zombies come: a cone hat, then a bucket.']],
  img: img('plants_vs_zombies.jpg'), imgLabel: 'Plants vs. Zombies (2009) · PopCap Games / EA',
  notes: 'One per click; each point names the part, then shows it in Plants vs. Zombies (2009), a game many of them played when they were younger. The definitions are the page\'s Task 2 definitions. Ask: which of these would your gran find hardest? The fifth part, accessibility, is next. Task 2 has six more games: don\'t look at those here.' });

const sAcc = K.keyTerm({ term: 'Accessibility', say: 'ak-SESS-ih-BIL-ih-tee',
  definition: 'Whether everyone can use it or play it, including players who can\'t see, hear or move easily.',
  example: 'Mario Kart World\'s auto-accelerate drives the kart forward by itself, for players who can\'t hold a button down.',
  img: img('mario_kart_world.png'), imgLabel: 'Mario Kart World (2025) · Nintendo',
  notes: 'Example on click. Spec B2: usability and playability. Accessibility settings let more people play: subtitles, bigger text, colour-blind modes, controls you can change, help with steering. Ask: which settings have you seen in a game\'s options? Don\'t name Wordle or Forza: Task 2 asks about both.' });
K.isys(sAcc, { term: 'Accessibility', fact: 'everyone can use it', check: 'What do we call it when everyone can use it?', reverse: 'What is accessibility?',
  say: 'Accessibility means everyone can use it.' });

K.choice({ title: 'Jump, then jump again', question: 'Rocket League: press A to jump, then A again in the air to flip your car. Which part?',
  options: ['Controls', 'Rules', 'Navigation', 'Challenge'], answer: 'A',
  notes: 'Answer A: which button does what. B is what you must do to win (score more goals). C is finding your way round (the menus). D is how hard it is. Ask: what would the rules of Rocket League be?' });

K.task({ title: 'Who can play?', mins: 12, unlock: 'joystick', where: WHERE,
  steps: ['Task 2 · Who can play? Six games and apps, a clue every 12 seconds. Guess early for more stars.',
    'Finished? ★ Make it fairer: one change that lets more people play a game you know.'],
  criteria: ['Who? = accessibility', 'Getting around = navigation', 'Button, win or how hard?'],
  notes: 'Unlock word JOYSTICK opens Task 2 and ★ Make it fairer. Teacher mode or "outwood" opens every part. Task 2: the picture shows from the start and a new clue comes every 12 seconds; a wrong guess costs 10 s. Tip: wait for the clue that decides it.' });

// ── Part 3: the look and sound of a game (Task 3 Fix the notes, Task 4 Critique a game, ★ Then and now) ──
const sSprite = K.visualPoints({ title: 'Flat or solid?', standfirst: 'Games show their characters in two ways.',
  points: [['Sprite', 'A flat 2D picture that moves. The farmer in Stardew Valley is a sprite.', img('stardew_valley_screen.png'), 'Stardew Valley (2016) · ConcernedApe'],
    ['Character model', 'A 3D figure that moves. You can see Link from any side in Zelda: Tears of the Kingdom.', img('zelda_totk_2023.jpg'), 'The Legend of Zelda: Tears of the Kingdom (2023) · Nintendo']],
  takeaway: 'Can you walk all round it? Then it\'s a 3D environment, with character models.',
  notes: 'One per click. Ask first: what is different about how these two are drawn? Spec B2: sprites, character models, 3D environments. A 3D environment is a game world with depth, that you can move all round (Zelda); Stardew\'s world is flat, seen from above. The ★ challenge compares Pac-Man (1980) with a game today, so don\'t describe Pac-Man here.' });
K.isys(sSprite, { term: 'Sprite', fact: 'a flat 2D picture', check: 'What do we call a flat 2D picture that moves in a game?', reverse: 'What is a sprite?',
  say: 'A sprite is a flat 2D picture.' });

K.annotate({ title: 'Worked model: Subnautica', pillar: 'info', img: img('subnautica_first_person.jpg'), imgLabel: 'Subnautica (2018) · Unknown Worlds',
  marks: [{ at: [0.5, 0.35], label: '3D environment', note: 'An ocean you can swim all round, in every direction' },
    { at: [0.68, 0.72], label: 'Interactive object', note: 'The scanner: a thing the player can pick up and use' },
    { at: [0.42, 0.62], label: 'Texture', note: 'The surface on the coral and rock: bumpy and soft' },
    { at: [0.5, 0.08], label: 'Lighting scheme', note: 'Sunlight from above, blue-green: calm, but deep' }],
  prompt: 'Game mise en scène: what is in the world, and what mood does it give?',
  notes: 'Worked model. One per click. Mise en scène from 6.1 (everything placed in the scene) works in games too, with these words. A texture is the surface painted onto a 3D shape; a lighting scheme is how the world is lit, where the light comes from, and its mood. Ask: what would make this scary? (Darker lighting, the light from below.) Task 3 uses the same words on Untitled Goose Game.' });

K.visualPoints({ title: 'Lighting sets the mood in games too',
  points: [['Dark, with red neon', 'Stray: a gloomy alley, one red light. Tense: something is out there.', img('stray_2022.jpg'), 'Stray (2022) · BlueTwelve Studio / Annapurna'],
    ['Bright daylight', 'Animal Crossing: sunshine, soft shadows. Calm and safe.', img('animal_crossing_nh.jpg'), 'Animal Crossing: New Horizons (2020) · Nintendo']],
  takeaway: 'Same game words, same question: what mood does the lighting scheme give?',
  notes: 'One per click. Ask before revealing: how does each one make you feel? Where is the light coming from? The same idea as lighting in 6.3\'s photos. Task 3 has a line about the lighting in Untitled Goose Game.' });

K.visualPoints({ title: 'What you hear', standfirst: 'Sound design: the music and the sounds in a game.',
  points: [['Soundtrack', 'The music through the game. Animal Crossing plays a different tune every hour of the day.', img('animal_crossing_nh.jpg'), 'Animal Crossing: New Horizons (2020) · Nintendo'],
    ['Sound effect', 'A short sound for one action. In The Legend of Zelda (1986), a jingle plays when you find a secret.', img('zelda_1986.jpg'), 'The Legend of Zelda (1986) · Nintendo'],
    ['Triggered by a game event', 'Something happens, so the sound changes. In Splatoon 3, new music kicks in for the last minute.', img('splatoon_3_deep_cut.jpg'), 'Splatoon 3 (2022) · Nintendo']],
  notes: 'One per click. Spec B2: sound design, soundtrack, sound effects, sounds triggered by game events. Hum the Zelda secret jingle if you know it. Ask: what game event changes the music in a game you play? (The last lap, a boss, low health.) Next: a clip of Untitled Goose Game. Listen as well as watch.' });

K.choice({ title: 'The boss appears', question: 'Hollow Knight: the moment a boss drops into the room, new music starts. What is that music?',
  options: ['A sound effect for one action', 'A texture painted on the boss', 'A sprite moving on the screen', 'Soundtrack triggered by an event'], answer: 'D',
  notes: 'Answer D: music that starts because something happened in the game. A is a short sound for one action (a sword hit). B is the surface painted onto a shape. C is a flat 2D picture that moves: the boss is a sprite, but the question asks about the music.' });

K.clip({ title: 'Untitled Goose Game', from: '0:00', to: '0:44', where: 'Click to play · Task 3 is about this game', video: GOOSE,
  img: img('goose_game_clip.jpg'), imgLabel: 'Untitled Goose Game (2019) · House House / Panic',
  questions: ['What can the goose pick up?', 'Listen: what does the music do when the boy runs?'],
  notes: 'Drive clip "Untitled Goose Game" (0:44, Y10/media.md): the goose chases the boy, steals things and honks. Students met this game in 4.2 and 5.1; today it is about its world and its sound. Play it once with sound. Take a few answers but don\'t confirm them: Task 3 asks about the objects, the lighting, the music and the honk.' });

K.modelAnswer({ title: 'What a good critique sounds like', question: 'How easy is Plants vs. Zombies to pick up and play?', key: ['Technique', 'Evidence', 'Effect'],
  parts: [['Technique', 'Plants vs. Zombies has simple controls and a challenge that grows slowly.'],
    ['Evidence', 'You click a seed packet, then a square of lawn, and each level adds just one new plant.'],
    ['Effect', 'This means younger players and people new to games can start playing straight away.']],
  notes: 'Read it once, then ask: which words are the technique? What is the evidence from the game? Who does it help? Task 4 works the same way on a game they play, one box for each heading from today, each with its word bank. Not a game from today\'s lesson.' });

K.task({ title: 'Fix the notes, then critique', mins: 25, unlock: 'honk', where: WHERE,
  steps: ['Task 3 · Fix the notes: Sami\'s three slips on Untitled Goose Game.',
    'Task 4 · Critique a game you play: one box a heading.',
    'Finished? ★ Then and now: Pac-Man (1980).'],
  criteria: ['Sprite = flat 2D; model = 3D', 'Name the sound and what triggers it', 'Say what it does for the player'],
  notes: 'Unlock word HONK opens Tasks 3 and 4 and ★ Then and now. Task 3 first (5 minutes): click a line, pick what it should say, then Check; a wrong check costs 10 s. Task 4 is evidence for Classroom: they choose the game, not one from today\'s lesson. Short of time? Task 4\'s last two boxes next lesson.' });

K.plenary({ lesson: LESSON, task: 'Pick the game you critiqued. Name one thing that makes it good to play, and one thing that would stop someone playing it.',
  starter: '"___ is good to play because its ___ … but someone who ___ might struggle because ___."',
  notes: 'Exit ticket. Listen for a spec word (controls, challenge, accessibility, user interface, soundtrack) and a player, not just "it\'s fun". Push: what one change would let that person play? 7.2 next: putting it all together on one trailer.' });

K.write(OUT);
