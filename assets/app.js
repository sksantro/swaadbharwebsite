/* Swaadbhar Kitchen — landing page entry point */
import { RESTAURANT, MESSAGES, HERO_SLIDES, MAP_CREDIT, waLink, telLink, directionsLink, mapEmbedSrc } from './config.js';
import { initHero } from './hero.js';
import { initOdishaMap } from './map.js';
import { initNavigation } from './nav.js';
import { NAV_PHOTOS } from './nav-config.js';
import { DISTRICT_FOOD } from './odisha-food.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---- header & menus (assets/nav.js) ---- */
initNavigation();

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
  ...HERO_SLIDES.filter(s => s.image.author).map(s => `${esc(s.image.alt)}: <a href="${s.image.page}" target="_blank" rel="noopener">${esc(s.image.author)}</a>, <a href="${s.image.licenseUrl}" target="_blank" rel="noopener">${esc(s.image.license)}</a>, via ${esc(s.image.source || 'Wikimedia Commons')}`),
  ...Object.values(NAV_PHOTOS).filter(p => p.credit && !Object.values(DISTRICT_FOOD).some(s => s.image?.src === p.src)).map(p => `${esc(p.alt)}: <a href="${p.page}" target="_blank" rel="noopener">${esc(p.credit)}</a>, via Wikimedia Commons`),
  ...Object.values(DISTRICT_FOOD).filter(s => s.image).map(s => `${esc(s.dish)}: <a href="${s.image.page}" target="_blank" rel="noopener">${esc(s.image.credit)}</a>, ${esc(s.image.license)}, via Wikimedia Commons`)
];
document.getElementById('credits').innerHTML =
  `${photoCredits.join('<br>')}<br>Food category photos: Unsplash (Unsplash License; representative images, not Swaadbhar's own dishes).<br>${esc(MAP_CREDIT)}. <a href="https://www.geoboundaries.org" target="_blank" rel="noopener">geoboundaries.org</a>`;

/* ---- floating WhatsApp: hidden over the story panel and the Visit buttons, so it never covers them ---- */
const fab = document.querySelector('.fab');
const hideFab = new Set();
const fabWatch = (el, key) => el && new IntersectionObserver(([e]) => { e.isIntersecting ? hideFab.add(key) : hideFab.delete(key); fab.classList.toggle('hide', hideFab.size > 0); }, { threshold: 0.15 }).observe(el);
fabWatch(document.getElementById('odStory'), 'story');
fabWatch(document.querySelector('.v-acts'), 'visit');

initHero({ reduceMotion });
initOdishaMap();
