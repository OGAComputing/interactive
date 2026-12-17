import { test, expect } from '@playwright/test';
import { expectPageTitle, expectNoClassroomBanner } from './helpers/activityHelpers.js';
import {
  CHAINS, drawChain, chainQuestion, LADDERS, DAYS, pairsOf, CONCERT, slotRows, codeQuestion, PUZZLES, puzzleGaps, BUILDS, buildCards, ttQuestion, ttAnswerText,
} from '../Y7/Computational_Thinking/L2_Pattern_Recognition/checkers.js';

const URL = '/Y7/Computational_Thinking/L2_Pattern_Recognition/1_Pattern_Recognition.html';
const KEY = 'y7_ct_l2_pattern_recognition';
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
async function patch(page, fn) {
  await page.evaluate(([k, src]) => {
    const s = JSON.parse(localStorage.getItem(k)); new Function('s', src)(s); localStorage.setItem(k, JSON.stringify(s));
  }, [KEY, `(${fn})(s)`]);
  await page.reload();
}
const openTab = (page, i) => page.locator(`.tab[data-idx="${i}"]`).click();
// Click the option whose text is exactly `text` (options can contain each other: hahaha / hahahaha).
async function clickOpt(page, area, text) {
  const i = await page.locator(`${area} .opt`).evaluateAll((bs, t) => bs.findIndex(b => b.dataset.o === t), text);
  await page.locator(`${area} .opt`).nth(i).click();
}

async function passChain(page, task, tab) {
  await openTab(page, tab);
  for (let i = 0; i < CHAINS[task].len; i++) {
    const s = await saved(page);
    const q = chainQuestion(drawChain(task, s.seed, s.cp[task].round)[s.cp[task].pos]);
    await clickOpt(page, `#area-${tab}`, q.a);
    await page.waitForTimeout(1300);
  }
  await expect(page.locator(`#area-${tab} .done-card`)).toBeVisible();
}
async function put(page, tab, id, zone) {
  await page.locator(`#area-${tab} .card[data-id="${id}"]`).click();
  await page.locator(`#area-${tab} [data-zone="${zone}"]`).click();
}
async function link(page, tab, a, b, pair) {
  await page.locator(`#area-${tab} [data-step="L:${DAYS[a].steps.find(s => s.pair === pair).id}"]`).click();
  await page.locator(`#area-${tab} [data-step="R:${DAYS[b].steps.find(s => s.pair === pair).id}"]`).click();
}

// Solve the current step of a ladder, right first time.
async function solveStep(page, task, tab) {
  const s = await saved(page), step = s.ld[task].step, L = LADDERS[task][step];
  if (L.kind === 'pairs') for (const p of pairsOf(L.a, L.b)) await link(page, tab, L.a, L.b, p);
  else if (L.kind === 'slots') for (const r of slotRows(L.rows)) await put(page, tab, r.want, r.id);
  else if (L.kind === 'bins') for (const c of CONCERT) await put(page, tab, c.id, c.kind);
  else if (L.kind === 'code') { await clickOpt(page, `#area-${tab}`, codeQuestion(L.step, s.seed, s.att[L.step] || 0).a); await page.waitForTimeout(1500); return; }
  await page.locator(`#check-${task}`).click();
  await page.waitForTimeout(1500);
}
async function passPuzzles(page) {
  await openTab(page, 5);
  for (const p of PUZZLES) {
    const sec = page.locator(`#area-5 .puz[data-p="${p.id}"]`);
    for (const [i, g] of puzzleGaps(p).entries()) await sec.locator(`.gap[data-g="${i}"]`).fill(g);
    await sec.locator('[data-check]').click();
    await expect(page.locator(`#area-5 .puz[data-p="${p.id}"]`)).toHaveClass(/solved/);
  }
  await expect(page.locator('#area-5 .done-card')).toBeVisible();
}
async function answerBot(page, ...answers) {
  for (const a of answers) { await page.locator('#run-in').fill(a); await page.locator('#run-in').press('Enter'); }
}
async function passBots(page) {
  await openTab(page, 6);
  for (const B of BUILDS) {
    const cards = buildCards(B);
    for (let z = 0; z < cards.length - B.spare.length; z++) await put(page, 6, cards[z].id, 'z' + z);
    await page.locator('#check-5').click();
    await answerBot(page, ...B.answers);
    await page.locator('#run-next').click();
  }
  for (const [k, v] of Object.entries({ v: 'game', q: 'What game do you play?', m: 'I love', v2: 'game' })) await page.locator(`#area-6 .gap[data-k="${k}"]`).fill(v);
  await page.locator('#check-5').click();
  await answerBot(page, 'chess');
  await expect(page.locator('#area-6 .term')).toContainText('I love chess');
  await page.locator('#run-next').click();
  await expect(page.locator('#area-6 .done-card')).toBeVisible();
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
  await expectPageTitle(page, /Pattern recognition/);
  await expectNoClassroomBanner(page);
  await expect(page.locator('#panel-0')).toHaveClass(/active/);
  await openTab(page, 1);
  await expect(page.locator('#area-1 .lock-card')).toContainText('Pass Task 1 first');
});

test('key ideas: a wrong answer explains and starts a new set, even after a refresh', async ({ page }) => {
  const s = await saved(page);
  const q = chainQuestion(drawChain(0, s.seed, 0)[0]);
  const opts = await page.locator('#area-0 .opt').evaluateAll(bs => bs.map(b => b.dataset.o));
  await clickOpt(page, '#area-0', opts.find(o => o !== q.a));
  await expect(page.locator('#area-0 .why')).toContainText(q.a);
  await page.reload();
  await page.locator('#chain-new-0').click();
  await passChain(page, 0, 0);
  await expect(page.locator('#lock-1')).toBeHidden();
});

test('two days: a wrong link is undone and waits, the right links stay', async ({ page }) => {
  await patch(page, s => { s.done[0] = true; s.passed = [0]; });
  await openTab(page, 1);
  const [p0, p1, p2] = pairsOf('monday', 'tuesday');
  for (const p of [p0, p1, p2]) await link(page, 1, 'monday', 'tuesday', p);
  await page.locator('#area-1 [data-step="L:m3"]').click();   // piano ↔ rabbit: not alike
  await page.locator('#area-1 [data-step="R:t3"]').click();
  await expect(page.locator('#area-1 .todo .count')).toHaveText('4 of 4 linked');
  await page.locator('#check-1').click();
  await expect(page.locator('#area-1 [data-step="L:m3"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#area-1 [data-step="L:m1"]')).toHaveClass(/is-right/);
  await expect(page.locator('#msg-1')).toContainText('undone');
  await page.reload();
  await openTab(page, 1);
  await expect(page.locator('#check-1')).toContainText('wait');
  await patch(page, s => { s.wait[1].until = 0; });
  await openTab(page, 1);
  await link(page, 1, 'monday', 'tuesday', pairsOf('monday', 'tuesday')[3]);
  await page.locator('#check-1').click();
  await expect(page.locator('#msg-1')).toContainText('next step');
  await page.waitForTimeout(1500);
  await expect(page.locator('#area-1 .step-head')).toContainText('Step 2 of 3');
  expect((await saved(page)).first[1]).toBe(false);
});

test('Part 2 needs Task 2 and the unlock word', async ({ page }) => {
  await patch(page, s => { s.done[0] = s.done[1] = true; s.passed = [0, 1]; });
  await openTab(page, 3);
  await expect(page.locator('#panel-3 .idea')).toBeHidden();   // Part 2's teaching stays hidden too
  await page.fill('#unlock-in', 'concert');
  await page.locator('#unlock-go').click();
  await expect(page.locator('#unlock-msg')).toContainText("isn't the word");
  await page.fill('#unlock-in', 'Encore');
  await page.locator('#unlock-go').click();
  await expect(page.locator('#area-3 .step-head')).toContainText('Step 1 of 3');
});

test('rock concert: cards can be dragged into the bins, and a wrong one goes back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1600 });
  await patch(page, s => { s.done[0] = s.done[1] = true; s.passed = [0, 1]; s.unlocked = true; s.ld[2] = { step: 1 }; });
  await openTab(page, 3);
  await page.locator('#area-3 .card[data-id="c:tune"]').dragTo(page.locator('#area-3 [data-zone="new"]'));
  await expect(page.locator('#area-3 [data-zone="new"] .card[data-id="c:tune"]')).toBeVisible();
  for (const c of CONCERT.filter(c => c.id !== 'c:tune')) await put(page, 3, c.id, c.id === 'c:bands' ? 'new' : c.kind);
  await page.locator('#check-2').click();
  await expect(page.locator('#area-3 [data-pile] .card[data-id="c:bands"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#msg-2')).toContainText('same job, with new details');
  await expect(page.locator('#area-3 [data-zone="like"] .card[data-id="c:tickets"]')).toHaveClass(/is-right/);
});

test('code patterns: a wrong answer explains, waits even after a refresh, then gives a new version', async ({ page }) => {
  await patch(page, s => { s.done = [true, true, true, false, false, false, false]; s.passed = [0, 1, 2]; s.unlocked = true; });
  await openTab(page, 4);
  const s = await saved(page), q = codeQuestion(0, s.seed, 0);
  await expect(page.locator('#area-4 .code.ask')).toHaveText(q.ask);
  await expect(page.locator('#area-4 mark').first()).toBeVisible();   // step 1 highlights what changes
  await clickOpt(page, '#area-4', q.opts.find(o => o !== q.a));
  await expect(page.locator('#area-4 .why')).toContainText(q.a);
  await expect(page.locator('#area-4 .why')).toContainText(q.miss[q.opts.find(o => o !== q.a)]);   // why that option is wrong
  await page.reload();
  await expect(page.locator('#code-new')).toContainText('wait');
  await patch(page, s => { s.wait[3].until = 0; });
  await page.locator('#code-new').click();
  const q2 = codeQuestion(0, s.seed, 1);
  await expect(page.locator('#area-4 .code.ask')).toHaveText(q2.ask);
  await clickOpt(page, '#area-4', q2.a);
  await page.waitForTimeout(1500);
  await expect(page.locator('#area-4 .step-head')).toContainText('Step 2 of 5');
  await expect(page.locator('#activity-ui-score')).toContainText('Score:');
});

test('every task right first time gives gold and 100%', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto(URL + '?teacher');
  await passChain(page, 0, 0);
  await passLadder(page, 1, 1);
  await passLadder(page, 2, 3);
  await passLadder(page, 3, 4);
  await passPuzzles(page);
  await passBots(page);
  await passChain(page, 6, 7);
  await expect(page.locator('#done-banner')).toHaveClass(/gold/);
  await expect(page.locator('#glow-overlay')).toHaveClass(/gold/);
  const s = await saved(page);
  expect(s.done).toEqual(Array(7).fill(true));
  expect(s.first).toEqual(Array(7).fill(true));
  await expect(page.locator('#activity-ui-score')).toContainText('100%');
});

test('★ third day: needs 2 shared steps and 2 new ones, and shows which are shared', async ({ page }) => {
  await patch(page, s => { s.done[0] = s.done[1] = true; s.passed = [0, 1]; });
  await openTab(page, 2);
  const steps = page.locator('#area-2 input[data-i]');
  for (const [i, t] of ['Wake up at 10', 'Visit Grandma', 'Watch a film', 'Feed the dog'].entries()) await steps.nth(i).fill(t);
  await expect(page.locator('#area-2 .shared-tag:visible')).toHaveCount(1);
  await page.locator('#third-save').click();
  await expect(page.locator('#third-msg')).toContainText('at least 2 steps like');
  await steps.nth(3).fill('Have cereal');
  await page.locator('#third-save').click();
  await expect(page.locator('#third-msg')).toContainText('Saved');
  await expect(page.locator('#ev-2')).toHaveValue(/Have cereal/);
});

test('fill the code: wrong gaps are marked and wait, a right program stays solved and counts', async ({ page }) => {
  await patch(page, s => { s.done = [true, true, true, true, false, false, false]; s.passed = [0, 1, 2, 3]; s.unlocked = true; });
  await openTab(page, 5);
  const p = PUZZLES[0], sec = page.locator(`#area-5 .puz[data-p="${p.id}"]`), gaps = puzzleGaps(p);
  for (const [i, g] of gaps.entries()) await sec.locator(`.gap[data-g="${i}"]`).fill(i === 1 ? g.toLowerCase() : g);   // capitals matter
  await sec.locator('[data-check]').click();
  await expect(sec.locator('.gap[data-g="1"]')).toHaveClass(/is-wrong/);
  await expect(sec.locator('.gap[data-g="0"]')).toHaveClass(/is-right/);
  await expect(sec.locator('.gap-hints')).toContainText('Line 4: Check the capitals');
  await expect(sec.locator('[data-check]')).toContainText('wait');
  await page.reload();
  await expect(page.locator(`#area-5 .puz[data-p="${p.id}"] [data-check]`)).toContainText('wait');
  await patch(page, s => { s.wait[4].until = 0; });
  await page.locator(`#area-5 .puz[data-p="${p.id}"] .gap[data-g="1"]`).fill(gaps[1]);
  await page.locator(`#area-5 .puz[data-p="${p.id}"] [data-check]`).click();
  await expect(page.locator(`#area-5 .puz[data-p="${p.id}"]`)).toHaveClass(/solved/);
  await page.reload();
  await expect(page.locator('#area-5 .todo .count')).toHaveText(`1 of ${PUZZLES.length} solved`);
  const s = await saved(page);
  expect(s.first[4]).toBe(false);
  await expect(page.locator('#activity-ui-score')).toContainText('Score:');
});

test('reuse a program: a wrong block goes back and waits, a right program runs and survives a refresh, your own bot is checked', async ({ page }) => {
  await patch(page, s => { s.done = [true, true, true, true, true, false, false]; s.passed = [0, 1, 2, 3, 4]; s.unlocked = true; });
  await openTab(page, 6);
  await put(page, 6, 'b0', 'z0');
  await put(page, 6, buildCards(BUILDS[0]).find(c => c.t === 'print("I like film")').id, 'z1');
  await page.locator('#check-5').click();
  await expect(page.locator('#msg-5')).toContainText('1 wrong block');
  await expect(page.locator('#msg-5')).toContainText('film is just a word');
  await expect(page.locator('#area-6 [data-zone="z0"] .card')).toHaveClass(/is-right/);
  await expect(page.locator('#check-5')).toContainText('wait');
  await patch(page, s => { s.wait[5].until = 0; });
  await put(page, 6, 'b1', 'z1');
  await page.locator('#check-5').click();
  await expect(page.locator('#run-in')).toBeFocused();
  await page.reload();
  await answerBot(page, 'Shrek <b>');
  await expect(page.locator('#area-6 .term')).toContainText('I like Shrek <b>');
  await page.locator('#run-next').click();
  await expect(page.locator('#area-6 .step-head')).toContainText('Step 2 of 4');
  expect((await saved(page)).first[5]).toBe(false);
  // your own bot: a different word on line 2 is explained, with no wait
  await patch(page, s => { s.ld[5] = { step: 3 }; s.own = { v: 'pet', q: 'What is your pet?', m: 'I like your', v2: 'cat' }; });
  await page.locator('#check-5').click();
  await expect(page.locator('#msg-5')).toContainText('saved as pet');
  await expect(page.locator('#area-6 .gap[data-k="v2"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#check-5')).toBeEnabled();
});

test('Think Town: Pattern recognition first, its yellow district earns its badge, a wrong answer waits', async ({ page }) => {
  test.setTimeout(60000);
  await patch(page, s => { s.done = Array(7).fill(true); s.passed = [0, 1, 2, 3, 4, 5, 6]; s.unlocked = true; s.tab = 8; });
  await expect(page.locator('#tt-board rect#tt-sq1')).toHaveAttribute('fill', '#FFE27A');
  await expect(page.locator('#tt-board rect#tt-sq20')).toHaveAttribute('fill', '#FF8FB4');
  await page.locator('#tt-begin').click();
  await expect(page.locator('#tt-card .tt-q')).toHaveText('What is pattern recognition?');
  await page.locator('#tt-card .tt-opt', { hasText: 'Spotting similarities' }).click();
  await expect(page.locator('#tt-coins')).toHaveText('10');
  // on square 3 (a Pattern recognition square, and a Shortcut): the next right answer earns its badge
  await patch(page, s => { s.tt = { ...s.tt, pos: 2, q: 'n6', roll: 0, turn: 2 }; });
  await page.locator('#tt-card .tt-opt', { hasText: /^9$/ }).click();
  await expect(page.locator('#tt-after')).toContainText('Pattern recognition badge');
  expect((await saved(page)).tt.badges).toEqual({ pat: true });
  // a wrong answer: the answer and why stay up, and the wait survives a refresh
  await patch(page, s => { s.tt = { ...s.tt, q: 'n7', roll: 0 }; });
  const q = ttQuestion('n7', (await saved(page)).seed);
  await page.locator('#tt-card .tt-opt', { hasText: /^9$/ }).click();
  await expect(page.locator('.tt-ansbox')).toContainText(ttAnswerText(q));
  await page.reload();
  await expect(page.locator('#tt-go')).toBeEnabled({ timeout: 8000 });
  expect((await saved(page)).tt.streak).toBe(0);
});
