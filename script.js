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
  let themeChange = null;
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (document.startViewTransition && !still) {
      // the new theme spreads out from the button in a circle
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      root.classList.add('theme-switching');
      const change = document.startViewTransition(() => applyTheme(next));
      const mine = themeChange = change;
      change.finished.finally(() => { if (mine === themeChange) root.classList.remove('theme-switching'); });
      change.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {}); // skipped (e.g. hidden tab): the theme still changes
    } else {
      applyTheme(next);
    }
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

  /* ---------- Résumé pop-up: drawn with PDF.js so it looks the same on every device ---------- */
  const cv = document.getElementById('cv');
  if (cv && typeof cv.showModal === 'function') {
    const view = document.getElementById('cvView');
    const pdf = 'Shyam-Yadav-Resume.pdf?v=4';
    const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
    let ready = null, lastW = 0, job = 0;

    // PDF.js is only downloaded the first time someone opens the résumé
    const load = async () => {
      const lib = await import(PDFJS + 'pdf.min.mjs');
      lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
      return { lib, doc: await lib.getDocument(pdf).promise };
    };

    const status = (html) => {
      const p = document.createElement('p');
      p.className = 'cv__status';
      p.innerHTML = html;
      view.replaceChildren(p);
    };

    const render = async () => {
      const w = Math.min(view.clientWidth - 2 * parseFloat(getComputedStyle(view).paddingLeft), 820);
      if (w <= 0 || Math.abs(w - lastW) < 2) return;
      lastW = w;
      const mine = ++job;
      try {
        if (!ready) { status('Loading résumé…'); ready = load(); }
        const { lib, doc } = await ready;
        const out = document.createDocumentFragment();
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          const scale = w / page.getViewport({ scale: 1 }).width;
          const vp = page.getViewport({ scale });
          // extra detail on small screens so the page stays sharp when pinch-zoomed
          const dpr = Math.min((window.devicePixelRatio || 1) * (w < 600 ? 2 : 1), 4);

          const box = document.createElement('div');
          box.className = 'cv__page';
          box.style.width = vp.width + 'px';
          box.style.height = vp.height + 'px';
          box.style.setProperty('--scale-factor', scale);

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(vp.width * dpr);
          canvas.height = Math.floor(vp.height * dpr);
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp, transform: [dpr, 0, 0, dpr, 0, 0] }).promise;

          // invisible text on top, so it can be selected and copied
          const text = document.createElement('div');
          text.className = 'textLayer';
          await new lib.TextLayer({ textContentSource: page.streamTextContent(), container: text, viewport: vp }).render();

          box.append(canvas, text);
          // clickable links (GitHub, live demos, email)
          for (const a of await page.getAnnotations()) {
            if (a.subtype !== 'Link' || !a.url) continue;
            const [x1, y1, x2, y2] = lib.Util.normalizeRect(vp.convertToViewportRectangle(a.rect));
            const link = document.createElement('a');
            link.className = 'cv__link';
            link.href = a.url;
            if (!a.url.startsWith('mailto:')) { link.target = '_blank'; link.rel = 'noopener'; }
            link.setAttribute('aria-label', a.url.replace(/^(https?:\/\/|mailto:)/, ''));
            Object.assign(link.style, { left: x1 + 'px', top: y1 + 'px', width: (x2 - x1) + 'px', height: (y2 - y1) + 'px' });
            box.appendChild(link);
          }
          out.appendChild(box);
        }
        if (mine === job) view.replaceChildren(out);
      } catch (err) {
        ready = null; lastW = 0;
        status('The résumé couldn’t be shown here. <a class="link" href="' + pdf + '" target="_blank" rel="noopener">Open the PDF ↗</a>');
      }
    };

    let resizeTimer;
    window.addEventListener('resize', () => {
      if (!cv.open) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(render, 200);
    });

    document.querySelectorAll('a[data-resume]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;  // let "open in new tab" work
      e.preventDefault();
      cv.showModal();
      render();
    }));
    document.getElementById('cvClose').addEventListener('click', () => cv.close());
    cv.addEventListener('click', (e) => { if (e.target === cv) cv.close(); });
  }

  /* ---------- Own scrollbar, so the arrow pointer stays the same over it (mouse only) ---------- */
  const addBar = (scroller, host, content) => {
    const bar = document.createElement('div');
    const thumb = document.createElement('div');
    bar.className = 'bar';
    bar.setAttribute('aria-hidden', 'true');
    thumb.className = 'bar__thumb';
    bar.appendChild(thumb);
    host.appendChild(bar);
    scroller.classList.add('has-bar');

    let size = 0, grab = 0;
    const room = () => scroller.scrollHeight - scroller.clientHeight; // how far the content can scroll
    const draw = () => {
      const seen = scroller.clientHeight;
      bar.hidden = room() < 2;
      if (bar.hidden) return;
      if (scroller !== root) { bar.style.top = scroller.offsetTop + 'px'; bar.style.height = seen + 'px'; }
      size = Math.max(40, seen * seen / scroller.scrollHeight);
      thumb.style.height = size + 'px';
      thumb.style.transform = `translateY(${scroller.scrollTop / room() * (seen - size)}px)`;
    };
    const dragTo = (y) => scroller.scrollTo({
      top: (y - bar.getBoundingClientRect().top - grab) / (scroller.clientHeight - size) * room(),
      behavior: 'instant',
    });

    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); // don't select text while dragging
      const t = thumb.getBoundingClientRect();
      const onThumb = e.clientY >= t.top && e.clientY <= t.bottom;
      grab = onThumb ? e.clientY - t.top : size / 2; // a click on the track jumps there
      bar.setPointerCapture(e.pointerId);
      bar.classList.add('is-dragging');
      if (!onThumb) dragTo(e.clientY);
    });
    bar.addEventListener('pointermove', (e) => { if (bar.classList.contains('is-dragging')) dragTo(e.clientY); });
    bar.addEventListener('lostpointercapture', () => bar.classList.remove('is-dragging'));
    (scroller === root ? window : scroller).addEventListener('scroll', draw, { passive: true });
    window.addEventListener('resize', draw);
    const sizes = new ResizeObserver(draw);
    sizes.observe(scroller);
    if (content) sizes.observe(content);
    else new MutationObserver(draw).observe(scroller, { childList: true });
    draw();
  };
  if (fine && 'ResizeObserver' in window) {
    addBar(root, document.body, document.body);
    if (cv) addBar(document.getElementById('cvView'), cv.querySelector('.cv__panel'));
  }

  /* ---------- Keep the green arrow right up to the window edge (see .at-edge in styles.css) ---------- */
  if (fine) {
    const arrow = document.createElement('div');
    arrow.className = 'edge-cur';
    arrow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(arrow);
    let x = -1, y = -1;
    const update = () => {
      // the pointer image reaches 25px right of and below its tip, and 7px left of and above it
      const near = x >= 0 && (x > window.innerWidth - 30 || y > window.innerHeight - 30 || x < 10 || y < 10);
      const el = near && document.elementFromPoint(x, y);
      const on = !!el && !el.closest('.textLayer span'); // résumé text keeps its text cursor
      root.classList.toggle('at-edge', on);
      if (!on) return;
      // an open pop-up covers everything else, so the arrow has to be inside it
      const home = document.querySelector('dialog[open]') || document.body;
      if (arrow.parentNode !== home) home.appendChild(arrow);
      const zoom = !!el.closest('.shot__link');
      arrow.classList.toggle('is-zoom', zoom);
      arrow.classList.toggle('is-link', !zoom && !!el.closest('a, button, summary'));
      arrow.style.transform = `translate(${x}px, ${y}px)`;
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      x = e.clientX; y = e.clientY;
      update();
    }, { passive: true });
    window.addEventListener('scroll', update, { passive: true }); // what's under a resting mouse can change
    root.addEventListener('mouseleave', () => { x = -1; update(); });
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
