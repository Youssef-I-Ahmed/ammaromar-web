import type { NextConfig } from 'next';

/**
 * 301 redirects from the old site's URLs (taken from www.ammaromar.com/ar) so Google rankings
 * and old links carry over. The old site stays live on OLD_SITE_URL (e.g. https://old.ammaromar.com);
 * pages with no equivalent here (login, terms, privacy, events) are sent there instead of to a 404.
 */
const OLD = (process.env.OLD_SITE_URL || 'https://old.ammaromar.com').replace(/\/$/, '');
const L = ':lang(ar|en)';

// Old URL -> new page. Arabic URLs (/ar/...) now have a real Arabic page; /en/... goes to English.
const OLD_TO_NEW: [string, string][] = [
  ['about-us', 'about'],
  ['business', 'companies'],
  ['company/:slug*', 'companies'],
  ['courses', 'offerings'],
  ['course-detail/:slug*', 'offerings'],
  ['books', 'offerings'],
  ['book/:slug*', 'offerings'],
  ['contact-us', 'contact'],
];

const legacy: { source: string; destination: string }[] = [
  { source: '/en', destination: '/' },
  ...OLD_TO_NEW.flatMap(([from, to]) => [
    { source: `/ar/${from}`, destination: `/ar/${to}` },
    { source: `/en/${from}`, destination: `/${to}` },
  ]),
  // No equivalent on the new site: keep them working on the old one
  { source: `/${L}/login`, destination: `${OLD}/:lang/login` },
  { source: `/${L}/pages/:slug*`, destination: `${OLD}/:lang/pages/:slug*` },
  { source: `/${L}/event/:slug*`, destination: `${OLD}/:lang/event/:slug*` },
  { source: '/en/:path*', destination: '/' },
  { source: '/index.html', destination: '/' },
  { source: '/home', destination: '/' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: { globalNotFound: true },
  async redirects() {
    return legacy.map((r) => ({ ...r, permanent: true }));
  },
  async headers() {
    return [
      {
        source: '/:dir(assets|fonts)/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
