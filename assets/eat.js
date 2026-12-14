/* Eat Now — the digital menu book (/eat/). Entry point. */
import { RESTAURANT, MESSAGES, waLink } from './config.js';
import { initNavigation, closeMenus } from './nav.js';
import { createBasket } from './basket.js';
import { initMenuBook } from './book.js';
import { initBasketPanel } from './basket-panel.js';

initNavigation();
document.querySelectorAll('[data-logo]').forEach(img => img.src = '/' + RESTAURANT.logo);
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(MESSAGES[a.dataset.wa] || MESSAGES.general); a.target = '_blank'; a.rel = 'noopener'; });
document.getElementById('yr').textContent = new Date().getFullYear();

// with no chapter in the link, open the one that fits the time of day
const hour = new Date().getHours();
const mealNow = hour < 11 && hour >= 5 ? 'breakfast' : hour < 16 && hour >= 11 ? 'lunch' : hour < 19 && hour >= 16 ? 'evening' : 'dinner';
const p = new URLSearchParams(location.search);
const basket = createBasket();
const book = initMenuBook({
  root: document.getElementById('book'),
  search: document.getElementById('find'),
  dietGroup: document.getElementById('diet'),
  basket,
  preset: { meal: p.get('meal') || mealNow, diet: p.get('diet'), q: p.get('q') || '' }
});
initBasketPanel({ panel: document.getElementById('basket'), bar: document.getElementById('basketBar'), basket });

// Eat Now menu links while already on this page: turn to that chapter, no reload.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  if (a.classList.contains('skip')) { e.preventDefault(); document.querySelector('.bk-tabs [aria-selected=true]')?.focus(); return; }
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname !== location.pathname) return;
  e.preventDefault();
  closeMenus();
  book.setFilters({ meal: u.searchParams.get('meal'), diet: u.searchParams.get('diet') || undefined, q: u.searchParams.get('q') || '' });
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
