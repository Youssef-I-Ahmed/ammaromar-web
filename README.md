# Dr. Ammar Omar — website (Next.js)

Next.js 16 (App Router) version of the approved HTML design. English at `/`, Arabic at `/ar`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things are

| What | File |
| --- | --- |
| Contact details, social links, page titles and descriptions (both languages) | `lib/site.ts` |
| Turn motion effects on/off | `lib/motion-config.ts` |
| Extra motion layer (text reveal, pattern drift, curtain, cursor…) | `lib/fx/motion.js` |
| Original effects from the design (parallax, ink text, carousel, dial, stacked cards) | `lib/fx/scroll.js`, `lib/fx/dial.js`, `lib/fx/site.js` |
| Page content (English / Arabic) | `components/pages/en/*`, `components/pages/ar/*` |
| Header with language switch | `components/Header.tsx` |
| Original stylesheet (unchanged) | `app/site.css` |
| Our additions (fixes, motion, Arabic) | `app/fixes.css` |
| Redirects from the old site's URLs | `next.config.ts` |
| Contact form endpoint (Resend) | `app/api/contact/route.ts` |
| SEO: sitemap / robots | `app/sitemap.ts`, `app/robots.ts` |

The page components were generated from the HTML export by `tools/convert.py`
(`python3 tools/convert.py ammaromar.html .`). The Arabic copy lives in `tools/ar.py`.
After the first generation you can edit the components directly; only re-run the script
if the design file itself changes.

## Before going live

- [ ] Real phone number and address in `lib/site.ts` (still the design placeholders).
- [ ] Dr. Ammar's team reviews the Arabic copy (`tools/ar.py` / `components/pages/ar`).
- [ ] Contact form: messages go to Connect@ammaromar.com (override with `CONTACT_TO_EMAIL`).
      Create a Resend account, add and verify ammaromar.com there (it adds DNS records on a `send.` subdomain
      and a DKIM TXT record; the Google Workspace MX records stay as they are), then set `RESEND_API_KEY` and
      `CONTACT_FROM_EMAIL` (e.g. `Ammar Omar Website <website@ammaromar.com>`) in Vercel and redeploy.
      Until the key is set, the form shows an error on send.
- [ ] "Read More" on the two books opens the contact form with the book pre-filled. Swap in store links in `BOOK_LINKS` if they exist.
- [ ] Move the old site to `old.ammaromar.com` (set `OLD_SITE_URL`), keep `images.ammaromar.com` working, and set it to `noindex`.
- [ ] Set `NEXT_PUBLIC_SITE_URL=https://www.ammaromar.com` in Vercel.

## Deploy (Vercel)

1. Import the GitHub repo in Vercel (framework: Next.js, no extra settings).
2. Add the environment variables from `.env.example`.
3. Domains → add `ammaromar.com` and `www.ammaromar.com`; Vercel shows the DNS records to add at the registrar.
   Back up the current DNS records first, and don't touch MX (email) or the `images` record.
