import type { MetadataRoute } from 'next';
import { LANGS, PAGE_KEYS, SITE, pathOf } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (p: string) => `${SITE.url}${p === '/' ? '' : p}`;
  return LANGS.flatMap((lang) =>
    PAGE_KEYS.map((page) => ({
      url: abs(pathOf(page, lang)),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: page === 'home' ? 1 : 0.8,
      alternates: { languages: { en: abs(pathOf(page, 'en')), ar: abs(pathOf(page, 'ar')) } },
    })),
  );
}
