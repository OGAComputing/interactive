(function () {
  'use strict';

  const MIN_CELEBRATION_MS = 10000;
  const TARGET_FRAME_MS = 1000 / 60;
  let celebrationShown = false;
  let _goForGoldShown = false;
  let _scoreBadge = null;

  function dispatch(name, detail) {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }

  function prefersReducedMotion() {
    return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  function setScore(pct) {
    const p = Math.round(Number(pct));
    if (!_scoreBadge) {
      _scoreBadge = document.createElement('div');
      _scoreBadge.id = 'activity-ui-score';
      _scoreBadge.style.cssText = 'position:fixed;bottom:18px;left:18px;z-index:9997;padding:6px 14px;border-radius:999px;font:700 0.82rem/1.4 system-ui,sans-serif;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s,background .4s,color .4s,box-shadow .4s;';
      document.body.appendChild(_scoreBadge);
      requestAnimationFrame(() => {
        _scoreBadge.style.opacity = '1';
        _scoreBadge.style.transform = 'translateY(0)';
      });
    }
    if (p >= 100) {
      _scoreBadge.style.background = 'linear-gradient(135deg,#f59e0b,#fbbf24)';
      _scoreBadge.style.color = '#111';
      _scoreBadge.style.boxShadow = '0 4px 18px rgba(251,191,36,.4),0 2px 8px rgba(0,0,0,.3)';
      _scoreBadge.innerHTML = '&#11088; ' + p + '% &mdash; Gold!';
    } else if (p >= 80) {
      _scoreBadge.style.background = '#166534';
      _scoreBadge.style.color = '#bbf7d0';
      _scoreBadge.style.boxShadow = '0 4px 18px rgba(34,197,94,.3),0 2px 8px rgba(0,0,0,.3)';
      _scoreBadge.innerHTML = '&#129001; ' + p + '% <span style="font-size:0.74rem;opacity:.8">&mdash; Go for Gold! &#11088;</span>';
    } else {
      _scoreBadge.style.background = '#1e293b';
      _scoreBadge.style.color = '#94a3b8';
      _scoreBadge.style.boxShadow = '0 4px 16px rgba(0,0,0,.35)';
      _scoreBadge.textContent = 'Score: ' + p + '%';
    }
  }

  function showGoForGold(options = {}) {
    if (_goForGoldShown && !options.force) return false;
    if (prefersReducedMotion()) {
      _goForGoldShown = true;
      return false;
    }
    _goForGoldShown = true;

    const canvas = makeCanvas('activity-ui-go-for-gold');
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const gColors = ['#22c55e','#4ade80','#86efac','#bbf7d0','#fff','#a7f3d0','#34d399'];
    const pieces = Array.from({ length: 70 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -10 - Math.random() * window.innerHeight * 0.2,
      vx: -1.5 + Math.random() * 3,
      vy: 1.5 + Math.random() * 3,
      size: 4 + Math.random() * 6,
      spin: Math.random() * Math.PI,
      color: gColors[Math.floor(Math.random() * gColors.length)]
    }));
    const GDUR = 7000;
    let gLast = start;
    function drawGreen() {
      const delta = celebrationFrameDelta(gLast);
      gLast = performance.now();
      const elapsed = performance.now() - start;
      const firing = elapsed < GDUR - 1200;
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach(p => {
        p.x += p.vx * delta; p.y += p.vy * delta; p.vy += 0.03 * delta; p.spin += 0.1 * delta;
        if (firing && p.y > window.innerHeight + 20) { p.x = Math.random() * window.innerWidth; p.y = -10; p.vy = 1.5 + Math.random() * 3; }
        const alpha = firing ? 0.85 : Math.max(0, 0.85 * (1 - (elapsed - (GDUR - 1200)) / 1200));
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y); ctx.rotate(p.spin);
        ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6); ctx.restore();
      });
      if (elapsed < GDUR) requestAnimationFrame(drawGreen); else canvas.remove();
    }
    drawGreen();

    const modal = document.createElement('div');
    modal.className = 'activity-ui-go-for-gold-modal';
    modal.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0.82);z-index:10000;background:linear-gradient(150deg,#14532d 0%,#166534 60%,#15803d 100%);border:2px solid #4ade80;border-radius:18px;padding:30px 38px 24px;text-align:center;color:#fff;font-family:system-ui,sans-serif;box-shadow:0 0 80px rgba(34,197,94,.35),0 24px 64px rgba(0,0,0,.55);max-width:440px;width:calc(100% - 48px);opacity:0;transition:transform .55s cubic-bezier(.16,1.3,.3,1),opacity .25s;cursor:pointer;pointer-events:auto;';
    modal.innerHTML = '<div style="font-size:3rem;margin-bottom:8px;filter:drop-shadow(0 0 14px #4ade80)">&#129001;</div>'
      + '<div style="font-size:1.5rem;font-weight:900;margin-bottom:10px;text-shadow:0 2px 10px rgba(0,0,0,.4);letter-spacing:-.01em">You\'ve gone Green! &#127881;</div>'
      + '<div style="font-size:0.9rem;color:#bbf7d0;line-height:1.65;margin-bottom:16px">All tasks complete &mdash; great work!<br>To earn <strong style="color:#fbbf24">Gold &#11088;</strong>, reset any task and answer it correctly <strong style="color:#4ade80">first time</strong>.</div>'
      + '<div style="font-size:0.72rem;color:#86efac;opacity:.7">Click anywhere to dismiss</div>';
    document.body.appendChild(modal);
    requestAnimationFrame(() => {
      modal.style.opacity = '1';
      modal.style.transform = 'translate(-50%,-50%) scale(1) rotate(1deg)';
    });
    setTimeout(() => { modal.style.transform = 'translate(-50%,-50%) scale(1) rotate(0deg)'; }, 600);

    function dismiss() {
      modal.style.opacity = '0';
      modal.style.transform = 'translate(-50%,-58%) scale(0.9)';
      setTimeout(() => modal.remove(), 350);
    }
    const autoTimer = setTimeout(dismiss, 8000);
    modal.addEventListener('click', () => { clearTimeout(autoTimer); dismiss(); }, { once: true });

    dispatch('activity-ui:go-for-gold', {});
    return true;
  }

  function makeCanvas(className) {
    const canvas = document.createElement('canvas');
    canvas.className = className || 'activity-ui-celebration';
    canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;';
    document.body.appendChild(canvas);
    return canvas;
  }

  function resizeCanvas(canvas, ctx) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // options.step: a celebration for one task or part along the way. It is never the green/gold
  // verdict (classroom.js fills in the last grade as percent, which would show "You've gone Green!"
  // after one task), and it doesn't use up the end-of-activity celebration.
  function launchCelebration(options = {}) {
    if (!options.step && options.percent !== undefined && Number(options.percent) < 100) {
      return showGoForGold(options);
    }
    if (!options.step && celebrationShown && !options.force) return false;
    if (prefersReducedMotion()) return false;

    if (!options.step) celebrationShown = true;
    const effects = [
      runConfetti,
      runFireworks,
      runBouncingStars,
      runExplodingStars,
      runBadgePop,
      runXpBurst,
      runPixelSparkle,
      runLevelUpFlash,
      runMatrixTick
    ];
    const names = ['confetti', 'fireworks', 'bouncing-stars', 'exploding-stars', 'badge-pop', 'xp-burst', 'pixel-sparkle', 'level-up-flash', 'matrix-tick'];
    const index = typeof options.effectIndex === 'number'
      ? Math.max(0, Math.min(effects.length - 1, options.effectIndex))
      : Math.floor(Math.random() * effects.length);

    dispatch('activity-ui:celebration-start', { effect: names[index] });
    effects[index](options);
    return true;
  }

  function resetCelebration() {
    celebrationShown = false;
    _goForGoldShown = false;
  }

  function showToast(message, type = '', options = {}) {
    let toast = document.querySelector(options.selector || '#toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = (options.selector || '#toast').replace(/^#/, '') || 'toast';
      toast.className = 'ac-toast';
      toast.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:10000;padding:10px 14px;border-radius:8px;background:#111827;color:#fff;box-shadow:0 8px 26px rgba(0,0,0,.3);font:600 0.9rem system-ui,sans-serif;opacity:0;transform:translateY(8px);transition:opacity .2s,transform .2s;';
      document.body.appendChild(toast);
    }

    const duration = Number.isFinite(options.duration) ? options.duration : 3500;
    toast.textContent = message;
    toast.className = 'ac-toast show' + (type ? ' ' + type : '');
    if (!getComputedStyle(toast).position || getComputedStyle(toast).position === 'static') {
      toast.style.position = 'fixed';
    }
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';

    clearTimeout(toast._activityUiTimer);
    toast._activityUiTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (toast.style.opacity) {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
      }
    }, duration);

    dispatch('activity-ui:toast', { message, type });
    return toast;
  }

  function celebrationElapsed(start) {
    return performance.now() - start;
  }

  function isCelebrationFiring(start, leadTime = 0, duration = MIN_CELEBRATION_MS) {
    return celebrationElapsed(start) < duration - leadTime;
  }

  function hasLiveParticles(particles) {
    return particles.some(p => p.life > 0);
  }

  function celebrationFrameDelta(lastTime) {
    return Math.min((performance.now() - lastTime) / TARGET_FRAME_MS, 2);
  }

  function drawFivePointStar(ctx, x, y, outerRadius, innerRadius, rotation = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = rotation + i * Math.PI / 5;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function makeBurst(x, y, count, colors, options = {}) {
    const minSpeed = options.minSpeed || 1.8;
    const maxSpeed = options.maxSpeed || 6;
    const minSize = options.minSize || 2;
    const maxSize = options.maxSize || 6;
    const life = options.life || 230;
    const shapes = options.shapes || ['dot'];
    return Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
      const particleLife = life + Math.random() * life * 0.35;
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: particleLife,
        maxLife: particleLife,
        size: minSize + Math.random() * (maxSize - minSize),
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.28,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      };
    });
  }

  function drawSpark(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin || 0);
    ctx.fillStyle = p.color;
    if (p.shape === 'star') {
      drawFivePointStar(ctx, 0, 0, p.size * 1.9, p.size * 0.78);
    } else if (p.shape === 'flare') {
      ctx.fillRect(-p.size * 1.8, -1, p.size * 3.6, 2);
      ctx.fillRect(-1, -p.size * 1.8, 2, p.size * 3.6);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBalloon(ctx, balloon) {
    ctx.save();
    ctx.translate(balloon.x, balloon.y);
    ctx.rotate(Math.sin(balloon.floatOffset) * 0.08);
    ctx.globalAlpha = balloon.alpha;
    ctx.strokeStyle = 'rgba(255,255,255,.58)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, balloon.size * 0.92);
    ctx.bezierCurveTo(-7, balloon.size * 1.28, 9, balloon.size * 1.55, -3, balloon.size * 1.92);
    ctx.stroke();
    ctx.fillStyle = balloon.color;
    ctx.shadowColor = balloon.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(0, 0, balloon.size * 0.72, balloon.size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.48)';
    ctx.beginPath();
    ctx.ellipse(-balloon.size * 0.26, -balloon.size * 0.32, balloon.size * 0.17, balloon.size * 0.28, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = balloon.color;
    ctx.beginPath();
    ctx.moveTo(-balloon.size * 0.16, balloon.size * 0.92);
    ctx.lineTo(balloon.size * 0.16, balloon.size * 0.92);
    ctx.lineTo(0, balloon.size * 1.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawShades(ctx, x, y, width, progress, split) {
    const lensWidth = width * 0.31;
    const lensHeight = width * 0.12;
    const bridgeWidth = width * 0.13;
    const slide = (1 - progress) * split;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = progress;
    ctx.lineWidth = Math.max(5, width * 0.035);
    ctx.strokeStyle = '#020617';
    ctx.fillStyle = '#020617';
    ctx.lineCap = 'round';

    ctx.save();
    ctx.translate(-slide, 0);
    ctx.beginPath();
    ctx.moveTo(-bridgeWidth * 0.5, -lensHeight * 0.4);
    ctx.lineTo(-bridgeWidth * 1.15 - lensWidth, -lensHeight * 0.55);
    ctx.lineTo(-bridgeWidth * 0.9 - lensWidth * 0.84, lensHeight * 0.62);
    ctx.quadraticCurveTo(-bridgeWidth * 0.75 - lensWidth * 0.36, lensHeight * 0.86, -bridgeWidth * 0.45, lensHeight * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.3)';
    ctx.lineWidth = Math.max(2, width * 0.012);
    ctx.beginPath();
    ctx.moveTo(-bridgeWidth * 0.92 - lensWidth * 0.7, -lensHeight * 0.2);
    ctx.lineTo(-bridgeWidth * 0.68 - lensWidth * 0.23, -lensHeight * 0.08);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(slide, 0);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = Math.max(5, width * 0.035);
    ctx.beginPath();
    ctx.moveTo(bridgeWidth * 0.5, -lensHeight * 0.4);
    ctx.lineTo(bridgeWidth * 1.15 + lensWidth, -lensHeight * 0.55);
    ctx.lineTo(bridgeWidth * 0.9 + lensWidth * 0.84, lensHeight * 0.62);
    ctx.quadraticCurveTo(bridgeWidth * 0.75 + lensWidth * 0.36, lensHeight * 0.86, bridgeWidth * 0.45, lensHeight * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.3)';
    ctx.lineWidth = Math.max(2, width * 0.012);
    ctx.beginPath();
    ctx.moveTo(bridgeWidth * 0.68 + lensWidth * 0.23, -lensHeight * 0.08);
    ctx.lineTo(bridgeWidth * 0.92 + lensWidth * 0.7, -lensHeight * 0.2);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#020617';
    ctx.lineWidth = Math.max(5, width * 0.03);
    ctx.beginPath();
    ctx.moveTo(-bridgeWidth * 0.55, -lensHeight * 0.34);
    ctx.quadraticCurveTo(0, -lensHeight * 0.72, bridgeWidth * 0.55, -lensHeight * 0.34);
    ctx.stroke();
    ctx.restore();
  }

  function runConfetti() {
    const canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const colors = ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#fb7185', '#a78bfa'];
    const pieces = Array.from({ length: 170 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.35,
      vx: -2.7 + Math.random() * 5.4,
      vy: 2.2 + Math.random() * 4.4,
      size: 5 + Math.random() * 7,
      spin: Math.random() * Math.PI,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const balloons = Array.from({ length: 10 }, (_, i) => ({
      x: window.innerWidth * (0.08 + Math.random() * 0.84),
      y: window.innerHeight + 80 + Math.random() * 150,
      vx: -0.55 + Math.random() * 1.1,
      vy: -1.4 - Math.random() * 1.1,
      size: 22 + Math.random() * 14,
      popAt: 900 + i * 520 + Math.random() * 550,
      popped: false,
      alpha: 0,
      color: colors[Math.floor(Math.random() * colors.length)],
      floatOffset: Math.random() * Math.PI * 2
    }));
    let starBursts = [];
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      const elapsed = celebrationElapsed(start);
      const firing = isCelebrationFiring(start);
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.04 * delta;
        p.spin += 0.18 * delta;
        if (firing && p.y > window.innerHeight + 30) {
          p.x = Math.random() * window.innerWidth;
          p.y = -20 - Math.random() * window.innerHeight * 0.25;
          p.vy = 2 + Math.random() * 4;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });
      balloons.forEach(balloon => {
        if (balloon.popped) return;
        balloon.x += balloon.vx * delta;
        balloon.y += balloon.vy * delta;
        balloon.floatOffset += 0.08 * delta;
        balloon.alpha = Math.min(1, balloon.alpha + 0.035 * delta);
        if (elapsed >= balloon.popAt || balloon.y < window.innerHeight * 0.18) {
          balloon.popped = true;
          starBursts.push(...makeBurst(balloon.x, balloon.y, 30, ['#fff7ad', '#facc15', '#fde68a', balloon.color], {
            minSpeed: 1.2,
            maxSpeed: 5.3,
            minSize: 1.8,
            maxSize: 4.7,
            life: 170,
            shapes: ['star', 'star', 'dot', 'flare']
          }));
          return;
        }
        drawBalloon(ctx, balloon);
      });
      if (isCelebrationFiring(start, 1100) && Math.random() < 0.035 * delta) {
        starBursts.push(...makeBurst(window.innerWidth * (0.1 + Math.random() * 0.8), window.innerHeight * (0.16 + Math.random() * 0.46), 18, ['#facc15', '#fde68a', '#38bdf8', '#f472b6'], {
          minSpeed: 0.9,
          maxSpeed: 3.8,
          minSize: 1.5,
          maxSize: 3.8,
          life: 130,
          shapes: ['star', 'dot']
        }));
      }
      starBursts = starBursts.filter(p => p.life > 0);
      starBursts.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.035 * delta;
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.shape === 'star' ? 10 : 5;
        drawSpark(ctx, p);
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      const hasVisiblePieces = pieces.some(p => p.y < window.innerHeight + p.size + 30);
      const hasVisibleBalloons = balloons.some(balloon => !balloon.popped);
      if (firing || hasVisiblePieces || hasVisibleBalloons || hasLiveParticles(starBursts)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  function runFireworks() {
    const canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const colors = ['#facc15', '#fde68a', '#f59e0b', '#22c55e', '#38bdf8', '#f472b6', '#fb7185'];
    const bursts = Array.from({ length: 10 }, (_, burst) => {
      const x = window.innerWidth * (0.15 + Math.random() * 0.7);
      const y = window.innerHeight * (0.18 + Math.random() * 0.45);
      return makeBurst(x, y, 44, colors, {
        minSpeed: 1.7,
        maxSpeed: 6.4,
        minSize: 2,
        maxSize: 5,
        life: 250,
        shapes: ['dot', 'dot', 'star', 'flare']
      }).map(p => ({ ...p, delay: burst * 22 }));
    }).flat();
    let frame = 0;
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      bursts.forEach(p => {
        if (frame < p.delay || p.life <= 0) return;
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.035 * delta;
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        drawSpark(ctx, p);
        ctx.globalAlpha = 1;
      });
      frame++;
      if (bursts.some(p => p.life > 0 || frame < p.delay)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  function drawShootingStar(ctx, s) {
    const trail = 110;
    const speed = Math.hypot(s.vx, s.vy) || 1;
    const trailX = s.x - (s.vx / speed) * trail;
    const trailY = s.y - (s.vy / speed) * trail;
    const grad = ctx.createLinearGradient(trailX, trailY, s.x, s.y);
    grad.addColorStop(0, 'rgba(250,204,21,0)');
    grad.addColorStop(0.6, 'rgba(253,230,138,0.45)');
    grad.addColorStop(1, 'rgba(250,204,21,0.95)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = Math.max(2, s.size * 0.45);
    ctx.beginPath();
    ctx.moveTo(trailX, trailY);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fff7ad';
    drawFivePointStar(ctx, s.x, s.y, s.size, s.size * 0.42, s.spin);
    ctx.shadowBlur = 0;
  }

  function runBouncingStars() {
    const canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const stars = Array.from({ length: 26 }, (_, i) => ({
      x: window.innerWidth * (0.08 + Math.random() * 0.28),
      y: window.innerHeight * (0.12 + Math.random() * 0.48),
      delay: i * 5,
      vx: 7 + Math.random() * 6,
      vy: (Math.random() - 0.25) * 7,
      size: 5 + Math.random() * 5,
      spin: Math.random() * Math.PI * 2
    }));
    let bursts = [];
    let frame = 0;
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      const firing = isCelebrationFiring(start);
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      stars.forEach(s => {
        if (frame < s.delay) return;
        s.x += s.vx * delta;
        s.y += s.vy * delta;
        s.spin += 0.13 * delta;
        if (firing && (s.x < s.size || s.x > window.innerWidth - s.size)) {
          s.vx *= -1;
          s.x = Math.max(s.size, Math.min(window.innerWidth - s.size, s.x));
          bursts.push(...makeBurst(s.x, s.y, 14, ['#facc15', '#fde68a', '#f59e0b'], {
            minSpeed: 0.6,
            maxSpeed: 2.6,
            minSize: 1.3,
            maxSize: 3.2,
            life: 90,
            shapes: ['dot', 'star']
          }));
        }
        if (firing && (s.y < s.size || s.y > window.innerHeight - s.size)) {
          s.vy *= -1;
          s.y = Math.max(s.size, Math.min(window.innerHeight - s.size, s.y));
        }
        if (firing && Math.random() < 0.035 * delta) {
          bursts.push(...makeBurst(s.x, s.y, 18, ['#facc15', '#fde68a', '#f59e0b'], {
            minSpeed: 0.8,
            maxSpeed: 3.4,
            minSize: 1.5,
            maxSize: 3.5,
            life: 120,
            shapes: ['dot', 'star']
          }));
        }
        drawShootingStar(ctx, s);
      });
      bursts = bursts.filter(p => p.life > 0);
      bursts.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.03 * delta;
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        drawSpark(ctx, p);
        ctx.globalAlpha = 1;
      });
      frame++;
      const trailPad = 140;
      const hasVisibleStars = stars.some(s => (
        frame >= s.delay &&
        s.x > -trailPad &&
        s.x < window.innerWidth + trailPad &&
        s.y > -trailPad &&
        s.y < window.innerHeight + trailPad
      ));
      if (firing || hasVisibleStars || hasLiveParticles(bursts)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  function runExplodingStars() {
    const canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const colors = ['#facc15', '#fde68a', '#f59e0b', '#38bdf8', '#f472b6'];
    const makeStar = i => ({
      x: -120 - Math.random() * window.innerWidth * 0.45,
      y: window.innerHeight * (0.08 + Math.random() * 0.68),
      delay: i * 8,
      vx: 9 + Math.random() * 8,
      vy: 2 + Math.random() * 4,
      size: 5 + Math.random() * 5,
      spin: Math.random() * Math.PI * 2,
      exploding: false,
      resetAt: 0
    });
    const stars = Array.from({ length: 22 }, (_, i) => makeStar(i));
    let bursts = [];
    let frame = 0;
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      const elapsed = celebrationElapsed(start);
      const firing = isCelebrationFiring(start);
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      stars.forEach((s, i) => {
        if (frame < s.delay) return;
        if (s.exploding) {
          if (elapsed > s.resetAt && isCelebrationFiring(start, 700)) {
            Object.assign(s, makeStar(i));
            s.delay = frame + Math.floor(20 + Math.random() * 24);
          }
          return;
        }
        s.x += s.vx * delta;
        s.y += s.vy * delta;
        s.spin += 0.14 * delta;
        if (s.x > window.innerWidth - s.size || s.y > window.innerHeight - s.size) {
          s.exploding = true;
          s.resetAt = elapsed + 420 + Math.random() * 260;
          bursts.push(...makeBurst(
            Math.min(window.innerWidth - s.size, s.x),
            Math.min(window.innerHeight - s.size, s.y),
            42,
            colors,
            {
              minSpeed: 1.5,
              maxSpeed: 6.8,
              minSize: 1.7,
              maxSize: 4.8,
              life: 180,
              shapes: ['star', 'star', 'dot', 'flare']
            }
          ));
          return;
        }
        drawShootingStar(ctx, s);
      });
      bursts = bursts.filter(p => p.life > 0);
      bursts.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.035 * delta;
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.shape === 'star' ? 10 : 5;
        drawSpark(ctx, p);
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      frame++;
      const hasVisibleStars = stars.some(s => (
        !s.exploding &&
        frame >= s.delay &&
        s.x > -140 &&
        s.x < window.innerWidth + 140 &&
        s.y > -140 &&
        s.y < window.innerHeight + 140
      ));
      if (firing || hasVisibleStars || hasLiveParticles(bursts)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  function runBadgePop() {
    const badge = document.createElement('div');
    badge.className = 'activity-ui-celebration';
    badge.textContent = '100%';
    badge.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%) scale(.35);z-index:10000;pointer-events:none;background:radial-gradient(circle at 35% 30%,#fff7ad 0,#facc15 48%,#f59e0b 100%);color:#111;border:5px solid #fff;border-radius:999px;width:190px;height:190px;display:grid;place-items:center;font-weight:900;font-size:3rem;box-shadow:0 0 0 10px rgba(250,204,21,.22),0 22px 70px rgba(0,0,0,.42),0 0 70px rgba(250,204,21,.85);opacity:0;transition:transform .55s cubic-bezier(.2,1.4,.3,1),opacity .25s;';
    document.body.appendChild(badge);
    runCelebrationBurstLayer({
      centerText: false,
      burstCount: 12,
      centralExplosions: true,
      zIndex: 9999,
      duration: MIN_CELEBRATION_MS
    });
    requestAnimationFrame(() => {
      badge.style.opacity = '1';
      badge.style.transform = 'translate(-50%,-50%) scale(1) rotate(8deg)';
    });
    setTimeout(() => {
      badge.style.opacity = '0';
      badge.style.transform = 'translate(-50%,-55%) scale(.85) rotate(-6deg)';
    }, MIN_CELEBRATION_MS - 500);
    setTimeout(() => badge.remove(), MIN_CELEBRATION_MS);
  }

  function runXpBurst() {
    const canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const bits = Array.from({ length: 52 }, () => {
      const life = 270 + Math.random() * 80;
      return { x: window.innerWidth / 2 + (Math.random() - .5) * 320, y: window.innerHeight * .66 + Math.random() * 60, vx: (Math.random() - .5) * 4.2, vy: -5 - Math.random() * 6, life, maxLife: life, text: Math.random() > .25 ? '+XP' : '+100' };
    });
    const stars = Array.from({ length: 18 }, (_, i) => ({
      x: -80 - Math.random() * window.innerWidth * 0.7,
      y: window.innerHeight * (0.12 + Math.random() * 0.58),
      delay: i * 9,
      speed: 8 + Math.random() * 6,
      size: 5 + Math.random() * 5,
      spin: Math.random() * Math.PI * 2
    }));
    let sparks = makeBurst(window.innerWidth / 2, window.innerHeight * .62, 80, ['#facc15', '#fde68a', '#38bdf8', '#f472b6'], {
      minSpeed: 1.6,
      maxSpeed: 6.2,
      minSize: 1.8,
      maxSize: 4.2,
      life: 210,
      shapes: ['dot', 'star', 'flare']
    });
    let frame = 0;
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      const firing = isCelebrationFiring(start);
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.font = '800 22px sans-serif';
      ctx.textAlign = 'center';
      bits.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += .05 * delta;
        p.life -= delta;
        ctx.globalAlpha = Math.max(p.life / 270, 0);
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = 'rgba(17,24,39,.55)';
        ctx.lineWidth = 3;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
      });
      ctx.shadowBlur = 0;
      stars.forEach(s => {
        if (frame < s.delay) return;
        s.x += s.speed * delta;
        s.y += s.speed * 0.34 * delta;
        s.spin += 0.14 * delta;
        if (firing && s.x > window.innerWidth + 120) {
          s.x = -80 - Math.random() * window.innerWidth * 0.4;
          s.y = window.innerHeight * (0.12 + Math.random() * 0.58);
        }
        const trail = 90;
        const grad = ctx.createLinearGradient(s.x - trail, s.y - trail * 0.34, s.x, s.y);
        grad.addColorStop(0, 'rgba(250,204,21,0)');
        grad.addColorStop(1, 'rgba(250,204,21,.9)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s.x - trail, s.y - trail * 0.34);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.fillStyle = '#fff7ad';
        drawFivePointStar(ctx, s.x, s.y, s.size, s.size * 0.42, s.spin);
      });
      sparks = sparks.filter(p => p.life > 0);
      if (firing && Math.random() < 0.04 * delta) {
        sparks.push(...makeBurst(window.innerWidth / 2 + (Math.random() - .5) * 260, window.innerHeight * (0.38 + Math.random() * .28), 22, ['#facc15', '#fde68a', '#f59e0b'], {
          minSpeed: 1,
          maxSpeed: 4,
          minSize: 1.8,
          maxSize: 3.8,
          life: 150,
          shapes: ['dot', 'star']
        }));
      }
      sparks.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.035 * delta;
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        drawSpark(ctx, p);
      });
      ctx.globalAlpha = 1;
      frame++;
      const trailPad = 140;
      const hasVisibleStars = stars.some(s => (
        frame >= s.delay &&
        s.x > -trailPad &&
        s.x < window.innerWidth + trailPad &&
        s.y > -trailPad &&
        s.y < window.innerHeight + trailPad
      ));
      if (firing || bits.some(p => p.life > 0) || hasVisibleStars || hasLiveParticles(sparks)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  function runPixelSparkle() {
    const canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const colors = ['#facc15', '#fde68a', '#38bdf8', '#22c55e', '#f472b6'];
    const sparkles = Array.from({ length: 95 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -0.45 - Math.random() * 1.4,
      size: 3 + Math.random() * 7,
      life: 230 + Math.random() * 110,
      maxLife: 300,
      pulseOffset: Math.random() * Math.PI * 2,
      spin: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const fountains = [
      { x: window.innerWidth * 0.22, y: window.innerHeight * 0.78 },
      { x: window.innerWidth * 0.5, y: window.innerHeight * 0.72 },
      { x: window.innerWidth * 0.78, y: window.innerHeight * 0.78 }
    ];
    let bursts = fountains.flatMap(origin => makeBurst(origin.x, origin.y, 34, colors, {
      minSpeed: 1.4,
      maxSpeed: 5.2,
      minSize: 1.8,
      maxSize: 4.4,
      life: 210,
      shapes: ['star', 'star', 'dot', 'flare']
    }));
    let frame = 0;
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      const firing = isCelebrationFiring(start);
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparkles.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.spin += p.spinSpeed * delta;
        p.life -= delta;
        if (firing && p.life <= 0) {
          p.x = Math.random() * window.innerWidth;
          p.y = window.innerHeight * (0.18 + Math.random() * 0.72);
          p.vx = (Math.random() - 0.5) * 0.8;
          p.vy = -0.45 - Math.random() * 1.4;
          p.life = 230 + Math.random() * 110;
          p.maxLife = p.life;
        }
        const pulse = Math.sin(frame * 0.12 + p.pulseOffset) * 0.45 + 0.55;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0) * pulse;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 16;
        ctx.fillStyle = p.color;
        drawFivePointStar(ctx, p.x, p.y, p.size, p.size * 0.38, p.spin);
        ctx.shadowBlur = 0;
      });
      if (isCelebrationFiring(start, 800) && frame % 28 === 0) {
        const origin = fountains[Math.floor(Math.random() * fountains.length)];
        bursts.push(...makeBurst(origin.x, origin.y, 24, colors, {
          minSpeed: 1.1,
          maxSpeed: 4.8,
          minSize: 1.8,
          maxSize: 4,
          life: 190,
          shapes: ['star', 'dot', 'flare']
        }));
      }
      bursts = bursts.filter(p => p.life > 0);
      bursts.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.045 * delta;
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.shape === 'star' ? 10 : 5;
        drawSpark(ctx, p);
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      frame++;
      if (firing || hasLiveParticles(sparkles) || hasLiveParticles(bursts)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  function runLevelUpFlash() {
    const wrap = document.createElement('div');
    wrap.className = 'activity-ui-celebration';
    wrap.innerHTML = '<div><span>LEVEL COMPLETE</span><strong>100%</strong></div>';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:10000;pointer-events:none;display:grid;place-items:center;text-align:center;background:radial-gradient(circle at center,rgba(250,204,21,.28),rgba(0,0,0,.72) 55%,rgba(0,0,0,.86));color:white;font-family:sans-serif;font-weight:900;letter-spacing:.08em;text-shadow:0 4px 24px rgba(0,0,0,.55),0 0 38px rgba(250,204,21,.8);opacity:0;transition:opacity .2s;';
    wrap.firstChild.style.cssText = 'transform:scale(.72);animation:activityUiLevelSlam .8s cubic-bezier(.16,1.3,.3,1) forwards,activityUiLevelPulse 1.2s ease-in-out .8s infinite;';
    wrap.querySelector('span').style.cssText = 'display:block;font-size:clamp(2.4rem,8vw,6.5rem);';
    wrap.querySelector('strong').style.cssText = 'display:block;font-size:clamp(3.4rem,13vw,10rem);color:#facc15;-webkit-text-stroke:2px #fff;';
    const style = document.createElement('style');
    style.className = 'activity-ui-celebration-style';
    style.textContent = '@keyframes activityUiLevelSlam{0%{transform:scale(.45) rotate(-5deg);filter:blur(5px)}72%{transform:scale(1.08) rotate(1deg);filter:blur(0)}100%{transform:scale(1) rotate(0)}}@keyframes activityUiLevelPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}';
    document.body.appendChild(wrap);
    document.head.appendChild(style);
    runCelebrationBurstLayer({
      centerText: false,
      burstCount: 16,
      centralExplosions: true,
      zIndex: 9999,
      duration: MIN_CELEBRATION_MS
    });
    requestAnimationFrame(() => { wrap.style.opacity = '1'; });
    setTimeout(() => { wrap.style.opacity = '0'; }, MIN_CELEBRATION_MS - 500);
    setTimeout(() => { wrap.remove(); style.remove(); }, MIN_CELEBRATION_MS);
  }

  function runMatrixTick() {
    const canvas = makeCanvas();
    const ctx = canvas.getContext('2d');
    canvas.style.background = '#020617';
    const start = performance.now();
    let drops = [];
    let columns = 0;
    let frame = 0;
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      const firing = isCelebrationFiring(start);
      resizeCanvas(canvas, ctx);
      const columnWidth = 14;
      const nextColumns = Math.ceil(window.innerWidth / columnWidth) + 6;
      if (!drops.length || columns !== nextColumns) {
        columns = nextColumns;
        drops = Array.from({ length: columns }, () => Math.random() * -window.innerHeight);
      }
      ctx.fillStyle = 'rgba(2,6,23,.18)';
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.font = '18px monospace';
      drops.forEach((y, i) => {
        const x = i * columnWidth - 28;
        const glyph = Math.random() > .82 ? ['+', '*', '1', '0'][Math.floor(Math.random() * 4)] : (Math.random() > .5 ? '1' : '0');
        ctx.fillStyle = Math.random() > .9 ? '#bbf7d0' : '#22c55e';
        ctx.globalAlpha = 0.55 + Math.random() * 0.45;
        ctx.fillText(glyph, x, y);
        if (Math.random() > .78) ctx.fillText(Math.random() > .5 ? '1' : '0', x, y - 28);
        drops[i] = firing && y > window.innerHeight + 36
          ? Math.random() * -120
          : y + (18 + Math.random() * 8) * delta;
      });
      ctx.globalAlpha = 1;
      if (frame > 70) {
        const elapsed = celebrationElapsed(start);
        const popElapsed = Math.max(0, elapsed - 3000);
        const shadeElapsed = Math.max(0, elapsed - 5000);
        const hasGreenPop = popElapsed > 0;
        const bounce = hasGreenPop ? Math.sin(popElapsed / 150) * 12 : 0;
        const popScale = hasGreenPop ? Math.min(1.12, 0.72 + popElapsed / 520) : 1;
        const textY = window.innerHeight / 2 + bounce;
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = hasGreenPop ? 38 : 28;
        ctx.strokeStyle = 'rgba(34,197,94,.7)';
        ctx.lineWidth = 6;
        const fontSize = Math.max(86, Math.min(160, window.innerWidth * 0.14));
        ctx.font = '900 ' + (fontSize * popScale) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeText('100%', window.innerWidth / 2, textY);
        ctx.fillStyle = hasGreenPop ? '#4ade80' : '#facc15';
        ctx.fillText('100%', window.innerWidth / 2, textY);
        if (hasGreenPop) {
          const labelScale = Math.min(1, popElapsed / 420);
          ctx.globalAlpha = Math.min(1, popElapsed / 320);
          ctx.font = '900 ' + (Math.max(28, Math.min(58, window.innerWidth * 0.05)) * labelScale) + 'px sans-serif';
          ctx.fillStyle = '#bbf7d0';
          ctx.strokeStyle = 'rgba(2,6,23,.85)';
          ctx.lineWidth = 5;
          ctx.strokeText('COMPLETE!', window.innerWidth / 2, textY + fontSize * 0.62);
          ctx.fillText('COMPLETE!', window.innerWidth / 2, textY + fontSize * 0.62);
          ctx.globalAlpha = 1;
        }
        if (shadeElapsed > 0) {
          const shadeProgress = Math.min(1, shadeElapsed / 1600);
          const easedShadeProgress = 1 - Math.pow(1 - shadeProgress, 3);
          drawShades(
            ctx,
            window.innerWidth / 2,
            textY - fontSize * 0.28,
            fontSize * 1.05,
            easedShadeProgress,
            window.innerWidth * 0.55
          );
        }
        ctx.shadowBlur = 0;
      }
      frame++;
      if (firing || drops.some(y => y <= window.innerHeight + 36)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  function runCelebrationBurstLayer(options = {}) {
    const canvas = makeCanvas('activity-ui-burst-layer');
    const ctx = canvas.getContext('2d');
    if (options.zIndex) canvas.style.zIndex = String(options.zIndex);
    const start = performance.now();
    const duration = options.duration || MIN_CELEBRATION_MS;
    const colors = ['#facc15', '#fde68a', '#f59e0b', '#fb7185', '#38bdf8', '#22c55e'];
    let particles = [];
    const addBurst = (x, y, count = 52) => {
      particles.push(...makeBurst(x, y, count, colors, {
        minSpeed: 1.8,
        maxSpeed: 7.2,
        minSize: 2,
        maxSize: 5.8,
        life: 250,
        shapes: ['dot', 'dot', 'star', 'flare']
      }));
    };
    for (let i = 0; i < (options.burstCount || 10); i++) {
      addBurst(window.innerWidth * (0.12 + Math.random() * 0.76), window.innerHeight * (0.14 + Math.random() * 0.52), 42);
    }
    if (options.centralExplosions) {
      addBurst(window.innerWidth / 2, window.innerHeight * 0.46, 90);
      addBurst(window.innerWidth / 2, window.innerHeight * 0.58, 70);
    }
    let lastTime = start;
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      const firing = isCelebrationFiring(start, 0, duration);
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter(p => p.life > 0);
      if (isCelebrationFiring(start, 900, duration) && Math.random() < 0.05 * delta) {
        addBurst(window.innerWidth * (0.1 + Math.random() * 0.8), window.innerHeight * (0.14 + Math.random() * 0.56), 34);
      }
      particles.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.04 * delta;
        p.vx *= Math.pow(0.994, delta);
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        drawSpark(ctx, p);
      });
      ctx.globalAlpha = 1;
      if (firing || hasLiveParticles(particles)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  // ── Mini celebration ─────────────────────────────────
  // A short (~1.5 s) burst of green stars and gold sparks anchored near an
  // element. Much smaller than launchCelebration — used for per-step wins.
  function miniCelebration(element) {
    if (prefersReducedMotion()) return;
    const canvas = makeCanvas('activity-ui-mini');
    const ctx = canvas.getContext('2d');

    // Anchor to the top-centre of the supplied element, or viewport centre.
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight * 0.38;
    if (element) {
      const r = element.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height * 0.25;
    }

    const colors = ['#22c55e', '#4ade80', '#86efac', '#facc15', '#fde68a', '#a3e635'];
    // Two small bursts: one centred, one slightly offset for variety.
    let particles = makeBurst(cx, cy, 22, colors, {
      minSpeed: 2.2, maxSpeed: 7.5,
      minSize: 2, maxSize: 4.5,
      life: 140,
      shapes: ['star', 'star', 'dot', 'flare']
    });
    particles.push(...makeBurst(
      cx + (Math.random() - 0.5) * 50, cy - 12,
      14, colors,
      { minSpeed: 1.6, maxSpeed: 5, minSize: 1.5, maxSize: 3.5, life: 110, shapes: ['star', 'dot'] }
    ));

    let lastTime = performance.now();
    function draw() {
      const delta = celebrationFrameDelta(lastTime);
      lastTime = performance.now();
      resizeCanvas(canvas, ctx);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter(p => p.life > 0);
      particles.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.vy += 0.045 * delta;
        p.life -= delta;
        p.spin += p.spinSpeed * delta;
        ctx.globalAlpha = Math.max(p.life / p.maxLife, 0);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.shape === 'star' ? 9 : 4;
        drawSpark(ctx, p);
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      if (hasLiveParticles(particles)) requestAnimationFrame(draw);
      else canvas.remove();
    }
    draw();
  }

  window.ActivityUI = {
    launchCelebration,
    miniCelebration,
    showToast,
    resetCelebration,
    setScore,
    showGoForGold
  };
})();
