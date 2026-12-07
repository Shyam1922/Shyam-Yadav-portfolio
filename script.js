(() => {
  const root = document.documentElement;

  /* ---------- Year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Light / dark theme ---------- */
  const themeBtn = document.getElementById('themeBtn');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    if (themeColor) themeColor.content = theme === 'dark' ? '#151514' : '#f6f5f2';
  };
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---------- Dock: icons grow as the cursor gets close (mouse only) ---------- */
  const hero = document.getElementById('top');
  const dock = document.getElementById('dock');
  const items = [...dock.querySelectorAll('.dock__item')];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine && !still) {
    const BASE = 42, MAX = 66, RANGE = 140;
    dock.addEventListener('mousemove', (e) => {
      items.forEach((it) => {
        const r = it.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const t = Math.max(0, 1 - d / RANGE);
        it.style.setProperty('--size', (BASE + (MAX - BASE) * Math.sin(t * Math.PI / 2)).toFixed(1) + 'px');
      });
    });
    dock.addEventListener('mouseleave', () => items.forEach((it) => it.style.removeProperty('--size')));
  }

  /* ---------- Hero background: beams fall and burst on the floor ---------- */
  const beamBox = document.getElementById('beams');
  if (beamBox && !still && beamBox.animate) {
    // x = position across the screen, h = beam length (px), dur/delay in seconds
    const beams = [
      { x: 4, h: 56, dur: 7, delay: 2 }, { x: 12, h: 80, dur: 6, delay: 4 },
      { x: 22, h: 48, dur: 9, delay: 0 }, { x: 33, h: 64, dur: 8, delay: 6, wide: 1 },
      { x: 46, h: 72, dur: 7, delay: 3, wide: 1 }, { x: 58, h: 56, dur: 10, delay: 1 },
      { x: 69, h: 88, dur: 7, delay: 5, wide: 1 }, { x: 80, h: 48, dur: 8, delay: 2 },
      { x: 90, h: 64, dur: 6, delay: 7 }, { x: 97, h: 56, dur: 9, delay: 4, wide: 1 },
    ];
    const rand = (a, b) => a + Math.random() * (b - a);
    let running = true;

    const burst = (x) => {
      const b = document.createElement('div');
      b.className = 'burst';
      b.style.left = x + '%';
      const glow = document.createElement('span');
      glow.className = 'burst__glow';
      b.appendChild(glow);
      glow.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 1200, easing: 'ease-out' });
      for (let i = 0; i < 16; i++) {
        const p = document.createElement('span');
        p.className = 'burst__p';
        b.appendChild(p);
        p.animate([
          { transform: 'translate(0, 0)', opacity: 1 },
          { transform: `translate(${rand(-40, 40)}px, ${rand(-70, -15)}px)`, opacity: 0 },
        ], { duration: rand(500, 1300), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
      }
      beamBox.appendChild(b);
      setTimeout(() => b.remove(), 1500);
    };

    const run = (cfg, el, wait) => {
      cfg.active = true;
      const fall = beamBox.clientHeight + cfg.h;
      const a = el.animate([
        { transform: `translateY(${-cfg.h}px)`, opacity: 1 },
        { transform: `translateY(${fall - cfg.h * 2}px)`, opacity: 1 },
      ], { duration: cfg.dur * 1000, delay: wait * 1000, easing: 'linear' });
      a.onfinish = () => {
        burst(cfg.x);
        cfg.active = false;
        if (running) run(cfg, el, rand(.5, 3));
      };
    };

    beams.forEach((cfg) => {
      const el = document.createElement('div');
      el.className = 'beam';
      el.style.left = cfg.x + '%';
      el.style.height = cfg.h + 'px';
      beamBox.appendChild(el);
      cfg.el = el;
      if (cfg.wide || window.innerWidth > 720) run(cfg, el, cfg.delay);
    });

    // stop starting new falls while the intro is off screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        running = entry.isIntersecting;
        if (!running) return;
        beams.forEach((cfg) => {
          if (!cfg.active && (cfg.wide || window.innerWidth > 720)) run(cfg, cfg.el, rand(0, 2));
        });
      }).observe(hero);
    }
  }

  /* ---------- Gentle fade-in on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  // items that share a parent arrive one after another
  reveals.forEach((el) => {
    const i = [...el.parentElement.children].filter((c) => c.classList.contains('reveal')).indexOf(el);
    if (i > 0) el.style.setProperty('--rd', (i * 0.12).toFixed(2) + 's');
  });
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Mark the section you're in on the dock ---------- */
  const links = [...dock.querySelectorAll('a[data-link]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navObs.observe(s));
  }
})();
