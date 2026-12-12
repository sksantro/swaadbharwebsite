/* Story card: the food story for the selected district.
   One persistent DOM structure; photo and text crossfade in place so nothing jumps. */
import { MESSAGES, waLink } from './config.js';
import { DISTRICT_FOOD } from './odisha-food.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SVGNS = 'http://www.w3.org/2000/svg';
const decodeWithin = (img, ms) => Promise.race([img.decode ? img.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, ms))]);

const preloaded = new Set();
export function preloadImage(id) {
  const s = DISTRICT_FOOD[id];
  if (!s?.image || preloaded.has(s.image.src)) return;
  preloaded.add(s.image.src);
  const i = new Image(); i.decoding = 'async'; i.src = s.image.src;
}

function tagFor(s, name) {
  if (s.status === 'review') return 'Story in review';
  if (s.status === 'regional') return 'Regional tradition';
  if (s.gi) return `GI tag, ${s.gi}`;
  return s.kind === 'produce' ? `Grown in ${name}` : 'Local speciality';
}

function ctaFor(s, name) {
  const wa = (msg, label, cls = 'sp-ask') =>
    `<a class="${cls}" href="${waLink(msg)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>${label}</a>`;
  if (s.status === 'review') return wa(`Hi Swaadbhar Kitchen, I'd like to suggest a dish from ${name} district for your Odisha food map.`, 'Suggest a dish');
  if (s.availableAtRestaurant === true) return wa(MESSAGES.dishAvailable(s.dish), 'Ask About This Dish');
  if (s.availableAtRestaurant === false) return `<span class="sp-label">A food story from ${esc(name)}</span>`;
  if (s.kind === 'produce') return wa(`Hi Swaadbhar Kitchen, I discovered ${s.dish} on your Odisha food map. Do you cook with it?`, 'Ask Swaadbhar');
  return wa(MESSAGES.dish(s.dish), 'Ask Swaadbhar');
}

export function createStoryPanel(root, { getDistrict }) {
  root.innerHTML = `
    <div class="sp">
      <figure class="sp-media">
        <img class="sp-layer sp-img" alt="" decoding="async">
        <img class="sp-layer sp-img" alt="" decoding="async">
        <div class="sp-layer sp-art" aria-hidden="true"><svg xmlns="${SVGNS}"><defs>
          <linearGradient id="spArtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4C766"/><stop offset="1" stop-color="#D9952A"/></linearGradient></defs>
          <path fill="url(#spArtG)" stroke="#FFF8ED" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>
        <figcaption class="sp-credit"></figcaption>
      </figure>
      <div class="sp-body"></div>
      <svg class="sp-leaf" viewBox="0 0 60 40" aria-hidden="true"><path d="M4 34C10 12 30 2 56 4 52 26 34 38 4 34Z" fill="#5E9A2E"/><path d="M8 32C22 22 36 14 52 7" stroke="#2F5F14" stroke-width="1.6" fill="none"/></svg>
    </div>`;
  const media = root.querySelector('.sp-media');
  const imgs = [...root.querySelectorAll('.sp-img')];
  const art = root.querySelector('.sp-art'), artSvg = art.querySelector('svg'), artPath = art.querySelector('path');
  const credit = root.querySelector('.sp-credit');
  const body = root.querySelector('.sp-body');
  let front = 0, current, token = 0;

  const setLayer = el => [...imgs, art].forEach(l => l.classList.toggle('on', l === el));

  async function render(id, dir = 1) {
    if (!id || id === current) return;
    current = id;
    const my = ++token;
    const d = getDistrict(id), s = DISTRICT_FOOD[id] || { status: 'review' };
    const name = d.name;
    root.style.setProperty('--dir', dir);

    if (s.image) {
      const back = imgs[1 - front];
      back.alt = s.image.alt;
      if (back.getAttribute('src') !== s.image.src) back.src = s.image.src;
      await decodeWithin(back, 320);
      if (my !== token) return;
      front = 1 - front;
      setLayer(back);
      credit.innerHTML = `Photo: <a href="${s.image.page}" target="_blank" rel="noopener">${esc(s.image.credit)}</a>, ${esc(s.image.license)}`;
    } else {
      const bb = d.bbox, pad = Math.max(bb.width, bb.height) * 0.16;
      artSvg.setAttribute('viewBox', `${bb.x - pad} ${bb.y - pad} ${bb.width + pad * 2} ${bb.height + pad * 2}`);
      artPath.setAttribute('d', d.d);
      setLayer(art);
      credit.textContent = s.status === 'review' ? '' : 'No open-licence photo yet';
    }
    media.classList.remove('pop'); void media.offsetWidth; media.classList.add('pop');

    const head = `<p class="sp-kicker"><svg aria-hidden="true"><use href="#i-pinf"/></svg>${esc(name)}</p>`;
    if (s.status === 'review') {
      body.innerHTML = `<div class="sp-txt">${head}
        <h3 class="sp-dish">A story still being gathered</h3>
        <p class="sp-story">We haven't confirmed a food that ${esc(name)} is known for yet, and we'd rather wait than guess. Know one that defines it?</p>
        <div class="sp-foot"><span class="sp-tag review">${tagFor(s, name)}</span>${ctaFor(s, name)}</div></div>`;
    } else {
      const src = s.sources?.[0];
      body.innerHTML = `<div class="sp-txt">${head}
        <h3 class="sp-dish">${esc(s.dish)}</h3>
        <p class="sp-story">${esc(s.story)}</p>
        <div class="sp-foot"><span class="sp-tag ${s.status}">${esc(tagFor(s, name))}</span>${ctaFor(s, name)}
          ${src ? `<a class="sp-src" href="${src}" target="_blank" rel="noopener">Source</a>` : ''}</div></div>`;
    }
  }

  return { render, get current() { return current; } };
}
