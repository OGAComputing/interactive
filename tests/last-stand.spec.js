import { test, expect } from '@playwright/test';

// Y9 Python · L7 Last Stand (Station Zero, Chapter 7: targeted practice + the containment
// protocol) — UI wiring only (checker and story permutations live in
// Y9/Python/L7_Targeted_Practice/checkers.test.js).
//   • The damage scan routes from L6's saved results (oga_y9py_assess_v1), or shows the picker.
//   • Repairs: Task B unlocks when Task A passes; both are checked by running the program.
//   • The containment protocol: bait (crisis) → trap (Modify 1) → dock (Make) → ending + roll call.
//   • The evacuation clock: the countdown shows for the last 10 minutes; at the docking time the
//     ending plays whether or not the student finished (dockby: 'clock').

const PATH = '/Y9/Python/L7_Targeted_Practice/1_Targeted_Practice.html';
const KEY = 'oga_y9py_l7_last_stand';

async function openAt(page, { state = null, assess = null, choices = null, story = false, extra = '' } = {}) {
  await page.addInitScript(([k, s, a, c]) => {
    if (sessionStorage.getItem('seeded')) return;
    if (s) localStorage.setItem(k, JSON.stringify(s));
    if (a) localStorage.setItem('oga_y9py_assess_v1', JSON.stringify(a));
    if (c) localStorage.setItem('sz_choices', JSON.stringify(c));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, state, assess, choices]);
  await page.goto(PATH + '?step=off&answers=fixed' + (story ? '' : '&story=off') + extra);
  await expect(page.locator('#pyStatusText')).toHaveText(/ready/, { timeout: 60000 });
}
async function setCode(page, id, src) {
  await page.locator('#' + id).evaluate((ta, v) => { ta.value = v; ta.dispatchEvent(new Event('input')); }, src);
}
const planned = topics => ({ plan: { topics, minor: false, source: 'scan' } });

test('the damage scan routes from the assessment saved on this computer', async ({ page }) => {
  // Only one Errors mark: every other section is at 0%, so the first three sections in order.
  await openAt(page, { assess: { ver: 6, seed: 1, pts: { e_line: 1 } } });
  await expect(page.locator('#lsScan')).toContainText('damage scan complete');
  await expect(page.locator('#lsPlan li')).toHaveCount(4);
  await expect(page.locator('#lsPlan')).toContainText('Casting input');
  await expect(page.locator('#lsPlan button')).toHaveCount(4);
  await expect(page.locator('#lsCohort')).toBeVisible();
});

test('the result stays in the title bar after a reload, and on screen when scrolled', async ({ page }) => {
  await openAt(page, { assess: { ver: 6, seed: 1, pts: { e_line: 1 } } });
  await expect(page.locator('#lsPlace')).toHaveText('Strongest: Errors');
  await page.reload();
  await expect(page.locator('#lsPlace')).toBeVisible();
  await expect(page.locator('#lsPlacePin')).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect(page.locator('#lsPlacePin')).toBeVisible();
  await expect(page.locator('#lsPlacePin')).toHaveText('Strongest: Errors');
});

test('the band from today is kept for a reload, unless the teacher switched bands off', async ({ page }) => {
  const m = { kind: 'band', band: 'top10', title: 'Top 10%', text: 'x' };
  const state = { ...planned(['while']), cohortResult: { pct: 95, sections: { errors: { earned: 3, max: 4 } } }, cohortBand: { day: new Date().toDateString(), m } };
  await openAt(page, { state });
  await expect(page.locator('#lsPlace')).toHaveText('Top 10%');
  await page.goto(PATH + '?step=off&story=off&cohort=off');
  await expect(page.locator('#lsPlace')).toHaveText('Strongest: Errors');
});

test('no results: the picker takes 2–4 topics', async ({ page }) => {
  await openAt(page);
  await expect(page.locator('#lsPicker')).toBeVisible();
  await page.locator('#lsPickList input[value="while"]').check();
  await page.click('#lsPicker button');
  await expect(page.locator('#fb_pick')).toContainText('between 2 and 4');
  await page.locator('#lsPickList input[value="functions"]').check();
  await page.click('#lsPicker button');
  await expect(page.locator('#lsPlan button')).toHaveCount(2);
});

test('a repair: Task A unlocks Task B, and Task B passing brings the room online', async ({ page }) => {
  await openAt(page, { state: planned(['while', 'range']) });
  await expect(page.locator('#task_while_B')).toHaveClass(/locked/);
  await page.click('#task_while_A button:has-text("Check")');
  await expect(page.locator('#fb_while_A')).toHaveClass(/fail/);
  await setCode(page, 'rep_while_A', 'code = input("Code: ")\nwhile code != "4271":\n    print("ACCESS DENIED")\n    code = input("Code: ")\nprint("Airlock open")\n');
  await page.click('#task_while_A button:has-text("Check")');
  await expect(page.locator('#fb_while_A')).toHaveClass(/pass/, { timeout: 20000 });
  await expect(page.locator('#task_while_B')).not.toHaveClass(/locked/);
  await setCode(page, 'rep_while_B', 'p = int(input("Pressure: "))\nwhile p < 100:\n    print("Too low")\n    p = int(input("Pressure: "))\nprint("Pressure OK")\n');
  await page.click('#task_while_B button:has-text("Check")');
  await expect(page.locator('#fb_while_B')).toHaveClass(/pass/, { timeout: 20000 });
  await expect(page.locator('#lsPlan li').first()).toContainText('ONLINE');
  // The next step is offered under Task B: the next unfinished system.
  await expect(page.locator('#next_while')).toContainText('Next system');
  await page.locator('#next_while button').click();
  await expect(page.locator('#topic_range')).toBeVisible();
  await expect(page.locator('#lsPlan button').nth(1)).toHaveAttribute('aria-selected', 'true');
  const s = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  expect(s.repairLog).toEqual(['airlock']);
  expect(s.repairs.while).toEqual({ A: true, B: true });
});

// A model answer for every repair, run through real Python (the unit tests use fake runs).
const MODEL = {
  errors: ['crew = 4\nprint(crew)\n', 'name = input("Name: ")\nif name == "Okafor":\n    print("Welcome, Commander")\nprint("Door open")\n'],
  cast: ['tanks = int(input("How many tanks? "))\nprint(tanks * 50)\n', 'crew = int(input("How many crew are awake? "))\nprint(crew * 60)\n'],
  str: ['oxygen = 72\nprint("Oxygen: " + str(oxygen) + "%")\n', 'hours = int(input("Hours of air left? "))\nprint("Air left: " + str(hours * 60) + " minutes")\n'],
  selection: ['distance = int(input("Distance: "))\nif distance >= 50:\n    print("All clear")\nelif distance >= 20:\n    print("Movement detected")\nelse:\n    print("RUN")\n',
    't = int(input("Temperature: "))\nif t >= 30:\n    print("OVERHEAT")\nelif t >= 10:\n    print("NORMAL")\nelse:\n    print("FREEZING")\n'],
  while: ['code = input("Code: ")\nwhile code != "4271":\n    print("ACCESS DENIED")\n    code = input("Code: ")\nprint("Airlock open")\n',
    'p = int(input("Pressure: "))\nwhile p < 100:\n    print("Too low")\n    p = int(input("Pressure: "))\nprint("Pressure OK")\n'],
  range: ['for i in range(5):\n    print("PING")\nprint("Beacon sent")\n', 'for i in range(1, 6):\n    print(i)\nprint("Signal locked")\n'],
  turtle: ['import turtle\nt = turtle.Turtle()\n\nfor i in range(3):\n    t.forward(100)\n    t.left(120)\n', 'import turtle\nt = turtle.Turtle()\n\nfor i in range(6):\n    t.forward(80)\n    t.left(60)\n'],
  functions: ['def scan():\n    print("Scanning...")\n    print("Nothing found")\n\nscan()\nscan()\n', 'def alarm():\n    print("ALARM")\n    print("Get out")\n\nalarm()\nalarm()\nalarm()\n'],
  funcloop: ['def beep():\n    for i in range(3):\n        print("BEEP")\n\nbeep()\nbeep()\n', 'def flash():\n    for i in range(4):\n        print("FLASH")\n    print("DONE")\n\nflash()\nflash()\n'],
};
test('every repair’s model answer passes in real Python', async ({ page }) => {
  test.setTimeout(180000);
  await openAt(page, { state: planned(Object.keys(MODEL)) });
  const ids = Object.keys(MODEL);
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    await page.locator('#lsPlan button').nth(i).click();
    for (const [k, code] of [['A', MODEL[id][0]], ['B', MODEL[id][1]]]) {
      await setCode(page, `rep_${id}_${k}`, code);
      await page.click(`#task_${id}_${k} button:has-text("Check")`);
      await expect(page.locator(`#fb_${id}_${k}`), `${id} ${k}`).toHaveClass(/pass/, { timeout: 20000 });
    }
  }
});

test('the containment protocol, from Predict to the ending and the roll call', async ({ page }) => {
  await openAt(page, { state: planned(['while', 'range']) });
  await page.click('.primm-nav button[data-stage="P"]');
  for (const [q, v] of [['p1', 'a'], ['p2', 'b'], ['p3', 'c']]) {
    await page.locator(`input[name="${q}"][value="${v}"]`).check();
    await expect(page.locator('#fb_' + q)).toHaveClass(/pass/);
  }
  await expect(page.locator('#stage-R')).toHaveClass(/active/);
  await page.click('#stage-R button:has-text("Run code")');
  await expect(page.locator('#stage-R .output-content')).toContainText('DOOR SEALED');
  await page.locator('input[name="r1"][value="b"]').check();
  await expect(page.locator('#stage-I')).toHaveClass(/active/);

  // Investigate 1: the bait, then a second call
  await expect(page.locator('#i1_task')).toBeHidden();
  await page.locator('input[name="i_choice"][value="you"]').check();
  await expect(page.locator('#i1_task')).toBeVisible();
  await setCode(page, 'i_editor', 'def seal_door():\n    for i in range(3):\n        print("BOLT LOCKED")\n    print("DOOR SEALED")\n\nprint("CONTAINMENT PROTOCOL")\nseal_door()\nseal_door()\n');
  await page.locator('input[name="i1"][value="c"]').check();
  await page.click('#stage-I button:has-text("Check")');
  await expect(page.locator('#fb_i')).toHaveClass(/pass/);
  // Investigate 2: break it, run, fix, run
  await page.click('#btn_break');
  await page.click('#stage-I button:has-text("Run code")');
  await expect(page.locator('#req_i_2 li').first()).toHaveClass(/req-pass/);
  await setCode(page, 'i_editor', 'def seal_door():\n    for i in range(3):\n        print("BOLT LOCKED")\n    print("DOOR SEALED")\n\nprint("CONTAINMENT PROTOCOL")\nseal_door()\nseal_door()\n');
  await page.click('#stage-I button:has-text("Run code")');
  await expect(page.locator('#req_i_2 li').nth(1)).toHaveClass(/req-pass/);
  await page.locator('input[name="i2"][value="a"]').check();
  await page.click('#stage-I button:has-text("Check")');
  await expect(page.locator('#stage-M1')).toHaveClass(/active/);

  // Modify 1: the trap call (the needs show ✅ / ❌), then 5 bolts
  await expect(page.locator('#needs_airlock')).toContainText('✅');
  await page.locator('input[name="m1_choice"][value="airlock"]').check();
  await expect(page.locator('#req_m1_text')).toContainText('trap_airlock()');
  const mod = await page.locator('#m1_editor').inputValue();
  await setCode(page, 'm1_editor', mod + 'trap_airlock()\n');
  await page.click('#stage-M1 button:has-text("Check")');
  await expect(page.locator('#fb_m1')).toHaveClass(/pass/, { timeout: 20000 });
  await expect(page.locator('#m_step2')).toBeVisible();
  await setCode(page, 'm1_editor', (mod + 'trap_airlock()\n').replace('range(3)', 'range(5)'));
  await page.click('#stage-M1 button:has-text("Check")');
  await expect(page.locator('#stage-M2')).toHaveClass(/active/, { timeout: 20000 });

  // Make: the docking call, then the ending
  await expect(page.locator('#m2_choice_report')).toContainText('TRAP: HOLDING');
  await page.locator('input[name="m2_choice"][value="now"]').check();
  await setCode(page, 'm2_editor', 'def countdown():\n    for i in range(3):\n        print("Docking...")\n\ndef hatch():\n    print("HATCH OPEN")\n\nready = input("Ready to dock? ")\nif ready == "y":\n    countdown()\n    hatch()\nelse:\n    print("HOLDING")\nprint("DOCKING: NOW")\n');
  await page.click('#stage-M2 button:has-text("Check program")');
  await expect(page.locator('#fb_m2')).toHaveClass(/pass/, { timeout: 20000 });
  await expect(page.locator('#stage-D')).toHaveClass(/active/);
  await expect(page.locator('#lsEnd')).toContainText('Crew alive: 4 of 5');
  const c = await page.evaluate(() => JSON.parse(localStorage.getItem('sz_choices')));
  expect(c).toMatchObject({ bait: 'you', trap: 'airlock', dock: 'now' });
});

test('the ending plays the roll call, one line per crew member', async ({ page }) => {
  await openAt(page, { state: { ...planned(['while']), make: true, dock: 'now' }, choices: { trap: 'airlock', dock: 'now', bait: 'you', _at: {} }, story: true });
  await page.click('#szContinue');   // the intro (the breach)
  await page.evaluate(() => window.StationZero.beat('M2', { onClose: () => window.StationZero.beat('RC') }));
  await expect(page.locator('#szTitle')).toHaveText(/Contained/);
  await page.keyboard.press('Space');
  await page.click('#szContinue');
  await expect(page.locator('#szTitle')).toHaveText(/Roll call/);
  // a card per person, each with their portrait: Okafor, Chen, Patel, you, and Hale (the creature)
  await expect(page.locator('#szRoster .rc-card')).toHaveCount(5);
  await expect(page.locator('#szRoster .rc-card .portrait :is(img, svg)')).toHaveCount(5);
  await expect(page.locator('#szRoster .rc-card').nth(4)).toContainText('Sealed in');
  await expect(page.locator('#szLogFull')).toContainText('Earth is safe');
});

test('the bad ending: the trap fails, the ship docks unprepared, and the creature goes to Earth inside you', async ({ page }) => {
  const bad = { seals: 'override', heat: 'cryo', airlock: 'override', trap: 'airlock', bait: 'crew', dock: 'now', signal: 'mayday', flare: 'medical', fuel: 'orbit', _at: {} };
  await openAt(page, { state: { ...planned(['while']), make: true, dock: 'now' }, choices: bad, story: true });
  await page.click('#szContinue');
  await page.evaluate(() => window.StationZero.beat('M2', { onClose: () => window.StationZero.beat('RC') }));
  await expect(page.locator('#szTitle')).toHaveText(/Earth/);
  await page.keyboard.press('Space');
  await page.click('#szContinue');
  const you = page.locator('#szRoster .rc-card').nth(3);
  await expect(you).toHaveClass(/compromised/);
  await expect(you).toContainText('Taken');
  await expect(page.locator('#szLogFull')).toContainText('inside you');
});

test('the evacuation: the countdown shows in the last 10 minutes, and at zero the ending plays, finished or not', async ({ page }) => {
  await openAt(page, { state: { ...planned(['while']), evac: Date.now() + 5 * 60000 } });
  await expect(page.locator('#szAlarm')).toBeVisible();
  await expect(page.locator('#szTimerTime')).toHaveText(/0[45]:\d\d/);
  await expect(page.locator('body')).toHaveClass(/fx-count/);
  // The ship docks: no trap set, so it docks by the clock.
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.evac = Date.now() - 1000; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.reload();
  await expect(page.locator('#stage-D')).toHaveClass(/active/, { timeout: 10000 });
  const c = await page.evaluate(() => JSON.parse(localStorage.getItem('sz_choices')));
  expect(c).toMatchObject({ dock: 'now', dockby: 'clock' });
  expect(c.trap).toBeUndefined();
});

test('the evacuation word starts the countdown; ?fx=off turns the effects off', async ({ page }) => {
  await openAt(page, { state: planned(['while']), extra: '&fx=off' });
  await expect(page.locator('#szAlarm')).toBeHidden();
  await page.click('.ls-evac summary');
  await page.fill('#evacWord', 'Evacuate');
  await expect(page.locator('#szAlarm')).toBeVisible();
  await expect(page.locator('#szAlarmTime')).toHaveText(/(09|10):\d\d/);
  await expect(page.locator('body')).toHaveClass(/fx-off/);
});

test('?endings: the teacher can play every ending and roll call, and nothing is saved', async ({ page }) => {
  const mine = { trap: 'airlock', dock: 'now', bait: 'you', _at: {} };
  await openAt(page, { state: planned(['while']), choices: mine, story: true, extra: '&endings' });
  await page.click('#szContinue');   // the intro
  await expect(page.locator('#lsPreview')).toBeVisible();
  for (const tier of ['good', 'good_wait', 'recovered', 'uneasy', 'bad']) {
    await page.selectOption('#pvEnding', tier);
    await expect(page.locator('#pvNote')).toContainText('This gives: ' + tier.replace('_', ' '));
  }
  await page.selectOption('#pvBait', 'crew');
  await page.click('#pvPlay');
  await expect(page.locator('#szTitle')).toHaveText(/Earth/);
  await page.mouse.click(600, 400);
  await expect(page.locator('#szContinue')).toBeEnabled({ timeout: 30000 });
  await page.click('#szContinue');
  await expect(page.locator('#szRoster .rc-card').nth(3)).toContainText('Taken');
  await page.mouse.click(600, 400);
  await expect(page.locator('#szContinue')).toBeEnabled({ timeout: 30000 });
  await page.click('#szContinue');
  // the student's own choices and seen reports are untouched
  const c = await page.evaluate(() => JSON.parse(localStorage.getItem('sz_choices')));
  expect(c).toEqual(mine);
  expect(await page.evaluate(() => window.StationZero.choices().signal)).toBeUndefined();
});

test('?reset clears this lesson (progress, reports seen, its choices) and keeps earlier chapters', async ({ page }) => {
  await openAt(page, { state: { ...planned(['while']), make: true }, choices: { shield: 'pod5', bait: 'you', trap: 'airlock', dock: 'now', _at: { shield: 1, bait: 2 } } });
  await page.evaluate(() => localStorage.setItem('sz_story_' + location.pathname, '["intro","M2"]'));
  page.once('dialog', d => d.accept());
  await page.goto(PATH + '?step=off&answers=fixed&story=off&reset');
  await expect(page).not.toHaveURL(/reset/);
  await expect(page.locator('#pyStatusText')).toHaveText(/ready/, { timeout: 60000 });
  const c = await page.evaluate(() => JSON.parse(localStorage.getItem('sz_choices')));
  expect(c).toEqual({ shield: 'pod5', _at: { shield: 1 } });
  expect(await page.evaluate(() => localStorage.getItem('sz_story_' + location.pathname))).not.toContain('M2');
  const s = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  expect(s?.make).toBeFalsy();
});
