import type { ReactNode } from 'react';
import Header from './Header';
import SiteShell from './SiteShell';
import SiteFooter from './SiteFooter';
import { PAGES, type Lang, type PageKey } from '@/lib/site';

export default function SitePage({ page, lang, children }: { page: PageKey; lang: Lang; children: ReactNode }) {
  const p = PAGES[page];
  return (
    <SiteShell page={page} className={p.className} bg={p.bg}>
      <Header current={page} lang={lang} />
      <main>{children}</main>
      <SiteFooter lang={lang} page={page} />
    </SiteShell>
  );
}
