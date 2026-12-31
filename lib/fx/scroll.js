// @ts-nocheck
/*
 * Scroll effects ported 1:1 from the original HTML export:
 * parallax photos, "ink" word reveals, the pinned horizontal carousel, tile reveals,
 * the background rail, the stacked Offerings cards and the "next page" link.
 * mountScroll(root) runs them for one page; it returns a cleanup that undoes everything.
 */
import { gsap } from 'gsap';
import { ScrollTrigger as ST } from 'gsap/ScrollTrigger';
import { follow } from './iphone';

const reduceMQ = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const landscapeMQ = () => matchMedia('(orientation: landscape) and (any-pointer: coarse), (orientation: landscape) and (max-height: 550px)').matches;

function splitWords(el) {
  if (el.__aosSplit) return el.__aosSplit;
  const words = [];
  const walk = (node) => {
    [...node.childNodes].forEach((ch) => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (!part.trim()) {
            frag.appendChild(document.createTextNode(part));
            return;
          }
          const w = document.createElement('span');
          w.className = 'aos-word';
          w.textContent = part;
          frag.appendChild(w);
          words.push(w);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1) walk(ch);
    });
  };
  walk(el);
  el.__aosSplit = words;
  return words;
}
let opts = {};
function mount(root) {
  const reduce = reduceMQ();
  if (root.__aos || root.hidden) return;
  const st = { tw: [], undo: [] };
  root.__aos = st;
  const add = (t) => {
    st.tw.push(t);
    return t;
  };
  const mob = () => innerWidth < 768;
  const visibleIn = (sel) =>
    [...root.querySelectorAll(sel)].filter(
      (el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed',
    );
  if (!reduce) {
    const followers = visibleIn('[data-fx="parallax-follow"]');
    visibleIn('[data-fx="parallax"]').forEach((img0) => {
      const r0 = img0.getBoundingClientRect();
      const box = followers.filter((f) => {
        const r = f.getBoundingClientRect();
        return r.left < r0.right && r.right > r0.left && r.top < r0.bottom && r.bottom > r0.top;
      });
      const img = [img0, ...box];
      if (box.length) {
        const b = box[0],
          cv = img0.closest('.ao-canvas');
        const clip = () => {
          const u = cv ? cv.offsetWidth / (img0.closest('.ao-view--m') ? 375 : 1280) : 1;
          const p = img0.getBoundingClientRect(),
            q = b.getBoundingClientRect(),
            r = 24.25 * u,
            m = u;
          const L = q.left + m - p.left,
            R = p.right - (q.right - m),
            B = p.bottom - (q.bottom - m);
          img0.style.clipPath = `inset(-60% ${R.toFixed(1)}px ${B.toFixed(1)}px ${L.toFixed(1)}px round 0 0 ${r.toFixed(1)}px ${r.toFixed(1)}px)`;
        };
        clip();
        ST.addEventListener('refresh', clip);
        st.undo.push(() => {
          ST.removeEventListener('refresh', clip);
          img0.style.clipPath = '';
        });
      }
      const atTop = r0.top + scrollY < innerHeight * 0.6;
      if (atTop)
        add(
          gsap.to(img, {
            y: () => (mob() ? -30 : -80),
            ease: 'none',
            scrollTrigger: { start: 0, end: () => innerHeight, scrub: 1, invalidateOnRefresh: true },
          }),
        );
      else
        add(
          gsap.fromTo(
            img,
            { y: () => (mob() ? 18 : 40) },
            {
              y: () => (mob() ? -18 : -40),
              ease: 'none',
              scrollTrigger: {
                trigger: img0,
                start: 'top bottom',
                scrub: 1,
                invalidateOnRefresh: true,
                // finish the drift by the bottom of the page, so the last photo floats up like the others
                end: () => {
                  let y = 0;
                  for (let n = img0; n; n = n.offsetParent) y += n.offsetTop;
                  return Math.min(y + img0.offsetHeight, ST.maxScroll(window) - 4);
                },
              },
            },
          ),
        );
    });
    if (opts.ink !== false)
      visibleIn('[data-fx="ink"]').forEach((el) => {
        const words = splitWords(el);
        add(
          gsap.fromTo(
            words,
            { opacity: 0.16 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.05,
              scrollTrigger: {
                trigger: el,
                start: 'top 82%',
                scrub: 0.6,
                invalidateOnRefresh: true,
                // finish by the bottom of the page, so a paragraph near the end is never left half-inked
                end: () => {
                  let y = 0;
                  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
                  return Math.min(y + el.offsetHeight - innerHeight * 0.48, ST.maxScroll(window) - 4);
                },
              },
            },
          ),
        );
      });
    // Prepare both canvases, including the one hidden until the next rotation.
    [...root.querySelectorAll('.ao-carousel[data-fx="hs"]')].forEach((car) => {
      const track = car.querySelector('.ao-carousel__track'),
        canvas = car.closest('.ao-canvas');
      if (!track || !canvas) return;
      const DW = car.closest('.ao-view--m') ? 375 : 1280;
      const topU = (el) => {
        const m = /calc\(([-\d.]+) \* var\(--u\)\)/.exec(el.style.top || '');
        return m ? +m[1] : null;
      };
      const hU = (el) => {
        const m = /calc\(([-\d.]+) \* var\(--u\)\)/.exec(el.style.height || '');
        return m ? +m[1] : el.offsetHeight / (canvas.offsetWidth / DW);
      };
      const items = [];
      [...canvas.children].forEach((ch) => {
        if (ch.classList.contains('ao-ap')) items.push(...ch.children);
        else items.push(ch);
      });
      const head =
        items.find((el) => /distinguished companies|يمتلك د\. Ammar Omar/i.test(el.textContent || '') && el.classList.contains('ao-t')) ||
        items.filter((el) => el.classList.contains('ao-t') && topU(el) != null && topU(el) < topU(car))
          .sort((a, b) => topU(b) - topU(a))[0] || car;
      const carTop = topU(car),
        carBot = carTop + hU(car),
        divider = items.find((el) => {
          const t = topU(el);
          return t != null && t < topU(head) && t > topU(head) - 140 && hU(el) <= 4;
        }),
        bandTop = opts.hsAlign === 'top' ? (divider ? topU(divider) : topU(head)) - 10 : topU(head) - 90,
        bandH = carBot + 40 - bandTop;
      if (carTop == null) return;
      const picks = items.filter((el) => {
        const t = topU(el);
        if (t == null || el.classList.contains('ao-ap__s')) return false;
        if (t >= bandTop && t <= carBot) return true;
        return el.classList.contains('ao-bl') && t < carBot && t + hU(el) > bandTop;
      });
      const below = items.filter((el) => {
        const t = topU(el);
        return t != null && !picks.includes(el) && !el.classList.contains('ao-ap__s') && t >= carBot - 1;
      });
      const stage = document.createElement('div');
      stage.className = 'ao-hs-stage';
      const stick = document.createElement('div');
      stick.className = 'ao-hs-stick';
      stage.style.top = `calc(${bandTop} * var(--u))`;
      stick.style.height = `calc(${bandH} * var(--u))`;
      stage.appendChild(stick);
      canvas.prepend(stage);
      const orig = picks.map((el) => ({ el, parent: el.parentNode, next: el.nextSibling, top: el.style.top }));
      picks.forEach((el) => {
        el.style.top = `calc(${(topU(el) - bandTop).toFixed(2)} * var(--u))`;
        stick.appendChild(el);
      });
      const decor = picks.filter((el) => el.tagName === 'IMG' && hU(el) > 10 && !el.classList.contains('ao-bl'));
      decor.forEach((el) => {
        el.style.display = 'none';
      });
      car.classList.add('is-hs');
      const baseH = canvas.style.height;
      const cards2 = [...track.children];
      const measure = () => {
        if (!cards2.length || !car.offsetWidth) return { x0: 0, x1: 0 };
        const cx = +gsap.getProperty(track, 'x') || 0,
          vw = document.documentElement.clientWidth;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 24,
          m = Math.max(16, Math.min(gap, vw * 0.04));
        const f = cards2[0].getBoundingClientRect().left - cx,
          l = cards2[cards2.length - 1].getBoundingClientRect().right - cx;
        let x02 = m - f,
          x12 = vw - m - l;
        if (x12 > x02) x02 = x12 = (x02 + x12) / 2;
        return { x0: x02, x1: x12 };
      };
      let E = measure();
      const remeasure = () => {
        E = measure();
      };
      const x0 = () => E.x0,
        x1 = () => E.x1;
      const dist = () => Math.max(0, E.x0 - E.x1);
      const deck = !!opts.deck; // "deck that fans out" instead of sideways scroll (desktop: 5 + 4, phone: 3 x 3)
      let deckOver = 0; // phone: how far the 2-column grid must rise to show its last row
      const len = () =>
        deck ? Math.round(innerHeight * 1.4 + deckOver * 1.2) : Math.round(dist() * (mob() ? 0.85 : 0.9));
      const stickTop = () => {
        const hd = document.querySelector('.ao-hd'),
          hh = hd ? hd.offsetHeight : 80;
        // section owns the screen: content centred in the viewport, no extra band above it
        if (opts.hsAlign === 'top') return mob() ? (opts.menuStays ? 28 : 12) : 20; // pinned at the top, no empty band above the divider; on phones the heading starts under the menu button that stays
        return Math.max(hh + 8, Math.round((innerHeight - stick.offsetHeight) / 2 + hh * 0.35));
      };
      let deckExtra = 0; // deck: room so the dealt grid's last row always clears the footer (any screen size / zoom)
      const fit = () => {
        if (!car.offsetWidth) return;
        const P = len(),
          D = P + deckExtra,
          T = stickTop();
        stick.style.top = T + 'px';
        stage.style.height = `calc(${bandH} * var(--u) + ${P}px)`;
        below.forEach((el) => {
          el.style.translate = D ? `0 ${D}px` : '';
        });
        canvas.style.height = `calc(${baseH} + ${D}px)`;
      };
      const refit = () => {
        remeasure();
        fit();
      };
      fit();
      ST.addEventListener('refreshInit', refit);
      st.undo.push(() => {
        ST.removeEventListener('refreshInit', refit);
        orig.forEach((o) => {
          o.el.style.top = o.top;
          o.parent.insertBefore(o.el, o.next && o.next.parentNode === o.parent ? o.next : null);
        });
        decor.forEach((el) => {
          el.style.display = '';
        });
        stage.remove();
        below.forEach((el) => {
          el.style.translate = '';
        });
        canvas.style.height = baseH;
        car.classList.remove('is-hs');
        gsap.set(track, { clearProps: 'transform' });
      });
      if (deck) {
        /* Deck that fans out: the cards wait as one pile in the middle, then deal out into a 5 + 4 grid while pinned. */
        car.classList.add('is-deck');
        const N = cards2.length;
        const perRow = Math.ceil(N / 2);
        let G = null;
        const geo = () => {
          if (!car.offsetWidth || !cards2[0]?.offsetWidth) return;
          // layout positions (offsets ignore transforms, so the tween's current state is left untouched)
          const rel = (el) => {
            let x = 0,
              y = 0,
              n = el;
            while (n && n !== stick) {
              x += n.offsetLeft;
              y += n.offsetTop;
              n = n.offsetParent;
            }
            return n ? { x, y } : null;
          };
          gsap.set(track, { x: 0 });
          const sr = stick.getBoundingClientRect(),
            cr = car.getBoundingClientRect();
          const nat = cards2.map((c) => {
            const p = rel(c),
              w = c.offsetWidth,
              h = c.offsetHeight;
            if (p) return { cx: p.x + w / 2, cy: p.y + h / 2, w, h };
            const r = c.getBoundingClientRect();
            return { cx: r.left + r.width / 2 - sr.left, cy: r.top + r.height / 2 - sr.top, w: r.width, h: r.height };
          });
          const vw = document.documentElement.clientWidth,
            phone = mob(),
            landscape = landscapeMQ();
          const per = landscape ? (vw < 700 ? 3 : perRow) : phone ? 3 : perRow,
            rows = Math.ceil(N / per);
          const top = cr.top - sr.top,
            avH = Math.max(1, innerHeight - stickTop() - top - (phone ? 24 : 36));
          const gap = landscape ? Math.max(10, vw * 0.018) : phone ? 10 : Math.max(14, vw * 0.014);
          const w0 = nat[0].w,
            h0 = nat[0].h,
            side = landscape ? Math.max(14, vw * 0.035) : phone ? 14 : 32;
          const byW = (Math.min(vw, landscape ? vw : 1600) - 2 * side - (per - 1) * gap) / per / w0;
          // phone: 3 x 3, fitted to the screen (if a grid is ever taller than the screen, it rises while you scroll)
          // Width controls card size in landscape. Scroll excess height into view.
          const sc = landscape
            ? Math.max(0.01, Math.min(byW, 1))
            : Math.max(0.01, Math.min(byW, (Math.max(200, avH) - (rows - 1) * gap) / rows / h0, phone ? 1 : 0.92));
          const cw = w0 * sc,
            ch = h0 * sc;
          const midX = vw / 2 - sr.left;
          const tgt = cards2.map((_, i) => {
            const row = Math.floor(i / per),
              col = i % per,
              n = Math.min(per, N - row * per);
            const rowW = n * cw + (n - 1) * gap;
            const side = document.documentElement.dir === 'rtl' ? -1 : 1; // Arabic: the first card is dealt to the right
            return { cx: midX - side * (rowW / 2 - col * (cw + gap) - cw / 2), cy: top + row * (ch + gap) + ch / 2 };
          });
          const pileY = top + (rows * ch + (rows - 1) * gap) / 2;
          const gridH = rows * ch + (rows - 1) * gap,
            over = phone || landscape ? Math.max(0, gridH - (landscape ? avH : Math.max(200, avH))) : 0;
          const extra = Math.max(0, Math.round(top + gridH - over - stick.offsetHeight + (phone ? 40 : 56)));
          const changed = extra !== deckExtra || over !== deckOver;
          deckExtra = extra;
          deckOver = over;
          if (changed) fit();
          G = { nat, tgt, sc, midX, pileY: phone || landscape ? top + Math.min(gridH, landscape ? avH : Math.max(200, avH)) / 2 : pileY, over, landscape };
        };
        geo();
        ST.addEventListener('refreshInit', geo);
        st.undo.push(() => {
          ST.removeEventListener('refreshInit', geo);
          car.classList.remove('is-deck');
          stick.style.translate = '';
          gsap.set(cards2, { clearProps: 'transform,zIndex' });
        });
        const rot = (i) => [-7, 5, -3, 8, -5, 3, -8, 6, -2][i % 9];
        cards2.forEach((c, i) => (c.style.zIndex = String(N - i)));
        // one scrubbed progress value drives every card, so the state is always exact (also after a refresh)
        const ease = gsap.parseEase('power2.inOut'),
          EACH = 0.08,
          TOT = 1 + EACH * (N - 1);
        const S = { p: 0 };
        const render = () => {
          if (!G || !car.offsetWidth) return;
          // phone: the whole pinned section (heading + grid) rises so the last rows come into view
          const rise = G.over * Math.min(1, Math.max(0, (S.p - 0.3) / 0.7));
          stick.style.translate = rise ? `0 ${(-rise).toFixed(1)}px` : '';
          cards2.forEach((c, i) => {
            const t = ease(Math.min(1, Math.max(0, S.p * TOT - EACH * i)));
            const fx = G.midX - G.nat[i].cx + (i - N / 2) * 2,
              fy = G.pileY - G.nat[i].cy - i * 2;
            const tx = G.tgt[i].cx - G.nat[i].cx,
              ty = G.tgt[i].cy - G.nat[i].cy;
            gsap.set(c, {
              x: fx + (tx - fx) * t,
              y: fy + (ty - fy) * t,
              scale: G.sc * (G.landscape ? 1 : 1.08 - 0.08 * t),
              rotation: rot(i) * (1 - t),
            });
          });
        };
        render();
        ST.addEventListener('refresh', render);
        st.undo.push(() => ST.removeEventListener('refresh', render));
        add(
          gsap.to(S, {
            p: 1,
            ease: 'none',
            onUpdate: render,
            scrollTrigger: {
              trigger: stage,
              start: () => `top ${stickTop() + innerHeight * 0.15}px`,
              end: () => '+=' + Math.round(len() * 0.9),
              scrub: follow(0.8),
              invalidateOnRefresh: true,
            },
          }),
        );
      } else
        add(
          gsap.fromTo(
            track,
            { x: () => x0() },
            {
              x: () => x1(),
              ease: 'none',
              scrollTrigger: {
                trigger: stage,
                start: () => `top ${stickTop()}px`,
                end: () => '+=' + len(),
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          ),
        );
    });
    visibleIn('[data-fx="tile"]').forEach((img) => {
      add(
        gsap.fromTo(
          img,
          { clipPath: 'inset(9% 7% 9% 7% round 18px)', scale: 1.04, opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: { trigger: img, start: 'top 92%', end: 'top 50%', scrub: follow(0.8) },
          },
        ),
      );
    });
  }
  (() => {
    const srcEl = root.querySelector('.ao-rail-src'),
      srcM = root.querySelector('.ao-rail-src-m');
    if (!srcEl) return;
    const bgD = getComputedStyle(srcEl).backgroundImage,
      bgM = srcM ? getComputedStyle(srcM).backgroundImage : bgD;
    if (!bgD || bgD === 'none') return;
    const tileBg = () => (innerWidth < 768 && bgM && bgM !== 'none' ? bgM : bgD);
    const OLD = /group-1000001767|frame-1[678]-|frame-34-|frame-32-|vector-0b293|vector-e49ad2/;
    const old = [...root.querySelectorAll('img.ao-bl')].filter((i) =>
      OLD.test((i.getAttribute('data-a') || '') + ' ' + (i.getAttribute('src') || '')),
    );
    old.forEach((i) => {
      i.style.visibility = 'hidden';
    });
    const panels = [...root.querySelectorAll('.ao-view, .aos-next, .op-sec.aoc-page')]
      .map((el) => ({ el, c: getComputedStyle(el).backgroundColor }))
      .filter((p) => p.c && p.c !== 'rgba(0, 0, 0, 0)' && p.c !== 'transparent');
    root.classList.add('ao-rail-on');
    const under = document.createElement('div');
    under.className = 'ao-rail-bg';
    under.setAttribute('aria-hidden', 'true');
    root.prepend(under);
    const rail = document.createElement('div');
    rail.className = 'ao-rail';
    rail.setAttribute('aria-hidden', 'true');
    root.prepend(rail);
    const top = (el) => {
      let y = 0;
      for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
      return y;
    };
    const vis = (el) => !!el && el.offsetParent !== null;
    function pins() {
      const out = [];
      root.querySelectorAll('.ao-hs-stage').forEach((stage) => {
        const stick = stage.firstElementChild;
        if (!vis(stick)) return;
        out.push([top(stage) - (parseFloat(stick.style.top) || 0), stage.offsetHeight - stick.offsetHeight]);
      });
      root.querySelectorAll('.aod.aod-on').forEach((sec) => {
        if (vis(sec)) out.push([top(sec), sec.offsetHeight - innerHeight]);
      });
      root.querySelectorAll('.ofs__deck').forEach((deck) => {
        if (!vis(deck)) return;
        const kids = [...deck.children],
          cards2 = kids.filter((k) => k.classList.contains('ofs__card'));
        if (cards2.length < 2) return;
        let y = top(deck);
        const nat = /* @__PURE__ */ new Map();
        kids.forEach((k) => {
          nat.set(k, y);
          y += k.offsetHeight;
        });
        const a = nat.get(cards2[0]) - (parseFloat(getComputedStyle(cards2[0]).top) || 0);
        const z =
          nat.get(cards2[cards2.length - 1]) - (parseFloat(getComputedStyle(cards2[cards2.length - 1]).top) || 0);
        out.push([a, z - a]);
      });
      return out.filter((q) => q[1] > 2).sort((p, q) => p[0] - q[0]);
    }
    let key = '';
    function build() {
      if (!vis(rail.parentElement)) return;
      const rt = top(root),
        ft = root.querySelector('.ao-ft');
      let end = Math.max(0, (vis(ft) ? top(ft) : rt + root.offsetHeight) - rt),
        vh = innerHeight;
      const form = [...root.querySelectorAll('[data-ao-form]')].find(vis);
      const contact = form && (form.closest('.op-sec') || form.closest('.ao-view'));
      if (contact) end = Math.min(end, top(contact) - rt);
      let start = 0;
      const home = root.querySelector('#home');
      const hero = [...root.querySelectorAll('img[data-ao-hero]')].find(vis);
      if (home && vis(home)) start = top(home) + home.offsetHeight - rt;
      else if (hero) start = top(hero) + hero.offsetHeight - rt;
      if (start > 0)
        root.querySelectorAll('.ao-band, img.ao-bl').forEach((el) => {
          if (!vis(el) || el.getBoundingClientRect().width < innerWidth * 0.6) return;
          const t = top(el) - rt;
          if (Math.abs(t - start) < 40) start = Math.max(start, t + el.offsetHeight);
        });
      under.innerHTML = panels
        .filter((p) => vis(p.el))
        .map((p) => `<i style="top:${top(p.el) - rt}px;height:${p.el.offsetHeight}px;background:${p.c}"></i>`)
        .join('');
      if (hero) end = start;
      if (end <= start) {
        rail.innerHTML = '';
        rail.style.height = '0px';
        key = '';
        return;
      }
      const P = pins().map(([s, D]) => [s - rt, D]);
      const bg = tileBg();
      const k = JSON.stringify([
        under.innerHTML.length,
        bg.length,
        innerWidth < 768,
        Math.round(start),
        Math.round(end),
        vh,
        P.map((q) => q.map(Math.round)),
      ]);
      if (k === key) return;
      key = k;
      rail.style.height = end + 'px';
      let html = '',
        y = start,
        acc = 0;
      const seg = (a, b) =>
        b > a
          ? `<i class="ao-rail__seg" style="top:${a}px;height:${b - a}px;background-position:0 ${(acc - a).toFixed(1)}px"></i>`
          : '';
      P.forEach(([s, D]) => {
        s = Math.max(s, y);
        if (s >= end) return;
        html += seg(y, s);
        const pe = Math.min(end, s + D + vh);
        html += `<b class="ao-rail__pin" style="top:${s}px;height:${pe - s}px"><i style="height:${vh}px;background-position:0 ${(acc - s).toFixed(1)}px"></i></b>`;
        acc += D;
        y = pe;
      });
      html += seg(y, end);
      rail.innerHTML = html;
      const first = rail.firstElementChild;
      if (first && start > 0) first.classList.add('ao-rail__first');
      rail.querySelectorAll('i').forEach((i) => {
        i.style.backgroundImage = bg;
      });
    }
    let raf = 0;
    const soon = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(build);
    };
    ST.addEventListener('refresh', soon);
    const ro = new ResizeObserver(soon);
    ro.observe(root);
    addEventListener('load', soon);
    const t1 = setTimeout(soon, 400),
      t2 = setTimeout(soon, 1500);
    build();
    st.undo.push(() => {
      ST.removeEventListener('refresh', soon);
      ro.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
      removeEventListener('load', soon);
      rail.remove();
      under.remove();
      old.forEach((i) => {
        i.style.visibility = '';
      });
      root.classList.remove('ao-rail-on');
    });
  })();
  const cards = [...root.querySelectorAll('.ofs__card')];
  if (cards.length && !reduce) {
    const lite =
      matchMedia('(max-width: 767px), (pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;
    if (lite) root.querySelector('.ofs')?.classList.add('ofs--lite');
    gsap.set(cards, { force3D: true });
    cards.forEach((card, i) => {
      const gapBefore = card.previousElementSibling,
        gapAfter = card.nextElementSibling,
        shade = card.querySelector('.ofs__shade');
      if (i > 0)
        add(
          gsap.fromTo(card, lite
            ? { y: () => landscapeMQ() ? Math.min(50, innerHeight * 0.08) : 50, scale: 0.97 }
            : { rotateX: 14, y: () => landscapeMQ() ? Math.min(60, innerHeight * 0.08) : 60, scale: 0.97 }, {
            rotateX: 0,
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: gapBefore, start: 'bottom bottom', end: 'bottom 30%', scrub: true, invalidateOnRefresh: true },
          }),
        );
      if (cards[i + 1]) {
        const st2 = { trigger: gapAfter, start: 'bottom 85%', end: 'bottom 30%', scrub: true };
        add(
          gsap.to(card, {
            scale: 0.92 + i * 0.01,
            rotateZ: lite ? 0 : i % 2 ? 1.2 : -1.2,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: st2,
          }),
        );
        add(gsap.to(shade, { opacity: 0.14, ease: 'none', scrollTrigger: { ...st2 } }));
      }
    });
  }
  const nx = root.querySelector('.aos-next');
  if (nx && !reduce) {
    add(
      gsap.fromTo(
        nx.querySelector('.aos-next__line'),
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { trigger: nx, start: 'top 95%', end: 'top 55%', scrub: 0.6 } },
      ),
    );
    add(
      gsap.fromTo(
        nx.querySelectorAll('.aos-next__label,.aos-next__link'),
        { y: 36, opacity: 0, filter: 'blur(8px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1,
          ease: 'power4.out',
          stagger: 0.08,
          scrollTrigger: { trigger: nx, start: 'top 80%', toggleActions: 'play none none reverse' },
        },
      ),
    );
  }
  ST.refresh();
}
function unmount(root) {
  const st = root.__aos;
  if (!st) return;
  st.tw.forEach((t) => {
    t.scrollTrigger && t.scrollTrigger.kill();
    t.revert ? t.revert() : t.kill();
  });
  st.undo.forEach((fn) => fn());
  root.__aos = null;
}

export function mountScroll(root, options = {}) {
  opts = options;
  gsap.registerPlugin(ST);
  mount(root);
  const onLoad = () => ST.refresh();
  const breakpoint = matchMedia('(max-width: 767px)');
  const landscape = matchMedia('(orientation: landscape) and (any-pointer: coarse), (orientation: landscape) and (max-height: 550px)');
  let frame = 0;
  const onLayoutChange = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => ST.refresh());
  };
  breakpoint.addEventListener('change', onLayoutChange);
  landscape.addEventListener('change', onLayoutChange);
  addEventListener('load', onLoad);
  return () => {
    cancelAnimationFrame(frame);
    breakpoint.removeEventListener('change', onLayoutChange);
    landscape.removeEventListener('change', onLayoutChange);
    removeEventListener('load', onLoad);
    unmount(root);
  };
}
