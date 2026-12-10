// @ts-nocheck
/*
 * Page behaviour ported from the original HTML export:
 * sticky header state, mobile menu, drag-to-scroll carousels, company cards on touch,
 * appear-on-scroll ([data-ap]), the typewriter ([data-tw]) and the contact form.
 * mountSite(root) wires one page and returns a cleanup.
 */

export function mountSite(root, { typewriter = true } = {}) {
  const offs = [];
  const on = (el, ev, fn, o) => {
    if (!el) return;
    el.addEventListener(ev, fn, o);
    offs.push(() => el.removeEventListener(ev, fn, o));
  };
  const timers = [];
  const observers = [];

  const setVW = () => document.documentElement.style.setProperty("--vw", document.documentElement.clientWidth + "px");
  setVW();
  on(window, "resize", setVW);

  // Header shadow on scroll
  const hd = root.querySelector(".ao-hd");
  const onScroll = () => hd && hd.classList.toggle("is-scrolled", window.scrollY > 8);
  on(window, "scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const burger = root.querySelector(".ao-hd__burger"), menu = root.querySelector(".ao-menu");
  const setMenu = (open) => {
    if (!menu) return;
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      const f = menu.querySelector("a");
      f && f.focus({ preventScroll: true });
    }
  };
  on(burger, "click", (e) => {
    e.stopPropagation();
    setMenu(true);
  });
  on(menu && menu.querySelector(".ao-menu__close"), "click", () => {
    setMenu(false);
    burger.focus();
  });
  on(document, "click", (e) => {
    if (menu && menu.classList.contains("is-open") && !menu.contains(e.target)) setMenu(false);
  });
  on(menu, "click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  on(document, "keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  // Drag-to-scroll carousels (mouse only)
  root.querySelectorAll(".ao-carousel__track").forEach((t) => {
    let down = false, moved = false, sx = 0, sl = 0;
    on(t, "pointerdown", (e) => {
      if (e.pointerType !== "mouse" || t.closest(".is-hs")) return;
      down = true;
      moved = false;
      sx = e.clientX;
      sl = t.scrollLeft;
    });
    on(window, "pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) {
        moved = true;
        t.classList.add("is-drag");
      }
      t.scrollLeft = sl - dx;
    });
    on(window, "pointerup", () => {
      if (!down) return;
      down = false;
      if (moved) {
        t.classList.remove("is-drag");
        const card = t.firstElementChild;
        const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(t).columnGap || 0) : 0;
        if (step) t.scrollTo({ left: Math.round(t.scrollLeft / step) * step, behavior: "smooth" });
      }
    });
    on(t, "click", (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    }, true);
    on(t, "wheel", (e) => {
      if (!t.closest(".is-hs") && Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) {
        t.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });
  });

  // Company cards open on tap (touch devices)
  root.querySelectorAll(".ao-co").forEach((c) => {
    on(c, "click", (e) => {
      if (window.matchMedia("(hover: hover)").matches || e.target.closest(".ao-co__btn")) return;
      const open = c.classList.contains("is-open");
      root.querySelectorAll(".ao-co.is-open").forEach((o) => o.classList.remove("is-open"));
      if (!open) c.classList.add("is-open");
    });
  });

  const reduceFx = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Appear on scroll / on load
  if ("IntersectionObserver" in window && !reduceFx) {
    root.classList.add("ao-anim");
    const apIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const el = en.target.__ap, mode = el.getAttribute("data-ap");
        if (en.isIntersecting) el.classList.add("is-in");
        else if (mode.indexOf("once") < 0 && ((mode.indexOf("view") === 0 && en.boundingClientRect.top > 0) || !el.offsetParent)) el.classList.remove("is-in");
      });
    }, { threshold: 0.12 });
    observers.push(apIO);
    root.querySelectorAll("[data-ap]").forEach((el) => {
      const s = el.querySelector(":scope > .ao-ap__s") || el;
      s.__ap = el;
      apIO.observe(s);
    });
    const els = Array.prototype.filter.call(root.querySelectorAll('[data-ap^="load"]'), (el) => el.offsetParent !== null);
    els.forEach((el) => el.classList.remove("is-in"));
    requestAnimationFrame(() => requestAnimationFrame(() => els.forEach((el) => el.classList.add("is-in"))));
  }

  // Typewriter
  const restore = [];
  root.querySelectorAll("[data-tw]").forEach((el) => {
    const cfg = el.getAttribute("data-tw").split(",");
    const speed = +cfg[0] || 50, loop = cfg[1] === "1", cursor = cfg[2] === "1";
    const holder = el.querySelector(":scope > span") || el;
    const full = holder.textContent;
    if (!typewriter) return; // replaced by the mask reveal in motion.js
    el.setAttribute("aria-label", full.replace(/\s+/g, " ").trim());
    if (reduceFx || !("IntersectionObserver" in window)) return;
    const txt = document.createElement("span");
    txt.setAttribute("aria-hidden", "true");
    const cur = document.createElement("span");
    cur.className = "ao-tw-cursor";
    cur.setAttribute("aria-hidden", "true");
    holder.textContent = "";
    holder.appendChild(txt);
    if (cursor) holder.appendChild(cur);
    let timer = null, running = false;
    const stop = () => {
      clearTimeout(timer);
      running = false;
    };
    const type = (i) => {
      txt.textContent = full.slice(0, i);
      if (i < full.length) {
        timer = setTimeout(() => type(i + 1), speed);
        return;
      }
      if (loop) timer = setTimeout(() => erase(full.length), 1800);
      else running = false;
    };
    const erase = (i) => {
      txt.textContent = full.slice(0, i);
      if (i > 0) timer = setTimeout(() => erase(i - 1), speed / 2);
      else timer = setTimeout(() => type(1), 500);
    };
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          if (!running && txt.textContent !== full) {
            running = true;
            type(1);
          }
        } else if (!el.offsetParent) {
          stop();
          txt.textContent = "";
        }
      });
    });
    io.observe(el);
    observers.push(io);
    restore.push(() => {
      stop();
      holder.textContent = full;
    });
  });

  // Contact form -> POST /api/contact
  root.querySelectorAll("[data-ao-form]").forEach((f) => {
    // Prefill "What are you interested in?" from ?interest=... (used by the book "Read More" buttons)
    const interest = new URLSearchParams(location.search).get("interest");
    if (interest && f.elements.interest && !f.elements.interest.value) f.elements.interest.value = interest;

    on(f, "submit", (e) => {
      e.preventDefault();
      const msg = f.querySelector(".ao-form__msg");
      const btn = f.querySelector('[type="submit"]');
      const action = f.getAttribute("data-action") || "/api/contact";
      const say = (t, ok) => {
        if (!msg) return;
        msg.textContent = t;
        msg.dataset.state = ok ? "ok" : "error";
      };
      const ar = document.documentElement.lang === "ar";
      const T = ar
        ? { sending: "جارٍ الإرسال…", ok: "شكرًا لك، تم إرسال رسالتك.", fail: "عذرًا، حدث خطأ. حاول مرة أخرى." }
        : { sending: "Sending…", ok: "Thank you — your message has been sent.", fail: "Sorry, something went wrong. Please try again." };
      if (btn) btn.disabled = true;
      say(T.sending, true);
      fetch(action, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } })
        .then((r) => r.json().catch(() => ({})).then((j) => {
          if (!r.ok) throw new Error(j.error || "send failed");
          f.reset();
          say(T.ok, true);
        }))
        .catch(() => say(T.fail, false))
        .finally(() => {
          if (btn) btn.disabled = false;
        });
    });
  });

  return () => {
    offs.forEach((off) => off());
    observers.forEach((o) => o.disconnect());
    timers.forEach(clearTimeout);
    restore.forEach((fn) => fn());
    if (menu) menu.classList.remove("is-open");
  };
}
