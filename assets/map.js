/* Interactive Odisha culinary map */
import { FOOD_STORIES, MESSAGES, MAP_DATA_URL, waLink } from './config.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SVGNS = 'http://www.w3.org/2000/svg';

function storyCard(d, s, { closable = false, tray = false } = {}) {
  const img = s.image
    ? `<figure class="card-ph"><img src="${s.image.src}" alt="${esc(s.image.alt)}" loading="lazy" decoding="async">
        <figcaption>Photo: <a href="${s.image.page}" target="_blank" rel="noopener">${esc(s.image.credit)}</a>, ${esc(s.image.license)}</figcaption></figure>`
    : `<div class="card-ph card-noimg"><div><b>${esc(s.dish)}</b><small>We haven't found an openly licensed photo of this dish yet.</small></div></div>`;
  let cta, note;
  if (s.availableAtRestaurant === true) {
    cta = `<a class="btn btn-wa" href="${waLink(MESSAGES.dishAvailable(s.dish))}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Order on WhatsApp</a>`;
    note = 'On the Swaadbhar menu.';
  } else if (s.availableAtRestaurant === false) {
    cta = ''; note = "Part of Odisha's food story. Not on our menu right now.";
  } else {
    cta = `<a class="btn btn-wa" href="${waLink(MESSAGES.dish(s.dish))}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Ask About This Dish</a>`;
    note = "Featured from Odisha's food culture. Ask us if it's being made today.";
  }
  return `<article class="card" data-id="${d.id}" ${tray ? 'role="listitem"' : ''} aria-label="${esc(d.name)}: ${esc(s.dish)}">
    ${closable ? `<button class="card-x" type="button" data-unlock aria-label="Close story"><svg aria-hidden="true"><use href="#i-x"/></svg></button>` : ''}
    ${img}
    <div class="card-body">
      <span class="card-dist"><svg aria-hidden="true"><use href="#i-pin"/></svg>${esc(d.name)}, Odisha</span>
      <h3>${esc(s.dish)}</h3>
      <span class="assoc">${esc(s.association)}</span>
      <p class="story">${esc(s.story)}</p>
      <div class="card-acts">${cta}<span class="card-note">${note}</span></div>
    </div></article>`;
}

function neutralCard(d, closable) {
  const msg = `Hi Swaadbhar Kitchen, I have a food suggestion for ${d.name} district on your Odisha food map.`;
  return `<div class="neutral-card" style="position:relative">
    ${closable ? `<button class="card-x" type="button" data-unlock aria-label="Close"><svg aria-hidden="true"><use href="#i-x"/></svg></button>` : ''}
    <span class="card-dist"><svg aria-hidden="true"><use href="#i-pin"/></svg>Odisha</span>
    <h3>${esc(d.name)}</h3>
    <p>We're still gathering ${esc(d.name)}'s food story, and we'd rather get it right than guess. Know a dish that defines it?</p>
    <div class="card-acts"><a class="btn btn-line" href="${waLink(msg)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Suggest a dish</a></div>
  </div>`;
}

export async function initOdishaMap() {
  const host = document.getElementById('odMap');
  const panel = document.getElementById('odPanel');
  const tray = document.getElementById('odTray');
  const tip = document.getElementById('odTip');
  const select = document.getElementById('odSelect');
  const hoverMQ = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');

  let data;
  try {
    data = await (await fetch(MAP_DATA_URL)).json();
  } catch {
    host.innerHTML = '<p class="od-loading">The map could not load. Please refresh the page.</p>';
    return;
  }
  const byId = Object.fromEntries(data.districts.map(d => [d.id, d]));
  const featured = data.districts.filter(d => FOOD_STORIES[d.id]);

  // ---- build SVG ----
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', data.viewBox.join(' '));
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Map of Odisha showing its 30 districts, with featured food stories marked by pins');
  const gD = document.createElementNS(SVGNS, 'g');
  const gP = document.createElementNS(SVGNS, 'g');
  data.districts.forEach(d => {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d.d);
    p.setAttribute('class', 'dist' + (FOOD_STORIES[d.id] ? ' feat' : ''));
    p.dataset.id = d.id;
    const t = document.createElementNS(SVGNS, 'title'); t.textContent = d.name; p.appendChild(t);
    gD.appendChild(p);
  });
  featured.forEach(d => {
    const s = FOOD_STORIES[d.id];
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'pin'); g.dataset.id = d.id;
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
    g.setAttribute('aria-label', `${d.name}: ${s.dish}`);
    const [x, y] = d.pin;
    const leftLabel = x > data.viewBox[2] * 0.72;
    g.innerHTML = `<circle class="halo" cx="${x}" cy="${y}" r="24"/><circle cx="${x}" cy="${y}" r="26" fill="transparent"/>
      <circle class="ring" cx="${x}" cy="${y}" r="11"/><circle class="core" cx="${x}" cy="${y}" r="5"/>
      <text class="lbl" x="${leftLabel ? x - 18 : x + 18}" y="${y + 6}" text-anchor="${leftLabel ? 'end' : 'start'}">${esc(s.dish)}</text>`;
    gP.appendChild(g);
  });
  svg.append(gD, gP);
  host.innerHTML = ''; host.appendChild(svg); host.removeAttribute('aria-busy');

  // dropdown of all 30 districts
  select.innerHTML = '<option value="">Choose a district</option>' + [...data.districts]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(d => `<option value="${d.id}">${esc(d.name)}${FOOD_STORIES[d.id] ? ' · ' + esc(FOOD_STORIES[d.id].dish) : ''}</option>`).join('');

  // ---- state ----
  let locked = null, hovered = null, suppressUntil = 0;
  const pathOf = id => gD.querySelector(`[data-id="${id}"]`);
  const pinOf = id => gP.querySelector(`[data-id="${id}"]`);

  function paint() {
    const active = hovered || locked;
    gD.querySelectorAll('.dist').forEach(p => {
      p.classList.toggle('hov', p.dataset.id === hovered);
      p.classList.toggle('sel', p.dataset.id === locked);
      p.classList.toggle('neutral', p.dataset.id === locked && !FOOD_STORIES[locked]);
    });
    gP.querySelectorAll('.pin').forEach(g => g.classList.toggle('act', g.dataset.id === active));
    // keep the active pin drawn on top
    const ap = active && pinOf(active); if (ap && gP.lastChild !== ap) gP.appendChild(ap);
  }

  function showTip(id) {
    if (!id) { tip.classList.remove('on'); return; }
    const d = byId[id], r = svg.getBoundingClientRect(), wr = host.parentElement.getBoundingClientRect();
    const sx = r.width / data.viewBox[2], sy = r.height / data.viewBox[3];
    tip.textContent = FOOD_STORIES[id] ? `${d.name} · ${FOOD_STORIES[id].dish}` : d.name;
    tip.style.left = (r.left - wr.left + d.pin[0] * sx) + 'px';
    tip.style.top = (r.top - wr.top + d.pin[1] * sy) + 'px';
    tip.classList.add('on');
  }

  function intro() {
    return `<div class="intro"><h3>Follow the flavours.</h3>
      <p>Hover over a glowing pin to meet a dish and its story. Click to keep it open.</p>
      <ul>${featured.map(d => { const s = FOOD_STORIES[d.id]; return `<li><button type="button" data-pick="${d.id}">
        ${s.image ? `<img src="${s.image.src}" alt="" loading="lazy">` : '<span class="ph0"></span>'}
        <span><b>${esc(s.dish)}</b><small>${esc(d.name)}</small></span></button></li>`; }).join('')}</ul></div>`;
  }

  let panelFor = undefined;
  function renderPanel() {
    const id = hovered || locked || null;
    if (id === panelFor) return;
    panelFor = id;
    if (!id) { panel.innerHTML = intro(); return; }
    const d = byId[id], s = FOOD_STORIES[id], closable = id === locked;
    panel.innerHTML = s ? storyCard(d, s, { closable }) : neutralCard(d, closable);
  }

  // desktop: hover previews, click locks
  function setHover(id) { if (id === hovered) return; hovered = id; paint(); renderPanel(); showTip(id); }
  function lock(id) {
    locked = id || null; hovered = null; paint(); panelFor = undefined; renderPanel(); showTip(null);
    select.value = locked || '';
  }

  // mobile: tap selects and syncs with the tray
  const note = document.createElement('p'); note.className = 'od-note'; note.hidden = true;
  tray.after(note);
  function selectMobile(id, fromTray) {
    locked = id; paint();
    select.value = id || '';
    if (!id) return;
    if (FOOD_STORIES[id]) {
      note.hidden = true;
      tray.querySelectorAll('.card').forEach(c => c.classList.toggle('act', c.dataset.id === id));
      if (!fromTray) { suppressUntil = performance.now() + 900; const c = tray.querySelector(`[data-id="${id}"]`); tray.scrollTo({ left: c.offsetLeft - 18, behavior: 'smooth' }); }
    } else {
      tray.querySelectorAll('.card').forEach(c => c.classList.remove('act'));
      note.innerHTML = `<b>${esc(byId[id].name)}</b>: we're still gathering this district's food story. <a href="${waLink(`Hi Swaadbhar Kitchen, I have a food suggestion for ${byId[id].name} district on your Odisha food map.`)}" target="_blank" rel="noopener" style="color:var(--wa);font-weight:700">Suggest a dish</a>`;
      note.hidden = false;
    }
  }

  tray.innerHTML = featured.map(d => storyCard(d, FOOD_STORIES[d.id], { tray: true })).join('');

  const isDesktop = () => hoverMQ.matches;
  const idFrom = e => e.target.closest('[data-id]')?.dataset.id;

  svg.addEventListener('pointerover', e => { if (isDesktop()) { const id = idFrom(e); if (id) setHover(id); } });
  svg.addEventListener('pointerleave', () => { if (isDesktop()) setHover(null); });
  svg.addEventListener('click', e => {
    const id = idFrom(e); if (!id) return;
    if (isDesktop()) lock(locked === id ? null : id); else selectMobile(id);
  });
  gP.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); const id = idFrom(e);
    isDesktop() ? lock(id) : selectMobile(id);
  });
  gP.addEventListener('focusin', e => { if (isDesktop()) { const id = idFrom(e); hovered = null; if (id) { hovered = id; paint(); renderPanel(); } } });
  gP.addEventListener('focusout', () => { if (isDesktop()) { hovered = null; paint(); renderPanel(); } });

  panel.addEventListener('click', e => {
    if (e.target.closest('[data-unlock]')) { lock(null); return; }
    const p = e.target.closest('[data-pick]'); if (p) { lock(p.dataset.pick); pinOf(p.dataset.pick)?.focus({ preventScroll: true }); }
  });
  select.addEventListener('change', () => { const id = select.value || null; isDesktop() ? lock(id) : selectMobile(id); });

  // tray → map sync while swiping (ignores the tray's own programmatic scrolling)
  let trayT;
  tray.addEventListener('scroll', () => {
    clearTimeout(trayT);
    trayT = setTimeout(() => {
      if (isDesktop() || performance.now() < suppressUntil) return;
      const tr = tray.getBoundingClientRect();
      const vis = [...tray.querySelectorAll('.card')].map(c => {
        const r = c.getBoundingClientRect();
        return { id: c.dataset.id, f: Math.max(0, Math.min(r.right, tr.right) - Math.max(r.left, tr.left)) / r.width };
      });
      const cur = vis.find(v => v.id === locked);
      if (cur && cur.f > 0.9) return;                    // selected card is still fully in view
      const best = vis.reduce((a, b) => (b.f > a.f + 0.05 ? b : a));
      if (best.f > 0.6) selectMobile(best.id, true);
    }, 140);
  }, { passive: true });
  if (!isDesktop()) selectMobile(featured[0].id, true);

  renderPanel();
  hoverMQ.addEventListener('change', () => { hovered = null; note.hidden = true; lock(null); });
}
