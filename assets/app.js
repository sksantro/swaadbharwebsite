/* Swaadbhar Kitchen — landing page entry point */
import { RESTAURANT, MESSAGES, HERO_SLIDES, MAP_CREDIT, waLink, telLink, directionsLink, mapEmbedSrc } from './config.js';
import { initHero } from './hero.js';
import { initOdishaMap } from './map.js';
import { initNavigation } from './nav.js';
import { createBasket } from './basket.js';
import { initBasketPanel } from './basket-panel.js';
import { bindCards, dishesHTML } from './dish-card.js';
import { AISLES, CATALOG, HOME_CHAPTERS, HOME_PICKS, byId } from './catalog.js';
import { DISTRICT_FOOD } from './odisha-food.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---- header and order panel ---- */
const basket = createBasket();
initNavigation({ basket });
initBasketPanel({ panel: document.getElementById('basket'), bar: document.getElementById('basketBar'), basket });

/* ---- order from here: chapters of the menu and a first set of dishes ---- */
document.getElementById('chapters').innerHTML = HOME_CHAPTERS.map(id => AISLES.find(a => a.id === id)).map(a =>
  `<a href="/marketplace/?cat=${a.id}"><img src="${a.image}" alt="" loading="lazy" decoding="async"><span>${esc(a.label)}</span></a>`).join('');
const picks = document.getElementById('picks');
picks.innerHTML = dishesHTML(HOME_PICKS.map(byId).filter(Boolean), basket);
bindCards(picks, basket);
document.getElementById('dishCount').textContent = CATALOG.length;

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
  ...Object.values(DISTRICT_FOOD).filter(s => s.image).map(s => `${esc(s.dish)}: <a href="${s.image.page}" target="_blank" rel="noopener">${esc(s.image.credit)}</a>, ${esc(s.image.license)}, via Wikimedia Commons`)
];
document.getElementById('credits').innerHTML =
  `${photoCredits.join('<br>')}<br>Dish photos are representative.<br>${esc(MAP_CREDIT)}. <a href="https://www.geoboundaries.org" target="_blank" rel="noopener">geoboundaries.org</a>`;

initHero({ reduceMotion });
initOdishaMap();
