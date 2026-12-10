(() => {
  const canvas = document.getElementById('bg-particles');
  if (!canvas) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const ctx = canvas.getContext('2d');
  const EMOJIS = ['🎵', '🎧', '✨', '💿', '🎶', '🔓', '🎼'];
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  let W = 0;
  let H = 0;
  const particles = [];
  const mouse = { x: -9999, y: -9999 };

  const count = () => (innerWidth < 640 ? 10 : 18);

  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width  = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function spawn() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      size: 14 + Math.random() * 18,
      speed: 0.15 + Math.random() * 0.35,
      sway: 0.3 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      rot: (Math.random() - 0.5) * 0.6,
      angle: Math.random() * Math.PI * 2,
      alpha: 0.08 + Math.random() * 0.14,
      emoji: EMOJIS[(Math.random() * EMOJIS.length) | 0],
    };
  }

  function init() {
    particles.length = 0;
    for (let i = 0, n = count(); i < n; i++) particles.push(spawn());
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    for (const p of particles) {
      p.phase += 0.008;
      p.y -= p.speed;
      p.x += Math.sin(p.phase) * p.sway * 0.6;
      p.angle += p.rot * 0.01;

      // отталкивание от курсора
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 130 * 130) {
        const d = Math.sqrt(d2) || 1;
        const f = ((130 - d) / 130) * 1.6;
        p.x += (dx / d) * f;
        p.y += (dy / d) * f;
      }

      if (p.y < -60) { p.y = H + 60; p.x = Math.random() * W; }
      if (p.x < -80) p.x = W + 80;
      if (p.x > W + 80) p.x = -80;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.font = `${p.size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.emoji, 0, 0);
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  addEventListener('resize', () => { resize(); init(); });
  addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });
  addEventListener('pointerleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  resize();
  init();
  requestAnimationFrame(tick);
})();
