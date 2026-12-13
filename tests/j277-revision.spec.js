// UI wiring of the Y11 J277 revision engine (Y11/J277_Revision/exam-room.js), on the 1.3a prototype page.
// Marking rules are unit-tested in exam-room-marking.test.js and the lesson's checkers.test.js; this only
// checks that the page draws, gates, records and shows them.
import { test, expect } from '@playwright/test';
import { CHUNKS } from '../Y11/J277_Revision/L4_Networks_and_Topologies/checkers.js';
import * as M from '../Y11/J277_Revision/exam-room-marking.js';
import * as L4 from '../Y11/J277_Revision/L4_Networks_and_Topologies/checkers.js';
import * as L1 from '../Y11/J277_Revision/L1_Systems_Architecture/checkers.js';
import { rushItems } from '../Y11/J277_Revision/exam-rush-items.js';

const URL = '/Y11/J277_Revision/L4_Networks_and_Topologies/1_Networks_and_Topologies.html';
const KEY = 'y11_j277_l4_networks';
const SHEETS = M.sheetsOf(CHUNKS);
const EXAM = M.examMark(SHEETS, {}).of;

// Saves a state in which these chunks' warm-ups were done (full marks first time), then reloads.
// everything: every core sheet done, which opens Exam Rush.
async function warmupsDone(page, ...chunkIds) {
  const everything = chunkIds[0] === 'everything';
  const st = { seed: 'test', answers: {}, best: {}, first: {}, mastery: {}, full: {}, stale: {}, checks: {}, coolUntil: {}, unlocked: [], cardsOpen: {} };
  for (const q of SHEETS.filter(q => everything ? q.level !== 'challenge' : M.isWarm(q) && chunkIds.includes(q.chunk))) {
    for (const p of q.parts) {
      const m = M.maxMarks(p);
      Object.assign(st.best, { [p.id]: m }); st.first[p.id] = m; st.mastery[p.id] = m; st.full[p.id] = true; st.stale[p.id] = true; st.checks[p.id] = 1;
    }
  }
  await page.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [KEY, st]);
  await page.reload();
}

test.beforeEach(async ({ page }) => {
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('a chunk opens with its warm-up: each card shows after a check, and the exam question opens after both', async ({ page }) => {
  await expect(page.locator('[data-sheet="q1"]')).toBeHidden();
  await expect(page.locator('#panel-0 .xr-wait')).toBeVisible();
  await expect(page.locator('#card-w1a')).toBeHidden();

  for (const [row, col] of [['w1a1', 0], ['w1a2', 1], ['w1a3', 1], ['w1a4', 0]]) await page.locator(`input[name="${row}"][value="${col}"]`).check();
  await page.locator('#check-w1a').click();
  await expect(page.locator('#fb-w1a')).toContainText('Full marks: 4 / 4. First time');
  await expect(page.locator('#card-w1a')).toBeVisible();
  await expect(page.locator('[data-sheet="q1"]')).toBeHidden();

  for (const [g, w] of ['NIC', 'MAC address', 'switch', 'router', 'wireless access point'].entries()) {
    await page.locator('#ans-w1b .xr-word', { hasText: new RegExp(`^${w}$`) }).click();
    await page.locator(`[data-gap="w1b_g${g}"]`).click();
  }
  await page.locator('#check-w1b').click();
  await expect(page.locator('#fb-w1b')).toContainText('Full marks');

  // The exam question opens and the cards fold away: the first go is from memory.
  await expect(page.locator('[data-sheet="q1"]')).toBeVisible();
  await expect(page.locator('#panel-0 .xr-wait')).toBeHidden();
  await expect(page.locator('[data-sheet="hw_warm"] .xr-warmbody')).toBeHidden();
  await expect(page.locator('[data-sheet="hw_warm"] .xr-fold')).toContainText('from memory');
  await expect(page.locator('[data-open-cards="hw"]')).toBeHidden();
  await expect(page.locator('#xr-exam')).toHaveText(`0 / ${EXAM}`);
});

test('a check needs a real attempt first, and a wrong one starts the cooldown', async ({ page }) => {
  await page.locator('#check-w1a').click();
  await expect(page.locator('#fb-w1a')).toContainText('Tick one box in every row first');
  await expect(page.locator('#check-w1a')).toBeEnabled();
  for (const row of ['w1a1', 'w1a2', 'w1a3', 'w1a4']) await page.locator(`input[name="${row}"][value="0"]`).check();
  await page.locator('#check-w1a').click();
  await expect(page.locator('#fb-w1a')).toContainText('2 of 4 marks');
  await expect(page.locator('#check-w1a')).toBeDisabled();
  await expect(page.locator('#check-w1a')).toContainText('Read the notes');
  await expect(page.locator('#card-w1a')).toBeVisible();
});

test('an exam answer gets margin marks, and a lost mark links back to the card it needed', async ({ page }) => {
  await warmupsDone(page, 'hw');
  await expect(page.locator('[data-sheet="q1"]')).toBeVisible();
  await page.locator('#q1a_b0').fill('It is in one building');
  await page.locator('#q1a_b1').fill('It is faster');
  await page.locator('#check-q1a').click();
  await expect(page.locator('#got-q1a')).toHaveText('1');
  // Our own hint (no scheme line behind it): the reason, but never the examiner's NE/TV.
  await expect(page.locator('#mg-q1a_b1 .xr-ann')).toHaveCount(0);
  await expect(page.locator('#nt-q1a_b1')).toContainText('Speed is not what makes a LAN');
  await expect(page.locator('#ms-q1a')).toContainText('shown after your next check');
  await expect(page.locator('#xr-exam')).toHaveText(`1 / ${EXAM}`);

  await expect(page.locator('[data-open-cards="hw"]')).toBeVisible();
  await page.locator('#nd-q1a [data-need="w1a"]').click();
  await expect(page.locator('[data-sheet="hw_warm"] .xr-warmbody')).toBeVisible();
  await expect(page.locator('#card-w1a')).toBeVisible();
});

test('the mark scheme shows OCR\'s bold words, says what bold means, and lists only the scheme\'s own refusals', async ({ page }) => {
  await warmupsDone(page, 'hw', 'topo');
  await page.locator('#tab-1').click();
  await page.locator('#q3a_b0').fill('Less cost of cables');
  await page.locator('#q3a_b1').fill('If the switch fails the whole network fails');
  await page.locator('#check-q3a').click();
  await expect(page.locator('#got-q3a')).toHaveText('2');
  const ms = page.locator('#ms-q3a');
  await expect(ms.locator('td b', { hasText: 'cables' })).toBeVisible();
  await expect(ms.locator('.xr-conv')).toContainText('Bold: that idea must be in your answer');
  await expect(ms.locator('.guide')).toHaveText(['NE', 'NE']);
  // q1a's refusals are our own hints, so its scheme lists none.
  await page.locator('#tab-0').click();
  await page.locator('#q1a_b0').fill('It is in one building');
  await page.locator('#q1a_b1').fill('The surgery owns the hardware');
  await page.locator('#check-q1a').click();
  await expect(page.locator('#ms-q1a td b', { hasText: 'not connecting networks' })).toBeVisible();
  await expect(page.locator('#ms-q1a .guide')).toHaveCount(0);
});

test('on an open list ("e.g." in the scheme) an answer we don\'t know is amber, not a cross, and the scheme says any valid one counts', async ({ page }) => {
  await warmupsDone(page, 'hw', 'topo');
  await page.locator('#tab-1').click();
  await page.locator('#q3a_b0').fill('Staff will find the layout simple to understand');
  await page.locator('#q3a_b1').fill('If the switch fails the whole network fails');
  await page.locator('#check-q3a').click();
  await expect(page.locator('#got-q3a')).toHaveText('1');
  await expect(page.locator('[data-qw="q3a_b0"]')).toHaveClass(/is-unrec/);
  await expect(page.locator('#mg-q3a_b0 .xr-ann')).toHaveText('NR');
  await expect(page.locator('#mg-q3a_b0 .cross')).toHaveCount(0);
  // The flag is off, so the teacher decides.
  await expect(page.locator('#nt-q3a_b0')).toContainText('Not on our list, but the mark scheme accepts any valid benefit of a star over a mesh');
  await expect(page.locator('#nt-q3a_b0')).toContainText('ask your teacher');
  await expect(page.locator('#ms-q3a tr.eg')).toHaveText([/Any other valid benefit of a star/, /Any other valid drawback of a star/]);
});

test('match the reason: pick a reason, then a point; decoys stay in the bank', async ({ page }) => {
  await warmupsDone(page, 'hw');
  await page.locator('#tab-1').click();
  const reasons = CHUNKS.find(c => c.id === 'topo').warmup.find(p => p.id === 'w2b').pairs.map(p => p.reason);
  for (const [g, r] of reasons.entries()) {
    await page.locator('#ans-w2b .xr-word').filter({ hasText: r }).click();
    await page.locator(`[data-gap="w2b_g${g}"]`).click();
    await expect(page.locator(`[data-gap="w2b_g${g}"]`)).toHaveText(r);
  }
  await expect(page.locator('#ans-w2b .xr-word:not(.used)')).toHaveCount(2);
  await page.locator('#check-w2b').click();
  await expect(page.locator('#fb-w2b')).toContainText('Full marks');
  await expect(page.locator('#card-w2b')).toBeVisible();
});

test('you be the marker: a decision and its scheme line; the examiner reasons stay hidden until right', async ({ page }) => {
  await warmupsDone(page, 'hw', 'topo');
  await page.locator('#tab-1').click();
  await expect(page.locator('#ans-q2a .xr-why').first()).toBeHidden();
  for (const [mp, v, line] of [['b1', 'no', 4], ['b2', 'yes', 2], ['d1', 'no', 5], ['d2', 'yes', 3]]) {
    await page.locator(`input[name="q2a_${mp}"][value="${v}"]`).check({ force: true });
    await page.locator(`input[name="q2a_${mp}_line"][value="${line}"]`).check({ force: true });
  }
  await page.locator('#check-q2a').click();
  await expect(page.locator('#fb-q2a')).toContainText('Full marks');
  await expect(page.locator('#ans-q2a .xr-why').first()).toBeVisible();
});

test('spot the slips: find them, then fix them', async ({ page }) => {
  await warmupsDone(page, 'cloud');
  await page.locator('#tab-3').click();
  await page.locator('[data-sent="q6s3"]').click();
  await page.locator('[data-sent="q6s5"]').click();
  await page.locator('#check-q6a').click();
  await expect(page.locator('#fb-q6a')).toContainText('All 2 slips found');
  await page.locator('input[name="q6s3_fix"][value="a"]').check();
  await page.locator('input[name="q6s5_fix"][value="b"]').check();
  await page.locator('#check-q6a').click();
  await expect(page.locator('#fb-q6a')).toContainText('Full marks');
});

test('the combined chunk waits for the warm-ups it draws on', async ({ page }) => {
  await warmupsDone(page, 'hw', 'all');
  await page.locator('#tab-4').click();
  await expect(page.locator('[data-sheet="q8"]')).toBeHidden();
  await expect(page.locator('#panel-4 .xr-wait')).toContainText('Star and mesh, Performance');
  await warmupsDone(page, 'hw', 'topo', 'perf', 'all');
  await page.locator('#tab-4').click();
  await expect(page.locator('[data-sheet="q8"]')).toBeVisible();
});

test('progress survives a reload, and the spec check shows first-time marks', async ({ page }) => {
  await warmupsDone(page, 'hw');
  await page.locator('#q1a_b0').fill('It is in one building');
  await page.locator('#q1a_b1').fill('It is faster');
  await page.locator('#check-q1a').click();
  await page.reload();
  await expect(page.locator('#xr-exam')).toHaveText(`1 / ${EXAM}`);
  await expect(page.locator('#got-q1a')).toHaveCount(1);
  await expect(page.locator('#nd-q1a')).toBeVisible();
  await page.locator('#tab-c').click();
  await expect(page.locator('#checklist')).toContainText('Types of network: LAN and WAN');
  await expect(page.locator('#checklist tr.red, #checklist tr.amber').first()).toContainText('1 / 2');
});

test('Exam Rush opens once every question is done; right answers score, three wrong end the run', async ({ page }) => {
  await page.locator('#tab-r').click();
  await expect(page.locator('#rush-lock')).toBeVisible();
  await expect(page.locator('#rush-host')).toBeHidden();

  await warmupsDone(page, 'everything');
  await page.locator('#tab-r').click();
  await page.locator('#rush-start').click();
  // This lesson's items, plus the earlier lessons' (their ids carry the folder).
  const items = Object.fromEntries([...rushItems(L4), ...rushItems(L1).map(i => ({ ...i, id: `L1_Systems_Architecture:${i.id}` }))].map(i => [i.id, i]));
  const plain = s => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  // The options on screen, without their key numbers; the item on the card says which is right.
  const shown = async () => {
    const id = await page.locator('#rush-card').getAttribute('data-item');
    const texts = (await page.locator('.xr-rush-opt').allInnerTexts()).map(t => t.replace(/^\d\s*/, '').trim());
    return { texts, right: texts.indexOf(plain(items[id].options[0])) };
  };
  const first = await shown();
  expect(first.right).toBeGreaterThanOrEqual(0);
  await page.locator('.xr-rush-opt').nth(first.right).click();
  await expect(page.locator('#rush-fb')).toContainText('Right');
  await expect(page.locator('#rush-score')).not.toHaveText('0');

  for (let n = 0; n < 3; n++) {
    await expect(page.locator('.xr-rush-opt:not([disabled])').first()).toBeVisible();
    const { texts, right } = await shown();
    await page.locator('.xr-rush-opt').nth(texts.findIndex((_, k) => k !== right)).click();
    await expect(page.locator('#rush-fb')).toContainText('The answer');
  }
  await expect(page.locator('[data-screen="over"]')).toBeVisible();
  await expect(page.locator('#rush-newbest')).toBeVisible();
  await expect(page.locator('#rush-missed tbody tr')).toHaveCount(3);
  await page.locator('#rush-menu').click();
  await expect(page.locator('#rush-runs')).toHaveText('1');
  await expect(page.locator('#rush-best')).not.toHaveText('0');
});

// "I think this deserves a mark": off while FLAG_URL is empty; the web app is faked here.
async function lostMarkOnQ1a(page) {
  await warmupsDone(page, 'hw');
  await page.locator('#q1a_b0').fill('It is in one building');
  await page.locator('#q1a_b1').fill('No other company\'s equipment is involved');
  await page.locator('#check-q1a').click();
  await expect(page.locator('#got-q1a')).toHaveText('1');
}
const fakeFlag = (page, answer) => page.evaluate(a => {
  window.__flagSent = [];
  window.Classroom.askMarkFlag = async (url, body) => { window.__flagSent.push({ url, body }); return a; };
}, answer);

test('the flag is off while FLAG_URL is empty', async ({ page }) => {
  await lostMarkOnQ1a(page);
  await expect(page.locator('.xr-flag-btn')).toHaveCount(0);
});

test('an upheld flag gives the mark at once (and gold), but not the First go mark', async ({ page }) => {
  await page.addInitScript(() => { window.XR_FLAG_URL = 'https://flag.example/exec'; });
  await page.reload();
  await lostMarkOnQ1a(page);
  await expect(page.locator('#fl-q1a_b0 .xr-flag-btn')).toHaveCount(0);   // full marks there already
  await expect(page.locator('#fl-q1a_b1')).toContainText('2 flags left in LANs and hardware');
  await fakeFlag(page, { ok: true, verdict: 'yes', credit: ['own'], issue: '', missing: '', quote: 'equipment', lost: 0, used: 1 });
  await page.locator('#fl-q1a_b1 .xr-flag-btn').click();
  await expect(page.locator('#fb-q1a')).toContainText('Full marks: 2 / 2. An examiner agreed');
  await expect(page.locator('#mg-q1a_b1 .xr-ann.flag')).toHaveText('FLAG');
  await expect(page.locator('#check-q1a')).toBeDisabled();
  await expect(page.locator('#xr-exam')).toHaveText(`1 / ${EXAM}`);
  const sent = await page.evaluate(() => window.__flagSent[0]);
  expect(sent.body).toEqual({ lesson: 'L4_Networks_and_Topologies', part: 'q1a', box: 1, answer: 'No other company\'s equipment is involved', have: [] });
  const st = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  expect(st.mastery.q1a).toBe(2);
  expect(st.first.q1a).toBe(1);
  await page.reload();
  await expect(page.locator('#got-q1a')).toHaveText('2');
});

test('an open-list answer we don\'t know goes to the examiner by itself, using no flag; a "no" makes it a cross', async ({ page }) => {
  await page.addInitScript(() => { window.XR_FLAG_URL = 'https://flag.example/exec'; });
  await page.reload();
  await warmupsDone(page, 'hw', 'topo');
  await page.locator('#tab-1').click();
  await fakeFlag(page, { ok: true, verdict: 'yes', credit: ['other'], issue: '', missing: '', quote: 'simple to understand', auto: 1 });
  await page.locator('#q3a_b0').fill('Staff will find the layout simple to understand');
  await page.locator('#q3a_b1').fill('If the switch fails the whole network fails');
  await page.locator('#check-q3a').click();
  await expect(page.locator('#fb-q3a')).toContainText('Full marks: 2 / 2. An examiner agreed');
  const sent = await page.evaluate(() => window.__flagSent);
  expect(sent.map(x => [x.body.box, x.body.auto])).toEqual([[0, true]]);
  let st = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  expect([st.autoTried?.topo, st.flagsTried?.topo, st.flagsLost?.topo]).toEqual([1, undefined, undefined]);

  // A "no": the amber box becomes a cross with the page's own reason, and no flag button for the same words.
  await page.locator('#tab-0').click();
  await warmupsDone(page, 'hw', 'topo');
  await page.locator('#tab-1').click();
  await fakeFlag(page, { ok: true, verdict: 'no', credit: [], issue: 'wrong', missing: '', quote: '', auto: 2 });
  await page.locator('#q3a_b0').fill('Every computer gets its own printer');
  await page.locator('#q3a_b1').fill('If the switch fails the whole network fails');
  await page.locator('#check-q3a').click();
  await expect(page.locator('#fl-q3a_b0')).toContainText('Examiner: no mark for these words');
  await expect(page.locator('[data-qw="q3a_b0"]')).toHaveClass(/is-wrong/);
  await expect(page.locator('#mg-q3a_b0 .cross')).toHaveCount(1);
  await expect(page.locator('#fl-q3a_b0 .xr-flag-btn')).toHaveCount(0);
  st = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  expect(st.flagsLost?.topo).toBeUndefined();
});

test('a flag that isn\'t upheld gives the page\'s own reason and uses a flag; a failed one doesn\'t', async ({ page }) => {
  await page.addInitScript(() => { window.XR_FLAG_URL = 'https://flag.example/exec'; });
  await page.reload();
  await lostMarkOnQ1a(page);
  await fakeFlag(page, { ok: false, error: 'failed' });
  await page.locator('#fl-q1a_b1 .xr-flag-btn').click();
  await expect(page.locator('#fl-q1a_b1')).toContainText('hasn\'t been used');
  await expect(page.locator('#fl-q1a_b1')).toContainText('2 flags left', { timeout: 10000 });
  // Fields the page doesn't know (a reason in the AI's words) are never shown; a quote not in the answer isn't either.
  await fakeFlag(page, { ok: true, verdict: 'no', credit: [], issue: 'vague', missing: 'own', quote: 'equipment', reason: 'Something rude', lost: 1, used: 1 });
  await page.locator('#fl-q1a_b1 .xr-flag-btn').click();
  await expect(page.locator('#fl-q1a_b1')).toHaveText('Examiner: no mark for these words. “equipment” is too vague: say exactly what it is or what it does. The point it needs shows in the mark scheme after your next check.');
  await page.evaluate(k => { const st = JSON.parse(localStorage.getItem(k)); Object.assign(st.flags.q1a_b1, { quote: 'my teacher is rubbish', issue: 'made_up' }); localStorage.setItem(k, JSON.stringify(st)); }, KEY);
  await page.reload();
  await page.locator('#check-q1a').click();   // the second check: the scheme now shows every point
  await expect(page.locator('#fl-q1a_b1')).toContainText('Examiner: no mark for these words. Your answer doesn\'t match a point the mark scheme gives for this answer space. The mark scheme needs:');
  await expect(page.locator('#fl-q1a_b1')).not.toContainText('rubbish');
  await expect(page.locator('#got-q1a')).toHaveText('1');
});
