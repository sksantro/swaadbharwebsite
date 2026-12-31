/* Order panel: your thali. A brass plate at the bottom of the screen fills with the dishes you add
   and opens the panel, as a side panel on wide screens and a sheet
   on phones. One send button. */
import { dietIcon, esc, stepperHTML } from './dish-card.js';
import { cutSrc } from './catalog.js';

/* a brass thali from above: beaten rim, a ring of petals, and three empty katoris waiting to be filled */
const turn = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');
const PLATE = `<svg viewBox="-100 -100 200 200"><defs>
  <radialGradient id="th-w" cx=".38" cy=".3" r=".85"><stop stop-color="#FFE9B0"/><stop offset=".45" stop-color="#DFA94C"/><stop offset="1" stop-color="#8F5716"/></radialGradient>
  <linearGradient id="th-r" x1=".15" y1="0" x2=".85" y2="1"><stop stop-color="#FFEFC2"/><stop offset=".3" stop-color="#C98B32"/><stop offset=".55" stop-color="#F2CB7A"/><stop offset="1" stop-color="#7A450F"/></linearGradient>
  <radialGradient id="th-k" cx=".5" cy=".62" r=".6"><stop stop-color="#E9B95F"/><stop offset=".75" stop-color="#8A5215"/><stop offset="1" stop-color="#5E340A"/></radialGradient></defs>
  <circle r="98" fill="url(#th-r)"/><circle r="84" fill="#7A450F"/><circle r="81.5" fill="url(#th-w)"/>
  ${turn(28, a => `<circle cy="-91" r="2.4" fill="#7A450F" opacity=".55" transform="rotate(${a})"/>`)}
  <g fill="none" stroke="#8F5716" stroke-width="1.3" opacity=".6"><circle r="72"/><circle r="15"/>${turn(8, a => `<path d="M0-15Q7-25 0-34-7-25 0-15" transform="rotate(${a})"/>`)}</g>
  <g class="kats">${turn(3, a => `<g transform="rotate(${a}) translate(0 -43)"><circle cy="3" r="25" fill="#3A1C04" opacity=".32"/><circle r="24" fill="url(#th-r)"/><circle r="19.5" fill="url(#th-k)"/></g>`)}</g></svg>`;

export function initBasketPanel({ panel, bar, basket }) {
  panel.innerHTML = `
    <div class="eb-head">
      <h2 id="ebTitle" tabindex="-1">Your order</h2>
      <span class="eb-count" aria-live="polite"></span>
      <button class="eb-x" type="button" aria-label="Close your order"><svg aria-hidden="true"><use href="#i-x"/></svg></button>
    </div>
    <div class="eb-empty"><p><b>Your thali is empty.</b> Tap Add on any dish to start.</p></div>
    <ul class="eb-lines"></ul>
    <div class="eb-foot">
      <label class="eb-note"><span>Note for the kitchen <i>(optional)</i></span>
        <textarea rows="2" maxlength="300" placeholder="e.g. Takeaway around 1 pm"></textarea></label>
      <a class="btn btn-wa eb-send" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Order on WhatsApp</span></a>
      <p class="eb-fine">Opens WhatsApp with your list. We reply with availability and the total.</p>
      <button class="eb-clear" type="button">Clear all</button>
    </div>`;
  panel.setAttribute('aria-labelledby', 'ebTitle');
  bar.innerHTML = `<button class="eb-open" type="button" aria-haspopup="dialog"><span class="thali" aria-hidden="true">${PLATE}<b></b></span><span class="eb-bar-txt"></span><span class="eb-bar-go">View order<svg aria-hidden="true"><use href="#i-arrow"/></svg></span></button>`;

  const lines = panel.querySelector('.eb-lines'), count = panel.querySelector('.eb-count');
  const send = panel.querySelector('.eb-send'), note = panel.querySelector('textarea');
  const backdrop = document.createElement('div'); backdrop.className = 'eb-back'; backdrop.hidden = true;
  panel.before(backdrop);
  note.value = basket.note;

  const always = document.body.classList.contains('page-market'); // the empty thali invites on the menu page
  const thali = bar.querySelector('.thali b');
  /* the last six dishes sit in a ring; one that stays keeps its element, so only a new one drops in */
  function drawThali(ls) {
    const show = ls.slice(-6), R = show.length > 1 ? 27 : 0;
    const have = new Map([...thali.children].map(e => [e.dataset.id, e]));
    show.forEach(({ dish }, i) => {
      let e = have.get(dish.id); have.delete(dish.id);
      if (!e) {
        e = document.createElement('i'); e.dataset.id = dish.id;
        const src = cutSrc(dish.id); src ? e.innerHTML = `<img src="${src}" alt="">` : e.className = `kat kat-${dish.diet}`;
        thali.append(e);
      }
      const t = i / show.length * Math.PI * 2 - Math.PI / 2;
      e.style.left = `${50 + Math.cos(t) * R}%`; e.style.top = `${50 + Math.sin(t) * R}%`; e.style.setProperty('--w', show.length > 1 ? '40%' : '74%');
    });
    have.forEach(e => e.remove());
  }

  let lastN = basket.count();
  function render() {
    const ls = basket.lines(), n = basket.count();
    panel.classList.toggle('is-empty', !ls.length);
    count.textContent = ls.length ? `${n} item${n === 1 ? '' : 's'}` : '';
    lines.innerHTML = ls.map(({ dish, qty }) => `<li data-id="${dish.id}">
      <span class="eb-name">${esc(dish.name)}</span>${dietIcon(dish.diet)}<span class="act">${stepperHTML(dish, qty)}</span>
    </li>`).join('');
    if (ls.length) { send.href = basket.whatsappUrl(); send.removeAttribute('aria-disabled'); send.querySelector('span').textContent = 'Order on WhatsApp'; }
    else { send.removeAttribute('href'); send.setAttribute('aria-disabled', 'true'); send.querySelector('span').textContent = 'Add a dish to start'; }
    bar.querySelector('.eb-bar-txt').textContent = n ? `${n} on your thali` : 'Tap a dish to fill your thali';
    bar.classList.toggle('is-empty', !n);
    if (n !== lastN && !document.hidden) { bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump'); }
    lastN = n;
    drawThali(ls);
    bar.hidden = !ls.length && !always;
    document.body.classList.toggle('has-basket', !!ls.length);
  }

  lines.addEventListener('click', e => {
    const b = e.target.closest('[data-inc],[data-dec]'); if (!b) return;
    const id = b.dataset.dec || b.dataset.inc, kind = b.dataset.dec ? 'dec' : 'inc';
    kind === 'dec' ? basket.remove(id) : basket.add(id);
    (lines.querySelector(`[data-${kind}="${id}"]`) || panel.querySelector('h2')).focus({ preventScroll: true });
  });
  note.addEventListener('input', () => { basket.setNote(note.value); if (basket.size()) send.href = basket.whatsappUrl(); });
  panel.querySelector('.eb-clear').addEventListener('click', () => { basket.clear(); note.value = ''; });
  send.addEventListener('click', e => { if (!basket.size()) e.preventDefault(); });

  // sheet
  let ret = null;
  function open() {
    ret = document.activeElement;
    backdrop.hidden = false; panel.classList.add('open'); document.documentElement.classList.add('lock');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    requestAnimationFrame(() => backdrop.classList.add('in'));
    panel.querySelector('.eb-x').focus();
  }
  function close() {
    panel.classList.remove('open'); backdrop.classList.remove('in'); document.documentElement.classList.remove('lock');
    panel.removeAttribute('role'); panel.removeAttribute('aria-modal');
    setTimeout(() => { backdrop.hidden = true; }, 260);
    (ret && document.contains(ret) ? ret : bar.querySelector('.eb-open'))?.focus?.();
  }
  bar.querySelector('.eb-open').addEventListener('click', open);
  panel.querySelector('.eb-x').addEventListener('click', close);
  backdrop.addEventListener('click', close);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });

  panel.addEventListener('keydown', e => { // keep Tab inside the open sheet
    if (e.key !== 'Tab' || !panel.classList.contains('open')) return;
    const f = [...panel.querySelectorAll('a[href],button,textarea')].filter(x => x.offsetParent);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener('order:open', open);

  basket.subscribe(change => { if (change.reloaded) note.value = basket.note; render(); });
  render();
}
