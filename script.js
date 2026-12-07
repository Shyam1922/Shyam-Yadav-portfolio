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

  /* ---------- Hero highlight: brighter dots follow the cursor ---------- */
  if (fine) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      hero.classList.add('is-lit');
    });
    hero.addEventListener('pointerleave', () => hero.classList.remove('is-lit'));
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
