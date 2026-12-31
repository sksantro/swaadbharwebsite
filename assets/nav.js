/* Header: Home, Marketplace and the order button. Labels and links come from NAV in config.js. */
import { NAV } from './config.js';
import { createBasket } from './basket.js';

export function initNavigation({ basket = createBasket() } = {}) {
  const hdr = document.getElementById('hdr'), list = document.getElementById('navList');
  if (!hdr || !list) return;

  const here = document.body.dataset.navCurrent || 'home';
  list.innerHTML = NAV.map(n =>
    `<li><a class="nav-link" href="${n.href}"${n.id === here ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');

  // order button: pages with an order panel open it, other pages go to the marketplace
  const order = document.getElementById('hdrOrder');
  if (order) {
    const count = order.querySelector('.ho-n');
    const render = () => {
      const n = basket.count();
      count.textContent = n; count.hidden = !n;
      order.setAttribute('aria-label', n ? `Your order, ${n} item${n === 1 ? '' : 's'}` : 'Your order, empty');
    };
    basket.subscribe(render); render();
    order.addEventListener('click', e => {
      if (!document.getElementById('basket')) return;
      e.preventDefault(); document.dispatchEvent(new CustomEvent('order:open'));
    });
  }

  let tick = false;
  const update = () => { tick = false; hdr.classList.toggle('solid', scrollY > 40 || document.documentElement.matches('.hero-banners, .solid-hdr')); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
