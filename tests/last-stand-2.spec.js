import { test, expect } from '@playwright/test';

// Y9 Python · L7 Last Stand, second version (three repairs in small steps and an optional fourth, then Trap it) — UI wiring
// only; the content and checks are unit-tested in checkers_last_stand.test.js, and the story,
// evacuation clock and endings (shared with the first version) in last-stand.spec.js.

const PATH = '/Y9/Python/L7_Targeted_Practice/2_Last_Stand.html';
const KEY = 'oga_y9py_l7_last_stand_2';
const DONE = { see: 'done', fix: 'done', fill: 'done', build: 'done' };

async function openAt(page, { state = null, assess = null, choices = null, extra = '&story=off' } = {}) {
  await page.addInitScript(([k, s, a, c]) => {
    if (sessionStorage.getItem('seeded')) return;
    if (s) localStorage.setItem(k, JSON.stringify(s));
    if (a) localStorage.setItem('oga_y9py_assess_v1', JSON.stringify(a));
    if (c) localStorage.setItem('sz_choices', JSON.stringify(c));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, state, assess, choices]);
  await page.goto(PATH + '?step=off&answers=fixed&fx=off' + extra);
  await expect(page.locator('#pyStatusText')).toHaveText(/ready/, { timeout: 60000 });
}
const setCode = (page, id, src) => page.locator('#' + id).evaluate((ta, v) => { ta.value = v; ta.dispatchEvent(new Event('input')); }, src);
const FOUR = ['while', 'range', 'functions', 'turtle'];
const planned = (more = {}, topics = FOUR) => ({ plan: { topics, source: 'scan' }, ...more });
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
const check = (page, id) => page.click(`#step_${id} button:has-text("Check")`);

test('the scan gives four repairs; the later ones, Trap it and the debrief start locked', async ({ page }) => {
  await openAt(page, { assess: { ver: 6, seed: 1, pts: { e_line: 1 } } });
  await expect(page.locator('#lsPlan button')).toHaveCount(4);
  for (const i of [1, 2, 3]) await expect(page.locator('#lsPlan button').nth(i)).toBeDisabled();
  await expect(page.locator('#lsPlan button').nth(3)).toContainText('optional');
  await expect(page.locator('#lsCohort')).toBeVisible();
  await expect(page.locator('#lsScore')).toHaveText(/^\d{1,3}%$/);   // the assessment score, first thing
  for (const s of ['F', 'X', 'D']) {
    await page.click(`.primm-nav button[data-stage="${s}"]`, { force: true });
    await expect(page.locator('#stage-S')).toHaveClass(/active/);
  }
});

test('no results: the picker takes exactly 3 topics', async ({ page }) => {
  await openAt(page);
  await page.locator('#lsPickList input[value="while"]').check();
  await page.click('#lsPicker button');
  await expect(page.locator('#fb_pick')).toContainText('Pick 3');
  await page.locator('#lsPickList input[value="turtle"]').check();
  await page.locator('#lsPickList input[value="functions"]').check();
  await page.click('#lsPicker button');
  await expect(page.locator('#step_while_see')).toBeVisible();
});

test('one repair: each step opens the next, a wrong answer means watching again, and a reload keeps the place', async ({ page }) => {
  await openAt(page, { state: planned() });
  // See it: answers are locked until the program has run, and again after a wrong answer
  const opt = v => page.locator(`input[name="see_while"][value="${v}"]`);
  await expect(opt(2)).toBeDisabled();
  await page.click('#step_while_see button:has-text("Watch")');
  await expect(page.locator('#step_while_see .output-content')).toContainText('Door open');
  await opt(0).check();
  await expect(page.locator('#qfb_while')).toHaveClass(/fail/);
  await expect(opt(2)).toBeDisabled();
  await page.click('#step_while_see button:has-text("Watch")');
  await expect(opt(2)).toBeEnabled();
  await opt(2).check();
  await expect(page.locator('#qfb_while')).toHaveClass(/pass/);
  // Fix it opens by itself; the hint comes after two wrong checks
  await expect(page.locator('#step_while_fix')).toBeVisible();
  await expect(page.locator('#step_while_see')).toBeHidden();
  await expect(page.locator('#hint_while_fix')).toBeHidden();
  // the program they watched stays on screen, and the reset button puts the original code back
  await expect(page.locator('#step_while_fix .st-eg pre')).toContainText('while key != "blue"');
  const original = await page.locator('#ed_while_fix').inputValue();
  await setCode(page, 'ed_while_fix', 'oops');
  await page.click('#step_while_fix button:has-text("Reset to original code")');
  await expect(page.locator('#ed_while_fix')).toHaveValue(original);
  for (let i = 0; i < 2; i++) {
    await check(page, 'while_fix');
    await expect(page.locator('#fb_while_fix')).toHaveClass(/fail/, { timeout: 20000 });
  }
  await expect(page.locator('#hint_while_fix')).toBeVisible();
  await setCode(page, 'ed_while_fix', 'code = input("Code: ")\nwhile code != "4271":\n    print("ACCESS DENIED")\n    code = input("Code: ")\nprint("Airlock open")\n');
  await check(page, 'while_fix');
  await expect(page.locator('#fb_while_fix')).toHaveClass(/pass/, { timeout: 20000 });
  await expect(page.locator('#step_while_fill')).toBeVisible();
  // a gap left in is named, and doesn't count as a wrong try
  await check(page, 'while_fill');
  await expect(page.locator('#fb_while_fill')).toContainText('____');
  expect((await saved(page)).fails.while_fill).toBeUndefined();
  await page.reload();
  await expect(page.locator('#step_while_fill')).toBeVisible();
});

test('the third repair opens Trap it and the optional fourth', async ({ page }) => {
  await openAt(page, { state: planned({ steps: { while: DONE, functions: DONE, range: { see: 'done', fix: 'done', fill: 'done' } }, topic: 'range', repairLog: ['airlock', 'drone'] }) });
  await setCode(page, 'ed_range_build', 'for i in range(5):\n    print("HELP")\nprint("Message sent")\n');
  await expect(page.locator('#ln_range_build li.ok')).toHaveCount(3);
  await check(page, 'range_build');
  await expect(page.locator('#lsMoveOn')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.primm-nav button[data-stage="F"]')).not.toHaveClass(/locked/);
  await expect(page.locator('#next_range_build')).toContainText('Optional repair');
  await expect(page.locator('#sys_turtle')).toBeEnabled();
});

test('Run checks too: working code turns the step green, wrong code only points to Check', async ({ page }) => {
  await openAt(page, { state: planned({ steps: { while: DONE, functions: DONE, range: { see: 'done', fix: 'done', fill: 'done' } }, topic: 'range', repairLog: ['airlock', 'drone'] }) });
  const run = () => page.click('#step_range_build button:has-text("Run code")');
  await setCode(page, 'ed_range_build', 'for i in range(4):\n    print("HELP")\nprint("Message sent")\n');
  await run();
  await expect(page.locator('#fb_range_build')).toContainText('Press ⚡ Check', { timeout: 20000 });
  expect((await saved(page)).fails.range_build).toBeUndefined();   // a Run never counts as a wrong try
  await setCode(page, 'ed_range_build', 'for i in range(5):\n    print("HELP")\nprint("Message sent")\n');
  await run();
  await expect(page.locator('#fb_range_build')).toHaveClass(/pass/, { timeout: 20000 });
  await expect(page.locator('#step_range_build .output-content')).toContainText('Message sent');   // their own run stays on screen
  expect((await saved(page)).steps.range.build).toBe('done');
});

test('extensions: a harder task on each repair, then the big ones, which show each line’s Tabs', async ({ page }) => {
  await openAt(page, { state: planned({ steps: { while: DONE, functions: { ...DONE, star: 'done' } }, over: true, stage: 'X', finale: { bait: true, trap: true, dock: true } }) });
  await expect(page.locator('#extBar button')).toHaveCount(4);
  await expect(page.locator('#extBar button').nth(2)).toBeDisabled();
  await setCode(page, 'ed_while_star', MODEL.while[3]);
  await check(page, 'while_star');
  await expect(page.locator('#step_ext_tab1')).toBeVisible({ timeout: 20000 });   // opens by itself
  await expect(page.locator('#step_ext_tab1 .tab-row')).toHaveCount(5);
  await setCode(page, 'ed_ext_tab1', 'def beep():\n    for i in range(3):\n    print("BEEP")\n\nbeep()\n');
  await expect(page.locator('#ln_ext_tab1 li').nth(2)).toContainText('2 Tabs in · yours: 1 Tab in');
});

test('Trap it: the teacher’s code opens it; three calls lead to the extensions, and the ending waits for the ship', async ({ page }) => {
  await openAt(page, { state: planned() });
  await page.click('.ls-evac summary');
  await page.fill('#evacWord', 'Contain');
  await expect(page.locator('#stage-F')).toHaveClass(/active/);
  await page.click('#fin_bait button:has-text("Make this call")');
  await expect(page.locator('#fb_bait')).toContainText('Pick one');
  await page.locator('input[name="bait"][value="you"]').check();
  await page.click('#fin_bait button:has-text("Make this call")');
  await expect(page.locator('#trap_task')).toBeHidden();
  await page.locator('input[name="trap"][value="airlock"]').check();
  await expect(page.locator('#trap_text')).toContainText('trap_airlock()');
  await setCode(page, 'trap_editor', (await page.locator('#trap_editor').inputValue()) + 'trap_airlock()\n');
  await page.click('#fin_trap button:has-text("Check")');
  await expect(page.locator('#fin_dock')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#dock_report')).toContainText('HOLDING');
  await page.locator('input[name="dock"][value="now"]').check();
  await expect(page.locator('#dock_text')).toContainText('lights() prints LIGHTS ON');   // no results: the middle level
  await expect(page.locator('#dock_easier')).toBeHidden();
  // three wrong checks: more help is offered, one level down
  for (let i = 0; i < 3; i++) {
    await page.click('#fin_dock button:has-text("Check")');
    await expect.poll(async () => (await saved(page)).fails.dock2, { timeout: 20000 }).toBe(i + 1);
  }
  await page.click('#dock_easier');
  await expect(page.locator('#dock_editor')).toHaveValue(/____/);
  await expect(page.locator('#dock_easier')).toBeHidden();
  await setCode(page, 'dock_editor', 'def radio():\n    print("DOCK NOW")\n\nradio()\n');
  await expect(page.locator('#dock_lines li.ok')).toHaveCount(2);
  await page.click('#fin_dock button:has-text("Check")');
  await expect(page.locator('#stage-X')).toHaveClass(/active/, { timeout: 20000 });
  await expect(page.locator('#extWait')).toBeVisible();
  expect((await saved(page)).over).toBe(false);
  // the ship docks: everyone's ending, with the calls they made
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.evac = Date.now() - 1000; s.evacBy = 'word'; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload();
  await expect(page.locator('#stage-D')).toHaveClass(/active/, { timeout: 20000 });
  await expect(page.locator('#lsEnd')).toContainText('Crew alive: 4 of 5');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sz_choices')))).toMatchObject({ bait: 'you', trap: 'airlock', dock: 'now' });
});

test('at the docking time the ending plays, however far they got', async ({ page }) => {
  await openAt(page, { state: planned({ evac: Date.now() - 1000 }) });
  await expect(page.locator('#stage-D')).toHaveClass(/active/, { timeout: 10000 });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sz_choices')))).toMatchObject({ dock: 'now', dockby: 'clock' });
});

test('a docking time set too early, then corrected: the ending is undone and plays again at the new time', async ({ page }) => {
  // classroom.js, with the hub's docking time handed to the page by the test
  await page.route('**/classroom.js', async route => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: await res.text() + ';window.Classroom.watchCourseWork = cb => { window.__cw = cb; return () => {}; };' });
  });
  await openAt(page, { state: planned({ evac: Date.now() - 1000 }) });
  await expect(page.locator('#lsEnd')).toBeVisible({ timeout: 10000 });
  const setDock = mins => page.evaluate(m => {
    const d = new Date(Date.now() + m * 60000), p = n => String(n).padStart(2, '0');
    window.__cw({ description: `⏱ Station Zero: the rescue ship docks at ${p(d.getHours())}:${p(d.getMinutes())} on ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.` });
  }, mins);
  await setDock(5);
  await expect(page.locator('#szTimer')).toBeVisible();
  await expect(page.locator('#stage-S')).toHaveClass(/active/);
  await expect(page.locator('#lsEnd')).toBeHidden();
  expect((await saved(page)).over).toBe(false);
  await setDock(-1);
  await expect(page.locator('#lsEnd')).toBeVisible({ timeout: 10000 });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sz_choices')))).toMatchObject({ dock: 'now', dockby: 'clock' });
});

test('TOUCHDOWN plays the ending at once, even after it has played and with a later docking time set', async ({ page }) => {
  await openAt(page, { state: planned({ evac: Date.now() + 5 * 60000 }) });
  await expect(page.locator('#szTimer')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('sz_story_' + location.pathname, '["intro","M2","RC"]'));
  await page.reload();
  await page.click('.ls-evac summary');
  await page.fill('#evacWord', 'Touchdown');
  await expect(page.locator('#lsEnd')).toBeVisible();
  await expect(page.locator('#stage-D')).toHaveClass(/active/);
  await expect(page.locator('#szTimer')).toBeHidden();
});

test('the roll call: pointing at a person shows the decisions behind their state', async ({ page }) => {
  await openAt(page, { state: planned(), choices: { shield: 'pod5', lockdown: 'sensors', power: 'sensors', bait: 'you', trap: 'airlock', dock: 'now', _at: {} }, extra: '' });
  await page.evaluate(() => { window.StationZero.beat('RC'); });
  const chen = page.locator('#szRoster .rc-card').nth(1);
  await expect(chen).toContainText('Died before today');
  await chen.hover();
  await expect(page.locator('#gl-tip')).toHaveClass(/show/);
  await expect(page.locator('#gl-tip li.bad').first()).toContainText('Lesson 2');
  if (process.env.SHOT) { await page.waitForTimeout(9000); await page.mouse.click(5, 5); await page.locator('#szRoster .rc-card').nth(3).hover(); await page.screenshot({ path: process.env.SHOT }); }
});

test('the teacher can open the next step for a stuck student', async ({ page }) => {
  await openAt(page, { state: planned({ steps: { while: { see: 'done' } }, fails: { while_fix: 4 } }) });
  await page.fill('#pw_while_fix', 'outwood');
  await expect(page.locator('#step_while_fill')).toBeVisible();
  expect((await saved(page)).steps.while.fix).toBe('skip');
});

test('the repair reports play, one for each repair', async ({ page }) => {
  await openAt(page, { state: planned({ repairLog: ['airlock', 'nav', 'drone', 'nav'] }), extra: '' });
  await page.evaluate(() => { window.StationZero.beat('fix_1'); });
  await expect(page.locator('#szTitle')).toHaveText(/Airlock online/);
  await page.evaluate(() => { window.StationZero.beat('fix_3'); });
  await expect(page.locator('#szTitle')).toHaveText(/Drone Bay online/);
  await expect(page.locator('#szLogFull')).toContainText('docking clamps');
  await page.evaluate(() => { window.StationZero.beat('fix_4'); });
  await expect(page.locator('#szLogFull')).toContainText('Every damaged system');
});

// A model answer for every step, in real Python: [fix, fill, build, star]
const T = 'import turtle\nt = turtle.Turtle()\n\n';
const poly = (n, a) => `${T}for i in range(${n}):\n    t.forward(80)\n    t.left(${a})\n`;
const bands = (v, a, b, x, y, z) => `${v} = int(input("? "))\nif ${v} >= ${a}:\n    print("${x}")\nelif ${v} >= ${b}:\n    print("${y}")\nelse:\n    print("${z}")\n`;
const until = (v, pw, no, yes) => `${v} = input("? ")\nwhile ${v} != "${pw}":\n    print("${no}")\n    ${v} = input("? ")\nprint("${yes}")\n`;
const MODEL = {
  errors: ['oxygen = 80\nif oxygen > 50:\n    print("Air is safe")\n', 'door = "open"\nprint(door)\nif door == "open":\n    print("Go through")\n', 'name = input("Name: ")\nprint("Hello " + name)\nprint("Door open")\n', 'name = input("Name: ")\nif name == "Okafor":\n    print("Welcome, Commander")\nprint("Door open")\n'],
  cast: ['age = int(input("Age? "))\nprint(age + 1)\n', 'crew = int(input("How many crew? "))\nprint(crew * 3)\n', 'b = int(input("How many boxes? "))\nprint(b * 10)\n', 'c = int(input("Crew? "))\nprint(c * 60)\n'],
  str: ['oxygen = 72\nprint("Oxygen: " + str(oxygen))\n', 'shields = 40\nfuel = 15\nprint("Shields: " + str(shields))\nprint("Fuel: " + str(fuel))\n', 'crew = 4\npower = 90\nprint("Crew: " + str(crew))\nprint("Power: " + str(power))\n', 'h = int(input("Hours? "))\nprint("Air left: " + str(h * 60) + " minutes")\n'],
  selection: [bands('air', 60, 20, 'GOOD', 'LOW', 'EMPTY'), bands('distance', 50, 20, 'All clear', 'Movement', 'RUN'), bands('power', 70, 30, 'FULL', 'HALF', 'LOW'), bands('t', 30, 10, 'OVERHEAT', 'NORMAL', 'FREEZING')],
  while: [until('code', '4271', 'ACCESS DENIED', 'Airlock open'), until('word', 'comet', 'Wrong', 'Welcome back'), until('wire', 'red', 'Wrong wire', 'Power on'), 'p = int(input("P? "))\nwhile p < 100:\n    print("Too low")\n    p = int(input("P? "))\nprint("Pressure OK")\n'],
  range: ['for i in range(3):\n    print("BEEP")\nprint("Done")\n', 'for i in range(4):\n    print("SIGNAL")\nprint("Beacon on")\n', 'for i in range(5):\n    print("HELP")\nprint("Message sent")\n', 'for i in range(1, 6):\n    print(i)\nprint("Signal locked")\n'],
  turtle: [poly(3, 120), poly(5, 72), poly(6, 60), poly(8, 45)],
  functions: ['def scan():\n    print("Scanning")\n\nscan()\n', 'def lights():\n    print("Lights on")\n\nlights()\n', 'def alarm():\n    print("RED ALERT")\n\nalarm()\nalarm()\n', 'def a():\n    print("Door open")\n\ndef b():\n    print("Door closed")\n\na()\nb()\na()\n'],
};
const EXT = { tab1: 'def beep():\n    for i in range(3):\n        print("BEEP")\n\nbeep()\n', tab2: 'def flash():\n    for i in range(4):\n        print("FLASH")\n    print("DONE")\n\nflash()\nflash()\n' };
test('every step’s starter fails and its model answer passes, in real Python', async ({ page }) => {
  test.setTimeout(240000);
  const topics = Object.keys(MODEL);
  await openAt(page, { state: planned({ steps: { ...Object.fromEntries(topics.map(t => [t, DONE])), ext: { tab1: 'skip' } }, over: true }, topics) });
  const jobs = [...topics.flatMap(t => ['fix', 'fill', 'build', 'star'].map((k, i) => [t, k, MODEL[t][i]])), ...Object.entries(EXT).map(([k, c]) => ['ext', k, c])];
  for (const [t, k, code] of jobs) {
    await page.evaluate(([a, b]) => {
      if (b === 'star' || a === 'ext') { window.showStage('X'); window.openExt(a, b); } else { window.showStage('S'); window.openTopic(a); window.openStep(a, b); }
    }, [t, k]);
    const id = `${t}_${k}`;
    await check(page, id);
    await expect(page.locator('#fb_' + id), id + ' starter').toHaveClass(/fail/, { timeout: 20000 });
    await setCode(page, 'ed_' + id, code);
    await check(page, id);
    await expect(page.locator('#fb_' + id), id + ' model').toHaveClass(/pass/, { timeout: 20000 });
  }
});

test('the last program matches the assessment score, and passes in real Python', async ({ page }) => {
  await openAt(page, { state: { ...planned(), plan: { topics: FOUR, source: 'scan', pct: 80 }, open: true, stage: 'F', finale: { bait: true, trap: true }, calls: { bait: 'you', trap: 'airlock', dock: 'hold' } } });
  await expect(page.locator('#dock_lines li')).toHaveCount(5);
  await setCode(page, 'dock_editor', 'def radio():\n    print("STAY BACK")\n\ndef lights():\n    print("LIGHTS ON")\n\non = input("Radio on? ")\nif on == "y":\n    radio()\n    lights()\nelse:\n    print("NO SIGNAL")\n');
  await expect(page.locator('#dock_lines li.ok')).toHaveCount(5);
  await page.click('#fin_dock button:has-text("Check")');
  await expect(page.locator('#stage-X')).toHaveClass(/active/, { timeout: 20000 });
});
