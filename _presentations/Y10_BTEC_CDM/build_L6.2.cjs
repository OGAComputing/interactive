// Y10 BTEC Component 1 — Lesson 6.2 Sound and Editing (spec B2: sound — diegetic and non-diegetic, dialogue,
// voiceover, sound effects, ambient sound, foley, sound bridges, silence; editing — continuity, eyeline match,
// reaction shots, montage, pace, transitions, shot reverse shot).
// Hub page: Y10/Component_1/L6.2_Sound_and_Editing/.
// The deck follows the page's three parts: kinds of sound and foley (Warm-up who can hear it?, Task 1 with Clip 1
// Shrek, Task 2 be the foley artist, ★ Sound hunt), editing (Task 3 edit Piper's stills, Task 4 with Clip 2 Up and
// back to Clip 1, ★ Plan a montage; unlock word OGRE), then re-sounding the silent Clip 3 Piper two ways in
// Audacity (Task 5, ★ Swap and improve; unlock word SANDPIPER).
// The page's own clips and answers are not worked through here. Worked models: Jaws, Minecraft, Wallace & Gromit:
// Vengeance Most Fowl, Jurassic Park, the Sidemen Charity Match, The Chase and Five Nights at Freddy's.
// Each clip plays on its slide in Google Slides.
//
//   node build_L6.2.cjs   → L6.2_Sound_and_Editing.pptx

const path = require('path');
const { createDeck } = require('./c1_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L6.2_Sound_and_Editing.pptx');
const K = createDeck({ lesson: '6.2', footerText: 'COMPONENT 1  ·  EXPLORING MEDIA PRODUCTS', title: 'Lesson 6.2: Sound and Editing' });
const img = (f) => path.join(__dirname, 'images', f);

const TOPIC = 'How are media products made to reach and engage their audiences?';
const LESSON = 'How do sound and editing change how the audience feels?';
const WHERE = 'Hub › Year 10 › Lesson 6.2 › Sound and Editing';

// Clips (Y10/media.md).
const SHREK = '1X-3cHu3SXItoNJljxMF-rdHfSp7iVp2Q';
const UP = '1SZF1qPCM6yAHHzIIPXs3iZSoI5pFaJjp';
const PIPER = '1ndMdICwwsQ81WQBG6YDA1svkyRyQPYVe';

// Recap: four earlier lessons, one question each: 6.1 and 5.2 (recent), 3.1 and 2.3 (a while ago).
// Four options each, all terms from that lesson, and no question names its answer or a word from its definition.
const RECALL = [
  { tag: 'Lesson 6.1', q: 'The Traitors opens on the castle from a drone: hills all around, the players just dots on the lawn. Which shot?', options: ['extreme long shot', 'long shot', 'medium shot', 'close-up'], a: 'Extreme long shot: the whole place, people small in it' },
  { tag: 'Lesson 5.2', q: 'Dr Doofenshmirtz in Phineas and Ferb: lab coat, evil laugh, mad inventions. Like every cartoon scientist. Which term?', options: ['representation', 'stereotype', 'under-representation', 'misrepresentation'], a: 'Stereotype: a fixed, simple idea about a whole group' },
  { tag: 'Lesson 3.1', q: 'Eurovision fans use the app to pick their favourite song, and it changes who wins. Which kind of involvement?', options: ['passive', 'interactive features', 'online voting', 'consumer-generated content'], a: 'Online voting: the audience decides the result' },
  { tag: 'Lesson 2.3', q: 'Eight Year 10s try a new game together, then talk about it while you ask questions. Which method?', options: ['interview', 'focus group', 'survey', 'sample'], a: 'Focus group: a small group try it, then discuss it' },
];
K.recallStarter({ questions: RECALL, mins: 4,
  notes: 'One question from each of four earlier lessons: Q1 looks back at 6.1, Q2 at 5.2, Q3 at 3.1 and Q4 at 2.3, so two come from a while ago. Each has four options; no notes.' });
K.recallAnswers({ questions: RECALL,
  notes: 'Tick or fix. Q1: the place fills the screen and people are tiny, so an extreme long shot; a long shot would show one person head to toe. Q2: the mad scientist is the same fixed, simple idea every time, so a stereotype. Q3: the audience picks and it changes the result, so online voting; interactive features would be things like a quiz on the app. Q4: a group trying it and discussing it is a focus group; an interview is one person.' });

K.titleSlide({ coverLine: 'Sound and Editing', issueLine: 'Lesson 6.2  ·  Y10 BTEC Creative Media',
  standfirst: 'A baby bird. A huge wave. Scary or funny? The sound decides.', puff: 'Lesson 6.2',
  img: img('piper_shot_wave.jpg'), imgLabel: 'Piper (2016) · Disney / Pixar',
  notes: 'Cover: Piper, the Pixar short students re-sound in Task 5 (Clip 3, silent). Three parts today: the kinds of sound, then how shots are edited together, then making two soundtracks in Audacity. Headsets out. Spec B2: sound and editing.' });

K.questions({ topic: TOPIC, lesson: LESSON,
  notes: 'Topic question for the whole of Component 1; today\'s question comes back in the plenary. Last lesson: what the camera shows. Today: what we hear, and how the shots are put together.' });

// ── Part 1: kinds of sound and foley (Warm-up, Task 1 with Clip 1, Task 2, ★ Sound hunt) ──
// Concrete first (README 2026-11-17): a horror film on mute, before the words.
K.info({ title: 'Turn the sound off', standfirst: 'You\'re watching a horror film on mute. Is it still scary?',
  points: [['What goes', 'The music, the creaking door, the breathing, the scream.'],
    ['What is left', 'Someone walking down a corridor. Not very scary.'],
    ['So…', 'Sound tells the audience how to feel. Today: which sounds, and how.']],
  notes: 'One per click. Ask first: who watches with the sound off? (Subtitles on the bus.) Is it as good? Take answers, then reveal. If you can, play 10 seconds of any trailer muted, then with sound. Next: the first question to ask about any sound.' });

const sDie = K.keyTerm({ term: 'Diegetic', say: 'dye-uh-JET-ik',
  definition: 'The characters can hear it: it comes from inside the story. Non-diegetic: only the audience hears it.',
  example: 'Jaws (1975): the swimmers\' splashing and screams are diegetic. The "dun-dun" music is non-diegetic: they can\'t hear it, so we know the shark is coming and they don\'t.',
  img: img('jaws_1975.jpg'), imgLabel: 'Jaws (1975) poster · Universal',
  notes: 'Example on click. Spec B2: diegetic and non-diegetic sound. The one question to ask of any sound: could a character hear it? Hum the Jaws theme. Ask: why is it scarier that the swimmers can\'t hear it? (We know something they don\'t, so we worry for them.) A character doesn\'t have to be on screen: a voice from behind a door is still diegetic.' });
K.isys(sDie, { term: 'Diegetic', fact: 'characters can hear it', check: 'Which kind of sound can the characters hear?', reverse: 'What does diegetic mean?',
  say: 'Diegetic means the characters can hear it.' });

K.info({ title: 'Four kinds of sound', standfirst: 'Close your eyes in any film or game. What can you hear?',
  points: [['Dialogue', 'Characters talking: Bluey and Bingo arguing over a game.'],
    ['Voiceover', 'A voice over the pictures: Paddington reading his letter to Aunt Lucy.'],
    ['Sound effects', 'A sound to match an action: the "pop" of a Mario Kart item box.'],
    ['Ambient sound', 'The background sound of a place: chickens, wind and villagers in a Minecraft village.']],
  img: img('minecraft.jpg'), imgLabel: 'Minecraft · Mojang Studios',
  notes: 'One per click. The same wording as the page\'s boxes. Ask for each: diegetic or not? Dialogue, effects and ambient sound are usually diegetic; a voiceover usually isn\'t (Paddington\'s letter: the people on screen can\'t hear him reading it). Minecraft players know the ambient sounds: a village, a cave and the Nether each sound different, so you know where you are with your eyes shut.' });

K.choice({ title: 'Who hears the song?', question: 'In Bluey, Bandit puts a song on and the whole family dances to it in the lounge. What kind of sound is the song?',
  options: ['Non-diegetic', 'Diegetic', 'Voiceover', 'Ambient sound'], answer: 'B',
  notes: 'Answer B: the family hear it and dance to it, so it comes from inside the story. A would be music only we hear. C is a voice talking over the pictures. D is the background sound of a place.' });

const sFoley = K.keyTerm({ term: 'Foley', say: 'FOH-lee',
  definition: 'Everyday sounds recorded after filming, to match what is on screen.',
  example: 'Wallace & Gromit: Vengeance Most Fowl (2024): plasticine makes no sound, so every footstep, door and flap of a penguin\'s flipper was made later by a foley artist.',
  img: img('vengeance_most_fowl.jpg'), imgLabel: 'Wallace & Gromit: Vengeance Most Fowl (2024) · Aardman / BBC',
  notes: 'Example on click. Spec B2: foley. Named after Jack Foley, who did it for Hollywood films in the 1920s. Why bother on a live-action film? On set the microphones are pointed at the actors\' mouths, so footsteps, punches and splashes come out weak or not at all. Foley artists watch the film and perform the sounds with everyday objects. Don\'t name any props: Task 2 asks students to guess them.' });
K.isys(sFoley, { term: 'Foley', fact: 'sounds recorded after filming', check: 'What do we call everyday sounds made to match what is on screen?', reverse: 'What is foley?',
  say: 'Foley means sounds recorded after filming, to match the pictures.' });

K.choice({ title: 'In the studio', question: 'In a studio, you walk on the spot in a tray of gravel, in time with a character\'s feet on screen. What is that?',
  options: ['Ambient sound', 'Voiceover', 'Foley', 'Dialogue'], answer: 'C',
  notes: 'Answer C: an everyday sound made later to match what is on screen. A is the background sound of a place (wind, traffic). B is a voice over the pictures. D is characters talking.' });

K.clip({ title: 'Clip 1: Shrek', from: '0:00', to: 'end', where: 'Click to play · also on the page in Task 1', video: SHREK,
  img: img('shrek_clip_pond.jpg'), imgLabel: 'Shrek (2001) · DreamWorks',
  questions: ['Headphones on. Just listen first.', 'Which sounds could Shrek hear? Which couldn\'t he?'],
  notes: 'Drive clip "Shrek - kinds of sound.mp4" (1:13, Y10/media.md): "All Star" over the swamp, the pond, the villagers at night, Shrek\'s roar. Play it once to enjoy. Take a few answers to question 2 but don\'t confirm them: Task 1 asks about each sound. Students come back to this clip in Task 4.' });

K.task({ title: 'Who can hear it?', mins: 18, where: WHERE,
  steps: ['The page opens on the Warm-up: who can hear it? The two definitions are open.',
    'Task 1 · Kinds of sound: watch Clip 1 with headphones, then seven questions.',
    'Task 2 · Be the foley artist: guess the film sound from the object.',
    'Finished? ★ Sound hunt in a trailer you like. Tasks 3–5 open later.'],
  criteria: ['Ask: could a character hear it?', 'Diegetic = characters can hear it', 'Foley = sounds recorded after filming'],
  notes: 'Everyone does the Warm-up first: it counts towards the score. Task 1: a wrong check costs 10 s. Task 2: a new clue every 7 s; guessing early earns more stars, a wrong guess costs 10 s. ★ Sound hunt: any trailer, with times. Tasks 3 to 5 are locked until the Part 2 and Part 3 words.' });

// ── Part 2: editing (Task 3 Piper's stills, Task 4 with Clips 2 and 1, ★ Plan a montage) ──
// Concrete first: your own morning, filmed in three shots.
K.info({ title: 'Edit your morning', standfirst: 'You film your morning in three shots. Which order?',
  points: [['Shot A', 'Your eyes snap open.'],
    ['Shot B', 'The clock says 8:45.'],
    ['Shot C', 'Your face: panic!'],
    ['So…', 'A then B then C makes sense. C then A then B doesn\'t. That is editing.']],
  notes: 'One per click. Take orders from the class before point 4. Then ask: why does B have to come straight after A? (We see what you see.) Why C after B? (We see how you react to it.) Those two cuts have names: next slide.' });

K.info({ title: 'Cuts that make sense', standfirst: 'Editors put shots in an order the audience can follow.',
  points: [['Continuity editing', 'Shots cut so the story is easy to follow in time and place.'],
    ['Eyeline match', 'A character looks, then the next shot shows what they see.'],
    ['Reaction shot', 'A face reacting to what has just happened.']],
  img: img('jurassic_park_1993.jpg'), imgLabel: 'Jurassic Park (1993) poster · Universal',
  notes: 'One per click. Spec B2: continuity editing. The same wording as the page. Worked model, Jurassic Park: Dr Grant stares up, mouth open (a reaction shot); the next shot shows what he is looking at, a brachiosaurus (an eyeline match); then back to his face. We feel his amazement because we see it through his eyes. Your morning on the last slide used both.' });

const sMont = K.keyTerm({ term: 'Montage', say: 'mon-TAHZH',
  definition: 'Lots of short shots cut together, often to show time passing.',
  example: 'The Sidemen Charity Match highlights: ninety minutes at Wembley in a few minutes of goals, saves and celebrations, cut to music.',
  img: img('sidemen_charity_wembley.jpg'), imgLabel: 'Sidemen Charity Match, Wembley · Sidemen',
  notes: 'Example on click. Spec B2: montage. Every highlights video, training sequence and "a year in my life" TikTok is a montage. It squashes lots of time into a short space, and the music usually holds it together (non-diegetic). Ask: what montage have you watched this week?' });
K.isys(sMont, { term: 'Montage', fact: 'lots of short shots', check: 'What do we call lots of short shots cut together?', reverse: 'What is a montage?',
  say: 'A montage is lots of short shots cut together.' });

K.info({ title: 'Fast or slow?', standfirst: 'How long each shot lasts changes how the scene feels.',
  points: [['Pace', 'How fast the shots change: short shots feel fast, long shots feel slow.'],
    ['Transitions', 'How one shot changes to the next: a cut, a fade, a dissolve, a wipe.'],
    ['Shot reverse shot', 'Cutting between two people facing each other: the Chaser, then the contestant.']],
  img: img('the_chase.jpg'), imgLabel: 'The Chase · ITV',
  notes: 'One per click. Pace: tap the desk at each cut of any trailer; the taps speed up near the end to build excitement. Transitions: a cut is instant and the most common; a fade goes to or from black; a dissolve melts one shot into the next; a wipe pushes one off the screen. Draw each with your hands. Shot reverse shot: The Chase\'s head-to-head, back and forth, so we feel the battle.' });

K.info({ title: 'Sound and the cut', standfirst: 'Editors use sound to join shots, or to leave a gap.',
  points: [['Sound bridge', 'A sound that carries on over a cut into the next scene.'],
    ['Silence', 'No sound, on purpose: it builds tension or makes a moment count.']],
  img: img('five_nights_at_freddys_ballpit.jpg'), imgLabel: 'Five Nights at Freddy\'s (2023) · Universal / Blumhouse',
  notes: 'One per click. Sound bridge: the school bell rings in one shot and keeps ringing as we cut to an empty corridor; it ties the two places together. Silence: in Five Nights at Freddy\'s everything goes quiet before an animatronic moves. The audience leans in, then jumps. Task 4\'s last two questions go back to Clip 1 for both.' });

K.choice({ title: 'Look, then cut', question: 'On Match of the Day, a player looks up at the big screen. The next shot shows the replay on that screen. Which edit?',
  options: ['Shot reverse shot', 'Montage', 'Sound bridge', 'Eyeline match'], answer: 'D',
  notes: 'Answer D: he looks, then we see what he sees. A cuts between two people facing each other. B is lots of short shots. C is a sound carrying over a cut.' });

K.clip({ title: 'Clip 2: Up', from: '0:00', to: 'end', where: 'Click to play · also on the page in Task 4', video: UP,
  img: img('up_clip_wedding.jpg'), imgLabel: 'Up (2009) · Disney / Pixar',
  questions: ['Tap your desk at every cut.', 'Where do the taps get faster?'],
  notes: 'Drive clip "Up - montage and pace.mp4" (0:55, Y10/media.md), from the "Married Life" montage (the sad parts left out): the wedding, cloud gazing, the ties, old Carl and Ellie. Play it twice, tapping the second time. Don\'t explain why it speeds up: Task 4 asks.' });

K.task({ title: 'You\'re the editor', mins: 18, unlock: 'ogre', where: WHERE,
  steps: ['Task 3 · Edit the scene: put seven shots from Piper in order.',
    'Task 4 · Montage and pace: Clip 2 for questions 2–7, Clip 1 for 8 and 9.',
    'Finished? ★ Plan a montage for a trailer.'],
  criteria: ['Look, then what they see', 'Montage = lots of short shots', 'Short shots feel fast'],
  notes: 'Unlock word OGRE opens Tasks 3 and 4 and ★ Plan a montage. Teacher mode or "outwood" opens every part. Task 3: drag the shots or use the arrow buttons; a red card says whether it goes earlier or later; a wrong check costs 10 s. Students see the real scene in Task 5. Task 4: nine questions.' });

// ── Part 3: re-sound it (Task 5 with Clip 3, ★ Swap and improve) ──
K.clip({ title: 'Clip 3: Piper, no sound', from: '0:00', to: 'end', where: 'Click to play · also on the page in Task 5', video: PIPER,
  img: img('piper_shot_crab.jpg'), imgLabel: 'Piper (2016) · Disney / Pixar',
  questions: ['Watch it in silence. How do you feel about the wave?', 'Now imagine it funny. What would you hear?'],
  notes: 'Drive clip "Piper - silent clip.mp4" (0:52, Y10/media.md): Piper\'s first wave, with the sound taken out. Now they see the scene they edited in Task 3. Hum a few scary notes as the wave rises, then try a comedy "boing" as Piper pops up fluffy. Same pictures, a different feeling: that is the task.' });

K.info({ title: 'Audacity in four steps', standfirst: 'Headset on. Two versions: tense, then funny.',
  points: [['Record', 'The red ● button records the headset mic: your foley, your voice.'],
    ['One track each', 'Every sound goes on its own track. Drag in sounds from the kit too.'],
    ['Line it up', 'Drag each sound to its time. Play the clip and Audacity together.'],
    ['Export', 'File › Export › Export as MP3: Tense.mp3 and Funny.mp3.']],
  notes: 'One per click. Demo it live: record a two-second foley sound (scrunch paper close to the mic), drag it along the time line, play it. Space plays and stops. The sound kit (eight BBC effects) is on the page under Task 5; students download one and drag it into Audacity. Plan first (boxes 2–4), then record. Attach both MP3s to the Classroom post.' });

K.modelAnswer({ title: 'What a good answer sounds like', question: 'How does the music in Jaws make the audience feel about the sea?', key: ['Technique', 'Evidence', 'Effect'],
  parts: [['Technique', 'The film uses non-diegetic music before the shark appears.'],
    ['Evidence', 'Two low notes get faster and louder, but the swimmers carry on playing.'],
    ['Effect', 'This makes the audience feel tense, because we know the danger is coming and they don\'t.']],
  notes: 'Read it once, then ask: which word is the technique? What did the writer hear? How does it make us feel? Box 5 of Task 5 compares their own two versions the same way: what sound, where, and what the audience feels. It must use the word audience and a mood word (tense or funny).' });

K.task({ title: 'Re-sound it', mins: 25, unlock: 'sandpiper', where: WHERE,
  steps: ['Task 5 · Re-sound it: box 1 on Clip 2, then plan both versions (boxes 2–4).',
    'Record the tense and the funny version in Audacity. Export both as MP3.',
    'Write box 5, then attach Tense.mp3 and Funny.mp3 to Classroom.',
    'Finished? ★ Swap and improve with a partner.'],
  criteria: ['Foley and the kit, each on its own track', 'Silence before the wave hits?', 'Say how the audience feels'],
  notes: 'Unlock word SANDPIPER opens Task 5 and ★ Swap and improve. Task 5 is evidence for Classroom: each box needs its words (montage and pace; non-diegetic and silence; foley and diegetic; cut or continuity and sound bridge; audience and tense or funny). Short of time? One version in class, the other next lesson.' });

K.plenary({ lesson: LESSON, task: 'Pick one sound or one edit from today. What did it do, and how did it make the audience feel?',
  starter: '"In ___, the ___ makes the audience feel ___ because ___."',
  notes: 'Exit ticket. Listen for a technique and an effect, not just a description. Push: what if it had been silent, or cut slower? 6.3 next.' });

K.write(OUT);
