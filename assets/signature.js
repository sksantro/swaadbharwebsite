/* Signature dishes: a row of cards that keeps moving by itself. The dishes roll as they travel.
   It rests while someone points at it, touches it, or tabs into it, and it can be swiped. */
import { SIGNATURE, byId } from './catalog.js';
import { dietIcon, esc, stepperHTML } from './dish-card.js';

const SPEED = 38; // px a second

export function initSignature(root, basket) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const row = root.querySelector('.sg-row'), hold = root.querySelector('.sg-hold');
  row.innerHTML = SIGNATURE.map(([id, cut, line]) => {
    const d = byId(id), [a, ...rest] = d.name.split(' ');
    return `<article class="dc sg" data-id="${id}"><img src="/assets/cut/${cut}.webp" alt="" loading="lazy" draggable="false">
      <h3>${rest.length ? `<em>${esc(a)}</em> ${esc(rest.join(' '))}` : `<em>${esc(a)}</em>`}</h3>${dietIcon(d.diet)}
      <p>${esc(d.desc || line || '')}</p><span class="act">${stepperHTML(d, basket.qty(id))}</span></article>`;
  }).join('');

  const rests = new Set(calm ? ['calm'] : []);
  let pos = 0, last = 0, raf = 0, gap = 0;
  const step = () => row.children[1].offsetLeft - row.children[0].offsetLeft;
  // endless: a card that has left one side joins the other
  function wrap() {
    gap = step();
    while (pos >= gap) { row.append(row.firstElementChild); pos -= gap; }
    while (pos < 0) { row.prepend(row.lastElementChild); pos += gap; }
  }
  function roll() {
    const mid = innerWidth / 2;
    for (const c of row.children) {
      const r = c.getBoundingClientRect();
      if (r.right < -200 || r.left > innerWidth + 200) continue;
      const k = (r.left + r.width / 2 - mid) / innerWidth; // -.5 … .5 across the screen
      c.style.setProperty('--roll', k.toFixed(3)); c.style.setProperty('--near', Math.max(0, 1 - Math.abs(k) * 2.4).toFixed(3));
    }
  }
  const set = () => { wrap(); row.style.transform = `translate3d(${-pos}px,0,0)`; roll(); };
  function frame(now) {
    raf = 0; const dt = Math.min((now - last) / 1000, .05); last = now;
    if (vel) { pos -= vel * dt; vel *= Math.pow(.04, dt); if (Math.abs(vel) < 20) vel = 0; }
    else if (glide) { const d = glide * Math.min(1, dt * 7); pos += d; glide -= d; if (Math.abs(glide) < .5) { pos += glide; glide = 0; } }
    else if (!rests.size) pos += SPEED * dt;
    set(); go();
  }
  function go() { if (!raf && !rests.has('away') && !drag && (vel || glide || !rests.size)) { raf = requestAnimationFrame(frame); } }
  const start = () => { if (!raf) last = performance.now(); go(); };
  const rest = (why, on) => { on ? rests.add(why) : rests.delete(why); start(); };

  /* drag and flick */
  let drag = null, vel = 0, glide = 0, moved = false;
  const box = row.parentElement;
  box.addEventListener('pointerdown', e => { if (e.button) return; moved = false; drag = { x: e.clientX, t: performance.now(), v: 0 }; vel = glide = 0; });
  addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x; if (!moved && Math.abs(dx) < 6) return;
    if (!moved) { moved = true; box.classList.add('grab'); }
    const now = performance.now(); drag.v = dx / Math.max(8, now - drag.t) * 1000; drag.x = e.clientX; drag.t = now; pos -= dx; set();
  });
  const drop = e => { if (!drag) return; if (moved && e.type === 'pointerup' && performance.now() - drag.t < 80) vel = Math.max(-1800, Math.min(1800, drag.v)); drag = null; box.classList.remove('grab'); start(); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  box.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true);

  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') rest('hover', true); });
  box.addEventListener('pointerleave', () => rest('hover', false));
  row.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { rest('focus', true); const r = e.target.closest('.sg').getBoundingClientRect(); box.scrollLeft = 0; if (r.left < 0 || r.right > innerWidth) { glide = r.left - (innerWidth - r.width) / 2; start(); } } });
  row.addEventListener('focusout', e => { if (!row.contains(e.relatedTarget)) rest('focus', false); });
  root.querySelectorAll('[data-by]').forEach(b => b.addEventListener('click', () => { glide += b.dataset.by * step(); start(); }));
  hold.hidden = calm;
  hold.addEventListener('click', () => { const off = !rests.has('hold'); rest('hold', off); hold.classList.toggle('is-off', off); hold.setAttribute('aria-label', off ? 'Play the moving dishes' : 'Pause the moving dishes'); });
  document.addEventListener('visibilitychange', () => rest('hidden', document.hidden));
  new IntersectionObserver(([e]) => rest('away', !e.isIntersecting), { rootMargin: '100px' }).observe(root);
  addEventListener('resize', set);
  set(); start();
}
