/* Swaadbhar Kitchen — landing page experience
   Brass-thali hero, dish marquee, "a day at Swaadbhar" scroll story, craving picker
   with a spin, celebrate bento and small motion details.
   Every dish shown comes from assets/catalog.js; no prices are shown anywhere.
   Everything degrades to a calm, static page under prefers-reduced-motion. */
import { waLink } from './config.js';
import { CATALOG, byId, sectionOf } from './catalog.js';
import { NAVIGATION, DESTINATIONS } from './nav-config.js';
import { OCCASIONS } from './celebrate-data.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)');
const FINE = matchMedia('(hover: hover) and (pointer: fine)');
const WIDE = matchMedia('(min-width: 900px)');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ask = name => waLink(`Hi Swaadbhar Kitchen, I would like to order ${name}. Is it available today?`);
const inMenu = name => `/eat/?q=${encodeURIComponent(name)}`;
const WA_ICON = '<svg aria-hidden="true"><use href="#i-wa"/></svg>';
const ARROW = '<svg class="btn-arrow" aria-hidden="true"><use href="#i-arrow"/></svg>';

/* ---------- time in Balkampet (IST) ---------- */
function istNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { h: +p.hour, m: +p.minute };
}
// index into DAY: 0 morning, 1 afternoon, 2 evening, 3 night, 4 late (sweet)
function momentNow() {
  const { h, m } = istNow(), t = h + m / 60;
  if (t >= 5 && t < 11) return 0;
  if (t >= 11 && t < 16) return 1;
  if (t >= 16 && t < 19.5) return 2;
  if (t >= 19.5 && t < 23.5) return 3;
  return 4;
}
const MOMENT_LINE = ['Breakfast time', 'Lunch time', 'Snack o’clock', 'Dinner time', 'Time for something sweet'];

/* ======================================================================
   1 · Hero: a brass thali that turns like a lazy susan
   ====================================================================== */
const THALI = [
  { id: 'chhena-poda', img: 'assets/hero-chhena-poda.jpg', alt: 'A square of chhena poda with a caramelised top', note: 'Baked chhena with caramelised edges, the dessert Odisha is proudest of.' },
  { id: 'dahibara-aloodam', img: 'assets/hero-breakfast.jpg', alt: 'Dahibara in curd topped with aloodam, sev and coriander', note: 'Lentil bara soaked in spiced curd, with potato aloodam and crunchy sev.' },
  { id: 'chicken-dum-biryani', img: 'assets/hero-dinner.jpg', alt: 'Chicken dum biryani in a serving tray', note: 'Fragrant rice and chicken, sealed and slow-cooked on dum.' },
  { id: 'chicken-curry', img: 'assets/hero-lunch.jpg', alt: 'Chicken curry in a clay bowl with coriander', note: 'The everyday chicken curry, with rice for a proper lunch.' },
  { id: 'rasogola', img: 'assets/hero-rasogola.jpg', alt: 'Three rasogolas in a brass bowl of syrup', note: 'Soft chhena balls in light sugar syrup. Very Odia.' }
].map(d => ({ ...d, name: byId(d.id).name }));

function initHero() {
  const hero = $('#home'), ring = $('#thaliRing'), center = $('#thaliCenter'), cap = $('#hxCap'), thali = $('#thali');
  if (!hero || !ring) return;
  const n = THALI.length, step = 360 / n, FRONT = 90; // the chosen bowl comes round to the front, above the caption
  ring.innerHTML = THALI.map((d, i) => `
    <button class="katori" type="button" style="--a:${i * step}deg" data-i="${i}" aria-label="Show ${esc(d.name)}" aria-pressed="false">
      <span class="katori-in"><img src="${d.img}" alt="" width="200" height="200" decoding="async"></span>
    </button>`).join('');
  center.insertAdjacentHTML('afterbegin', THALI.map((d, i) =>
    `<img class="tc-img" src="${d.img}" alt="${esc(d.alt)}" width="480" height="480" decoding="async" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join(''));
  const bowls = $$('.katori', ring), imgs = $$('.tc-img', center);
  let cur = -1, rot = 0, timer = null;
  const pausers = new Set();

  function caption(d) {
    cap.innerHTML = `<div class="cap-in">
      <p class="cap-k">From our kitchen · ${String(THALI.indexOf(d) + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}</p>
      <p class="cap-name">${esc(d.name)}</p>
      <p class="cap-note">${esc(d.note)}</p>
      <p class="cap-acts"><a href="${ask(d.name)}" target="_blank" rel="noopener">${WA_ICON}Ask for it</a><a href="${inMenu(d.name)}">See it in the menu${ARROW}</a></p></div>`;
  }
  function go(i, forward = false) {
    i = (i + n) % n;
    if (i === cur) return;
    const target = FRONT - i * step;
    let delta = ((target - rot) % 360 + 540) % 360 - 180;    // shortest way round
    if (forward && delta > 0) delta -= 360;                   // autoplay always turns the same way
    if (cur === -1) delta = target - rot;
    rot += delta;
    thali.style.setProperty('--rot', `${rot}deg`);
    bowls.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    caption(THALI[i]);
    cur = i; schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (RM.matches || pausers.size) return;
    timer = setTimeout(() => go(cur + 1, true), 4600);
  }
  const pause = r => { pausers.add(r); clearTimeout(timer); };
  const resume = r => { if (pausers.delete(r) && !pausers.size) schedule(); };
  ring.addEventListener('click', e => { const b = e.target.closest('.katori'); if (b) { go(+b.dataset.i); pause('chosen'); setTimeout(() => resume('chosen'), 9000); } });
  thali.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { go(cur + 1); bowls[cur].focus(); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { go(cur - 1); bowls[cur].focus(); e.preventDefault(); }
  });
  const stage = $('.hx-stage');
  stage.addEventListener('mouseenter', () => pause('hover'));
  stage.addEventListener('mouseleave', () => resume('hover'));
  stage.addEventListener('focusin', () => pause('focus'));
  stage.addEventListener('focusout', e => { if (!stage.contains(e.relatedTarget)) resume('focus'); });
  document.addEventListener('visibilitychange', () => document.hidden ? pause('hidden') : resume('hidden'));
  new IntersectionObserver(([e]) => e.isIntersecting ? resume('off') : pause('off'), { threshold: 0.15 }).observe(hero);
  // swipe the thali on touch screens
  let sx = null;
  thali.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  thali.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); sx = null; });
  go(0);
  // first turn happens a moment after load so the plate visibly "arrives"
  requestAnimationFrame(() => hero.classList.add('ready'));

  /* live line: the time in Balkampet and what it's time for */
  const live = $('#hxLive span:last-child');
  const tick = () => {
    const t = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
    live.textContent = `Balkampet, Hyderabad · ${t} · ${MOMENT_LINE[momentNow()]}`;
  };
  tick(); setInterval(tick, 30000);

  /* counts */
  const dc = $('#dishCount'); if (dc) dc.textContent = CATALOG.length;
  if (!RM.matches) $$('[data-count]', hero).forEach(b => {
    const to = parseInt(b.textContent, 10); if (!to) return;
    const t0 = performance.now() + 700, dur = 1400;
    const f = now => { const k = clamp((now - t0) / dur); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
    b.textContent = '0'; requestAnimationFrame(f);
  });

  /* pointer: tilt the plate, move the light */
  if (!RM.matches && FINE.matches) {
    let raf = 0, mx = 0, my = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        hero.style.setProperty('--mx', `${(mx * 100).toFixed(1)}%`);
        hero.style.setProperty('--my', `${(my * 100).toFixed(1)}%`);
        stage.style.setProperty('--tx', `${((mx - .5) * 14).toFixed(2)}deg`);
        stage.style.setProperty('--ty', `${((.5 - my) * 10).toFixed(2)}deg`);
      });
    });
    hero.addEventListener('pointerleave', () => { stage.style.setProperty('--tx', '0deg'); stage.style.setProperty('--ty', '0deg'); });
  }
  /* scroll: the plate sinks away as you leave the hero */
  if (!RM.matches) {
    let tick2 = false;
    const upd = () => { tick2 = false; hero.style.setProperty('--hxp', clamp(scrollY / (innerHeight * .9)).toFixed(3)); };
    addEventListener('scroll', () => { if (!tick2) { tick2 = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  initDust(hero);
}

/* gold flecks rising like heat over the plate */
function initDust(hero) {
  const cv = $('#hxDust'); if (!cv || RM.matches) return;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [], on = true, mx = -999, my = -999, last = 0;
  const N = () => innerWidth < 700 ? 26 : 56;
  const spawn = (y) => ({ x: Math.random() * W, y: y ?? Math.random() * H, r: .6 + Math.random() * 1.9, v: 8 + Math.random() * 22, ph: Math.random() * 6.28, a: .25 + Math.random() * .55, hue: Math.random() < .25 ? '255,120,60' : '255,205,120' });
  function size() {
    dpr = Math.min(1.5, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({ length: N() }, () => spawn());
  }
  size(); addEventListener('resize', size);
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { last = 0; requestAnimationFrame(frame); } }).observe(hero);
  function frame(t) {
    if (!on || document.hidden) { if (!document.hidden) return; requestAnimationFrame(frame); return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.v * dt; p.x += Math.sin(t / 1400 + p.ph) * 8 * dt;
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { const f = (1 - d2 / 9000) * 60 * dt; p.x += dx * f / 30; p.y += dy * f / 30; }
      if (p.y < -10) Object.assign(p, spawn(H + 10));
      const tw = .55 + .45 * Math.sin(t / 600 + p.ph * 3);
      ctx.beginPath(); ctx.fillStyle = `rgba(${p.hue},${(p.a * tw).toFixed(3)})`;
      ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ======================================================================
   Marquee of real dish names; speeds up and leans with your scroll
   ====================================================================== */
function initMarquee() {
  const rows = $$('.mq-row'); if (!rows.length) return;
  const odia = CATALOG.filter(d => d.tags.includes('odia')).map(d => d.name);
  const pop = ['Chicken Dum Biryani', 'Mutton Biryani', 'Chilli Chicken', 'Butter Paneer', 'Chicken 65', 'Egg Roll', 'Chicken Chowmein', 'Mirchi Bajji', 'Aloo Chop', 'Paneer Fried Rice', 'Chicken Lollipop', 'Palak Paneer'];
  const lists = [odia, pop];
  $('#mqText').textContent = `On our menu: ${[...odia, ...pop].join(', ')}.`;
  rows.forEach((r, i) => {
    const html = lists[i].map((n, k) => `<span class="mq-i${k % 3 === 1 ? ' o' : ''}">${esc(n)}</span><span class="mq-s">✦</span>`).join('');
    r.firstElementChild.innerHTML = html + html;
  });
  if (RM.matches) return;
  const sec = $('.mq'), tracks = rows.map(r => r.firstElementChild);
  const off = rows.map(() => 0);
  let boost = 0, lastY = scrollY, on = false, last = 0;
  addEventListener('scroll', () => { boost = clamp(boost + Math.abs(scrollY - lastY) * 1.2, 0, 900) * Math.sign(scrollY - lastY || 1); lastY = scrollY; }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { last = 0; requestAnimationFrame(frame); } }).observe(sec);
  function frame(t) {
    if (!on) return;
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t;
    boost *= Math.pow(.04, dt);
    rows.forEach((r, i) => {
      const dir = +r.dataset.dir, half = tracks[i].scrollWidth / 2;
      off[i] -= dir * (55 + Math.abs(boost)) * dt;
      if (off[i] <= -half) off[i] += half; if (off[i] > 0) off[i] -= half;
      tracks[i].style.transform = `translate3d(${off[i].toFixed(1)}px,0,0)`;
    });
    sec.style.setProperty('--skew', `${clamp(boost / 90, -6, 6).toFixed(2)}deg`);
    requestAnimationFrame(frame);
  }
}

/* ======================================================================
   2 · A day at Swaadbhar: horizontal scroll story with a travelling sun
   ====================================================================== */
const DAY = [
  { label: 'Morning', title: ['Breakfast', 'on the table.'], meal: 'breakfast', menu: 'breakfast',
    line: 'Start the day the Odia way: dahibara soaked in curd, hot puri and crisp bara.',
    img: 'assets/hero-breakfast.jpg', alt: 'Dahibara in curd topped with aloodam, sev and coriander',
    dishes: ['dahibara-aloodam', 'upma-ghuguni', 'chicken-chakuli', 'puri', 'bara', 'chole-bhature'],
    sky: ['#FFE6B0', '#F7B66A'], ink: 'dark' },
  { label: 'Afternoon', title: ['Lunch,', 'sorted.'], meal: 'lunch', menu: 'lunch',
    line: 'Dalma, rice and a proper curry for the middle of the day.',
    img: 'assets/hero-lunch.jpg', alt: 'Chicken curry in a clay bowl with coriander',
    dishes: ['dalma', 'chicken-curry', 'fish-besara', 'veg-ghanta', 'chicken-patta-poda', 'mutton-kasa'],
    sky: ['#FFF4DA', '#F3C979'], ink: 'dark' },
  { label: 'Evening', title: ['Evening', 'cravings.'], meal: 'evening', menu: 'evening snacks',
    line: 'Aloo chop, mirchi bajji, rolls and chilli chicken, for the hour when only something crunchy will do.',
    img: 'assets/cel-house.jpg', alt: 'Biryani, chilli chicken, rolls and noodles spread on a table',
    dishes: ['aloo-chop', 'mirchi-bajji', 'chicken-roll', 'chilli-chicken', 'chicken-65', 'chicken-chowmein'],
    sky: ['#F59A52', '#B83A1C'], ink: 'light' },
  { label: 'Night', title: ['No Swiggy', 'tonight?'], meal: 'dinner', menu: 'dinner',
    line: 'Dum biryani, mutton kasa and butter paneer, for dinners that feel closer to home.',
    img: 'assets/hero-dinner.jpg', alt: 'Chicken dum biryani in a serving tray',
    dishes: ['chicken-dum-biryani', 'mutton-biryani', 'mutton-kasa', 'chicken-kasa', 'butter-paneer', 'fish-curry'],
    sky: ['#24123F', '#4A1631'], ink: 'light' },
  { label: 'Always', title: ['Room for', 'something sweet.'], meal: 'desserts', menu: 'desserts',
    line: 'Soft rasogola and caramel-edged chhena poda, the two sweets Odisha is proudest of.',
    img: 'assets/hero-rasogola.jpg', alt: 'Three rasogolas in a brass bowl of syrup',
    dishes: ['rasogola', 'chhena-poda'],
    sky: ['#3A0E14', '#7A1410'], ink: 'light' }
];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

function initDay() {
  const sec = $('#ourFood'), pin = $('#dayPin'), track = $('#dayTrack'), ticks = $('#dayTicks');
  if (!sec) return;
  const now = momentNow(), n = DAY.length;
  track.innerHTML = DAY.map((m, i) => `
    <article class="moment ink-${m.ink}" style="--sky1:${m.sky[0]};--sky2:${m.sky[1]}" aria-labelledby="mo-${i}">
      <div class="mo-media"><img src="${m.img}" alt="${esc(m.alt)}" loading="lazy" decoding="async" width="900" height="900"></div>
      <div class="mo-copy">
        <p class="mo-k"><span class="mo-n">0${i + 1}</span>${esc(m.label)}${i === now ? '<span class="mo-now">Now in Balkampet</span>' : ''}</p>
        <h3 id="mo-${i}"><span>${esc(m.title[0])}</span> <em>${esc(m.title[1])}</em></h3>
        <p class="mo-line">${esc(m.line)}</p>
        <ul class="mo-dishes">${m.dishes.map(id => { const d = byId(id); return `<li><a href="${inMenu(d.name)}"><span aria-hidden="true">${d.icon}</span>${esc(d.name)}</a></li>`; }).join('')}</ul>
        <p class="mo-acts"><a class="btn btn-ink" href="/eat/?meal=${m.meal}">Open the ${esc(m.menu)} menu${ARROW}</a></p>
      </div>
    </article>`).join('');
  ticks.innerHTML = DAY.map((m, i) => `<button type="button" data-i="${i}"><i></i><span>${esc(m.label)}</span></button>`).join('');
  const moments = $$('.moment', track), tickEls = $$('button', ticks);
  const arc = $('#dayArc'), orb = $('#dayOrb'), sky = $('#daySky');
  let pinned = false, active = -1;

  function setActive(i) {
    if (i === active) return; active = i;
    tickEls.forEach((t, k) => t.toggleAttribute('aria-current', k === i));
    pin.classList.toggle('ink-light', DAY[i].ink === 'light');
  }
  function layout() {
    pinned = WIDE.matches && !RM.matches;
    sec.classList.toggle('pinned', pinned);
    sec.style.height = pinned ? `${n * 100}vh` : '';
    track.style.transform = '';
    moments.forEach(m => m.style.removeProperty('--d'));
    update();
  }
  function update() {
    if (!pinned) {
      // stacked: colour and orb follow whichever moment is in the middle of the screen
      let i = 0; moments.forEach((m, k) => { if (m.getBoundingClientRect().top < innerHeight * .5) i = k; });
      setActive(i);
      return;
    }
    const r = sec.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    const x = p * (n - 1);
    track.style.transform = `translate3d(${(-x * 100 / n).toFixed(3)}%,0,0)`;
    moments.forEach((m, k) => m.style.setProperty('--d', (x - k).toFixed(3)));
    const k = Math.min(n - 2, Math.floor(x)), f = x - k;
    pin.style.setProperty('--sky1', mix(DAY[k].sky[0], DAY[k + 1].sky[0], f));
    pin.style.setProperty('--sky2', mix(DAY[k].sky[1], DAY[k + 1].sky[1], f));
    pin.style.setProperty('--night', clamp((x - 2.2) / .8).toFixed(3));
    // the sun (then moon) travels along the arc
    const L = arc.getTotalLength(), pt = arc.getPointAtLength(L * (.04 + p * .92));
    const sr = sky.getBoundingClientRect(), pr = pin.getBoundingClientRect();
    orb.style.transform = `translate3d(${(sr.left - pr.left + pt.x / 1000 * sr.width).toFixed(1)}px,${(sr.top - pr.top + pt.y / 160 * sr.height).toFixed(1)}px,0)`;
    pin.style.setProperty('--dp', p.toFixed(4));
    setActive(Math.round(x));
  }
  ticks.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i;
    if (pinned) {
      const top = sec.offsetTop + (sec.offsetHeight - innerHeight) * (i / (n - 1));
      scrollTo({ top, behavior: 'smooth' });
    } else moments[i].scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
  });
  let t = false;
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(() => { t = false; update(); }); } }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(update));
  WIDE.addEventListener('change', layout); RM.addEventListener('change', layout);
  layout();
}

/* ======================================================================
   3 · What are you craving? Mood picker + "spin the handi"
   ====================================================================== */
const COMFORT = ['dalma', 'dal-fry', 'yellow-moong-dal', 'curd-rice', 'lemon-rice', 'jeera-rice', 'aloo-matar', 'dahi-aloo', 'veg-ghanta', 'matar-ghuguni', 'upma-ghuguni', 'chicken-curry'];
const MOODS = [
  { id: 'odia', label: 'Odia classics', icon: '🪔', pick: d => d.tags.includes('odia') },
  { id: 'spicy', label: 'Spicy & bold', icon: '🌶️', pick: d => /chilli|chilly|teljhal|guntur|kasa|65|pepper|mirchi|kala bhuna|manchurian/i.test(d.name) },
  { id: 'comfort', label: 'Comfort bowl', icon: '🥣', pick: d => COMFORT.includes(d.id) },
  { id: 'biryani', label: 'Biryani mood', icon: '🍛', pick: d => d.section === 'biryani' },
  { id: 'quick', label: 'Quick bite', icon: '🌯', pick: d => ['snacks', 'rolls', 'friedrice', 'noodles'].includes(d.section) },
  { id: 'sweet', label: 'Sweet tooth', icon: '🍮', pick: d => d.section === 'sweets' },
  { id: 'veg', label: 'Pure veg', icon: '🥦', pick: d => d.diet === 'veg' }
];
const DIET_LABEL = { veg: 'Veg', egg: 'Egg', nonveg: 'Non-veg' };
const SHOW = 8;

function initCrave() {
  const moods = $('#craveMoods'), grid = $('#craveGrid'), foot = $('#craveFoot');
  if (!moods) return;
  moods.innerHTML = MOODS.map((m, i) => `<button type="button" class="mood" data-id="${m.id}" aria-pressed="${i === 0}" style="--i:${i}"><span aria-hidden="true">${m.icon}</span>${esc(m.label)}</button>`).join('');
  let mood = MOODS[0], swapT;
  const listFor = m => CATALOG.filter(m.pick);
  function card(d, i) {
    const line = d.desc || sectionOf(d.section)?.line || '';
    return `<article class="dish" style="--i:${i}">
      <div class="dish-top"><span class="dish-ico" aria-hidden="true">${d.icon}</span><span class="diet diet-${d.diet}">${DIET_LABEL[d.diet]}</span></div>
      <h3>${esc(d.name)}</h3>
      <p>${esc(line)}</p>
      <div class="dish-acts">
        <a class="dish-wa" href="${ask(d.name)}" target="_blank" rel="noopener" aria-label="Ask about ${esc(d.name)} on WhatsApp">${WA_ICON}Ask</a>
        <a class="dish-more" href="${inMenu(d.name)}" aria-label="Find ${esc(d.name)} in the menu">In the menu${ARROW}</a>
      </div>
    </article>`;
  }
  function render(first) {
    const list = listFor(mood);
    const draw = () => {
      grid.innerHTML = list.slice(0, SHOW).map(card).join('');
      grid.classList.remove('out');
      foot.innerHTML = list.length > SHOW
        ? `<a class="crave-all" href="/eat/">See all ${list.length} ${esc(mood.label.toLowerCase())} in the menu book${ARROW}</a>` : '';
    };
    clearTimeout(swapT);
    if (first || RM.matches) return draw();
    grid.classList.add('out');
    swapT = setTimeout(draw, 180);
  }
  moods.addEventListener('click', e => {
    const b = e.target.closest('.mood'); if (!b) return;
    mood = MOODS.find(m => m.id === b.dataset.id);
    $$('.mood', moods).forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  });
  render(true);

  /* card tilt */
  if (FINE.matches && !RM.matches) {
    grid.addEventListener('pointermove', e => {
      const c = e.target.closest('.dish'); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--rx', `${((.5 - (e.clientY - r.top) / r.height) * 8).toFixed(2)}deg`);
      c.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - .5) * 10).toFixed(2)}deg`);
      c.style.setProperty('--gx', `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`);
      c.style.setProperty('--gy', `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`);
    });
    grid.addEventListener('pointerout', e => { const c = e.target.closest('.dish'); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
  }

  /* spin the handi */
  const btn = $('#spinBtn'), list = $('#spinList'), out = $('#spinOut');
  let spinning = false;
  btn.addEventListener('click', () => {
    if (spinning) return;
    const pool = listFor(mood).length > 2 ? listFor(mood) : CATALOG;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const seq = Array.from({ length: 26 }, () => CATALOG[Math.floor(Math.random() * CATALOG.length)]);
    seq.push(pick);
    list.style.transition = 'none'; list.style.transform = 'translateY(0)';
    list.innerHTML = seq.map(d => `<li><span aria-hidden="true">${d.icon}</span>${esc(d.name)}</li>`).join('');
    out.innerHTML = ''; out.classList.remove('in');
    const land = () => {
      spinning = false; btn.disabled = false;
      out.innerHTML = `<p class="spin-k">The handi says</p><p class="spin-name">${pick.icon} ${esc(pick.name)}</p>
        <p class="spin-acts"><a class="btn btn-wa" href="${ask(pick.name)}" target="_blank" rel="noopener">${WA_ICON}Ask for ${esc(pick.name)}</a><a class="btn btn-line" href="${inMenu(pick.name)}">See it in the menu</a></p>`;
      void out.offsetWidth; out.classList.add('in');
      if (!RM.matches) burst(btn.closest('.spin'));
    };
    spinning = true; btn.disabled = true;
    if (RM.matches) { list.style.transform = `translateY(calc(-${seq.length - 1} * var(--lh)))`; return land(); }
    void list.offsetWidth;
    list.style.transition = 'transform 2.6s cubic-bezier(.12,.75,.16,1)';
    list.style.transform = `translateY(calc(-${seq.length - 1} * var(--lh)))`;
    list.addEventListener('transitionend', land, { once: true });
  });
}
function burst(host) {
  const b = document.createElement('div'); b.className = 'burst'; b.setAttribute('aria-hidden', 'true');
  const C = ['#E2A72E', '#C6281E', '#F4C766', '#5F8F3D', '#FF8A3D'];
  b.innerHTML = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * 6.283 + Math.random() * .3, d = 90 + Math.random() * 120;
    return `<i style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d - 40).toFixed(0)}px;--c:${C[i % C.length]};--r:${Math.round(Math.random() * 360)}deg"></i>`;
  }).join('');
  host.append(b); setTimeout(() => b.remove(), 1400);
}

/* ======================================================================
   4 · Celebrate bento + meal plans (content from the celebrate & nav configs)
   ====================================================================== */
function initCelebrate() {
  const bento = $('#bento'), plans = $('#plans'); if (!bento) return;
  const titles = Object.fromEntries(NAVIGATION.find(n => n.id === 'celebrate').items.map(it => [DESTINATIONS[it.dest].href, it]));
  const SIX = ['birthday', 'anniversary', 'house', 'office', 'family', 'big'];
  bento.innerHTML = SIX.map(id => OCCASIONS.find(o => o.id === id)).filter(Boolean).map((o, i) => {
    const href = Object.keys(titles).find(h => h.includes(`occasion=${o.id}`)) || `/celebrate/?occasion=${o.id}`;
    const it = titles[href];
    return `<a class="tile t${i}" href="${href}" data-rv style="--i:${i}">
      <img src="${o.photo}" alt="${esc(o.alt)}" loading="lazy" decoding="async" width="900" height="1350">
      <span class="tile-k">${esc(o.label)}</span>
      <span class="tile-t">${esc(it ? it.title : o.label)}</span>
      <span class="tile-l">${esc(o.line)}</span>
      <span class="tile-go" aria-hidden="true">${ARROW}</span>
    </a>`;
  }).join('');
  plans.innerHTML = NAVIGATION.find(n => n.id === 'plans').items.map((it, i) =>
    `<a class="plan" href="${waLink(DESTINATIONS[it.dest].message)}" target="_blank" rel="noopener" style="--i:${i}">
      <span class="plan-t">${esc(it.title)}</span><span class="plan-d">${esc(it.desc)}</span><span class="plan-go">${WA_ICON}Ask on WhatsApp</span></a>`).join('');
}

/* ======================================================================
   Small motion details: scroll progress, magnetic buttons
   ====================================================================== */
function initDetails() {
  const bar = $('#sprog');
  if (bar) {
    let t = false;
    const upd = () => { t = false; const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? clamp(scrollY / h).toFixed(4) : 0})`; };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  if (RM.matches || !FINE.matches) return;
  $$('.mag, .v-acts .btn, .hungry-acts .btn').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });
}

export function initHome() {
  initHero();
  initMarquee();
  initDay();
  initCrave();
  initCelebrate();
  initDetails();
}
