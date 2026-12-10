(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================
     REVEAL ПРИ СКРОЛЛЕ
     ========================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ==========================================================
     ВЗРЫВ ЭМОДЗИ (общий помощник)
     ========================================================== */
  const BURST_EMOJIS = ['🎵', '🎶', '✨', '🎧', '💿', '⭐'];

  function burst(x, y, amount = 12) {
    if (reduce) return;
    for (let i = 0; i < amount; i++) {
      const el = document.createElement('span');
      el.className = 'burst-emoji';
      el.textContent = BURST_EMOJIS[(Math.random() * BURST_EMOJIS.length) | 0];

      const angle = Math.random() * Math.PI * 2;
      const dist = 40 + Math.random() * 90;

      el.style.left = x + 'px';
      el.style.top  = y + 'px';
      el.style.fontSize = (14 + Math.random() * 14) + 'px';
      el.style.setProperty('--bx', Math.cos(angle) * dist + 'px');
      el.style.setProperty('--by', Math.sin(angle) * dist + 'px');
      el.style.setProperty('--br', (Math.random() * 360 - 180) + 'deg');

      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }
  }

  /* ==========================================================
     ТУМБЛЕР "БЕЗ / С YUNEX"
     ========================================================== */
  const compare = document.getElementById('compare');
  const toggle = document.getElementById('compare-toggle');

  if (compare && toggle) {
    const setState = (on) => {
      compare.classList.toggle('on', on);
      toggle.setAttribute('aria-checked', String(on));
    };

    const flip = () => {
      const on = !compare.classList.contains('on');
      setState(on);

      const r = toggle.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, on ? 16 : 6);
    };

    toggle.addEventListener('click', flip);
    toggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flip();
      }
    });
  }

  /* ==========================================================
     FAQ-АККОРДЕОН
     ========================================================== */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if (!q || !a) return;

    q.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', String(open));
      a.style.maxHeight = open ? a.scrollHeight + 'px' : '0px';
    });
  });

  /* ==========================================================
     СЧЁТЧИКИ
     ========================================================== */
  const counters = document.querySelectorAll('.stat-num');

  function animateCount(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();

    const format = (v) =>
      decimals
        ? v.toFixed(decimals)
        : Math.round(v).toLocaleString('ru-RU');

    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = format(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  /* ==========================================================
     ПАСХАЛКА В ФУТЕРЕ
     ========================================================== */
  const egg = document.getElementById('easter-egg');
  if (egg) {
    egg.addEventListener('mouseenter', () => {
      const r = egg.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 18);
    });
    egg.addEventListener('click', (e) => {
      burst(e.clientX, e.clientY, 24);
    });
  }
})();
