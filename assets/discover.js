/* FoodDiscovery — search, meal-time and diet filters over the shared catalog,
   grouped by menu section, with add / quantity controls wired to an EnquiryBasket.
   Reusable: pass a different `scope`, `meals` or `preset` for other experiences. */
import { CATALOG, SECTIONS, MEALS, DIETS, availability } from './catalog.js';
import { waLink } from './config.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
const ICON_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const ICON_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const ICON_LIST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="6" r="1.3" fill="currentColor"/><circle cx="4" cy="12" r="1.3" fill="currentColor"/><circle cx="4" cy="18" r="1.3" fill="currentColor"/></svg>';

export const dietMark = diet => `<span class="fd-mark ${diet}" title="${DIETS[diet].label}"><span class="sr-only">${DIETS[diet].label}</span></span>`;

export function stepperHTML(d, qty, { small = false } = {}) {
  if (availability(d.id) === 'not-today') return `<span class="fd-off">Not today</span>`;
  if (!qty) return `<button class="fd-add" type="button" data-add="${d.id}" aria-label="Add ${esc(d.name)}">Add<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
  return `<span class="fd-step${small ? ' sm' : ''}" role="group" aria-label="${esc(d.name)} quantity">
    <button type="button" data-dec="${d.id}" aria-label="One less ${esc(d.name)}">${ICON_MINUS}</button>
    <output aria-live="polite">${qty}</output>
    <button type="button" data-inc="${d.id}" aria-label="One more ${esc(d.name)}"${qty >= 20 ? ' disabled' : ''}>${ICON_PLUS}</button>
  </span>`;
}

const matches = (d, q) => {
  if (!q) return true;
  const hay = norm([d.name, ...(d.aka || []), d.tags.includes('odia') ? 'odia' : ''].join(' '));
  return q.split(/\s+/).map(norm).filter(Boolean).every(t => hay.includes(t));
};
const dietOk = (d, diet) => diet === 'all' || (diet === 'veg' ? d.diet === 'veg' : d.diet !== 'veg');

export function initDiscovery({ root, basket, preset = {}, meals = MEALS, scope = () => true, syncUrl = true, onChange = () => {} }) {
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
          <input type="search" id="fdQ" placeholder="Search ${dishes.length} dishes: biryani, chakuli, chowmein…" autocomplete="off" enterkeyhint="search" maxlength="60">
          <button type="button" class="fd-clear" aria-label="Clear search" hidden><svg aria-hidden="true"><use href="#i-x"/></svg></button>
        </label>
        <div class="fd-diet" role="group" aria-label="Veg or non-veg">
          <button type="button" data-diet="all">All</button>
          <button type="button" data-diet="veg"><span class="fd-mark veg" aria-hidden="true"></span>Veg</button>
          <button type="button" data-diet="nonveg"><span class="fd-mark nonveg" aria-hidden="true"></span>Non-veg</button>
        </div>
      </div>
      <div class="fd-meals" role="group" aria-label="Meal time">
        <button type="button" data-meal="all"><i aria-hidden="true">🍽️</i>All</button>
        ${meals.map(m => `<button type="button" data-meal="${m.id}"><i aria-hidden="true">${m.icon}</i>${esc(m.label)}</button>`).join('')}
      </div>
    </div>
    <div class="fd-layout">
      <nav class="fd-secs" aria-label="Menu sections"><p class="fd-secs-h">On the menu</p><ul></ul></nav>
      <div class="fd-body">
        <p class="fd-status" aria-live="polite" hidden></p>
        <div class="fd-groups"></div>
        <div class="fd-empty" hidden></div>
      </div>
    </div>
    <button class="fd-secs-btn" type="button" aria-haspopup="dialog">${ICON_LIST}<span>Menu</span></button>`;

  const qIn = root.querySelector('#fdQ'), clr = root.querySelector('.fd-clear');
  const groups = root.querySelector('.fd-groups'), status = root.querySelector('.fd-status'), empty = root.querySelector('.fd-empty');
  const secNav = root.querySelector('.fd-secs'), secList = secNav.querySelector('ul'), secBtn = root.querySelector('.fd-secs-btn');
  const mealBtns = [...root.querySelectorAll('[data-meal]')], dietBtns = [...root.querySelectorAll('[data-diet]')];
  qIn.value = state.q;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const sheet = matchMedia('(max-width: 1100px)');

  function rowHTML(d, sec) {
    const st = availability(d.id), qty = basket.qty(d.id);
    const chips = (d.tags.includes('odia') ? '<span class="chip odia">Odia favourite</span>' : '') + (st === 'available' ? '<span class="chip ok">Available today</span>' : '');
    return `<li class="fd-item${st === 'not-today' ? ' is-off' : ''}${qty ? ' is-in' : ''}" data-id="${d.id}">
      <span class="fd-ico t-${sec.tint}" aria-hidden="true">${d.icon}</span>
      <div class="fd-txt">
        <h4>${dietMark(d.diet)}<span>${esc(d.name)}</span></h4>
        ${d.desc ? `<p>${esc(d.desc)}</p>` : ''}
        ${chips ? `<p class="fd-chips">${chips}</p>` : ''}
      </div>
      <div class="fd-act">${stepperHTML(d, qty)}</div>
    </li>`;
  }

  let spy;
  function render({ animate = true } = {}) {
    const searching = !!state.q.trim();
    const shown = dishes.filter(d => dietOk(d, state.diet) && (searching ? matches(d, state.q) : (state.meal === 'all' || d.meals.includes(state.meal))));
    // sections that belong first to this meal time lead (e.g. Evening Snacks on the evening tab)
    const lead = sec => (!searching && state.meal !== 'all' && sec.meals[0] === state.meal ? 0 : 1);
    const bySec = SECTIONS.map(sec => ({ sec, items: shown.filter(d => d.section === sec.id) })).filter(g => g.items.length)
      .sort((a, b) => lead(a.sec) - lead(b.sec));

    mealBtns.forEach(b => b.setAttribute('aria-pressed', !searching && b.dataset.meal === state.meal));
    root.querySelector('.fd-meals').classList.toggle('is-muted', searching);
    dietBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.diet === state.diet));
    clr.hidden = !state.q;

    groups.innerHTML = bySec.map(({ sec, items }, gi) => `
      <section class="fd-group" id="sec-${sec.id}" aria-labelledby="sh-${sec.id}" style="--gi:${Math.min(gi, 6)}">
        <header class="fd-gh">
          <span class="fd-gh-ico t-${sec.tint}" aria-hidden="true">${sec.icon}</span>
          <div><h3 id="sh-${sec.id}">${esc(sec.title)}</h3><p>${esc(sec.line)}</p></div>
          <span class="fd-gh-n">${items.length}</span>
        </header>
        <ul class="fd-list">${items.map(d => rowHTML(d, sec)).join('')}</ul>
      </section>`).join('');
    if (animate && !reduce.matches) { groups.classList.remove('in'); void groups.offsetWidth; groups.classList.add('in'); }

    secList.innerHTML = bySec.map(({ sec, items }) => `<li><a href="eat/#sec-${sec.id}" data-sec="${sec.id}"><i aria-hidden="true">${sec.icon}</i><span>${esc(sec.title)}</span><b>${items.length}</b></a></li>`).join('');
    const many = bySec.length > 1;
    secNav.classList.toggle('is-hidden', !many); secBtn.hidden = !many;

    const n = shown.length;
    status.hidden = !searching;
    status.textContent = searching ? `${n} ${n === 1 ? 'dish' : 'dishes'} for “${state.q.trim()}”` : '';
    empty.hidden = n > 0;
    if (!n) {
      const ask = searching ? `Hi Swaadbhar Kitchen, do you have ${state.q.trim()} today?` : "Hi Swaadbhar Kitchen, what's cooking today?";
      empty.innerHTML = `<span class="fd-empty-ico" aria-hidden="true">🍽️</span>
        <p>${searching ? `No “${esc(state.q.trim())}” on our menu yet.` : 'Nothing here with this filter.'}</p>
        <p class="fd-empty-sub">Ask us anyway. If we can make it, we will tell you.</p>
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
    // keep the active meal pill in view on narrow screens
    const strip = root.querySelector('.fd-meals'), on = strip.querySelector('[aria-pressed=true]');
    if (on && strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: Math.max(0, on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2), behavior: animate && !reduce.matches ? 'smooth' : 'auto' });

    // section scroll-spy
    spy?.disconnect();
    const links = new Map([...secList.querySelectorAll('a')].map(a => [`sec-${a.dataset.sec}`, a]));
    const vis = new Set();
    spy = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? vis.add(e.target.id) : vis.delete(e.target.id));
      const first = [...groups.children].find(g => vis.has(g.id));
      links.forEach((a, id) => a.toggleAttribute('aria-current', first?.id === id));
    }, { rootMargin: '-190px 0px -50% 0px' });
    groups.querySelectorAll('.fd-group').forEach(g => spy.observe(g));
    onChange({ ...state, searching, count: n });
  }

  const barH = () => root.querySelector('.fd-bar').offsetHeight + (sheet.matches ? 60 : 70);
  function jumpTo(id) {
    const el = document.getElementById(`sec-${id}`); if (!el) return;
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - barH() - 8, behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  const toTop = () => {
    const y = root.getBoundingClientRect().top + scrollY - (sheet.matches ? 60 : 70);
    if (scrollY > y + 4) scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });
  };

  mealBtns.forEach(b => b.addEventListener('click', () => {
    state.meal = b.dataset.meal;
    if (state.q) { state.q = ''; qIn.value = ''; }
    render(); toTop();
  }));
  dietBtns.forEach(b => b.addEventListener('click', () => { state.diet = b.dataset.diet; render(); }));
  let t;
  qIn.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = qIn.value; render({ animate: false }); }, 90); });
  qIn.addEventListener('keydown', e => { if (e.key === 'Escape' && qIn.value) { e.stopPropagation(); qIn.value = ''; state.q = ''; render(); } });
  clr.addEventListener('click', () => { qIn.value = ''; state.q = ''; render(); qIn.focus(); });
  empty.addEventListener('click', e => { if (e.target.closest('[data-reset-diet]')) { state.diet = 'all'; render(); } });

  // section index: a sidebar on wide screens, a sheet on phones
  secList.addEventListener('click', e => {
    const a = e.target.closest('[data-sec]'); if (!a) return;
    e.preventDefault(); closeSecs(false); jumpTo(a.dataset.sec);
  });
  const secBack = document.createElement('div'); secBack.className = 'fd-secs-back'; secBack.hidden = true;
  root.append(secBack);
  function openSecs() {
    secBack.hidden = false; secNav.classList.add('open'); document.documentElement.classList.add('lock');
    secNav.setAttribute('role', 'dialog'); secNav.setAttribute('aria-modal', 'true');
    requestAnimationFrame(() => secBack.classList.add('in'));
    (secList.querySelector('[aria-current]') || secList.querySelector('a'))?.focus({ preventScroll: true });
  }
  function closeSecs(refocus = true) {
    if (!secNav.classList.contains('open')) return;
    secNav.classList.remove('open'); secBack.classList.remove('in'); document.documentElement.classList.remove('lock');
    secNav.removeAttribute('role'); secNav.removeAttribute('aria-modal');
    setTimeout(() => { secBack.hidden = true; }, 250);
    if (refocus) secBtn.focus({ preventScroll: true });
  }
  secBtn.addEventListener('click', openSecs);
  secBack.addEventListener('click', () => closeSecs());
  secNav.addEventListener('keydown', e => { if (e.key === 'Escape') closeSecs(); });
  sheet.addEventListener('change', () => closeSecs(false));

  // add / quantity (delegated, so re-rendered rows keep working)
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-add],[data-inc],[data-dec]'); if (!b) return;
    const id = b.dataset.add || b.dataset.inc || b.dataset.dec;
    if (b.dataset.dec) basket.remove(id); else basket.add(id);
  });
  // keep row controls in step with the basket (also when changed from the plate panel)
  basket.subscribe(ch => {
    const ids = ch.cleared ? dishes.map(d => d.id) : [ch.id];
    ids.forEach(id => {
      const li = groups.querySelector(`.fd-item[data-id="${id}"]`); if (!li) return;
      const act = li.querySelector('.fd-act'), q = basket.qty(id);
      const ae = document.activeElement, hadFocus = act.contains(ae), which = ae?.dataset?.dec ? 'dec' : 'inc';
      act.innerHTML = stepperHTML(dishes.find(d => d.id === id), q);
      li.classList.toggle('is-in', q > 0);
      if (!ch.cleared && ch.before === 0 && q > 0 && !reduce.matches) {
        act.firstElementChild?.classList.add('pop');
        li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
      }
      if (hadFocus) (act.querySelector(which === 'dec' && q ? '[data-dec]' : '[data-inc]') || act.querySelector('[data-add]'))?.focus();
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement?.tagName)) { e.preventDefault(); qIn.focus(); }
  });

  render({ animate: false });
  return {
    get state() { return { ...state }; },
    setFilters(next) {
      if (next.meal !== undefined) state.meal = meals.some(m => m.id === next.meal) ? next.meal : 'all';
      if (next.diet !== undefined) state.diet = ['veg', 'nonveg'].includes(next.diet) ? next.diet : 'all';
      if (next.q !== undefined) { state.q = next.q; qIn.value = next.q; }
      render(); toTop();
    }
  };
}
