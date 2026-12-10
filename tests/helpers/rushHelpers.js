// Helpers for the Y8 Data Representation Rush games (one shared game: Y8/Data_Representation/data-rush.js).
// A run's questions come from its seed, which the game puts on #rush as data-seed, so a test can work out
// each question with gameQuestion() and answer it the way the game asks: typed, a button, or a sum's columns.
import { expect } from '@playwright/test';
import { answerMode, choices, gameQuestion, itemAnswer } from '../../Y8/Data_Representation/data-rush-questions.js';

// Start a run from the menu (or the game-over screen); returns q(i), question i of this run.
export async function startRush(page, levels) {
  await page.locator('[data-rush="start"]:visible').click();
  await expect(page.locator('#rush-game')).toBeVisible();
  const seed = await page.locator('#rush').getAttribute('data-seed');
  return i => gameQuestion(levels, seed, i);
}

// A wrong answer of the right shape, so it is marked wrong rather than refused.
export function wrongAnswer(q) {
  const a = itemAnswer(q);
  if (answerMode(q.type) === 'choice') return choices(q).map(c => c[0]).find(v => v !== a);
  if (/^[01]+$/.test(a)) return a.slice(0, -1) + (a.at(-1) === '1' ? '0' : '1');
  if (/^\d+$/.test(a)) return String(+a + 1);
  const ALPHA = q.type === 'txt' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '0123456789ABCDEF';
  return a.slice(0, -1) + ALPHA[(ALPHA.indexOf(a.at(-1)) + 1) % ALPHA.length];
}

// Answer question q of the run (waits for it to be on screen): right, or wrong with { right: false }.
export async function answerRush(page, q, { right = true } = {}) {
  await expect(page.locator('#hud-q')).toHaveText(String(q.i + 1), { timeout: 10_000 });
  const a = right ? itemAnswer(q) : wrongAnswer(q);
  const mode = answerMode(q.type);
  if (mode === 'choice') {
    await page.locator(`.rush-choice[data-choice="${a}"]`).click();
  } else if (mode === 'sum') {
    // Typed right to left, the way the sum is worked: each bit goes in the next column to the left.
    for (const c of [...a].reverse()) await page.keyboard.press(c);
    await page.locator('[data-key="go"]').click();
  } else {
    await page.locator('#rush-in').fill(a.toLowerCase());
    await page.locator('#rush-in').press('Enter');
  }
  await expect(page.locator('#verdict')).toContainText(right ? 'Right' : 'The answer is');
}
