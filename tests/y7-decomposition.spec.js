import { test, expect } from '@playwright/test';
import { expectPageTitle, expectNoClassroomBanner } from './helpers/activityHelpers.js';
import {
  CHAINS, drawChain, chainQuestion, LADDERS, PROBLEMS, clickAnswer, quizSubs, shuffle, ttQuestion, ttAnswerText,
} from '../Y7/Computational_Thinking/L1_Decomposition/checkers.js';

const URL = '/Y7/Computational_Thinking/L1_Decomposition/1_Decomposition.html';
const KEY = 'y7_ct_l1_decomposition';
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
async function patch(page, fn) {
  await page.evaluate(([k, src]) => {
    const s = JSON.parse(localStorage.getItem(k)); new Function('s', src)(s); localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, `(${fn})(s)`]);
  await page.reload();
}
const openTab = (page, i) => page.locator(`.tab[data-idx="${i}"]`).click();

// Task 5: fill the City builder's starting boxes with a sensible diagram, break one job down, and check it.
const CITY = { p0: 'Roads', p0j0: 'Draw the roads', p0j1: 'Move the cars', p1: 'Money', p1j0: 'Show the money', p1j1: 'Take £100 for a house',
  p2: 'Buildings', p2j0: 'Place a house', p2j1: 'Build a school' };
async function buildCity(page) {
  await openTab(page, 6);
  for (const [k, v] of Object.entries(CITY)) await page.locator(`#area-6 textarea[data-k="${k}"]`).fill(v);
  for (let i = 0; i < 2; i++) await page.locator('#area-6 [data-add="p0j0"]').click();
  await page.locator('#area-6 textarea[data-k="p0j0s0"]').fill('Pick where the road goes');
  await page.locator('#area-6 textarea[data-k="p0j0s1"]').fill('Join it to the other roads');
  await page.locator('#own-save-city').click();
  await expect(page.locator('#own-msg-city')).toContainText('Done');
}

async function passChain(page, task, tab) {
  await openTab(page, tab);
  for (let i = 0; i < CHAINS[task].len; i++) {
    const s = await saved(page);
    const q = chainQuestion(drawChain(task, s.seed, s.cp[task].round)[s.cp[task].pos]);
    await page.locator(`#area-${tab} .opt[data-o="${q.a}"]`).click();
    await expect(page.locator(`#area-${tab} .chain-dots .hit, #area-${tab} .done-card`).first()).toBeVisible();
    await page.waitForTimeout(1300);
  }
  await expect(page.locator(`#area-${tab} .done-card`)).toBeVisible();
}

// Click a card, then click its box (the click route; drag has its own test).
async function put(page, tab, id, zone) {
  await page.locator(`#area-${tab} .card[data-id="${id}"]`).click();
  await page.locator(`#area-${tab} [data-zone="${zone}"]`).click();
}
async function nextStep(page, tab) { await page.waitForTimeout(1500); }

// Solve the current ladder step of a task, right first time.
async function solveStep(page, task, tab) {
  const s = await saved(page);
  const step = s.ld[task].step, L = LADDERS[task][step], prob = PROBLEMS[L.prob];
  if (L.kind === 'build') {
    const order = L.names ? prob.parts : shuffle(prob.parts, s.seed, 'cols' + task + step);
    for (const [c, p] of order.entries()) {
      if (!L.names) await put(page, tab, 'n:' + p.id, 'N' + c);
      for (const j of p.jobs.slice(L.examples ? 1 : 0)) await put(page, tab, j.id, 'J' + c);
    }
  } else if (L.kind === 'click') {
    for (const id of clickAnswer(L).filter(id => id !== L.model)) await page.locator(`#area-${tab} [data-pick="${id}"]`).click();
  } else if (L.kind === 'sub') {
    for (const id of ['roads', 'buildings', 'lights']) await put(page, tab, id, 'S');
  } else if (L.kind === 'subs') {
    for (const sub of quizSubs()) await put(page, tab, sub.id, 'Q:' + sub.job);
  }
  await page.locator(`#check-${task}`).click();
  await nextStep(page, tab);
}
async function passLadder(page, task, tab) {
  await openTab(page, tab);
  for (let k = 0; k < LADDERS[task].length; k++) await solveStep(page, task, tab);
  await expect(page.locator(`#area-${tab} .done-card`)).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
  await page.evaluate(k => localStorage.removeItem(k), KEY);
  await page.reload();
});

test('loads on Task 1 with the later tabs locked', async ({ page }) => {
  await expectPageTitle(page, /Decomposition/);
  await expectNoClassroomBanner(page);
  await expect(page.locator('#panel-0')).toHaveClass(/active/);
  await expect(page.locator('#lock-1')).toBeVisible();
  await openTab(page, 1);
  await expect(page.locator('#area-1 .lock-card')).toContainText('Pass Task 1 first');
});

test('key ideas: a wrong answer explains and starts a new set, even after a refresh', async ({ page }) => {
  const s = await saved(page);
  const q = chainQuestion(drawChain(0, s.seed, 0)[0]);
  const opts = await page.locator('#area-0 .opt').evaluateAll(bs => bs.map(b => b.dataset.o));
  await page.locator(`#area-0 .opt[data-o="${opts.find(o => o !== q.a)}"]`).click();
  await expect(page.locator('#area-0 .why')).toContainText(q.a);
  await page.reload();
  await expect(page.locator('#area-0 .why')).toBeVisible();
  await page.locator('#chain-new-0').click();
  await passChain(page, 0, 0);
  await expect(page.locator('.tab[data-idx="0"]')).toHaveClass(/done/);
  await expect(page.locator('#lock-1')).toBeHidden();
});

test('parts and jobs: a wrong card goes back with a hint, the check waits, right ones stay', async ({ page }) => {
  await patch(page, s => { s.done[0] = true; s.passed = [0]; });
  await openTab(page, 1);
  // Step 1: everything right except the drinks
  for (const [c, p] of PROBLEMS.PARTY.parts.entries()) for (const j of p.jobs.slice(1)) await put(page, 1, j.id, j.id === 'drinks' ? 'J2' : 'J' + c);
  await page.locator('#check-1').click();
  await expect(page.locator('#area-1 [data-pile] .card[data-id="drinks"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#area-1 .card[data-id="drinks"] .hint')).toBeVisible();
  await expect(page.locator('#area-1 [data-zone="J0"] .card[data-id="pizza"]')).toHaveClass(/is-right/);
  await expect(page.locator('#check-1')).toBeDisabled();
  await page.reload();
  await openTab(page, 1);
  await expect(page.locator('#check-1')).toContainText('wait');   // the wait survives a refresh
  await patch(page, s => { s.wait[1].until = 0; });
  await openTab(page, 1);
  await put(page, 1, 'drinks', 'J0');
  await page.locator('#check-1').click();
  await expect(page.locator('#msg-1')).toContainText('next step');
  await nextStep(page);
  await expect(page.locator('#area-1 .step-head')).toContainText('Step 2 of 3');
  expect((await saved(page)).first[1]).toBe(false);
});

test('cards can be dragged into the diagram', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1400 });   // source and box both on screen: a drag can't scroll
  await patch(page, s => { s.done[0] = true; s.passed = [0]; });
  await openTab(page, 1);
  await page.locator('#area-1 .card[data-id="pizza"]').dragTo(page.locator('#area-1 [data-zone="J0"]'));
  await expect(page.locator('#area-1 [data-zone="J0"] .card[data-id="pizza"]')).toBeVisible();
  // a second card dropped on the example, or on the part's name, still goes in that part's box
  await page.locator('#area-1 .card[data-id="who"]').dragTo(page.locator('#area-1 .tcol').nth(0).locator('.node.example'));
  await page.locator('#area-1 .card[data-id="reply"]').dragTo(page.locator('#area-1 .tcol').nth(1).locator('.node.part'));
  await expect(page.locator('#area-1 [data-zone="J0"] .card')).toHaveCount(2);
  await expect(page.locator('#area-1 [data-zone="J1"] .card[data-id="reply"]')).toBeVisible();
});

test('Part 2 needs Task 2 and the unlock word', async ({ page }) => {
  await patch(page, s => { s.done[0] = s.done[1] = true; s.passed = [0, 1]; });
  await openTab(page, 3);
  await page.fill('#unlock-in', 'goal');
  await page.locator('#unlock-go').click();
  await expect(page.locator('#unlock-msg')).toContainText("isn't the word");
  await page.fill('#unlock-in', 'Kick off');
  await page.locator('#unlock-go').click();
  await expect(page.locator('#area-3 .step-head')).toContainText('Step 1 of 5');
  await page.reload();
  await openTab(page, 3);
  await expect(page.locator('#area-3 .step-head')).toBeVisible();
});

test('levels: a wrong click is marked and the right one stays', async ({ page }) => {
  await patch(page, s => { s.done[0] = s.done[1] = true; s.passed = [0, 1]; s.unlocked = true; });
  await openTab(page, 3);
  const L = LADDERS[2][0], want = clickAnswer(L).filter(id => id !== L.model);
  // the worked example starts clicked, so 1 of 4 is already picked
  await expect(page.locator(`#area-3 [data-pick="${L.model}"]`)).toHaveClass(/is-right/);
  await expect(page.locator('#area-3 .todo .count')).toHaveText('1 of 4 picked');
  for (const id of [...want.slice(0, 2), 'speed']) await page.locator(`#area-3 [data-pick="${id}"]`).click();
  await page.locator('#check-2').click();
  await expect(page.locator('#area-3 [data-pick="speed"]')).toHaveClass(/is-wrong/);
  await expect(page.locator(`#area-3 [data-pick="${want[0]}"]`)).toHaveClass(/is-right/);
});

test('city track: a placed card has a ✕ that puts it back, and all 6 in the box can still be checked', async ({ page }) => {
  await patch(page, s => { s.done[0] = s.done[1] = true; s.passed = [0, 1]; s.unlocked = true; s.ld[2] = { step: 4 }; });
  await openTab(page, 3);
  for (const id of ['roads', 'buildings', 'lights', 'helmet', 'topspeed', 'magnet2']) await put(page, 3, id, 'S');
  await page.locator('#area-3 [data-unplace="magnet2"]').click();
  await expect(page.locator('#area-3 [data-pile] .card[data-id="magnet2"]')).toBeVisible();
  await expect(page.locator('#area-3 [data-zone="S"] .card')).toHaveCount(5);
  await page.locator('#check-2').click();
  await expect(page.locator('#msg-2')).toContainText('Only 3 cards belong');
  await expect(page.locator('#area-3 [data-zone="S"] .card')).toHaveCount(3);
  await expect(page.locator('#area-3 [data-zone="S"] .card-x')).toHaveCount(0);   // the right ones are locked in
});

test('every task right first time gives gold and 100%', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(URL + '?teacher');
  await passChain(page, 0, 0);
  await passLadder(page, 1, 1);
  await passLadder(page, 2, 3);
  await passLadder(page, 3, 4);
  await buildCity(page);
  await passChain(page, 4, 5);
  await expect(page.locator('#done-banner')).toHaveClass(/gold/);
  await expect(page.locator('#glow-overlay')).toHaveClass(/gold/);
  await expect(page.locator('#gold-row')).toBeHidden();
  const s = await saved(page);
  expect(s.done).toEqual([true, true, true, true, true, true]);
  expect(s.first).toEqual([true, true, true, true, true, true]);
});

test('passing one task plays fireworks, not the "gone Green" popup', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });   // the popup is skipped under reduced motion
  await page.addInitScript(() => {
    window.__ev = [];
    for (const n of ['activity-ui:celebration-start', 'activity-ui:go-for-gold']) window.addEventListener(n, () => window.__ev.push(n));
  });
  await page.goto(URL);
  await passChain(page, 0, 0);
  await expect.poll(() => page.evaluate(() => window.__ev)).toEqual(['activity-ui:celebration-start']);
  await expect(page.locator('#activity-ui-score')).toHaveText('Score: 17%');   // 1 of 6 tasks, right first time
});

test('the extension diagram checks every box', async ({ page }) => {
  await patch(page, s => { s.done[0] = s.done[1] = true; s.passed = [0, 1]; });
  await openTab(page, 2);
  await page.locator('#own-save-trip').click();
  await expect(page.locator('#own-msg-trip')).toContainText('Fill in every box');
  const words = ['Travel', 'Book the coach', 'Plan the route', 'Food', 'Order lunches', 'Check allergies', 'Money', 'Collect payments', 'Buy tickets'];
  const inputs = page.locator("#area-2 textarea");
  for (let i = 0; i < words.length; i++) await inputs.nth(i).fill(words[i]);
  await page.locator('#own-save-trip').click();
  await expect(page.locator('#own-msg-trip')).toContainText('Saved');
  // the diagram grows: + Job adds a box (focused), × takes it away again
  await page.locator('#area-2 [data-add="p1"]').click();
  await expect(page.locator('#area-2 textarea[data-k="p1j2"]')).toBeFocused();
  await page.keyboard.type('Pack a lunch');
  await page.locator('#area-2 [data-add="top"]').click();
  await expect(page.locator('#area-2 textarea')).toHaveCount(13);
  await page.locator('#area-2 [data-del="p3"]').click();
  await page.locator('#own-save-trip').click();
  await expect(page.locator('#own-msg-trip')).toContainText('Saved');
  expect((await saved(page)).own.trip.parts[1].jobs[2].t).toBe('Pack a lunch');
});

test('Think Town: opens after the plenary, a right answer pays and moves, a wrong one waits even after a refresh', async ({ page }) => {
  test.setTimeout(60000);
  await openTab(page, 7);
  await expect(page.locator('#area-7 .lock-card')).toContainText('plenary');
  await patch(page, s => { s.done = [true, true, true, true, true]; s.passed = [0, 1, 2, 3, 4]; s.unlocked = true; s.tab = 7; });
  await page.locator('#area-7 [data-n="Cat"]').click();
  await page.locator('#area-7 [data-c="#A77BFF"]').click();
  await page.locator('#tt-begin').click();
  // the first question is always the definition
  await expect(page.locator('#tt-card .tt-q')).toHaveText('What is decomposition?');
  await page.locator('#tt-card .tt-opt', { hasText: 'Breaking a problem into smaller parts' }).click();
  await expect(page.locator('#tt-coins')).toHaveText('10');
  await page.locator('#tt-go').click();
  const nextQ = '#tt-card:not([hidden]) [data-a]:not([disabled]), #tt-no';
  await page.waitForSelector(nextQ, { timeout: 20000 });
  if (await page.locator('#tt-no').count()) { await page.locator('#tt-no').click(); await page.waitForSelector(nextQ); }
  let s = await saved(page);
  expect(s.tt.pos).toBeGreaterThan(0);
  expect(s.tt).toMatchObject({ char: 'Cat', colour: '#A77BFF', turn: 1, coins: 10 });   // no badge: that question was asked at the town hall
  // a wrong answer: the answer and why stay up, and the wait survives a refresh
  const q = ttQuestion(s.tt.q, s.seed);
  const wrong = q.kind === 'tap' ? q.tree[1].flatMap(([, j]) => j).find(j => j !== q.a) : String(q.a === 0 ? 1 : 0);
  await page.locator(`#tt-card [data-a="${wrong}"]`).click();
  await expect(page.locator('.tt-ansbox')).toContainText(ttAnswerText(q));
  await expect(page.locator('#tt-go')).toBeDisabled();
  await page.reload();
  await expect(page.locator('.tt-ansbox')).toContainText(ttAnswerText(q));
  await expect(page.locator('#tt-go')).toBeEnabled({ timeout: 8000 });
  s = await saved(page);
  expect(s.tt.streak).toBe(0);
});

test('Think Town ghosts: other players appear anonymously and walk, wrong answers show only as counts, and my own ghost is left out', async ({ page }) => {
  // classroom.js, with the class's ghost file handed to the page by the test
  await page.route('**/classroom.js', async route => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: await res.text() + ';window.Classroom.watchGhosts = cb => { window.__gh = cb; return () => { window.__gh = null; }; };' });
  });
  await page.reload();
  await patch(page, s => { s.done = [true, true, true, true, true]; s.passed = [0, 1, 2, 3, 4]; s.unlocked = true; s.tab = 7; s.tt = { char: 'Cat', colour: '#A77BFF', tag: 'me1' }; });
  await page.waitForFunction(() => typeof window.__gh === 'function');
  await page.evaluate(() => window.__gh({ ogaGP0: 'me1.0.1.3,ab2.3.0.0,cd3.3.4.6', ogaGX: '5:2', ogaGE: '' }));
  await expect(page.locator('#tt-ghosts .tt-ghost')).toHaveCount(2);   // not me
  await expect(page.locator('#tt-feed')).toContainText('2 others playing');
  await expect(page.locator('#tt-xs .tt-x')).toContainText('2 wrong');
  // the next snapshot: one walks on and gets a badge, the other has gone
  await page.evaluate(() => window.__gh({ ogaGP0: 'ab2.6.0.0', ogaGE: 'e1.0.0.b' }));
  await expect(page.locator('#tt-ghosts .tt-ghost')).toHaveCount(1);
  await expect(page.locator('#tt-feed')).toContainText('got the Decomposition badge');
  await expect(page.locator('#tt-xs .tt-x')).toHaveCount(0);
  // the Live view closed: the ghosts fade away
  await page.evaluate(() => window.__gh(null));
  await expect(page.locator('#tt-ghosts .tt-ghost')).toHaveCount(0);
  await expect(page.locator('#tt-feed')).toBeHidden();
});

test('City builder (Task 5): rubbish is marked box by box, a real diagram passes and opens the plenary', async ({ page }) => {
  await patch(page, s => { s.done = [true, true, true, true, false]; s.passed = [0, 1, 2, 3]; s.unlocked = true; });
  await openTab(page, 5);
  await expect(page.locator('#area-5 .lock-card')).toContainText('City builder');   // the plenary waits for Task 5
  await openTab(page, 6);
  for (const [k, v] of Object.entries(CITY)) await page.locator(`#area-6 textarea[data-k="${k}"]`).fill(v);
  await page.locator('#area-6 textarea[data-k="p1"]').fill('Pizza');
  await page.locator('#own-save-city').click();
  await expect(page.locator('#own-msg-city')).toContainText('Pizza');
  await expect(page.locator('#area-6 textarea[data-k="p1"]')).toHaveClass(/is-wrong/);
  await page.locator('#area-6 textarea[data-k="p1"]').fill('Money');
  await page.locator('#area-6 textarea[data-k="p2j1"]').fill('lol');
  await page.locator('#own-save-city').click();
  await expect(page.locator('#area-6 textarea[data-k="p2j1"]')).toHaveClass(/is-wrong/);
  await page.locator('#area-6 textarea[data-k="p2j1"]').fill('Build a school');
  for (let i = 0; i < 2; i++) await page.locator('#area-6 [data-add="p0j0"]').click();
  await page.locator('#area-6 textarea[data-k="p0j0s0"]').fill('Pick where the road goes');
  await page.locator('#area-6 textarea[data-k="p0j0s1"]').fill('Join it to the other roads');
  await page.locator('#own-save-city').click();
  await expect(page.locator('#own-msg-city')).toContainText('Task 6, the plenary');
  const s = await saved(page);
  expect(s.done[5]).toBe(true);
  expect(s.first[5]).toBe(true);   // always gold: trying again is part of the task
  await expect(page.locator('#ev-6')).toHaveValue(/Roads: Draw the roads \(Pick where the road goes, Join it to the other roads\)/);
  await openTab(page, 5);
  await expect(page.locator('#area-5 .q')).toBeVisible();
});
