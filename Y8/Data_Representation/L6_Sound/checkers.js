// Representing Sound (Y8 Data Representation L6): pure checking logic and sound maths, no DOM.
// Students have headphones this lesson, so almost every step has something to listen to.
//
// Tasks (all scored):
//   0  Sound is a wave      match sounds to waves: a taller wave (bigger amplitude) is louder; then loudness over time
//   1  Sampling             read the wave's height at each sample, write it in binary, then plot binary samples and hear them
//   2  Sample rate          count samples per second and see which rebuild is closer; put clips in order of sample rate by ear
//   3  Bit depth            fewer bits = fewer heights (doubling, as in L5); put clips in order of bit depth by ear
//   4  Quality or size?     change sample rate and bit depth, hear it and see the file size; pick the lowest settings that
//                           are good enough for a use, and explain why
//   5  Plenary              5 in a row
// Sound Lab (free play) and Sound Rush (game) are extensions, not scored. Sound Rush starts with this lesson only,
// then brings in text and images (L5), logic gates (L4), hex (L3), binary adding (L2) and binary ↔ denary (L1).

export const TASK_COUNT = 6;

// ── Random numbers (seeded per student, so a reload shows the same question) ──
export function seededRandom(seed) {
  let s = 0;
  for (const ch of String(seed).toUpperCase()) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  // Mix the bits (MurmurHash3 finaliser), so nearby seeds give unrelated numbers.
  s ^= s >>> 16; s = Math.imul(s, 0x85ebca6b) >>> 0;
  s ^= s >>> 13; s = Math.imul(s, 0xc2b2ae35) >>> 0;
  s ^= s >>> 16;
  if (!s) s = 1;
  const next = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;  s >>>= 0;
    return s / 4294967296;
  };
  for (let k = 0; k < 4; k++) next();   // warm up
  return next;
}

export function shuffled(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];
const LETTERS = ['A', 'B', 'C', 'D'];

// ═══════════════ SOUND MATHS ═══════════════
// Every sound is made at 44,100 samples per second, 16 bits (CD quality), then "re-recorded" at lower settings:
// each sample is held until the next one (the staircase students draw), and rounded to the heights the bit depth has.
export const CD_RATE = 44100;
export const RATES = [2000, 4000, 8000, 11025, 22050, 44100];
export const DEPTHS = [1, 2, 3, 4, 8, 16];

// x is a height from -1 to 1. With `bits` bits there are 2^bits heights, evenly spaced, and one of them is 0, as in a
// real recording (signed numbers: 2 bits store -1, -0.5, 0, 0.5). So a quiet sound or a pause rounds to silence, and a
// low bit depth sounds hissy and crunchy but never louder. (Heights spread from -1 to 1 with no 0 turned every pause
// into a loud buzz.)
export function quantise(x, bits) {
  const half = 2 ** (bits - 1);
  const lvl = Math.max(-half, Math.min(half - 1, Math.round(x * half)));
  return lvl / half + 0;   // + 0 turns -0 into 0
}

// The sound as the computer would store it at `rate` samples per second and `bits` bits per sample.
export function degrade(src, srcRate, rate, bits) {
  const out = new Float32Array(src.length);
  const step = srcRate / rate;
  for (let i = 0; i < src.length; i++) out[i] = quantise(src[Math.floor(Math.floor(i / step) * step)], bits);
  return out;
}

// Bits for one second of sound: one sample of `bits` bits, `rate` times a second.
export const bitsPerSecond = s => s.rate * s.bits;
export const fmtRate = r => r.toLocaleString('en-GB');

function normalise(buf, peak = 0.9) {
  let m = 0;
  for (const v of buf) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < buf.length; i++) buf[i] *= peak / m;
  return buf;
}

// A bright 4-second tune: plucked notes with lots of high harmonics, a bass line and a hi-hat, so that a low
// sample rate (high sounds lost, a buzzy edge) and a low bit depth (hiss and crackle) can both be heard.
const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99 };
const MELODY = ['E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'E5', null, 'D5', 'C5', 'A4', 'C5', 'D5', 'E5', 'C5', null];
const BASS = ['C4', 'C4', 'A4', 'A4', 'G4', 'G4', 'C4', 'C4'];
export function tuneSamples(rate = CD_RATE) {
  const beat = 0.25, len = Math.round(rate * beat * MELODY.length);
  const out = new Float32Array(len);
  const noise = seededRandom('hi-hat');
  MELODY.forEach((n, k) => {
    const t0 = Math.round(k * beat * rate);
    const span = Math.min(len - t0, Math.round(rate * beat * 1.8));
    if (n) for (let i = 0; i < span; i++) {
      const t = i / rate, env = Math.exp(-t * 6) * Math.min(1, t * 400);
      let v = 0;
      for (let h = 1; h <= 9; h++) v += Math.sin(2 * Math.PI * NOTE[n] * h * t) / (h * 0.9);
      out[t0 + i] += 0.5 * env * v;
    }
    // hi-hat on every beat: a short burst of noise with its low sounds taken out
    let prev = 0;
    for (let i = 0; i < Math.round(rate * 0.05) && t0 + i < len; i++) {
      const w = noise() * 2 - 1, hp = w - prev;
      prev = w;
      out[t0 + i] += 0.35 * hp * Math.exp(-i / rate * 70);
    }
  });
  BASS.forEach((n, k) => {
    const t0 = Math.round(k * beat * 2 * rate), f = NOTE[n] / 2;
    for (let i = 0; i < Math.round(rate * beat * 2) && t0 + i < len; i++) {
      const t = i / rate;
      out[t0 + i] += 0.45 * Math.exp(-t * 2.5) * Math.min(1, t * 200) * Math.sin(2 * Math.PI * f * t);
    }
  });
  return normalise(out);
}

// One test tone: `secs` long, its loudness following env(t) from 0 to 1 (t from 0 to 1).
export const ENVS = {
  up:    { name: 'Gets louder',            f: t => t },
  down:  { name: 'Gets quieter',           f: t => 1 - t },
  swell: { name: 'Quiet, loud, then quiet', f: t => Math.sin(Math.PI * t) },
  dip:   { name: 'Loud, quiet, then loud',  f: t => Math.abs(Math.cos(Math.PI * t)) },
};
export function toneSamples(rate, secs, amp, env = () => 1, freq = 330) {
  const n = Math.round(rate * secs), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / rate, edge = Math.min(1, t * 80, (secs - t) * 80);
    out[i] = amp * edge * env(t / secs) * (0.8 * Math.sin(2 * Math.PI * freq * t) + 0.2 * Math.sin(4 * Math.PI * freq * t));
  }
  return out;
}

// A student's samples (heights 0..top) played as a sound: one wave = the samples in order, repeated `freq` times a second.
export function loopSamples(vals, top, rate, secs = 1.5, freq = 165) {
  const n = Math.round(rate * secs), out = new Float32Array(n), per = rate / freq;
  for (let i = 0; i < n; i++) {
    const k = Math.floor((i % per) / per * vals.length);
    const edge = Math.min(1, i / rate * 60, (n - i) / rate * 60);
    out[i] = 0.7 * edge * ((vals[k] ?? top / 2) / top * 2 - 1);
  }
  return out;
}

// ═══════════════ WAVES ON A GRAPH ═══════════════
// A smooth wave: y(t) for t from 0 to 1 (1 second on the graph), between -1 and 1.
export function waveShape(rnd) {
  return { f: pick([1.5, 2, 2.5], rnd), ph: rnd() * 2 * Math.PI, a2: 0.15 + rnd() * 0.25 };
}
export const waveAt = (w, t) => (Math.sin(2 * Math.PI * w.f * t + w.ph) + w.a2 * Math.sin(4 * Math.PI * w.f * t + w.ph * 1.3)) / (1 + w.a2);
// Heights 0..top at n equally spaced samples (the middle of n equal slices of the second).
export const sampleTimes = n => Array.from({ length: n }, (_, k) => (k + 0.5) / n);
export const heightAt = (w, t, top) => Math.min(top, Math.max(0, Math.round((waveAt(w, t) + 1) / 2 * top)));
// The nearest of the 2^bits heights a sample can have, on the same 0–1 scale as the graph.
export const snapLevel = (v01, bits) => Math.round(v01 * (2 ** bits - 1)) / (2 ** bits - 1);

// Whole-number heights for reading off a graph: never flat, at least 4 different heights, never the same twice in a row.
function readHeights(rnd, n, top = 7) {
  for (;;) {
    const w = waveShape(rnd);
    const v = sampleTimes(n).map(t => heightAt(w, t, top));
    if (new Set(v).size >= 4 && v.every((x, k) => !k || x !== v[k - 1])) return v;
  }
}

// A smooth curve through the sample points (Catmull-Rom), so every sample sits exactly on a whole-number height.
// Returns [x, y] pairs: x in sample slots (sample k at x = k + 0.5), y in heights.
export function curveThrough(vals, per = 12) {
  const p = [vals[0] - (vals[1] - vals[0]), ...vals, vals.at(-1) + (vals.at(-1) - vals.at(-2))];
  const pts = [];
  // Half a slot before the first sample and after the last one.
  for (let seg = 0; seg <= vals.length; seg++) {
    const [a, b, c, d] = [p[Math.max(0, seg - 1)], p[seg], p[seg + 1], p[Math.min(p.length - 1, seg + 2)]];
    for (let s = 0; s < per; s++) {
      const t = s / per, x = seg - 0.5 + t;
      if (x < 0 || x > vals.length) continue;
      const y = 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      pts.push([x, y]);
    }
  }
  return pts;
}

// ═══════════════ LADDERS ═══════════════
// One question at a time, as in Lessons 1–5. keep: a wrong answer brings the same question back with the right answers
// kept, the wrong ones emptied and a hint; prove: after fixing it, one more like it. ext: a ★ extension after the
// task is passed. fold: the method box folds away. Listening questions never keep: a wrong order gets new clips.
export const LADDERS = {
  0: [
    { kind: 'loud', keep: true, help: 'Play each sound. Then drag each wave\'s letter under the sound it makes. A taller wave is a louder sound.' },
    { kind: 'shape', keep: true, prove: true, help: 'These sounds change as they play. Listen to each one, then match it to its wave. Watch how the height changes from left to right.' },
    { kind: 'why', set: 'amp', fold: true, help: 'Drag the words into the gaps. Two words are not needed.' },
  ],
  1: [
    { kind: 'read', n: 8, keep: true, help: 'Watch sample 1 being read. Then do the same for the others: go up each dotted line to the dot, then straight across to the scale. Type the height.' },
    { kind: 'read', n: 6, bin: true, keep: true, prove: true, fold: true, help: 'Watch sample 1: read its height, then turn it into 3 bits with 4 2 1. Then do the same for the others. This is how the computer stores the sound.' },
    { kind: 'plot', n: 8, keep: true, prove: true, fold: true, help: 'You are the computer now. Watch sample 1 being plotted. Then turn each other code into denary and tap that height in its column. Then play your samples as a sound.' },
  ],
  2: [
    { kind: 'ratecount', keep: true, help: 'Each graph shows 1 second of the same wave. Count the samples (the dots) on each one: that is its sample rate. Then listen to the tune at a low and a high sample rate.' },
    { kind: 'rank', src: 'tune', what: 'rate', help: 'Three recordings of the same tune. Play all three, then put them in order of sample rate. Listen for the high sounds and a buzzy edge.' },
    { kind: 'rank', src: 'voice', what: 'rate', fold: true, help: 'Now a voice. Play all three, then put them in order of sample rate. Which one is clearest?' },
  ],
  3: [
    { kind: 'levels', keep: true, help: 'Watch 1 bit being done. Then tap 2, 3 and 4 bits: each time, count the heights on the left of the graph and listen to the tune. Use the pattern for 5 bits.' },
    // Broken down as in L5's bits per pixel (Nick, 2026-12-10): count bits per sample, see why a bit doubles the codes,
    // the doubling ladder, then bit depth from the codes. The levels step already plays the tune at each bit depth,
    // so one listening test (the voice) ends the task.
    { kind: 'bitcount', keep: true, prove: true, fold: true, help: 'Each box is one sample. Count the boxes to get the samples. Then count the 0s and 1s inside just ONE box: that is the bits per sample.' },
    { kind: 'build', keep: true, fold: true, help: 'See why one more bit doubles the heights. Watch the first column being done, then do the same for the other 2-bit codes: copy it with a 0 in front, then with a 1 in front. Then count your codes.' },
    { kind: 'ladder', keep: true, prove: true, fold: true, help: 'Go down the ladder. Each row has one more bit than the row above, so it has double the heights of the row above.' },
    { kind: 'lev', keep: true, fold: true, help: 'Each box is one sample. Count the bits in one box: that is the bit depth. Then work out how many heights a sample can have.' },
    { kind: 'rank', src: 'voice', what: 'bits', fold: true, help: 'Now listen. Three recordings of the same voice. Play all three, then put them in order of bit depth. Listen for hiss and crackle.' },
  ],
  4: [
    { kind: 'effect', keep: true, help: 'Headphones on. Press Play, then move the two sliders while it plays and listen. Watch the file size too. Then fill in the table.' },
    { kind: 'choose', fold: true, help: 'Play every recording. Pick the one with the smallest file that is still good enough for the job.' },
    { kind: 'why', set: 'size', fold: true, help: 'Drag the words into the gaps to explain. Two words are not needed.' },
  ],
};
export const STEP_COUNT = Object.fromEntries(Object.entries(LADDERS).map(([t, steps]) => [t, steps.filter(st => !st.ext).length]));
export const isExtStep = (task, step) => !!LADDERS[task][step]?.ext;

// Loudness of the three waves in Task 1: clearly different by ear.
export const AMPS = [0.95, 0.45, 0.12];

// Recordings to put in order: [best, middle, worst]. Far apart, so the order can be heard.
export const RANKS_SET = {
  rate: { tune: [44100, 8000, 2000], voice: [22050, 5000, 2000] },
  bits: { tune: [16, 5, 2], voice: [16, 5, 3] },
};
export const RANK_WORDS = ['Highest', 'Middle', 'Lowest'];

// Pick the lowest settings that are good enough. bad: why it is not good enough. The answer is the smallest file
// that is good enough; the biggest is just as good but far bigger.
export const SCENARIOS = [
  { id: 'voice', src: 'speech', job: 'A podcast of famous speeches, for listening on a weak phone signal. Every word must be clear, and the file must be small.',
    opts: [
      { rate: 2000, bits: 16, bad: 'the words are muffled' },
      { rate: 22050, bits: 3, bad: 'it crackles too much' },
      { rate: 8000, bits: 8, ok: true },
      { rate: 44100, bits: 16 },
    ] },
  { id: 'music', src: 'music', job: 'A music stream for listening on the bus. It must still sound like good music, but the connection is slow.',
    opts: [
      { rate: 4000, bits: 16, bad: 'the high sounds are lost' },
      { rate: 44100, bits: 3, bad: 'it crackles, and the quiet parts cut out' },
      { rate: 22050, bits: 16, ok: true },
      { rate: 44100, bits: 16 },
    ] },
];

const EFFECTS = [
  { text: 'Higher sample rate', quality: 'Better', size: 'Bigger' },
  { text: 'Lower sample rate', quality: 'Worse', size: 'Smaller' },
  { text: 'Higher bit depth', quality: 'Better', size: 'Bigger' },
  { text: 'Lower bit depth', quality: 'Worse', size: 'Smaller' },
];
const WHYS = {
  amp: [
    { id: 'amp1', text: 'Sound travels as a ___. The height of the wave is called its ___. A taller wave sounds ___.',
      a: ['wave', 'amplitude', 'louder'], extra: ['quieter', 'pixel'] },
    { id: 'amp2', text: 'A quiet sound has a ___ wave and a loud sound has a ___ wave. The height of a wave is called its ___.',
      a: ['smaller', 'taller', 'amplitude'], extra: ['pixel', 'colour'] },
  ],
  size: [
    { id: 'stream', text: 'Pick the ___ file that still sounds good enough. A stream needs a small file so it doesn\'t stop to ___. Higher settings make the file ___.',
      a: ['smallest', 'buffer', 'bigger'], extra: ['biggest', 'smaller'] },
    { id: 'rate', text: 'A higher sample rate takes more ___ every second. That is closer to the real ___, but every sample needs its own bits, so the file is ___.',
      a: ['samples', 'wave', 'bigger'], extra: ['pixels', 'smaller'] },
    { id: 'depth', text: 'A higher bit depth gives every sample more ___, so each height is more ___. It sounds better, but the file is ___.',
      a: ['bits', 'accurate', 'bigger'], extra: ['pixels', 'smaller'] },
  ],
};

const bin3 = n => n.toString(2).padStart(3, '0');

// want: { part: [answer, shape] } for typed boxes; slots: { part: answer } for drag and drop and picks.
function makeQuestion(task, step, s, rnd) {
  const base = { ...s, task: +task, step };
  const want = {};
  if (s.kind === 'loud' || s.kind === 'shape') {
    // Waves A–C; sounds 1–3 play them in a shuffled order. Each sound's box wants its wave's letter.
    const looks = s.kind === 'loud' ? shuffled(AMPS, rnd) : shuffled(Object.keys(ENVS), rnd).slice(0, 3);
    const order = shuffled([0, 1, 2], rnd);
    const slots = Object.fromEntries(order.map((w, k) => ['s' + k, LETTERS[w]]));
    return { ...base, looks, order, slots, want, sounds: 3, key: looks.join() + order.join() };
  }
  if (s.kind === 'read') {
    const vals = readHeights(rnd, s.n);
    const given = [0];   // sample 1 is modelled on screen, one move at a time (demoCaptions)
    vals.forEach((v, k) => {
      if (given.includes(k)) return;
      want['h' + k] = [String(v), 'num'];
      if (s.bin) want['b' + k] = [bin3(v), 'bits3'];
    });
    return { ...base, vals, given, demo: true, top: 7, want, key: vals.join() };
  }
  if (s.kind === 'plot') {
    const vals = readHeights(rnd, s.n);
    return { ...base, vals, codes: vals.map(bin3), given: [0], demo: true, top: 7, want, key: vals.join() };
  }
  if (s.kind === 'ratecount') {
    const lo = pick([4, 5, 6], rnd), hi = pick([12, 14, 16], rnd);
    const hiIs = Math.floor(rnd() * 2);              // which graph (A or B) has the high sample rate
    const counts = hiIs ? [lo, hi] : [hi, lo];
    want.r0 = [String(counts[0]), 'num'];
    want.r1 = [String(counts[1]), 'num'];
    return { ...base, wave: waveShape(rnd), counts, slots: { close: LETTERS[hiIs] }, want, key: counts.join() };
  }
  if (s.kind === 'rank') {
    const set = RANKS_SET[s.what][s.src];
    const clips = shuffled(set.map((v, k) => ({ v, a: RANK_WORDS[k] })), rnd);
    const slots = Object.fromEntries(clips.map((c, k) => ['s' + k, c.a]));
    return { ...base, clips: clips.map(c => (s.what === 'rate' ? { rate: c.v, bits: 16 } : { rate: CD_RATE, bits: c.v })),
      slots, want, sounds: 3, key: clips.map(c => c.v).join() };
  }
  if (s.kind === 'levels') {
    // 1 bit is modelled on screen (demoCaptions): its heights are counted on the left of the graph.
    for (const d of [2, 3, 4, 5]) want['d' + d] = [String(2 ** d), 'num'];
    return { ...base, wave: waveShape(rnd), depths: [1, 2, 3, 4, 5], given: [1], demo: true, want, key: 'levels' };
  }
  if (s.kind === 'bitcount') {
    // Three sounds, each with its own bit depth; samples never equal bits, so the two can't be mixed up unnoticed.
    const ws = shuffled([1, 2, 3, 4, 5], rnd).slice(0, 3);
    const sounds = ws.map((w, k) => {
      const n = pick([3, 4, 5].filter(x => x !== w), rnd);
      let codes;
      do codes = Array.from({ length: n }, () => Math.floor(rnd() * 2 ** w).toString(2).padStart(w, '0'));
      while (new Set(codes).size < Math.min(2, n));
      want['n' + k] = [String(n), 'num'];
      want['w' + k] = [String(w), 'num'];
      return { n, w, codes };
    });
    return { ...base, sounds3: sounds, want, key: sounds.map(p => p.codes.join(' ')).join('|') };
  }
  if (s.kind === 'build') {
    const src = shuffled(['00', '01', '10', '11'], rnd);
    // The first column is done for them, step by step on screen, as the model (as in L5).
    src.forEach((c, k) => { if (k) { want['z' + k] = ['0' + c, 'bits3']; want['o' + k] = ['1' + c, 'bits3']; } });
    want.col = ['8', 'num'];
    return { ...base, src, want, key: src.join() };
  }
  if (s.kind === 'ladder') {
    // In order, so each row doubles the one above it; which rows are asked varies.
    const depths = shuffled([2, 3, 4, 5], rnd).slice(0, 3).sort((a, b) => a - b);
    depths.forEach((d, k) => { want['c' + k] = [String(2 ** d), 'num']; });
    return { ...base, depths, want, key: depths.join() };
  }
  if (s.kind === 'lev') {
    const w = pick([2, 3, 4, 5], rnd);
    const codes = shuffled(range(0, 2 ** w - 1), rnd).slice(0, 4).map(v => v.toString(2).padStart(w, '0'));
    want.dep = [String(w), 'num'];
    want.lev = [String(2 ** w), 'num'];
    return { ...base, w, codes, want, key: String(w) + codes.join() };
  }
  if (s.kind === 'effect') {
    const rows = shuffled(EFFECTS, rnd);
    const slots = {};
    rows.forEach((r, k) => { slots['q' + k] = r.quality; slots['f' + k] = r.size; });
    return { ...base, rows, slots, want, key: 'effect' };
  }
  if (s.kind === 'choose') {
    const sc = pick(SCENARIOS, rnd);
    const opts = shuffled(sc.opts.map((o, k) => ({ ...o, id: 'o' + k })), rnd);
    return { ...base, scen: sc, opts, slots: { pick: opts.find(o => o.ok).id }, want, sounds: opts.length, key: sc.id + opts.map(o => o.id).join('') };
  }
  const w = pick(WHYS[s.set], rnd);
  return { ...base, why: w, chips: shuffled([...w.a, ...w.extra], rnd), slots: Object.fromEntries(w.a.map((x, k) => ['s' + k, x])), want, key: w.id };
}

export function ladderQuestion(task, step, seed, retry = 0) {
  const s = LADDERS[task][step];
  // A new question is never the one the student has just had (when there is another one to give).
  const prev = retry > 0 ? ladderQuestion(task, step, seed, retry - 1).key : null;
  let q;
  for (let t = 0; t < 40; t++) {
    q = makeQuestion(task, step, s, seededRandom(`${seed}|L${task}|${step}|${retry}|${t}`));
    if (q.key !== prev) return q;
  }
  return q;
}

// ── Marking ──
// d = { txt, slots, h, played }: typed boxes, drag and drop boxes (and picks), plotted heights, sounds played.
function clean(text, shape) {
  const n = String(text ?? '').replace(/[\s,]+/g, '');
  return shape === 'num' && /^\d+$/.test(n) ? String(+n) : n;
}
function shapeOk(v, shape) {
  if (shape === 'num') return /^\d+$/.test(v);
  return new RegExp(`^[01]{${+shape.slice(4)}}$`).test(v);
}

export function checkLadder(q, d) {
  const results = {};
  for (const [k, [a, shape]] of Object.entries(q.want)) results[k] = clean(d.txt?.[k], shape) === a;
  for (const [k, a] of Object.entries(q.slots || {})) results[k] = d.slots?.[k] === a;
  if (q.kind === 'plot') q.vals.forEach((v, k) => { if (!q.given.includes(k)) results['p' + k] = d.h?.[k] === v; });
  return { ok: Object.values(results).every(Boolean), results };
}

// Sounds not played yet (by number), for questions that need listening.
export const unplayed = (q, d) => range(0, (q.sounds || 0) - 1).filter(k => !d.played?.[k]);

// Answers in the wrong shape, or before listening, aren't marked wrong: the student is told what's missing.
export function shapeHint(q, d) {
  if (unplayed(q, d).length) return q.kind === 'choose' ? 'Play every recording first. Use your headphones.' : 'Play every sound first. Use your headphones.';
  for (const [k, [, shape]] of Object.entries(q.want)) {
    if (shapeOk(clean(d.txt?.[k], shape), shape)) continue;
    return shape === 'num' ? 'Type a number in every number box first.' : `Type ${shape.slice(4)} bits (1s and 0s) in every binary box first.`;
  }
  if (q.kind === 'choose' && !d.slots?.pick) return 'Pick one recording first.';
  if (Object.keys(q.slots || {}).some(k => !d.slots?.[k])) return 'Drag an answer into every box first.';
  if (q.kind === 'plot' && q.vals.some((_, k) => !q.given.includes(k) && d.h?.[k] === undefined)) return 'Set the height of every sample first.';
  return '';
}

// Bit depth mixed up with "bits × 2" (3 bits → 6 heights) instead of doubling.
export function timesTwoSlip(q, d) {
  if (q.kind === 'levels') return q.depths.find(x => x > 2 && clean(d?.txt?.['d' + x], 'num') === String(x * 2)) || 0;
  if (q.kind === 'lev') return q.w > 2 && clean(d?.txt?.lev, 'num') === String(q.w * 2) ? q.w : 0;
  if (q.kind === 'ladder') return q.depths.find((x, k) => x > 2 && clean(d?.txt?.['c' + k], 'num') === String(x * 2)) || 0;
  return 0;
}

// Bits per sample mixed up with the number of samples, or with every bit in the sound: 'samples', 'total' or ''.
export function bitcountSlip(q, d) {
  if (q.kind !== 'bitcount') return '';
  const got = k => clean(d?.txt?.['w' + k], 'num');
  if (q.sounds3.some((p, k) => got(k) === String(p.n))) return 'samples';
  if (q.sounds3.some((p, k) => got(k) === String(p.n * p.w))) return 'total';
  return '';
}

// How to fix a question that comes back. Never the answer.
export function fixHint(q, d) {
  const slip = bitcountSlip(q, d);
  if (slip === 'total') return 'That is every bit in the whole sound. Bits per sample means the bits in just ONE box.';
  if (slip === 'samples') return 'That is how many samples (boxes) there are. For bits per sample, count the 0s and 1s inside one box.';
  const x = timesTwoSlip(q, d);
  if (x) return `Careful: ${x} bits is not ${x} × 2 = ${x * 2} heights. Double for every bit: 2, 4, 8…`;
  if (q.kind === 'lev' && clean(d?.txt?.dep, 'num') === '4' && q.w !== 4) return 'There are 4 boxes, but that is the number of samples. Count the 0s and 1s inside ONE box.';
  return {
    loud: 'Play the sounds again. The loudest sound goes with the tallest wave, the quietest with the smallest.',
    shape: 'Play each sound again. Does it get louder or quieter? A wave gets taller where the sound is louder.',
    read: 'Follow each dotted line up to the dot, then go straight across to the scale. Then use 4 2 1 for the bits.',
    plot: 'Turn each code into denary with 4 2 1 (101 = 4 + 1 = 5), then tap that height in the sample\'s column.',
    ratecount: 'Count every dot on each graph: each dot is one sample, and the graph is 1 second. More samples follow the wave more closely.',
    levels: 'Tap that bit depth and count the heights on the left of the graph again, or double the row above. One more bit = double the heights.',
    bitcount: 'Each box is one sample: count the boxes for samples. For bits per sample, count the 0s and 1s in one box.',
    build: 'Do what the first column does: copy the 2-bit code above, with a 0 in front in the middle row and a 1 in front in the bottom row. Then count every code, the first column too.',
    ladder: 'Find the row above the red box and double its heights. One more bit = double the heights.',
    lev: 'Each box is one sample. Count the bits inside one box. Then double for every bit: 2, 4, 8…',
    effect: 'Change one slider at a time and listen. What happened to the sound, and what happened to the file size?',
  }[q.kind] || '';
}

const ordinal = ['first', 'second', 'third', 'fourth'];
export function workingFor(q) {
  if (q.kind === 'loud') return 'The tallest wave is the loudest sound: the height of a wave (its amplitude) is how loud it is.';
  if (q.kind === 'shape') return q.looks.map((e, k) => `Wave ${LETTERS[k]}: ${ENVS[e].name.toLowerCase()}`).join('. ') + '.';
  if (q.kind === 'read') return q.vals.map((v, k) => (q.bin ? `${v} = ${bin3(v)}` : String(v))).join(', ') + '.';
  if (q.kind === 'plot') return q.codes.map((c, k) => `${c} = ${q.vals[k]}`).join(', ') + '. You played back a sound from its binary.';
  if (q.kind === 'ratecount') return `A has ${q.counts[0]} samples in 1 second and B has ${q.counts[1]}. More samples per second follow the wave more closely.`;
  if (q.kind === 'rank') {
    const best = q.clips.findIndex(c => (q.what === 'rate' ? c.rate : c.bits) === Math.max(...q.clips.map(x => (q.what === 'rate' ? x.rate : x.bits))));
    return q.clips.map((c, k) => `${k + 1}: ${q.what === 'rate' ? `${fmtRate(c.rate)} samples per second` : `${c.bits} bits per sample`}`).join(', ')
      + `. Sound ${best + 1} sounds best.`;
  }
  if (q.kind === 'levels') return 'Every extra bit doubles the heights a sample can have: 2, 4, 8, 16, 32.';
  if (q.kind === 'bitcount') return q.sounds3.map((p, k) => `Sound ${'ABC'[k]}: ${p.n} samples, ${p.w} bit${p.w > 1 ? 's' : ''} per sample`).join('. ') + '.';
  if (q.kind === 'build') return `0 in front: ${q.src.map(c => '0' + c).join(' ')}. 1 in front: ${q.src.map(c => '1' + c).join(' ')}. That is 8 codes, so 3 bits per sample = 8 heights: double the 4 from 2 bits.`;
  if (q.kind === 'ladder') return q.depths.map(d => `${d} bits = ${2 ** d} heights`).join('. ') + '.';
  if (q.kind === 'lev') return `Each sample has ${q.w} bits, so the bit depth is ${q.w}. Doubling from 2 gives ${2 ** q.w} heights.`;
  if (q.kind === 'effect') return 'A higher sample rate or bit depth: better quality, but a bigger file.';
  if (q.kind === 'choose') {
    const ok = q.opts.find(o => o.ok);
    const bad = q.opts.filter(o => o.bad).map(o => `${fmtRate(o.rate)} × ${o.bits} bits: ${o.bad}`).join('; ');
    return `${fmtRate(ok.rate)} samples per second, ${ok.bits} bits is the smallest file that is good enough. ${bad}. 44,100 × 16 bits is just as good but a much bigger file.`;
  }
  let k = 0;
  return q.why.text.replace(/___/g, () => q.why.a[k++]);
}

// The modelled first sample: one caption per move (stage 0 is the start, before anything is shown).
// The page shows the parts marked data-at="n" at stage n. Read: 1 line, 2 up, 3 across, 4 the height,
// then (with bits) 5–7 one bit per heading. Plot: 1 the bits, 2 the sum, 3 the column, 4 the dot.
export function headingSteps(v) {
  let left = v;
  return [4, 2, 1].map(h => {
    if (h <= left) { left -= h; return `${h} fits into ${left + h}: write 1, ${left} left.`; }
    return `${h} doesn't fit into ${left}: write 0.`;
  });
}
export function demoCaptions(q) {
  if (q.kind === 'levels') {
    // 1 ring the 1-bit heights' labels, 2 and 3 count them, 4 the answer
    return ['', 'Start with 1 bit per sample. The heights a sample can have are marked on the left of the graph.',
      'Count them: 0 is one height…', '…and 1 is two heights.', 'So 1 bit gives 2 heights. Write 2 in the table.',
      'Now tap 2 bits and count the heights on the left. Then 3 bits and 4 bits.'];
  }
  const v = q.vals[0], n = q.vals.length, b = v.toString(2).padStart(3, '0');
  if (q.kind === 'plot') {
    const sum = [4, 2, 1].filter(h => v & h);
    return ['', `Sample 1's bits are ${b}.`,
      sum.length > 1 ? `Use 4 2 1: the 1s are under ${sum.join(' and ')}. ${sum.join(' + ')} = ${v}.`
        : sum.length ? `Use 4 2 1: the only 1 is under ${v}, so it is ${v}.` : 'Use 4 2 1: there are no 1s, so it is 0.',
      `So go up column 1 to height ${v}…`,
      `…and tap it. Now do the same for samples 2 to ${n}, then play your samples.`];
  }
  const caps = ['', 'Sample 1 is taken at dotted line 1.', 'Go up the dotted line to the dot…',
    `…then straight across to the scale: the dot is at height ${v}.`, `So sample 1's height is ${v}.`];
  if (q.bin) caps.push(...headingSteps(v).map((t, k) => (k ? t : `Now turn ${v} into 3 bits with 4 2 1. ${t}`)), `So sample 1 is stored as ${b}. Now do the same for samples 2 to ${n}.`);
  else caps.push(`Now do the same for samples 2 to ${n}.`);
  return caps;
}

export function cooldownSeconds(wrongInARow) {
  return [5, 10, 15][Math.min(Math.max(wrongInARow, 1), 3) - 1];
}

// ═══════════════ PLENARY (Task 6) ═══════════════
export const PLENARY_LENGTH = 5;
export const PLENARY_POOL = [
  { id: 'sample', q: 'What is a sample?', a: 'a', opts: [
    ['a', 'One measurement of the wave\'s height'], ['b', 'One second of sound from a recording'],
    ['c', 'The very loudest part of a sound wave'], ['d', 'A short clip cut out of a pop song']],
    why: 'A sample is one measurement of the height (amplitude) of the wave, stored in binary.' },
  { id: 'rate', q: 'What is sample rate?', a: 'b', opts: [
    ['a', 'The number of bits in each sample'], ['b', 'The number of samples per second'],
    ['c', 'How loud the recorded sound is'], ['d', 'How long the whole recording is']],
    why: 'Sample rate is how many samples are taken every second.' },
  { id: 'depth', q: 'In a sound file, what is bit depth?', a: 'c', opts: [
    ['a', 'The number of samples per second'], ['b', 'The number of seconds recorded'],
    ['c', 'The number of bits per sample'], ['d', 'The height of the loudest sample']],
    why: 'Bit depth is bits per sample. More bits means more heights to choose from.' },
  { id: 'amp', q: 'Wave A is taller than wave B. What does that tell you?', a: 'd', opts: [
    ['a', 'A is quieter than B'], ['b', 'A is longer than B'], ['c', 'A is shorter than B'], ['d', 'A is louder than B']],
    why: 'The height of a wave (its amplitude) is how loud it is: taller is louder.' },
  { id: 'hirate', q: 'What does a higher sample rate do?', a: 'a', opts: [
    ['a', 'Better quality, bigger file'], ['b', 'Better quality, smaller file'],
    ['c', 'Worse quality, bigger file'], ['d', 'Worse quality, smaller file']],
    why: 'More samples follow the wave more closely, but every sample needs bits, so the file is bigger.' },
  { id: 'lodepth', q: 'What does a lower bit depth do?', a: 'd', opts: [
    ['a', 'Better quality, bigger file'], ['b', 'Better quality, smaller file'],
    ['c', 'Worse quality, bigger file'], ['d', 'Worse quality, smaller file']],
    why: 'Fewer bits per sample means fewer heights, so the sound is less accurate, but the file is smaller.' },
  { id: 'stream', q: 'Why does a music stream use smaller files?', a: 'b', opts: [
    ['a', 'So the music sounds much better'], ['b', 'So it doesn\'t stop to buffer'],
    ['c', 'So it plays more loudly on phones'], ['d', 'So it has more samples each second']],
    why: 'A smaller file downloads faster, so the stream doesn\'t stop to buffer.' },
];
export const plenaryQuestion = id => PLENARY_POOL.find(q => q.id === id);
export function optionOrder(item, seed, attempt) {
  return shuffled(item.opts.map(o => o[0]), seededRandom(`${seed}|${item.id}|${attempt}`));
}
// 3 key-idea questions, a bit depth to work out and a sample to read, shuffled.
export function drawPlenary(seed, attempt) {
  const rnd = seededRandom(`${seed}|plenary|${attempt}`);
  const mcq = shuffled(PLENARY_POOL.map(q => q.id), rnd).slice(0, 3).map(id => ({ type: 'mcq', id }));
  return shuffled([...mcq, { type: 'lev', n: pick(range(2, 5), rnd) }, { type: 'smp', n: pick(range(1, 7), rnd) }], rnd);
}

// ═══════════════ SOUND RUSH (extension game, not scored) ═══════════════
// The game and its questions are shared by the whole unit (../data-rush.js); these are this lesson's settings.
// It builds over the unit: the first couple of minutes are this lesson only, then the earlier lessons join in, newest first.
export const RUSH = {
  name: 'Sound Rush',
  key: 'y8_datarep_l6_sound_rush',
  blurb: 'Sound questions are coming at you, then the rest of the unit joins in.',
  ranks: ['Sound Checker', 'Sample Taker', 'Wave Rider', 'Bit Crusher', 'Sound Legend', 'Sound Boss'],
  levels: [
    { from: 0,  base: 100, path: 'Sound', opener: ['eff', 'smp', 'lev'], mix: ['lev', 'smp', 'eff'] },
    { from: 8,  base: 110, path: '+ Text and images', intro: 'Level 2: text and images from last lesson join in',
      badge: ['pics', '🖼 Pictures Join In', 'Reach Level 2, where text and images join in'],
      mix: ['lev', 'smp', 'eff', 'txt', 'dep', 'cod'] },
    { from: 16, base: 130, path: '+ Logic gates', intro: 'Level 3: logic gates join in',
      mix: ['lev', 'smp', 'cod', 'trio', 'col', 'sym', 'name'] },
    { from: 24, base: 150, path: '+ Hex', intro: 'Level 4: hex joins in',
      badge: ['hex', '🔣 Hex Joins In', 'Reach Level 4, where hex joins in'],
      mix: ['lev', 'txt', 'trio', 'nib2h:nibAny', 'h2nib:nibAny'] },
    { from: 32, base: 180, path: '+ Binary adding', intro: 'Level 5: binary adding joins in. Watch the carries!',
      mix: ['smp', 'cod', 'trio2', 'circ', 'b2h:anyLetter', 'add4:add4easy'] },
    { from: 40, base: 200, path: '+ Binary ↔ denary', intro: 'Level 6: binary ↔ denary joins in',
      mix: ['lev', 'txt', 'trio2', 'circ', 'h2b:anyLetter', 'add4:add4', 'b2d4:b2d4', 'd2b4:d2b4'] },
    { from: 48, base: 240, path: 'Everything, 8 bits', intro: 'Level 7: everything, 8 bits, and it speeds up',
      badge: ['unit', '🧩 Whole Unit', 'Reach Level 7: everything, in 8 bits'],
      mix: ['lev', 'txt', 'rgb3', 'trio2', 'circ', 'b2h:anyLetter', 'h2b:anyLetter', 'add8:add8', 'b2d8:b2d8', 'd2b8:d2b8'] },
  ],
};

// ── Hover definitions ── [pattern, meaning]: plain words, 80 characters at most. Longer phrases first.
export const GLOSSARY = [
  ['sample rates?', 'How many samples are taken every second.'],
  ['bit depths?', 'Bits per sample: the number of bits each sample uses.'],
  ['samples?', 'One measurement of the height of a sound wave, stored in binary.'],
  ['amplitude', 'The height of a sound wave. A taller wave is a louder sound.'],
  ['waves?', 'The shape a sound makes as it travels, going up and down.'],
  ['denary', 'The everyday number system, with the digits 0–9.'],
  ['binary', 'A number system with only two digits, 0 and 1. Computers use it.'],
  ['bits?', 'One binary digit: a 0 or a 1.'],
  ['file size', 'How much storage space a file takes up.'],
  ['quality', 'How good and clear the sound is.'],
  ['buffer', 'When a stream stops to wait for more of the file to arrive.'],
  ['accurate', 'Exactly right, or very close to it.'],
];
export function glossaryDef(word) {
  return GLOSSARY.find(([p]) => new RegExp(`^(?:${p})$`, 'i').test(word))?.[1];
}
// Questions that test what a word means, or that its meaning would answer: no definitions on these cards.
export const NO_GLOSS = ['sample', 'rate', 'depth', 'amp'];
