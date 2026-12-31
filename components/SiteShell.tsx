'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { mountSite } from '@/lib/fx/site';
import { mountScroll } from '@/lib/fx/scroll';
import { mountDial } from '@/lib/fx/dial';
import { mountMotion } from '@/lib/fx/motion';
import { MOTION } from '@/lib/motion-config';
import type { PageKey } from '@/lib/site';

/**
 * The page root (.ao-site). Server-rendered content goes in as children;
 * after hydration this wires the original interactions and scroll effects,
 * and tears them down when you navigate to another page.
 */
let firstPage = true;

export default function SiteShell({
  page,
  className,
  bg,
  children,
}: {
  page: PageKey;
  className: string;
  bg: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // used by the page transition to navigate after its closing animation
    (window as unknown as { __aoNavigate?: (href: string) => void }).__aoNavigate = (href) => router.push(href);
  }, [router]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const lenis = (window as unknown as { __aoLenis?: { scrollTo: (y: number, o: object) => void } }).__aoLenis;
    if (!location.hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }
    const entering = !firstPage;
    const cleanups = [
      mountSite(root, {
        navFold: MOTION.standard.navFold,
        foldMark: MOTION.standard.foldMark,
        loop: MOTION.standard.mobileLoop,
        rail: MOTION.standard.menuRail,
        typewriter: !MOTION.textReveal,
      }),
      mountScroll(root, {
        ink: MOTION.inkReveal,
        hsAlign: MOTION.sectionTransitions ? 'top' : 'center',
        deck: MOTION.companiesLayout === 'deck',
        menuStays: MOTION.standard.menuStays,
      }),
    ];
    if (root.classList.contains('aoc-page')) cleanups.push(mountDial(root));
    // First load with the preloader: the motion layer (text reveal, hero intro…) waits until the
    // preloader starts opening, so its intro plays in view instead of behind the loading screen.
    const w = window as unknown as {
      __aoReady?: boolean;
      __aoHydrated?: boolean;
      __aoLenis?: { stop: () => void; start: () => void };
    };
    let offReady: (() => void) | undefined;
    const startMotion = () => cleanups.push(mountMotion(root, MOTION, { entering }));
    if (MOTION.preloader && !entering && !w.__aoReady && document.querySelector('.mx-pre')) {
      w.__aoLenis?.stop();
      const onReady = () => {
        offReady = undefined;
        w.__aoLenis?.start();
        startMotion();
      };
      window.addEventListener('ao:ready', onReady, { once: true });
      offReady = () => window.removeEventListener('ao:ready', onReady);
    } else startMotion();
    w.__aoHydrated = true;
    window.dispatchEvent(new Event('ao:hydrated'));
    // Fade the page in on client-side navigation (not on the first load, so it never delays the first paint).
    let t: ReturnType<typeof setTimeout> | undefined;
    if (!MOTION.pageTransition && !firstPage && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add('is-entering');
      t = setTimeout(() => root.classList.remove('is-entering'), 700);
    }
    firstPage = false;
    return () => {
      clearTimeout(t);
      if (offReady) {
        offReady();
        w.__aoLenis?.start();
      }
      cleanups.reverse().forEach((fn) => fn && fn());
    };
  }, []);

  return (
    <div ref={ref} className={className} data-page={page} style={{ '--page-bg': bg, '--mx-loop': `${MOTION.standard.mobileLoop}s` } as CSSProperties}>
      {children}
    </div>
  );
}
