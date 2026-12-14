/* EnquiryBasket UI: a sticky panel beside the list on wide screens; on phones a
   slim bar at the bottom that opens the same panel as a sheet. One send button. */
import { dietMark, stepperHTML } from './discover.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sheetMode = matchMedia('(max-width: 900px)');

export function initBasketPanel({ panel, bar, basket }) {
  panel.innerHTML = `
    <div class="eb-head">
      <h2 id="ebTitle">Your plate</h2>
      <span class="eb-count" aria-live="polite"></span>
      <button class="eb-x" type="button" aria-label="Close your plate"><svg aria-hidden="true"><use href="#i-x"/></svg></button>
    </div>
    <div class="eb-empty"><span class="eb-plate" aria-hidden="true">🍽️</span><p><b>Your plate is empty.</b> Add a few favourites and send them to us in one WhatsApp message.</p></div>
    <ul class="eb-lines"></ul>
    <div class="eb-foot">
      <label class="eb-note"><span>Note for the kitchen <i>(optional)</i></span>
        <textarea rows="2" maxlength="300" placeholder="e.g. Takeaway around 1 pm"></textarea></label>
      <a class="btn btn-wa eb-send" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg><span>Send order on WhatsApp</span></a>
      <p class="eb-fine">We’ll confirm what’s cooking today and reply on WhatsApp.</p>
      <button class="eb-clear" type="button">Clear all</button>
    </div>`;
  panel.setAttribute('aria-labelledby', 'ebTitle');
  bar.innerHTML = `<span class="eb-bar-ico" aria-hidden="true">🍽️</span><span class="eb-bar-txt"></span><button class="btn btn-red eb-open" type="button">View plate</button>`;

  const lines = panel.querySelector('.eb-lines'), count = panel.querySelector('.eb-count');
  const send = panel.querySelector('.eb-send'), note = panel.querySelector('textarea');
  const backdrop = document.createElement('div'); backdrop.className = 'eb-back'; backdrop.hidden = true;
  panel.before(backdrop);
  note.value = basket.note;

  let lastN = basket.count();
  function render() {
    const ls = basket.lines(), n = basket.count();
    panel.classList.toggle('is-empty', !ls.length);
    count.textContent = ls.length ? `${n} item${n === 1 ? '' : 's'}` : '';
    lines.innerHTML = ls.map(({ dish, qty }) => `<li data-id="${dish.id}">
      <span class="eb-ico" aria-hidden="true">${dish.icon}</span><span class="eb-name">${dietMark(dish.diet)}${esc(dish.name)}</span>${stepperHTML(dish, qty, { small: true })}
    </li>`).join('');
    if (ls.length) { send.href = basket.whatsappUrl(); send.removeAttribute('aria-disabled'); send.querySelector('span').textContent = 'Send order on WhatsApp'; }
    else { send.removeAttribute('href'); send.setAttribute('aria-disabled', 'true'); send.querySelector('span').textContent = 'Add a dish to start'; }
    bar.querySelector('.eb-bar-txt').innerHTML = `<b>${n} item${n === 1 ? '' : 's'}</b> on your plate`;
    if (n !== lastN && !document.hidden) { bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump'); }
    lastN = n;
    bar.hidden = !ls.length;
    document.body.classList.toggle('has-basket', !!ls.length);
    if (!ls.length && panel.classList.contains('open')) close();
  }

  lines.addEventListener('click', e => {
    const b = e.target.closest('[data-inc],[data-dec],[data-add]'); if (!b) return;
    b.dataset.dec ? basket.remove(b.dataset.dec) : basket.add(b.dataset.inc || b.dataset.add);
    e.stopPropagation();
  });
  note.addEventListener('input', () => { basket.setNote(note.value); if (basket.size()) send.href = basket.whatsappUrl(); });
  panel.querySelector('.eb-clear').addEventListener('click', () => { basket.clear(); note.value = ''; });
  send.addEventListener('click', e => { if (!basket.size()) e.preventDefault(); });

  // phone sheet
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
  sheetMode.addEventListener('change', () => { if (!sheetMode.matches && panel.classList.contains('open')) close(); });

  basket.subscribe(render);
  render();
}
