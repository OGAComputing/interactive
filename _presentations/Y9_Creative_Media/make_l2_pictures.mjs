// Draws Lesson 2's deck pictures into images/ (git-ignored): the five shot types as one drawn singer on one drawn stage,
// the two camera angles as side-on diagrams, the cover's film strip and the three Looks.
//
//   node make_l2_pictures.mjs     (needs the repo's Playwright; the strip and Looks use images/l2_clip_*.jpg and images/cutouts/)
//
// One drawing, five frames, so students see that only the camera changes. Drawn, because the hub page's real stills are what
// students name for themselves in the Warm-up and Task 1: never put one of those on a slide.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const IMG = new URL('./images/', import.meta.url);
const data = (f, type) => `data:image/${type};base64,${readFileSync(new URL(f, IMG)).toString('base64')}`;

// The singer: 1000 units tall, feet at y = 0, up is minus.
const SKIN = '#B97A56', SHADE = '#9A6040', HAIR = '#2A1230', TOP = '#F472B6', COAT = '#5B2A86', INK = '#2B1036';
const singer = `<g>
  <ellipse cx="0" cy="4" rx="190" ry="16" fill="#000" opacity=".35"/>
  <path d="M-78-500 L-92-30 L-28-30 L-4-400 L22-30 L88-30 L80-500Z" fill="#1E2140"/>
  <path d="M-100-34h78v34h-104q0-26 26-34zM20-34h78q26 8 26 34H20z" fill="#FFF1F7"/>
  <path d="M-44-826h88l0 60h-88z" fill="${SHADE}"/>
  <path d="M-92-778 Q0-800 92-778 L84-470 Q0-452-84-470Z" fill="${TOP}"/>
  <path d="M-92-780 Q-146-766-150-700 L-160-560 L-128-440 L-92-452 L-106-560 L-92-640 L-96-420 L-34-420 L-44-770Z" fill="${COAT}"/>
  <path d="M92-780 Q146-766 152-700 L176-600 L70-690 L78-640 L96-420 L34-420 L44-770Z" fill="${COAT}"/>
  <path d="M176-600 L160-572 L54-672 L74-712Z" fill="${COAT}"/>
  <circle cx="-112" cy="-428" r="22" fill="${SKIN}"/>
  <path d="M-84-860 Q-104-1004 0-1006 Q104-1004 84-860 Q98-800 72-776 L-72-776 Q-98-800-84-860Z" fill="${HAIR}"/>
  <path d="M-58-900 Q-58-972 0-972 Q58-972 58-900 Q58-842 30-814 Q0-794-30-814 Q-58-842-58-900Z" fill="${SKIN}"/>
  <path d="M-60-892 Q-66-982 0-984 Q66-982 60-892 Q48-944 10-950 Q-30-946-44-930 Q-56-914-60-892Z" fill="${HAIR}"/>
  <path d="M-42-913 q15-9 31-1" stroke="${HAIR}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M42-913 q-15-9-31-1" stroke="${HAIR}" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${[-26, 26].map(x => `<path d="M${x - 14}-893 q14-13 28 0 q-14 11-28 0z" fill="#fff"/><circle cx="${x}" cy="-894" r="6.4" fill="#5A3A1E"/><circle cx="${x}" cy="-894" r="3.2" fill="#120811"/><circle cx="${x + 2}" cy="-896.5" r="1.5" fill="#fff"/>
  <path d="M${x - 15}-893 q15-15 30 0" stroke="${HAIR}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}
  <path d="M-1-888 q-9 22-6 25 q7 5 14 0" stroke="${SHADE}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M-19-842 q9-7 19-2 q10-5 19 2 q-18 22-38 0z" fill="#A32F52"/><path d="M-15-841 q15 5 30 0 q-14 10-30 0z" fill="#fff"/>
  <circle cx="-44" cy="-866" r="9" fill="#E58A86" opacity=".35"/><circle cx="44" cy="-866" r="9" fill="#E58A86" opacity=".35"/>
  <circle cx="-61" cy="-868" r="4" fill="#FFD76A"/><circle cx="61" cy="-868" r="4" fill="#FFD76A"/>
  <path d="M52-806 L88-688" stroke="#1B1B22" stroke-width="15" stroke-linecap="round"/><circle cx="49" cy="-812" r="16" fill="#8C8C99"/>
  <path d="M50-702 q20-22 46-10 q8 24-12 38 q-28 6-34-28z" fill="${SKIN}"/>
</g>`;
const rnd = (() => { let a = 7; return () => (a = a * 16807 % 2147483647) / 2147483647; })();
const crowd = [0, 1].map(row => Array.from({ length: 70 }, (_, i) => {
  const x = -5200 + i * 150 + rnd() * 60, y = 620 + row * 330 + rnd() * 90;
  return `<g fill="${row ? '#12071C' : '#1D0D2B'}"><circle cx="${x}" cy="${y}" r="72"/><path d="M${x - 120}${' '}${y + 900}v-680q0-130 120-130t120 130v680z"/>${rnd() > .6 ? `<path d="M${x + 95} ${y + 240}l40-330" stroke="${row ? '#12071C' : '#1D0D2B'}" stroke-width="44" stroke-linecap="round"/>` : ''}</g>`;
}).join('')).join('');
const scene = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0B33"/><stop offset=".65" stop-color="#4A1B66"/><stop offset="1" stop-color="#8A2F74"/></linearGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD0E8" stop-opacity=".75"/><stop offset="1" stop-color="#FFD0E8" stop-opacity="0"/></linearGradient></defs>
  <rect x="-6000" y="-5000" width="12000" height="8000" fill="url(#sky)"/>
  ${[-3000, -1800, -600, 600, 1800, 3000].map((x, i) => `<path d="M${x - 40}-3020 L${x * .45 - 420} 0 L${x * .45 + 420} 0 L${x + 40}-3020Z" fill="url(#beam)" opacity="${i % 2 ? .5 : .8}"/>`).join('')}
  <path d="M-3900-3150H3900V-3020H-3900zM-3900-3150h130V120h-130zM3770-3150h130V120h-130z" fill="#150A22"/>
  ${[-3000, -1800, -600, 600, 1800, 3000].map(x => `<rect x="${x - 70}" y="-3040" width="140" height="150" rx="30" fill="#0E0618"/><circle cx="${x}" cy="-2890" r="58" fill="#FFE3F1"/>`).join('')}
  <path d="M-3500-60H3500L3900 260H-3900z" fill="#6B2C6E"/><rect x="-3900" y="260" width="7800" height="260" fill="#2A1038"/>`;
// name: centre x, top, height of the frame (16:9)
const FRAMES = { els: [0, -3350, 4700], ls: [0, -1085, 1180], ms: [0, -1050, 590], cu: [0, -1018, 232], ecu: [0, -930, 104] };
const svg = (vb, w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${body}</svg>`;

// Side-on: where the camera stands, and what it looks at.
const camera = (x, y, deg) => `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M60 0L860-210V210Z" fill="#FF9B6A" opacity=".45"/><rect x="-95" y="-42" width="130" height="84" rx="14" fill="${INK}"/><path d="M35-22l34-18v80L35 22z" fill="${INK}"/><circle cx="-62" cy="-58" r="26" fill="${INK}"/><circle cx="-8" cy="-58" r="26" fill="${INK}"/></g>`;
const angle = (cam) => svg('-900 -1150 1500 1250', 1080, 900, `<rect x="-900" y="-1150" width="1500" height="1250" fill="#FFF9FB"/><rect x="-900" y="0" width="1500" height="100" fill="#B0709A"/>
  ${cam}<g transform="translate(230 0)">${singer}</g>`);
const low = angle(camera(-640, -85, -36)), high = angle(`<path d="M-700-1080v1080" stroke="${INK}" stroke-width="26"/><path d="M-700-1080h150" stroke="${INK}" stroke-width="26"/>${camera(-540, -1010, 24)}`);

const clip = n => data(`l2_clip_${n}.jpg`, 'jpeg'), me = n => data(`cutouts/AI_${n}_cutout.png`, 'png');
const frame = (c, who = '', css = '') => `<div class="f" style="${css}"><img src="${clip(c)}">${who && `<img src="${me(who)}">`}</div>`;
const strip = `<style>body{margin:0;background:${INK}}.s{width:1200px;height:1200px;display:grid;grid-template-rows:repeat(3,1fr);gap:22px;padding:22px 270px;box-sizing:border-box;position:relative;background:#12071C}
  .s:before,.s:after{content:'';position:absolute;top:0;bottom:0;width:80px;left:95px;background:repeating-linear-gradient(#FBCFE8 0 46px,transparent 46px 92px)}.s:after{left:auto;right:95px}
  .f{position:relative;overflow:hidden}.f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}</style><div class="s">${frame('city')}${frame('stage', 'Kairo')}${frame('mic')}</div>`;
const look = css => `<style>body{margin:0}.f{width:960px;height:540px;position:relative;${css}}.f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}</style>${frame('walker', 'Kairo').replace('style=""', '')}`;

const b = await chromium.launch();
async function save(name, html, w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html.startsWith('<svg') ? `<style>body{margin:0}svg{display:block}</style>${html}` : html, { waitUntil: 'load' });
  await p.screenshot({ path: fileURLToPath(new URL(name, IMG)), type: 'jpeg', quality: 90 });
  await p.close();
}
for (const [k, [x, y, h]] of Object.entries(FRAMES)) await save(`l2_draw_${k}.jpg`, svg(`${x - h * 8 / 9} ${y} ${h * 16 / 9} ${h}`, 1280, 720, scene + singer + crowd), 1280, 720);
await save('l2_draw_low.jpg', low, 1080, 900);
await save('l2_draw_high.jpg', high, 1080, 900);
await save('l2_cover.jpg', strip, 1200, 1200);
await save('l2_look_none.jpg', look(''), 960, 540);
await save('l2_look_cold.jpg', look('filter:sepia(1) hue-rotate(172deg) saturate(1.5) contrast(1.15) brightness(.85)'), 960, 540);
await save('l2_look_warm.jpg', look('filter:sepia(.55) saturate(1.9) contrast(1.08) brightness(1.1) hue-rotate(-12deg)'), 960, 540);
await b.close();
