// Y9 Creative Media taster, Lesson 2: Lights, Camera, Shot Types. Hub page: Y9/Creative_Media/L2_Lights_Camera_Shot_Types/.
// Run make_l2_pictures.mjs first: it draws the shot types and angles, and makes the cover and the three Looks.
//
//   node build_L2.cjs   → L2_Lights_Camera_Shot_Types.pptx
//
// The slides never show a still from the page's Warm-up or Task 1: students name those themselves.

const path = require('path');
const { createDeck } = require('./cm_kit.cjs');

const OUT = process.env.DECK_OUT || path.join(__dirname, 'L2_Lights_Camera_Shot_Types.pptx');
const AI = 'AI-generated, not a real artist';
const LESSON = 'Why does a music video show you that shot, at that moment?';

const K = createDeck({ lesson: 2, title: 'Lesson 2: Lights, Camera, Shot Types', setup: [
  'Assign "Lights, Camera, Shot Types" from the hub, so scores and evidence come back to Classroom.',
  'Open Premiere Pro before the lesson: the first start is slow. Have four clips and one artist cut-out in your own Creative Media folder for the demo.',
  'Their artist from Lesson 1 appears at the top of the page. If it says "Who is your artist?", they click it and pick.',
  'Unlock word: ACTION opens Part 2 (plan, make and explain the cut), after the timeline slide.',
  'Timings: recap 4, teaching 9, Part 1 tasks 10, planning 5, Part 2 tasks 29, exit 3. Short of time? Skip the Star steps: the artist can go in next lesson.',
] });

const RECALL = [
  { tag: 'Last lesson', q: 'Which word means "part of an industry"?', options: ['Audience', 'Sector', 'Genre', 'Layer'], a: 1 },
  { tag: 'Last lesson', q: 'A comic is in which media sector?', options: ['Interactive', 'Games', 'Print', 'Radio'], a: 2 },
  { tag: 'Last lesson', q: 'What does black do on a layer mask?', options: ['Hides', 'Shows', 'Deletes', 'Darkens'], a: 0 },
  { tag: 'Last lesson', q: 'Your cover is finished and you want to share it. What do you do to it?', options: ['Rename it', 'Copy it', 'Zip it', 'Export it'], a: 3 },
];
K.recall({ questions: RECALL, notes: 'All from Lesson 1, and all used today: they make a music video (audio / moving image: ask which sector it is), their artist has been cut out with a mask, and they export again at the end. Everyone writes four letters.' });
K.recall({ questions: RECALL, answers: true, notes: 'Tick or fix. For 3, ask: why is hiding better than deleting? (You can get it back.) Today their artist comes ready cut out, so they can stand in front of a video.' });

K.cover({ line: 'Lights, Camera, Shot Types', standfirst: 'By the end of today, your artist will be in a music video like this one.',
  img: 'l2_cover.jpg', alt: 'A strip of film with three frames: a city at night, the artist Kairo in front of a stage, and a microphone', credit: `Kairo: ${AI}`,
  notes: 'Three shots: a city, the artist on a stage, a microphone. Ask: what do you notice about the order? Take one or two ideas and leave it open. Kairo is AI-generated, not a real artist.' });

K.questions({ topic: 'How do media teams get people to notice something new?', lesson: LESSON,
  notes: 'Last lesson they made the cover for their artist\'s first single. Today it gets a video. The question comes back in the exit ticket.' });

// ── Part 1: shot types and angles ──
const DRAWN = 'One singer, one stage. Only the camera moves.';
const sFar = K.frames({ title: 'Shot types: far away', lead: DRAWN, list: [
  { img: 'l2_draw_els.jpg', alt: 'A huge stage with lights and a crowd, and a tiny singer in the middle', name: 'Extreme long shot', see: 'A huge place. The person is tiny.' },
  { img: 'l2_draw_ls.jpg', alt: 'The singer on the stage, from head to toe', name: 'Long shot', see: 'The whole body, head to toe.' }],
  notes: 'Two shots on this slide, three on the next: one click each. Ask before you click: if the camera moves closer, what do we lose? (The lights, the crowd, the size of the place.)\nAn extreme long shot tells us where we are. A long shot lets us see someone move or dance.' });
K.isys(sFar, { term: 'Shot type', fact: 'how much we see', check: 'What tells you how much we see?', reverse: 'What does the shot type tell you?',
  say: 'The shot type is how much we see: a whole place, a whole person, or just a face.' });

K.frames({ title: 'Shot types: closer and closer', lead: 'The closer we get, the more we feel.', list: [
  { img: 'l2_draw_ms.jpg', alt: 'The singer from the waist up', name: 'Mid shot', see: 'From the waist up.' },
  { img: 'l2_draw_cu.jpg', alt: 'The singer\'s whole face', name: 'Close-up', see: 'The whole face.' },
  { img: 'l2_draw_ecu.jpg', alt: 'The singer\'s eyes, nose and mouth fill the picture', name: 'Extreme close-up', see: 'Only part of the face.' }],
  notes: 'One click each. Show it with your hands on your own body: waist up, whole face, just the eyes. Students copy you: call out a shot type and they frame themselves with their hands.\nA close-up can also be a thing: hands on a guitar, a microphone.' });

K.hinge({ title: 'Which shot type?', question: 'How much of the man can we see? Which shot type is this?', img: 'l2_clip_walker.jpg', alt: 'A man walking away down a street at night, seen from head to toe', credit: 'Pexels',
  options: ['Close-up', 'Long shot', 'Extreme close-up'], answer: 'B',
  notes: 'Whiteboards: one letter. Answer B: we see him from head to toe. A and C would show only his face, or part of it. Ask: how would we make it a mid shot? (Move closer: cut him off at the waist.) This is one of the clips they can use later.' });

const sAngle = K.columns({ title: 'Camera angles change the feeling', lead: 'Same singer, same stage. What changes when the camera moves?', imgH: 2.0,
  cols: [{ head: 'Low angle', img: 'l2_draw_low.jpg', alt: 'A camera near the floor, pointing up at the singer', points: ['The camera points up.', 'They seem powerful.'] },
    { head: 'High angle', img: 'l2_draw_high.jpg', alt: 'A camera high on a pole, pointing down at the singer', points: ['The camera points down.', 'They seem small.'] }],
  notes: 'One click each. Act it: stand tall while a student crouches and looks up at you, then swap. Ask: how do I seem from down there?\nAsk which one their own artist would want, and why. Clues to look for in Task 2: from a low angle you often see sky or ceiling; from a high angle you see the tops of heads.' });
K.isys(sAngle, { term: 'Camera angle', fact: 'where the camera points', check: 'What do we call where the camera points?', reverse: 'What does camera angle mean?',
  say: 'The camera angle is where the camera points: up, down or level.' });

K.look({ title: 'Why that shot? A worked example', img: 'l2_beach_mid.jpg', alt: 'A man in a raincoat on an empty beach at dawn, seen from the waist up', credit: 'Coldplay, "Yellow" (Parlophone)', pillar: 'info',
  points: [['What shot type is it?', 'A mid shot: from the waist up.'], ['What do we notice?', 'His face, and an empty beach.'], ['So why use it?', 'We feel close to him, and he is alone.']],
  notes: 'I do: say each question, think aloud, then click. This is how to do Task 3.\nFun fact: the whole "Yellow" video is one shot with no cuts. He walks along a beach, and the shot type changes because he moves nearer to the camera and further away.' });

K.task({ title: 'Part 1: name it, find it, explain it', mins: 10,
  steps: [['Warm-up', 'Put five shots in order, far to close.'], ['Task 1', 'Name the shot in six real stills.'], ['Task 2', 'Find the clues for low and high angles.'], ['Task 3', 'Say why each shot was chosen.']],
  extra: '★ Finished? You\'re the director: write the plan for your artist\'s video.',
  notes: 'Open the page from the Classroom assignment. Check the top of the page: does it show their artist? In Task 1, guessing early earns more stars, but a wrong guess costs time. The ★ is a long piece of writing, for anyone waiting for Part 2.' });

// ── Part 2: plan, make, explain ──
K.pictures({ title: 'Start wide, then move in', lead: 'The first shot shows us where we are. It is called the establishing shot.',
  pics: [{ img: 'l2_clip_red_crowd.jpg', alt: 'A huge crowd under red lights', cap: 'Where are we?' },
    { img: 'l2_clip_drummer.jpg', alt: 'A drummer behind his drums under gold lights', cap: 'Who is here?', link: '→' },
    { img: 'l2_clip_keys.jpg', alt: 'A close-up of the keys of a keyboard', cap: 'What matters?', link: '→' }],
  foot: 'Clips: Pexels',
  notes: 'One click per picture. Ask: what would happen if we started with the keyboard? (We would not know where it is.) Some directors do that on purpose, to make us wonder: that is the ★ in Part 2.\nThese are from the clip pack, so students will pick from them in Task 4.' });

K.hinge({ title: 'Which clip goes first?', question: 'You want people to know, straight away, that your video is at a huge concert. Which clip is your establishing shot?',
  options: ['Fingers on a guitar, close up', 'A singer holding a microphone, from the waist up', 'Thousands of people facing a stage'], answer: 'C',
  notes: 'Whiteboards: one letter. Answer C: it shows the whole place. A and B tell us there is music, but not where. Ask: what could come next?' });

const sTime = K.timeline({ title: 'Your video is built on a timeline', lead: 'Each row is a track. A higher track covers the ones below it.',
  clips: [{ img: 'l2_clip_city.jpg', alt: 'City clip', name: '1 · City' }, { img: 'l2_clip_stage.jpg', alt: 'Stage clip', name: '2 · Stage' },
    { img: 'l2_clip_hands.jpg', alt: 'Hands up clip', name: '3 · Hands up' }, { img: 'l2_clip_mic.jpg', alt: 'Microphone clip', name: '4 · Microphone' }],
  look: 'The Look: it changes the colour of everything below it', artist: { img: 'cutouts/AI_Kairo_cutout.png', alt: `Kairo, cut out (${AI})`, name: 'Your artist' }, over: 2,
  notes: 'The four clips are there already: that is their plan from Task 4. Click 1: the Look goes on V3. Click 2: their artist goes on V2, in front of the Stage clip.\nAsk: what would happen if the artist were on V1? (They would be a shot on their own, with nothing behind them.) Kairo is AI-generated, not a real artist.' });
K.isys(sTime, { term: 'Timeline', fact: 'clips in order', check: 'What shows your clips in order?', reverse: 'What does a timeline show?',
  say: 'A timeline shows your clips in order, from left to right.' });

K.task({ title: 'Part 2: make your first cut', mins: 29, unlock: 'ACTION',
  steps: [['Task 4', 'Pick 4 clips. Choose where your artist stands.'], ['Task 5', 'Follow the steps in Premiere Pro.'], ['Task 6', 'Explain two of your choices.']],
  extra: '★ Finished? Closer and closer: add three more shots.',
  notes: 'Task 4 first, about 5 minutes: its button downloads their clips and their artist. Files go into Creative Media on H: before Premiere opens. When most have their files, stop everyone for the demo (next slide), then let them go.\nGive a 7-minute warning: save, export, hand in the MP4. The project must be saved in Creative Media, as they need it after Christmas.' });

K.columns({ title: 'Watch the demo', lead: 'Hands off the mouse. Watch, then carry on.',
  cols: [{ head: 'Build and Look', points: ['1. Drag the clips in order', '2. Adjustment layer on V3', '3. Pick a Look'] },
    { head: 'Trim', points: ['1. Lock V3', '2. Cut with the Razor (C)', '3. Ripple Delete'] },
    { head: 'Star', points: ['1. Artist on V2', '2. Match the clip\'s length', '3. Scale: 100, then 108'] }],
  notes: `LIVE DEMO in Premiere Pro, about 5 minutes. Click to show each group, then do it. The group names match the step card in Task 5.
BUILD AND LOOK: File > Import, four clips and a cut-out. Drag shot 1 to the timeline, then the rest, touching. Project panel, File > New > Adjustment Layer > OK. An adjustment layer is a see-through clip: what you do to it changes everything below. Drag it to V3 (leave V2 empty) and stretch it over all four. Window > Lumetri Color > Creative > Look.
TRIM: click the padlock on V3. C for the Razor, click where the best part ends, V for the Selection tool, right-click the piece > Ripple Delete: it goes and the gap closes. Unlock V3 and pull its right edge back.
STAR: drag the cut-out to V2 above its clip, match the length. Window > Effect Controls. Playhead at the start: click the stopwatch next to Scale (100). Playhead at the end: type 108. A still photo looks odd over a moving clip, so this makes them move slowly towards us.` });

K.pictures({ title: 'One Look changes the mood', lead: 'Which of your artist\'s three mood words does your Look match?',
  pics: [{ img: 'l2_look_none.jpg', alt: 'Kairo on a street at night, in its normal colours', cap: 'No Look' },
    { img: 'l2_look_cold.jpg', alt: 'The same picture in cold blue', cap: 'Cold and lonely' },
    { img: 'l2_look_warm.jpg', alt: 'The same picture in rich orange', cap: 'Warm and bold' }],
  foot: `Kairo: ${AI}  ·  Street: Pexels`,
  notes: 'One click each, while they work. Before each caption, ask for a mood word. This is the second question in Task 6: which Look did you choose, and how does it suit your artist?' });

// ── Feedback and exit ──
K.columns({ title: 'Show a partner your cut', lead: 'One minute each. Watch it once, then answer.', pillar: 'feedback', reveal: false,
  cols: [{ head: 'Ask them', points: ['Where does my video happen?', 'What is my artist like?'] },
    { head: 'If they can\'t tell', points: ['Start with a wider shot.', 'Try another Look.'] }],
  notes: 'Pairs, 2 minutes. If a partner can\'t say where it is, the establishing shot needs changing. If the mood doesn\'t match the artist\'s words, try another Look. Not finished? Show the timeline as it is.' });

K.plenary({ lesson: LESSON, ask: 'Choose one shot in your video. Name its shot type, and say why you put it there.',
  starter: 'My … shot comes first / next / last because …',
  notes: 'Take three answers. Listen for a shot type and what it does to the audience (shows the place, shows a feeling). Next lesson, after Christmas: the project opens again and becomes a teaser, cut to music.' });

K.write(OUT);
