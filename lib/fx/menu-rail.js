/**
 * Phones: the drawing that runs beside the links in the small menu, as the waves do on Connected Flow.
 * Ammar Omar: the triangle of the A, taken from the logo file. Turns into place, then a light decodes them one by one.
 * It comes in with the card, then plays one round every few seconds. With "reduce motion" on it stands still.
 */
const W = 56; // the drawing's strip, at the side the words start from
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = (x) => 1 - (1 - clamp(x)) ** 3;
const back = (x) => { x = clamp(x) - 1; return 1 + 2.4 * x ** 3 + 1.4 * x ** 2; }; // goes a little past its place, then rests
const bell = (x, s) => Math.exp(-((x / s) ** 2));
const make = (parent, tag, attrs = {}) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent.append(el);
  return el;
};
const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, typeof attrs[k] === 'number' ? attrs[k].toFixed(2) : attrs[k]); };

/** Draws it in the card while the menu is open, and takes it away after. Returns what stops it. */
export function menuRail({ card, isOpen, watch = card, every }) {
  const phone = matchMedia('(max-width: 767px)'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = () => [...card.querySelectorAll('a')];
  const current = () => { const i = links().findIndex((l) => l.hasAttribute('aria-current')); return i < 0 ? -9 : i; }; // no page of the menu: out of sight
  let svg = null, raf = 0, gone = 0, shown = false;
  const clear = () => { cancelAnimationFrame(raf); clearTimeout(gone); svg?.remove(); svg = null; };
  const sync = () => {
    const open = isOpen() && phone.matches;
    if (open === shown) return;
    shown = open;
    if (!open) { gone = setTimeout(clear, 500); return; } // the card is still closing
    clear();
    const h = card.scrollHeight, ys = links().map((l) => l.offsetTop + l.offsetHeight / 2);
    svg = make(card, 'svg', { class: 'menu-rail', width: W, height: h, viewBox: `0 0 ${W} ${h}`, 'aria-hidden': 'true' });
    const frame = draw(svg, ys, W, h, every), start = performance.now();
    let at = current(), before = start;
    if (still) return frame(1, at);
    const tick = (now) => {
      const to = current(), dt = Math.max(0, now - before) / 1000;
      before = now;
      at = Math.abs(to - at) < 0.002 ? to : at + (to - at) * (1 - Math.exp(-dt * 9));
      frame(Math.max(0, now - start) / 1000, at);
      raf = requestAnimationFrame(tick);
    };
    frame(0, at);
    raf = requestAnimationFrame(tick);
  };
  card.dataset.rail = '';
  const eye = new MutationObserver(sync);
  eye.observe(watch, { attributes: true, attributeFilter: ['class'] });
  phone.addEventListener('change', sync);
  sync();
  return () => { eye.disconnect(); phone.removeEventListener('change', sync); clear(); delete card.dataset.rail; };
}

/** Builds the shapes once; the function it returns places them: t = seconds since the menu opened, a = the row of the current page. */
function draw(svg, ys, w, h, every) {
  // 0..1 while a round of len seconds plays, -1 while it rests
  const beat = (t, len) => { const u = t - 1.1, v = u % every; return u >= 0 && v < len ? v / len : -1; };
  const x = 28, line = make(svg, 'path', { stroke: '#dcc18a', 'stroke-width': 1.2, opacity: .45, d: `M${x} ${ys[0]}V${ys.at(-1)}`, pathLength: 1, 'stroke-dasharray': '1 1' });
  const spark = make(svg, 'circle', { r: 2.2, cx: x, fill: '#ffe9bd' });
  const OUT = 'M26.7 0L0 44.7H53.4Z', HOLE = 'M27.2 13.6L13.8 36.8H39.6Z';
  const tri = ys.map(() => { const g = make(svg, 'g'); return { g, ground: make(g, 'path', { d: OUT, fill: '#252729', stroke: '#252729', 'stroke-width': 9 }), rim: make(g, 'path', { d: OUT + HOLE, 'fill-rule': 'evenodd', fill: '#ece7df' }), core: make(g, 'path', { d: HOLE, fill: '#dcc18a', stroke: '#dcc18a', 'stroke-width': 2 }) }; });
  return (t, a) => {
    line.setAttribute('stroke-dashoffset', 1 - out(t / .9));
    const u = beat(t, 1.9), y = ys[0] - 20 + (ys.at(-1) - ys[0] + 40) * u;
    set(spark, { cy: clamp(y, ys[0], ys.at(-1)), opacity: u < 0 ? 0 : 1 });
    tri.forEach((p, i) => {
      const k = back((t - i * .07) / .7), near = bell(i - a, .55), hit = u < 0 ? 0 : bell(y - ys[i], 26), s = (.34 + .08 * near + .05 * hit) * Math.max(0, k);
      p.g.setAttribute('transform', `translate(${x} ${ys[i]}) rotate(${((1 - k) * (i % 2 ? 200 : -200)).toFixed(1)}) scale(${s.toFixed(3)}) translate(-26.7 -27)`);
      p.core.setAttribute('opacity', Math.max(near, hit).toFixed(2)); p.rim.setAttribute('opacity', (.55 + .45 * Math.max(near, hit)).toFixed(2));
    });
  };
}
