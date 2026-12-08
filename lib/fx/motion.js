// @ts-nocheck
/*
 * Extra motion layer on top of the original effects (scroll.js / dial.js).
 * Each feature is switchable in lib/motion-config.ts. Nothing runs with prefers-reduced-motion.
 * mountMotion(root, cfg, { entering }) returns a cleanup that undoes every change.
 */
import { gsap } from "gsap";
import { ScrollTrigger as ST } from "gsap/ScrollTrigger";

const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
const mob = () => innerWidth < 768;
const visible = (el) => !!el && el.offsetParent !== null;

export function mountMotion(root, cfg, { entering = false } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  gsap.registerPlugin(ST);
  const undo = [];
  const tweens = [];
  const add = (t) => (tweens.push(t), t);
  const on = (el, ev, fn, o) => {
    el.addEventListener(ev, fn, o);
    undo.push(() => el.removeEventListener(ev, fn, o));
  };
  const lenis = () => window.__aoLenis;

  /* ---------- 1. Headline mask reveal (replaces the typing effect) ---------- */
  if (cfg.textReveal) {
    root.querySelectorAll("[data-tw]").forEach((el) => {
      const holder = el.querySelector(":scope > span") || el;
      const html = holder.innerHTML;
      const text = holder.textContent;
      const h0 = el.getBoundingClientRect().height;
      holder.textContent = "";
      const inners = [];
      const byLine = () => {
        // fallback when word masks would change the line breaks: one mask per line
        holder.textContent = "";
        inners.length = 0;
        text.split("\n").forEach((line) => {
          const w = document.createElement("span");
          w.className = "mx-w mx-w--line";
          const i = document.createElement("span");
          i.className = "mx-i";
          i.textContent = line;
          w.appendChild(i);
          holder.appendChild(w);
          inners.push(i);
        });
      };
      text.split("\n").forEach((line, li) => {
        if (li) holder.appendChild(document.createTextNode("\n"));
        line.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (!part.trim()) return holder.appendChild(document.createTextNode(part));
          const w = document.createElement("span");
          w.className = "mx-w";
          const i = document.createElement("span");
          i.className = "mx-i";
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
      add(gsap.to(inners, {
        yPercent: 0, rotate: 0, opacity: 1,
        duration: 1.05, ease: "power4.out", stagger: 0.055,
        delay: atLoad ? (entering ? 0.55 : 0.15) : 0,
        scrollTrigger: atLoad ? undefined : { trigger: el, start: "top 88%", toggleActions: "play none none reverse" },
      }));
    });
  }

  /* ---------- 2. Hero intro ---------- */
  if (cfg.heroIntro && scrollY < 10) {
    const hero = [...root.querySelectorAll("img[data-ao-hero]")].find(visible);
    if (hero) {
      const cv = hero.closest(".ao-canvas");
      const d = entering ? 0.45 : 0.05;
      add(gsap.fromTo(hero, { clipPath: "inset(14% 0% 0% 0%)", scale: 1.06, transformOrigin: "50% 100%" },
        { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.5, ease: "expo.out", delay: d, clearProps: "clipPath,scale,transform" }));
      // subtitle + CTA that sit in the first screen, next to the headline
      const firsts = [...cv.children].filter((el) => {
        if (!(el.matches(".ao-t:not([data-tw]), .ao-btn"))) return false;
        const r = el.getBoundingClientRect();
        return r.top < innerHeight * 0.9 && r.bottom > 0;
      });
      add(gsap.fromTo(firsts, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.12, delay: d + 0.45, clearProps: "transform,opacity" }));
    }
  }

  /* ---------- 3. Geometric patterns drift with the scroll ---------- */
  if (cfg.patternDrift) {
    // a) horizontal pattern bands: the tiled background slides sideways, alternating direction
    [...root.querySelectorAll(".ao-band")].filter(visible).forEach((band, i) => {
      const orig = band.style.backgroundPosition;
      const m = /^(.*\))\s+(\S+)$/.exec(orig) || [null, orig, "0"];
      const dir = i % 2 ? 1 : -1;
      const o = { x: 0 };
      add(gsap.to(o, {
        x: () => dir * (mob() ? 120 : 260),
        ease: "none",
        onUpdate: () => (band.style.backgroundPosition = `calc(${m[1]} + ${o.x.toFixed(1)}px) ${m[2]}`),
        scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true },
      }));
      undo.push(() => (band.style.backgroundPosition = orig));
    });

    // b) the side rail sways left/right as you scroll, and leans with scroll speed
    const rail = root.querySelector(".ao-rail");
    if (rail) {
      const amp = () => (mob() ? 6 : 14);
      let skew = 0, last = scrollY, raf = 0;
      const tick = () => {
        const y = scrollY, v = y - last;
        last = y;
        skew += (gsap.utils.clamp(-6, 6, v * 0.12) - skew) * 0.12;
        rail.style.transform = `translate3d(${(Math.sin(y / 260) * amp()).toFixed(2)}px,0,0) skewY(${skew.toFixed(2)}deg)`;
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      undo.push(() => {
        cancelAnimationFrame(raf);
        rail.style.transform = "";
      });
    }

    // c) big decorative shapes (e.g. the AO mark behind the hero): parallax + slow turn + follow the mouse
    const shapes = [...root.querySelectorAll(".ao-canvas > img.ao-i")].filter((img) => {
      if (!visible(img) || img.hasAttribute("data-ao-hero") || img.hasAttribute("data-fx") || img.classList.contains("ao-bl")) return false;
      const src = img.getAttribute("src") || "";
      const r = img.getBoundingClientRect();
      return /\.svg/.test(src) && r.width > innerWidth * 0.35 && r.height > 200;
    });
    shapes.forEach((img, i) => {
      const dir = i % 2 ? -1 : 1;
      add(gsap.fromTo(img, { yPercent: -4, xPercent: -2 * dir, rotate: -2 * dir }, {
        yPercent: 10, xPercent: 3 * dir, rotate: 3 * dir, ease: "none",
        scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: 1.2 },
      }));
      undo.push(() => gsap.set(img, { clearProps: "transform" }));
      if (fine()) {
        const qx = gsap.quickTo(img, "x", { duration: 1.4, ease: "power3.out" });
        const qy = gsap.quickTo(img, "y", { duration: 1.4, ease: "power3.out" });
        on(window, "pointermove", (e) => {
          qx((e.clientX / innerWidth - 0.5) * -28 * dir);
          qy((e.clientY / innerHeight - 0.5) * -18);
        }, { passive: true });
      }
    });
  }

  /* ---------- 4. Header hides on scroll down ---------- */
  const hd = root.querySelector(".ao-hd");
  if (cfg.headerAutoHide && hd) {
    let last = scrollY, hidden = false;
    const set = (h) => {
      if (h === hidden) return;
      hidden = h;
      hd.classList.toggle("mx-hd-hide", h);
    };
    on(window, "scroll", () => {
      const y = scrollY, menuOpen = root.querySelector(".ao-menu.is-open");
      if (menuOpen || y < 140) set(false);
      else if (y > last + 6) set(true);
      else if (y < last - 6) set(false);
      last = y;
    }, { passive: true });
    undo.push(() => hd.classList.remove("mx-hd-hide"));
  }

  /* ---------- 5. Progress line ---------- */
  if (cfg.progressBar) {
    const bar = document.createElement("div");
    bar.className = "mx-progress";
    bar.setAttribute("aria-hidden", "true");
    root.appendChild(bar);
    add(gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: () => ST.maxScroll(window), scrub: 0.3, invalidateOnRefresh: true } }));
    undo.push(() => bar.remove());
  }

  /* ---------- 6. Magnetic buttons ---------- */
  if (cfg.magneticButtons && fine()) {
    root.querySelectorAll(".ao-btn").forEach((btn) => {
      let raf = 0, tx = 0, ty = 0, x = 0, y = 0, active = false;
      const loop = () => {
        x += (tx - x) * 0.18;
        y += (ty - y) * 0.18;
        btn.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        if (active || Math.abs(x) > 0.05 || Math.abs(y) > 0.05) raf = requestAnimationFrame(loop);
        else {
          btn.style.translate = "";
          raf = 0;
        }
      };
      const kick = () => !raf && (raf = requestAnimationFrame(loop));
      on(btn, "pointermove", (e) => {
        if (btn.style.translate && !raf) return; // translate owned by another effect
        const r = btn.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        ty = (e.clientY - (r.top + r.height / 2)) * 0.32;
        active = true;
        kick();
      });
      on(btn, "pointerleave", () => {
        tx = ty = 0;
        active = false;
        kick();
      });
      undo.push(() => {
        cancelAnimationFrame(raf);
        btn.style.translate = "";
      });
    });
  }

  /* ---------- 7. Card tilt ---------- */
  if (cfg.cardTilt && fine()) {
    root.querySelectorAll(".ao-ccard, .ao-co").forEach((card) => {
      card.classList.add("mx-tilt");
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
      on(card, "pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 10);
        rx(-py * 10);
        card.style.setProperty("--mx-gx", `${((px + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty("--mx-gy", `${((py + 0.5) * 100).toFixed(1)}%`);
      });
      on(card, "pointerleave", () => {
        rx(0);
        ry(0);
      });
      undo.push(() => {
        card.classList.remove("mx-tilt");
        gsap.set(card, { clearProps: "transform" });
      });
    });
  }

  /* ---------- 8. Custom cursor ---------- */
  if (cfg.cursor && fine()) {
    const dot = document.createElement("div");
    dot.className = "mx-cursor";
    dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);
    document.documentElement.classList.add("mx-has-cursor");
    const qx = gsap.quickTo(dot, "x", { duration: 0.35, ease: "power3.out" });
    const qy = gsap.quickTo(dot, "y", { duration: 0.35, ease: "power3.out" });
    on(window, "pointermove", (e) => {
      dot.classList.add("is-on");
      qx(e.clientX);
      qy(e.clientY);
      dot.classList.toggle("is-link", !!e.target.closest("a, button, [role=button], .ao-co, input, textarea"));
    }, { passive: true });
    on(document, "pointerleave", () => dot.classList.remove("is-on"));
    on(window, "pointerdown", () => dot.classList.add("is-down"));
    on(window, "pointerup", () => dot.classList.remove("is-down"));
    undo.push(() => {
      dot.remove();
      document.documentElement.classList.remove("mx-has-cursor");
    });
  }

  /* ---------- 9. Page curtain on navigation ---------- */
  if (cfg.pageCurtain && entering) {
    const c = document.createElement("div");
    c.className = "mx-curtain";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<img src="/assets/logo-mark.svg" alt="">';
    document.body.appendChild(c);
    const tl = gsap.timeline({ onComplete: () => c.remove() });
    tl.fromTo(c.firstChild, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" })
      .to(c.firstChild, { opacity: 0, y: -20, duration: 0.25, ease: "power2.in" }, "+=0.05")
      .to(c, { yPercent: -100, duration: 0.7, ease: "expo.inOut" }, "-=0.1");
    add(tl);
    undo.push(() => c.remove());
  }

  /* ---------- 10. Footer reveal ---------- */
  const ft = root.querySelector(".ao-ft");
  if (cfg.footerReveal && ft) {
    const items = ft.querySelectorAll(".ao-ft__brand, .ao-ft__tag, .ao-ft__social a, .ao-ft__col h4, .ao-ft__col a");
    add(gsap.fromTo(items, { y: 22, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.03,
      scrollTrigger: { trigger: ft, start: "top 92%", toggleActions: "play none none reverse" },
    }));
    undo.push(() => gsap.set(items, { clearProps: "transform,opacity" }));
  }

  ST.refresh();

  return () => {
    tweens.forEach((t) => {
      t.scrollTrigger && t.scrollTrigger.kill();
      t.kill();
    });
    undo.reverse().forEach((fn) => fn());
  };
}
