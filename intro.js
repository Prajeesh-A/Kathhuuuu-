(() => {
  const canvas = document.getElementById('hearts');
  const ctx = canvas.getContext('2d');
  const button = document.getElementById('open');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w = 0, h = 0, dpr = 1;
  const hearts = [];
  const bursts = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawHeart(x, y, size, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(size / 16, size / 16);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.bezierCurveTo(-1, 3, -8, -1, -8, -5);
    ctx.bezierCurveTo(-8, -9, -3, -10, 0, -6);
    ctx.bezierCurveTo(3, -10, 8, -9, 8, -5);
    ctx.bezierCurveTo(8, -1, 1, 3, 0, 5);
    ctx.fill();
    ctx.restore();
  }

  const COLORS = ['#ff8fab', '#ff5c8a', '#e05780', '#ffc2d1', '#f6ece8'];

  function spawnFloating(initial) {
    const depth = Math.random();
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 30,
      size: 6 + depth * 22,
      speed: 0.15 + depth * 0.55,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.004 + Math.random() * 0.01,
      rot: (Math.random() - 0.5) * 0.6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 0.12 + depth * 0.4,
    };
  }

  function seed() {
    hearts.length = 0;
    const count = Math.round(Math.max(24, Math.min(70, (w * h) / 22000)));
    for (let i = 0; i < count; i++) hearts.push(spawnFloating(true));
  }

  function burst(cx, cy) {
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 2 + Math.random() * 7;
      bursts.push({
        x: cx, y: cy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 2,
        size: 8 + Math.random() * 18,
        rot: (Math.random() - 0.5) * 1.2,
        vr: (Math.random() - 0.5) * 0.1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
      });
    }
  }

  // A small handful of hearts that float up from wherever she taps.
  function tapHearts(x, y) {
    for (let i = 0; i < 9; i++) {
      bursts.push({
        float: true,
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(1.2 + Math.random() * 2.2),
        size: 10 + Math.random() * 16,
        rot: (Math.random() - 0.5) * 0.5,
        vr: (Math.random() - 0.5) * 0.03,
        sway: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
        fade: 0.008 + Math.random() * 0.007,
      });
    }
  }

  window.addEventListener('pointerdown', (e) => {
    if (leaving || button.contains(e.target)) return;
    tapHearts(e.clientX, e.clientY);
  }, { passive: true });

  function frame() {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < hearts.length; i++) {
      const p = hearts[i];
      if (!reduceMotion) {
        p.y -= p.speed;
        p.sway += p.swaySpeed;
      }
      const x = p.x + Math.sin(p.sway) * 18;
      drawHeart(x, p.y, p.size, p.rot + Math.sin(p.sway) * 0.15, p.color, p.alpha);
      if (p.y < -40) hearts[i] = spawnFloating(false);
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      if (b.float) {
        b.sway += 0.06;
        b.x += Math.sin(b.sway) * 0.5;
        b.vy *= 0.995;
      } else {
        b.vy += 0.08;
      }
      b.vx *= 0.985;
      b.rot += b.vr;
      b.life -= b.fade || 0.012;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      drawHeart(b.x, b.y, b.size, b.rot, b.color, b.life);
    }

    requestAnimationFrame(frame);
  }

  let leaving = false;
  button.addEventListener('click', () => {
    if (leaving) return;
    leaving = true;
    const r = button.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    document.body.classList.add('leaving');
    setTimeout(() => { window.location.href = 'portrait.html'; }, reduceMotion ? 200 : 2200);
  });

  window.addEventListener('resize', () => { resize(); seed(); });
  resize();
  seed();
  requestAnimationFrame(frame);
})();
