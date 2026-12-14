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

/* The band at the top speaks to the moment: the meal you picked, or the time of day. */
const MOODS = {
  all:       { dish: '🍽️', t1: 'Ghar ka swaad,', t2: 'every meal.', line: 'Taste that feels like home. Pick your dishes and send them to us on WhatsApp.' },
  breakfast: { dish: '🥞', t1: 'Breakfast', t2: 'on the table.', line: 'Dahibara aloodam, upma ghuguni, chakuli and hot puri. Mornings that taste like home.' },
  lunch:     { dish: '🍛', t1: 'Lunch,', t2: 'sorted.', line: 'Biryani, dal, rice and curries that taste like Maa made them. Homely taste for every meal.' },
  dinner:    { dish: '🍲', t1: 'No Swiggy', t2: 'tonight?', line: 'Come home to a ghar jaisa dinner: comforting curries, rice and roti-friendly favourites.' },
  evening:   { dish: '☕', t1: 'Evening', t2: 'cravings?', line: 'Aloo chop, mirchi bajji, pakoda and rolls. Perfect for evening cravings.' },
  fastfood:  { dish: '🍜', t1: 'Just one', t2: 'more bite.', line: 'Fried rice, chowmein, rolls, chilli and crispy chicken starters.' },
  search:    { dish: '🔎', t1: 'Looking for', t2: 'something?', line: 'Type a dish and we’ll find it on our menu.' }
};
const hour = new Date().getHours();
const hello = hour < 5 ? 'Late-night hunger?' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
const mealNow = hour >= 6 && hour < 11 ? 'breakfast' : hour >= 11 && hour < 16 ? 'lunch' : hour >= 16 && hour < 19 ? 'evening' : hour >= 19 && hour < 23 ? 'dinner' : null;
document.getElementById('moodHello').textContent = hello;
const moodEls = { t1: document.querySelector('#moodTitle .m1'), t2: document.querySelector('#moodTitle .m2'), line: document.getElementById('moodLine'), dish: document.getElementById('moodDish'), band: document.querySelector('.mood') };
let moodKey = null;
function setMood(st) {
  const key = st.searching ? 'search' : st.meal;
  if (key === moodKey) return;
  const m = MOODS[key] || MOODS.all, first = moodKey === null;
  moodKey = key;
  const apply = () => { moodEls.t1.textContent = m.t1; moodEls.t2.textContent = m.t2; moodEls.line.textContent = m.line; moodEls.dish.textContent = m.dish; };
  if (first || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  moodEls.band.classList.add('swap');
  setTimeout(() => { apply(); moodEls.band.classList.remove('swap'); }, 180);
}

const p = new URLSearchParams(location.search);
const basket = createBasket();
const discovery = initDiscovery({
  root: document.getElementById('fd'),
  basket,
  preset: { meal: p.get('meal') || (p.get('q') ? null : mealNow), diet: p.get('diet'), q: p.get('q') || '' },
  onChange: setMood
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
