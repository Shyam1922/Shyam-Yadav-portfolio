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

  /* ---------- Mobile menu ---------- */
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.querySelectorAll('[data-link]').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setMenu(false); });

  /* ---------- Hide the nav on the intro screen, show it after scrolling ---------- */
  const hero = document.getElementById('top');
  const syncNav = () => {
    const onIntro = window.scrollY < hero.offsetHeight * 0.5;
    nav.classList.toggle('is-hidden', onIntro && !nav.classList.contains('open'));
  };
  syncNav();
  window.addEventListener('scroll', syncNav, { passive: true });
  window.addEventListener('resize', syncNav);

  /* ---------- Space warp: a dot grid that bends toward the cursor like a gravity well ---------- */
  const canvas = document.getElementById('warp');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GAP = 26, R = 1.2;
    let W = 0, H = 0, cols = 0, rows = 0, ox = 0, oy = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / GAP) + 2; rows = Math.ceil(H / GAP) + 2;
      ox = (W - (cols - 1) * GAP) / 2; oy = (H - (rows - 1) * GAP) / 2;
    };
    size();
    window.addEventListener('resize', size);

    // The well eases toward the pointer; with no pointer (phones, idle) it drifts on its own.
    const well = { x: W / 2, y: H / 2, m: 0 };
    let target = null, lastMove = -1e9, started = false;
    const onPointer = (e) => {
      const r = hero.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top }; lastMove = performance.now();
    };
    hero.addEventListener('pointermove', onPointer);
    hero.addEventListener('pointerdown', onPointer);
    hero.addEventListener('pointerleave', () => { target = null; });

    const rgba = (hex, a) => {
      const h = hex.replace('#', '');
      const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    };

    let running = false, visible = true;
    const frame = (t) => {
      if (!visible || document.hidden) { running = false; return; }
      const idle = reduce || !target || t - lastMove > 4000;
      const tt = reduce ? 0 : t; // reduced motion: the well stays put
      const goal = idle
        ? { x: W * (0.5 + 0.3 * Math.sin(tt / 7000)), y: H * (0.5 + 0.22 * Math.sin(tt / 5300 + 1)) }
        : target;
      if (!started || reduce) { well.x = goal.x; well.y = goal.y; started = true; }
      well.x += (goal.x - well.x) * 0.06; well.y += (goal.y - well.y) * 0.06;
      well.m += ((idle || reduce ? 0.75 : 1) - well.m) * (reduce ? 1 : 0.04);

      const cs = getComputedStyle(root);
      const ink = cs.getPropertyValue('--text').trim();
      const acc = cs.getPropertyValue('--accent').trim();
      const rad2 = Math.pow(Math.min(W, H) * 0.28, 2);
      ctx.clearRect(0, 0, W, H);

      // grey dots in one path; dots deep in the well are drawn green and a little larger
      ctx.fillStyle = rgba(ink, 0.2);
      ctx.beginPath();
      const greens = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = ox + i * GAP, y = oy + j * GAP;
          const dx = x - well.x, dy = y - well.y;
          const k = 0.42 * well.m * Math.exp(-(dx * dx + dy * dy) / rad2);
          const px = x - dx * k, py = y - dy * k, g = Math.min(1, k / 0.3);
          if (g > 0.08) { greens.push(px, py, g); continue; }
          ctx.moveTo(px + R, py); ctx.arc(px, py, R, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      for (let n = 0; n < greens.length; n += 3) {
        const g = greens[n + 2];
        ctx.fillStyle = rgba(acc, 0.3 + g * 0.6);
        ctx.beginPath(); ctx.arc(greens[n], greens[n + 1], R + g * 0.8, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(frame);
    };
    const start = () => { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } };
    // Only animate while the intro is on screen and the tab is visible.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', start);
    start();
  }

  /* ---------- Gentle fade-in on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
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

  /* ---------- Highlight the current section in the nav ---------- */
  const links = [...document.querySelectorAll('.nav__links a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => navObs.observe(s));
  }
})();
