/* FoodDiscovery — search + meal-time + diet filters over the shared catalog,
   with add / quantity controls wired to an EnquiryBasket.
   Reusable: pass a different `scope`, `meals` or `preset` for other experiences. */
import { CATALOG, MEALS, DIETS, availability } from './catalog.js';
import { waLink } from './config.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
const ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const ICON_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

export const dietMark = diet => diet === 'both'
  ? `<span class="fd-marks" title="${DIETS.both.label}"><span class="fd-mark veg" aria-hidden="true"></span><span class="fd-mark nonveg" aria-hidden="true"></span><span class="sr-only">${DIETS.both.label}</span></span>`
  : `<span class="fd-mark ${diet}" title="${DIETS[diet].label}"><span class="sr-only">${DIETS[diet].label}</span></span>`;

export function stepperHTML(d, qty, { small = false } = {}) {
  const st = availability(d.id);
  if (st === 'not-today') return `<span class="fd-off">Not today</span>`;
  if (!qty) return `<button class="fd-add" type="button" data-add="${d.id}" aria-label="Add ${esc(d.name)}">Add</button>`;
  return `<span class="fd-step${small ? ' sm' : ''}" role="group" aria-label="${esc(d.name)} quantity">
    <button type="button" data-dec="${d.id}" aria-label="One less ${esc(d.name)}">${ICON_MINUS}</button>
    <output aria-live="polite">${qty}</output>
    <button type="button" data-inc="${d.id}" aria-label="One more ${esc(d.name)}"${qty >= 20 ? ' disabled' : ''}>${ICON_PLUS}</button>
  </span>`;
}

const matches = (d, q) => {
  if (!q) return true;
  const hay = norm([d.name, ...(d.aka || [])].join(' '));
  return q.split(/\s+/).map(norm).filter(Boolean).every(t => hay.includes(t));
};
const dietOk = (d, diet) => diet === 'all' || d.diet === 'both' ||
  (diet === 'veg' ? d.diet === 'veg' : d.diet === 'nonveg' || d.diet === 'egg');

export function initDiscovery({ root, basket, preset = {}, meals = MEALS, scope = () => true, syncUrl = true }) {
  const dishes = CATALOG.filter(scope);
  const state = {
    meal: meals.some(m => m.id === preset.meal) ? preset.meal : 'all',
    diet: ['veg', 'nonveg'].includes(preset.diet) ? preset.diet : 'all',
    q: (preset.q || '').slice(0, 60)
  };

  root.innerHTML = `
    <div class="fd-bar">
      <div class="fd-row">
        <label class="fd-search">${ICON_SEARCH}
          <span class="sr-only">Search dishes</span>
          <input type="search" id="fdQ" placeholder="Search dishes, e.g. puri, chicken, noodles" autocomplete="off" enterkeyhint="search" maxlength="60">
          <button type="button" class="fd-clear" aria-label="Clear search" hidden><svg aria-hidden="true"><use href="#i-x"/></svg></button>
        </label>
        <div class="fd-diet" role="group" aria-label="Veg or non-veg">
          <button type="button" data-diet="all">All</button>
          <button type="button" data-diet="veg"><span class="fd-mark veg" aria-hidden="true"></span>Veg</button>
          <button type="button" data-diet="nonveg"><span class="fd-mark nonveg" aria-hidden="true"></span>Non-veg</button>
        </div>
      </div>
      <div class="fd-meals" role="group" aria-label="Meal time">
        <button type="button" data-meal="all">All<span class="fd-n"></span></button>
        ${meals.map(m => `<button type="button" data-meal="${m.id}">${esc(m.label)}<span class="fd-n"></span></button>`).join('')}
      </div>
    </div>
    <p class="fd-status" aria-live="polite"></p>
    <ul class="fd-list"></ul>
    <div class="fd-empty" hidden></div>`;

  const qIn = root.querySelector('#fdQ'), clr = root.querySelector('.fd-clear');
  const list = root.querySelector('.fd-list'), status = root.querySelector('.fd-status'), empty = root.querySelector('.fd-empty');
  const mealBtns = [...root.querySelectorAll('[data-meal]')], dietBtns = [...root.querySelectorAll('[data-diet]')];
  qIn.value = state.q;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function rowHTML(d) {
    const st = availability(d.id);
    return `<li class="fd-item${st === 'not-today' ? ' is-off' : ''}" data-id="${d.id}">
      ${dietMark(d.diet)}
      <div class="fd-txt">
        <h3>${esc(d.name)}</h3>
        <p>${esc(d.desc)}${st === 'available' ? ' <span class="fd-avail">Available today</span>' : ''}</p>
      </div>
      <div class="fd-act">${stepperHTML(d, basket.qty(d.id))}</div>
    </li>`;
  }

  function render({ animate = true } = {}) {
    const searching = !!state.q.trim();
    const pool = dishes.filter(d => dietOk(d, state.diet));
    const shown = pool.filter(d => searching ? matches(d, state.q) : (state.meal === 'all' || d.meals.includes(state.meal)));

    mealBtns.forEach(b => {
      const id = b.dataset.meal;
      b.setAttribute('aria-pressed', !searching && id === state.meal);
      b.querySelector('.fd-n').textContent = pool.filter(d => id === 'all' || d.meals.includes(id)).length;
    });
    root.querySelector('.fd-meals').classList.toggle('is-muted', searching);
    const strip = root.querySelector('.fd-meals'), on = strip.querySelector('[aria-pressed=true]');
    if (on && strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: Math.max(0, on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2), behavior: animate && !reduce.matches ? 'smooth' : 'auto' });
    dietBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.diet === state.diet));
    clr.hidden = !state.q;

    list.innerHTML = shown.map(rowHTML).join('');
    if (animate && !reduce.matches) {
      list.classList.remove('in'); void list.offsetWidth; list.classList.add('in');
    }
    const n = shown.length, word = n === 1 ? 'dish' : 'dishes';
    status.textContent = searching ? `${n} ${word} for “${state.q.trim()}”` : '';
    status.hidden = !searching;

    empty.hidden = n > 0;
    if (!n) {
      const ask = searching
        ? `Hi Swaadbhar Kitchen, do you have ${state.q.trim()} today?`
        : "Hi Swaadbhar Kitchen, what's cooking today?";
      empty.innerHTML = `<p>${searching ? `We couldn’t find “${esc(state.q.trim())}” on our list.` : 'Nothing here with this filter.'}</p>
        <div class="fd-empty-acts">
          ${state.diet !== 'all' ? '<button type="button" class="btn btn-line" data-reset-diet>Show veg and non-veg</button>' : ''}
          <a class="btn btn-wa" href="${waLink(ask)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Ask us on WhatsApp</a>
        </div>`;
    }
    if (syncUrl) {
      const p = new URLSearchParams();
      if (state.meal !== 'all') p.set('meal', state.meal);
      if (state.diet !== 'all') p.set('diet', state.diet);
      if (state.q.trim()) p.set('q', state.q.trim());
      history.replaceState(null, '', `${location.pathname}${p.toString() ? `?${p}` : ''}`);
    }
  }

  mealBtns.forEach(b => b.addEventListener('click', () => {
    state.meal = b.dataset.meal;
    if (state.q) { state.q = ''; qIn.value = ''; }
    render();
  }));
  dietBtns.forEach(b => b.addEventListener('click', () => { state.diet = b.dataset.diet; render(); }));
  let t;
  qIn.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = qIn.value; render({ animate: false }); }, 90); });
  qIn.addEventListener('keydown', e => { if (e.key === 'Escape' && qIn.value) { e.stopPropagation(); qIn.value = ''; state.q = ''; render(); } });
  clr.addEventListener('click', () => { qIn.value = ''; state.q = ''; render(); qIn.focus(); });
  empty.addEventListener('click', e => { if (e.target.closest('[data-reset-diet]')) { state.diet = 'all'; render(); } });

  // add / quantity (event delegation, so re-rendered rows keep working)
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-add],[data-inc],[data-dec]'); if (!b) return;
    const id = b.dataset.add || b.dataset.inc || b.dataset.dec;
    if (b.dataset.dec) basket.remove(id); else basket.add(id);
  });
  // keep the row controls in step with the basket (also when changed from the basket panel)
  basket.subscribe(ch => {
    const ids = ch.cleared ? dishes.map(d => d.id) : [ch.id];
    ids.forEach(id => {
      const li = list.querySelector(`[data-id="${id}"]`); if (!li) return;
      const act = li.querySelector('.fd-act');
      const hadFocus = act.contains(document.activeElement);
      const which = document.activeElement?.dataset?.inc ? 'inc' : document.activeElement?.dataset?.dec ? 'dec' : null;
      act.innerHTML = stepperHTML(dishes.find(d => d.id === id), basket.qty(id));
      if (!ch.cleared && ch.before === 0 && ch.qty > 0 && !reduce.matches) act.firstElementChild?.classList.add('pop');
      if (hadFocus) (act.querySelector(which === 'dec' && basket.qty(id) ? '[data-dec]' : '[data-inc]') || act.querySelector('[data-add]'))?.focus();
    });
  });
  // "/" jumps to search
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement?.tagName)) { e.preventDefault(); qIn.focus(); }
  });

  render({ animate: false });
  return {
    setFilters(next) {
      if (next.meal !== undefined) state.meal = meals.some(m => m.id === next.meal) ? next.meal : 'all';
      if (next.diet !== undefined) state.diet = ['veg', 'nonveg'].includes(next.diet) ? next.diet : 'all';
      if (next.q !== undefined) { state.q = next.q; qIn.value = next.q; }
      render();
    }
  };
}
