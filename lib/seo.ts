import type { Metadata } from 'next';
import { PAGES, pathOf, type Lang, type PageKey } from './site';

export function pageMetadata(page: PageKey, lang: Lang): Metadata {
  const p = PAGES[page][lang];
  const path = pathOf(page, lang);
  return {
    title: p.title,
    description: p.description,
    alternates: {
      canonical: path,
      languages: { en: pathOf(page, 'en'), ar: pathOf(page, 'ar'), 'x-default': pathOf(page, 'en') },
    },
    openGraph: {
      title: p.title,
      description: p.description,
      url: path,
      locale: lang === 'ar' ? 'ar_EG' : 'en_US',
      alternateLocale: lang === 'ar' ? 'en_US' : 'ar_EG',
    },
    twitter: { title: p.title, description: p.description },
  };
}
