/* MenuBook — the Eat Now digital menu book.
   Desktop: a two-page spread (hero dish on the left, dish list on the right) with
   real 3D page turns. Phones: a single page you swipe through.
   Data: the shared catalog (assets/catalog.js); selections: the shared EnquiryBasket. */
import { CATALOG, SECTIONS, MEALS, CHAPTERS, DIETS, availability, byId } from './catalog.js';
import { waLink } from './config.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
const sentence = s => s.charAt(0) + s.slice(1).toLowerCase();
const PAGE_SIZE = 6;
const TURN_MS = 780;

/* ---------- small pieces shared with the enquiry panel ---------- */
const ICONS = {
  veg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5C4.5 10.6 10 5 19.5 4.5 19 14 13.4 19.5 4.5 19.5Z" fill="currentColor"/><path d="M5.5 18.5 14 10" stroke="#FBF7F0" stroke-width="1.5" stroke-linecap="round"/></svg>',
  nonveg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.2 3.2c3.3 0 5.6 2.6 5.6 5.6 0 3.4-3 5.8-6 5.8-.9 0-1.7.4-2.3 1l-1.4 1.4c.5.9.4 2-.4 2.7-.9.9-2.4.9-3.3 0a2.4 2.4 0 0 1-.6-1.1 2.4 2.4 0 0 1-1.1-.6c-.9-.9-.9-2.4 0-3.3.7-.8 1.8-.9 2.7-.4l1.4-1.4c.6-.6 1-1.4 1-2.3 0-3 2.4-5.4 4.4-5.4Z" fill="currentColor"/></svg>',
  egg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3.6 0 6.5 6 6.5 10.2A6.5 6.5 0 0 1 12 20a6.5 6.5 0 0 1-6.5-6.8C5.5 9 8.4 3 12 3Z" fill="currentColor"/></svg>'
};
export const dietIcon = diet => `<span class="di ${diet}" title="${DIETS[diet].label}">${ICONS[diet]}<span class="sr-only">${DIETS[diet].label}</span></span>`;
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

export function stepperHTML(d, qty, { hero = false } = {}) {
  if (availability(d.id) === 'not-today') return '<span class="off">Not today</span>';
  if (!qty) return hero
    ? `<button class="add-pill" type="button" data-add="${d.id}" aria-label="Add ${esc(d.name)}">Add${PLUS}</button>`
    : `<button class="add-dot" type="button" data-add="${d.id}" aria-label="Add ${esc(d.name)}">${PLUS}</button>`;
  return `<span class="qty" role="group" aria-label="${esc(d.name)} quantity">
    <button type="button" data-dec="${d.id}" aria-label="One less ${esc(d.name)}">${MINUS}</button>
    <output aria-live="polite">${qty}</output>
    <button type="button" data-inc="${d.id}" aria-label="One more ${esc(d.name)}"${qty >= 20 ? ' disabled' : ''}>${PLUS}</button>
  </span>`;
}

/* chapter tab icons (thin line drawings, in the spirit of the printed menu) */
const TAB_ICONS = {
  breakfast: '<path d="M5 13h14a7 7 0 0 1-14 0Z"/><path d="M9 9c0-1 1-1.4 1-2.5S9 5 9 4M12.5 9c0-1 1-1.4 1-2.5s-1-1.5-1-2.5"/><path d="M8 20h8"/>',
  lunch: '<path d="M4 17h16"/><path d="M5.5 17a6.5 6.5 0 0 1 13 0"/><path d="M12 8.5V7M10.5 7h3"/>',
  dinner: '<path d="M7 3v7a2 2 0 0 0 2 2v9M9 3v6M5 3v6a2 2 0 0 0 2 2"/><path d="M17 21V3c-2 1.4-3 4-3 7v4h3"/>',
  evening: '<path d="M4 11h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5Z"/><path d="M9 8 8 4M12 8V3.5M15 8l1-4"/>',
  fastfood: '<path d="M4.5 11a7.5 4.5 0 0 1 15 0Z"/><path d="M4 14h16M5 17h14a0 0 0 0 1 0 0 2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'
};
const tabIcon = id => `<svg class="ti" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${TAB_ICONS[id]}</svg>`;

/* ---------- the book ---------- */
export function initMenuBook({ root, search, dietGroup, basket, preset = {}, onChange = () => {} }) {
  const order = MEALS.map(m => m.id);
  const state = {
    meal: order.includes(preset.meal) ? preset.meal : order[0],
    diet: ['veg', 'nonveg'].includes(preset.diet) ? preset.diet : 'all',
    q: (preset.q || '').slice(0, 60),
    page: 0
  };
  const single = matchMedia('(max-width: 760px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  root.innerHTML = `
    <div class="bk-tabs" role="tablist" aria-label="Menu chapters">
      ${MEALS.map(m => `<button type="button" role="tab" id="tab-${m.id}" data-meal="${m.id}" aria-controls="bkPages">${tabIcon(m.id)}<span>${esc(m.label)}</span></button>`).join('')}
    </div>
    <div class="bk" id="bkPages" role="tabpanel" aria-live="polite">
      <div class="bk-edge" aria-hidden="true"></div>
      <div class="bk-pages">
        <section class="page page-l" id="pgL"></section>
        <section class="page page-r" id="pgR"></section>
      </div>
      <nav class="bk-pager" aria-label="Pages">
        <button type="button" class="pg-prev" aria-label="Previous page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m5-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <span class="pg-num" aria-live="polite"></span>
        <button type="button" class="pg-next" aria-label="Next page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </nav>
    </div>`;
  const bk = root.querySelector('.bk'), pagesEl = root.querySelector('.bk-pages');
  const pgL = root.querySelector('#pgL'), pgR = root.querySelector('#pgR');
  const tabs = [...root.querySelectorAll('[data-meal]')];
  const num = root.querySelector('.pg-num'), prevB = root.querySelector('.pg-prev'), nextB = root.querySelector('.pg-next');

  /* ----- content ----- */
  const dietOk = d => state.diet === 'all' || (state.diet === 'veg' ? d.diet === 'veg' : d.diet !== 'veg');
  const matches = d => {
    const hay = norm([d.name, ...(d.aka || [])].join(' '));
    return state.q.trim().split(/\s+/).map(norm).filter(Boolean).every(t => hay.includes(t));
  };
  const searching = () => !!state.q.trim();
  const secIndex = id => SECTIONS.findIndex(s => s.id === id);
  function listFor(meal) {
    if (searching()) return CATALOG.filter(d => dietOk(d) && matches(d)).sort((a, b) => secIndex(a.section) - secIndex(b.section));
    const lead = s => (SECTIONS[secIndex(s)].meals[0] === meal ? 0 : 1);
    const hero = CHAPTERS[meal].hero;
    return CATALOG.filter(d => d.meals.includes(meal) && d.id !== hero && dietOk(d))
      .sort((a, b) => lead(a.section) - lead(b.section) || secIndex(a.section) - secIndex(b.section));
  }
  const chunk = list => { const out = []; for (let i = 0; i < list.length; i += PAGE_SIZE) out.push(list.slice(i, i + PAGE_SIZE)); return out.length ? out : [[]]; };
  // a "page" in the book's own terms: desktop = one spread; phone = one sheet (the cover comes first)
  const view = (meal = state.meal) => {
    const lists = chunk(listFor(meal));
    return { lists, count: single.matches ? lists.length + 1 : lists.length };
  };

  function coverHTML(meal) {
    if (searching()) {
      const n = listFor(meal).length;
      return `<div class="pg-in cover cover-search">
        <span class="kicker-rule" aria-hidden="true"></span>
        <h2 class="cv-title">“${esc(state.q.trim())}”</h2>
        <p class="cv-note">${n ? `${n} ${n === 1 ? 'dish' : 'dishes'} across our menu.` : 'Not on our printed menu yet.'}</p>
        <p class="cv-ask">Can’t find it? <a href="${waLink(`Hi Swaadbhar Kitchen, do you have ${state.q.trim()} today?`)}" target="_blank" rel="noopener">Ask us on WhatsApp</a></p>
        <button type="button" class="cv-clear" data-clear>Back to the menu</button>
      </div>`;
    }
    const ch = CHAPTERS[meal], d = byId(ch.hero);
    return `<div class="pg-in cover">
      <span class="kicker-rule" aria-hidden="true"></span>
      <h2 class="cv-title">${esc(ch.title[0])}<br>${esc(ch.title[1])}<svg class="cv-leaf" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20C5 11 10 5.5 19.5 4.5 18.8 13.8 13.6 19.6 5 20Z" fill="currentColor"/></svg></h2>
      <figure class="cv-photo"><img src="${ch.img}" alt="${esc(d.name)}" decoding="async"></figure>
      <div class="cv-dish" data-id="${d.id}">
        <span class="cv-name">${esc(d.name)}</span>${dietIcon(d.diet)}
        <span class="act">${stepperHTML(d, basket.qty(d.id), { hero: true })}</span>
      </div>
    </div>`;
  }
  function listHTML(items) {
    if (!items.length) {
      return `<div class="pg-in list empty">
        <p class="em-t">Nothing here with this filter.</p>
        <p class="em-s">Try “All”, or ask us what’s cooking today.</p>
        <div class="em-acts">${state.diet !== 'all' ? '<button type="button" class="link-btn" data-diet-all>Show all dishes</button>' : ''}
        <a class="link-btn wa" href="${waLink("Hi Swaadbhar Kitchen, what's cooking today?")}" target="_blank" rel="noopener">Ask on WhatsApp</a></div>
      </div>`;
    }
    let last = null;
    const rows = items.map((d, i) => {
      const sec = d.section, head = sec !== last && i > 0 ? `<li class="dl-sub" aria-hidden="false">${esc(sentence(SECTIONS[secIndex(sec)].title))}</li>` : '';
      last = sec;
      return `${head}<li class="dl-row${basket.qty(d.id) ? ' in' : ''}" data-id="${d.id}">
        <span class="dl-name">${esc(d.name)}</span>${dietIcon(d.diet)}
        <span class="act">${stepperHTML(d, basket.qty(d.id))}</span>
      </li>`;
    }).join('');
    return `<div class="pg-in list">
      <header class="pg-head"><h3>${esc(sentence(SECTIONS[secIndex(items[0].section)].title))}</h3><span class="rule" aria-hidden="true"></span></header>
      <ul class="dl">${rows}</ul>
    </div>`;
  }
  // what each physical page shows for (meal, page)
  function contentFor(meal, page) {
    const { lists } = view(meal);
    if (single.matches) return { one: page === 0 ? coverHTML(meal) : listHTML(lists[page - 1] || []) };
    return { left: coverHTML(meal), right: listHTML(lists[page] || []) };
  }

  /* ----- chrome ----- */
  function syncChrome() {
    const { count } = view();
    tabs.forEach(t => { const on = !searching() && t.dataset.meal === state.meal; t.setAttribute('aria-selected', on); t.tabIndex = on || (searching() && t === tabs[0]) ? 0 : -1; });
    root.classList.toggle('is-search', searching());
    num.textContent = `${state.page + 1} / ${count}`;
    const ci = order.indexOf(state.meal);
    prevB.disabled = state.page === 0 && (searching() || ci === 0);
    nextB.disabled = state.page >= count - 1 && (searching() || ci === order.length - 1);
    pagesEl.classList.toggle('single', single.matches);
    if (syncUrl) {
      const p = new URLSearchParams();
      if (!searching()) p.set('meal', state.meal);
      if (state.diet !== 'all') p.set('diet', state.diet);
      if (searching()) p.set('q', state.q.trim());
      history.replaceState(null, '', `${location.pathname}?${p}`);
    }
    dietGroup.querySelectorAll('[data-diet]').forEach(b => b.setAttribute('aria-pressed', b.dataset.diet === state.diet));
    onChange({ ...state, searching: searching() });
  }
  const syncUrl = true;

  /* ----- painting and page turns ----- */
  let turning = null;
  function paint() {
    const c = contentFor(state.meal, state.page);
    if (single.matches) { pgL.innerHTML = c.one; pgR.innerHTML = ''; }
    else { pgL.innerHTML = c.left; pgR.innerHTML = c.right; }
    syncChrome();
  }
  function finishTurn() { if (turning) { clearTimeout(turning.t); turning.done(); } }

  // dir: 1 = forward (leaf lifts from the right), -1 = back
  function turnTo(meal, page, dir) {
    finishTurn();
    const before = { L: pgL.innerHTML, R: pgR.innerHTML };
    state.meal = meal; state.page = page;
    const c = contentFor(meal, page);
    if (reduce.matches || !dir) { paint(); bk.classList.remove('fade'); void bk.offsetWidth; bk.classList.add('fade'); return; }

    const leaf = document.createElement('div');
    leaf.setAttribute('aria-hidden', 'true');
    let done;
    if (single.matches) {
      // one sheet: forward peels the old sheet away; back lays the new sheet over the old one
      leaf.className = `leaf leaf-one ${dir > 0 ? 'fwd' : 'back'}`;
      if (dir > 0) {
        leaf.innerHTML = `<div class="face front page">${before.L}</div><div class="face rear page"></div>`;
        pgL.innerHTML = c.one;
      } else {
        leaf.innerHTML = `<div class="face front page">${c.one}</div><div class="face rear page"></div>`;
      }
      done = () => { pgL.innerHTML = c.one; leaf.remove(); turning = null; };
    } else if (dir > 0) {
      leaf.className = 'leaf leaf-r fwd';
      leaf.innerHTML = `<div class="face front page page-r">${before.R}</div><div class="face rear page page-l">${c.left}</div>`;
      pgR.innerHTML = c.right;
      done = () => { pgL.innerHTML = c.left; leaf.remove(); turning = null; };
    } else {
      leaf.className = 'leaf leaf-l back';
      leaf.innerHTML = `<div class="face front page page-l">${before.L}</div><div class="face rear page page-r">${c.right}</div>`;
      pgL.innerHTML = c.left;
      done = () => { pgR.innerHTML = c.right; leaf.remove(); turning = null; };
    }
    pagesEl.append(leaf);
    turning = { done, t: setTimeout(done, TURN_MS + 40) };
    syncChrome();
  }

  function go(step) {
    const { count } = view();
    const ci = order.indexOf(state.meal);
    if (step > 0) {
      if (state.page < count - 1) return turnTo(state.meal, state.page + 1, 1);
      if (!searching() && ci < order.length - 1) return turnTo(order[ci + 1], 0, 1);
    } else {
      if (state.page > 0) return turnTo(state.meal, state.page - 1, -1);
      if (!searching() && ci > 0) { const m = order[ci - 1]; return turnTo(m, view(m).count - 1, -1); }
    }
  }
  function openChapter(meal) {
    if (searching()) { state.q = ''; search.value = ''; }
    if (meal === state.meal && !searching()) { if (state.page) turnTo(meal, 0, -1); return; }
    const dir = order.indexOf(meal) > order.indexOf(state.meal) ? 1 : -1;
    turnTo(meal, 0, dir);
  }

  /* ----- events ----- */
  tabs.forEach(t => t.addEventListener('click', () => openChapter(t.dataset.meal)));
  root.querySelector('.bk-tabs').addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const j = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1;
    if (j < 0) return;
    e.preventDefault(); tabs[j].focus(); openChapter(tabs[j].dataset.meal);
  });
  prevB.addEventListener('click', () => go(-1));
  nextB.addEventListener('click', () => go(1));
  document.addEventListener('keydown', e => {
    if (/input|textarea|select/i.test(document.activeElement?.tagName) || document.documentElement.classList.contains('lock')) return;
    if (e.key === 'ArrowRight' && !e.target.closest?.('.bk-tabs')) { go(1); }
    if (e.key === 'ArrowLeft' && !e.target.closest?.('.bk-tabs')) { go(-1); }
    if (e.key === '/') { e.preventDefault(); search.focus(); }
  });
  // swipe
  let sx = null, sy = null;
  pagesEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  pagesEl.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1);
    sx = null;
  });
  // add / quantity / small actions inside pages
  pagesEl.addEventListener('click', e => {
    const b = e.target.closest('[data-add],[data-inc],[data-dec],[data-clear],[data-diet-all]'); if (!b) return;
    if (b.dataset.clear !== undefined) { search.value = ''; setQuery(''); search.focus(); return; }
    if (b.dataset.dietAll !== undefined) { setDiet('all'); return; }
    const id = b.dataset.add || b.dataset.inc || b.dataset.dec;
    b.dataset.dec ? basket.remove(id) : basket.add(id);
  });
  basket.subscribe(ch => {
    const ids = ch.cleared ? null : [ch.id];
    pagesEl.querySelectorAll('[data-id]').forEach(el => {
      const id = el.dataset.id; if (ids && !ids.includes(id)) return;
      const d = byId(id), q = basket.qty(id), act = el.querySelector('.act');
      const ae = document.activeElement, had = act.contains(ae), which = ae?.dataset?.dec ? 'dec' : 'inc';
      act.innerHTML = stepperHTML(d, q, { hero: el.classList.contains('cv-dish') });
      el.classList.toggle('in', q > 0);
      if (!ch.cleared && ch.before === 0 && q > 0 && !reduce.matches) act.firstElementChild?.classList.add('pop');
      if (had) (act.querySelector(which === 'dec' && q ? '[data-dec]' : '[data-inc]') || act.querySelector('[data-add]'))?.focus();
    });
  });

  // search across every chapter
  let t;
  function setQuery(q) {
    const was = searching();
    state.q = q.slice(0, 60);
    const now = searching();
    if (now || was) { state.page = 0; if (now !== was) turnTo(state.meal, 0, now ? 1 : -1); else paint(); }
  }
  search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => setQuery(search.value), 120); });
  search.addEventListener('keydown', e => { if (e.key === 'Escape' && search.value) { search.value = ''; setQuery(''); } });
  function setDiet(diet) {
    state.diet = diet;
    const { count } = view();
    state.page = Math.min(state.page, count - 1);
    paint();
  }
  dietGroup.querySelectorAll('[data-diet]').forEach(b => b.addEventListener('click', () => setDiet(b.dataset.diet)));

  single.addEventListener('change', () => { finishTurn(); state.page = 0; paint(); });

  search.value = state.q;
  paint();
  return {
    open(meal) { if (order.includes(meal)) openChapter(meal); },
    setFilters({ meal, diet, q }) {
      if (diet !== undefined) state.diet = ['veg', 'nonveg'].includes(diet) ? diet : 'all';
      if (q) { search.value = q; setQuery(q); return; }
      if (meal && order.includes(meal)) openChapter(meal); else paint();
    }
  };
}
