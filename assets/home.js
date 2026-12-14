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

  /* dish count straight from the catalog */
  const dc = $('#dishCount'); if (dc) dc.textContent = CATALOG.length;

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
   2 · A day at Swaadbhar: one compact panel, tabs for the time of day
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
function initDay() {
  const sec = $('#ourFood'), tabs = $('#dayTabs'), panel = $('#dayPanel'), media = $('#dayMedia'), orb = $('#dayOrb');
  if (!sec) return;
  const now = momentNow();
  // the sun climbs from morning to evening; the moon takes over at night
  const ANG = [28, 90, 152, 60, 120];
  tabs.innerHTML = DAY.map((m, i) => `<button type="button" role="tab" id="dt-${i}" aria-controls="dayPanel" aria-selected="false" tabindex="-1" data-i="${i}">${esc(m.label)}${i === now ? '<i class="dt-now" title="Now in Balkampet"></i>' : ''}</button>`).join('');
  media.innerHTML = DAY.map((m, i) => `<img src="${m.img}" alt="${esc(m.alt)}" ${i === now ? '' : 'loading="lazy"'} decoding="async" width="900" height="900">`).join('');
  const tabEls = $$('button', tabs), imgs = $$('img', media);
  let cur = -1, timer = null, touched = false, visible = false;

  function show(i, focus) {
    if (i === cur) return; cur = i;
    const m = DAY[i];
    tabEls.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    if (focus) tabEls[i].focus();
    panel.setAttribute('aria-labelledby', `dt-${i}`);
    imgs.forEach((im, k) => im.classList.toggle('on', k === i));
    sec.style.setProperty('--sky1', m.sky[0]); sec.style.setProperty('--sky2', m.sky[1]);
    sec.classList.toggle('ink-light', m.ink === 'light');
    sec.classList.toggle('is-night', i >= 3);
    orb.style.setProperty('--ang', `${ANG[i]}deg`);
    panel.innerHTML = `<div class="dp-in">
      <h3><span>${esc(m.title[0])}</span> <em>${esc(m.title[1])}</em>${i === now ? ' <span class="mo-now">Now in Balkampet</span>' : ''}</h3>
      <p class="mo-line">${esc(m.line)}</p>
      <ul class="mo-dishes">${m.dishes.map(id => { const d = byId(id); return `<li><a href="${inMenu(d.name)}"><span aria-hidden="true">${d.icon}</span>${esc(d.name)}</a></li>`; }).join('')}</ul>
      <p class="mo-acts"><a class="btn btn-ink" href="/eat/?meal=${m.meal}">Open the ${esc(m.menu)} menu${ARROW}</a>
        <a class="mo-wa" href="${waLink(`Hi Swaadbhar Kitchen, what's on the ${m.menu} menu today?`)}" target="_blank" rel="noopener">${WA_ICON}What’s cooking?</a></p>
    </div>`;
    schedule();
  }
  // a gentle walk through the day until the visitor picks a time themselves
  function schedule() {
    clearTimeout(timer);
    if (RM.matches || touched || !visible) return;
    timer = setTimeout(() => show((cur + 1) % DAY.length), 5200);
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { touched = true; clearTimeout(timer); show(+b.dataset.i); } });
  tabs.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); touched = true; clearTimeout(timer); show((cur + d + DAY.length) % DAY.length, true);
  });
  sec.addEventListener('pointerenter', () => clearTimeout(timer));
  sec.addEventListener('pointerleave', schedule);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) schedule(); else clearTimeout(timer); }, { threshold: .45 }).observe(sec);
  show(now);
}

/* ======================================================================
   3 · Food wheel: pick a mood, spin, ask the kitchen
   ====================================================================== */
const COMFORT = ['dalma', 'dal-fry', 'yellow-moong-dal', 'curd-rice', 'lemon-rice', 'jeera-rice', 'aloo-matar', 'dahi-aloo', 'veg-ghanta', 'matar-ghuguni', 'upma-ghuguni', 'chicken-curry'];
const MOODS = [
  { id: 'any', label: 'Surprise me', icon: '✨', pick: () => true },
  { id: 'odia', label: 'Odia classics', icon: '🪔', pick: d => d.tags.includes('odia') },
  { id: 'spicy', label: 'Spicy', icon: '🌶️', pick: d => /chilli|chilly|teljhal|guntur|kasa|65|pepper|mirchi|kala bhuna|manchurian/i.test(d.name) },
  { id: 'comfort', label: 'Comfort', icon: '🥣', pick: d => COMFORT.includes(d.id) },
  { id: 'biryani', label: 'Biryani', icon: '🍛', pick: d => d.section === 'biryani' },
  { id: 'quick', label: 'Quick bite', icon: '🌯', pick: d => ['snacks', 'rolls', 'friedrice', 'noodles', 'starters'].includes(d.section) },
  { id: 'veg', label: 'Pure veg', icon: '🥦', pick: d => d.diet === 'veg' }
];
const DIET_LABEL = { veg: 'Veg', egg: 'Egg', nonveg: 'Non-veg' };
const SEG = 8;
const SEG_COLORS = [['#C6281E', '#FFF4E0'], ['#F4C766', '#3A1A06'], ['#8E1612', '#FFF4E0'], ['#FFF1DA', '#6E0F0C']];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function initCrave() {
  const moods = $('#craveMoods'), wheel = $('#wheel'), out = $('#wheelOut'), spinBtn = $('#spinBtn'), shuffleBtn = $('#shuffleBtn'), wrap = $('#wheelWrap');
  if (!moods) return;
  moods.innerHTML = MOODS.map((m, i) => `<button type="button" class="mood" data-id="${m.id}" aria-pressed="${i === 0}"><span aria-hidden="true">${m.icon}</span>${esc(m.label)}</button>`).join('');
  $('#wheelLights').innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="--a:${i * 15}deg"></i>`).join('');
  let mood = MOODS[0], dishes = [], rot = 0, spinning = false;

  function fill() {
    const pool = CATALOG.filter(mood.pick);
    const short = pool.filter(d => d.name.length <= 16);
    let pick = shuffle(short.length >= SEG ? short : pool).slice(0, SEG);
    // small moods repeat their dishes to fill the wheel
    while (pick.length < SEG && pool.length) pick = pick.concat(shuffle(pool)).slice(0, SEG);
    dishes = pick;
    const step = 360 / SEG, R = 222;
    const pt = a => [(R * Math.sin(a * Math.PI / 180)).toFixed(2), (-R * Math.cos(a * Math.PI / 180)).toFixed(2)];
    wheel.innerHTML = `<defs><radialGradient id="whShade"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
      <g class="wh-rot">${dishes.map((d, i) => {
        const a0 = i * step - step / 2, a1 = a0 + step, [x0, y0] = pt(a0), [x1, y1] = pt(a1), [bg, fg] = SEG_COLORS[i % SEG_COLORS.length];
        const label = d.name.length > 17 ? d.name.slice(0, 16) + '…' : d.name;
        return `<g class="wh-seg"><path d="M0 0 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z" fill="${bg}"/>
          <g transform="rotate(${i * step})"><text x="0" y="-203" class="wh-ico" text-anchor="middle" dominant-baseline="middle">${d.icon}</text>
          <text transform="rotate(-90)" x="72" y="0" class="wh-txt" fill="${fg}" dominant-baseline="middle" font-size="${label.length > 12 ? 13 : 15}">${esc(label)}</text></g></g>`;
      }).join('')}<circle r="${R}" fill="url(#whShade)"/></g>`;
    wheel.setAttribute('aria-label', `Food wheel with ${dishes.map(d => d.name).join(', ')}`);
    rot %= 360; setRot(rot, false);
    out.innerHTML = `<p class="wo-k">${esc(mood.label)} · ${pool.length} dish${pool.length === 1 ? '' : 'es'} on our menu</p><p class="wo-hint">Press <b>Spin</b> and let the wheel decide.</p>`;
  }
  function setRot(deg, animate) {
    const g = wheel.querySelector('.wh-rot');
    g.style.transition = animate ? 'transform 4.2s cubic-bezier(.12,.72,.12,1)' : 'none';
    g.style.transform = `rotate(${deg}deg)`;
  }
  function land(i) {
    const d = dishes[i];
    spinning = false; wrap.classList.remove('spinning'); spinBtn.disabled = false; shuffleBtn.disabled = false;
    const line = d.desc || sectionOf(d.section)?.line || '';
    out.innerHTML = `<div class="wo-card">
      <p class="wo-k">The wheel says</p>
      <p class="wo-name"><span aria-hidden="true">${d.icon}</span>${esc(d.name)}</p>
      <p class="wo-line"><span class="diet diet-${d.diet}">${DIET_LABEL[d.diet]}</span>${esc(line)}</p>
      <p class="wo-acts"><a class="btn btn-wa" href="${ask(d.name)}" target="_blank" rel="noopener">${WA_ICON}Ask for it on WhatsApp</a><a class="wo-more" href="${inMenu(d.name)}">See it in the menu${ARROW}</a></p></div>`;
    $$('.wh-seg', wheel).forEach((g, k) => g.classList.toggle('win', k === i));
    if (!RM.matches) burst(wrap);
  }
  spinBtn.addEventListener('click', () => {
    if (spinning) return;
    const step = 360 / SEG, i = Math.floor(Math.random() * SEG);
    const jitter = (Math.random() - .5) * step * .6;
    // segment i sits at angle i*step; the wheel turns at least five times, then stops with it under the pointer
    const want = (((-(i * step) + jitter) % 360) + 360) % 360;
    const curMod = ((rot % 360) + 360) % 360;
    rot = rot + 360 * 5 + ((want - curMod + 360) % 360);
    spinning = true; spinBtn.disabled = true; shuffleBtn.disabled = true;
    $$('.wh-seg', wheel).forEach(g => g.classList.remove('win'));
    out.innerHTML = '<p class="wo-k">Spinning…</p><p class="wo-hint">Good things take a moment.</p>';
    if (RM.matches) { setRot(rot, false); return land(i); }
    wrap.classList.add('spinning');
    setRot(rot, true);
    wheel.querySelector('.wh-rot').addEventListener('transitionend', () => land(i), { once: true });
  });
  shuffleBtn.addEventListener('click', () => { if (!spinning) fill(); });
  moods.addEventListener('click', e => {
    const b = e.target.closest('.mood'); if (!b || spinning) return;
    mood = MOODS.find(m => m.id === b.dataset.id);
    $$('.mood', moods).forEach(x => x.setAttribute('aria-pressed', x === b));
    fill();
  });
  fill();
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
  const bento = $('#bento'), plans = $('#plansList'); if (!bento) return;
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
