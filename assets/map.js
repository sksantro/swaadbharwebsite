/* Odisha culinary atlas: map interaction.
   Geography: assets/odisha-districts.json · Food data: assets/odisha-food.js · Panel: assets/story-panel.js */
import { MAP_DATA_URL } from './config.js';
import { DISTRICT_FOOD, DISPLAY_NAMES } from './odisha-food.js';
import { createStoryPanel, preloadImage } from './story-panel.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

export async function initOdishaMap() {
  const mapBox = document.getElementById('odMap');
  const storyBox = document.getElementById('odStory');
  if (!mapBox || !storyBox) return;

  let data;
  try {
    data = await (await fetch(MAP_DATA_URL)).json();
  } catch {
    mapBox.removeAttribute('aria-busy');
    mapBox.innerHTML = '<p class="od-loading">The map could not load. Please refresh the page.</p>';
    return;
  }

  const [vx, vy, vw, vh] = data.viewBox;
  const svg = el('svg', { viewBox: `${vx} ${vy} ${vw} ${vh}`, role: 'group', 'aria-label': 'Map of Odisha’s 30 districts. Use arrow keys to move between districts.' });
  const defs = el('defs');
  defs.innerHTML = `
    <linearGradient id="odSel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C6281E"/><stop offset="1" stop-color="#8E1612"/></linearGradient>
    <filter id="odLift" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#5a1410" flood-opacity=".32"/></filter>`;
  svg.append(defs);
  const gD = el('g', { class: 'od-dists' });
  const gHit = el('g', { class: 'od-hits', 'aria-hidden': 'true' });
  const gFx = el('g', { class: 'od-fx', 'aria-hidden': 'true' });
  const act = el('path', { class: 'od-act', filter: 'url(#odLift)' });
  const pulse = el('circle', { class: 'od-pulse', r: 30 });
  const lblBg = el('text', { class: 'od-lbl', 'text-anchor': 'middle' });
  gFx.append(act, pulse, lblBg);
  svg.append(gD, gHit, gFx);
  mapBox.textContent = '';
  mapBox.append(svg);
  mapBox.removeAttribute('aria-busy');

  const districts = new Map();
  for (const raw of data.districts) {
    const name = DISPLAY_NAMES[raw.id] || raw.name;
    const s = DISTRICT_FOOD[raw.id] || { status: 'review' };
    const label = s.status === 'review' ? `${name}: food story in review` : `${name}: ${s.dish}`;
    const p = el('path', { d: raw.d, class: 'dist', 'data-id': raw.id, role: 'button', tabindex: '-1', 'aria-label': label, 'aria-pressed': 'false' });
    gD.append(p);
    districts.set(raw.id, { id: raw.id, name, d: raw.d, pin: raw.pin, path: p });
  }
  for (const d of districts.values()) {
    d.bbox = d.path.getBBox();
    // small districts get a slightly larger invisible touch target around their centre (shapes unchanged)
    if (d.bbox.width * d.bbox.height < 9000) {
      gHit.append(el('circle', { cx: d.pin[0], cy: d.pin[1], r: 24, class: 'hit', 'data-id': d.id }));
    }
  }
  const ids = [...districts.keys()];

  const panel = createStoryPanel(storyBox, { getDistrict: id => districts.get(id), onStart: id => { lock(id); focusDistrict(id); } });

  /* ---- state ---- */
  let locked = null, shown = null, hoverTimer, leaveTimer, interacted = false;

  function nearest(id, n = 3) {
    const [x, y] = districts.get(id).pin;
    return ids.filter(o => o !== id).map(o => { const [a, b] = districts.get(o).pin; return [o, (a - x) ** 2 + (b - y) ** 2]; })
      .sort((a, b) => a[1] - b[1]).slice(0, n).map(a => a[0]);
  }

  function paint(id) {
    for (const d of districts.values()) {
      d.path.classList.toggle('is-sel', d.id === locked);
      d.path.classList.toggle('is-hov', d.id === id && id !== locked);
      d.path.setAttribute('aria-pressed', d.id === locked ? 'true' : 'false');
    }
    if (!id) { gFx.classList.remove('on'); return; }
    const d = districts.get(id);
    act.setAttribute('d', d.d);
    act.classList.toggle('locked', id === locked);
    const [x, y] = d.pin;
    pulse.setAttribute('cx', x); pulse.setAttribute('cy', y);
    pulse.classList.remove('go'); void pulse.getBBox(); pulse.classList.add('go');
    const lx = Math.min(Math.max(x, 70), vw - 70), ly = Math.max(y - 30, 30);
    lblBg.setAttribute('x', lx); lblBg.setAttribute('y', ly);
    lblBg.textContent = d.name;
    gFx.classList.add('on');
  }

  function show(id) {
    if (id === shown) return;
    shown = id;
    paint(id);
    panel.render(id);
    if (id) { preloadImage(id); nearest(id).forEach(preloadImage); }
  }

  function lock(id) {
    locked = id;
    shown = undefined; // force repaint of locked state
    show(id);
    if (!interacted) { interacted = true; idlePreloadAll(); }
  }

  function idlePreloadAll() {
    const go = () => ids.forEach(preloadImage);
    'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 3000 }) : setTimeout(go, 1500);
  }

  const idFrom = t => t?.closest?.('[data-id]')?.dataset.id;

  /* ---- pointer: hover intent on fine pointers, tap/click everywhere ---- */
  svg.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || !finePointer.matches) return;
    const id = idFrom(e.target); if (!id) return;
    clearTimeout(leaveTimer); clearTimeout(hoverTimer);
    preloadImage(id);
    hoverTimer = setTimeout(() => show(id), shown && shown !== locked ? 60 : 110);
  });
  svg.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    leaveTimer = setTimeout(() => show(locked), 240);
  });
  svg.addEventListener('click', e => {
    const id = idFrom(e.target); if (!id) return;
    clearTimeout(hoverTimer); clearTimeout(leaveTimer);
    lock(id);
    setRoving(id);
  });

  /* ---- keyboard: roving focus across districts, arrows move spatially ---- */
  function setRoving(id) {
    for (const d of districts.values()) d.path.setAttribute('tabindex', d.id === id ? '0' : '-1');
  }
  function focusDistrict(id) { setRoving(id); districts.get(id).path.focus({ preventScroll: true }); }
  setRoving('cuttack');

  const DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  function step(fromId, [dx, dy]) {
    const [x, y] = districts.get(fromId).pin;
    let best = null, bestScore = Infinity;
    for (const d of districts.values()) {
      if (d.id === fromId) continue;
      const ax = d.pin[0] - x, ay = d.pin[1] - y;
      const fwd = ax * dx + ay * dy; if (fwd <= 4) continue;
      const side = Math.abs(ax * dy - ay * dx);
      const score = fwd + side * 2.2;
      if (score < bestScore) { bestScore = score; best = d.id; }
    }
    return best;
  }
  svg.addEventListener('keydown', e => {
    const id = idFrom(e.target); if (!id) return;
    if (DIRS[e.key]) {
      e.preventDefault();
      const next = step(id, DIRS[e.key]);
      if (next) { focusDistrict(next); lock(next); }
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      const next = e.key === 'Home' ? ids[0] : ids[ids.length - 1];
      focusDistrict(next); lock(next);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); lock(id);
    } else if (e.key === 'Escape') {
      locked = null; shown = undefined; show(null);
    }
  });
  svg.addEventListener('focusin', e => {
    const id = idFrom(e.target);
    if (id && id !== locked && e.target.matches(':focus-visible')) lock(id);
  });

  /* ---- one gentle demonstration when the map first comes into view ---- */
  if (!reduceMotion.matches) {
    new IntersectionObserver(([en], o) => {
      if (!en.isIntersecting) return;
      o.disconnect();
      setTimeout(() => {
        if (interacted || shown) return;
        const demo = districts.get('cuttack');
        demo.path.classList.add('is-demo');
        paint('cuttack'); act.classList.add('demo');
        setTimeout(() => {
          demo.path.classList.remove('is-demo'); act.classList.remove('demo');
          if (!interacted && !shown) paint(null);
        }, 1900);
      }, 900);
    }, { threshold: 0.45 }).observe(mapBox);
  }
}
