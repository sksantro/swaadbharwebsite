/* The moving banner. Dishes sit on a slowly turning Konark wheel; every few seconds the next one
   swings off the rim to the middle and the last one takes its place on the rim.
   Used in full on the home page and in a small form on the marketplace.
   What it shows comes from SCENES in config.js. */
import { SCENES } from './config.js';
import { byId } from './catalog.js';
import { esc, stepperHTML } from './dish-card.js';
import { createSteam } from './steam.js';
import { createGarnish } from './garnish.js';

const HOLD = 5200;

/* the wheel of the Sun Temple at Konark, drawn in line */
function wheelSVG() {
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');
  return `<svg class="wheel" viewBox="-500 -500 1000 1000" aria-hidden="true"><g fill="none" stroke="currentColor">
    <circle r="488" stroke-width="3"/><circle r="462" stroke-width="1.5"/><circle r="398" stroke-width="1.5"/><circle r="388" stroke-width="3"/><circle r="120" stroke-width="3"/><circle r="92" stroke-width="1.5"/>
    ${ring(48, a => `<path d="M-14-404Q0-452 14-404" stroke-width="2" transform="rotate(${a})"/><circle cy="-446" r="3.5" fill="currentColor" stroke="none" transform="rotate(${a + 3.75})"/>`)}
    ${ring(8, a => `<g transform="rotate(${a})"><path d="M-9-122C-30-200-26-300-10-386M9-122C30-200 26-300 10-386" stroke-width="2.5"/><path d="M0-206 24-250 0-294-24-250Z" stroke-width="2"/><circle cy="-250" r="9" stroke-width="2"/></g>`)}
    ${ring(8, a => `<path d="M0-122V-386" stroke-width="2" stroke-dasharray="2 11" stroke-linecap="round" transform="rotate(${a + 22.5})"/>`)}
  </g></svg>`;
}

export function initStage(root, { basket, onScene } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => root.querySelector(s);
  const orbit = $('.orbit'), copy = $('.st-copy'), picks = $('.st-picks'), hold = $('.st-hold');
  const n = SCENES.length;

  orbit.innerHTML = `<div class="disc">${wheelSVG()}</div>` + SCENES.map((s, i) =>
    `<button class="od" type="button" data-go="${i}" aria-label="Show ${esc(byId(s.dish).name)}"><span><img src="/assets/cut/${s.cut}.webp" alt="" draggable="false" ${i ? '' : 'fetchpriority="high"'}></span></button>`).join('') +
    '<canvas class="steam-c" width="260" height="320" aria-hidden="true"></canvas>';
  const dishes = [...orbit.querySelectorAll('.od')];
  if (picks) picks.innerHTML = SCENES.map((s, i) => `<button type="button" data-go="${i}"><i></i>${esc(byId(s.dish).name)}</button>`).join('');

  const steam = createSteam($('.steam-c'));
  const garnishCanvas = $('.garnish'), garnish = !calm && garnishCanvas ? createGarnish(garnishCanvas) : null;

  let cur = -1, timer = 0, began = 0, left = HOLD, stopped = calm;
  const holds = new Set();
  const lines = t => t.split('|').map((l, i) => `<span class="ln"><span style="--i:${i}">${esc(l)}</span></span>`).join(' ');

  function show(i, first) {
    i = (i + n) % n; if (i === cur) return;
    cur = i;
    const s = SCENES[i], dish = byId(s.dish);
    dishes.forEach((d, k) => { d.dataset.slot = (k - i + n) % n; });
    root.classList.toggle('hot', !!s.hot);
    if (copy) {
      copy.innerHTML = `<p class="st-title">${lines(s.title)}</p><p class="st-text">${esc(s.text)}</p>
        <div class="st-acts dc" data-id="${dish.id}"><span class="act">${stepperHTML(dish, basket.qty(dish.id))}</span><a class="btn st-menu" href="/marketplace/">See the full menu<svg class="btn-arrow" aria-hidden="true"><use href="#i-arrow"/></svg></a></div>`;
    }
    onScene?.(s, dish);
    picks?.querySelectorAll('button').forEach((b, k) => { k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    if (garnish && !first) setTimeout(() => {
      const o = orbit.getBoundingClientRect(), g = garnishCanvas.getBoundingClientRect();
      garnish.toss(s.garnish, o.left - g.left + o.width / 2, o.top - g.top + o.height * .5);
    }, 620);
    left = HOLD; play();
  }

  /* one clock for the change, the progress bar, the steam and the garnish */
  function play() {
    clearTimeout(timer);
    const run = !stopped && !holds.size, seen = !holds.has('away') && !holds.has('hidden') && !calm && !stopped;
    root.classList.toggle('paused', !run); root.classList.toggle('still', !seen);
    steam.run(seen); garnish?.run(seen);
    if (run) { began = performance.now(); timer = setTimeout(() => show(cur + 1), left); }
  }
  const pause = why => { if (!holds.size && !stopped) left = Math.max(600, left - (performance.now() - began)); holds.add(why); play(); };
  const resume = why => { if (holds.delete(why)) play(); };

  root.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) show(+b.dataset.go); });
  const acts = $('.st-body') || root; // resting on the words or buttons holds the scene
  acts.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pause('hover'); });
  acts.addEventListener('pointerleave', () => resume('hover'));
  root.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) pause('focus'); });
  root.addEventListener('focusout', e => { if (!root.contains(e.relatedTarget)) resume('focus'); });
  document.addEventListener('visibilitychange', () => document.hidden ? pause('hidden') : resume('hidden'));
  new IntersectionObserver(([e]) => e.isIntersecting ? resume('away') : pause('away'), { threshold: .1 }).observe(root);
  if (hold) {
    const label = () => { hold.setAttribute('aria-label', stopped ? 'Play the animation' : 'Pause the animation'); hold.classList.toggle('is-off', stopped); };
    hold.hidden = calm; label();
    hold.addEventListener('click', () => { stopped = !stopped; if (stopped) left = HOLD; holds.delete('focus'); label(); play(); });
  }
  // swipe
  let sx = null;
  root.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
  // the table leans towards the pointer
  if (!calm && matchMedia('(hover:hover)').matches) root.addEventListener('pointermove', e => {
    const r = root.getBoundingClientRect();
    root.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    root.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
  show(0, true);
}
