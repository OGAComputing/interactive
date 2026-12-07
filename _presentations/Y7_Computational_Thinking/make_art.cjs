// Draws the Y7 Computational Thinking deck art to PNG, from the approved slide template in
// _drafts/Y7_Computational_Thinking/demo.html: the title bands (turquoise and pink), the cover background with its
// cloud, the halftone edge dots, and the unit road with each lesson's stop marked. No text a student needs to read
// is drawn into a picture (only the road's stop numbers, which the labels beside them repeat).
//
//   node make_art.cjs   → art/*.png   (run again only if the look changes)

const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', '@playwright', 'test'));

const C = { teal: '#2DD4C4', pink: '#FF5C93', yellow: '#FFD93D', ink: '#1E1E24', card: '#FFE9F0' };
const PX = 192;   // pixels per inch: sharp on a big TV
const OUT = path.join(__dirname, 'art');

// The title band: 13.333 × 1.41 in. Turquoise (or pink) with a yellow slash, the other colour on the right, and
// white halftone dots fading in from the right edge, where the pillar icon sits and no text goes.
const band = (a, b) => `<div style="position:relative;width:100%;height:100%;overflow:hidden;
  background:linear-gradient(118deg, ${a} 0 78%, ${C.yellow} 78% 80.5%, ${b} 80.5%);border-bottom:${0.047 * PX}px solid ${C.ink};box-sizing:border-box">
  <div style="position:absolute;top:0;bottom:0;right:0;width:${2.27 * PX}px;
    background-image:radial-gradient(rgba(255,255,255,.5) 30%, transparent 32%);background-size:${0.173 * PX}px ${0.173 * PX}px;
    -webkit-mask-image:linear-gradient(270deg,#000,transparent)"></div></div>`;

// The cover: the full pop-art background (rays, dots, slashes) with the petal cloud the title sits on.
const cloudPath = 'M78,200 C30,200 18,150 52,128 C30,95 62,55 108,66 C120,22 190,10 222,46 C255,14 322,30 326,82 C372,84 392,140 356,166 C374,196 336,218 300,202 C270,222 120,222 78,200 Z';
const cover = `<div style="position:relative;width:100%;height:100%;overflow:hidden;
  background:linear-gradient(118deg, ${C.teal} 0 46%, ${C.yellow} 46% 49.5%, ${C.pink} 49.5% 100%)">
  <div style="position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 100% 0%, rgba(255,255,255,.22) 0 4deg, transparent 4deg 12deg)"></div>
  <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.5) 28%, transparent 30%);background-size:${0.213 * PX}px ${0.213 * PX}px;
    -webkit-mask-image:radial-gradient(circle at 8% 15%, #000 0, transparent 45%)"></div>
  <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.45) 28%, transparent 30%);background-size:${0.213 * PX}px ${0.213 * PX}px;
    -webkit-mask-image:radial-gradient(circle at 92% 85%, #000 0, transparent 45%)"></div>
  <svg style="position:absolute;left:15%;top:${0.667 * PX}px;width:70%" viewBox="0 0 400 230">
    <path transform="translate(9,9)" fill="${C.ink}" d="${cloudPath}"/>
    <path fill="${C.card}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round" d="${cloudPath}"/>
  </svg></div>`;

// Halftone dots for an empty corner of a teaching slide (transparent PNG).
const dots = (colour, mx, my) => `<div style="width:100%;height:100%;background-image:radial-gradient(${colour} 30%, transparent 32%);
  background-size:${0.173 * PX}px ${0.173 * PX}px;-webkit-mask-image:radial-gradient(circle at ${mx} ${my}, #000 0, transparent 70%)"></div>`;

// The unit road: 8 stops along a wavy road across the slide; the current lesson's stop is bigger and pink.
function road(here) {
  const xs = [8, 20, 32, 44, 56, 68, 80, 92], ys = [28, 33];
  let d = 'M-2,29 L8,28';
  for (let i = 1; i < 8; i++) { const x0 = xs[i - 1], x1 = xs[i], y0 = ys[(i - 1) % 2], y1 = ys[i % 2]; d += ` C${x0 + 6},${y0} ${x0 + 6},${y1} ${x1},${y1}`; }
  d += ' L102,32';
  const stops = xs.map((x, i) => {
    const y = ys[i % 2], on = i + 1 === here;
    return `<circle cx="${x}" cy="${y}" r="${on ? 3.4 : 2.4}" fill="${on ? C.pink : C.card}" stroke="${C.ink}" stroke-width=".5"/>
      <text x="${x}" y="${y + 1}" font-family="Titan One" font-size="2.8" text-anchor="middle" fill="${C.ink}">${i + 1}</text>`;
  }).join('');
  return `<svg width="100%" height="100%" viewBox="0 0 100 56.25">
    <path d="${d}" fill="none" stroke="${C.ink}" stroke-width="5.4"/><path d="${d}" fill="none" stroke="${C.teal}" stroke-width="4.4"/>
    <path d="${d}" fill="none" stroke="${C.card}" stroke-width="0.4" stroke-dasharray="1.8 1.6"/>${stops}</svg>`;
}

const fontCss = `@font-face { font-family: 'Titan One'; src: url('file:///${path.join(__dirname, '..', '..', 'fonts', 'titan-one', 'TitanOne-Regular-latin.woff2').replace(/\\/g, '/')}'); }
  html, body { margin: 0; background: transparent; }`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const page = await b.newPage({ deviceScaleFactor: 1 });
  async function draw(name, html, wIn, hIn) {
    await page.setViewportSize({ width: Math.round(wIn * PX), height: Math.round(hIn * PX) });
    await page.setContent(`<!DOCTYPE html><html><head><style>${fontCss}</style></head><body><div id="art" style="width:${Math.round(wIn * PX)}px;height:${Math.round(hIn * PX)}px">${html}</div></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#art').screenshot({ path: path.join(OUT, name), omitBackground: true });
    console.log('art/' + name);
  }
  await draw('band_teal.png', band(C.teal, C.pink), 13.333, 1.41);
  await draw('band_pink.png', band(C.pink, C.teal), 13.333, 1.41);
  await draw('cover.png', cover, 13.333, 7.5);
  await draw('dots_teal.png', dots('#13B5A6', '100%', '60%'), 2.13, 2.4);
  await draw('dots_pink.png', dots(C.pink, '100%', '60%'), 2.13, 2.4);
  for (let n = 1; n <= 8; n++) await draw(`road_L${n}.png`, road(n), 13.333, 7.5);
  await b.close();
})();
