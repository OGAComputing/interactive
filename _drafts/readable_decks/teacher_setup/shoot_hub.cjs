const { chromium } = require('c:/Users/n.houlton_grange.out/source/repos/interactive/node_modules/playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const ctx = { viewport: { width: 1400, height: 820 }, deviceScaleFactor: 2, colorScheme: 'dark' };
  // 1: not signed in
  let p = await b.newPage(ctx);
  await p.goto('http://localhost:3000/index.html'); await p.waitForTimeout(2000);
  await p.locator('#topbar').screenshot({ path: out + '/s1_signin.png' });
  await p.close();
  // demo
  p = await b.newPage(ctx);
  await p.goto('http://localhost:3000/index.html?demo'); await p.waitForTimeout(2500);
  await p.click('#course-search'); await p.waitForTimeout(500);
  await p.screenshot({ path: out + '/s2_classes.png' });
  console.log('classes:', await p.locator('#course-dropdown').innerText());
  await p.locator('#course-dropdown > *', { hasText: '9Y' }).first().click(); await p.waitForTimeout(800);
  await p.locator('#topbar').screenshot({ path: out + '/s3_chosen.png' });
  await p.getByRole('tab', { name: /Year 9/ }).click(); await p.waitForTimeout(800);
  const card = p.locator('.card, article').filter({ hasText: 'The Drone' }).first();
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  await p.screenshot({ path: out + '/s4_y9.png' });
  await card.screenshot({ path: out + '/s5_card.png' });
  console.log('card:', await card.innerText());
  await b.close();
})();
