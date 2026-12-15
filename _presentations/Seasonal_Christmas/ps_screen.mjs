// Saves the page's drawing of Photoshop 2024 (Task 1: the Watch it drawing, measured from Nick's recordings of the school
// PCs, with the finished card open) as images/ps_screen.png for the deck's "five main areas" slide, so the slide and the
// page show the same screen. Needs the test server: `node test-server.mjs` (PORT=3002 if 3000 is taken), then
//   node _presentations/Seasonal_Christmas/ps_screen.mjs [port]
import { chromium } from '@playwright/test';
import path from 'node:path';
const port = process.argv[2] || process.env.PORT || 3000;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
await p.goto(`http://localhost:${port}/Seasonal/Christmas/Christmas_Card.html`);
await p.addStyleTag({ content: '#ps-zones { display: none } .ps-wrap { position: fixed; left: 0; top: 0; z-index: 99999; overflow: visible } .ps-meet { max-width: none; width: 1082px; border: 0; border-radius: 0 }' });
await p.locator('#ps-art .doc .words').first().waitFor();   // first: the grade draws the card twice
await p.waitForTimeout(400);
await p.locator('#ps-screen').screenshot({ path: path.join(import.meta.dirname, 'images', 'ps_screen.png') });
await b.close();
console.log('images/ps_screen.png');
