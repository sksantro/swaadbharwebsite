/* Hero slider */
import { HERO_SLIDES, BANNER_SIZE, MESSAGES, waLink } from './config.js';

const INTERVAL = 7000;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function ctaHTML(c) {
  const cls = `btn btn-${c.style || 'light'}`;
  const arrow = c.arrow ? '<svg class="btn-arrow" aria-hidden="true"><use href="#i-arrow"/></svg>' : '';
  if (c.wa) return `<a class="${cls}" href="${waLink(MESSAGES[c.wa])}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>${esc(c.label)}</a>`;
  return `<a class="${cls}" href="${c.target}">${esc(c.label)}${arrow}</a>`;
}

const swoosh = `<svg class="swoosh" viewBox="0 0 120 30" aria-hidden="true"><path d="M4 24 C 30 4, 80 0, 116 18" /></svg>`;

export function initHero({ reduceMotion }) {
  const hero = document.getElementById('home');
  const wrap = document.getElementById('slides');
  const dots = document.getElementById('dots');

  const [BW, BH] = BANNER_SIZE;
  const pct = (v, of) => `${(v / of * 100).toFixed(3)}%`;
  // a real link laid exactly over the button drawn into the banner artwork
  function bannerCta(c) {
    const [x, y, w, h] = c.box;
    const pos = `left:${pct(x, BW)};top:${pct(y, BH)};width:${pct(w, BW)};height:${pct(h, BH)}`;
    const href = c.wa ? waLink(MESSAGES[c.wa]) : (c.target || '#');
    const ext = c.wa ? ' target="_blank" rel="noopener"' : '';
    return `<a class="bn-cta${c.cover ? ' cover' : ''}" href="${href}"${ext} style="${pos}" aria-label="${esc(c.label)}">${c.cover ? `${esc(c.label)} →` : ''}</a>`;
  }
  hero.classList.add('banners');
  document.documentElement.classList.add('hero-banners');

  wrap.innerHTML = HERO_SLIDES.map((s, i) => `
    <div class="slide${i === 0 ? ' on' : ''}${s.banner ? ' is-banner' : ''}" id="slide-${s.id}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${HERO_SLIDES.length}" ${i ? 'aria-hidden="true"' : ''}>
      <div class="slide-img"><div class="bn bn-${s.anchor || 'left'}"><picture>
        <img src="${s.image.src}" alt="${esc(s.image.alt)}" width="${BW}" height="${BH}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      </picture>${s.banner ? bannerCta(s.cta) : ''}</div></div>
      ${s.banner ? (i === 0 ? '<h1 class="sr-only">Swaadbhar Kitchen</h1>' : '') : `<div class="slide-copy">
        ${i === 0 ? '<h1' : '<h2'} class="slide-title"><span class="t1">${esc(s.title)}</span> <span class="t2">${esc(s.accent)}${swoosh}</span>${i === 0 ? '</h1>' : '</h2>'}
        <p>${esc(s.text)}</p>
        <div class="slide-ctas">${s.ctas.map(ctaHTML).join('')}</div>
      </div>`}
    </div>`).join('');

  dots.innerHTML = HERO_SLIDES.map((s, i) =>
    `<button class="dot" type="button" role="tab" aria-selected="${i === 0}" aria-controls="slide-${s.id}" aria-label="Slide ${i + 1}"></button>`).join('');

  const slides = [...wrap.children], dotEls = [...dots.children];
  let cur = 0, timer = null;
  const pausers = new Set();
  const autoplay = !reduceMotion;
  hero.classList.toggle('has-steam', !!HERO_SLIDES[0].steam);

  function show(n) {
    n = (n + slides.length) % slides.length;
    if (n === cur) return;
    const prev = slides[cur];
    prev.classList.remove('on'); prev.classList.add('off'); prev.setAttribute('aria-hidden', 'true');
    setTimeout(() => prev.classList.remove('off'), 1100);
    slides[n].classList.add('on'); slides[n].removeAttribute('aria-hidden');
    dotEls.forEach((d, i) => d.setAttribute('aria-selected', i === n));
    hero.classList.toggle('has-steam', !!HERO_SLIDES[n].steam);
    cur = n; schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (!autoplay || pausers.size) return;
    timer = setTimeout(() => show(cur + 1), INTERVAL);
  }
  const pause = r => { pausers.add(r); clearTimeout(timer); };
  const resume = r => { if (pausers.delete(r) && !pausers.size) schedule(); };

  document.getElementById('prev').onclick = () => show(cur - 1);
  document.getElementById('next').onclick = () => show(cur + 1);
  dotEls.forEach((d, i) => d.onclick = () => show(i));
  hero.addEventListener('mouseenter', () => pause('hover'));
  hero.addEventListener('mouseleave', () => resume('hover'));
  hero.addEventListener('focusin', () => pause('focus'));
  hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) resume('focus'); });
  document.addEventListener('visibilitychange', () => document.hidden ? pause('hidden') : resume('hidden'));
  new IntersectionObserver(([e]) => e.isIntersecting ? resume('offscreen') : pause('offscreen'), { threshold: 0.2 }).observe(hero);
  hero.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { show(cur + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { show(cur - 1); e.preventDefault(); }
  });
  let tx = null;
  wrap.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); tx = null; });

  // gentle parallax on the photo while scrolling past the hero
  if (!reduceMotion) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(scrollY, innerHeight);
        hero.style.setProperty('--par', `${y * 0.18}px`);
        ticking = false;
      });
    }, { passive: true });
  }

  schedule();
}
