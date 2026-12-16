// Runs one runner's share of the Playwright suite: node .github/scripts/shard-tests.mjs 2/6
//
// Playwright's own --shard cuts the list of tests into blocks of equal length, which put a
// third of the slowest tests on the last runner, and the deploy waits for that one. This
// shares out the slow tests in slow-tests.json first (name: rough seconds), then fills up
// with the rest, always adding to the runner with the least to do. The seconds needn't be
// exact, and a test that isn't listed counts as USUAL. Worth adding: a new test of 15 s+.
// It relies on tests not depending on each other's order (no describe.serial), which
// fullyParallel needs anyway.
//
// A test whose name Playwright can't match from the list (one containing '›', say) would be
// skipped without a word, so the script stops if the share isn't the size it should be.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [shard, total] = (process.argv[2] ?? '').split('/').map(Number);
if (!(shard >= 1 && shard <= total)) throw new Error('Usage: shard-tests.mjs <shard>/<total>');

const USUAL = 2; // seconds
const slow = JSON.parse(readFileSync(new URL('./slow-tests.json', import.meta.url), 'utf8'));
// '  [chromium] › a.spec.js:12:3 › group › name' → 'a.spec.js › group › name'
const nameOf = line => line.trim().replace(/^\[.*?\] › /, '').replace(/:\d+:\d+ › /, ' › ').replaceAll('\\', '/');

const playwright = (args, stdio) => spawnSync(
  process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...args],
  { stdio, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
);

function list(...args) {
  // --reporter=list: CI's own reporters don't print the list.
  const r = playwright(['--list', '--reporter=list', ...args], ['ignore', 'pipe', 'inherit']);
  const tests = r.stdout.split('\n').filter(line => line.trim().startsWith('['));
  const count = Number(r.stdout.match(/^Total: (\d+) tests?/m)?.[1]);
  if (r.status !== 0 || !count || tests.length !== count) {
    console.error(r.stdout);
    throw new Error(`Could not list the tests (read ${tests.length}, Playwright says ${count})`);
  }
  return tests;
}

const all = list();
const secondsOf = line => slow[nameOf(line)] ?? USUAL;
const runners = Array.from({ length: total }, () => ({ seconds: 0, tests: new Set() }));
for (const test of [...all].sort((a, b) => secondsOf(b) - secondsOf(a))) {
  const least = runners.reduce((a, b) => (b.seconds < a.seconds ? b : a));
  least.seconds += secondsOf(test);
  least.tests.add(test);
}
const mine = all.filter(test => runners[shard - 1].tests.has(test));

// A renamed or deleted test only makes the runners less even, so say so and carry on.
const names = new Set(all.map(nameOf));
const gone = Object.keys(slow).filter(name => !names.has(name));
if (gone.length && shard === 1) console.log(`::warning::Not in the suite any more, update slow-tests.json: ${gone.join(' | ')}`);

const file = join(mkdtempSync(join(tmpdir(), 'shard-')), 'tests.txt');
writeFileSync(file, mine.join('\n'));

const matched = list(`--test-list=${file}`);
if (matched.join('\n') !== mine.join('\n')) {
  const odd = [...mine.filter(t => !matched.includes(t)), ...matched.filter(t => !mine.includes(t))];
  throw new Error(`Playwright matched ${matched.length} of this runner's ${mine.length} tests. Rename:\n${odd.join('\n')}`);
}

console.log(`Runner ${shard} of ${total}: ${mine.length} of ${all.length} tests`);
process.exit(playwright([`--test-list=${file}`], 'inherit').status ?? 1);
