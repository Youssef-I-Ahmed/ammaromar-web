import type { Metadata, Viewport } from 'next';
import { PAGES, SITE, type Lang } from './site';

export const rootMetadata = (lang: Lang): Metadata => ({
  metadataBase: new URL(SITE.url),
  title: { default: PAGES.home[lang].title, template: '%s' },
  description: PAGES.home[lang].description,
  applicationName: SITE.name,
  authors: [{ name: lang === 'ar' ? 'د. Ammar Omar' : 'Dr. Ammar Omar' }],
  openGraph: {
    type: 'website',
    siteName: lang === 'ar' ? 'Ammar Omar' : SITE.name,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: lang === 'ar' ? 'د. Ammar Omar' : 'Dr. Ammar Omar' }],
  },
  twitter: { card: 'summary_large_image' },
});

export const rootViewport: Viewport = { themeColor: '#ece7df' };
