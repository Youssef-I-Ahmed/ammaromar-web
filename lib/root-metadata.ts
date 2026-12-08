import type { Metadata, Viewport } from 'next';
import { PAGES, SITE, type Lang } from './site';

export const rootMetadata = (lang: Lang): Metadata => ({
  metadataBase: new URL(SITE.url),
  title: { default: PAGES.home[lang].title, template: '%s' },
  description: PAGES.home[lang].description,
  applicationName: SITE.name,
  authors: [{ name: lang === 'ar' ? 'د. عمار عمر' : 'Dr. Ammar Omar' }],
  openGraph: {
    type: 'website',
    siteName: lang === 'ar' ? 'عمار عمر' : SITE.name,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: lang === 'ar' ? 'د. عمار عمر' : 'Dr. Ammar Omar' }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/assets/logo-mark.svg' },
});

export const rootViewport: Viewport = { themeColor: '#ece7df' };
