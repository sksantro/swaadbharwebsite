/* Hero slider + food-category preview */
import { HERO_SLIDES, FOOD_CATEGORIES, MESSAGES, waLink } from './config.js';

const INTERVAL = 6000;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function ctaHTML(c) {
  const cls = `btn btn-${c.style || 'light'}`;
  if (c.wa) return `<a class="${cls}" href="${waLink(MESSAGES[c.wa])}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>${esc(c.label)}</a>`;
  if (c.target) return `<a class="${cls}" href="${c.target}">${esc(c.label)}</a>`;
  return `<button class="${cls}" type="button" data-action="${c.action}">${esc(c.label)}</button>`;
}

export function initHero({ reduceMotion }) {
  const hero = document.getElementById('home');
  const wrap = document.getElementById('slides');
  const dots = document.getElementById('dots');

  wrap.innerHTML = HERO_SLIDES.map((s, i) => `
    <div class="slide${i === 0 ? ' on' : ''}" id="slide-${s.id}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${HERO_SLIDES.length}" ${i ? 'aria-hidden="true"' : ''}>
      <div class="slide-img"><picture>
        <source media="(max-width: 767px)" srcset="${s.image.mobile}">
        <img src="${s.image.src}" alt="${esc(s.image.alt)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      </picture></div>
      ${s.image.credit ? `<span class="credit-tag">Photo: ${esc(s.image.credit)}</span>` : ''}
      <div class="slide-copy">
        <span class="slide-eyebrow">${esc(s.eyebrow)}</span>
        ${i === 0 ? `<h1>${esc(s.title)}</h1>` : `<h2>${esc(s.title)}</h2>`}
        <p>${esc(s.text)}</p>
        <div class="slide-ctas">${s.ctas.map(ctaHTML).join('')}</div>
      </div>
    </div>`).join('');

  dots.innerHTML = HERO_SLIDES.map((s, i) =>
    `<button class="dot" type="button" role="tab" aria-selected="${i === 0}" aria-controls="slide-${s.id}" aria-label="Slide ${i + 1}: ${esc(s.eyebrow)}"><i></i></button>`).join('');

  const slides = [...wrap.children], dotEls = [...dots.children];
  let cur = 0, timer = null, started = 0, remaining = INTERVAL;
  const pausers = new Set();
  const autoplay = !reduceMotion;

  function show(n, fromUser) {
    n = (n + slides.length) % slides.length;
    if (n === cur && !fromUser) return;
    slides[cur].classList.remove('on'); slides[cur].setAttribute('aria-hidden', 'true');
    slides[n].classList.add('on'); slides[n].removeAttribute('aria-hidden');
    // restart text/scale animations on the incoming slide
    slides[n].querySelectorAll('.slide-copy > *, .slide-img img').forEach(el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
    dotEls.forEach((d, i) => { d.setAttribute('aria-selected', i === n); const b = d.querySelector('i'); b.style.transition = 'none'; b.style.width = '0'; });
    cur = n; remaining = INTERVAL; schedule();
  }
  function schedule() {
    clearTimeout(timer);
    const d = dotEls[cur].querySelector('i');
    if (!autoplay) { d.style.transition = 'none'; d.style.width = '100%'; return; }
    if (pausers.size) { hero.classList.add('paused'); d.style.transition = 'none'; return; }
    hero.classList.remove('paused');
    // animate progress for the remaining time
    const done = 1 - remaining / INTERVAL;
    d.style.transition = 'none'; d.style.width = (done * 100) + '%'; void d.offsetWidth;
    d.style.transition = `width ${remaining}ms linear`; d.style.width = '100%';
    started = performance.now();
    timer = setTimeout(() => show(cur + 1), remaining);
  }
  function pause(reason) {
    if (pausers.has(reason)) return;
    if (!pausers.size && autoplay) {
      remaining = Math.max(400, remaining - (performance.now() - started));
      const d = dotEls[cur].querySelector('i');
      d.style.width = getComputedStyle(d).width; d.style.transition = 'none';
    }
    pausers.add(reason); clearTimeout(timer); hero.classList.add('paused');
  }
  function resume(reason) { if (!pausers.delete(reason)) return; if (!pausers.size) schedule(); }

  document.getElementById('prev').onclick = () => show(cur - 1, true);
  document.getElementById('next').onclick = () => show(cur + 1, true);
  dotEls.forEach((d, i) => d.onclick = () => show(i, true));
  hero.addEventListener('mouseenter', () => pause('hover'));
  hero.addEventListener('mouseleave', () => resume('hover'));
  hero.addEventListener('focusin', () => pause('focus'));
  hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) resume('focus'); });
  document.addEventListener('visibilitychange', () => document.hidden ? pause('hidden') : resume('hidden'));
  new IntersectionObserver(([e]) => e.isIntersecting ? resume('offscreen') : pause('offscreen'), { threshold: 0.2 }).observe(hero);
  hero.addEventListener('keydown', e => {
    if (e.target.closest('.food-panel')) return;
    if (e.key === 'ArrowRight') { show(cur + 1, true); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { show(cur - 1, true); e.preventDefault(); }
  });
  // swipe on touch screens
  let tx = null;
  wrap.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1), true); tx = null; });

  schedule();
  initFoodPreview({ pause, resume });
}

function initFoodPreview({ pause, resume }) {
  const toggle = document.getElementById('foodToggle');
  const panel = document.getElementById('foodPanel');
  const grid = document.getElementById('foodGrid');
  const detail = document.getElementById('foodDetail');

  grid.innerHTML = FOOD_CATEGORIES.map(c => `
    <button class="fcat" type="button" role="listitem" aria-pressed="false" data-cat="${c.id}">
      <img src="${c.image}" alt="" loading="lazy" width="56" height="56">
      <span><b>${esc(c.label)}</b><small>${esc(c.line)}</small></span>
    </button>`).join('');

  function open(state) {
    const isOpen = state ?? panel.hidden;
    panel.hidden = !isOpen;
    toggle.setAttribute('aria-expanded', isOpen);
    isOpen ? pause('food') : resume('food');
    if (isOpen) grid.querySelector('.fcat').focus({ preventScroll: true });
  }
  toggle.onclick = () => open();
  grid.addEventListener('click', e => {
    const b = e.target.closest('.fcat'); if (!b) return;
    const c = FOOD_CATEGORIES.find(x => x.id === b.dataset.cat);
    grid.querySelectorAll('.fcat').forEach(x => x.setAttribute('aria-pressed', x === b));
    detail.innerHTML = `<p><b>${esc(c.label)}.</b> ${esc(c.line)} Our full menu page is on its way; for now, ask us what's cooking today.</p>
      <a class="btn btn-wa" href="${waLink(c.message)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Ask about ${esc(c.label)}</a>`;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { open(false); toggle.focus(); } });
  document.addEventListener('click', e => { if (!panel.hidden && !e.target.closest('#food') && !e.target.closest('[data-action="open-food"]')) open(false); });

  // anything with data-action="open-food" (nav item, slide CTA) opens this preview
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-action="open-food"]'); if (!t) return;
    e.preventDefault();
    const go = () => open(true);
    if (window.scrollY > 40) { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(go, 450); } else go();
  });
}
