/* Marketplace — the whole menu on one page, set in chapters. The chapter bar follows the
   page as it scrolls; a search replaces the chapters with its results. */
import { RESTAURANT, MESSAGES, MEAL_PLANS, waLink } from './config.js';
import { initNavigation } from './nav.js';
import { createBasket } from './basket.js';
import { initBasketPanel } from './basket-panel.js';
import { AISLES, AISLE_ALIASES, CATALOG, aisleDishes, sectionOf } from './catalog.js';
import { bindCards, dishesHTML, esc, openInView } from './dish-card.js';
import { initStage } from './stage.js';

const $ = id => document.getElementById(id);
const basket = createBasket();
initNavigation({ basket });
document.querySelectorAll('[data-logo]').forEach(img => { img.src = '/' + RESTAURANT.logo; });
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(MESSAGES[a.dataset.wa]); a.target = '_blank'; a.rel = 'noopener'; });
$('yr').textContent = new Date().getFullYear();
$('plans').innerHTML = MEAL_PLANS.map(p =>
  `<li><a href="${waLink(p.message)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><span>${esc(p.desc)}</span></a></li>`).join('');

const rail = $('rail'), out = $('results'), find = $('find'), diet = $('diet'), clear = $('findClear');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
bindCards(out, basket); openInView(out);
initStage($('stage'), { basket, onScene: s => { $('word').innerHTML = `<span class="ln"><span style="--i:0">${esc(s.word)}</span></span>`; } });
initBasketPanel({ panel: $('basket'), bar: $('basketBar'), basket });

/* ---- state, mirrored in the address so a chapter or a search can be shared ---- */
const state = { cat: '', diet: 'all', q: '' };
function readURL() {
  const p = new URLSearchParams(location.search);
  const want = p.get('cat') || p.get('meal');
  const cat = AISLE_ALIASES[want] || want;
  state.cat = AISLES.some(a => a.id === cat) ? cat : '';
  state.diet = ['veg', 'nonveg'].includes(p.get('diet')) ? p.get('diet') : 'all';
  state.q = find.value = (p.get('q') || '').slice(0, 60);
}
function writeURL() {
  const p = new URLSearchParams();
  if (state.cat) p.set('cat', state.cat);
  if (state.diet !== 'all') p.set('diet', state.diet);
  if (state.q.trim()) p.set('q', state.q.trim());
  const qs = p.toString(), url = location.pathname + (qs ? `?${qs}` : '');
  if (url !== location.pathname + location.search) history.replaceState(null, '', url);
}

/* ---- search: every word must start a word of the name, its other spellings or its section ---- */
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const index = new Map(CATALOG.map(d => [d.id, norm([d.name, ...d.aka, sectionOf(d.section).title, ...d.tags].join(' ')).split(' ')]));
const matches = (d, words) => words.every(w => index.get(d.id).some(x => x.startsWith(w)));
const dietOK = d => state.diet === 'all' || (state.diet === 'veg' ? d.diet === 'veg' : d.diet !== 'veg');
const count = n => `${n} dish${n === 1 ? '' : 'es'}`;

function resultsHTML(q) {
  const words = norm(q).split(' ').filter(Boolean);
  const list = words.length ? CATALOG.filter(d => matches(d, words) && dietOK(d)) : [];
  $('status').textContent = `${count(list.length)} found`;
  if (list.length) return `<section class="ch found"><header><h2>“${esc(q)}”</h2><p>${count(list.length)}</p></header>${dishesHTML(list, basket)}</section>`;
  return `<div class="none"><h2>Nothing for “${esc(q)}”</h2><p>${state.diet === 'all' ? 'Try a shorter word, or ask the kitchen if they can make it.' : 'Try again with the All filter, or ask the kitchen.'}</p>
    <div><button class="btn btn-gold" type="button" data-reset>Show the whole menu</button>
    <a class="btn btn-thin" target="_blank" rel="noopener" href="${esc(waLink(`Hi Swaadbhar Kitchen, can you make ${q}?`))}">Ask on WhatsApp</a></div></div>`;
}

let chapters = []; // sections on the page, in order
function render() {
  const q = state.q.trim();
  document.body.classList.toggle('searching', !!q);
  const shown = AISLES.map(a => ({ a, list: aisleDishes(a.id).filter(dietOK) })).filter(x => x.list.length);
  if (q) out.innerHTML = resultsHTML(q);
  else {
    out.innerHTML = shown.map(({ a, list }) => `<section class="ch" id="ch-${a.id}" data-ch="${a.id}" data-tone="${a.tone}" style="--tone:${a.tone}" aria-labelledby="t-${a.id}">
      <header><h2 id="t-${a.id}" tabindex="-1">${esc(a.label)}</h2><p>${esc(a.line)}<span>${count(list.length)}</span></p></header>${dishesHTML(list, basket)}</section>`).join('');
    $('status').textContent = `${count(CATALOG.filter(dietOK).length)} on the menu`;
  }
  rail.innerHTML = shown.map(({ a }) => `<a href="${location.pathname}?cat=${a.id}" data-cat="${a.id}">${esc(a.label)}</a>`).join('') + '<i aria-hidden="true"></i>';
  chapters = q ? [] : [...out.querySelectorAll('.ch')];
  clear.hidden = !state.q;
  diet.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.diet === state.diet));
  mark(null); spy();
}

/* ---- chapter bar: follows the scroll ---- */
let current = null, held = 0;
function mark(id) {
  if (id === current && id) return;
  current = id;
  const tone = $(`ch-${id}`)?.dataset.tone; // the whole page takes the chapter's colour
  tone ? document.body.style.setProperty('--live', tone) : document.body.style.removeProperty('--live');
  let tab = null;
  rail.querySelectorAll('a').forEach(t => { const on = t.dataset.cat === id; t.toggleAttribute('aria-current', on); if (on) tab = t; });
  const line = rail.querySelector('i');
  line.style.opacity = tab ? 1 : 0;
  if (!tab) return;
  line.style.width = `${tab.offsetWidth + 32}px`; line.style.transform = `translateX(${tab.offsetLeft - 16}px)`;
  rail.scrollTo({ left: tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2, behavior: calm.matches ? 'instant' : 'smooth' });
}
const barBottom = () => $('hdr').offsetHeight + $('bar').offsetHeight;
function spy() {
  if (!chapters.length || held > Date.now()) return;
  const at = barBottom() + innerHeight * 0.22;
  let on = chapters[0];
  for (const c of chapters) if (c.getBoundingClientRect().top <= at) on = c;
  mark(on.dataset.ch);
  state.cat = scrollY > 80 && chapters[0].getBoundingClientRect().top <= at ? on.dataset.ch : '';
  clearTimeout(spy.t); spy.t = setTimeout(writeURL, 250);
}
let tick = false;
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; spy(); }); } }, { passive: true });
addEventListener('scrollend', () => { if (held) { held = 0; spy(); } });
addEventListener('resize', () => { const c = current; current = null; if (c) mark(c); });
document.fonts?.ready.then(() => { const c = current; current = null; if (c) mark(c); });

function goTo(id, smooth) {
  const el = $(`ch-${id}`); if (!el) return;
  smooth = smooth && !calm.matches;
  held = smooth ? Date.now() + 1200 : 0;
  mark(id); state.cat = id; writeURL();
  scrollTo({ top: el.getBoundingClientRect().top + scrollY - barBottom() + 1, behavior: smooth ? 'smooth' : 'instant' });
}
function clearSearch() { state.q = find.value = ''; writeURL(); render(); }

document.addEventListener('click', e => {
  const c = e.target.closest('a[data-cat]');
  if (c && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    const id = c.dataset.cat, far = Math.abs(($(`ch-${id}`)?.getBoundingClientRect().top) ?? 9e9) > innerHeight * 3;
    if (state.q) clearSearch();
    goTo(id, !far); $(`t-${id}`)?.focus({ preventScroll: true });
    return;
  }
  const d = e.target.closest('button[data-diet]');
  if (d) { const keep = scrollY > 80 && current; state.diet = d.dataset.diet; render(); if (keep) goTo(keep); writeURL(); return; }
  if (e.target.closest('[data-reset]')) { state.diet = 'all'; clearSearch(); }
});
find.addEventListener('input', () => { state.q = find.value; state.cat = ''; render(); writeURL(); });
find.form.addEventListener('submit', e => { e.preventDefault(); find.blur(); });
clear.addEventListener('click', () => { clearSearch(); find.focus(); });
$('toFind').addEventListener('click', () => { scrollTo({ top: 0, behavior: 'instant' }); find.focus({ preventScroll: true }); });

const openOrder = location.hash === '#order';
history.scrollRestoration = 'manual';
readURL();
const start = state.cat;
render();
if (start && !state.q) {
  goTo(start);
  // late fonts move the page: land on the chapter again, unless the visitor has already moved on
  let mine = true;
  for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, () => { mine = false; }, { once: true, passive: true });
  const again = () => { if (mine) goTo(start); };
  document.fonts?.ready.then(again); addEventListener('load', again, { once: true });
}
if (openOrder) { writeURL(); document.dispatchEvent(new CustomEvent('order:open')); }
