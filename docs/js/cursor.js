(() => {
  const fine = matchMedia('(pointer: fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduce) return;

  const follower = document.getElementById('cursor-emoji');
  const trailLayer = document.getElementById('trail-layer');
  if (!follower || !trailLayer) return;

  follower.style.display = 'block';

  const NOTES = ['♪', '♫', '✨', '🎵', '🎶', '💫'];

  let mx = innerWidth / 2;
  let my = innerHeight / 2;
  let fx = mx;
  let fy = my;
  let lastSpawn = 0;

  addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;

    const now = performance.now();
    if (now - lastSpawn > 70) {
      lastSpawn = now;
      spawnTrail(mx, my);
    }
  }, { passive: true });

  function spawnTrail(x, y) {
    const el = document.createElement('span');
    el.className = 'trail-emoji';
    el.textContent = NOTES[(Math.random() * NOTES.length) | 0];
    el.style.left = (x + (Math.random() - 0.5) * 16) + 'px';
    el.style.top  = (y + (Math.random() - 0.5) * 16) + 'px';
    el.style.fontSize = (12 + Math.random() * 10) + 'px';
    el.addEventListener('animationend', () => el.remove(), { once: true });
    trailLayer.appendChild(el);
  }

  function loop() {
    fx += (mx - fx) * 0.18;
    fy += (my - fy) * 0.18;
    // эмодзи чуть смещён от острия курсора, чтобы не закрывать его
    follower.style.transform =
      `translate3d(${fx + 16}px, ${fy + 16}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
