/* Celebrate — a three-step event planner (/celebrate/).
   1 Occasion & guests · 2 Choose your menu · 3 Review & enquire (WhatsApp). No prices. */
import { RESTAURANT, MESSAGES, waLink } from './config.js';
import { initNavigation, closeMenus } from './nav.js';
import { SECTIONS } from './catalog.js';
import { OCCASIONS, GUEST_STOPS, MIN_GUESTS, CURATED_MAX, PREFS, CATEGORIES, COURSE_LABELS, DISHES, ADVANCE, TIPS,
  dishById as byId, templatesFor, recommended, categoryOf, templateMenu } from './celebrate-data.js';

initNavigation();
document.querySelectorAll('[data-logo]').forEach(img => img.src = '/' + RESTAURANT.logo);
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(MESSAGES[a.dataset.wa] || MESSAGES.general); a.target = '_blank'; a.rel = 'noopener'; });
document.getElementById('yr').textContent = new Date().getFullYear();

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------- icons ---------------- */
const P = {
  cake: '<path d="M4 20h16M5 20v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/><path d="M5 15.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0"/><path d="M9 12V9.5M12 12V9.5M15 12V9.5"/><path d="M9 7.5c.6-.6.6-1.3 0-2M12 7.5c.6-.6.6-1.3 0-2M15 7.5c.6-.6.6-1.3 0-2"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/>',
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>',
  users: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/>',
  lamp: '<path d="M4 15h16c-.6 2.8-3.9 5-8 5s-7.4-2.2-8-5Z"/><path d="M12 12.5c-1.4-1.3-1.4-3 0-5 1.4 2 1.4 3.7 0 5Z"/><path d="M12 4v1"/>',
  sparkle: '<path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.8L12 18.5l-1.8-5.9L4.5 10.8 10.2 9Z"/><path d="M19 3.5v3M17.5 5h3"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h2M12 14h2M16 14h.5M8 17h2M12 17h2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  guests: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17 14a5.5 5.5 0 0 1 3.5 5"/>',
  cloche: '<path d="M3.5 17h17M5 17a7 7 0 0 1 14 0"/><path d="M12 10V9M9.5 6c.6-.6.6-1.3 0-2M12 6c.6-.6.6-1.3 0-2M14.5 6c.6-.6.6-1.3 0-2"/><path d="M4 20h16"/>',
  chef: '<path d="M7.5 13.5A4 4 0 0 1 8 6a4.5 4.5 0 0 1 8 0 4 4 0 0 1 .5 7.5V19h-9Z"/><path d="M7.5 16h9"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
  x: '<path d="M7 7l10 10M17 7 7 17"/>',
  plus: '<path d="M12 6v12M6 12h12"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
const DIET_DOT = { veg: 'veg', egg: 'egg', nonveg: 'nonveg' };
const dot = d => (d.diet ? `<i class="dd ${DIET_DOT[d.diet]}" title="${d.diet === 'veg' ? 'Veg' : d.diet === 'egg' ? 'Egg' : 'Non-veg'}"></i>` : '<i class="dd none" aria-hidden="true"></i>');
const AST = '<i class="ast" title="Needs advance confirmation">*</i>';

/* ---------------- state ---------------- */
const KEY = 'swb-celebrate-v2';
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const state = { step: 1, occasion: null, showMore: false, date: '', time: '', guests: 30, pref: 'mixed', mode: 'curated', autoCustom: false, tpl: null, customFrom: null, menus: {}, name: '', area: '', service: 'delivery', notes: '' };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}'), { step: 1 }); } catch { /* fresh start */ }
if (state.date && state.date < today) state.date = '';
if (!PREFS.some(p => p.id === state.pref)) state.pref = 'mixed';
const q = new URLSearchParams(location.search);
if (OCCASIONS.some(o => o.id === q.get('occasion'))) state.occasion = q.get('occasion');
if (+q.get('guests') >= MIN_GUESTS) state.guests = Math.min(5000, Math.round(+q.get('guests')));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...state, step: 1 })); } catch { /* ignore */ } };

const occ = () => OCCASIONS.find(o => o.id === state.occasion);
const tpls = () => templatesFor(state.occasion);
const recTpl = () => recommended(state.occasion, state);
const tplOf = () => tpls().find(t => t.id === state.tpl) || recTpl();
const tplById = id => tpls().find(t => t.id === id);
const forcedCustom = () => state.guests > CURATED_MAX;
const menuKey = () => (state.mode === 'custom' ? 'custom' : tplOf().id);
function menu() {
  const k = menuKey();
  if (!state.menus[k]) state.menus[k] = state.mode === 'custom' ? {} : templateMenu(tplOf());
  return state.menus[k];
}
const menuCount = m => Object.values(m).reduce((a, l) => a + l.length, 0);
const courseKeys = m => Object.keys(m).filter(k => m[k]?.length);
const itemName = it => (it.id ? it.as || byId(it.id)?.name : it.name) || '';
const needsConfirm = it => !!it.id && (it.confirm ?? ADVANCE.has(it.id));
const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
const TIMES = (() => { const out = []; for (let m = 7 * 60; m <= 23 * 60; m += 30) { const h = Math.floor(m / 60), mm = m % 60, v = `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; out.push([v, `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`]); } return out; })();
const fmtTime = v => (TIMES.find(t => t[0] === v) || [, ''])[1];
const CAT_LABEL = id => COURSE_LABELS[id] || id;
const prefLabel = () => PREFS.find(p => p.id === state.pref).label;

/* ---------------- photo panel ---------------- */
const imgs = [...document.querySelectorAll('.cel-photo .ph')], cap = document.querySelector('.cel-cap');
let front = 0;
function setPhoto(o, instant) {
  const next = imgs[1 - front], cur = imgs[front];
  const show = () => {
    next.classList.add('on'); cur.classList.remove('on'); front = 1 - front;
    cap.classList.remove('in'); void cap.offsetWidth; cap.textContent = o.line; cap.classList.add('in');
  };
  next.alt = o.alt;
  if (next.getAttribute('src') === o.photo && next.complete) return show();
  next.onload = show; next.src = o.photo;
  if (instant) { next.classList.add('instant'); cur.classList.add('instant'); setTimeout(() => imgs.forEach(i => i.classList.remove('instant')), 50); }
}
// warm the other photos once things settle
('requestIdleCallback' in window ? requestIdleCallback : f => setTimeout(f, 2000))(() => OCCASIONS.forEach(o => { const i = new Image(); i.src = o.photo; }));

/* ---------------- step 1 ---------------- */
function s1() {
  const o = occ(), stops = [...GUEST_STOPS, 'custom'];
  const stopOn = GUEST_STOPS.includes(state.guests) ? state.guests : 'custom';
  const idx = stops.indexOf(stopOn);
  const showMore = state.showMore || (o && o.more);
  return `<div class="step" data-step="1">
    <h2 class="sh">What are we celebrating?</h2>
    <div class="occ" role="radiogroup" aria-label="Occasion" data-field="occasion">
      ${OCCASIONS.filter(x => !x.more || showMore).map(x => `
        <label class="chip${state.occasion === x.id ? ' on' : ''}"><input type="radio" name="occ" value="${x.id}"${state.occasion === x.id ? ' checked' : ''}>${ic(x.icon)}<span>${esc(x.label)}</span>${ic('check', 'tick')}</label>`).join('')}
      ${showMore ? '' : `<button type="button" class="more" data-more>More occasions${ic('chev')}</button>`}
    </div>
    <p class="err" data-err="occasion"></p>

    <div class="when">
      <div class="fld" data-field="date">
        <label for="evDate">Event date</label>
        <div class="ctl">${ic('calendar')}<input type="date" id="evDate" min="${today}" value="${state.date}" required></div>
        <p class="err" data-err="date"></p>
      </div>
      <span class="vr" aria-hidden="true"></span>
      <div class="fld" data-field="time">
        <label for="evTime">Time</label>
        <div class="ctl">${ic('clock')}<select id="evTime" required><option value="">Select a time</option>${TIMES.map(([v, l]) => `<option value="${v}"${state.time === v ? ' selected' : ''}>${l}</option>`).join('')}</select>${ic('chev', 'dd-chev')}</div>
        <p class="err" data-err="time"></p>
      </div>
    </div>

    <h2 class="sh">How many guests?</h2>
    <div class="guests" data-field="guests">
      <div class="gs" role="radiogroup" aria-label="Guest count" style="--fill:${(idx / (stops.length - 1)) * 100}%">
        <span class="gs-track" aria-hidden="true"><i></i></span>
        ${stops.map(s => `<label class="gs-stop${s === stopOn ? ' on' : ''}"><input type="radio" name="gstop" value="${s}"${s === stopOn ? ' checked' : ''}><b aria-hidden="true"></b><span>${s === 'custom' ? 'Custom' : s}</span></label>`).join('')}
      </div>
      <span class="vr" aria-hidden="true"></span>
      <label class="gbox">${ic('guests')}<input type="number" id="evGuests" inputmode="numeric" min="${MIN_GUESTS}" max="5000" value="${state.guests}" aria-label="Number of guests"><span>guests</span></label>
    </div>
    <p class="err" data-err="guests"></p>

    <div class="modes" role="radiogroup" aria-label="Menu">
      <label class="mode${state.mode === 'curated' ? ' on' : ''}${forcedCustom() ? ' off' : ''}">
        <input type="radio" name="mode" value="curated"${state.mode === 'curated' ? ' checked' : ''}${forcedCustom() ? ' disabled' : ''}>
        ${ic('cloche', 'mi')}<span class="mt"><b>Choose a curated menu</b><small>${forcedCustom() ? `For up to ${CURATED_MAX} guests` : 'Suggested menus for your occasion'}</small></span>${ic('check', 'tick')}
      </label>
      <label class="mode${state.mode === 'custom' ? ' on' : ''}">
        <input type="radio" name="mode" value="custom"${state.mode === 'custom' ? ' checked' : ''}>
        ${ic('chef', 'mi')}<span class="mt"><b>Create your own menu</b><small>Select dishes or add a special request</small></span><em class="badge">For 100+ guests</em>${ic('check', 'tick')}
      </label>
    </div>

    <div class="s-nav"><span></span><button type="button" class="cta" data-next>Find my celebration menu${ic('arrow')}</button></div>
  </div>`;
}

/* ---------------- step 2 ---------------- */
function dishChip(it, cat) {
  const d = it.id ? byId(it.id) : null;
  return `<li class="dish${d ? '' : ' special'}">${d ? dot(d) : ic('sparkle', 'sp')}<span>${esc(itemName(it))}${needsConfirm(it) ? AST : ''}</span><button type="button" class="rm" data-rm="${cat}" data-key="${esc(it.id || 'x:' + it.name)}" aria-label="Remove ${esc(itemName(it))}">${ic('x')}</button></li>`;
}
const confirmNote = m => (Object.values(m).flat().some(needsConfirm) ? `<p class="ast-note"><b>*</b> Needs advance confirmation from the kitchen.</p>` : '');
const prefRow = () => `<div class="pref" role="radiogroup" aria-label="Food preference"><span>Food preference</span>
  ${PREFS.map(p => `<label class="pill${state.pref === p.id ? ' on' : ''}">${p.id === 'mixed' ? '' : dot({ diet: p.id })}<input type="radio" name="pref" value="${p.id}"${state.pref === p.id ? ' checked' : ''}>${esc(p.label)}</label>`).join('')}</div>`;
// rank menus by food preference: matching menus first, then mixed, keeping the sheet's order
const RANK = { veg: { veg: 0, mixed: 1, nonveg: 2 }, nonveg: { nonveg: 0, mixed: 1, veg: 2 } };
const ranked = () => (RANK[state.pref] ? [...tpls()].sort((a, b) => RANK[state.pref][a.pref] - RANK[state.pref][b.pref]) : tpls());
const tipHtml = () => (TIPS[state.occasion] ? `<p class="tip">${ic('sparkle', 'sp')}<span>${esc(TIPS[state.occasion]).replace(/\{(.+?)\}/g, (_, n) => {
  const t = tpls().find(x => esc(x.name) === n); return t ? `<button type="button" class="link" data-usetpl="${t.id}">${n}</button>` : n;
})}</span></p>` : '');
function tplCard(t, cur, rec) {
  const names = t.courses.flatMap(c => c.items.map(itemName)), n = names.length;
  return `<label class="tpl${t.id === cur.id ? ' on' : ''}"><input type="radio" name="tpl" value="${t.id}"${t.id === cur.id ? ' checked' : ''}>
    ${t.id === rec.id ? '<em class="badge">Recommended</em>' : ''}
    <b>${esc(t.name)}${t.advance ? AST : ''}</b>
    <span class="tag ${t.pref}">${esc(t.tag)}</span>
    <small>${esc(names.slice(0, 5).join(' · '))}${n > 5 ? ` · +${n - 5} more` : ''}</small>
    <span class="n">${n} dishes</span>${ic('check', 'tick')}
  </label>`;
}
function s2() {
  const o = occ(), m = menu();
  const head = `<header class="s2-head">
      <h2 class="sh">${state.mode === 'custom' ? 'Build your menu' : 'Choose your menu'}</h2>
      <p class="meta">${esc(o.label)} · ${state.guests} guests · ${esc(fmtDate(state.date))}, ${esc(fmtTime(state.time))}</p>
    </header>`;
  const nav = `<div class="s-nav"><button type="button" class="ghost" data-back>${ic('back')}Back</button><button type="button" class="cta" data-next>Review my enquiry${ic('arrow')}</button></div><p class="err center" data-err="menu"></p>`;

  if (state.mode === 'curated') {
    const tpl = tplOf(), rec = recTpl(), keys = Object.keys(m);
    const absent = CATEGORIES.filter(c => !keys.includes(c.id) && !keys.some(k => CAT_LABEL(k) === c.label));
    return `<div class="step" data-step="2">${head}
      ${prefRow()}
      <div class="tpls" role="radiogroup" aria-label="Menus for ${esc(o.label.toLowerCase())}">
        ${ranked().map(t => tplCard(t, tpl, rec)).join('')}
      </div>
      ${tipHtml()}
      <div class="sel-head">
        <h3>${esc(tpl.name)}${tpl.advance ? AST : ''} <span class="tag ${tpl.pref}">${esc(tpl.tag)}</span></h3>
        <button type="button" class="link" data-reset>Reset to suggestion</button>
      </div>
      <p class="hint">Make it yours: remove a dish with ×, or add one. We’ll plan the quantities for ${state.guests} guests.</p>
      ${tpl.note ? `<div class="note">${ic('sparkle', 'sp')}<p>${esc(tpl.note)}</p></div>` : ''}
      <div class="courses">
        ${keys.map(k => catCard(k, m, tpl)).join('')}
      </div>
      ${confirmNote(m)}
      ${absent.length ? `<div class="addcat"><span>Add another course:</span>${absent.map(c => `<button type="button" class="pill" data-addcat="${c.id}">${ic('plus')}${esc(c.label)}</button>`).join('')}</div>` : ''}
      ${nav}</div>`;
  }

  // custom builder
  return `<div class="step" data-step="2">${head}
    ${forcedCustom() ? `<div class="note">${ic('sparkle', 'sp')}<p><b>${state.guests} guests: let’s build it together.</b> Pick dishes from our menu, add anything that isn’t listed, and we’ll plan quantities and service with you.</p></div>` : ''}
    ${prefRow()}
    <div class="from">
      <label for="fromSel">Start from a suggested menu</label>
      <div class="ctl">${ic('cloche')}<select id="fromSel"><option value="">Blank menu</option>${tpls().map(t => `<option value="${t.id}"${state.customFrom === t.id ? ' selected' : ''}>${esc(t.name)} (${esc(t.tag)})</option>`).join('')}</select>${ic('chev', 'dd-chev')}</div>
    </div>
    <div class="bld">
      <div class="bld-find">
        <label class="srch">${ic('search')}<input type="search" id="bldQ" placeholder="Search our menu…" autocomplete="off"><span class="sr-only">Search dishes</span></label>
        <div class="bld-cats" role="group" aria-label="Course">
          <button type="button" class="pill on" data-bcat="all">All</button>
          ${CATEGORIES.map(c => `<button type="button" class="pill" data-bcat="${c.id}">${esc(c.label)}</button>`).join('')}
        </div>
        <ul class="bld-res" aria-live="polite"></ul>
      </div>
      <aside class="bld-menu">
        <h3>Your menu <span class="cnt">${menuCount(m)}</span></h3>
        <div class="bld-sel"></div>
        <form class="unl" data-unlisted>
          <label for="unlIn">Not on our menu?</label>
          <div class="unl-row"><input id="unlIn" type="text" maxlength="60" placeholder="e.g. Mutton dum biryani, gulab jamun"><button type="submit" class="pill solid">${ic('plus')}Add</button></div>
        </form>
      </aside>
    </div>
    ${nav}</div>`;
}
function catCard(key, m, tpl) {
  const items = m[key] || [], note = tpl?.courses.find(c => c.key === key)?.note;
  return `<section class="course" data-cat="${key}">
    <h3>${esc(CAT_LABEL(key))}<span class="cnt">${items.length}</span></h3>
    ${note ? `<p class="cnote">${esc(note)}</p>` : ''}
    <ul class="dishes">${items.map(it => dishChip(it, key)).join('')}
      <li><button type="button" class="add" data-pick="${key}" aria-expanded="false">${ic('plus')}Add</button></li></ul>
    <div class="pick" hidden>
      <label class="srch sm">${ic('search')}<input type="search" placeholder="${key === 'special' ? 'Describe the dish' : 'Search our menu…'}" autocomplete="off"></label>
      <ul class="pick-res"></ul>
    </div>
  </section>`;
}
// sections a course draws from: the builder group's, else those of the dishes already in it
function courseSections(key) {
  const cat = CATEGORIES.find(c => c.id === key); if (cat) return cat.sections;
  return [...new Set((menu()[key] || []).map(it => it.id && byId(it.id)?.section).filter(Boolean))];
}
function pickResults(cat, text) {
  const m = menu(), have = new Set(Object.values(m).flat().map(i => i.id).filter(Boolean));
  const secs = courseSections(cat), t = norm(text);
  const near = d => (secs.includes(d.section) ? 0 : 1);
  const list = DISHES.filter(d => !have.has(d.id) && (t ? norm(d.name + ' ' + d.aka.join(' ')).includes(t) : secs.includes(d.section)))
    .sort((a, b) => near(a) - near(b)).slice(0, 8);
  const exact = list.some(d => norm(d.name) === t);
  return list.map(d => `<li><button type="button" data-add="${cat}" data-id="${d.id}">${dot(d)}<span>${esc(d.name)}${ADVANCE.has(d.id) ? AST : ''}</span>${ic('plus')}</button></li>`).join('')
    + (text.trim() && !exact ? `<li><button type="button" data-add="${cat}" data-name="${esc(text.trim())}" class="unl-opt">${ic('sparkle', 'sp')}<span>Add “${esc(text.trim())}” as a special request</span>${ic('plus')}</button></li>` : '')
    + (!list.length && !text.trim() ? '<li class="none">Type a dish name to search our whole menu.</li>' : '');
}
let bCat = 'all';
const catIdx = d => CATEGORIES.findIndex(c => c.id === categoryOf(d.section));
const secIdx = d => { const i = SECTIONS.findIndex(x => x.id === d.section); return i < 0 ? 99 : i; };
function renderBuilder() {
  const res = stage.querySelector('.bld-res'), sel = stage.querySelector('.bld-sel'); if (!res) return;
  const m = menu(), have = new Set(Object.values(m).flat().map(i => i.id).filter(Boolean));
  const t = norm(stage.querySelector('#bldQ').value);
  const secs = bCat === 'all' ? null : CATEGORIES.find(c => c.id === bCat).sections;
  const list = DISHES.filter(d => (!secs || secs.includes(d.section)) && (!t || norm(d.name + ' ' + d.aka.join(' ')).includes(t)))
    .sort((a, b) => catIdx(a) - catIdx(b) || secIdx(a) - secIdx(b));
  res.innerHTML = list.length
    ? list.map(d => `<li class="${have.has(d.id) ? 'in' : ''}"><span class="nm">${dot(d)}${esc(d.name)}${ADVANCE.has(d.id) ? AST : ''}</span><button type="button" data-toggle="${d.id}" aria-pressed="${have.has(d.id)}" aria-label="${have.has(d.id) ? 'Remove' : 'Add'} ${esc(d.name)}">${ic(have.has(d.id) ? 'check' : 'plus')}</button></li>`).join('')
    : `<li class="none">No “${esc(stage.querySelector('#bldQ').value)}” on our menu. Add it below as a special request.</li>`;
  const keys = courseKeys(m);
  sel.innerHTML = keys.length
    ? keys.map(c => `<div class="sel-g"><h4>${esc(CAT_LABEL(c))}</h4><ul class="dishes">${m[c].map(it => dishChip(it, c)).join('')}</ul></div>`).join('') + confirmNote(m)
    : '<p class="empty">Nothing yet. Tap + to add dishes from our menu, or start from a suggested menu above.</p>';
  stage.querySelector('.bld-menu .cnt').textContent = menuCount(m);
  stage.querySelectorAll('[data-bcat]').forEach(b => b.classList.toggle('on', b.dataset.bcat === bCat));
}

/* ---------------- step 3 ---------------- */
const menuTitle = () => (state.mode === 'custom'
  ? `Your own menu${tplById(state.customFrom) ? `, started from ${tplById(state.customFrom).name}` : ''}`
  : `${tplOf().name} · suggested menu`);
function s3() {
  const o = occ(), m = menu(), keys = courseKeys(m);
  return `<div class="step" data-step="3">
    <header class="s2-head"><h2 class="sh">Review & enquire</h2><p class="meta">Check the details, then send them to us on WhatsApp.</p></header>
    <div class="rv">
      <section class="card rv-ev">
        <header><h3>Your event</h3><button type="button" class="link" data-goto="1">Edit</button></header>
        <dl>
          <div><dt>${ic(o.icon)}Occasion</dt><dd>${esc(o.label)}</dd></div>
          <div><dt>${ic('calendar')}Date</dt><dd>${esc(fmtDate(state.date))}</dd></div>
          <div><dt>${ic('clock')}Time</dt><dd>${esc(fmtTime(state.time))}</dd></div>
          <div><dt>${ic('guests')}Guests</dt><dd>${state.guests}</dd></div>
          <div><dt>${ic('cloche')}Food preference</dt><dd>${esc(prefLabel())}</dd></div>
        </dl>
      </section>
      <section class="card rv-menu">
        <header><h3>Your menu</h3><button type="button" class="link" data-goto="2">Edit</button></header>
        <p class="rv-sub">${esc(menuTitle())} · ${menuCount(m)} dishes</p>
        ${keys.map(c => `<div class="rv-cat"><h4>${esc(CAT_LABEL(c))}</h4><p>${m[c].map(it => esc(itemName(it)) + (needsConfirm(it) ? AST : '')).join(', ')}</p></div>`).join('')}
        ${confirmNote(m)}
      </section>
      <section class="card rv-you">
        <header><h3>A few details <small>(optional)</small></h3></header>
        <div class="row2">
          <label class="fld"><span>Your name</span><div class="ctl">${ic('user')}<input type="text" id="rvName" maxlength="60" value="${esc(state.name)}" autocomplete="name"></div></label>
          <label class="fld"><span>Venue or area</span><div class="ctl">${ic('pin')}<input type="text" id="rvArea" maxlength="80" value="${esc(state.area)}" placeholder="e.g. SR Nagar, Hyderabad"></div></label>
        </div>
        <div class="svc" role="radiogroup" aria-label="Service">
          ${[['delivery', 'Deliver to the venue'], ['pickup', 'We’ll pick it up']].map(([v, l]) => `<label class="pill${state.service === v ? ' on' : ''}"><input type="radio" name="svc" value="${v}"${state.service === v ? ' checked' : ''}>${esc(l)}</label>`).join('')}
        </div>
        <label class="fld"><span>Anything else?</span><textarea id="rvNotes" rows="3" maxlength="400" placeholder="${state.mode === 'curated' && tplOf().tag === 'Mixed versions' ? 'How many veg and non-veg boxes, spice level, timings…' : 'Spice level, Jain or no onion-garlic, veg and non-veg guest counts, serving staff, timings…'}">${esc(state.notes)}</textarea></label>
      </section>
    </div>
    <div class="s-nav"><button type="button" class="ghost" data-back>${ic('back')}Back</button>
      <a class="cta wa" id="sendWa" target="_blank" rel="noopener"><svg aria-hidden="true" class="ic"><use href="#i-wa"/></svg>Send enquiry on WhatsApp</a></div>
    <p class="fine">We reply on WhatsApp to confirm availability and plan quantities with you. Nothing is booked until we confirm.</p>
  </div>`;
}
function message() {
  const o = occ(), m = menu(), keys = courseKeys(m);
  const toConfirm = [...new Set(Object.values(m).flat().filter(needsConfirm).map(itemName))];
  const lines = [
    `Hi Swaadbhar Kitchen, I'd like to plan a celebration.`, '',
    `Occasion: ${o.label}`,
    `Date: ${fmtDate(state.date)}, ${fmtTime(state.time)}`,
    `Guests: ${state.guests}`,
    `Food preference: ${prefLabel()}`,
    `Menu: ${state.mode === 'custom' ? menuTitle() : `${tplOf().name} (suggested menu)`}`,
    ...keys.map(c => `• ${CAT_LABEL(c)}: ${m[c].map(itemName).join(', ')}`),
    ...(toConfirm.length ? [`Needs advance confirmation: ${toConfirm.join(', ')}`] : []),
    ''
  ];
  if (state.name.trim()) lines.push(`Name: ${state.name.trim()}`);
  if (state.area.trim()) lines.push(`Venue/area: ${state.area.trim()}`);
  lines.push(`Service: ${state.service === 'pickup' ? 'Pickup' : 'Delivery to the venue'}`);
  if (state.notes.trim()) lines.push(`Notes: ${state.notes.trim()}`);
  lines.push('', 'Please share availability and next steps. Thank you!');
  return lines.join('\n');
}

/* ---------------- stepper + transitions ---------------- */
const stage = document.getElementById('stage');
const stepBtns = [...document.querySelectorAll('.steps button')];
function syncSteps() {
  stepBtns.forEach((b, i) => {
    const n = i + 1;
    b.closest('li').classList.toggle('on', n === state.step);
    b.closest('li').classList.toggle('done', n < state.step);
    n === state.step ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
  });
  document.querySelector('.steps').style.setProperty('--p', (state.step - 1) / 2);
}
const RENDER = { 1: s1, 2: s2, 3: s3 };
function paint() {
  stage.innerHTML = RENDER[state.step]();
  syncSteps();
  if (state.step === 2) renderBuilder();
  if (state.step === 3) refreshWa();
}
let busy = false;
function goTo(n) {
  if (n === state.step || busy) return;
  if (n > state.step) { for (let s = state.step; s < n; s++) if (!validate(s)) return; }
  const dir = n > state.step ? 1 : -1;
  state.step = n; save();
  const top = document.querySelector('.cel-main').getBoundingClientRect().top + scrollY - 70;
  if (scrollY > top + 10) scrollTo({ top, behavior: reduce.matches ? 'auto' : 'smooth' });
  if (reduce.matches) { paint(); focusStep(); return; }
  busy = true;
  const old = stage.firstElementChild;
  old.classList.add(dir > 0 ? 'out-l' : 'out-r');
  setTimeout(() => {
    paint();
    const el = stage.firstElementChild;
    el.classList.add(dir > 0 ? 'in-r' : 'in-l');
    requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('in-r', 'in-l'); busy = false; }));
    focusStep();
  }, 230);
}
const focusStep = () => { const h = stage.querySelector('.sh'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };

/* ---------------- validation ---------------- */
function setErr(key, msg) {
  const e = stage.querySelector(`[data-err="${key}"]`); if (e) e.textContent = msg || '';
  stage.querySelector(`[data-field="${key}"]`)?.classList.toggle('bad', !!msg);
}
function validate(step) {
  if (step === 1) {
    if (state.step !== 1) return !!(state.occasion && state.date >= today && state.time && state.guests >= MIN_GUESTS);
    const errs = [];
    setErr('occasion', state.occasion ? '' : (errs.push('occasion'), 'Pick an occasion so we can suggest the right menu.'));
    setErr('date', !state.date ? (errs.push('date'), 'Choose the date of your event.') : state.date < today ? (errs.push('date'), 'Choose a date from today onwards.') : '');
    setErr('time', state.time ? '' : (errs.push('time'), 'Choose a time.'));
    setErr('guests', state.guests >= MIN_GUESTS && state.guests <= 5000 ? '' : (errs.push('guests'), `Enter between ${MIN_GUESTS} and 5000 guests.`));
    if (errs.length) {
      const first = stage.querySelector(`[data-field="${errs[0]}"]`);
      first?.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      (first?.querySelector('input:not([type=radio]),select') || first?.querySelector('input'))?.focus({ preventScroll: true });
      return false;
    }
    return true;
  }
  if (step === 2) {
    const ok = menuCount(menu()) > 0;
    if (!ok && state.step === 2) setErr('menu', 'Add at least one dish, or a special request.');
    return ok;
  }
  return true;
}

/* ---------------- events ---------------- */
document.querySelector('.steps').addEventListener('click', e => { const b = e.target.closest('button[data-goto]'); if (b) goTo(+b.dataset.goto); });
stage.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-next]')) return goTo(state.step + 1);
  if (t.closest('[data-back]')) return goTo(state.step - 1);
  const g = t.closest('[data-goto]'); if (g) return goTo(+g.dataset.goto);
  if (t.closest('[data-more]')) { state.showMore = true; save(); paintKeep(); stage.querySelector('.occ input[value="family"]')?.focus(); return; }
  if (t.closest('[data-reset]')) { delete state.menus[menuKey()]; save(); paintKeep(); return; }
  const ac = t.closest('[data-addcat]'); if (ac) { menu()[ac.dataset.addcat] = []; paintKeep(); openPick(ac.dataset.addcat); return; }
  const pk = t.closest('[data-pick]'); if (pk) { openPick(pk.dataset.pick); return; }
  const add = t.closest('[data-add]');
  if (add) {
    const cat = add.dataset.add, m = menu(); (m[cat] ||= []);
    m[cat].push(add.dataset.id ? { id: add.dataset.id } : { name: add.dataset.name, custom: true });
    save(); paintKeep(); openPick(cat); return;
  }
  const rm = t.closest('[data-rm]');
  if (rm) {
    const cat = rm.dataset.rm, key = rm.dataset.key, m = menu();
    m[cat] = (m[cat] || []).filter(it => (it.id || 'x:' + it.name) !== key);
    if (!m[cat].length && state.mode === 'custom') delete m[cat];
    save(); state.step === 2 && state.mode === 'custom' ? renderBuilder() : paintKeep(); return;
  }
  const tg = t.closest('[data-toggle]');
  if (tg) {
    const d = byId(tg.dataset.toggle), m = menu();
    // already on the menu (in any course): remove it; otherwise add it to its course
    const at = Object.keys(m).find(k => m[k].some(it => it.id === d.id)), cat = at || categoryOf(d.section);
    const list = (m[cat] ||= []), i = list.findIndex(it => it.id === d.id);
    i >= 0 ? list.splice(i, 1) : list.push({ id: d.id });
    if (!list.length) delete m[cat];
    save(); renderBuilder(); setErr('menu', ''); return;
  }
  const bc = t.closest('[data-bcat]'); if (bc) { bCat = bc.dataset.bcat; renderBuilder(); return; }
  const ut = t.closest('[data-usetpl]');
  if (ut) {
    state.tpl = ut.dataset.usetpl; save(); paintKeep();
    stage.querySelector(`.tpl input[value="${ut.dataset.usetpl}"]`)?.closest('.tpl').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'nearest' });
  }
});
// keep scroll and focus when re-rendering the same step
function paintKeep() {
  const y = scrollY, id = document.activeElement?.id;
  stage.innerHTML = RENDER[state.step](); syncSteps();
  if (state.step === 2) renderBuilder();
  if (state.step === 3) refreshWa();
  scrollTo(0, y); if (id) document.getElementById(id)?.focus({ preventScroll: true });
}
function openPick(cat) {
  stage.querySelectorAll('.course .pick').forEach(p => { p.hidden = true; p.closest('.course').querySelector('[data-pick]')?.setAttribute('aria-expanded', 'false'); });
  const card = stage.querySelector(`.course[data-cat="${cat}"]`); if (!card) return;
  const p = card.querySelector('.pick'), inp = p.querySelector('input');
  p.hidden = false; card.querySelector('[data-pick]').setAttribute('aria-expanded', 'true');
  p.querySelector('.pick-res').innerHTML = pickResults(cat, inp.value);
  inp.focus({ preventScroll: true });
}
stage.addEventListener('input', e => {
  const t = e.target;
  if (t.closest('.pick')) { const cat = t.closest('.course').dataset.cat; t.closest('.pick').querySelector('.pick-res').innerHTML = pickResults(cat, t.value); return; }
  if (t.id === 'bldQ') return renderBuilder();
  if (t.id === 'evGuests') {
    const v = Math.round(+t.value);
    if (!v) return;
    state.guests = Math.max(1, Math.min(5000, v));
    applyGuests(false);
  }
  if (t.id === 'rvName') state.name = t.value;
  if (t.id === 'rvArea') state.area = t.value;
  if (t.id === 'rvNotes') state.notes = t.value;
  if (state.step === 3) refreshWa();
  save();
});
stage.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'occ') { state.occasion = t.value; state.tpl = null; setPhoto(occ()); setErr('occasion', ''); stage.querySelectorAll('.occ .chip').forEach(c => c.classList.toggle('on', c.querySelector('input').checked)); }
  if (t.id === 'evDate') { state.date = t.value; setErr('date', ''); }
  if (t.id === 'evTime') { state.time = t.value; setErr('time', ''); }
  if (t.name === 'gstop') {
    if (t.value === 'custom') { const gi = stage.querySelector('#evGuests'); gi.focus(); gi.select(); markStop('custom'); }
    else { state.guests = +t.value; applyGuests(true); }
  }
  if (t.id === 'evGuests' && (+t.value < MIN_GUESTS || !t.value)) { t.value = state.guests = Math.max(MIN_GUESTS, +t.value || MIN_GUESTS); applyGuests(true); }
  if (t.name === 'mode') { state.mode = t.value; state.autoCustom = false; stage.querySelectorAll('.mode').forEach(c => c.classList.toggle('on', c.querySelector('input').checked)); }
  if (t.name === 'tpl') { state.tpl = t.value; paintKeep(); }
  if (t.name === 'pref') { state.pref = t.value; state.tpl = null; paintKeep(); stage.querySelector(`.pref input[value="${t.value}"]`)?.focus({ preventScroll: true }); }
  if (t.id === 'fromSel') { state.customFrom = t.value || null; const tp = tplById(t.value); state.menus.custom = tp ? templateMenu(tp) : {}; setErr('menu', ''); renderBuilder(); }
  if (t.name === 'svc') { state.service = t.value; stage.querySelectorAll('.svc .pill').forEach(c => c.classList.toggle('on', c.querySelector('input').checked)); refreshWa(); }
  save();
});
stage.addEventListener('submit', e => {
  if (!e.target.matches('[data-unlisted]')) return;
  e.preventDefault();
  const inp = e.target.querySelector('input'), v = inp.value.trim(); if (!v) return;
  (menu().special ||= []).push({ name: v, custom: true }); inp.value = '';
  save(); renderBuilder(); setErr('menu', ''); inp.focus();
});
stage.addEventListener('keydown', e => {
  if (e.key === 'Escape' && e.target.closest('.pick')) { const cat = e.target.closest('.course'); cat.querySelector('.pick').hidden = true; cat.querySelector('[data-pick]').focus(); }
  if (e.key === 'Enter' && e.target.closest('.pick')) { e.preventDefault(); e.target.closest('.pick').querySelector('.pick-res button')?.click(); }
});
document.addEventListener('click', e => {
  // close open pickers on outside clicks (ignore clicks on controls that just re-rendered the step)
  if (!e.target.isConnected || e.target.closest('.course,[data-addcat],[data-pick],[data-add]')) return;
  stage.querySelectorAll('.course .pick:not([hidden])').forEach(p => { p.hidden = true; });
});

function markStop(v) {
  const stops = [...GUEST_STOPS, 'custom'], i = stops.indexOf(v);
  const gs = stage.querySelector('.gs'); if (!gs) return;
  gs.style.setProperty('--fill', `${(i / (stops.length - 1)) * 100}%`);
  gs.querySelectorAll('.gs-stop').forEach(l => { const on = l.querySelector('input').value === String(v); l.classList.toggle('on', on); l.querySelector('input').checked = on; });
}
function applyGuests(syncBox) {
  if (syncBox) { const gi = stage.querySelector('#evGuests'); if (gi) gi.value = state.guests; }
  markStop(GUEST_STOPS.includes(state.guests) ? state.guests : 'custom');
  setErr('guests', '');
  // more than 100 guests: the custom builder takes over
  if (forcedCustom() && state.mode !== 'custom') { state.mode = 'custom'; state.autoCustom = true; }
  if (!forcedCustom() && state.autoCustom) { state.mode = 'curated'; state.autoCustom = false; }
  const cur = stage.querySelector('.mode input[value=curated]');
  if (cur) {
    cur.disabled = forcedCustom(); cur.closest('.mode').classList.toggle('off', forcedCustom());
    cur.closest('.mode').querySelector('small').textContent = forcedCustom() ? `For up to ${CURATED_MAX} guests` : 'Suggested menus for your occasion';
    stage.querySelectorAll('.mode input').forEach(i => { i.checked = i.value === state.mode; i.closest('.mode').classList.toggle('on', i.checked); });
  }
}
function refreshWa() { const a = document.getElementById('sendWa'); if (a) a.href = waLink(message()); }

// Celebrate menu links while already here: switch occasion in place
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname !== location.pathname) return;
  e.preventDefault(); closeMenus();
  const o = u.searchParams.get('occasion');
  if (OCCASIONS.some(x => x.id === o)) { state.occasion = o; state.tpl = null; setPhoto(occ()); }
  if (+u.searchParams.get('guests') >= MIN_GUESTS) { state.guests = +u.searchParams.get('guests'); applyGuests(true); }
  save();
  if (state.step !== 1) goTo(1); else paintKeep();
  scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
});

/* ---------------- start ---------------- */
if (forcedCustom()) state.mode = 'custom';
setPhoto(occ() || OCCASIONS[0], true);
paint();
