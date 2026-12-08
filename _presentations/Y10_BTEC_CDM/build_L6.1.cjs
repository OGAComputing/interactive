// Y10 BTEC Component 1 — Lesson 6.1 Behind the Camera (spec B2: camerawork — shot types, angles, movement,
// framing; mise en scène and lighting).
// Hub page: Y10/Component_1/L6.1_Behind_the_Camera/.
// The deck follows the page's three parts: shot types and framing (Warm-up how close?, Task 1 name the shot with
// Clip 1 Wonka, Task 2 you're the camera, ★ Shot hunt), angles and movement (Task 3 with Clip 2 Gladiators and Clip 3
// Mission: Impossible, Task 4 the rule of thirds, ★ Powerful or small?; unlock word GAUNTLET), then mise en scène and
// lighting (Task 5 with Clip 4 Coraline, Task 6 freeze-frame analysis, ★ Remake it; unlock word BUTTONS).
// Every technique is taught with its effect on the audience (Grid 3: how techniques create meaning for the audience).
// The page's own stills and answers are not worked through here. Worked models: Dune: Part Two, Inside Out 2,
// Superman, The Batman, Five Nights at Freddy's and the Bake Off tent. Each clip plays on its slide in Google Slides.
//
//   node build_L6.1.cjs   → L6.1_Behind_the_Camera.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L6.1_Behind_the_Camera.pptx');
const K = createDeck({ lesson: '6.1', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 6.1: Behind the Camera' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'How does what the camera shows change how we feel?';
const WHERE = 'Hub › Year 10 › Lesson 6.1 › Behind the Camera';

// Clips (Y10/media.md).
const WONKA = '1HvnGCoQemky9k_lRRfGAbmOZKMwSiT4H';
const GLAD = '1vIU4yIjd6Vzcr2jZ6OkDxcDJn0Fcr1t3';
const MI = '1B_RUDJIxwm17U-ie-AVtFhwBN9WXJxZM';
const CORALINE = '1r4260WARQ3FgguAWYxMuVRvqYdQpXQN9';
// Whole trailers, for the deck only (the page uses the cut clips). Over 90 s by Nick's choice, 2026-12-08: they land better whole.
const WONKA_FULL = '1fgUcVpl4KzV0PpuK9ZBmtGiJ_aZMuUU7';
const CORALINE_FULL = '1Uyt23W2lTenT1XCiEy5QMAdTmrL1RTEt';

// Recap: four earlier lessons, one question each: 5.3 and 5.1 (recent), 4.1 and 3.2 (a while ago).
// Four options each, all terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 5.3', q: 'Maya watches Inside Out 2 and thinks, "Riley worries about fitting in, just like me." Which term?', options: ['positioning', 'perspective', 'identification', 'positive representation'], a: 'Identification: Maya sees herself in Riley' },
  { tag: 'Lesson 5.1', q: 'MrBeast looks into the lens and says, "You won\'t believe what I just did!" Which term?', options: ['character function', 'mode of address', 'characterisation', 'point of view'], a: 'Mode of address: how a product speaks to us' },
  { tag: 'Lesson 4.1', q: 'A cauldron, a wand and a pointed hat on a poster tell you it\'s fantasy. What are they?', options: ['iconography', 'a hybrid genre', 'a sub-genre', 'a narrative'], a: 'Iconography: the objects and images of a genre' },
  { tag: 'Lesson 3.2', q: 'After a hard day, Sam plays Animal Crossing to forget about school for an hour. Which need?', options: ['information', 'social interaction', 'personal identity', 'escapism'], a: 'Escapism: getting away from real life' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 5.3, Q2 at 5.1, Q3 at 4.1 and Q4 at 3.2, so two come from a while ago. Each has four options; no notes.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: "just like me" is seeing yourself in someone, so identification; positioning would be whose side the film puts her on. Q2: talking straight to us is the mode of address (direct). Q3: the objects that tell you the genre are its iconography. Q4: getting away from school for an hour is escapism.' });

K.titleSlide({ coverLine: 'Behind the Camera', issueLine: 'Lesson 6.1  ·  Y10 BTEC Creative Media',
  standfirst: 'Same kitchen, same mum. One feels warm and safe. Why?', puff: 'Lesson 6.1',
  img: img('coraline_kitchen.jpg'), imgLabel: 'Coraline (2009) · LAIKA / Focus Features',
  notes: 'Cover: the Other World kitchen from Coraline (Clip 4, Task 5). Three parts today: how close the camera is, where it is and how it moves, then everything put in front of it. Spec B2: camerawork, mise en scène and lighting.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. Last lesson: whose side a product puts us on. Today: how the camera and what is in front of it do that.' });

// ── Part 1: shot types and framing (Warm-up, Task 1 with Clip 1, Task 2, ★ Shot hunt) ──
// Concrete first (README 2026-11-17): filming a friend on their phone, before the words.
K.info({ title: 'Film your friend scoring', standfirst: 'Your friend is about to take a penalty. Where do you stand with your phone?',
  points: [['In the stand', 'The whole pitch, the crowd, and your friend tiny in the middle.'],
    ['On the touchline', 'Your friend from head to boots, the ball at their feet.'],
    ['Right up close', 'Just their face as they run up. Nervous? Sure?'],
    ['So…', 'Which one would you post? Each shows something different.']],
  notes: 'One per click. Ask after each: what does this one show that the others don\'t? The stand shows where; the touchline shows the action; up close shows how they feel. Camera operators choose this for every single shot. Next: the names.' });

K.info({ title: 'How close is the camera?', standfirst: 'Ask: how much of the person can I see? Then: what does that do for the audience?',
  points: [['Extreme long shot', 'The whole place, people small in it. It shows where we are.'],
    ['Long shot', 'A whole person, head to toe. It shows what they are doing.'],
    ['Medium shot', 'From the waist up. It feels normal, like talking to them.'],
    ['Extreme close-up', 'One small part, like the eyes. It makes us notice it.']],
  img: img('dune_part_two_2024.jpg'), imgLabel: 'Dune: Part Two (2024) poster · Warner Bros.',
  notes: 'One per click. Spec B2: shot types. The same wording as the page\'s boxes. The Dune poster: tiny figures in a huge desert, so an extreme long shot shows the place. The fifth one, the close-up, has a slide of its own: it is the one with an I Say, You Say.' });

const sCu = K.keyTerm({ term: 'Close-up', say: 'KLOHS-up',
  definition: 'The face fills the screen: it shows feelings.',
  example: 'Inside Out 2 (2024) puts Anxiety\'s face in close-up as she panics, so we see every twitch and feel her stress.',
  img: img('inside_out_2_2024.jpg'), imgLabel: 'Inside Out 2 (2024) poster · Disney / Pixar',
  notes: 'Example on click. A close-up of an object works the same way: it tells us the object matters (a phone as a message arrives). Ask: when would a director not want a close-up? (When we need to see where we are.)' });
K.isys(sCu, { term: 'Close-up', fact: 'shows feelings', check: 'Which shot shows feelings?', reverse: 'What does a close-up show?',
  say: 'A close-up shows feelings.' });

K.choice({ title: 'How close?', question: 'In Bluey, we see Bluey and Bingo from their ears down to their feet, playing in the garden. Which shot?',
  options: ['Medium shot', 'Extreme long shot', 'Long shot', 'Close-up'], answer: 'C',
  notes: 'Answer C: the whole body, head to toe, is a long shot. A stops at the waist. B would show the whole garden and street with them tiny. D is just a face.' });

K.clip({ title: 'Wonka: the whole trailer', from: '0:00', to: 'end', where: 'Click to play · 2:40', video: WONKA_FULL,
  img: img('wonka_ms_hat.jpg'), imgLabel: 'Wonka (2023) · Warner Bros.',
  questions: ['Just enjoy it first.', 'Which shot sticks in your head? Why?'],
  notes: 'Drive clip "Wonka - full trailer.mp4" (2:40, Y10/media.md): the official trailer, whole, for the class to enjoy before the short clip. Take one or two answers to question 2: anything about how close the camera was is a bonus. Clip 1 next picks out the shot sizes for Task 1.' });

K.clip({ title: 'Clip 1: Wonka', from: '0:00', to: 'end', where: 'Click to play · also on the page in Task 1', video: WONKA,
  img: img('wonka_frame_door.jpg'), imgLabel: 'Wonka (2023) · Warner Bros.',
  questions: ['Which shot type does the clip open with?', 'Shout "close-up!" every time you see one.'],
  notes: 'Drive clip "Wonka - shot sizes.mp4" (21 s, Y10/media.md), cut from the official trailer: the snowy harbour town from far away, Wonka and Noodle in a doorway, Wonka tipping his hat, close-ups of Noodle and of a Wonka bar. Play it twice: once to enjoy, once shouting the close-ups. Don\'t name the other shots: Task 1 asks for them.' });

K.info({ title: 'Be the camera', standfirst: 'In Task 2 you hold the camera. Drag the white viewfinder and zoom it.',
  points: [['Zoom out', 'More of the place: towards an extreme long shot.'],
    ['Zoom in', 'Less of the place, more of the person: towards a close-up.'],
    ['Think of the audience', 'Each shot says what it is for: where we are, how they feel…'],
    ['Check', 'A red shot tells you what to change.']],
  notes: 'One per click. Spec B2: framing. Demo Task 2 on the board if you can: drag the viewfinder over the kitchen, zoom with the slider, the mouse wheel or the − and + buttons. Each shot on the page names its job as well as its type ("a close-up of Wonka: show the audience how he feels"): read the job out, because the coursework marks what a shot does for the audience, not just its name. The faint lines in the viewfinder are for Task 4 (rule of thirds), taught in Part 2.' });

K.task({ title: 'Name it, then frame it', mins: 18, where: WHERE,
  steps: ['The page opens on the Warm-up: how close is the camera? The five shot types are open.',
    'Task 1 · Name the shot: watch Clip 1, then name the shot in each still from it.',
    'Task 2 · You\'re the camera: frame five shots with the viewfinder.',
    'Finished? ★ Shot hunt: pick one of three trailers. Tasks 3–6 open later.'],
  criteria: ['How much of the person can I see?', 'Close-up = shows feelings', 'Name the shot, then what it does'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: a wrong check costs 10 s. Task 2: every shot must be framed before Check; a red shot says what to change (too wide, too tight, someone cut off, not on a third line). ★ Shot hunt: one of three trailers on the tab (Sonic the Hedgehog 3, Toy Story 5, Avatar: Fire and Ash), each cut to 1:25. Tasks 3 to 5 are locked until the Part 2 and Part 3 words.' });

// ── Part 2: angles and movement (Task 3 with Clips 2 and 3, Task 4 rule of thirds, ★ Powerful or small?) ──
// Concrete first: the teacher kneels and stands on a chair.
K.info({ title: 'Look up, look down', standfirst: 'Choose a volunteer. Then look at them from three places.',
  points: [['Kneel down', 'Look up at them. How do they look now?'],
    ['Stand up straight', 'Look straight at them. And now?'],
    ['Stand on a chair (carefully)', 'Look down at them. And now?']],
  notes: 'One per click. Do it, or have a student do it safely. Ask after each how the volunteer looks: tall and powerful, normal, small. Nothing about the person changed, only where the eyes were. Next: the words for where the camera is.' });

const sLow = K.keyTerm({ term: 'Low angle', say: 'loh ANG-gul',
  definition: 'The camera looks up at them: they look powerful.',
  example: 'Superman (2025) films Superman from below as he flies, so he towers over us and the city.',
  img: img('superman_2025.jpg'), imgLabel: 'Superman (2025) poster · Warner Bros. / DC Studios',
  notes: 'Example on click. Spec B2: camera angles. The opposite, a high angle, looks down on someone and makes them look small or weak. Next slide: all the angles and the camera\'s moves.' });
K.isys(sLow, { term: 'Low angle', fact: 'looks powerful', check: 'Which angle makes someone look powerful?', reverse: 'How does someone look from a low angle?',
  say: 'From a low angle, someone looks powerful.' });

K.info({ title: 'Where is the camera, and does it move?', standfirst: 'Imagine you are the camera.',
  points: [['Eye level', 'At the height of their eyes: it feels normal and equal.'],
    ['High angle', 'Looking down on them: they look small or weak.'],
    ['Overhead', 'Looking straight down from above.'],
    ['Pan · Tilt · Tracking', 'Pan: turn left or right. Tilt: tip up or down. Tracking: move with them, so we feel part of the action.']],
  notes: 'One per click. The same wording as the page. For movement, show it with a phone: turn on the spot (pan), tip up and down (tilt), walk beside a student (tracking). Tracking is in Task 3 and Task 6. Ask for each one: what does it do to the audience?' });

K.choice({ title: 'Which angle?', question: 'In Toy Story, Sid leans over his workbench. We see Woody from Sid\'s eyes, looking down at the toy. Which angle?',
  options: ['High angle', 'Low angle', 'Eye level', 'Overhead'], answer: 'A',
  notes: 'Answer A: the camera looks down on Woody, so he looks small and in danger. B would look up at him. D is straight down from above, like a map. Follow-up: and how would Sid look from Woody\'s eyes? (Low angle: huge and scary.)' });

K.clip({ title: 'Clip 2: Gladiators', from: '0:00', to: 'end', where: 'Click to play · also on the page in Task 3', video: GLAD,
  img: img('gladiators_eye.jpg'), imgLabel: 'Gladiators (2024) · BBC',
  questions: ['Where is the camera when we see the Gladiators?', 'Where is it when we see the contenders?'],
  notes: 'Drive clip "Gladiators - camera angles.mp4" (32 s, Y10/media.md): low angles on the Gladiators (0:03, 0:12, 0:30), the presenter at eye level (0:20), an overhead shot (0:24) and the contenders on the Eliminator from a high angle (0:27). Let them notice the pattern: Gladiators from below, contenders from above. Task 3 asks for the angles in four stills.' });

K.info({ title: 'A stunt you only get once', standfirst: 'In Mission: Impossible – Dead Reckoning, Tom Cruise really did ride a motorbike off a cliff.',
  points: [['The stunt', 'A ramp on a mountain in Norway, a real jump, then a parachute.'],
    ['The problem', "You can't fake it, and every jump is dangerous. Where do you put the camera?"],
    ['Watch for', 'Does the camera stay still, or move along with him? Where is it?']],
  notes: 'One per click, before Clip 3. Ask for guesses at point 2: on the ground? In the air? On another vehicle? The clip then shows the jump from the trailer, and how the crew filmed it: a helicopter and a drone in the air, and a crane arm on a car racing beside the bike. Mostly tracking: the camera moves along with him. As he falls (0:08–0:11) it tracks him down and tilts down at the same time, until it looks at the valley floor: moves can be combined.' });

K.clip({ title: 'Clip 3: Mission: Impossible', from: '0:00', to: 'end', where: 'Click to play · also on the page in Task 3', video: MI,
  img: img('mi_bike_ridge.jpg'), imgLabel: 'Mission: Impossible – Dead Reckoning (2023) · Paramount',
  questions: ['How do they film the bike from the air?', 'From 0:12: what is the camera fixed to?'],
  notes: 'Drive clip "Mission Impossible - camera movement.mp4" (20 s, Y10/media.md). 0:00–0:12 is the trailer: tracking beside the bike, then from high in the air as Tom Cruise rides off the cliff. 0:12–0:20 is how it was filmed: the crew at monitors, a helicopter and a drone, the crane arm on a camera car, then the tracking shot it made. Task 3 asks about the movement and why. Movement: tracking beside the bike and along the ridge from the air (0:03–0:06); as he falls (0:08–0:11) the camera tracks him down and tilts down together, ending almost overhead.' });

K.info({ title: 'What holds the camera?', standfirst: 'The set-up: how the camera is fixed for the shot.',
  points: [['Tripod', 'A three-legged stand: the shot stays still and calm.'],
    ['Crane arm', 'A long arm swings it smoothly, like the one on the car in Clip 3.'],
    ['Handheld', 'The operator holds it, so it shakes: it feels real, rushed or scary.']],
  notes: 'One per click. Spec B2: camerawork, set-up (and handheld from Component 2). Point 2: the crane arm on the camera car is what Clip 3 showed at 0:17. Point 3: show it with a phone held in your hand while walking, then propped still on a desk. Ask: why would a horror film or a news report from a riot film handheld? (It feels like we are really there.) Task 3 ends with two questions on a new film; Task 6 asks what held the camera for the bike.' });

K.keyTerm({ term: 'Rule of thirds', say: 'rool ov THURDZ',
  definition: 'Put the subject on a line a third of the way across, not in the middle.',
  example: 'Planet Earth II: the iguana sits on the right-hand third line. The empty space on the left is where the snakes come from, so we watch it nervously.',
  img: img('planet_earth_ii_iguana.jpg'), imgLabel: 'Planet Earth II (2016) · BBC',
  notes: 'Example on click. Spec B2: framing. Draw two upright lines on the board a third of the way in from each side. A subject on a line looks natural, and the space beside it is where they look or move, or where danger comes from, so the framing affects how we feel. The page\'s viewfinder shows these lines: Task 4 asks for three shots with the subject on one.' });

K.task({ title: 'Angles, moves and thirds', mins: 18, unlock: 'gauntlet', where: WHERE,
  steps: ['Task 3 · Angles and moves: Clip 2 for the angles, Clip 3 for the movement, then set-up.',
    'Task 4 · Rule of thirds: frame three shots with the person on a third line.',
    'Finished? ★ Powerful or small? Plan two shots of one person.'],
  criteria: ['Low angle = looks powerful', 'Tracking = we feel part of the action', 'On a third line, not the middle'],
  notes: 'Unlock word GAUNTLET opens Tasks 3 and 4 and ★ Powerful or small? Teacher mode or "outwood" opens every part. Task 3: thirteen questions (12 and 13: a handheld chase in a new film); a wrong check costs 10 s. Task 4: the same viewfinder as Task 2; either third line counts.' });

// ── Part 3: mise en scène and lighting (Task 5 with Clip 4, Task 6, ★ Remake it) ──
K.keyTerm({ term: 'Mise en scène', say: 'meez on SEN',
  definition: 'Everything put in front of the camera: the set, props, costume and lighting.',
  example: 'The Batman (2022): a rainy Gotham at night (set), the bat signal (prop), the black armour and mask (costume) and red, shadowy light.',
  img: img('the_batman_2022.jpg'), imgLabel: 'The Batman (2022) poster · Warner Bros.',
  notes: 'Example on click. Spec B2: mise en scène. French for "put in the scene". Set: the place. Props: objects in it. Costume: what a character wears. Two slides on: colour and blocking, two more parts. Every one of them is chosen. Ask: what would change if Batman wore yellow?' });

const sLk = K.keyTerm({ term: 'Low-key lighting', say: 'loh KEE',
  definition: 'Dark and shadowy: it feels gloomy, tense or scary.',
  example: 'Five Nights at Freddy\'s (2023): the pizzeria at night, lit by a torch. The opposite is high-key lighting: bright and even, like the Bake Off tent.',
  img: img('five_nights_at_freddys_2023.jpg'), imgLabel: 'Five Nights at Freddy\'s (2023) poster · Universal / Blumhouse',
  notes: 'Example on click. Spec B2: lighting. High-key: bright and even, few shadows, feels happy, safe, welcoming (Bake Off, Bluey). Ask: why does a horror film need low-key? (We can\'t see what is in the dark.)' });
K.isys(sLk, { term: 'Low-key lighting', fact: 'dark and shadowy', check: 'What lighting is dark and shadowy?', reverse: 'What is low-key lighting like?',
  say: 'Low-key lighting is dark and shadowy.' });

K.info({ title: 'Colour and blocking', standfirst: 'Two more parts of mise en scène.',
  points: [['Warm colours', 'Yellow, orange, gold: they feel cosy and happy.'],
    ['Cool colours', 'Grey and blue: they feel cold, sad or lonely.'],
    ['Blocking', 'Where the actors stand and move. Close and facing each other: they get on. Far apart or turned away: something is wrong.']],
  notes: 'One per click. Spec B2: mise en scène, production design and blocking. Colour: think of the warm, sunny house in Bluey. Blocking: act it with two students: stand side by side facing each other, then one turns their back. Ask what changed: only where they stand. Task 5 asks for a cold colour, a warm colour and who is turned away; Task 6 needs blocking (the office) and colour (the kitchen).' });

K.choice({ title: 'Which part of the scene?', question: 'Paddington always wears his red hat and blue duffle coat. In mise en scène, these are his…',
  options: ['Props', 'Set', 'Lighting', 'Costume'], answer: 'D',
  notes: 'Answer D: what a character wears is costume. A: props are objects in the scene, like his marmalade sandwich. B: the set is the place, like the Browns\' house.' });

K.clip({ title: 'Coraline: the whole trailer', from: '0:00', to: 'end', where: 'Click to play · 2:27', video: CORALINE_FULL,
  img: img('coraline_other_mother_cu.jpg'), imgLabel: 'Coraline (2009) · LAIKA / Focus Features',
  questions: ['Which world would you rather live in?', 'What makes it look better?'],
  notes: 'Drive clip "Coraline - full trailer.mp4" (2:27, Y10/media.md): the official trailer, whole. Most will pick the Other World: ask what makes it look better (warm light, food, colour, a kind mum). That is mise en scène and lighting doing its job. Clip 4 next picks out the two worlds for Task 5.' });

K.clip({ title: 'Clip 4: Coraline', from: '0:00', to: 'end', where: 'Click to play · also on the page in Task 5', video: CORALINE,
  img: img('coraline_office.jpg'), imgLabel: 'Coraline (2009) · LAIKA / Focus Features',
  questions: ['How is the real world lit? And the Other World?', 'Which colours does each world use?'],
  notes: 'Drive clip "Coraline - lighting and mise en scene.mp4" (22 s, Y10/media.md): the grey real world and Dad\'s office, lit by one lamp (0:00–0:11), then the Other World: the feast, the warm kitchen and the Other Mother (0:11–0:18), then the monster in green low-key light (0:18). The Other World is made to look better so Coraline wants to stay: it is a trap. Task 5 uses stills from it.' });

K.modelAnswer({ title: 'What a good analysis sounds like', question: 'How does The Batman use lighting to make the audience feel?', key: ['Technique', 'Evidence', 'Effect'],
  parts: [['Technique', 'The director uses low-key lighting all through the film.'],
    ['Evidence', 'Gotham is dark and rainy, and Batman steps out of the shadows with only his mask lit.'],
    ['Effect', 'This makes the audience feel tense, because we never know who is hiding in the dark.']],
  notes: 'Read it once, then ask: which word is the technique? What did the writer see? How does it make us feel? Task 6 has four boxes like this, and each needs a word that links the technique to the audience (feel, makes or shows): Mission: Impossible (shot type and angle, then movement) and Coraline (the real world, then the Other World). Moderators reward a link from the technique to its effect on the audience.' });

K.task({ title: 'What is in the frame?', mins: 20, unlock: 'buttons', where: WHERE,
  steps: ['Task 5 · What\'s in the frame? Watch Clip 4, then place nine pins on two stills.',
    'Task 6 · Freeze-frame analysis: four boxes on Clips 3 and 4.',
    'Finished? ★ Remake it: make Dad\'s office warm.'],
  criteria: ['Low-key = dark and shadowy', 'Name the technique, then its effect', 'Every Task 6 box uses its words'],
  notes: 'Unlock word BUTTONS opens Tasks 5 and 6 and ★ Remake it. Task 5: a wrong pin costs 10 s. Task 6 is evidence for Classroom: each box needs its words (extreme long shot or long shot, high angle or overhead, crane, tracking, low-key, blocking, high-key, colour, and set, props or costume) and a word for the effect (feel, makes or shows). Short of time? Do the Coraline boxes in class.' });

K.plenary({ lesson: LESSON, task: 'Pick one shot from today\'s clips. What did the camera or the scene do, and how did it make you feel?',
  starter: '"In ___, the director uses a ___, which makes the audience feel ___."',
  notes: 'Exit ticket. Listen for a technique and an effect, not just a description. Push: what if it had been filmed another way? 6.2 next: editing.' });

K.write(OUT);
