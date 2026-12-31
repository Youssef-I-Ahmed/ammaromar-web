// @ts-nocheck
/*
 * Extra motion layer on top of the original effects (scroll.js / dial.js).
 * Each feature is switchable in lib/motion-config.ts. Nothing runs with prefers-reduced-motion.
 * mountMotion(root, cfg, { entering }) returns a cleanup that undoes every change.
 */
import { gsap } from 'gsap';
import { ScrollTrigger as ST } from 'gsap/ScrollTrigger';
import { follow, iphoneLight } from './iphone';

const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const mob = () => innerWidth < 768;
const visible = (el) => !!el && el.offsetParent !== null;

export function mountMotion(root, cfg, { entering = false } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  gsap.registerPlugin(ST);
  const undo = [];
  const tweens = [];
  const add = (t) => (tweens.push(t), t);
  const on = (el, ev, fn, o) => {
    el.addEventListener(ev, fn, o);
    undo.push(() => el.removeEventListener(ev, fn, o));
  };
  const lenis = () => window.__aoLenis;
  if (iphoneLight()) document.documentElement.classList.add('ao-iphone'); // the header without its blur (app/fixes.css)

  /* ---------- 1. Headline mask reveal (replaces the typing effect) ---------- */
  if (cfg.textReveal) {
    root.querySelectorAll('[data-tw]').forEach((el) => {
      const holder = el.querySelector(':scope > span') || el;
      const html = holder.innerHTML;
      const text = holder.textContent;
      const h0 = el.getBoundingClientRect().height;
      holder.textContent = '';
      const inners = [];
      const byLine = () => {
        // fallback when word masks would change the line breaks: one mask per line
        holder.textContent = '';
        inners.length = 0;
        text.split('\n').forEach((line) => {
          const w = document.createElement('span');
          w.className = 'mx-w mx-w--line';
          const i = document.createElement('span');
          i.className = 'mx-i';
          i.textContent = line;
          w.appendChild(i);
          holder.appendChild(w);
          inners.push(i);
        });
      };
      text.split('\n').forEach((line, li) => {
        if (li) holder.appendChild(document.createTextNode('\n'));
        // Arabic: a Latin name (Ammar Omar) stays one piece, or its words would sit in right-to-left order
        line.split(document.documentElement.dir === 'rtl' ? /(\s+(?![A-Za-z]))/ : /(\s+)/).forEach((part) => {
          if (!part) return;
          if (!part.trim()) return holder.appendChild(document.createTextNode(part));
          const w = document.createElement('span');
          w.className = 'mx-w';
          const i = document.createElement('span');
          i.className = 'mx-i';
          i.textContent = part;
          w.appendChild(i);
          holder.appendChild(w);
          inners.push(i);
        });
      });
      if (visible(el) && Math.abs(el.getBoundingClientRect().height - h0) > 2) byLine();
      undo.push(() => (holder.innerHTML = html));
      if (!visible(el)) return; // the other (desktop/mobile) copy stays static
      const atLoad = el.getBoundingClientRect().top < innerHeight * 0.9 && scrollY < 10;
      gsap.set(inners, { yPercent: 115, rotate: 5, opacity: 0 });
      add(
        gsap.to(inners, {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration: 1.05,
          ease: 'power4.out',
          stagger: 0.055,
          delay: atLoad ? (entering ? 0.55 : 0.15) : 0,
          scrollTrigger: atLoad
            ? undefined
            : { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        }),
      );
    });
  }

  /* ---------- 2. Hero intro ---------- */
  if (cfg.heroIntro && scrollY < 10) {
    const hero = [...root.querySelectorAll('img[data-ao-hero]')].find(visible);
    if (hero) {
      const cv = hero.closest('.ao-canvas');
      const d = entering ? 0.45 : 0.05;
      add(
        gsap.fromTo(
          hero,
          { clipPath: 'inset(14% 0% 0% 0%)', scale: 1.06, transformOrigin: '50% 100%' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: 1.5,
            ease: 'expo.out',
            delay: d,
            clearProps: 'clipPath,scale,transform',
          },
        ),
      );
      // subtitle + CTA that sit in the first screen, next to the headline
      const firsts = [...cv.children].filter((el) => {
        if (!el.matches('.ao-t:not([data-tw]), .ao-btn')) return false;
        const r = el.getBoundingClientRect();
        return r.top < innerHeight * 0.9 && r.bottom > 0;
      });
      add(
        gsap.fromTo(
          firsts,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            stagger: 0.12,
            delay: d + 0.45,
            clearProps: 'transform,opacity',
          },
        ),
      );
    }
  }

  /* ---------- 3. Geometric patterns drift with the scroll ---------- */
  if (cfg.patternDrift) {
    // a) horizontal pattern bands: the tiled background slides sideways, alternating direction
    [...root.querySelectorAll('.ao-band')].filter(visible).forEach((band, i) => {
      const orig = band.style.backgroundPosition;
      const m = /^(.*\))\s+(\S+)$/.exec(orig) || [null, orig, '0'];
      const dir = i % 2 ? 1 : -1;
      const o = { x: 0 };
      add(
        gsap.to(o, {
          x: () => dir * (mob() ? 120 : 260),
          ease: 'none',
          onUpdate: () => (band.style.backgroundPosition = `calc(${m[1]} + ${o.x.toFixed(1)}px) ${m[2]}`),
          scrollTrigger: {
            trigger: band,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        }),
      );
      undo.push(() => (band.style.backgroundPosition = orig));
    });

    // a2) phone: the same pattern band is an <img> there (not a tiled background), so slide the image itself
    [...root.querySelectorAll('.ao-view--m img[data-a="vector-9a9bc11331.webp"]')].filter(visible).forEach((img) => {
      // uses the CSS `translate` property so the image keeps its own gutter transform
      // travel as far as the image allows without showing its edges (it spans -149u … 459u of a 375u screen),
      // over a shorter stretch of scroll so it reads as a quick, lively slide
      const u = () => img.offsetWidth / 608;
      const o = { p: 0 };
      add(
        gsap.to(o, {
          p: 1,
          ease: 'none',
          onUpdate: () => (img.style.translate = `${((-80 + 220 * o.p) * u()).toFixed(1)}px 0`),
          scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 25%', scrub: 0.5 },
        }),
      );
      undo.push(() => (img.style.translate = ''));
    });

    // b) the side rail sways left/right as you scroll, and leans with scroll speed
    const rail = root.querySelector('.ao-rail');
    if (rail) {
      const amp = () => (mob() ? 6 : 14);
      let skew = 0,
        last = scrollY,
        raf = 0;
      const tick = () => {
        const y = scrollY,
          v = y - last;
        last = y;
        skew += (gsap.utils.clamp(-6, 6, v * 0.12) - skew) * 0.12;
        rail.style.transform = `translate3d(${(Math.sin(y / 260) * amp()).toFixed(2)}px,0,0) skewY(${skew.toFixed(2)}deg)`;
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      undo.push(() => {
        cancelAnimationFrame(raf);
        rail.style.transform = '';
      });
    }

    // c) big decorative shapes (e.g. the AO mark behind the hero): parallax + slow turn + follow the mouse
    // (not on Contact, nor on the phone Story page: there the big shape is a solid panel behind the text,
    // and tilting it while scrolling looked broken)
    const noShapes = root.dataset.page === 'contact' || (root.dataset.page === 'story' && mob());
    const shapes = noShapes
      ? []
      : [...root.querySelectorAll('.ao-canvas > img.ao-i')].filter((img) => {
          if (
            !visible(img) ||
            img.hasAttribute('data-ao-hero') ||
            img.hasAttribute('data-fx') ||
            img.classList.contains('ao-bl')
          )
            return false;
          const src = img.getAttribute('src') || '';
          const r = img.getBoundingClientRect();
          return /\.svg/.test(src) && r.width > innerWidth * 0.35 && r.height > 200;
        });
    shapes.forEach((img, i) => {
      const dir = i % 2 ? -1 : 1;
      add(
        gsap.fromTo(
          img,
          { yPercent: -4, xPercent: -2 * dir, rotate: -2 * dir },
          {
            yPercent: 10,
            xPercent: 3 * dir,
            rotate: 3 * dir,
            ease: 'none',
            scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: 1.2 },
          },
        ),
      );
      undo.push(() => gsap.set(img, { clearProps: 'transform' }));
      if (fine()) {
        const qx = gsap.quickTo(img, 'x', { duration: 1.4, ease: 'power3.out' });
        const qy = gsap.quickTo(img, 'y', { duration: 1.4, ease: 'power3.out' });
        on(
          window,
          'pointermove',
          (e) => {
            qx((e.clientX / innerWidth - 0.5) * -28 * dir);
            qy((e.clientY / innerHeight - 0.5) * -18);
          },
          { passive: true },
        );
      }
    });
  }

  /* ---------- 3c. Contact: the geometric panel pattern flows upward on its own, all the time ----------
   * The image is wrapped in a clipping box and stacked as [pattern, mirrored pattern, pattern] so the
   * loop has no visible seam; the strip slides up by two heights and starts over. */
  if (cfg.contactPatternLoop) {
    root
      .querySelectorAll('img.ao-bl[data-a="frame-23-39dc89bc66.webp"], img.ao-bl[data-a="vector-4e08285931.webp"]')
      .forEach((img) => {
        const box = document.createElement('div');
        box.className = 'mx-loop ' + img.className;
        box.setAttribute('aria-hidden', 'true');
        box.style.cssText = img.style.cssText;
        const strip = document.createElement('div');
        strip.className = 'mx-loop__strip';
        for (let k = 0; k < 3; k++) {
          const c = document.createElement('img');
          // same artwork with its empty top/bottom rows trimmed, so the mirrored copies meet line to line
          c.src = /frame-23/.test(img.dataset.a) ? '/assets/loop-frame-23.webp' : '/assets/loop-vector-4e08.webp';
          c.alt = '';
          c.decoding = 'async';
          if (k === 1) c.className = 'is-flip';
          strip.appendChild(c);
        }
        box.appendChild(strip);
        img.style.display = 'none';
        img.after(box);
        undo.push(() => {
          box.remove();
          img.style.display = '';
        });
      });
  }

  /* ---------- 3b. Section transitions: previous section lifts away, the pinned section rises in ---------- */
  if (cfg.sectionTransitions) {
    root.querySelectorAll('.ao-hs-stage').forEach((stage) => {
      if (!visible(stage.firstElementChild)) return;
      const stick = stage.firstElementChild;
      const cv = stage.closest('.ao-canvas');
      const stageTop = stage.getBoundingClientRect().top;
      // the section right above: the appear-group whose content ends just above the stage
      const prev = [...cv.querySelectorAll(':scope > .ao-ap')]
        .filter((g) => {
          const s = g.querySelector(':scope > .ao-ap__s');
          if (!s) return false;
          const r = s.getBoundingClientRect();
          return r.bottom <= stageTop + 40 && r.bottom > stageTop - innerHeight;
        })
        .pop();
      if (prev) {
        prev.style.transition = 'none';
        add(
          gsap.fromTo(
            prev,
            { y: 0, opacity: 1, scale: 1 },
            {
              y: () => -innerHeight * 0.18,
              opacity: 0,
              scale: 0.97,
              ease: 'none',
              transformOrigin: '50% 100%',
              immediateRender: false,
              scrollTrigger: {
                trigger: stage,
                start: 'top 75%',
                end: () => `top ${stick.style.top || '90px'}`,
                scrub: follow(0.6),
                invalidateOnRefresh: true,
              },
            },
          ),
        );
        undo.push(() => {
          prev.style.transition = '';
          gsap.set(prev, { clearProps: 'transform,opacity' });
        });
      }
      // heading + divider of the incoming section rise into place
      const lead = [...stick.children].filter(
        (el) => !el.classList.contains('ao-carousel') && !el.classList.contains('ao-ap'),
      );
      if (lead.length)
        add(
          gsap.fromTo(
            lead,
            { y: 70, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              stagger: 0.05,
              scrollTrigger: {
                trigger: stage,
                start: 'top 85%',
                end: () => `top ${stick.style.top || '90px'}`,
                scrub: follow(0.6),
                invalidateOnRefresh: true,
              },
            },
          ),
        );
      if (lead.length) undo.push(() => gsap.set(lead, { clearProps: 'transform,opacity' }));
    });
  }

  /* ---------- 4. Header hides on scroll down ---------- */
  const hd = root.querySelector('.ao-hd');
  if (cfg.headerAutoHide && hd) {
    let last = scrollY,
      hidden = false;
    const set = (h) => {
      if (h === hidden) return;
      hidden = h;
      hd.classList.toggle('mx-hd-hide', h);
    };
    on(
      window,
      'scroll',
      () => {
        const y = scrollY,
          menuOpen = root.querySelector('.ao-menu.is-open');
        // on wide screens the header folds into its button instead (site.js)
        const folds = cfg.standard.navFold && matchMedia('(min-width: 768px)').matches;
        if (folds || cfg.standard.menuStays || menuOpen || y < 140) set(false);
        else if (y > last + 6) set(true);
        else if (y < last - 6) set(false);
        last = y;
      },
      { passive: true },
    );
    undo.push(() => hd.classList.remove('mx-hd-hide'));
  }

  /* ---------- 5. Progress line ---------- */
  if (cfg.progressBar) {
    const bar = document.createElement('div');
    bar.className = 'mx-progress';
    bar.setAttribute('aria-hidden', 'true');
    root.appendChild(bar);
    add(
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { start: 0, end: () => ST.maxScroll(window), scrub: 0.3, invalidateOnRefresh: true },
        },
      ),
    );
    undo.push(() => bar.remove());
  }

  /* ---------- 6. Magnetic buttons ---------- */
  if (cfg.magneticButtons && fine()) {
    root.querySelectorAll('.ao-btn').forEach((btn) => {
      let raf = 0,
        tx = 0,
        ty = 0,
        x = 0,
        y = 0,
        active = false;
      const loop = () => {
        x += (tx - x) * 0.18;
        y += (ty - y) * 0.18;
        btn.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        if (active || Math.abs(x) > 0.05 || Math.abs(y) > 0.05) raf = requestAnimationFrame(loop);
        else {
          btn.style.translate = '';
          raf = 0;
        }
      };
      const kick = () => !raf && (raf = requestAnimationFrame(loop));
      on(btn, 'pointermove', (e) => {
        if (btn.style.translate && !raf) return; // translate owned by another effect
        const r = btn.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        ty = (e.clientY - (r.top + r.height / 2)) * 0.32;
        active = true;
        kick();
      });
      on(btn, 'pointerleave', () => {
        tx = ty = 0;
        active = false;
        kick();
      });
      undo.push(() => {
        cancelAnimationFrame(raf);
        btn.style.translate = '';
      });
    });
  }

  /* ---------- 7. Company card hover ---------- */
  if (cfg.cardHover && fine()) {
    root.querySelectorAll('.ao-ccard').forEach((card) => {
      card.classList.add(`mx-card-${cfg.cardHover}`);
      undo.push(() => card.classList.remove(`mx-card-${cfg.cardHover}`));
      if (cfg.cardHover === 'spotlight' || cfg.cardHover === 'lift') {
        on(card, 'pointermove', (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx-gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
          card.style.setProperty('--mx-gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
        });
      }
      if (cfg.cardHover === 'tilt') {
        const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
        const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
        on(card, 'pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5,
            py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 10);
          rx(-py * 10);
          card.style.setProperty('--mx-gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
          card.style.setProperty('--mx-gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
        });
        on(card, 'pointerleave', () => (rx(0), ry(0)));
        undo.push(() => gsap.set(card, { clearProps: 'transform' }));
      }
    });
  }

  /* ---------- 8. Custom cursor ---------- */
  if (cfg.cursor === 'dot' && fine()) {
    const dot = document.createElement('div');
    dot.className = 'mx-cursor';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    const qx = gsap.quickTo(dot, 'x', { duration: 0.35, ease: 'power3.out' });
    const qy = gsap.quickTo(dot, 'y', { duration: 0.35, ease: 'power3.out' });
    on(
      window,
      'pointermove',
      (e) => {
        dot.classList.add('is-on');
        qx(e.clientX);
        qy(e.clientY);
        dot.classList.toggle('is-link', !!e.target.closest('a, button, [role=button], input, textarea'));
      },
      { passive: true },
    );
    on(document, 'pointerleave', () => dot.classList.remove('is-on'));
    undo.push(() => dot.remove());
  }
  if (cfg.cursor === 'arrow' && fine()) {
    // Rounded arrow that eases after the mouse and turns toward the direction of travel.
    const el = document.createElement('div');
    el.className = 'mx-arrow';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<svg viewBox="0 0 32 32"><path d="M25.6 6.4 7.2 13.1c-1.3.5-1.3 2.3 0 2.8l6.6 2.4 2.4 6.6c.5 1.3 2.3 1.3 2.8 0l6.7-18.4c.4-1.1-.8-2.4-2.1-2.1z"/></svg>';
    document.body.appendChild(el);
    document.documentElement.classList.add('mx-no-cursor');
    let x = innerWidth / 2,
      y = innerHeight / 2,
      tx = x,
      ty = y,
      ang = -45,
      raf = 0,
      shown = false;
    const loop = () => {
      const dx = tx - x,
        dy = ty - y;
      x += dx * 0.3;
      y += dy * 0.3;
      if (Math.hypot(dx, dy) > 1.5) {
        const target = (Math.atan2(dy, dx) * 180) / Math.PI + 45; // the svg points to the top-right (-45deg)
        let d = ((target - ang + 540) % 360) - 180;
        ang += d * 0.18;
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${ang.toFixed(1)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    on(
      window,
      'pointermove',
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!shown) {
          x = tx;
          y = ty;
          shown = true;
        }
        el.classList.add('is-on');
        const t = e.target;
        const field = t.closest && t.closest('input, textarea, select');
        el.classList.toggle('is-field', !!field); // show the normal text cursor in form fields
        el.classList.toggle('is-link', !field && !!(t.closest && t.closest('a, button, [role=button], label')));
      },
      { passive: true },
    );
    on(document, 'pointerleave', () => el.classList.remove('is-on'));
    on(window, 'pointerdown', () => el.classList.add('is-down'));
    on(window, 'pointerup', () => el.classList.remove('is-down'));
    undo.push(() => {
      cancelAnimationFrame(raf);
      el.remove();
      document.documentElement.classList.remove('mx-no-cursor');
    });
  }

  /* ---------- 8a. Read More: light version of the CTA hover ---------- */
  if (cfg.readMoreHover) {
    [...root.querySelectorAll('.ao-btn')]
      .filter((b) => /read more|اقرأ المزيد/i.test(b.textContent || ''))
      .forEach((btn) => {
        btn.classList.add('mx-rm');
        undo.push(() => btn.classList.remove('mx-rm'));
      });
  }

  /* ---------- 8b. "Start your journey" glow ---------- */
  if (cfg.ctaGlow) {
    [...root.querySelectorAll('.ao-btn')]
      .filter((b) => /start your journey|ابدأ رحلتك/i.test(b.textContent || ''))
      .forEach((btn) => {
        if (btn.querySelector('.mx-cta__fill')) return;
        const label = btn.innerHTML;
        btn.classList.add('mx-cta');
        btn.innerHTML =
          '<span class="mx-cta__ring" aria-hidden="true"></span><span class="mx-cta__fill" aria-hidden="true"></span>' +
          '<svg class="mx-cta__spark" viewBox="0 0 24 24" aria-hidden="true">' +
          '<path d="M14.19 8.1 15 5.25l.81 2.85a4.5 4.5 0 0 0 3.09 3.09L21.75 12l-2.85.81a4.5 4.5 0 0 0-3.09 3.09L15 18.75l-.81-2.85a4.5 4.5 0 0 0-3.09-3.09L8.25 12l2.85-.81a4.5 4.5 0 0 0 3.09-3.09z"/>' +
          '<path d="m6 14.25-.26 1.04a3.38 3.38 0 0 1-2.46 2.45L2.25 18l1.04.26a3.38 3.38 0 0 1 2.45 2.46L6 21.75l.26-1.04a3.38 3.38 0 0 1 2.45-2.45L9.75 18l-1.04-.26a3.38 3.38 0 0 1-2.45-2.46z"/>' +
          '<path d="m6.5 4-.2.59a1.13 1.13 0 0 1-.71.71L5 5.5l.59.2c.34.11.6.37.71.71L6.5 7l.2-.59c.11-.34.37-.6.71-.71L8 5.5l-.59-.2a1.13 1.13 0 0 1-.71-.71z"/>' +
          '</svg>' +
          `<span class="mx-cta__label">${label}</span>`;
        undo.push(() => {
          btn.classList.remove('mx-cta');
          btn.innerHTML = label;
        });
      });
  }

  /* ---------- 9. Page transition ---------- */
  if (cfg.pageTransition === 'curtain' && entering) {
    const c = document.createElement('div');
    c.className = 'mx-curtain';
    c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<img src="/assets/logo-mark.svg" alt="">';
    document.body.appendChild(c);
    const tl = gsap.timeline({ onComplete: () => c.remove() });
    tl.fromTo(c.firstChild, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' })
      .to(c.firstChild, { opacity: 0, y: -20, duration: 0.25, ease: 'power2.in' }, '+=0.05')
      .to(c, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, '-=0.1');
    add(tl);
    undo.push(() => c.remove());
  }
  if (cfg.pageTransition === 'stairs') undo.push(stairs(root, entering));
  if (cfg.pageTransition === 'split') undo.push(split(root, entering));

  /* ---------- 10. Footer reveal ---------- */
  const ft = root.querySelector('.ao-ft');
  if (cfg.footerReveal && ft) {
    const items = ft.querySelectorAll('.ao-ft__brand, .ao-ft__tag, .ao-ft__social a, .ao-ft__col h4, .ao-ft__col a');
    add(
      gsap.fromTo(
        items,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.03,
          scrollTrigger: { trigger: ft, start: 'top 92%', toggleActions: 'play none none reverse' },
        },
      ),
    );
    undo.push(() => gsap.set(items, { clearProps: 'transform,opacity' }));
  }

  /* ---------- 11. Footer extras: wordmark light + back to top ---------- */
  const wm = root.querySelector('.mx-wordmark');
  if (wm && fine()) {
    on(wm, 'pointermove', (e) => {
      const r = wm.getBoundingClientRect();
      wm.style.setProperty('--wx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      wm.style.setProperty('--wy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      wm.classList.add('is-lit');
    });
    on(wm, 'pointerleave', () => wm.classList.remove('is-lit'));
  }
  root.querySelectorAll('[data-mx-totop]').forEach((b) =>
    on(b, 'click', () => {
      const l = lenis();
      if (l) l.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }),
  );

  ST.refresh();

  return () => {
    tweens.forEach((t) => {
      t.scrollTrigger && t.scrollTrigger.kill();
      t.kill();
    });
    undo.reverse().forEach((fn) => fn());
  };
}

/* ---------- "Double stairs" page transition ----------
 * Leaving: columns close in, odd ones from the top and even ones from the bottom, one after another.
 * Entering: the same columns open again in the same stair order, revealing the new page.
 * The overlay lives on <body> so it survives the route change between the two halves.
 */
const STAIRS_EASE = 'power3.inOut';
const from = (i) => (i % 2 ? 101 : -101); // odd columns from below, even from above
function stairsEl() {
  let el = document.querySelector('.mx-stairs');
  if (el) return el;
  el = document.createElement('div');
  el.className = 'mx-stairs';
  el.setAttribute('aria-hidden', 'true');
  const n = innerWidth < 768 ? 5 : 8;
  el.innerHTML = Array.from({ length: n }, () => '<i></i>').join('') + '<img src="/assets/logo-mark.svg" alt="">';
  document.body.appendChild(el);
  gsap.set(el.querySelectorAll('i'), { y: 0, yPercent: (i) => from(i) });
  return el;
}
function stairs(root, entering) {
  const cols = () => [...document.querySelectorAll('.mx-stairs > i')];
  let tl = null;

  // Enter: open the stairs (covers first if we arrived without a leave, e.g. browser back)
  if (entering) {
    const el = stairsEl();
    const c = cols(),
      logo = el.querySelector('img');
    if (!el.dataset.closed) gsap.set(c, { yPercent: 0 });
    tl = gsap
      .timeline({ onComplete: () => el.remove() })
      .to(logo, { opacity: 0, scale: 0.9, duration: 0.25, ease: 'power2.in' })
      .to(
        c,
        { yPercent: (i) => -from(i), duration: 0.6, ease: STAIRS_EASE, stagger: { each: 0.045, from: 'start' } },
        '-=0.1',
      );
  }

  // Leave: intercept internal links, close the stairs, then navigate
  const onClick = (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.classList.contains('mx-lang')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    if (!window.__aoNavigate) return;
    e.preventDefault();
    e.stopPropagation();
    const el = stairsEl(),
      c = cols(),
      logo = el.querySelector('img');
    gsap.set(c, { yPercent: (i) => from(i) });
    gsap.set(logo, { opacity: 0, scale: 0.9 });
    gsap
      .timeline({
        onComplete: () => {
          el.dataset.closed = '1';
          window.__aoNavigate(u.pathname + u.search + u.hash);
        },
      })
      .to(c, { yPercent: 0, duration: 0.5, ease: STAIRS_EASE, stagger: { each: 0.045, from: 'start' } })
      .to(logo, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' }, '-=0.2');
  };
  root.addEventListener('click', onClick, true);
  return () => {
    root.removeEventListener('click', onClick, true);
    if (tl) tl.progress(1);
  };
}

/* ---------- "Split" page transition (same look as the split preloader) ----------
 * Leaving: the two dark halves slide in from the sides and meet on the diagonal, carrying the
 * triangle and the curve of the logo, which lock together; a gold line flashes along the seam.
 * Entering: the gold line cuts the panel again and the halves slide apart to reveal the new page.
 */
const SPLIT_EASE = 'power4.inOut';
function splitEl() {
  let el = document.querySelector('.mx-split');
  if (el) return el;
  el = document.createElement('div');
  el.className = 'mx-pre--split mx-split';
  el.setAttribute('aria-hidden', 'true');
  const half = (s) =>
    `<div class="mx-ps__half mx-ps__half--${s}"><div class="mx-ps__logo"><img src="/assets/logo-mark.svg" alt=""><img class="mx-ps__fill" src="/assets/logo-mark.svg" alt=""></div></div>`;
  el.innerHTML = half('a') + half('b') + '<span class="mx-ps__cut"></span>';
  document.body.appendChild(el);
  const [a, b] = el.querySelectorAll('.mx-ps__half');
  gsap.set(a, { x: 0, y: 0, xPercent: -105 });
  gsap.set(b, { x: 0, y: 0, xPercent: 105 });
  gsap.set(el.querySelector('.mx-ps__cut'), { x: 0, y: 0, yPercent: -50, rotation: -19.6, scaleY: 0, opacity: 0 });
  return el;
}
function split(root, entering) {
  let tl = null;
  const parts = (el) => ({ h: el.querySelectorAll('.mx-ps__half'), cut: el.querySelector('.mx-ps__cut') });

  if (entering) {
    const el = splitEl(),
      { h, cut } = parts(el);
    if (!el.dataset.closed) {
      gsap.set(h, { xPercent: 0 });
      gsap.set(cut, { scaleY: 1, opacity: 1 });
    }
    tl = gsap
      .timeline({ onComplete: () => el.remove() })
      .to(cut, { scaleY: 1, opacity: 1, duration: 0.35, ease: 'power2.inOut' })
      .to(h[0], { xPercent: -105, duration: 0.9, ease: SPLIT_EASE }, '+=0.05')
      .to(h[1], { xPercent: 105, duration: 0.9, ease: SPLIT_EASE }, '<')
      .to(cut, { opacity: 0, duration: 0.3, ease: 'none' }, '<0.1');
  }

  const onClick = (e) => {
    const u = internalTarget(e);
    if (!u) return;
    e.preventDefault();
    e.stopPropagation();
    const el = splitEl(),
      { h, cut } = parts(el);
    gsap.killTweensOf([...h, cut]);
    gsap
      .timeline({
        onComplete: () => {
          el.dataset.closed = '1';
          window.__aoNavigate(u.pathname + u.search + u.hash);
        },
      })
      .to(h[0], { xPercent: 0, duration: 0.75, ease: SPLIT_EASE })
      .to(h[1], { xPercent: 0, duration: 0.75, ease: SPLIT_EASE }, '<')
      .fromTo(cut, { scaleY: 0, opacity: 1 }, { scaleY: 1, duration: 0.35, ease: 'power2.out' }, '-=0.15');
  };
  root.addEventListener('click', onClick, true);
  return () => {
    root.removeEventListener('click', onClick, true);
    if (tl) tl.progress(1);
  };
}
function internalTarget(e) {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  if (a.target === '_blank' || a.hasAttribute('download') || a.classList.contains('mx-lang')) return null;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return null;
  if (!window.__aoNavigate) return null;
  return u;
}
