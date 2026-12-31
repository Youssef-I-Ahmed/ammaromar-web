// Folding header (switch: navFold), from 768px up: past the top the logo leaves and the nav gathers into one round button in
// the corner, with this site's own mark in it. Pointing at it, a tap or Enter pours the pages out beside it, the nearest word
// first, and the language button under it. The same idea on every site: docs/SITE-STANDARDS.md in connectedgroup-web.
// Styles: app/standard.css, "Folding header".
/** The A and the O of the logo (public/assets/logo-mark.svg), one line. */
const AO_MARK =
  '<svg viewBox="0 0 87 45" aria-hidden="true"><path pathLength="1" d="M66.2748 0.1984C57.5569 -0.3849 49.2478 4.1625 45.0773 11.936L50.7318 19.0428L50.8032 18.8483C51.6524 15.5787 53.6206 12.7613 56.2712 10.8249C56.4035 10.7297 56.5371 10.6358 56.672 10.5432C56.6998 10.5233 56.7276 10.5035 56.7553 10.4837C58.664 9.198 60.8821 8.3687 63.263 8.1266L63.4019 8.1266C63.8503 8.083 64.2987 8.0592 64.7589 8.0592C65.2192 8.0592 65.6875 8.083 66.1398 8.1266L66.2827 8.1266C69.4056 8.4441 72.2229 9.7813 74.4212 11.7812C74.5918 11.932 74.7545 12.0907 74.9172 12.2494C74.9516 12.2838 74.9847 12.3182 75.0164 12.3526C75.1143 12.4505 75.2109 12.551 75.3061 12.6542C75.3696 12.7216 75.4331 12.7891 75.4926 12.8566C75.568 12.9399 75.6394 13.0272 75.7148 13.1105C75.7862 13.1978 75.8616 13.2811 75.933 13.3684C75.9569 13.4002 75.9807 13.428 76.0045 13.4597C76.3484 13.9015 76.6738 14.3591 76.9806 14.8327C77.0044 14.8684 77.0282 14.9041 77.0481 14.9438C77.1036 15.0271 77.1513 15.1144 77.2028 15.2017C77.2663 15.3128 77.3298 15.4199 77.3933 15.535C77.433 15.6025 77.4687 15.6739 77.5044 15.7413C77.5785 15.8789 77.6499 16.0178 77.7187 16.158C77.7425 16.2056 77.7663 16.2572 77.7901 16.3048C77.8721 16.4794 77.9515 16.6553 78.0282 16.8326C78.0282 16.8326 78.0441 16.8683 78.052 16.8881C78.6512 18.3087 79.0321 19.8364 79.1432 21.4276C79.167 21.7688 79.175 22.1022 79.171 22.4395C79.171 22.4514 79.171 22.4633 79.171 22.4752C79.171 22.495 79.171 22.5148 79.171 22.5347C79.171 22.7132 79.167 22.8878 79.1591 23.0624C79.1551 23.1974 79.1432 23.3323 79.1353 23.4632C79.1353 23.5227 79.1273 23.5783 79.1234 23.6378C78.5321 31.0541 72.3261 36.8912 64.7589 36.8912C62.4972 36.8912 60.3584 36.3674 58.4497 35.4389C55.8506 34.308 53.446 32.5699 51.5651 30.6811L50.1366 29.2487L48.9224 27.967L48.2875 27.225L46.5138 25.1179L40.9307 18.0706L34.1413 9.4916L27.0424 0.4365C26.9115 0.2698 26.8281 0.1508 26.7805 0L26.6655 0L0 44.7321L42.8274 44.7202L36.5023 36.7602L13.7652 36.7602L27.1694 13.5668L36.6055 25.3441C38.6847 28.0582 40.7561 30.6415 42.9703 33.2088C43.3075 33.3993 43.4306 33.7485 43.6766 33.9945L47.0018 37.2761C51.6127 41.4267 56.922 44.3154 63.2312 44.6091L64.7272 44.6805C65.255 44.7043 65.7668 44.6448 66.3263 44.6091C72.1475 44.2559 77.5917 41.5378 81.4526 37.1888C84.6985 33.5382 86.6349 28.9907 87 24.0981L87 20.7887C86.2262 9.7257 77.3417 0.9325 66.2748 0.1984Z"/></svg>';

/**
 * the thinking of Connected Flow's waves: a menu first, three lines, and the
 * lines are made of the logo and do what it does. The peak of the A, marching down.
 */
const LINES =
  '<svg class="lines" viewBox="0 0 28 22.2" aria-hidden="true"><g class="m" style="--p:0"><path d="M1 -6.6Q14 -3.6 27 -6.6L14 -0.8Z"/><path d="M1 0.8Q14 3.8 27 0.8L14 6.6Z"/><path d="M1 8.2Q14 11.2 27 8.2L14 14Z"/><path d="M1 15.6Q14 18.6 27 15.6L14 21.4Z"/></g></svg>';

/** A menu icon of three stripes, each one the peak of the A upside down (from Yousef's sketches). */
const BARS =
  '<svg class="bars" viewBox="0 0 32 32" aria-hidden="true"><g class="b" style="--p:0"><path d="M5 4.6Q16 9.2 27 4.6L16 13Z"/></g><g class="b" style="--p:1"><path d="M5 12.6Q16 17.2 27 12.6L16 21Z"/></g><g class="b" style="--p:2"><path d="M5 20.6Q16 25.200000000000003 27 20.6L16 29Z"/></g></svg>';

/** The left side of the logo alone, its triangle A. */
const A_MARK =
  '<svg class="left" viewBox="0 0 62 45" aria-hidden="true"><path pathLength="1" d="M26.9 .1L62 44.7H51.7L27.2 13.6L13.8 36.8H36.5L42.8 44.7H0Z"/></svg>';

export const FOLD_MARKS = { lines: LINES, bars: BARS, left: A_MARK, logo: AO_MARK };

/** Runs the icon's parts, and brings each one to rest at the end of its own round. */
export function iconMotion(btn) {
  let moving = false;
  btn.addEventListener('animationiteration', (e) => {
    if (moving) return;
    const part = e.target;
    part.style.animationPlayState = 'paused';
    part.getAnimations().forEach((a) => (a.currentTime = 0)); // the event comes a frame or two late: rest exactly on the drawing
  });
  return (on) => {
    moving = on;
    if (on) btn.querySelectorAll('.lines .m').forEach((p) => (p.style.animationPlayState = 'running'));
  };
}

/** Touch screens have no hover, so the icon plays by itself every `secs` seconds while ready(); keep() = something else wants it running. */
export function playEvery(secs, move, ready, keep = () => false) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let rest = 0;
  const play = () => {
    if (document.hidden || !ready()) return;
    move(true);
    clearTimeout(rest);
    rest = window.setTimeout(() => keep() || move(false), 1600);
  };
  const first = window.setTimeout(play, 1200),
    loop = window.setInterval(play, secs * 1000);
  return () => {
    clearTimeout(first);
    clearTimeout(rest);
    clearInterval(loop);
  };
}

export function foldNav({ host, nav, lang, mark, loop = 3 }) {
  const ar = document.documentElement.lang === 'ar';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'fold-btn';
  btn.innerHTML = mark;
  const label = (on) => {
    btn.setAttribute('aria-expanded', String(on));
    btn.setAttribute('aria-label', ar ? (on ? 'إخفاء الصفحات' : 'عرض الصفحات') : on ? 'Hide pages' : 'Show pages');
  };
  label(false);
  host.prepend(btn);
  host.setAttribute('data-folds', '');
  const words = [...nav.children];
  [...words].reverse().forEach((a, i) => a.style.setProperty('--d', `${i * 0.03}s`));

  // how far each piece travels from its own place to the button, measured with everything at rest
  const pieces = [btn, nav, lang].filter(Boolean);
  const measure = () => {
    if (!wide.matches) return;
    pieces.forEach((p) => {
      p.style.transition = 'none';
      p.style.translate = p.style.scale = 'none';
    });
    const b = btn.getBoundingClientRect(),
      n = nav.getBoundingClientRect(),
      rtl = document.documentElement.dir === 'rtl';
    const put = (name, px) => host.style.setProperty(name, `${px}px`);
    put('--nav-x', rtl ? b.right + 8 - n.left : b.left - 8 - n.right);
    put('--nav-y', b.top + b.height / 2 - n.top - n.height / 2);
    if (lang) {
      const l = lang.getBoundingClientRect();
      put('--lang-x', b.left + b.width / 2 - l.left - l.width / 2);
      put('--lang-y', b.bottom + 8 - l.top);
    }
    pieces.forEach((p) => {
      p.style.removeProperty('translate');
      p.style.removeProperty('scale');
      void p.offsetWidth;
      p.style.removeProperty('transition');
    });
  };
  const wide = matchMedia('(min-width: 768px)');
  let stopped = false;
  measure();
  document.fonts.ready.then(() => !stopped && measure());
  addEventListener('resize', measure);

  let folded = false,
    open = false,
    leaving = 0,
    finger = false;
  // lines: the icon moves while the header folds and for as long as it is open, then each part finishes its round and rests
  const move = iconMotion(btn);
  const show = (on) => {
    clearTimeout(leaving);
    on = on && folded;
    if (on === open) return;
    open = on;
    host.toggleAttribute('data-fold-open', on);
    move(on);
    label(on);
  };
  const inside = (t) => pieces.some((p) => p.contains(t));
  const enter = (e) => {
    if (e.pointerType !== 'touch') show(true);
  };
  const leave = (e) => {
    if (e.pointerType === 'touch') return;
    clearTimeout(leaving);
    leaving = window.setTimeout(() => show(false), 320);
  };
  const down = (e) => {
    finger = e.pointerType === 'touch';
    if (!inside(e.target)) show(false);
  };
  const click = (e) => show(e.detail && !finger ? true : !open); // a mouse has already opened it by pointing
  const key = (e) => {
    if (e.key !== 'Escape' || !open) return;
    if (inside(document.activeElement)) btn.focus();
    show(false);
  };
  const out = (e) => {
    if (e.relatedTarget && !host.contains(e.relatedTarget)) show(false);
  };
  pieces.forEach((p) => {
    p.addEventListener('pointerenter', enter);
    p.addEventListener('pointerleave', leave);
  });
  btn.addEventListener('click', click);
  const still = matchMedia('(hover: none)').matches
    ? playEvery(
        loop,
        move,
        () => folded && !open,
        () => open,
      )
    : null; // iPad
  document.addEventListener('pointerdown', down);
  document.addEventListener('keydown', key);
  host.addEventListener('focusout', out);

  return {
    btn,
    /** true where the header folds; narrower screens keep the header that hides and comes back */
    wide: () => wide.matches,
    set(on) {
      on = on && wide.matches;
      if (on === folded) return;
      folded = on;
      if (!on) show(false);
      host.toggleAttribute('data-folded', on);
      move(on);
      if (on) setTimeout(() => open || move(false), 900);
    },
    stop() {
      stopped = true;
      clearTimeout(leaving);
      still?.();
      removeEventListener('resize', measure);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
      host.removeEventListener('focusout', out);
      pieces.forEach((p) => {
        p.removeEventListener('pointerenter', enter);
        p.removeEventListener('pointerleave', leave);
      });
      ['data-folds', 'data-folded', 'data-fold-open'].forEach((a) => host.removeAttribute(a));
      btn.remove();
    },
  };
}

/** Phones' small menu: a touch anywhere else puts it away, and that touch does nothing more (it must not follow a link lying under it). */
export function tapAway(isOpen, inside, close) {
  let at = -1e4;
  const down = (e) => {
    at = -1e4;
    if (!isOpen() || (e.target).closest(inside)) return;
    at = e.timeStamp;
    close();
  };
  const click = (e) => { if (e.timeStamp - at < 600) { e.preventDefault(); e.stopPropagation(); } at = -1e4; };
  document.addEventListener('pointerdown', down);
  document.addEventListener('click', click, true);
  return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('click', click, true); };
}
