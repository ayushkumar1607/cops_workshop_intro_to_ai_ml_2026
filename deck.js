const isMobileViewport = window.innerWidth <= 900;
const urlParams = new URLSearchParams(window.location.search);
const isDeckMode = urlParams.get('mode') === 'deck';

Reveal.initialize({
  view: isDeckMode ? undefined : 'scroll',
  scrollProgress: !isDeckMode,
  scrollSnap: isDeckMode ? undefined : 'mandatory',
  width: isMobileViewport ? window.innerWidth : 1280,
  height: isMobileViewport ? window.innerHeight : 720,
  margin: isMobileViewport ? 0.02 : 0.015,
  minScale: isMobileViewport ? 1 : 0.15,
  maxScale: isMobileViewport ? 1 : 2.0,
  touch: true,
  controls: !isMobileViewport,
  hash: true,
  slideNumber: 'c/t',
  transition: 'slide',
  backgroundTransition: 'fade',
  autoAnimateDuration: 0.65,
  plugins: [ RevealNotes ]
});

/* Scroll / Deck Mode Toggle */
(function initModeToggle() {
  const modeBtn = document.getElementById('mode-toggle');
  if (!modeBtn) return;
  modeBtn.textContent = isDeckMode ? '📜 Scroll' : '🎞 Deck';
  modeBtn.title = isDeckMode ? 'Switch to Scroll View' : 'Switch to Presenter Deck Mode (supports S for notes)';
  modeBtn.addEventListener('click', () => {
    const nextUrl = new URL(window.location.href);
    if (isDeckMode) nextUrl.searchParams.delete('mode');
    else nextUrl.searchParams.set('mode', 'deck');
    window.location.href = nextUrl.toString();
  });
})();

/* Fullscreen Toggle (Esc exits fullscreen) */
(function initFullscreenToggle() {
  const fsBtn = document.getElementById('fs-toggle');
  if (!fsBtn) return;

  function syncLabel() {
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    fsBtn.textContent = isFs ? '✕ Exit' : '⛶ Full';
    fsBtn.title = isFs ? 'Exit Fullscreen (Esc)' : 'Enter Fullscreen';
  }

  fsBtn.addEventListener('click', async () => {
    const docEl = document.documentElement;
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    try {
      if (!isFs) {
        if (docEl.requestFullscreen) await docEl.requestFullscreen();
        else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    } catch (_) {}
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (document.fullscreenElement || document.webkitFullscreenElement)) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    syncLabel();
    setTimeout(() => Reveal.layout(), 150);
  });
  document.addEventListener('webkitfullscreenchange', syncLabel);
  syncLabel();
})();

/* Slide Jump Menu (inspired by Deck Foundry) */
(function initJumpMenu() {
  const trigger = document.getElementById('jump-trigger');
  const menu = document.getElementById('jump-menu');
  if (!trigger || !menu) return;

  const sections = Array.from(document.querySelectorAll('.reveal .slides > section'));

  function buildItems() {
    menu.innerHTML = '';
    sections.forEach((sec, idx) => {
      const title = sec.getAttribute('data-title') || `Slide ${idx + 1}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jump-item';
      btn.dataset.index = String(idx);
      btn.innerHTML = `<span class="jump-num">${String(idx + 1).padStart(2, '0')}</span><span>${title}</span>`;
      btn.addEventListener('click', () => {
        if (isDeckMode) {
          Reveal.slide(idx);
        } else {
          const viewport = document.querySelector('.reveal-viewport');
          const snapPoints = Array.from(document.querySelectorAll('.scroll-snap-point'));
          if (viewport && snapPoints[idx]) {
            const top = snapPoints[idx].getBoundingClientRect().top + viewport.scrollTop;
            viewport.scrollTo({ top, behavior: 'smooth' });
          } else if (sections[idx]) {
            sections[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
        menu.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      });
      menu.appendChild(btn);
    });
  }

  function syncCounter() {
    const idx = Reveal.getIndices().h;
    const total = Reveal.getTotalSlides();
    trigger.textContent = `${idx + 1} / ${total} ▾`;
    menu.querySelectorAll('.jump-item').forEach((item, i) => {
      item.classList.toggle('is-active', i === idx);
    });
  }

  buildItems();
  Reveal.on('ready', syncCounter);
  Reveal.on('slidechanged', syncCounter);

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = menu.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && e.target !== trigger) {
      menu.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
  });
})();

/* Interactive Demo 1: Slide 16 Overfitting vs Underfitting Switcher */
(function initFitDemo() {
  const btns = Array.from(document.querySelectorAll('.fit-btn'));
  const cards = [
    document.getElementById('fit-card-0'),
    document.getElementById('fit-card-1'),
    document.getElementById('fit-card-2')
  ];
  const readout = document.getElementById('fit-status');
  if (!btns.length || !readout) return;

  const states = [
    'Train Error: High · Test Error: High (Too simple)',
    'Train Error: Low · Test Error: Low (Just right!)',
    'Train Error: ~0 · Test Error: High (Memorized noise)'
  ];

  btns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      btns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      cards.forEach((c, i) => c && c.classList.toggle('fit-highlight', i === idx));
      readout.textContent = states[idx];
    });
  });
})();

/* Interactive Demo 2: Slide 19 Linear Regression Sliders */
(function initLinearRegDemo() {
  const t0Input = document.getElementById('lr-theta0');
  const t1Input = document.getElementById('lr-theta1');
  const t0Val = document.getElementById('lr-theta0-val');
  const t1Val = document.getElementById('lr-theta1-val');
  const mseEl = document.getElementById('lr-mse-val');
  const line = document.getElementById('lr-live-line');
  if (!t0Input || !t1Input || !line) return;

  const data = [
    [2104, 400], [1600, 330], [2400, 369], [1416, 232], [3000, 540]
  ];

  function update() {
    const t0 = parseFloat(t0Input.value);
    const t1 = parseFloat(t1Input.value);
    t0Val.textContent = t0.toFixed(0);
    t1Val.textContent = t1.toFixed(2);

    // Map area [500..3500] -> SVG x [45..340], price [100..750] -> SVG y [215..25]
    const yAt500 = t0 + t1 * 500;
    const yAt3400 = t0 + t1 * 3400;
    const toSvgY = (p) => Math.max(20, Math.min(215, 215 - ((p - 100) / 650) * 190));

    line.setAttribute('x1', '45');
    line.setAttribute('y1', toSvgY(yAt500).toFixed(1));
    line.setAttribute('x2', '330');
    line.setAttribute('y2', toSvgY(yAt3400).toFixed(1));

    const mse = data.reduce((sum, [x, y]) => {
      const err = (t0 + t1 * x) - y;
      return sum + err * err;
    }, 0) / (2 * data.length);
    mseEl.textContent = mse.toFixed(0);
  }

  t0Input.addEventListener('input', update);
  t1Input.addEventListener('input', update);
  update();
})();

/* Interactive Demo 3: Slide 23 Logistic Regression Hours Studied Slider */
(function initLogisticDemo() {
  const slider = document.getElementById('logreg-hours');
  const hrsVal = document.getElementById('logreg-hours-val');
  const probVal = document.getElementById('logreg-prob');
  const predVal = document.getElementById('logreg-pred');
  const dot = document.getElementById('logreg-dot');
  if (!slider || !dot) return;

  function update() {
    const hrs = parseFloat(slider.value);
    const z = 0.25 * (hrs - 26);
    const p = 1 / (1 + Math.exp(-z));
    hrsVal.textContent = `${hrs}h`;
    probVal.textContent = p.toFixed(2);
    const pass = p >= 0.5;
    predVal.textContent = pass ? 'PASS (1)' : 'FAIL (0)';
    predVal.style.color = pass ? '#10b981' : '#ef4444';

    const svgX = 58 + (hrs / 50) * 202;
    const svgY = 195 - p * 137;
    dot.setAttribute('cx', svgX.toFixed(1));
    dot.setAttribute('cy', svgY.toFixed(1));
    dot.setAttribute('fill', pass ? '#10b981' : '#ef4444');
  }

  slider.addEventListener('input', update);
  update();
})();
