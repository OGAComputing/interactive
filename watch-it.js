// watch-it.js — "▶ Watch it" walkthroughs for software step cards (Y9 Creative Media).
//
// A short looping animation of each step group on a page's step card, played in a DRAWING of the software (never a
// screenshot or a video): a cursor moves, clicks, drags and types, and the drawing changes as it does. The page owns
// the drawing (what the app looks like, as state → HTML); this file owns the playing: the cursor, click rings, drag
// trails, key caps, captions, the step highlight on the card, the controls, the size and the zoom.
// How to make one: .claude/skills/watch-it/SKILL.md (/watch-it). First used: Y9 Creative Media L1, Photoshop 2024.
//
// Load it as a plain <script> (it sets window.WatchIt), then:
//
//   WatchIt.mount({
//     list,                 // the <ol> step card: subgoal <li class="sg"> headings with <button class="watch" data-clip="key">,
//                           //   and the numbered step <li>s (an action's `step: n` lights up the nth one)
//     grid: [1082, 868],    // the drawing's size, in the screen recording's pixels; every position is on this grid
//     clips: { key: [actions] },   // in teaching order: each clip starts where the ones before it ended
//     start: () => S,       // the state before the first clip
//     settle: (S) => {},    // optional: tidies the state a clip starts from (close menus, drop toasts)
//     draw: (live, S) => {},            // draws state S into the element `live` (fills the whole grid)
//     move: (live, S0, S1, k, corner) => {},   // optional: draws a drag k (0→1) of the way from S0 to S1
//     stageClass: 'psw',    // the page's class for its drawing (its own CSS styles what draw() makes)
//     label: 'An animation of the steps in Photoshop 2024',
//     rest: [541, 434],     // where the cursor waits between loops
//     extras: '',           // optional HTML kept in the stage (an SVG <filter> the drawing uses, say)
//   });
//
// An action: { at: [x, y], click | dbl | drag (+ corner) | key: 'Enter', step: n, cap: 'HTML caption', set(S), wait: ms,
// typing: true (one letter of a typed word: Back/Forward skip the whole word) }. The cursor moves to `at`, then the click,
// double-click, key or drag happens, then set(S) changes the picture.
//
// Size (Nick, 2026-12-10): never taller than the window, so the controls and the step under it stay in view, and at most
// 720 px wide. Zoom: in a narrow window (under 1000 px: the browser on half the screen beside the software), the drawing zooms in
// and follows the cursor, so menus stay readable; a button swaps between "Follow the mouse" and "Whole screen".
// Reduced motion: no autoplay, no sliding; Play still steps through at reading pace.
(function () {
  'use strict';
  if (window.WatchIt) return;

  var CSS = [
    '.steps li.sg .watch{margin-left:8px;padding:3px 12px;border:1.5px solid var(--accent,#f472b6);border-radius:999px;background:transparent;',
    'color:var(--accent-light,#fbcfe8);font:700 .85rem var(--font-body,"Segoe UI",sans-serif);cursor:pointer;vertical-align:1px}',
    '.steps li.sg .watch:hover,.steps li.sg .watch[aria-expanded="true"]{background:var(--accent,#f472b6);color:var(--on-accent,#1a0612)}',
    '.steps li.sg .watch:focus-visible{outline:3px solid var(--accent-light,#fbcfe8);outline-offset:2px}',
    '.steps li.now{border-color:var(--accent,#f472b6);box-shadow:inset 4px 0 0 var(--accent,#f472b6)}',
    '.steps li.anim{counter-increment:none;padding:10px;background:var(--well,#0e1e33)}',
    '.steps li.anim::before{content:none}',
    // Never taller than the window (less room for the caption and controls), never wider than 720 px
    '.wi{width:min(100%,720px,calc((100svh - 150px) * var(--gw) / var(--gh)));margin:0 auto}',
    '.wi-stage{position:relative;aspect-ratio:var(--gw)/var(--gh);container-type:inline-size;overflow:hidden;border-radius:6px;',
    'user-select:none;--u:calc(100cqw / var(--gw))}',
    '.wi-stage *{box-sizing:border-box}',
    '.wi-cam{position:absolute;inset:0;transform-origin:0 0;transition:transform .65s ease-in-out}',
    '.wi-live{position:absolute;inset:0}',
    // The pointer: the cursor, a gold dot while the button is held, and a label saying what the hand does
    '.wi .pointer{position:absolute;width:0;height:0;z-index:9;transition:left .65s ease-in-out,top .65s ease-in-out;pointer-events:none}',
    '.wi .cursor{position:absolute;left:0;top:0;width:calc(var(--u) * 20);transform-origin:10% 7%;transition:transform .12s;filter:drop-shadow(0 1px 2px rgba(0,0,0,.8))}',
    '.wi .pointer.down .cursor{transform:scale(.8)}',
    '.wi .pointer .dot{position:absolute;width:calc(var(--u) * 26);height:calc(var(--u) * 26);margin:calc(var(--u) * -13) 0 0 calc(var(--u) * -13);',
    'border:3px solid #ffd27a;border-radius:50%;background:rgba(255,210,122,.35);opacity:0;transition:opacity .12s}',
    '.wi .pointer.down .dot{opacity:1}',
    '.wi .ctag{position:absolute;left:calc(var(--u) * 18);top:calc(var(--u) * 26);padding:calc(var(--u) * 3) calc(var(--u) * 9);border-radius:999px;',
    'background:#ffd27a;color:#1f1f1f;font:800 calc(var(--u) * 13) "Segoe UI",sans-serif;white-space:nowrap;opacity:0;transition:opacity .2s}',
    '.wi .ctag.on{opacity:1}',
    '.wi .ring{position:absolute;width:calc(var(--u) * 32);height:calc(var(--u) * 32);margin:calc(var(--u) * -16) 0 0 calc(var(--u) * -16);',
    'border:3px solid #ffd27a;border-radius:50%;z-index:8;animation:wi-ring .45s ease-out forwards;pointer-events:none}',
    '@keyframes wi-ring{from{transform:scale(.3);opacity:1}to{transform:scale(1.4);opacity:0}}',
    '.wi .trail{position:absolute;height:0;border-top:calc(var(--u) * 3) dashed #ffd27a;z-index:8;transform-origin:0 50%;',
    'animation:wi-trail .65s ease-in-out forwards;pointer-events:none}',
    '@keyframes wi-trail{from{transform:rotate(var(--a)) scaleX(0)}to{transform:rotate(var(--a)) scaleX(1)}}',
    // A pressed key: outside the camera, so it shows whatever the zoom
    '.wi .key{position:absolute;z-index:9;left:50%;bottom:6%;transform:translateX(-50%);padding:6px 14px;border:2px solid #ccc;border-bottom-width:4px;',
    'border-radius:6px;background:#1f1f1f;color:#fff;font:700 clamp(13px,calc(var(--u) * 15),18px) "Segoe UI",sans-serif}',
    '.wi-cap{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:8px}',
    '.wi-cap p{flex:1 1 240px;margin:0;font-weight:600}',
    '.wi-cap p b{color:var(--accent-light,#fbcfe8)}',
    '.wi-cap button{min-width:44px;min-height:40px;padding:4px 12px;border:1.5px solid var(--line,#2b4a6f);border-radius:8px;background:var(--card,#12263f);',
    'color:var(--text,#f1f5f9);font:700 .95rem var(--font-body,"Segoe UI",sans-serif);cursor:pointer}',
    '.wi-cap button:hover{border-color:var(--accent,#f472b6)}',
    '.wi-cap button:focus-visible{outline:3px solid var(--accent-light,#fbcfe8);outline-offset:2px}',
    '.wi-cap .wi-zoom{font-size:.85rem}',
    '.wi-cap .wi-zoom[hidden]{display:none}',
    '.wi-cap .wi-dots{display:flex;gap:4px}',
    '.wi-cap .wi-dots i{width:8px;height:8px;border-radius:50%;background:var(--line,#2b4a6f)}',
    '.wi-cap .wi-dots i.on{background:var(--accent,#f472b6)}',
    '@media (prefers-reduced-motion:reduce){.wi .pointer,.wi .cursor,.wi-cam{transition:none}.wi .ring,.wi .trail{animation:none}}'
  ].join('');

  // Zoom only in a narrow window (the browser on half the screen, beside the software: under NARROW px), by enough to bring
  // the drawing's small text (12 grid px) up to about READABLE px across the grid, ~11 px on screen.
  var NARROW = 1000, READABLE = 1000, MAX_ZOOM = 2.2;

  function mount(o) {
    var list = o.list;
    if (!list) return null;
    if (!document.getElementById('wi-css')) {
      var st = document.createElement('style');
      st.id = 'wi-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var GW = o.grid[0], GH = o.grid[1], CLIPS = o.clips, ORDER = Object.keys(CLIPS), REST = o.rest || [GW / 2, GH / 2];
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pct = function (x, y) { return 'left:' + x / GW * 100 + '%;top:' + y / GH * 100 + '%;'; };

    var li = document.createElement('li');
    li.className = 'anim';
    li.innerHTML = '<div class="wi" style="--gw:' + GW + ';--gh:' + GH + '">'
      + '<div class="wi-stage ' + (o.stageClass || '') + '" role="img" aria-label="' + (o.label || 'An animation of the steps') + '">'
      + '<div class="wi-cam"><div class="wi-live"></div>'
      + '<div class="pointer" aria-hidden="true"><i class="dot"></i><svg class="cursor" viewBox="0 0 20 28"><path d="M2 2 L2 22 L7 17 L11 26 L14 24.5 L10 16 L17 16 Z" fill="#fff" stroke="#000" stroke-width="1.5"/></svg><span class="ctag"></span></div>'
      + '</div>' + (o.extras || '') + '</div>'
      + '<div class="wi-cap"><p aria-live="polite"></p><span class="wi-dots" aria-hidden="true"></span>'
      + '<button type="button" data-do="back" aria-label="Back one step">⏮</button><button type="button" data-do="play"></button>'
      + '<button type="button" data-do="next" aria-label="Forward one step">⏭</button>'
      + '<button type="button" class="wi-zoom" data-do="zoom" hidden></button></div></div>';
    var stage = li.querySelector('.wi-stage'), cam = li.querySelector('.wi-cam'), live = li.querySelector('.wi-live');
    var pointer = li.querySelector('.pointer'), tag = li.querySelector('.ctag'), cap = li.querySelector('.wi-cap p'), dots = li.querySelector('.wi-dots');
    var playBtn = li.querySelector('[data-do="play"]'), zoomBtn = li.querySelector('[data-do="zoom"]');
    var cards = [].filter.call(list.children, function (x) { return !x.classList.contains('sg'); });
    var clip = null, idx = 0, cur = -1, playing = false, timer = 0, run = 0, tagTimer = 0, at = REST, follow = true;

    var sleep = function (ms) { return new Promise(function (r) { timer = setTimeout(r, ms); }); };
    var startOf = function (k) {
      var S = o.start();
      for (var i = 0; i < ORDER.length && ORDER[i] !== k; i++) CLIPS[ORDER[i]].forEach(function (a) { if (a.set) a.set(S); });
      if (o.settle) o.settle(S);
      return S;
    };
    var stateAt = function (i) { var S = startOf(clip); CLIPS[clip].slice(0, i + 1).forEach(function (a) { if (a.set) a.set(S); }); return S; };
    var draw = function (S) { o.draw(live, S); };

    // ── The camera: on a narrow player, zoom in and keep the cursor in the middle (clamped to the drawing's edges) ──
    function zoom() {
      var w = stage.clientWidth;
      return w ? Math.max(1, Math.min(MAX_ZOOM, READABLE / w)) : 1;
    }
    function aim() {
      var z = zoom(), on = window.innerWidth < NARROW && z > 1.1;
      zoomBtn.hidden = !on;
      zoomBtn.textContent = follow ? '🔍 Whole screen' : '🔍 Follow the mouse';
      zoomBtn.setAttribute('aria-label', follow ? 'Show the whole screen' : 'Zoom in and follow the mouse');
      if (!on || !follow) { cam.style.transform = ''; return; }
      var cx = at[0] / GW * 100, cy = at[1] / GH * 100;
      var x = Math.max(0, Math.min(100 - 100 / z, cx - 50 / z)), y = Math.max(0, Math.min(100 - 100 / z, cy - 50 / z));
      cam.style.transform = 'scale(' + z + ') translate(' + -x + '%,' + -y + '%)';
    }
    if (window.ResizeObserver) new ResizeObserver(aim).observe(stage);
    window.addEventListener('resize', aim);

    var cursorTo = function (p) { at = p; pointer.style.left = p[0] / GW * 100 + '%'; pointer.style.top = p[1] / GH * 100 + '%'; aim(); };
    // What the hand does, in words beside the cursor (so it isn't shown by the gold ring alone)
    var say = function (t, ms) { clearTimeout(tagTimer); tag.textContent = t; tag.classList.add('on'); if (ms) tagTimer = setTimeout(function () { tag.classList.remove('on'); }, ms); };
    var quiet = function () { clearTimeout(tagTimer); tag.classList.remove('on'); pointer.classList.remove('down'); li.querySelectorAll('.trail').forEach(function (t) { t.remove(); }); };
    function ring(p) { var r = document.createElement('i'); r.className = 'ring'; r.style.cssText = pct(p[0], p[1]); cam.append(r); setTimeout(function () { r.remove(); }, 500); }
    function click(p, label) { pointer.classList.add('down'); say(label || 'Click', 800); ring(p); setTimeout(function () { pointer.classList.remove('down'); }, 160); }
    function keycap(k) { var r = document.createElement('div'); r.className = 'key'; r.textContent = k; stage.append(r); setTimeout(function () { r.remove(); }, 900); }
    function trail(a, b) {
      var t = document.createElement('div');
      t.className = 'trail';
      t.style.cssText = pct(a[0], a[1]) + 'width:' + Math.hypot(b[0] - a[0], b[1] - a[1]) / GW * 100 + 'cqw;--a:' + Math.atan2(b[1] - a[1], b[0] - a[0]) + 'rad';
      cam.append(t);
      return t;
    }
    var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    function slide(S0, S1, ms, corner) {
      return new Promise(function (resolve) {
        var t0 = performance.now();
        var frame = function (now) {
          var t = Math.min(1, (now - t0) / ms);
          o.move(live, S0, S1, ease(t), t < 1 ? corner : null);
          if (t < 1) requestAnimationFrame(frame); else resolve();
        };
        requestAnimationFrame(frame);
      });
    }

    function show(i, S) {
      var a = CLIPS[clip][i];
      draw(S || stateAt(i));
      cap.innerHTML = '<b>Step ' + a.step + '</b>  ' + a.cap;
      cards.forEach(function (c, k) { c.classList.toggle('now', k === a.step - 1); });
      var steps = CLIPS[clip].map(function (x) { return x.step; }).filter(function (s, k, all) { return all.indexOf(s) === k; });
      dots.innerHTML = steps.map(function (s) { return '<i class="' + (s === a.step ? 'on' : '') + '"></i>'; }).join('');
    }
    function lastCursor(i) { for (var k = i; k >= 0; k--) if (CLIPS[clip][k].at) return CLIPS[clip][k].at; return REST; }
    function setPlaying(on) {
      playing = on;
      playBtn.textContent = on ? '⏸ Pause' : '▶ Play';
      playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
      if (on) loop(++run); else { clearTimeout(timer); quiet(); }
    }
    async function loop(me) {
      var acts = CLIPS[clip];
      while (playing && me === run) {
        if (!li.offsetParent) { setPlaying(false); return; }   // the student moved to another task
        if (idx >= acts.length) { await sleep(1500); if (me !== run) return; idx = 0; draw(startOf(clip)); cursorTo(REST); await sleep(600); continue; }
        var a = acts[idx], S = stateAt(idx - 1);
        if (idx === 0) draw(S);
        if (a.drag) {   // press where the cursor is, hold, move to `at` with the picture following, let go
          var from = lastCursor(idx - 1);
          pointer.classList.add('down'); say('Hold and drag');
          await sleep(still ? 250 : 500);
          if (me !== run) return;
          var tr = still ? null : trail(from, a.at), S1 = stateAt(idx);
          show(idx, S1); cur = idx; cursorTo(a.at);
          if (!still && o.move) await slide(S, S1, 650, a.corner);
          await sleep(still ? 250 : 200);
          if (me !== run) return;
          pointer.classList.remove('down'); if (tr) tr.remove(); say('Let go', 800);
          await sleep(a.wait != null ? a.wait : 900);
          if (me !== run) return;
          idx++;
          continue;
        }
        if (a.at) { cursorTo(a.at); await sleep(still ? 250 : 750); }
        if (me !== run) return;
        if (a.click) click(a.at);
        if (a.dbl) { click(a.at, 'Double-click'); await sleep(180); ring(a.at); }
        if (a.key) keycap(a.key);
        await sleep(a.click || a.dbl || a.key ? 250 : 0);
        if (me !== run) return;
        show(idx); cur = idx;
        await sleep(still && a.typing ? 0 : a.wait != null ? a.wait : 900);
        if (me !== run) return;
        idx++;
      }
    }
    function step(d) {
      setPlaying(false);
      var acts = CLIPS[clip], last = acts.length - 1;
      cur = Math.max(0, Math.min(last, cur + d));
      while (acts[cur].typing && cur > 0 && cur < last && acts[cur + 1].typing) cur = Math.max(0, Math.min(last, cur + (d || 1)));   // a whole word is one step
      if (d < 0) while (cur > 0 && acts[cur].typing && acts[cur - 1].typing) cur--;
      show(cur); cursorTo(lastCursor(cur)); idx = cur + 1;
    }
    li.querySelector('[data-do="back"]').addEventListener('click', function () { step(-1); });
    li.querySelector('[data-do="next"]').addEventListener('click', function () { step(+1); });
    playBtn.addEventListener('click', function () { setPlaying(!playing); });
    zoomBtn.addEventListener('click', function () { follow = !follow; aim(); });

    function open(btn) {
      var k = btn.dataset.clip, same = clip === k && li.isConnected;
      list.querySelectorAll('.watch').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); b.textContent = '▶ Watch it'; });
      setPlaying(false);
      if (same) { li.remove(); clip = null; cards.forEach(function (c) { c.classList.remove('now'); }); return; }
      if (!CLIPS[k]) return;
      clip = k; idx = 0; cur = -1;
      btn.closest('li').after(li);
      btn.setAttribute('aria-expanded', 'true'); btn.textContent = '✕ Close';
      draw(startOf(clip)); cursorTo(REST);
      cap.innerHTML = 'Press <b>Play</b>, or step through with ⏮ ⏭.';
      setPlaying(!still);   // plays at once, like a GIF; with reduced motion it waits for Play
    }
    list.addEventListener('click', function (e) { var b = e.target.closest('.watch'); if (b) open(b); });
    return { open: open, element: li };
  }

  window.WatchIt = { mount: mount };
})();
