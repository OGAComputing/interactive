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

// ═══════════════ LOGIC GATES (Lesson 4, for Sound Rush) ═══════════════
export const GATE_NAMES = ['AND', 'OR', 'NOT'];
export const arity = g => (g === 'NOT' ? 1 : 2);
export function gate(g, a, b) {
  if (g === 'AND') return a & b;
  if (g === 'OR') return a | b;
  if (g === 'NOT') return 1 - a;
  throw new Error('Unknown gate ' + g);
}
export const RULES = {
  AND: 'Output 1 only when both inputs are 1.',
  OR:  'Output 1 when the inputs have at least one 1.',
  NOT: 'One input. The output is the opposite of the input.',
};
// Every row of a truth table, in order: 2 inputs → 00, 01, 10, 11 (counting up in binary, A on the left).
export function inputRows(n) {
  return Array.from({ length: 1 << n }, (_, r) => Array.from({ length: n }, (_, k) => (r >> (n - 1 - k)) & 1));
}
export const gateColumn = g => inputRows(arity(g)).map(([a, b]) => gate(g, a, b)).join('');
export function tableWorking(g) {
  return inputRows(arity(g)).map(([a, b]) => (g === 'NOT' ? `NOT ${a} = ${1 - a}` : `${a} ${g} ${b} = ${gate(g, a, b)}`)).join(', ') + '.';
}

// Symbols and two-gate circuits, copied from Lesson 4 (the page draws them; 'sym' and 'circ' questions).
export const SHAPES = {
  AND: 'flat back, round front (a D shape)',
  OR:  'curved back, pointed front',
  NOT: 'a triangle with a small circle on its tip',
};
// Each slot is a gate box; its inputs are input letters or earlier slots, listed so every slot's inputs come first.
export const LAYOUTS = {
  notIn:  { inputs: ['A', 'B'],      slots: { g1: ['A'], g2: ['g1', 'B'] },      out: 'g2' },
  notOut: { inputs: ['A', 'B'],      slots: { g1: ['A', 'B'], g2: ['g1'] },      out: 'g2' },
  three:  { inputs: ['A', 'B', 'C'], slots: { g1: ['A', 'B'], g2: ['g1', 'C'] }, out: 'g2' },
};
const isSlot = src => /^g\d$/.test(src);
const envFor = (id, row) => Object.fromEntries(LAYOUTS[id].inputs.map((x, k) => [x, row[k]]));
function slotValues(id, build, env) {
  const vals = {};
  for (const [g, ins] of Object.entries(LAYOUTS[id].slots)) vals[g] = gate(build[g], ...ins.map(src => (isSlot(src) ? vals[src] : env[src])));
  return vals;
}
// One slot's value on every row (the output slot by default), e.g. '0100'.
export const circuitColumn = (id, build, slot = LAYOUTS[id].out) =>
  inputRows(LAYOUTS[id].inputs.length).map(r => slotValues(id, build, envFor(id, r))[slot]).join('');
// The circuit written out, with brackets round every inner gate: "(NOT A) AND B".
export function exprString(id, build, slot = LAYOUTS[id].out, top = true) {
  const ins = LAYOUTS[id].slots[slot];
  const part = src => (isSlot(src) ? exprString(id, build, src, false) : src);
  const s = ins.length === 1 ? `NOT ${part(ins[0])}` : `${part(ins[0])} ${build[slot]} ${part(ins[1])}`;
  return top ? s : `(${s})`;
}
// The last gate written with the first gate's output called P: "P AND B", "NOT P".
function outWithP(id, build) {
  const L = LAYOUTS[id], ins = L.slots[L.out];
  const part = src => (src === 'g1' ? 'P' : src);
  return ins.length === 1 ? `NOT ${part(ins[0])}` : `${part(ins[0])} ${build[L.out]} ${part(ins[1])}`;
}
function circWorking(item) {
  const { layout: id, build } = item;
  return `The first gate is ${build.g1} and the second is ${build.g2}, so Q = ${exprString(id, build)}. `
    + `P = ${exprString(id, build, 'g1')} gives ${circuitColumn(id, build, 'g1')}. Then Q = ${outWithP(id, build)} gives ${circuitColumn(id, build)}.`;
}

// ═══════════════ BINARY, HEX AND ADDING (Lessons 1–3, for Sound Rush) ═══════════════
// Copied from the earlier pages (activities keep their own logic).
export const HEADINGS4 = [8, 4, 2, 1];
export const HEADINGS8 = [128, 64, 32, 16, 8, 4, 2, 1];
export const HEX_DIGITS = '0123456789ABCDEF';
export const toBinary = (n, width = 0) => n.toString(2).padStart(width, '0');
export const toDenary = bits => [...String(bits)].reduce((sum, b) => sum * 2 + (b === '1' ? 1 : 0), 0);
export const hexDigit = n => HEX_DIGITS[n];
export const toHex = n => hexDigit(n >> 4) + hexDigit(n & 15);
const hi = n => n >> 4;
const lo = n => n & 15;
export const cleanBits = s => String(s ?? '').replace(/\s+/g, '');
export const cleanNumber = s => String(s ?? '').trim();
export const cleanHex = s => String(s ?? '').replace(/\s+/g, '').toUpperCase();
export const isBits = s => /^[01]+$/.test(s);
export const isHex = s => /^[0-9A-F]+$/.test(s);
export const ones = n => toBinary(n).split('').filter(b => b === '1').length;

function nibbleSum(n) {
  const parts = HEADINGS4.filter(h => n & h);
  if (!parts.length) return '0';
  return parts.length === 1 ? `${parts[0]}` : `${parts.join(' + ')} = ${n}`;
}
function nibbleWorking(n) {
  const tail = n >= 10 ? `, and ${n} is ${hexDigit(n)} in hex` : `, which is ${n} in hex too`;
  return `${toBinary(n, 4)}: ${nibbleSum(n)}${tail}.`;
}
function b2hWorking(n) {
  const b = toBinary(n, 8);
  const one = k => `${toBinary(k, 4)} = ${nibbleSum(k)}${k >= 10 ? ` = ${hexDigit(k)}` : ''}`;
  return `Split into ${b.slice(0, 4)} ${b.slice(4)}. ${one(hi(n))}. ${one(lo(n))}. Join: ${toHex(n)}.`;
}
function h2bWorking(n) {
  const one = k => {
    const d = k >= 10 ? `${hexDigit(k)} = ${k}` : `${k}`;
    const parts = HEADINGS4.filter(h => k & h);
    return `${d} = ${parts.length ? parts.join(' + ') : '0'} → ${toBinary(k, 4)}`;
  };
  return `${one(hi(n))}. ${one(lo(n))}. Join: ${toBinary(n, 8)}.`;
}

export function addColumns(a, b, width) {
  const A = toBinary(a, width), B = toBinary(b, width);
  const cols = new Array(width);
  let c = 0;
  for (let k = width - 1; k >= 0; k--) {
    const x = +A[k], y = +B[k], s = x + y + c;
    cols[k] = { x, y, c, write: s % 2 };
    c = s >> 1;
  }
  return { A, B, cols, final: c };
}
export const carryCount = (a, b, width) => {
  const r = addColumns(a, b, width);
  return r.cols.filter(col => col.c).length + r.final;
};
export const addAnswer = (a, b, width) => toBinary(a + b, a + b >= 1 << width ? width + 1 : width);
function addWorking(a, b, width) {
  const r = addColumns(a, b, width);
  const steps = [];
  for (let k = width - 1; k >= 0; k--) {
    const { x, y, c } = r.cols[k], s = x + y + c;
    const sum = `${[x, y, ...(c ? [c] : [])].join(' + ')} = ${s}`;
    steps.push(`${k === width - 1 ? 'Right column' : 'Next'}: ${sum}: write ${s % 2}${s >= 2 ? ', carry 1' : ''}`);
  }
  const fin = r.final ? ' The final carry becomes a new bit on the left.' : '';
  return `${steps.join('. ')}.${fin} Answer: ${addAnswer(a, b, width)} (${a} + ${b} = ${a + b}).`;
}
function b2dWorking(n, width) {
  const bits = toBinary(n, width);
  const used = (width === 8 ? HEADINGS8 : HEADINGS4).filter((_, k) => bits[k] === '1');
  return `${bits} has a 1 under ${used.join(', ')}. ${used.join(' + ')} = ${n}.`;
}
function d2bWorking(n, width) {
  let left = n;
  const steps = (width === 8 ? HEADINGS8 : HEADINGS4).map(h => {
    if (h <= left) { left -= h; return `${h} fits: 1, ${left} left`; }
    return `${h} doesn't fit: 0`;
  });
  return `${n}: ${steps.join('. ')}. So ${n} = ${toBinary(n, width)}.`;
}

// ═══════════════ TYPED QUESTIONS (Sound Rush, and two in the plenary) ═══════════════
// This lesson: 'lev' bit depth → heights, 'smp' a 3-bit sample → its height, 'eff' a change → bigger or smaller file.
// Text and images (L5): 'txt' ASCII code → letter, 'dep' bit depth → colours, 'cod' pixel codes → colours, 'rgb3' → hex.
// Logic: 'trio' three one-gate sums, 'trio2' two-gate sums, 'col' a gate's output column, 'name' which gate made it,
// 'sym' name the gate from its symbol, 'circ' a two-gate circuit drawn with symbols only: Q for each row.
// Hex: 'nib2h', 'h2nib', 'b2h', 'h2b'. Adding: 'add4', 'add8'. Denary: 'b2d4', 'b2d8', 'd2b4', 'd2b8'.
export const isNew = t => ['lev', 'smp', 'eff'].includes(t);
const isPics = t => ['txt', 'dep', 'cod', 'rgb3'].includes(t);
export const isLogic = t => ['trio', 'trio2', 'col', 'name', 'sym', 'circ'].includes(t);
export const typeWidth = t => (t === 'nib2h' || t === 'h2nib' || t.endsWith('4') ? 4 : 8);
const isAdd = t => t.startsWith('add');
// Easy bytes for a colour code: both hex digits the same.
const EASY = [0xFF, 0xCC, 0xAA, 0xBB, 0xDD, 0xEE, 0x99, 0x66, 0x33, 0x00];
export const hexCode = bytes => bytes.map(toHex).join('');
// File size questions: [the change, answer].
export const EFF_ITEMS = [
  ['Higher sample rate', 'BIGGER'], ['Lower sample rate', 'SMALLER'],
  ['Higher bit depth', 'BIGGER'], ['Lower bit depth', 'SMALLER'],
  ['More samples per second', 'BIGGER'], ['Fewer bits per sample', 'SMALLER'],
];

// One logic sum: { f: 'g', g, a, b } a single gate; 'notOf' NOT (a g b); 'notIn' (NOT a) g b; 'two' (a g b) g2 c.
export function sumValue(s) {
  if (s.f === 'g') return gate(s.g, s.a, s.b);
  if (s.f === 'notOf') return 1 - gate(s.g, s.a, s.b);
  if (s.f === 'notIn') return gate(s.g, 1 - s.a, s.b);
  return gate(s.g2, gate(s.g, s.a, s.b), s.c);
}
export function sumText(s) {
  if (s.f === 'g') return s.g === 'NOT' ? `NOT ${s.a}` : `${s.a} ${s.g} ${s.b}`;
  if (s.f === 'notOf') return `NOT (${s.a} ${s.g} ${s.b})`;
  if (s.f === 'notIn') return `(NOT ${s.a}) ${s.g} ${s.b}`;
  return `(${s.a} ${s.g} ${s.b}) ${s.g2} ${s.c}`;
}
function sumWorking(s) {
  const v = sumValue(s);
  if (s.f === 'g') return `${sumText(s)} = ${v}`;
  if (s.f === 'notOf') { const i = gate(s.g, s.a, s.b); return `${s.a} ${s.g} ${s.b} = ${i}, NOT ${i} = ${v}`; }
  if (s.f === 'notIn') return `NOT ${s.a} = ${1 - s.a}, ${1 - s.a} ${s.g} ${s.b} = ${v}`;
  const i = gate(s.g, s.a, s.b);
  return `${s.a} ${s.g} ${s.b} = ${i}, ${i} ${s.g2} ${s.c} = ${v}`;
}

export function itemAnswer(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'lev' || t === 'dep' || t === 'cod') return String(2 ** item.n);
  if (t === 'smp') return String(item.n);
  if (t === 'eff') return EFF_ITEMS[item.n][1];
  if (t === 'txt') return String.fromCharCode(item.n);
  if (t === 'rgb3') return hexCode(item.bytes);
  if (t.startsWith('trio')) return item.sums.map(sumValue).join('');
  if (t === 'col') return gateColumn(item.g);
  if (t === 'circ') return circuitColumn(item.layout, item.build);
  if (t === 'name' || t === 'sym') return item.g;
  if (t === 'b2h') return toHex(item.n);
  if (t === 'nib2h') return hexDigit(item.n);
  if (isAdd(t)) return addAnswer(item.a, item.b, w);
  if (t.startsWith('b2d')) return String(item.n);
  return toBinary(item.n, w);   // h2b, h2nib, d2b
}
export function itemShown(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'lev') return `${item.n} bit${item.n > 1 ? 's' : ''} per sample`;
  if (t === 'smp') return toBinary(item.n, 3);
  if (t === 'eff') return EFF_ITEMS[item.n][0];
  if (t === 'txt') return toBinary(item.n, 8);
  if (t === 'dep') return `${item.n} bit${item.n > 1 ? 's' : ''} per pixel`;
  if (t === 'cod') return item.codes.join(' ');
  if (t === 'rgb3') return item.bytes.map(b => toBinary(b, 8)).join(' ');
  if (t.startsWith('trio')) return item.sums.map(sumText).join('  ·  ');
  if (t === 'col') return item.g === 'NOT' ? 'NOT A' : `A ${item.g} B`;
  if (t === 'name') return `Q = ${gateColumn(item.g)}`;
  if (t === 'circ') return exprString(item.layout, item.build);
  if (t === 'sym') return `Symbol: ${SHAPES[item.g]}`;
  if (t === 'h2b') return toHex(item.n);
  if (t === 'h2nib') return hexDigit(item.n);
  if (isAdd(t)) return `${toBinary(item.a, w)} + ${toBinary(item.b, w)}`;
  if (t.startsWith('d2b')) return String(item.n);
  return toBinary(item.n, w);   // b2h, nib2h, b2d
}
export const textType = t => ['eff', 'txt', 'rgb3', 'b2h', 'nib2h', 'name', 'sym'].includes(t);
export function itemRows(item) {
  if (item.type === 'col' || item.type === 'name') return inputRows(arity(item.g));
  if (item.type === 'circ') return inputRows(LAYOUTS[item.layout].inputs.length);
  return null;
}

// 'ok' | 'wrong' | 'format'. A wrongly shaped answer isn't marked wrong.
export function checkTyped(item, text) {
  const t = item.type, want = itemAnswer(item);
  const v = String(text ?? '').replace(/[\s,#]+/g, '').toUpperCase();
  const is = re => (!re.test(v) ? 'format' : v === want ? 'ok' : 'wrong');
  if (t === 'eff') return !/^(B|S|BIGGER|SMALLER)$/.test(v) ? 'format' : v[0] === want[0] ? 'ok' : 'wrong';
  if (t === 'txt') return is(/^[A-Z]$/);
  if (t === 'name' || t === 'sym') return is(/^(AND|OR|NOT)$/);
  if (t === 'b2h' || t === 'nib2h' || t === 'rgb3') return is(new RegExp(`^[0-9A-F]{${want.length}}$`));
  if (['lev', 'smp', 'dep', 'cod'].includes(t) || t.startsWith('b2d')) return !/^\d+$/.test(v) ? 'format' : String(+v) === want ? 'ok' : 'wrong';
  if (isAdd(t)) {
    const w = typeWidth(t);
    if (!isBits(v) || v.length < w || v.length > w + 1) return 'format';
    return toDenary(v) === item.a + item.b ? 'ok' : 'wrong';
  }
  return is(new RegExp(`^[01]{${want.length}}$`));
}

export function formatHint(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'eff') return 'Type BIGGER or SMALLER (or just B or S).';
  if (t === 'txt') return 'Type one letter, A to Z.';
  if (['lev', 'smp', 'dep', 'cod'].includes(t) || t.startsWith('b2d')) return 'Type a number, using the digits 0–9.';
  if (t === 'rgb3') return 'Type 6 hex digits, two for each colour, like FF8800.';
  if (t.startsWith('trio')) return 'Type 3 bits, one answer for each sum, left to right, like 101.';
  if (t === 'col' || t === 'circ') return `Type ${itemAnswer(item).length} bits: the output for each row, top to bottom.`;
  if (t === 'name' || t === 'sym') return 'Type the gate\'s name: AND, OR or NOT.';
  if (t === 'b2h') return 'Type two hex digits, one for each group of 4 bits (0–9 or A–F), like B5.';
  if (t === 'nib2h') return 'Type one hex digit: 0–9 or A–F.';
  if (isAdd(t)) return `Type the answer in bits (1s and 0s): ${w} bits, or ${w + 1} if there is a final carry.`;
  return `Type exactly ${itemAnswer(item).length} bits (1s and 0s), leading 0s included.`;
}

export function itemWorking(item) {
  const t = item.type, w = typeWidth(t);
  if (t === 'lev' || t === 'dep' || t === 'cod') {
    const steps = range(1, item.n).map(k => 2 ** k).join(', ');
    return `${t === 'cod' ? `Each code has ${item.n} bits. ` : ''}Double for every bit: ${steps}.`;
  }
  if (t === 'smp') {
    const parts = [4, 2, 1].filter(h => item.n & h);
    return `${toBinary(item.n, 3)}: ${parts.join(' + ')} = ${item.n}, so the sample's height is ${item.n}.`;
  }
  if (t === 'eff') {
    const [what, a] = EFF_ITEMS[item.n];
    return `${what}: ${a === 'BIGGER' ? 'more bits every second, so a bigger file' : 'fewer bits every second, so a smaller file'}.`;
  }
  if (t === 'txt') return `${b2dWorking(item.n, 8)} In the ASCII table, ${item.n} is ${itemAnswer(item)}.`;
  if (t === 'rgb3') return item.bytes.map(b => `${toBinary(b, 8)} = ${toHex(b)}`).join('. ') + '.';
  if (t.startsWith('trio')) return item.sums.map(sumWorking).join('. ') + '.';
  if (t === 'col') return `${item.g}: ${RULES[item.g]} ${tableWorking(item.g)}`;
  if (t === 'name') return `${gateColumn(item.g)} is ${item.g}: ${RULES[item.g]}`;
  if (t === 'sym') return `${item.g}: ${SHAPES[item.g]}. ${RULES[item.g]}`;
  if (t === 'circ') return circWorking(item);
  if (t === 'b2h') return b2hWorking(item.n);
  if (t === 'h2b') return h2bWorking(item.n);
  if (t === 'nib2h') return nibbleWorking(item.n);
  if (isAdd(t)) return addWorking(item.a, item.b, w);
  if (t.startsWith('b2d')) return b2dWorking(item.n, w);
  if (t.startsWith('d2b')) return d2bWorking(item.n, w);
  const parts = HEADINGS4.filter(h => item.n & h);
  return `${item.n >= 10 ? `${hexDigit(item.n)} = ${item.n} = ` : `${item.n} = `}${parts.length ? parts.join(' + ') : '0'} → ${toBinary(item.n, 4)}.`;
}

// ═══════════════ SOUND RUSH (extension game, not scored) ═══════════════
// Builds over the unit: the first couple of minutes are this lesson only, then the earlier lessons join in, newest first.
const pairs = (as, bs, keep) => as.flatMap(a => bs.filter(b => keep(a, b)).map(b => [a, b]));
const n4 = range(1, 15);
const busy4 = (a, b) => ones(a) + ones(b) >= 3;
const letterByte = n => lo(n) > 0 && (hi(n) >= 10 || lo(n) >= 10);
export const GAME_POOLS = {
  nibAny:    range(1, 15),
  anyLetter: range(16, 255).filter(letterByte),
  add4easy:  pairs(n4, n4, (a, b) => busy4(a, b) && a + b <= 15 && carryCount(a, b, 4) <= 1),
  add4:      pairs(n4, n4, (a, b) => busy4(a, b) && carryCount(a, b, 4) >= 2),
  add8:      pairs(range(20, 230), range(20, 230), (a, b) =>
               a + b <= 255 && ones(a) >= 3 && ones(b) >= 3 && carryCount(a, b, 8) >= 2 && carryCount(a, b, 8) <= 4),
  b2d4:      range(3, 15).filter(n => ones(n) >= 2),
  d2b4:      range(5, 14).filter(n => ones(n) >= 2),
  b2d8:      range(33, 120).filter(n => ones(n) >= 3 && ones(n) <= 5),
  d2b8:      range(20, 120).filter(n => ones(n) >= 3 && ones(n) <= 5),
};

// Seconds per question type.
export const TYPE_TIME = {
  lev: 18, smp: 18, eff: 12,
  dep: 18, cod: 22, txt: 45, rgb3: 75,
  sym: 12, name: 15, trio: 20, col: 20, trio2: 30, circ: 40,
  nib2h: 20, h2nib: 25, b2d4: 25, d2b4: 30, add4: 35,
  b2h: 35, h2b: 40, b2d8: 45, d2b8: 50, add8: 60,
};
export const GAME_LEVELS = [
  { from: 0,  name: 'Level 1', base: 100, opener: ['eff', 'smp', 'lev'], mix: ['lev', 'smp', 'eff'] },
  { from: 8,  name: 'Level 2', base: 110, intro: 'Level 2: text and images from last lesson join in',
    mix: ['lev', 'smp', 'eff', 'txt', 'dep', 'cod'] },
  { from: 16, name: 'Level 3', base: 130, intro: 'Level 3: logic gates join in',
    mix: ['lev', 'smp', 'cod', 'trio', 'col', 'sym', 'name'] },
  { from: 24, name: 'Level 4', base: 150, intro: 'Level 4: hex joins in',
    mix: ['lev', 'txt', 'trio', 'nib2h:nibAny', 'h2nib:nibAny'] },
  { from: 32, name: 'Level 5', base: 180, intro: 'Level 5: binary adding joins in. Watch the carries!',
    mix: ['smp', 'cod', 'trio2', 'circ', 'b2h:anyLetter', 'add4:add4easy'] },
  { from: 40, name: 'Level 6', base: 200, intro: 'Level 6: binary ↔ denary joins in',
    mix: ['lev', 'txt', 'trio2', 'circ', 'h2b:anyLetter', 'add4:add4', 'b2d4:b2d4', 'd2b4:d2b4'] },
  { from: 48, name: 'Level 7', base: 240, intro: 'Level 7: everything, 8 bits, and it speeds up',
    mix: ['lev', 'txt', 'rgb3', 'trio2', 'circ', 'b2h:anyLetter', 'h2b:anyLetter', 'add8:add8', 'b2d8:b2d8', 'd2b8:d2b8'] },
];
export const GAME_LIVES = 3;

export function gameLevel(i) {
  let lvl = GAME_LEVELS[0];
  for (const l of GAME_LEVELS) if (i >= l.from) lvl = l;
  return lvl;
}

// Seconds for question i of this type. At the last level the time shrinks by 8% every 5 questions, to 60% at most.
export function gameTime(i, type) {
  const lvl = gameLevel(i), t = TYPE_TIME[type];
  if (lvl !== GAME_LEVELS.at(-1)) return t;
  return Math.round(t * Math.max(0.6, 1 - 0.08 * Math.floor((i - lvl.from) / 5)));
}

const bitPick = rnd => (rnd() < 0.5 ? 0 : 1);
function oneSum(rnd, two) {
  if (!two) {
    const g = pick(GATE_NAMES, rnd);
    return { f: 'g', g, a: bitPick(rnd), b: bitPick(rnd) };
  }
  return { f: pick(['notOf', 'notIn', 'two'], rnd), g: pick(['AND', 'OR'], rnd), g2: pick(['AND', 'OR'], rnd),
    a: bitPick(rnd), b: bitPick(rnd), c: bitPick(rnd) };
}
function typedItem(type, rnd) {
  if (type === 'lev') return { type, n: pick(range(1, 5), rnd) };   // 5 bits at most: Y8 doubling stays easy
  if (type === 'smp') return { type, n: pick(range(1, 7), rnd) };
  if (type === 'eff') return { type, n: Math.floor(rnd() * EFF_ITEMS.length) };
  if (type === 'txt') return { type, n: pick(range(65, 90), rnd) };
  if (type === 'dep') return { type, n: pick(range(1, 5), rnd) };
  if (type === 'cod') {
    const n = pick(range(2, 5), rnd);
    return { type, n, codes: shuffled(range(0, 2 ** n - 1), rnd).slice(0, 4).map(v => toBinary(v, n)) };
  }
  if (type === 'rgb3') return { type, bytes: shuffled(EASY.slice(0, 6), rnd).slice(0, 3) };
  if (type.startsWith('trio')) {
    // Not all three answers the same, so "000" or "111" never works as a guess.
    for (;;) {
      const sums = [0, 1, 2].map(() => oneSum(rnd, type === 'trio2'));
      if (new Set(sums.map(sumValue)).size > 1) return { type, sums };
    }
  }
  if (type === 'circ') {
    const layout = pick(Object.keys(LAYOUTS), rnd);
    const build = Object.fromEntries(Object.entries(LAYOUTS[layout].slots).map(([g, ins]) => [g, ins.length === 1 ? 'NOT' : pick(['AND', 'OR'], rnd)]));
    return { type, layout, build };
  }
  return { type, g: pick(GATE_NAMES, rnd) };   // col, name, sym
}

function rawQ(seed, i, salt) {
  const lvl = gameLevel(i);
  const rnd = seededRandom(`${seed}|rush|${i}|${salt}`);
  const entry = lvl.opener && i - lvl.from < lvl.opener.length ? lvl.opener[i - lvl.from] : pick(lvl.mix, rnd);
  const [type, pool] = entry.split(':');
  let q;
  if (isNew(type) || isPics(type) || isLogic(type)) q = typedItem(type, rnd);
  else {
    const v = pick(GAME_POOLS[pool], rnd);
    q = Array.isArray(v) ? { type, a: v[0], b: v[1], n: v[0] + v[1] } : { type, n: v };
  }
  return { i, ...q, level: lvl.name, time: gameTime(i, type) };
}

// Question i of a run. The same seed (a class code) always gives the same questions;
// two in a row are never the same kind of question.
export function gameQuestion(seed, i) {
  let prev = null;
  for (let k = 0; k <= i; k++) {
    for (let salt = 0; ; salt++) {
      const q = rawQ(seed, k, salt);
      if (!prev || q.type !== prev.type) { prev = q; break; }
    }
  }
  return prev;
}

// Streak multiplier: x1, then x2 from 3 in a row, x3 from 6, x4 from 10.
export function multiplier(streak) {
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

// A right answer: the level's base points plus a speed bonus (up to the base again,
// in proportion to the time left), times the streak multiplier.
export function gamePoints(i, secondsLeft, limit, streak) {
  const { base } = gameLevel(i);
  const speed = Math.round(base * Math.max(0, Math.min(1, secondsLeft / limit)));
  return (base + speed) * multiplier(streak);
}

export const RANKS = [
  [0, 'Trainee'], [1000, 'Sound Checker'], [3000, 'Sample Taker'], [6000, 'Wave Rider'],
  [12000, 'Bit Crusher'], [25000, 'Sound Legend'], [50000, 'Sound Boss'],
];

export function rankFor(score) {
  let r = RANKS[0][1];
  for (const [min, name] of RANKS) if (score >= min) r = name;
  return r;
}

export const GAME_BADGES = [
  ['first',    '🎖 First Run',     'Finish a run'],
  ['streak5',  '🔥 On a Roll',     '5 right in a row'],
  ['streak10', '⚡ Unstoppable',   '10 right in a row'],
  ['pics',     '🖼 Pictures Join In', 'Reach Level 2, where text and images join in'],
  ['hex',      '🔣 Hex Joins In',  'Reach Level 4, where hex joins in'],
  ['unit',     '🧩 Whole Unit',    'Reach Level 7: everything, in 8 bits'],
  ['speed',    '🏎 Lightning',     '5 right in under 5 seconds each, in one run'],
  ['perfect',  '💎 Flawless 20',   'The first 20 questions all right'],
  ['score10k', '🏛 10,000 Club',   '10,000+ points in one run'],
];

// run = { played, maxStreak, fast, perfect, score }: the badges this run earned.
export function runBadges(run) {
  return {
    first: true,
    streak5: run.maxStreak >= 5,
    streak10: run.maxStreak >= 10,
    pics: run.played > GAME_LEVELS[1].from,
    hex: run.played > GAME_LEVELS[3].from,
    unit: run.played > GAME_LEVELS[6].from,
    speed: run.fast >= 5,
    perfect: run.played >= 20 && run.perfect,
    score10k: run.score >= 10000,
  };
}

// A class challenge code: letters and digits only, upper case, at most 8.
export const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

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
