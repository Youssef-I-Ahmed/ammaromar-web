import type { ReactNode } from 'react';
import SmoothScroll from './SmoothScroll';
import Preloader from './Preloader';
import { MOTION } from '@/lib/motion-config';
import { SITE, type Lang } from '@/lib/site';

/** Runs before the first paint: the browser must not put a refreshed page back where it was. */
const refreshToTop = `history.scrollRestoration='manual';
var n=performance.getEntriesByType('navigation')[0];
if(n&&n.type==='reload'&&location.hash)history.replaceState(history.state,'',location.pathname+location.search);`;

const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Ammar Omar',
  alternateName: 'عمار عمر',
  honorificPrefix: 'Dr.',
  url: SITE.url,
  image: `${SITE.url}/og.jpg`,
  email: 'info@ammaromar.com', // unchanged on purpose: only the Contact page shows Connect@
  sameAs: Object.values(SITE.social),
};

export default function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        {MOTION.refreshToTop && <script dangerouslySetInnerHTML={{ __html: refreshToTop }} />}
        <link rel="preload" href="/fonts/inter-400.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {lang === 'ar' ? (
          <link
            rel="preload"
            href="/fonts/alexandria-arabic.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ) : (
          <link rel="preload" href="/fonts/alexandria-800.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        )}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body style={{ margin: 0, background: '#ece7df' }}>
        {MOTION.preloader && <Preloader variant={MOTION.preloader} />}
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
