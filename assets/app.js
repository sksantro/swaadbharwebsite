/* Swaadbhar Kitchen — landing page entry point */
import { RESTAURANT, MESSAGES, NAV, HERO_SLIDES, MAP_CREDIT, waLink, telLink, directionsLink, mapEmbedSrc } from './config.js';
import { initHero } from './hero.js';
import { initOdishaMap } from './map.js';
import { DISTRICT_FOOD } from './odisha-food.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---- header ---- */
function navItem(n) {
  return n.action
    ? `<button type="button" data-action="${n.action}">${esc(n.label)}</button>`
    : `<a href="${n.target || n.href}">${esc(n.label)}</a>`;
}
const nav = document.getElementById('nav'), mnav = document.getElementById('mnav'), menuBtn = document.getElementById('menuBtn');
nav.innerHTML = NAV.map(navItem).join('');
mnav.innerHTML = NAV.map(navItem).join('') + `<a href="${waLink(MESSAGES.general)}" target="_blank" rel="noopener" style="color:var(--wa)">WhatsApp Us</a>`;
function setMenu(open) { mnav.hidden = !open; menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); hdr.classList.toggle('solid', open || scrollY > 40); }
menuBtn.onclick = () => setMenu(mnav.hidden);
mnav.addEventListener('click', e => { if (e.target.closest('a,button')) setMenu(false); });

const hdr = document.getElementById('hdr');
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return; ticking = true;
  requestAnimationFrame(() => { hdr.classList.toggle('solid', scrollY > 40 || !mnav.hidden); ticking = false; });
}, { passive: true });

// highlight the nav item for the section in view
const sections = ['home', 'ourFood', 'taste-odisha', 'visit'].map(id => document.getElementById(id));
let navTick = false;
function markNav() {
  navTick = false;
  const line = innerHeight * 0.4;
  let cur = sections[0];
  for (const s of sections) if (s && s.getBoundingClientRect().top <= line) cur = s;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) cur = sections[3];
  if (cur.id === 'ourFood') cur = sections[0].getBoundingClientRect().bottom > line ? sections[0] : cur;
  nav.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + cur.id));
}
addEventListener('scroll', () => { if (!navTick) { navTick = true; requestAnimationFrame(markNav); } }, { passive: true });
markNav();

/* ---- shared links ---- */
document.querySelectorAll('[data-logo]').forEach(img => img.src = RESTAURANT.logo);
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(MESSAGES[a.dataset.wa] || MESSAGES.general); a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-tel]').forEach(a => a.href = telLink());
document.querySelectorAll('[data-dir]').forEach(a => a.href = directionsLink());

/* ---- visit section ---- */
document.getElementById('addr').textContent = RESTAURANT.address;
document.getElementById('services').innerHTML = RESTAURANT.services.map(s => `<li><span class="v-ico"><svg aria-hidden="true"><use href="#${s.icon}"/></svg></span>${esc(s.label)}</li>`).join('');
document.getElementById('hours').textContent = RESTAURANT.openingHours
  ? RESTAURANT.openingHours.map(h => `${h.days}: ${h.time}`).join(' · ')
  : 'Call or WhatsApp us for today’s timings.';

/* ---- reveal-on-scroll (one gentle entrance per block) ---- */
if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('rv-on');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-rv]').forEach(el => io.observe(el));
}
const gmap = document.getElementById('gmap');
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { gmap.src = mapEmbedSrc(); o.disconnect(); } }, { rootMargin: '400px' }).observe(gmap);
document.getElementById('yr').textContent = new Date().getFullYear();
if (RESTAURANT.instagramUrl) { const ig = document.getElementById('igLink'); ig.href = RESTAURANT.instagramUrl; ig.hidden = false; }

/* ---- credits (required by the photo and map licences) ---- */
const photoCredits = [
  ...HERO_SLIDES.filter(s => s.image.credit).map(s => `${esc(s.image.alt)}: ${esc(s.image.credit)} (Wikimedia Commons)`),
  ...Object.values(DISTRICT_FOOD).filter(s => s.image).map(s => `${esc(s.dish)}: <a href="${s.image.page}" target="_blank" rel="noopener">${esc(s.image.credit)}</a>, ${esc(s.image.license)}, via Wikimedia Commons`)
];
document.getElementById('credits').innerHTML =
  `${photoCredits.join('<br>')}<br>Other photos: Unsplash (representative images, not Swaadbhar's own dishes).<br>${esc(MAP_CREDIT)}. <a href="https://www.geoboundaries.org" target="_blank" rel="noopener">geoboundaries.org</a>`;

/* ---- floating WhatsApp: hidden over the story panel and the Visit buttons, so it never covers them ---- */
const fab = document.querySelector('.fab');
const hideFab = new Set();
const fabWatch = (el, key) => el && new IntersectionObserver(([e]) => { e.isIntersecting ? hideFab.add(key) : hideFab.delete(key); fab.classList.toggle('hide', hideFab.size > 0); }, { threshold: 0.15 }).observe(el);
fabWatch(document.getElementById('odStory'), 'story');
fabWatch(document.querySelector('.v-acts'), 'visit');

initHero({ reduceMotion });
initOdishaMap();
