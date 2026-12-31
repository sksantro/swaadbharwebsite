/* A dish on the page: a card in its chapter's colour with the food breaking out of the frame, or a
   covered handi when there is no picture yet. Tap the food or Add; Add turns into − 1 +.
   Shared by the home page, the marketplace and the order panel. */
import { DIETS, availability, byId, cutSrc } from './catalog.js';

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

/* a brass handi with its lid on, for dishes that have no picture yet */
const POT = `<svg class="pot" viewBox="0 0 240 190" aria-hidden="true"><defs>
  <linearGradient id="br" x1="0" x2="1"><stop stop-color="#6B3A12"/><stop offset=".22" stop-color="#E8B057"/><stop offset=".4" stop-color="#B9752A"/><stop offset=".72" stop-color="#8A4C17"/><stop offset=".9" stop-color="#D99A45"/><stop offset="1" stop-color="#5E300D"/></linearGradient></defs>
  <path d="M22 96C22 160 62 184 120 184s98-24 98-88Z" fill="url(#br)"/><path d="M30 124c30 14 150 14 180 0M42 146c34 13 122 13 156 0" fill="none" stroke="#5E300D" stroke-opacity=".5" stroke-width="2"/>
  <ellipse cx="120" cy="96" rx="106" ry="20" fill="#5E300D"/><ellipse cx="120" cy="95" rx="96" ry="15" fill="#2A0A0E"/>
  <g class="lid"><path d="M18 92C24 52 66 32 120 32s96 20 102 60c-30 19-174 19-204 0Z" fill="url(#br)"/><path d="M36 74c36 14 132 14 168 0M62 52c28 9 88 9 116 0" fill="none" stroke="#5E300D" stroke-opacity=".5" stroke-width="2"/><path d="M112 32c-2-8-8-8-8-16a16 14 0 0 1 32 0c0 8-6 8-8 16Z" fill="url(#br)"/></g></svg>`;

const cardHTML = (dish, qty) => {
  const src = cutSrc(dish.id), [a, ...rest] = dish.name.split(' '), off = availability(dish.id) === 'not-today';
  return `<article class="dc cd${src ? '' : ' covered'}${qty ? ' in-order' : ''}" data-id="${dish.id}">
    <div class="cd-pic"${off ? '' : ` data-inc="${dish.id}"`} aria-hidden="true">${src ? `<img src="${src}" alt="" loading="lazy" decoding="async" draggable="false">` : POT}</div>
    <h3><em>${esc(a)}</em> ${esc(rest.join(' '))}</h3>${dish.desc ? `<p>${esc(dish.desc)}</p>` : ''}
    <div class="cd-foot">${actHTML(dish, qty)}${dietIcon(dish.diet)}</div>
  </article>`;
};

/** A set of dishes, the pictured ones first. */
export function dishesHTML(list, basket) {
  const shot = [...list.filter(d => cutSrc(d.id)), ...list.filter(d => !cutSrc(d.id))];
  return `<div class="cards${list.length < 4 ? ' few' : cutSrc(shot[0].id) ? ' lead' : ''}">${shot.map(d => cardHTML(d, basket.qty(d.id))).join('')}</div>`;
}

/** The dish hops from its card onto the thali at the bottom of the screen (or into the header button). */
function flyToOrder(card) {
  const plate = document.querySelector('.eb-bar:not([hidden]) .thali'), to = plate || document.getElementById('hdrOrder');
  if (!to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pic = card.querySelector('img') || card.querySelector('.pot') || (card.closest('.stage')?.querySelector('.od[data-slot="0"] img'));
  if (!pic) return;
  const a = pic.getBoundingClientRect(), z = to.getBoundingClientRect(), w = Math.min(a.width, 220), h = w * a.height / a.width;
  const f = pic.cloneNode(true); f.setAttribute('class', 'flyer'); f.removeAttribute('loading');
  Object.assign(f.style, { width: `${w}px`, height: `${h}px`, left: `${a.left + (a.width - w) / 2}px`, top: `${a.top + (a.height - h) / 2}px` });
  document.body.append(f);
  const dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2;
  f.animate([{ transform: 'none' }, { transform: `translate(${dx * .4}px,${dy * .55 - 90}px) scale(.7) rotate(-14deg)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(${plate ? .24 : .08}) rotate(${plate ? 0 : 30}deg)`, opacity: plate ? 1 : .6 }],
    { duration: 720, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.finally(() => f.remove());
  to.animate([{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 360, delay: 640, easing: 'ease-out' });
}

/** Taps on + and −, and keeping every copy of a dish on the page in step with the order. */
export function bindCards(root, basket) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-inc],[data-dec]');
    if (!b) return;
    if (b.dataset.dec) { basket.remove(b.dataset.dec); return; }
    const card = b.closest('.dc');
    basket.add(b.dataset.inc); flyToOrder(card);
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
