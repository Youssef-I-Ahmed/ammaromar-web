import type { ReactNode } from 'react';
import Header from './Header';
import SiteShell from './SiteShell';
import FooterEn from './pages/en/FooterContent';
import FooterAr from './pages/ar/FooterContent';
import { PAGES, type Lang, type PageKey } from '@/lib/site';

export default function SitePage({ page, lang, children }: { page: PageKey; lang: Lang; children: ReactNode }) {
  const p = PAGES[page];
  return (
    <SiteShell page={page} className={p.className} bg={p.bg}>
      <Header current={page} lang={lang} />
      <main>{children}</main>
      {lang === 'ar' ? <FooterAr /> : <FooterEn />}
    </SiteShell>
  );
}
