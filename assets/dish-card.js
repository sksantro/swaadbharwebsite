/* A dish on the page: a photo tile, or a menu line when there is no photo. Both carry the
   veg mark and a one-tap Add that turns into − 1 +.
   Shared by the home page, the marketplace and the order panel. */
import { DIETS, PHOTOS, availability, byId } from './catalog.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const dietIcon = diet =>
  `<span class="dt dt-${diet}" role="img" aria-label="${DIETS[diet].label}" title="${DIETS[diet].label}"><i></i></span>`;

export function stepperHTML(dish, qty) {
  const n = esc(dish.name);
  if (!qty) return `<button class="add" type="button" data-inc="${dish.id}" aria-label="Add ${n}"><span>Add</span><b aria-hidden="true">+</b></button>`;
  return `<span class="stp" role="group" aria-label="${n} quantity"><button type="button" data-dec="${dish.id}" aria-label="One less ${n}">−</button>` +
    `<b aria-live="polite">${qty}</b><button type="button" data-inc="${dish.id}" aria-label="One more ${n}">+</button></span>`;
}

const actHTML = (dish, qty) => availability(dish.id) === 'not-today'
  ? '<span class="act"><span class="off">Not today</span></span>' : `<span class="act">${stepperHTML(dish, qty)}</span>`;

const tileHTML = (dish, qty) => `<article class="dc tile${qty ? ' in-order' : ''}" data-id="${dish.id}">
    <div class="ph"><img src="${PHOTOS[dish.id]}" alt="" width="520" height="390" loading="lazy" decoding="async">${actHTML(dish, qty)}</div>
    <h3>${dietIcon(dish.diet)}${esc(dish.name)}</h3>
    ${dish.desc ? `<p>${esc(dish.desc)}</p>` : ''}
  </article>`;

const lineHTML = (dish, qty) => `<article class="dc line${qty ? ' in-order' : ''}" data-id="${dish.id}">
    <h3>${dietIcon(dish.diet)}${esc(dish.name)}</h3><i class="lead" aria-hidden="true"></i>${actHTML(dish, qty)}
    ${dish.desc ? `<p>${esc(dish.desc)}</p>` : ''}
  </article>`;

/** A set of dishes: the photographed ones as tiles, the others as menu lines. */
export function dishesHTML(list, basket) {
  const draw = (l, f) => l.map(d => f(d, basket.qty(d.id))).join('');
  const shot = list.filter(d => PHOTOS[d.id]), named = list.filter(d => !PHOTOS[d.id]);
  return (shot.length ? `<div class="tiles">${draw(shot, tileHTML)}</div>` : '') + (named.length ? `<div class="lines">${draw(named, lineHTML)}</div>` : '');
}

/** The dish hops from where it was tapped into the order button in the header. */
function flyToOrder(button) {
  const to = document.getElementById('hdrOrder'), card = button.closest('.dc');
  if (!to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pic = card.querySelector('img') || (card.closest('.stage')?.querySelector('.od[data-slot="0"] img'));
  if (!pic) return;
  const a = pic.getBoundingClientRect(), z = to.getBoundingClientRect(), w = Math.min(a.width, 220), h = w * a.height / a.width;
  const f = new Image(); f.src = pic.src; f.className = 'flyer'; f.alt = '';
  Object.assign(f.style, { width: `${w}px`, height: `${h}px`, objectFit: pic.closest('.ph') ? 'cover' : 'contain', left: `${a.left + (a.width - w) / 2}px`, top: `${a.top + (a.height - h) / 2}px` });
  document.body.append(f);
  const dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2;
  f.animate([{ transform: 'none' }, { transform: `translate(${dx * .4}px,${dy * .55 - 90}px) scale(.7) rotate(-14deg)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(30deg)`, opacity: .6 }],
    { duration: 720, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.finally(() => f.remove());
  to.animate([{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 360, delay: 640, easing: 'ease-out' });
}

/** Taps on + and −, and keeping every copy of a dish on the page in step with the order. */
export function bindCards(root, basket) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-inc],[data-dec]');
    if (!b) return;
    if (b.dataset.dec) { basket.remove(b.dataset.dec); return; }
    flyToOrder(b); basket.add(b.dataset.inc);
  });
  basket.subscribe(change => {
    root.querySelectorAll(change.id ? `.dc[data-id="${change.id}"]` : '.dc').forEach(card => {
      const act = card.querySelector('.act'), qty = basket.qty(card.dataset.id);
      if (act.querySelector('.off')) return;
      const had = act.contains(document.activeElement) && (document.activeElement.dataset.dec ? 'dec' : 'inc');
      act.innerHTML = stepperHTML(byId(card.dataset.id), qty);
      card.classList.toggle('in-order', !!qty);
      if (had) (act.querySelector(`[data-${had}]`) || act.querySelector('button')).focus({ preventScroll: true });
    });
  });
}
