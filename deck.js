const isMobileViewport = window.innerWidth <= 900;

Reveal.initialize({
  view: 'scroll',
  scrollProgress: true,
  scrollSnap: 'mandatory',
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
        const viewport = document.querySelector('.reveal-viewport');
        const snapPoints = Array.from(document.querySelectorAll('.scroll-snap-point'));
        if (viewport && snapPoints[idx]) {
          const top = snapPoints[idx].getBoundingClientRect().top + viewport.scrollTop;
          viewport.scrollTo({ top, behavior: 'smooth' });
        } else if (sections[idx]) {
          sections[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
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
