/* Dish cards: photo, name, veg mark and a one-tap Add that turns into − 1 +.
   Shared by the home page, the marketplace and the order panel. */
import { AISLES, DIETS, PHOTOS, availability, byId, sectionOf } from './catalog.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const dietIcon = diet =>
  `<span class="dt dt-${diet}" role="img" aria-label="${DIETS[diet].label}" title="${DIETS[diet].label}"><i></i></span>`;

export function stepperHTML(dish, qty) {
  const n = esc(dish.name);
  if (!qty) return `<button class="add" type="button" data-inc="${dish.id}" aria-label="Add ${n}">Add <b aria-hidden="true">+</b></button>`;
  return `<span class="stp" role="group" aria-label="${n} quantity"><button type="button" data-dec="${dish.id}" aria-label="One less ${n}">−</button>` +
    `<b aria-live="polite">${qty}</b><button type="button" data-inc="${dish.id}" aria-label="One more ${n}">+</button></span>`;
}

function mediaHTML(dish) {
  const src = PHOTOS[dish.id];
  return src
    ? `<img src="${src}" alt="" width="520" height="390" loading="lazy" decoding="async">`
    : `<span class="plate" aria-hidden="true"><span>${dish.icon}</span></span>`;
}

export function cardHTML(dish, qty) {
  const off = availability(dish.id) === 'not-today';
  return `<article class="dc${qty ? ' in-order' : ''}${off ? ' is-off' : ''}" data-id="${dish.id}">
    <div class="dc-ph tint-${sectionOf(dish.section).tint}">${mediaHTML(dish)}</div>
    <div class="dc-b">
      <h3>${dietIcon(dish.diet)}<span>${esc(dish.name)}</span></h3>
      ${dish.desc ? `<p>${esc(dish.desc)}</p>` : ''}
      <div class="act">${off ? '<span class="off">Not today</span>' : stepperHTML(dish, qty)}</div>
    </div>
  </article>`;
}

/** Round category pictures. As links (home page) or as filter buttons (marketplace). */
export function aisleRailHTML({ link = false, all = false } = {}) {
  const item = (id, label, inner) => link
    ? `<a class="ais" href="/marketplace/?cat=${id}">${inner}<span>${esc(label)}</span></a>`
    : `<button class="ais" type="button" data-cat="${id}" aria-pressed="false">${inner}<span>${esc(label)}</span></button>`;
  const pic = a => a.photo ? `<i><img src="${a.photo}" alt="" width="76" height="76" decoding="async"></i>` : `<i class="em" aria-hidden="true">${a.icon}</i>`;
  return (all ? item('all', 'Everything', '<i class="em" aria-hidden="true">🍽️</i>') : '') + AISLES.map(a => item(a.id, a.label, pic(a))).join('');
}

/** Taps on + and −, and keeping every copy of a dish on the page in step with the order. */
export function bindCards(root, basket) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-inc],[data-dec]');
    if (!b) return;
    b.dataset.dec ? basket.remove(b.dataset.dec) : basket.add(b.dataset.inc);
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
