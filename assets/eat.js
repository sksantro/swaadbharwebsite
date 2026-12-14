/* Eat Now — food discovery page (/eat/). Entry point. */
import { RESTAURANT, MESSAGES, waLink } from './config.js';
import { initNavigation, closeMenus } from './nav.js';
import { createBasket } from './basket.js';
import { initDiscovery } from './discover.js';
import { initBasketPanel } from './basket-panel.js';

initNavigation();
document.querySelectorAll('[data-logo]').forEach(img => img.src = '/' + RESTAURANT.logo);
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(MESSAGES[a.dataset.wa] || MESSAGES.general); a.target = '_blank'; a.rel = 'noopener'; });
document.getElementById('yr').textContent = new Date().getFullYear();

const p = new URLSearchParams(location.search);
const basket = createBasket();
const discovery = initDiscovery({
  root: document.getElementById('fd'),
  basket,
  preset: { meal: p.get('meal'), diet: p.get('diet'), q: p.get('q') || '' }
});
initBasketPanel({ panel: document.getElementById('basket'), bar: document.getElementById('basketBar'), basket });

// Eat Now menu links while already on this page: switch the filter in place, no reload.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  if (a.classList.contains('skip')) { e.preventDefault(); document.getElementById('fdQ').focus(); return; }
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname !== location.pathname) return;
  e.preventDefault();
  closeMenus();
  const q = u.searchParams;
  discovery.setFilters({ meal: q.get('meal') || 'all', diet: q.get('diet') || 'all', q: q.get('q') || '' });
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
