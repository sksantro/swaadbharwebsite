/* Header navigation: HeaderNavigation + MegaMenu (one reusable panel) + MobileNavigation + temporary "coming soon" state.
   All content comes from assets/nav-config.js. */
import { NAVIGATION, DESTINATIONS, NAV_PHOTOS } from './nav-config.js';
import { waLink } from './config.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const desktopNav = matchMedia('(min-width: 1024px)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

/* ---------- destinations ---------- */
function destAttrs(key) {
  const d = DESTINATIONS[key];
  if (!d) return { tag: 'span', attrs: '' };
  switch (d.kind) {
    case 'whatsapp': return { tag: 'a', attrs: `href="${waLink(d.message)}" target="_blank" rel="noopener" data-dest="${key}"`, hint: 'WhatsApp' };
    case 'section': return { tag: 'a', attrs: `href="${d.target}" data-dest="${key}"` };
    case 'district': return { tag: 'a', attrs: `href="#taste-odisha" data-dest="${key}"`, hint: 'On the map' };
    case 'page': return { tag: 'a', attrs: `href="${d.href}" data-dest="${key}"` };
    default: return { tag: 'button', attrs: `type="button" data-dest="${key}"`, hint: 'Coming soon' };
  }
}

function scrollToTarget(sel) {
  const el = document.querySelector(sel);
  if (!el) return;
  el.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', sel === '#home' ? location.pathname : sel);
}

// Handles clicks on any [data-dest] element. Returns true if it took over the click.
const onThisPage = d => !!document.querySelector(d.kind === 'district' ? '#taste-odisha' : d.target);

function followDest(el, e) {
  const key = el.dataset.dest, d = DESTINATIONS[key];
  if (!d) return false;
  if ((d.kind === 'section' || d.kind === 'district') && !onThisPage(d)) {
    // another page: the link's own href (resolved against <base href="/">) opens the home page section
    if (d.kind === 'district') try { sessionStorage.setItem('swb-atlas', d.district); } catch { /* ignore */ }
    return false;
  }
  if (d.kind === 'section') { e.preventDefault(); scrollToTarget(d.target); return true; }
  if (d.kind === 'district') {
    e.preventDefault(); scrollToTarget('#taste-odisha');
    setTimeout(() => document.dispatchEvent(new CustomEvent('atlas:select', { detail: d.district })), reduceMotion.matches ? 0 : 450);
    return true;
  }
  if (d.kind === 'soon') { e.preventDefault(); openSoon(key, el); return true; }
  return false; // whatsapp / page: let the link do its job
}

/* ---------- temporary state for pages not built yet ---------- */
let soonEl, soonReturn;
function buildSoon() {
  soonEl = document.createElement('div');
  soonEl.className = 'soon';
  soonEl.hidden = true;
  soonEl.innerHTML = `
    <div class="soon-back" data-close></div>
    <div class="soon-card" role="dialog" aria-modal="true" aria-labelledby="soonTitle" aria-describedby="soonNote">
      <button class="soon-x" type="button" data-close aria-label="Close"><svg aria-hidden="true"><use href="#i-x"/></svg></button>
      <p class="soon-kicker">Coming soon</p>
      <h2 id="soonTitle"></h2>
      <p id="soonNote"></p>
      <div class="soon-acts">
        <a class="btn btn-wa" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Ask on WhatsApp</a>
        <button class="btn btn-line" type="button" data-close>Close</button>
      </div>
    </div>`;
  document.body.append(soonEl);
  soonEl.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSoon(); });
  soonEl.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSoon();
    if (e.key === 'Tab') trapFocus(e, soonEl.querySelector('.soon-card'));
  });
}
function openSoon(key, from) {
  const d = DESTINATIONS[key];
  closeMega(false); closeDrawer(false);
  soonReturn = from && document.contains(from) ? from : document.activeElement;
  soonEl.querySelector('#soonTitle').textContent = d.title;
  soonEl.querySelector('#soonNote').textContent = d.note;
  soonEl.querySelector('.btn-wa').href = waLink(d.message);
  soonEl.hidden = false; void soonEl.offsetWidth; soonEl.classList.add('in');
  document.documentElement.classList.add('lock');
  soonEl.querySelector('.btn-wa').focus();
}
function closeSoon() {
  if (!soonEl || soonEl.hidden) return;
  soonEl.classList.remove('in');
  document.documentElement.classList.remove('lock');
  setTimeout(() => { soonEl.hidden = true; }, 220);
  soonReturn?.focus?.({ preventScroll: true });
}
function trapFocus(e, box) {
  const f = [...box.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')].filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------- HeaderNavigation + MegaMenu ---------- */
let hdr, navList, mega, megaItems, megaIntro, photos, photoCap, openId = null, front = 0, closeTimer, openTimer;

function itemHTML(it, i) {
  const { tag, attrs, hint } = destAttrs(it.dest);
  return `<li><${tag} class="mi" ${attrs} data-photo="${it.photo}" data-i="${i}">
    <span class="mi-title">${esc(it.title)}</span>
    <span class="mi-desc">${esc(it.desc)}${hint ? ` <em class="mi-hint">${hint}</em>` : ''}</span>
  </${tag}></li>`;
}

function buildHeader() {
  hdr = document.getElementById('hdr');
  navList = document.getElementById('navList');
  navList.innerHTML = NAVIGATION.map(n => n.items
    ? `<li><button class="nav-link nav-trig" type="button" id="nt-${n.id}" data-menu="${n.id}" aria-expanded="false" aria-controls="mega">${esc(n.label)}<svg class="chev" aria-hidden="true" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></li>`
    : `<li>${(({ tag, attrs }) => `<${tag} class="nav-link" ${attrs}>${esc(n.label)}</${tag}>`)(destAttrs(n.dest))}</li>`).join('');

  mega = document.createElement('div');
  mega.className = 'mega'; mega.id = 'mega'; mega.hidden = true;
  mega.setAttribute('role', 'region');
  mega.innerHTML = `<div class="mega-in">
      <div class="mega-main"><p class="mega-intro"></p><ul class="mega-items"></ul></div>
      <figure class="mega-photo"><img alt="" decoding="async"><img alt="" decoding="async"><figcaption></figcaption></figure>
    </div>`;
  hdr.append(mega);
  megaItems = mega.querySelector('.mega-items');
  megaIntro = mega.querySelector('.mega-intro');
  photos = [...mega.querySelectorAll('.mega-photo img')];
  photoCap = mega.querySelector('figcaption');

  // warm the featured photos once the page has settled
  const warm = () => Object.values(NAV_PHOTOS).forEach(p => { const i = new Image(); i.src = p.src; });
  'requestIdleCallback' in window ? requestIdleCallback(warm, { timeout: 4000 }) : setTimeout(warm, 2500);

  // hover intent
  navList.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || !finePointer.matches) return;
    const t = e.target.closest('.nav-link'); if (!t) return;
    clearTimeout(closeTimer); clearTimeout(openTimer);
    if (t.dataset.menu) openTimer = setTimeout(() => openMega(t.dataset.menu), openId ? 0 : 90);
    else closeTimer = setTimeout(() => closeMega(), 160);
  });
  hdr.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(openTimer); closeTimer = setTimeout(() => closeMega(), 200); } });
  mega.addEventListener('pointerenter', () => clearTimeout(closeTimer));

  // click to open / toggle
  navList.addEventListener('click', e => {
    const t = e.target.closest('.nav-link'); if (!t) return;
    if (t.dataset.menu) { e.preventDefault(); openId === t.dataset.menu ? closeMega() : openMega(t.dataset.menu); return; }
    closeMega(false); followDest(t, e);
  });

  // keyboard
  navList.addEventListener('keydown', e => {
    const t = e.target.closest('.nav-trig'); if (!t) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); openMega(t.dataset.menu); focusItem(0); }
    if (e.key === 'Escape') closeMega();
  });
  mega.addEventListener('keydown', e => {
    const items = [...megaItems.querySelectorAll('.mi')];
    const i = items.indexOf(document.activeElement);
    const go = n => { e.preventDefault(); items[(n + items.length) % items.length].focus(); };
    if (e.key === 'Escape') { e.preventDefault(); closeMega(); return; }
    if (i < 0) return;
    if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === 'ArrowDown') go(i + 2 < items.length ? i + 2 : i + 1);
    else if (e.key === 'ArrowUp') { if (i < 2) { e.preventDefault(); document.getElementById(`nt-${openId}`).focus(); } else go(i - 2); }
  });
  mega.addEventListener('click', e => {
    const a = e.target.closest('.mi'); if (!a) return;
    followDest(a, e);
    closeMega(false);
  });
  // photo follows the item under the pointer or focus
  const swap = e => { const a = e.target.closest('.mi'); if (a) setPhoto(a.dataset.photo); };
  mega.addEventListener('pointerover', swap);
  mega.addEventListener('focusin', swap);

  hdr.addEventListener('focusout', e => { if (openId && !hdr.contains(e.relatedTarget)) closeMega(false); });
  document.addEventListener('click', e => { if (openId && !hdr.contains(e.target)) closeMega(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && openId) closeMega(); });
  desktopNav.addEventListener('change', () => { closeMega(false); closeDrawer(false); });
}

function focusItem(i) { requestAnimationFrame(() => megaItems.querySelectorAll('.mi')[i]?.focus()); }

function setPhoto(key, instant) {
  const p = NAV_PHOTOS[key]; if (!p) return;
  const cur = photos[front];
  if (cur.dataset.key === key) return;
  const next = photos[1 - front];
  next.dataset.key = key; next.src = p.src; next.alt = p.alt;
  const show = () => {
    next.classList.toggle('instant', !!instant); cur.classList.toggle('instant', !!instant);
    next.classList.add('on'); cur.classList.remove('on'); front = 1 - front;
    photoCap.textContent = p.credit ? `Photo: ${p.credit}` : '';
  };
  next.complete ? show() : (next.onload = show, setTimeout(show, 250));
}

function openMega(id) {
  const n = NAVIGATION.find(x => x.id === id); if (!n) return;
  clearTimeout(closeTimer);
  const switching = openId && openId !== id;
  openId = id;
  navList.querySelectorAll('.nav-trig').forEach(b => { const on = b.dataset.menu === id; b.setAttribute('aria-expanded', on); b.classList.toggle('open', on); });
  mega.setAttribute('aria-labelledby', `nt-${id}`);
  const fill = () => {
    megaIntro.textContent = n.intro || '';
    megaItems.innerHTML = n.items.map(itemHTML).join('');
    megaItems.classList.toggle('odd', n.items.length % 2 === 1);
    setPhoto(n.items[0].photo, !switching && mega.hidden);
  };
  if (mega.hidden) {
    fill(); mega.hidden = false; void mega.offsetWidth; mega.classList.add('in');
  } else if (switching) {
    mega.classList.add('swap');
    setTimeout(() => { fill(); mega.classList.remove('swap'); }, 120);
  }
  hdr.classList.add('mega-open');
}

function closeMega(returnFocus = true) {
  if (!openId) return;
  const trig = document.getElementById(`nt-${openId}`);
  openId = null;
  navList.querySelectorAll('.nav-trig').forEach(b => { b.setAttribute('aria-expanded', 'false'); b.classList.remove('open'); });
  mega.classList.remove('in');
  hdr.classList.remove('mega-open');
  setTimeout(() => { if (!openId) mega.hidden = true; }, 200);
  if (returnFocus && mega.contains(document.activeElement)) trig?.focus();
}

/* ---------- MobileNavigation ---------- */
let drawer, menuBtn, drawerReturn;
function buildDrawer() {
  menuBtn = document.getElementById('menuBtn');
  drawer = document.createElement('div');
  drawer.className = 'mdrawer'; drawer.id = 'mdrawer'; drawer.hidden = true;
  const groups = NAVIGATION.map(n => {
    if (!n.items) {
      const { tag, attrs } = destAttrs(n.dest);
      return `<li><${tag} class="md-link" ${attrs}>${esc(n.label)}</${tag}></li>`;
    }
    return `<li class="md-group">
      <button class="md-link md-trig" type="button" aria-expanded="false" aria-controls="md-${n.id}" id="mdt-${n.id}">${esc(n.label)}<svg class="chev" aria-hidden="true" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="md-panel" id="md-${n.id}" role="region" aria-labelledby="mdt-${n.id}"><ul>${n.items.map(it => {
        const { tag, attrs, hint } = destAttrs(it.dest);
        return `<li><${tag} class="md-item" ${attrs} tabindex="-1"><span class="mi-title">${esc(it.title)}</span><span class="mi-desc">${esc(it.desc)}${hint ? ` <em class="mi-hint">${hint}</em>` : ''}</span></${tag}></li>`;
      }).join('')}</ul></div></li>`;
  }).join('');
  drawer.innerHTML = `
    <div class="md-back" data-close></div>
    <div class="md-sheet" role="dialog" aria-modal="true" aria-label="Menu">
      <div class="md-top">
        <img src="assets/logo.webp" width="48" height="48" alt="Swaadbhar Kitchen logo">
        <button class="md-x" type="button" data-close aria-label="Close menu"><svg aria-hidden="true"><use href="#i-x"/></svg></button>
      </div>
      <nav aria-label="Mobile"><ul class="md-list">${groups}</ul></nav>
      <div class="md-foot">
        <a class="btn btn-wa" data-wa-drawer target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>WhatsApp Us</a>
      </div>
    </div>`;
  document.body.append(drawer);
  drawer.querySelector('[data-wa-drawer]').href = waLink('Hi Swaadbhar Kitchen, I would like to enquire about food.');

  menuBtn.addEventListener('click', () => drawer.hidden ? openDrawer() : closeDrawer());
  drawer.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { closeDrawer(); return; }
    const trig = e.target.closest('.md-trig');
    if (trig) { toggleGroup(trig); return; }
    const link = e.target.closest('[data-dest], .md-foot a');
    if (!link) return;
    const d = DESTINATIONS[link.dataset.dest];
    if (d && d.kind === 'soon') { followDest(link, e); return; }
    if (d && (d.kind === 'section' || d.kind === 'district') && !onThisPage(d)) { followDest(link, e); closeDrawer(false); return; }
    if (d && (d.kind === 'section' || d.kind === 'district')) {
      e.preventDefault(); closeDrawer(false);
      setTimeout(() => followDest(link, { preventDefault() {} }), 330);
      return;
    }
    closeDrawer(false); // WhatsApp and real pages: let the link open
  });
  drawer.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab') trapFocus(e, drawer.querySelector('.md-sheet'));
  });
}
function toggleGroup(trig) {
  const open = trig.getAttribute('aria-expanded') !== 'true';
  drawer.querySelectorAll('.md-trig').forEach(t => {
    const on = t === trig && open;
    t.setAttribute('aria-expanded', on);
    t.parentElement.classList.toggle('open', on);
    t.parentElement.querySelectorAll('.md-item').forEach(a => a.setAttribute('tabindex', on ? '0' : '-1'));
  });
}
function openDrawer() {
  drawerReturn = document.activeElement;
  drawer.hidden = false; void drawer.offsetWidth; drawer.classList.add('in');
  menuBtn.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.add('lock');
  drawer.querySelector('.md-x').focus();
}
function closeDrawer(returnFocus = true) {
  if (!drawer || drawer.hidden) return;
  drawer.classList.remove('in');
  menuBtn.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('lock');
  setTimeout(() => { drawer.hidden = true; }, 320);
  if (returnFocus) (drawerReturn || menuBtn).focus?.({ preventScroll: true });
}

/* ---------- header state: solid on scroll, active section ---------- */
function trackHeader() {
  const watched = NAVIGATION.filter(n => n.section).map(n => ({ n, el: document.getElementById(n.section) })).filter(x => x.el);
  let tick = false;
  const update = () => {
    tick = false;
    hdr.classList.toggle('solid', scrollY > 40 || document.documentElement.matches('.hero-banners, .solid-hdr'));
    const line = innerHeight * 0.4;
    const fixed = document.body.dataset.navCurrent; // pages other than home name their own menu item
    if (fixed) {
      navList.querySelectorAll('.nav-link').forEach(el => el.toggleAttribute('aria-current', el.dataset.menu === fixed));
      return;
    }
    let cur = watched[0];
    for (const w of watched) if (w.el.getBoundingClientRect().top <= line) cur = w;
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) cur = watched[watched.length - 1];
    navList.querySelectorAll('.nav-link').forEach(el => {
      const id = el.dataset.menu || NAVIGATION.find(n => n.dest && el.dataset.dest === n.dest)?.id;
      el.toggleAttribute('aria-current', !!cur && id === cur.n.id);
    });
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* Open one menu from elsewhere on the page (used by the hero banner buttons):
   the mega panel where the desktop nav is showing, the drawer otherwise. */
export function openMenu(id) {
  const trig = navList && navList.querySelector(`[data-menu="${id}"]`);
  if (trig && trig.offsetParent !== null) {
    if (scrollY > 0) scrollTo({ top: 0, behavior: 'smooth' });
    if (openId !== id) openMega(id);
    return;
  }
  if (!drawer) return;
  if (drawer.hidden) openDrawer();
  const t = document.getElementById(`mdt-${id}`);
  if (t && t.getAttribute('aria-expanded') !== 'true') toggleGroup(t);
}

export function closeMenus() { closeMega(false); closeDrawer(false); }

export function initNavigation() {
  if (!document.getElementById('navList')) return;
  buildSoon();
  buildHeader();
  buildDrawer();
  trackHeader();
}
