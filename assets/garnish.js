/* Garnish: leaves that drift across the banner, and a pinch that falls on every new dish. */
const SPRITES = ['leaf', 'coriander', 'petal', 'pista'];
const rnd = (a, b) => a + Math.random() * (b - a);

export function createGarnish(canvas) {
  const cx = canvas.getContext('2d');
  const img = Object.fromEntries(SPRITES.map(n => { const i = new Image(); i.src = `/assets/cut/${n}.webp`; return [n, i]; }));
  let W = 0, H = 0, raf = 0, last = 0, bits = [];
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * d; canvas.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  };
  new ResizeObserver(size).observe(canvas); size();

  const drifter = fresh => ({ s: 'leaf', x: rnd(0, W), y: fresh ? rnd(0, H) : -60, vx: rnd(-14, 10), vy: rnd(14, 34), r: rnd(0, 6), vr: rnd(-.5, .5), flip: rnd(0, 6), vf: rnd(.5, 1.3), z: rnd(26, 64), a: rnd(.35, .8), drift: true });
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .05); last = now;
    cx.clearRect(0, 0, W, H);
    bits = bits.filter(b => {
      if (!b.drift) { b.vy += 520 * dt; b.vx *= .99; }
      b.x += (b.vx + (b.drift ? Math.sin(now / 1400 + b.r) * 16 : 0)) * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.flip += b.vf * dt;
      if (b.y > H + 70) { if (b.drift) Object.assign(b, drifter(false)); else return false; }
      const i = img[b.s];
      if (i.complete && i.naturalWidth) {
        cx.save(); cx.globalAlpha = b.a; cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, .35 + .65 * Math.abs(Math.cos(b.flip)));
        cx.drawImage(i, -b.z / 2, -b.z / 2 * i.naturalHeight / i.naturalWidth, b.z, b.z * i.naturalHeight / i.naturalWidth); cx.restore();
      }
      return true;
    });
  }
  return {
    /** toss a pinch of the scene's garnish up from (x, y) */
    toss(kinds, x, y) {
      for (let i = 0; i < 14; i++) {
        const s = kinds[i % kinds.length];
        bits.push({ s, x: x + rnd(-50, 50), y: y + rnd(-20, 20), vx: rnd(-260, 260), vy: rnd(-460, -200), r: rnd(0, 6), vr: rnd(-5, 5), flip: rnd(0, 6), vf: rnd(3, 8), z: s === 'pista' ? rnd(16, 26) : rnd(24, 46), a: 1 });
      }
    },
    run(on) {
      if (on && !raf) { if (!bits.length) bits = Array.from({ length: W < 700 ? 4 : 8 }, () => drifter(true)); last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
  };
}
