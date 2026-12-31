/* A dish on the page: a card in its chapter's colour with a closed handi that opens to show the food
   (steam when there is no picture yet). Tap the food or Add; Add turns into − 1 +.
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

/* Every dish waits in a closed handi: brass, copper or iron. The lid lifts and the food rises out of it
   (market.css, .open). Layers, back to front: the mouth, the food, the front wall, the lid. */
const METALS = [['#6B3A12', '#E8B057', '#B9752A', '#8A4C17', '#D99A45', '#5E300D'], ['#5A1D0E', '#EE9A6B', '#B9532C', '#7E2F16', '#D8794A', '#4A160A'], ['#1D1A1A', '#7D7470', '#453E3C', '#2A2525', '#6A605C', '#151212']];
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${METALS.map((m, i) =>
  `<linearGradient id="metal${i}" x1="0" x2="1">${[0, .22, .4, .72, .9, 1].map((o, k) => `<stop offset="${o}" stop-color="${m[k]}"/>`).join('')}</linearGradient>`).join('')}
  <radialGradient id="ember"><stop stop-color="#FFC457"/><stop offset=".5" stop-color="#B4500F"/><stop offset="1" stop-color="#2A0A0E"/></radialGradient></defs></svg>`);

const layer = (cls, body) => `<svg class="${cls}" viewBox="0 0 240 190">${body}</svg>`;
const potHTML = (src, k) => {
  const fill = `fill="url(#metal${k})"`, dark = METALS[k][5], line = `fill="none" stroke="${dark}" stroke-opacity=".55" stroke-width="2"`;
  return `<div class="pot">${layer('p-in', `<ellipse cx="120" cy="96" rx="106" ry="20" ${fill}/><ellipse cx="120" cy="95" rx="97" ry="15.5" fill="${src ? '#2A0A0E' : 'url(#ember)'}"/>`)}
    ${src ? `<img src="${src}" alt="" loading="lazy" decoding="async" draggable="false">`
      : layer('p-steam', '<g fill="none" stroke="#FFF6EA" stroke-width="7" stroke-linecap="round"><path d="M84 92c-16-22 14-34 0-58"/><path d="M120 92c-16-26 16-42 0-72"/><path d="M156 92c-16-22 14-34 0-58"/></g>')}
    ${layer('p-out', `<path d="M23 95C30 116 210 116 217 95L226 96C224 158 180 185 120 185S16 158 14 96Z" ${fill}/><path d="M14 96C18 122 222 122 226 96" ${line}/><path d="M28 134c32 14 152 14 184 0M42 154c34 12 122 12 156 0" ${line}/>`)}
    ${layer('lid', `<path d="M16 94C22 52 66 32 120 32s98 20 104 62c-30 20-178 20-208 0Z" ${fill}/><path d="M36 74c36 14 132 14 168 0M62 52c28 9 88 9 116 0" ${line}/><path d="M112 33c-2-8-8-8-8-16a16 14 0 0 1 32 0c0 8-6 8-8 16Z" ${fill}/>`)}</div>`;
};

const cardHTML = (dish, qty, k) => {
  const src = cutSrc(dish.id), [a, ...rest] = dish.name.split(' '), off = availability(dish.id) === 'not-today';
  return `<article class="dc cd${qty ? ' in-order' : ''}" data-id="${dish.id}">
    <div class="cd-pic"${off ? '' : ` data-inc="${dish.id}"`} aria-hidden="true">${potHTML(src, k % METALS.length)}</div>
    <h3><em>${esc(a)}</em> ${esc(rest.join(' '))}</h3>${dish.desc ? `<p>${esc(dish.desc)}</p>` : ''}
    <div class="cd-foot">${actHTML(dish, qty)}${dietIcon(dish.diet)}</div>
  </article>`;
};

/** A set of dishes, the pictured ones first. */
export function dishesHTML(list, basket) {
  const shot = [...list.filter(d => cutSrc(d.id)), ...list.filter(d => !cutSrc(d.id))];
  return `<div class="cards${list.length < 4 ? ' few' : cutSrc(shot[0].id) ? ' lead' : ''}">${shot.map((d, i) => cardHTML(d, basket.qty(d.id), i)).join('')}</div>`;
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

/** Touch screens have no hover, so there a pot opens by itself while its card is in the middle of the screen. */
export function openInView(root) {
  if (matchMedia('(hover: hover)').matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('open', e.isIntersecting)), { rootMargin: '-24% -12% -24% -12%', threshold: .15 });
  const watch = () => { io.disconnect(); root.querySelectorAll('.cd').forEach(c => io.observe(c)); };
  watch(); new MutationObserver(ms => ms.some(m => [...m.addedNodes].some(n => n.querySelector?.('.cd'))) && watch()).observe(root, { childList: true, subtree: true });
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
