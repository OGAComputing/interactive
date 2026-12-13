// exam-rush.js — Exam Rush, the early-finisher game of the J277 revision pages: quick-fire 1-mark exam items
// against the clock (3 lives, a streak multiplier, ranks), from this lesson's questions plus a few from the
// lessons before it. Not scored for Classroom: its best goes to the hub's Live view as the "Exam Rush" board.
// exam-room.js mounts it in the ★ Exam Rush tab once every question is done:
//
//   const rush = await mountExamRush(host, { DATA, storageKey, title });
//   rush.leave()   // on leaving the tab: a run in play ends, back to the menu
//
// Questions, timing and scoring are pure, in exam-rush-items.js. Earlier lessons are the folders before this
// one in SERIES (series.js); a lesson that fails to load is left out.

import { LIVES, itemTime, makeOrder, multiplier, nextRank, points, rankFor, rushItems, shownOptions } from './exam-rush-items.js';
import { SERIES } from './series.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = n => n.toLocaleString('en-GB');
const HEART = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.5 5c2 0 3.3 1.1 4 2.2h3C14.2 6.1 15.5 5 17.5 5 21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z"/></svg>';
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The lessons before this one, from the page's folder (…/J277_Revision/L4_Name/page.html).
async function earlierItems() {
  const folder = decodeURIComponent(location.pathname).split('/').slice(-2, -1)[0];
  const at = SERIES.indexOf(folder);
  const before = at > 0 ? SERIES.slice(0, at) : [];
  const loaded = await Promise.all(before.map(f => import(new URL(`./${f}/checkers.js`, import.meta.url))
    // Ids are only unique within a lesson (every lesson has a w1a), so an earlier lesson's carry its folder.
    .then(d => rushItems(d).map(i => ({ ...i, id: `${f}:${i.id}` }))).catch(() => [])));
  return loaded.flat();
}

export async function mountExamRush(host, { DATA, storageKey, title }) {
  const current = rushItems(DATA);
  const earlier = await earlierItems();
  const key = storageKey + '_rush';
  const saved = { best: 0, bestStreak: 0, runs: 0 };
  try { Object.assign(saved, JSON.parse(localStorage.getItem(key)) || {}); } catch {}
  const store = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch {} };

  host.innerHTML = `<div class="xr-rush" id="xr-rush">
    <section class="xr-rush-screen" data-screen="menu">
      <div class="xr-qhead"><span class="xr-qnum">★</span><div><span class="xr-kind exam">Extension · not in your score</span><h2>Exam Rush</h2></div></div>
      <p class="xr-intro">Quick-fire 1-mark exam questions from this lesson, plus a few from earlier ones. Answer before the bar runs out. Three wrong and the run ends. Right answers in a row build a streak: ×2 at 3, ×3 at 6, ×4 at 10.</p>
      <dl class="xr-rush-stats">
        <div><dt>Best</dt><dd id="rush-best">0</dd></div><div><dt>Rank</dt><dd id="rush-rank">Candidate</dd></div>
        <div><dt>Best streak</dt><dd id="rush-bstreak">0</dd></div><div><dt>Runs</dt><dd id="rush-runs">0</dd></div>
      </dl>
      <p class="xr-note" id="rush-next"></p>
      <div class="xr-actions"><button type="button" class="xr-check" id="rush-start">Start a run</button></div>
    </section>
    <section class="xr-rush-screen" data-screen="game" hidden>
      <div class="xr-rush-hud">
        <span class="xr-rush-lives" id="rush-lives" role="img"></span>
        <span class="xr-rush-score"><small>Score</small><b id="rush-score">0</b></span>
        <span class="xr-rush-streak" id="rush-streak"><small>Streak</small><b>0</b></span>
      </div>
      <div class="xr-rush-timer" aria-hidden="true"><i id="rush-bar"></i></div>
      <div class="xr-rush-card" id="rush-card">
        <p class="xr-rush-from" id="rush-from"></p>
        <p class="xr-rush-lead" id="rush-lead"></p>
        <p class="xr-rush-q" id="rush-q"></p>
        <div class="xr-rush-opts" id="rush-opts" role="group" aria-label="Answers"></div>
        <p class="xr-rush-fb" id="rush-fb" role="status" aria-live="polite"></p>
      </div>
      <p class="xr-note">Keys 1–4 pick an answer.</p>
    </section>
    <section class="xr-rush-screen" data-screen="over" hidden>
      <div class="xr-qhead"><span class="xr-qnum">★</span><div><span class="xr-kind exam">Run over</span><h2 id="rush-final"></h2></div></div>
      <p class="xr-rush-newbest" id="rush-newbest" hidden>New best!</p>
      <p id="rush-overline"></p>
      <div id="rush-missed"></div>
      <div class="xr-actions"><button type="button" class="xr-check" id="rush-again">Play again</button><button type="button" class="xr-btn2" id="rush-menu">Back</button></div>
    </section></div>`;
  const root = host.querySelector('#xr-rush');
  const $ = id => root.querySelector('#' + id);
  const show = name => root.querySelectorAll('.xr-rush-screen').forEach(s => { s.hidden = s.dataset.screen !== name; });

  function menu() {
    stop();
    $('rush-best').textContent = fmt(saved.best);
    $('rush-rank').textContent = rankFor(saved.best);
    $('rush-bstreak').textContent = saved.bestStreak;
    $('rush-runs').textContent = saved.runs;
    const nr = nextRank(saved.best);
    $('rush-next').textContent = nr ? `${fmt(nr[0])} points makes you ${nr[1]}.` : 'Top rank. Beat your best.';
    show('menu');
  }
  // The hub's Live view ranks the best on its own board; sent after each right answer, so it moves during a run.
  const live = (score = 0) => window.Classroom?.setLive?.({ board: Math.max(score, saved.best), boardLabel: 'Exam Rush' }, title);

  let game = null;
  function stop() {
    if (!game) return;
    cancelAnimationFrame(game.raf);
    clearTimeout(game.wait);
    game.over = true;
  }
  function start() {
    stop();
    const seed = Math.random().toString(36).slice(2, 10);
    root.dataset.seed = seed;   // the tests read it to know the questions
    game = { seed, order: makeOrder(current, earlier, seed), i: -1, score: 0, lives: LIVES, streak: 0, maxStreak: 0, right: 0, missed: [], over: false, raf: 0, wait: 0 };
    show('game');
    next();
  }
  function paintHud() {
    $('rush-lives').innerHTML = Array.from({ length: LIVES }, (_, k) => `<span class="${k < game.lives ? 'on' : 'off'}">${HEART}</span>`).join('');
    $('rush-lives').setAttribute('aria-label', `${game.lives} of ${LIVES} lives left`);
    $('rush-score').textContent = fmt(game.score);
    const m = multiplier(game.streak);
    $('rush-streak').innerHTML = `<small>Streak</small><b>${game.streak}</b>${m > 1 ? `<em>×${m}</em>` : ''}`;
  }
  function next() {
    game.i++;
    const item = game.order(game.i);
    game.item = item;
    game.opts = shownOptions(item, game.seed, game.i);
    game.limit = itemTime(item, game.i);
    game.t0 = performance.now();
    game.locked = false;
    $('rush-card').dataset.item = item.id;
    $('rush-from').textContent = [item.area, item.spec].filter(Boolean).join(' · ');
    $('rush-lead').textContent = item.lead;
    $('rush-lead').hidden = !item.lead;
    $('rush-q').innerHTML = item.q;
    $('rush-opts').innerHTML = game.opts.map((o, k) => `<button type="button" class="xr-rush-opt" data-k="${k}"><span class="k">${k + 1}</span><span>${o.text}</span></button>`).join('');
    $('rush-fb').textContent = '';
    $('rush-fb').className = 'xr-rush-fb';
    paintHud();
    tick();
    $('rush-opts').querySelector('button')?.focus({ preventScroll: true });
  }
  function tick() {
    if (!game || game.over || game.locked) return;
    const left = Math.max(0, game.limit - (performance.now() - game.t0) / 1000);
    const bar = $('rush-bar');
    bar.style.width = (left / game.limit * 100) + '%';
    bar.classList.toggle('low', left < 3);
    if (left <= 0) return answer(-1);
    game.raf = requestAnimationFrame(tick);
  }
  function answer(k) {
    if (!game || game.over || game.locked) return;
    game.locked = true;
    cancelAnimationFrame(game.raf);
    const left = Math.max(0, game.limit - (performance.now() - game.t0) / 1000);
    const btns = [...$('rush-opts').children];
    btns.forEach((b, j) => { b.disabled = true; if (game.opts[j].ok) b.classList.add('is-correct'); });
    const ok = k >= 0 && game.opts[k].ok;
    if (ok) {
      game.streak++;
      game.maxStreak = Math.max(game.maxStreak, game.streak);
      game.right++;
      const got = points(left, game.limit, game.streak);
      game.score += got;
      $('rush-fb').textContent = `Right: +${fmt(got)}${multiplier(game.streak) > 1 ? ` (×${multiplier(game.streak)})` : ''}`;
      $('rush-fb').className = 'xr-rush-fb ok';
      live(game.score);
    } else {
      if (k >= 0) btns[k].classList.add('is-wrong');
      game.streak = 0;
      game.lives--;
      game.missed.push(game.item);
      const right = game.opts.find(o => o.ok).text;
      $('rush-fb').innerHTML = `${k < 0 ? 'Time\'s up.' : 'Not that one.'} The answer: <b>${right}</b>`;
      $('rush-fb').className = 'xr-rush-fb bad';
    }
    paintHud();
    game.wait = setTimeout(() => (game.lives > 0 ? next() : over()), ok ? 650 : (reduce() ? 2200 : 1800));
  }
  function over() {
    stop();
    const g = game, beat = g.score > saved.best;
    saved.runs++;
    saved.best = Math.max(saved.best, g.score);
    saved.bestStreak = Math.max(saved.bestStreak, g.maxStreak);
    store();
    live();
    $('rush-final').textContent = `${fmt(g.score)} points · ${rankFor(g.score)}`;
    $('rush-newbest').hidden = !beat;
    $('rush-overline').textContent = `${g.right} right, best streak ${g.maxStreak}. Your best: ${fmt(saved.best)}.`;
    const seen = new Set();
    const missed = g.missed.filter(it => !seen.has(it.id) && seen.add(it.id));
    $('rush-missed').innerHTML = missed.length ? `<h3 class="xr-rush-rev">To revise</h3><table class="xr-table"><thead><tr><th>Question</th><th>Answer</th></tr></thead><tbody>
      ${missed.map(it => `<tr><td>${it.lead ? `<small>${esc(it.lead)}</small><br>` : ''}${it.q}</td><td>${it.options[0]}</td></tr>`).join('')}</tbody></table>` : '';
    show('over');
    $('rush-again').focus({ preventScroll: true });
  }

  root.addEventListener('click', e => {
    const o = e.target.closest('.xr-rush-opt');
    if (o) return answer(Number(o.dataset.k));
    if (e.target.closest('#rush-start, #rush-again')) start();
    else if (e.target.closest('#rush-menu')) menu();
  });
  document.addEventListener('keydown', e => {
    if (!game || game.over || game.locked || root.querySelector('[data-screen="game"]').hidden || !root.offsetParent) return;
    const k = Number(e.key) - 1;
    if (k >= 0 && k < game.opts.length) { e.preventDefault(); answer(k); }
  });
  menu();
  return {
    leave() {
      if (!game || game.over) return;
      // A run left half-way still counts its score.
      const g = game;
      stop();
      if (g.score > saved.best) { saved.best = g.score; saved.bestStreak = Math.max(saved.bestStreak, g.maxStreak); store(); }
      menu();
    },
  };
}
