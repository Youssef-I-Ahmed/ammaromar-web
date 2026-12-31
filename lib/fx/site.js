// @ts-nocheck
/*
 * Page behaviour ported from the original HTML export:
 * sticky header state, mobile menu, drag-to-scroll carousels, company cards on touch,
 * appear-on-scroll ([data-ap]), the typewriter ([data-tw]) and the contact form.
 * mountSite(root) wires one page and returns a cleanup.
 */

import { menuRail } from './menu-rail';
import { FOLD_MARKS, foldNav, iconMotion, playEvery, tapAway } from './nav-fold';

export function mountSite(root, { typewriter = true, navFold = false, foldMark = 'logo', loop = 3, rail = false } = {}) {
  const offs = [];
  const on = (el, ev, fn, o) => {
    if (!el) return;
    el.addEventListener(ev, fn, o);
    offs.push(() => el.removeEventListener(ev, fn, o));
  };
  const timers = [];
  const observers = [];

  const setVW = () => document.documentElement.style.setProperty('--vw', document.documentElement.clientWidth + 'px');
  setVW();
  on(window, 'resize', setVW);

  // Header shadow on scroll; on wide screens it folds into one button past the top
  const hd = root.querySelector('.ao-hd');
  const fold =
    navFold && hd
      ? foldNav({
          host: hd,
          nav: hd.querySelector('.ao-hd__nav'),
          lang: hd.querySelector('.mx-lang'),
          mark: FOLD_MARKS[foldMark],
          loop,
        })
      : null;
  if (fold) offs.push(fold.stop);
  const onScroll = () => {
    if (!hd) return;
    hd.classList.toggle('is-scrolled', window.scrollY > 8);
    hd.classList.toggle('is-past', window.scrollY > 140); // phones: the logo leaves, the menu button stays
    if (fold) fold.set(window.scrollY > 140);
  };
  if (fold) on(window, 'resize', onScroll);
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const burger = root.querySelector('.ao-hd__burger'),
    menu = root.querySelector('.ao-menu');
  const full = hd && hd.classList.contains('ao-hd--full'); // full-screen menu: the burger is also the close button
  const setMenu = (open) => {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    if (full) {
      hd.classList.toggle('is-menu', open);
      document.documentElement.classList.toggle('ao-menu-open', open);
      burger.setAttribute(
        'aria-label',
        menu.querySelector('.ao-menu__close').getAttribute(open ? 'aria-label' : 'data-open'),
      );
    }
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      const f = menu.querySelector('a');
      f && f.focus({ preventScroll: true });
    }
  };
  if (burger && burger.classList.contains('has-icon'))
    offs.push(playEvery(loop, iconMotion(burger), () => burger.offsetWidth > 0 && burger.ariaExpanded !== 'true'));
  on(burger, 'click', (e) => {
    e.stopPropagation();
    setMenu(full ? !menu.classList.contains('is-open') : true);
  });
  on(menu && menu.querySelector('.ao-menu__close'), 'click', () => {
    setMenu(false);
    burger.focus();
  });
  on(document, 'click', (e) => {
    if (menu && menu.classList.contains('is-open') && !menu.contains(e.target)) setMenu(false);
  });
  if (hd && hd.classList.contains('ao-hd--mini'))
    offs.push(tapAway(() => menu.classList.contains('is-open'), '.ao-hd :is(a, button), .ao-menu', () => setMenu(false)));
  if (rail && hd && hd.classList.contains('ao-hd--mini'))
    offs.push(menuRail({ card: menu, isOpen: () => menu.classList.contains('is-open'), every: loop }));
  on(menu, 'click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  on(document, 'keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  // Drag-to-scroll carousels (mouse only)
  root.querySelectorAll('.ao-carousel__track').forEach((t) => {
    let down = false,
      moved = false,
      sx = 0,
      sl = 0;
    on(t, 'pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || t.closest('.is-hs')) return;
      down = true;
      moved = false;
      sx = e.clientX;
      sl = t.scrollLeft;
    });
    on(window, 'pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4) {
        moved = true;
        t.classList.add('is-drag');
      }
      t.scrollLeft = sl - dx;
    });
    on(window, 'pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        t.classList.remove('is-drag');
        const card = t.firstElementChild;
        const step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(t).columnGap || 0) : 0;
        if (step) t.scrollTo({ left: Math.round(t.scrollLeft / step) * step, behavior: 'smooth' });
      }
    });
    on(
      t,
      'click',
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      },
      true,
    );
    on(
      t,
      'wheel',
      (e) => {
        if (!t.closest('.is-hs') && Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) {
          t.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false },
    );
  });

  // Company cards open on tap (touch devices)
  root.querySelectorAll('.ao-co').forEach((c) => {
    on(c, 'click', (e) => {
      if (window.matchMedia('(hover: hover)').matches || e.target.closest('.ao-co__btn')) return;
      const open = c.classList.contains('is-open');
      root.querySelectorAll('.ao-co.is-open').forEach((o) => o.classList.remove('is-open'));
      if (!open) c.classList.add('is-open');
    });
  });

  const reduceFx = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Appear on scroll / on load
  if ('IntersectionObserver' in window && !reduceFx) {
    root.classList.add('ao-anim');
    const apIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          const el = en.target.__ap,
            mode = el.getAttribute('data-ap');
          if (en.isIntersecting) el.classList.add('is-in');
          else if (
            mode.indexOf('once') < 0 &&
            ((mode.indexOf('view') === 0 && en.boundingClientRect.top > 0) || !el.offsetParent)
          )
            el.classList.remove('is-in');
        });
      },
      { threshold: 0.12 },
    );
    observers.push(apIO);
    root.querySelectorAll('[data-ap]').forEach((el) => {
      const s = el.querySelector(':scope > .ao-ap__s') || el;
      s.__ap = el;
      apIO.observe(s);
    });
    const els = Array.prototype.filter.call(
      root.querySelectorAll('[data-ap^="load"]'),
      (el) => el.offsetParent !== null,
    );
    els.forEach((el) => el.classList.remove('is-in'));
    requestAnimationFrame(() => requestAnimationFrame(() => els.forEach((el) => el.classList.add('is-in'))));
  }

  // Typewriter
  const restore = [];
  root.querySelectorAll('[data-tw]').forEach((el) => {
    const cfg = el.getAttribute('data-tw').split(',');
    const speed = +cfg[0] || 50,
      loop = cfg[1] === '1',
      cursor = cfg[2] === '1';
    const holder = el.querySelector(':scope > span') || el;
    const full = holder.textContent;
    if (!typewriter) return; // replaced by the mask reveal in motion.js
    el.setAttribute('aria-label', full.replace(/\s+/g, ' ').trim());
    if (reduceFx || !('IntersectionObserver' in window)) return;
    const txt = document.createElement('span');
    txt.setAttribute('aria-hidden', 'true');
    const cur = document.createElement('span');
    cur.className = 'ao-tw-cursor';
    cur.setAttribute('aria-hidden', 'true');
    holder.textContent = '';
    holder.appendChild(txt);
    if (cursor) holder.appendChild(cur);
    let timer = null,
      running = false;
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
          txt.textContent = '';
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
  root.querySelectorAll('[data-ao-form]').forEach((f) => {
    // Prefill "What are you interested in?" from ?interest=... (used by the book "Read More" buttons)
    const interest = new URLSearchParams(location.search).get('interest');
    if (interest && f.elements.interest && !f.elements.interest.value) f.elements.interest.value = interest;

    // Our own checks, so the browser's default bubbles never show: a note under the field and the toast
    f.noValidate = true;
    const check = (el) => {
      const v = el.value.trim();
      const W = document.documentElement.lang === 'ar'
        ? { name: 'من فضلك اكتب اسمك', email: 'من فضلك اكتب بريدك الإلكتروني', format: 'راجع البريد الإلكتروني، مثال: name@example.com' }
        : { name: 'Please add your name', email: 'Please add your email', format: 'Please check this email, e.g. name@example.com' };
      if (!v) return W[el.name];
      return el.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? W.format : '';
    };
    const needed = [f.elements.name, f.elements.email].filter((el) => el && el.tagName);
    const mark = (el, text) => {
      const id = `${el.id}-err`;
      let p = f.querySelector(`#${id}`);
      if (!text) {
        if (p) p.remove();
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        return;
      }
      if (!p) {
        p = document.createElement('p');
        p.className = 'ao-form__err';
        p.id = id;
        el.after(p);
      }
      p.textContent = text;
      p.style.left = `${el.offsetLeft}px`;
      p.style.top = `${el.offsetTop + el.offsetHeight}px`;
      p.style.width = `${el.offsetWidth}px`;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', id);
    };
    const remark = () => needed.forEach((el) => el.getAttribute('aria-invalid') && mark(el, check(el)));
    on(f, 'input', remark);
    on(window, 'resize', remark);

    on(f, 'submit', (e) => {
      e.preventDefault();
      const btn = f.querySelector('[type="submit"]');
      const action = f.getAttribute('data-action') || '/api/contact';
      const ar = document.documentElement.lang === 'ar';
      const T = ar
        ? {
            sending: ['جارٍ الإرسال…', 'لحظات وتصل رسالتك.'],
            ok: ['تم إرسال رسالتك', 'شكرًا لتواصلك، سنرد عليك في أقرب وقت.'],
            fail: ['لم يتم الإرسال', 'حدث خطأ ما. حاول مرة أخرى أو راسلنا على '],
            check: 'راجع بياناتك من فضلك',
            close: 'إغلاق',
          }
        : {
            sending: ['Sending…', 'Your message is on its way.'],
            ok: ['Message sent', 'Thank you for reaching out. We will get back to you soon.'],
            fail: ['Message not sent', 'Something went wrong. Please try again or email us at '],
            check: 'Almost there',
            close: 'Close',
          };
      const wrong = needed.map((el) => [el, check(el)]);
      wrong.forEach(([el, text]) => mark(el, text));
      const bad = wrong.filter(([, text]) => text);
      if (bad.length) {
        toast('check', [T.check, bad.map(([, text]) => text).join(ar ? '، ' : '. ') + '.'], T.close);
        bad[0][0].focus();
        return;
      }
      if (btn) {
        btn.disabled = true;
        btn.classList.add('is-sending');
      }
      toast('sending', T.sending, T.close);
      fetch(action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then((r) =>
          r
            .json()
            .catch(() => ({}))
            .then((j) => {
              if (!r.ok) throw new Error(j.error || 'send failed');
              f.reset();
              toast('ok', T.ok, T.close);
            }),
        )
        .catch(() => {
          const mail = (root.querySelector('a[href^="mailto:"]') || {}).textContent || '';
          toast('error', [T.fail[0], T.fail[1] + mail], T.close);
        })
        .finally(() => {
          if (btn) {
            btn.disabled = false;
            btn.classList.remove('is-sending');
          }
        });
    });
  });

  /* On-brand toast for the contact form: dark card at the bottom, gold mark (clay when it could not be sent). */
  let toastTimer = 0;
  function toast(state, [title, text], closeLabel) {
    let el = document.querySelector('.mx-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'mx-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.innerHTML =
        '<span class="mx-toast__icon" aria-hidden="true"></span><div class="mx-toast__body"><b></b><p></p></div>' +
        '<button type="button" class="mx-toast__x"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      document.body.appendChild(el);
      el.querySelector('.mx-toast__x').addEventListener('click', () => el.classList.remove('is-on'));
      restore.push(() => el.remove());
    }
    el.dir = document.documentElement.dir || 'ltr';
    el.dataset.state = state;
    el.querySelector('b').textContent = title;
    el.querySelector('p').textContent = text;
    el.querySelector('.mx-toast__x').setAttribute('aria-label', closeLabel);
    el.querySelector('.mx-toast__icon').innerHTML =
      state === 'ok'
        ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
        : state === 'error' || state === 'check'
          ? '<svg viewBox="0 0 24 24"><path d="M12 7v6M12 17h.01"/></svg>'
          : '<i></i>';
    requestAnimationFrame(() => el.classList.add('is-on'));
    clearTimeout(toastTimer);
    if (state !== 'sending') toastTimer = setTimeout(() => el.classList.remove('is-on'), state === 'ok' ? 6000 : 9000);
  }

  return () => {
    offs.forEach((off) => off());
    observers.forEach((o) => o.disconnect());
    timers.forEach(clearTimeout);
    restore.forEach((fn) => fn());
    if (menu) menu.classList.remove('is-open');
    document.documentElement.classList.remove('ao-menu-open');
  };
}
