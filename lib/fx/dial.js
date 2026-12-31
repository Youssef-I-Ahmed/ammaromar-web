// @ts-nocheck
/*
 * The Companies "dial": a pinned section where the nine Connected companies rotate
 * around an arc as you scroll, with snapping. Ported 1:1 from the original HTML export.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const pad2 = (n) => String(n).padStart(2, '0');
const docTop = (el) => {
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y;
};
function mount(root) {
  if (root.__aoc || root.hidden) return;
  const sec = root.querySelector('[data-aod]');
  if (!sec) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = { listeners: [], tickers: [], alive: true };
  root.__aoc = st;
  const on = (el, ev, fn, o) => {
    el.addEventListener(ev, fn, o);
    st.listeners.push([el, ev, fn, o]);
  };
  const lenis = () => (!reduce && window.__aoLenis) || null;
  const pin = sec.querySelector('.aod__pin'),
    svg = sec.querySelector('.aod__svg');
  const track = svg.querySelector('.aod__track'),
    cap = svg.querySelector('.aod__cap'),
    arc = svg.querySelector('.aod__arc'),
    ticksG = svg.querySelector('.aod__ticks');
  const items = [...sec.querySelectorAll('.aod__item')],
    N = items.length;
  const nameEl = sec.querySelector('.aod__name'),
    tagEl = sec.querySelector('.aod__tag'),
    countEl = sec.querySelector('.aod__count b'),
    visit = sec.querySelector('.aod__visit');
  const DATA = items.map((a) => ({
    key: a.dataset.key,
    name: a.dataset.name,
    tag: a.dataset.tag,
    tint: a.dataset.tint,
    url: a.dataset.url,
  }));
  const STEP = (2 * Math.PI) / N;
  // Arabic: the next company waits on the left and the arc fills towards it
  const SIDE = document.documentElement.dir === 'rtl' ? -1 : 1;
  const ns = 'http://www.w3.org/2000/svg';
  const ticks = items.map(() => {
    const t = document.createElementNS(ns, 'circle');
    t.setAttribute('class', 'aod__tick');
    t.setAttribute('r', 4.5);
    ticksG.appendChild(t);
    return t;
  });
  sec.classList.add('aod-on');
  let W,
    H,
    cx,
    cy,
    R,
    lw,
    mob,
    logoGap,
    last = -1,
    idx = -1;
  const runway = () => (mob ? 60 : 68);
  function layout() {
    mob = innerWidth < 768;
    const compact = matchMedia('(orientation: landscape) and (any-pointer: coarse), (orientation: landscape) and (max-height: 550px)').matches;
    W = pin.offsetWidth;
    H = pin.offsetHeight;
    if (!W || !H) return;
    sec.style.height = `${H * (1 + ((N - 1) * runway()) / 100)}px`;
    logoGap = mob ? 18 : 26;
    if (compact) {
      const head = sec.querySelector('.aod__head');
      const headBottom = head.offsetTop + head.offsetHeight;
      const arcY = H * 0.80;
      logoGap = Math.max(4, H * 0.025);
      // Reserve the measured heading, extra room for longer labels and the hint.
      lw = Math.max(8, Math.min(W * 0.24, H * 0.48, (arcY - headBottom - logoGap - H * 0.06) / 0.59));
      R = Math.min(W * 0.43, H * 0.85);
      cx = W / 2;
      cy = arcY + R;
    } else if (mob) {
      R = W * 0.74;
      lw = W * 0.5;
      cx = W / 2;
      cy = H * 0.62 + R;
    } else {
      R = Math.max(H * 0.8, W * 0.4);
      lw = Math.min(W * 0.25, 340);
      cx = W / 2;
      cy = H * 0.66 + R;
    }
    sec.style.setProperty('--lw', lw + 'px');
    // the Visit button sits inside the dial, just under the company in front
    sec.style.setProperty('--arc', cy - R + 'px');
    last = -1;
    update();
  }
  function setText(i, instant) {
    const d = DATA[i];
    sec.style.setProperty('--c', d.tint);
    if (countEl) countEl.textContent = pad2(i + 1);
    nameEl.textContent = d.name;
    tagEl.textContent = d.tag;
    if (visit) {
      visit.href = d.url;
      visit.setAttribute('aria-label', visit.dataset.label + d.name);
    }
    items.forEach((a, j) => a.setAttribute('aria-current', j === i ? 'true' : 'false'));
    if (!instant && !reduce)
      gsap.fromTo(
        [nameEl, tagEl],
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.06, overwrite: true },
      );
  }
  function progress() {
    const len = sec.offsetHeight - pin.offsetHeight;
    return clamp((scrollY - docTop(sec)) / Math.max(1, len)) * (N - 1);
  }
  function update() {
    if (!st.alive || !W || !H) return;
    const p = progress();
    if (Math.abs(p - last) < 4e-4) return;
    last = p;
    items.forEach((el, i2) => {
      const th = (i2 - p) * STEP,
        a = Math.abs(th) / STEP;
      const s = 1 - 0.5 * clamp(a),
        o = a > 2.4 ? 0 : 1 - 0.62 * clamp(a);
      const off = R + lw * 0.34 * s + logoGap;
      const x = cx + off * SIDE * Math.sin(th),
        y = cy - off * Math.cos(th);
      el.style.transform = `translate3d(${(x - lw / 2).toFixed(1)}px,${(y - lw / 4).toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o <= 0 ? 'hidden' : '';
      ticks[i2].setAttribute('cx', (cx + R * SIDE * Math.sin(th)).toFixed(1));
      ticks[i2].setAttribute('cy', (cy - R * Math.cos(th)).toFixed(1));
      ticks[i2].style.display = a > 2.6 ? 'none' : '';
      ticks[i2].classList.toggle('on', i2 <= Math.round(p));
    });
    const LIM = 2.6 * STEP,
      pt = (t) => [cx + R * SIDE * Math.sin(t), cy - R * Math.cos(t)];
    const seg = (t0, t1) => {
      t0 = Math.max(t0, -LIM);
      t1 = Math.min(t1, LIM);
      if (t1 - t0 < 1e-3) return '';
      const a = pt(t0),
        b = pt(t1);
      return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} A${R} ${R} 0 ${t1 - t0 > Math.PI ? 1 : 0} ${SIDE > 0 ? 1 : 0} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    };
    const tFirst = -p * STEP,
      tLast = (N - 1 - p) * STEP;
    track.setAttribute('d', seg(tFirst, tLast));
    arc.setAttribute('d', seg(tFirst, 0));
    const end = pt(tLast),
      showCap = tLast <= LIM;
    cap.setAttribute('cx', end[0].toFixed(1));
    cap.setAttribute('cy', end[1].toFixed(1));
    cap.style.opacity = showCap ? clamp(1 - tLast / STEP).toFixed(3) : 0;
    const i = Math.round(p);
    if (i !== idx) {
      const first = idx < 0;
      idx = i;
      setText(i, first);
    }
  }
  let snapT = null,
    lastY = scrollY,
    dir = 0,
    snapping = false;
  // on the way to a chosen company the snap waits until it is there, or until the visitor scrolls
  let seeking = false;
  const release = () => (seeking = false);
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => on(window, ev, release, { passive: true }));
  function seek(i) {
    clearTimeout(snapT);
    const L = lenis();
    // coming from another page, Lenis still has that page's height as its limit and would stop short of the last companies
    if (L) L.resize();
    seeking = !!L;
    goTo(stepY(i), 1.4, release);
  }
  function goTo(y, d, onComplete) {
    const L = lenis();
    if (L) L.scrollTo(y, { duration: d, force: true, easing: (t) => 1 - Math.pow(1 - t, 3), onComplete });
    else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  function snap() {
    if (window.__aoNoSnap) return;
    const top = docTop(sec),
      len = sec.offsetHeight - pin.offsetHeight,
      y = scrollY;
    if (len <= 0 || y < top - 2 || y > top + len + 2) return;
    const step = len / (N - 1),
      rel = (y - top) / step,
      fr = rel - Math.floor(rel);
    const i = clamp(
      dir > 0
        ? fr > 0.3
          ? Math.ceil(rel)
          : Math.floor(rel)
        : dir < 0
          ? fr < 0.7
            ? Math.floor(rel)
            : Math.ceil(rel)
          : Math.round(rel),
      0,
      N - 1,
    );
    const target = top + i * step;
    if (Math.abs(target - y) < 3) return;
    const d = Math.min(0.9, 0.45 + (Math.abs(target - y) / step) * 0.45);
    snapping = true;
    setTimeout(
      () => {
        snapping = false;
      },
      d * 1e3 + 150,
    );
    goTo(target, d);
  }
  let touching = false;
  function onScroll() {
    const y = scrollY;
    if (Math.abs(y - lastY) > 1) dir = Math.sign(y - lastY);
    lastY = y;
    if (snapping || seeking || touching || reduce) return;
    clearTimeout(snapT);
    snapT = setTimeout(snap, 170);
  }
  on(window, 'scroll', onScroll, { passive: true });
  on(
    window,
    'touchstart',
    () => {
      touching = true;
    },
    { passive: true },
  );
  on(
    window,
    'touchend',
    () => {
      touching = false;
      onScroll();
    },
    { passive: true },
  );
  const stepY = (i) => docTop(sec) + (i * (sec.offsetHeight - pin.offsetHeight)) / (N - 1);
  function keyIndex(href) {
    const m = /#(?:companies-)?([\w-]+)$/.exec(href || '');
    return m ? DATA.findIndex((d) => d.key === m[1]) : -1;
  }
  function goHash() {
    const i = keyIndex(window.__aoHash || location.hash);
    if (i >= 0) setTimeout(() => st.alive && seek(i), 80);
  }
  on(window, 'hashchange', goHash);
  document.querySelectorAll('a[href*="#"]').forEach((a) => {
    const i = keyIndex(a.getAttribute('href'));
    if (i < 0 || (!root.contains(a) && a.closest('.ao-site') !== root)) return;
    on(a, 'click', (e) => {
      e.preventDefault();
      seek(i);
    });
  });
  layout();
  const tick = () => update();
  gsap.ticker.add(tick);
  st.tickers.push(tick);
  let frame = 0,
    lastW = innerWidth,
    lastH = innerHeight;
  const resize = (e) => {
    // a phone's address bar coming and going only changes the height a little: not a real resize, and measuring the page again made it jump
    if (e?.type === 'resize' && matchMedia('(pointer: coarse)').matches && innerWidth === lastW && Math.abs(innerHeight - lastH) < 200) return;
    lastW = innerWidth;
    lastH = innerHeight;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!st.alive) return;
      layout();
      ScrollTrigger.refresh();
    });
  };
  on(window, 'resize', resize);
  on(window, 'load', resize);
  document.fonts?.ready.then(() => { if (st.alive) resize(); });
  ScrollTrigger.refresh();
  if (window.__aoHash || location.hash) {
    // behind the loading screen the scroll is locked, and unlocking it drops the move: wait for the screen to open
    if (document.querySelector('.mx-pre') && !window.__aoReady) on(window, 'ao:ready', goHash, { once: true });
    else goHash();
  }
}
function unmount(root) {
  const st = root.__aoc;
  if (!st) return;
  st.alive = false;
  st.tickers.forEach((fn) => gsap.ticker.remove(fn));
  st.listeners.forEach(([el, ev, fn, o]) => el.removeEventListener(ev, fn, o));
  root.__aoc = null;
}

export function mountDial(root) {
  mount(root);
  return () => unmount(root);
}
