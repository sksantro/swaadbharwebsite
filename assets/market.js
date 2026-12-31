/* Marketplace — every dish in one place. "Everything" shows a shelf per category;
   a category or a search shows a full grid. The order panel stays alongside. */
import { RESTAURANT, MESSAGES, MEAL_PLANS, waLink } from './config.js';
import { initNavigation } from './nav.js';
import { createBasket } from './basket.js';
import { initBasketPanel } from './basket-panel.js';
import { AISLES, AISLE_ALIASES, CATALOG, aisleDishes, sectionOf } from './catalog.js';
import { aisleRailHTML, bindCards, cardHTML, esc } from './dish-card.js';

const $ = id => document.getElementById(id);
const basket = createBasket();
initNavigation({ basket });
document.querySelectorAll('[data-logo]').forEach(img => { img.src = '/' + RESTAURANT.logo; });
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(MESSAGES[a.dataset.wa]); a.target = '_blank'; a.rel = 'noopener'; });
$('yr').textContent = new Date().getFullYear();
$('plans').innerHTML = MEAL_PLANS.map(p =>
  `<li><a href="${waLink(p.message)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><span>${esc(p.desc)}</span></a></li>`).join('');

const rail = $('rail'), out = $('results'), find = $('find'), diet = $('diet'), clear = $('findClear');
rail.innerHTML = aisleRailHTML({ all: true });
bindCards(out, basket);
initBasketPanel({ panel: $('basket'), bar: $('basketBar'), basket });

/* ---- state, mirrored in the address so a category can be shared ---- */
const state = { cat: 'all', diet: 'all', q: '' };
function readURL() {
  const p = new URLSearchParams(location.search);
  const want = p.get('cat') || p.get('meal');
  const cat = AISLE_ALIASES[want] || want;
  state.cat = AISLES.some(a => a.id === cat) ? cat : 'all';
  state.diet = ['veg', 'nonveg'].includes(p.get('diet')) ? p.get('diet') : 'all';
  state.q = (p.get('q') || '').slice(0, 60);
  find.value = state.q;
}
function writeURL(push) {
  const p = new URLSearchParams();
  if (state.cat !== 'all') p.set('cat', state.cat);
  if (state.diet !== 'all') p.set('diet', state.diet);
  if (state.q.trim()) p.set('q', state.q.trim());
  const qs = p.toString();
  history[push ? 'pushState' : 'replaceState'](null, '', location.pathname + (qs ? `?${qs}` : ''));
}

/* ---- search: every word must start a word of the name, its other spellings or its section ---- */
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const index = new Map(CATALOG.map(d => [d.id, norm([d.name, ...d.aka, sectionOf(d.section).title, ...d.tags].join(' ')).split(' ')]));
const matches = (d, words) => words.every(w => index.get(d.id).some(x => x.startsWith(w)));
const dietOK = d => state.diet === 'all' || (state.diet === 'veg' ? d.diet === 'veg' : d.diet !== 'veg');

// the shelf that suits the hour comes first
function shelfOrder() {
  const h = new Date().getHours();
  const first = h >= 5 && h < 11 ? 'breakfast' : h >= 16 && h < 19 ? 'snacks' : 'biryani';
  return [...AISLES].sort((a, b) => (b.id === first) - (a.id === first));
}

const cards = list => list.map(d => cardHTML(d, basket.qty(d.id))).join('');
const count = n => `${n} dish${n === 1 ? '' : 'es'}`;

function render() {
  const q = state.q.trim(), words = norm(q).split(' ').filter(Boolean);
  let html = '', total = 0;
  if (q) {
    const list = words.length ? CATALOG.filter(d => matches(d, words) && dietOK(d)) : [];
    total = list.length;
    html = total
      ? `<section class="shelf"><header><h2>Results for “${esc(q)}”</h2><span>${count(total)}</span></header><div class="grid">${cards(list)}</div></section>`
      : `<div class="none"><h2>No match for “${esc(q)}”</h2><p>${state.diet === 'all' ? 'Try a shorter word, or ask the kitchen if they can make it.' : 'Try again with the All filter, or ask the kitchen.'}</p>
          <div><button class="btn btn-line" type="button" data-reset>Show everything</button>
          <a class="btn btn-wa" target="_blank" rel="noopener" href="${esc(waLink(`Hi Swaadbhar Kitchen, can you make ${q}?`))}"><svg aria-hidden="true"><use href="#i-wa"/></svg>Ask the kitchen</a></div></div>`;
  } else if (state.cat === 'all') {
    total = CATALOG.filter(dietOK).length;
    html = shelfOrder().map(a => {
      const list = aisleDishes(a.id).filter(dietOK);
      return list.length ? `<section class="shelf" aria-labelledby="sh-${a.id}"><header><h2 id="sh-${a.id}">${esc(a.label)}</h2><p>${esc(a.line)}</p>
        ${list.length > 2 ? `<button type="button" data-cat="${a.id}" aria-label="See all ${esc(a.label)}">See all ${list.length}</button>` : ''}</header>
        <div class="row">${cards(list)}</div></section>` : '';
    }).join('');
  } else {
    const a = AISLES.find(x => x.id === state.cat), list = aisleDishes(a.id).filter(dietOK);
    total = list.length;
    html = `<section class="shelf"><header><h2>${esc(a.label)}</h2><p>${esc(a.line)}</p><span>${count(total)}</span></header>
      ${total ? `<div class="grid">${cards(list)}</div>` : `<div class="none"><p>Nothing here with this filter.</p><div><button class="btn btn-line" type="button" data-diet="all">Show veg and non-veg</button></div></div>`}</section>`;
  }
  out.innerHTML = html;
  $('status').textContent = `${count(total)} shown`;
  clear.hidden = !state.q;
  rail.querySelectorAll('.ais').forEach(b => b.setAttribute('aria-pressed', !q && b.dataset.cat === state.cat));
  diet.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.diet === state.diet));
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');
function centreRail() {
  const b = rail.querySelector('[aria-pressed=true]');
  if (b) rail.scrollTo({ left: b.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
}
// after a change further down the page, bring the first result up under the sticky bar
function toResults() {
  const top = out.getBoundingClientRect().top + scrollY - document.getElementById('hdr').offsetHeight - $('bar').offsetHeight - 8;
  if (scrollY > top) scrollTo({ top, behavior: 'instant' });
}
function openCat(cat) {
  state.cat = cat; state.q = ''; find.value = '';
  writeURL(true); render(); centreRail(); toResults();
}

document.addEventListener('click', e => {
  const c = e.target.closest('button[data-cat]'); if (c) { openCat(c.dataset.cat); return; }
  const d = e.target.closest('button[data-diet]'); if (d) { state.diet = d.dataset.diet; writeURL(); render(); return; }
  if (e.target.closest('[data-reset]')) { state.diet = 'all'; openCat('all'); }
});
find.addEventListener('input', () => { state.q = find.value; writeURL(); render(); toResults(); });
find.form.addEventListener('submit', e => { e.preventDefault(); find.blur(); });
clear.addEventListener('click', () => { state.q = find.value = ''; writeURL(); render(); find.focus(); });
addEventListener('popstate', () => { readURL(); render(); centreRail(); });

const openOrder = location.hash === '#order';
readURL(); if (openOrder) writeURL();
render(); centreRail();
if (openOrder) document.dispatchEvent(new CustomEvent('order:open'));
