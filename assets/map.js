/* Odisha culinary atlas: map, pins, story card, thumbnails and the golden link between them.
   Geography: assets/odisha-districts.json · Food data: assets/odisha-food.js · Card: assets/story-panel.js */
import { MAP_DATA_URL } from './config.js';
import { DISTRICT_FOOD, DISPLAY_NAMES } from './odisha-food.js';
import { createStoryPanel, preloadImage } from './story-panel.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Story order for the arrows and thumbnail row (every district with a published story)
const TOUR = ['cuttack', 'mayurbhanj', 'nayagarh', 'sambalpur', 'puri',
  'kendrapara', 'khordha', 'bhadrak', 'balasore', 'dhenkanal',
  'angul', 'ganjam', 'gajapati', 'kandhamal', 'koraput',
  'kalahandi', 'bolangir', 'bargarh', 'sundargarh', 'keonjhar',
  'deogarh', 'nabarangpur', 'rayagada'].filter(id => DISTRICT_FOOD[id] && DISTRICT_FOOD[id].status !== 'review');
const PAGE = 5;

export async function initOdishaMap() {
  const mapBox = document.getElementById('odMap');
  const storyBox = document.getElementById('odStory');
  const thumbsBox = document.getElementById('odThumbs');
  const wrap = document.getElementById('odWrap');
  const link = document.getElementById('odLink');
  if (!mapBox || !storyBox) return;

  let data;
  try { data = await (await fetch(MAP_DATA_URL)).json(); }
  catch {
    mapBox.removeAttribute('aria-busy');
    mapBox.innerHTML = '<p class="od-loading">The map could not load. Please refresh the page.</p>';
    return;
  }

  const [vx, vy, vw, vh] = data.viewBox;
  const svg = el('svg', { viewBox: `${vx - 10} ${vy - 10} ${vw + 20} ${vh + 30}`, role: 'group', 'aria-label': 'Map of Odisha’s 30 districts. Use arrow keys to move between districts.' });
  const defs = el('defs');
  defs.innerHTML = `
    <linearGradient id="odGreen" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#9BC24E"/><stop offset=".55" stop-color="#77A63A"/><stop offset="1" stop-color="#5A8A28"/></linearGradient>
    <linearGradient id="odGreenHi" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#C2E074"/><stop offset="1" stop-color="#8DBD47"/></linearGradient>
    <radialGradient id="odSel" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#FF8A3D"/><stop offset=".45" stop-color="#EE4A24"/><stop offset="1" stop-color="#B61F17"/></radialGradient>
    <filter id="odTex" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0.1  0 0 0 0 0  0 0 0 -1.1 .78" result="speck"/>
      <feComposite in="speck" in2="SourceGraphic" operator="in" result="s2"/>
      <feBlend in="SourceGraphic" in2="s2" mode="multiply"/>
    </filter>
    <filter id="odGlow" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="6" stdDeviation="9" flood-color="#FF6A1F" flood-opacity=".75"/></filter>
    <filter id="odBase" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#2D3B12" flood-opacity=".35"/></filter>`;
  svg.append(defs);
  const gBase = el('g', { class: 'od-base', transform: 'translate(0 9)', filter: 'url(#odBase)', 'aria-hidden': 'true' });
  const gD = el('g', { class: 'od-dists', filter: 'url(#odTex)' });
  const gHit = el('g', { class: 'od-hits', 'aria-hidden': 'true' });
  const gFx = el('g', { class: 'od-fx', 'aria-hidden': 'true' });
  const actSel = el('path', { class: 'od-act sel' });
  const actHov = el('path', { class: 'od-act hov' });
  const ripple = el('circle', { class: 'od-ripple', r: 34 });
  const core = el('g', { class: 'od-core' });
  core.append(el('circle', { r: 15, class: 'c1' }), el('circle', { r: 7, class: 'c2' }));
  const lbl = el('text', { class: 'od-lbl', 'text-anchor': 'middle' });
  const gPins = el('g', { class: 'od-pins', 'aria-hidden': 'true' });
  gFx.append(actSel, actHov, ripple, core);
  svg.append(gBase, gD, gHit, gFx, gPins, lbl);
  mapBox.textContent = '';
  mapBox.append(svg);
  mapBox.removeAttribute('aria-busy');

  const districts = new Map();
  data.districts.forEach(raw => {
    const name = DISPLAY_NAMES[raw.id] || raw.name;
    const s = DISTRICT_FOOD[raw.id] || { status: 'review' };
    const label = s.status === 'review' ? `${name}: food story in review` : `${name}: ${s.dish}`;
    gBase.append(el('path', { d: raw.d }));
    const p = el('path', { d: raw.d, class: 'dist', 'data-id': raw.id, role: 'button', tabindex: '-1', 'aria-label': label, 'aria-pressed': 'false' });
    p.style.setProperty('--d', `${((raw.pin[1] / vh) * 0.5 + (raw.pin[0] / vw) * 0.25).toFixed(3)}s`);
    gD.append(p);
    districts.set(raw.id, { id: raw.id, name, d: raw.d, pin: raw.pin, path: p });
  });
  for (const d of districts.values()) {
    d.bbox = d.path.getBBox();
    if (d.bbox.width * d.bbox.height < 9000) gHit.append(el('circle', { cx: d.pin[0], cy: d.pin[1], r: 24, class: 'hit', 'data-id': d.id }));
  }
  const ids = [...districts.keys()];

  const panel = createStoryPanel(storyBox, { getDistrict: id => districts.get(id) });

  /* ---- state ---- */
  let locked = null, shown = null, hoverTimer, leaveTimer, lastTour = 0, page = -1;

  /* ---- thumbnails (a window of five around the current story) ---- */
  function thumbHTML(id) {
    const d = districts.get(id), s = DISTRICT_FOOD[id];
    const pic = s.image
      ? `<img src="${s.image.src}" alt="" loading="lazy" decoding="async">`
      : `<svg viewBox="${d.bbox.x - 14} ${d.bbox.y - 14} ${d.bbox.width + 28} ${d.bbox.height + 28}"><path d="${d.d}" fill="#F4C766" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
    return `<button class="od-thumb" type="button" data-id="${id}" aria-pressed="false" aria-label="${esc(d.name)}: ${esc(s.dish)}">
      <span class="od-thumb-pic${s.image ? '' : ' art'}">${pic}</span><span class="od-thumb-name">${esc(d.name)}</span></button>`;
  }
  function showPage(p) {
    if (p === page) return;
    const dir = p > page ? 1 : -1;
    page = p;
    const list = TOUR.slice(p * PAGE, p * PAGE + PAGE);
    thumbsBox.style.setProperty('--dir', dir);
    thumbsBox.classList.remove('swap'); void thumbsBox.offsetWidth;
    thumbsBox.innerHTML = list.map(thumbHTML).join('');
    thumbsBox.classList.add('swap');
    drawPins(list);
  }
  function drawPins(list) {
    gPins.textContent = '';
    list.forEach((id, i) => {
      const [x, y] = districts.get(id).pin;
      const g = el('g', { class: 'od-pin', 'data-id': id, transform: `translate(${x} ${y})` });
      g.style.setProperty('--i', i);
      g.innerHTML = `<g class="pin-in"><ellipse cx="0" cy="2" rx="7" ry="2.6" class="pin-shadow"/>
        <path d="M0 0c-9-13-14-19-14-27a14 14 0 0 1 28 0c0 8-5 14-14 27z" class="pin-body"/><circle cx="0" cy="-27" r="5.5" class="pin-dot"/></g>`;
      gPins.append(g);
    });
    syncPins();
  }
  function syncPins() {
    gPins.querySelectorAll('.od-pin').forEach(g => g.classList.toggle('hide', g.dataset.id === shown));
    thumbsBox.querySelectorAll('.od-thumb').forEach(b => { const on = b.dataset.id === locked; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }

  function paint(id) {
    for (const d of districts.values()) {
      d.path.classList.toggle('is-sel', d.id === locked);
      d.path.setAttribute('aria-pressed', d.id === locked ? 'true' : 'false');
    }
    if (locked) {
      const d = districts.get(locked);
      if (actSel.dataset.id !== locked) {
        actSel.dataset.id = locked; actSel.setAttribute('d', d.d);
        actSel.classList.remove('in'); void actSel.getBBox(); actSel.classList.add('in');
        core.setAttribute('transform', `translate(${d.pin[0]} ${d.pin[1]})`);
      }
      actSel.classList.add('on'); core.classList.add('on');
    } else { actSel.classList.remove('on'); core.classList.remove('on'); }
    if (id && id !== locked) {
      const d = districts.get(id);
      actHov.setAttribute('d', d.d); actHov.classList.add('on');
      const [x, y] = d.pin;
      lbl.setAttribute('x', Math.min(Math.max(x, 70), vw - 70)); lbl.setAttribute('y', Math.max(y - 26, 24));
      lbl.textContent = d.name; lbl.classList.add('on');
    } else { actHov.classList.remove('on'); lbl.classList.remove('on'); }
    if (id) {
      const [x, y] = districts.get(id).pin;
      ripple.setAttribute('cx', x); ripple.setAttribute('cy', y);
      gFx.classList.remove('go'); void gFx.getBBox(); gFx.classList.add('go');
    }
  }

  function show(id, dir) {
    if (id === shown) return;
    shown = id;
    paint(id);
    panel.render(id, dir);
    syncPins();
    drawLink(id);
    if (id) preloadImage(id);
  }

  function lock(id, dir = 1) {
    locked = id;
    const ti = TOUR.indexOf(id);
    if (ti >= 0) { lastTour = ti; showPage(Math.floor(ti / PAGE)); }
    shown = undefined;
    show(id, dir);
  }

  /* ---- the golden thread from district to story card (wide screens) ---- */
  const linkPath = link.querySelector('path'), linkDot = link.querySelector('circle');
  const wide = matchMedia('(min-width: 1101px)');
  function drawLink(id) {
    if (!id || !wide.matches || mapBox.classList.contains('pre')) { link.classList.remove('on'); return; }
    const wr = wrap.getBoundingClientRect();
    const [px, py] = districts.get(id).pin;
    const pt = svg.createSVGPoint(); pt.x = px; pt.y = py;
    const sp = pt.matrixTransform(svg.getScreenCTM());
    const card = storyBox.getBoundingClientRect();
    const x1 = sp.x - wr.left, y1 = sp.y - wr.top;
    const x2 = card.left - wr.left - 2, y2 = card.top - wr.top + card.height * 0.4;
    const mx = x1 + (x2 - x1) * 0.55;
    link.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
    linkPath.setAttribute('d', `M${x1} ${y1} C ${mx} ${y1 - 70}, ${mx - 40} ${y2}, ${x2} ${y2}`);
    linkDot.setAttribute('cx', x2); linkDot.setAttribute('cy', y2);
    const len = linkPath.getTotalLength();
    link.classList.remove('on');
    linkPath.style.transition = 'none';
    linkPath.style.strokeDasharray = len; linkPath.style.strokeDashoffset = len;
    void linkPath.getBoundingClientRect();
    linkPath.style.transition = '';
    link.classList.add('on');
    linkPath.style.strokeDashoffset = 0;
  }
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => drawLink(shown), 150); });

  const idFrom = t => t?.closest?.('[data-id]')?.dataset.id;

  /* ---- pointer: hover intent on fine pointers, click/tap everywhere ---- */
  svg.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || !finePointer.matches) return;
    const id = idFrom(e.target); if (!id) return;
    clearTimeout(leaveTimer); clearTimeout(hoverTimer);
    preloadImage(id);
    hoverTimer = setTimeout(() => show(id), 90);
  });
  svg.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    leaveTimer = setTimeout(() => show(locked), 260);
  });
  svg.addEventListener('click', e => {
    const id = idFrom(e.target); if (!id) return;
    clearTimeout(hoverTimer); clearTimeout(leaveTimer);
    lock(id); setRoving(id);
  });
  thumbsBox.addEventListener('click', e => {
    const id = idFrom(e.target); if (!id) return;
    lock(id, TOUR.indexOf(id) >= TOUR.indexOf(locked) ? 1 : -1); setRoving(id);
  });
  thumbsBox.addEventListener('pointerover', e => { const id = idFrom(e.target); if (id) preloadImage(id); });

  const step = d => {
    const i = TOUR.indexOf(locked);
    const base = i >= 0 ? i : (d > 0 ? lastTour - 1 : lastTour + 1);
    const n = (base + d + TOUR.length) % TOUR.length;
    lock(TOUR[n], d); setRoving(TOUR[n]);
    preloadImage(TOUR[(n + d + TOUR.length) % TOUR.length]);
  };
  document.getElementById('odPrev').onclick = () => step(-1);
  document.getElementById('odNext').onclick = () => step(1);
  let sx = null;
  storyBox.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  storyBox.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });

  document.getElementById('odExplore')?.addEventListener('click', () => {
    mapBox.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    mapBox.classList.remove('wave'); void mapBox.offsetWidth; mapBox.classList.add('wave');
    setTimeout(() => focusDistrict(locked || 'cuttack'), 500);
  });

  /* ---- keyboard: roving focus across districts, arrows move spatially ---- */
  function setRoving(id) { for (const d of districts.values()) d.path.setAttribute('tabindex', d.id === id ? '0' : '-1'); }
  function focusDistrict(id) { setRoving(id); districts.get(id).path.focus({ preventScroll: true }); }
  const DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  function nearestIn(fromId, [dx, dy]) {
    const [x, y] = districts.get(fromId).pin;
    let best = null, bestScore = Infinity;
    for (const d of districts.values()) {
      if (d.id === fromId) continue;
      const ax = d.pin[0] - x, ay = d.pin[1] - y;
      const fwd = ax * dx + ay * dy; if (fwd <= 4) continue;
      const score = fwd + Math.abs(ax * dy - ay * dx) * 2.2;
      if (score < bestScore) { bestScore = score; best = d.id; }
    }
    return best;
  }
  svg.addEventListener('keydown', e => {
    const id = idFrom(e.target); if (!id) return;
    if (DIRS[e.key]) { e.preventDefault(); const n = nearestIn(id, DIRS[e.key]); if (n) { focusDistrict(n); lock(n); } }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); const n = e.key === 'Home' ? ids[0] : ids[ids.length - 1]; focusDistrict(n); lock(n); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lock(id); }
  });
  svg.addEventListener('focusin', e => { const id = idFrom(e.target); if (id && id !== locked && e.target.matches(':focus-visible')) lock(id); });

  document.addEventListener('atlas:select', e => { if (districts.has(e.detail)) { lock(e.detail); setRoving(e.detail); } });

  /* ---- start on Cuttack; the map assembles the first time it scrolls into view ---- */
  if (!reduceMotion.matches) mapBox.classList.add('pre');
  setRoving('cuttack');
  lock('cuttack');
  // arriving from another page's Odisha menu link
  try { const want = sessionStorage.getItem('swb-atlas'); if (want && districts.has(want)) { sessionStorage.removeItem('swb-atlas'); setRoving(want); lock(want); } } catch { /* ignore */ }
  TOUR.slice(0, PAGE).forEach(preloadImage);
  if (!reduceMotion.matches) {
    new IntersectionObserver(([en], o) => {
      if (!en.isIntersecting) return; o.disconnect();
      mapBox.classList.remove('pre'); mapBox.classList.add('build');
      setTimeout(() => drawLink(shown), 1350);
      setTimeout(() => mapBox.classList.remove('build'), 1700);
    }, { threshold: 0.3 }).observe(mapBox);
  }
}
