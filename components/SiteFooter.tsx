import Link from 'next/link';
import FooterEn from './pages/en/FooterContent';
import FooterAr from './pages/ar/FooterContent';
import { MOTION } from '@/lib/motion-config';
import { pathOf, type Lang, type PageKey } from '@/lib/site';

/**
 * The footer and the five optional footer ideas (switches in lib/motion-config.ts → MOTION.footer).
 * The original footer markup (FooterContent) is untouched; everything new wraps around it.
 */
const T = {
  en: {
    ctaKicker: 'Ready when you are',
    ctaTitle: "Let's connect!",
    ctaText: 'Tell us where you want to go, and we will help you decode the way there.',
    cta: 'Start your journey',
    rights: 'All rights reserved.',
    name: 'Ammar Omar',
    top: 'Back to top',
  },
  ar: {
    ctaKicker: 'جاهزون متى كنت جاهزًا',
    ctaTitle: 'لنتواصل!',
    ctaText: 'أخبرنا إلى أين تريد أن تصل، وسنساعدك على فكّ شفرة الطريق إليه.',
    cta: 'ابدأ رحلتك',
    rights: 'جميع الحقوق محفوظة.',
    name: 'Ammar Omar',
    top: 'العودة للأعلى',
  },
} as const;

export default function SiteFooter({ lang, page }: { lang: Lang; page: PageKey }) {
  const f = MOTION.footer;
  const t = T[lang];
  const year = new Date().getFullYear();
  const cls = [
    'mx-foot',
    f.revealFooter && 'mx-foot--reveal',
    f.pattern && 'mx-foot--pattern',
    f.extras && 'mx-foot--extras',
    f.boldBrand && 'mx-foot--bold',
    MOTION.standard.footerSizes && 'mx-foot--std',
    MOTION.standard.footerRtl && 'mx-foot--rtl',
    MOTION.standard.footerRtlPhone && 'mx-foot--rtl-m',
    MOTION.standard.footerWord && 'mx-foot--word',
    MOTION.standard.hoverLoop8 && 'mx-foot--loop8',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <>
      {f.ctaBand && page !== 'contact' && (
        <section className="mx-fcta" aria-label={t.ctaTitle}>
          <span className="mx-fcta__kicker">{t.ctaKicker}</span>
          <h2 className="mx-fcta__title">{t.ctaTitle}</h2>
          <p className="mx-fcta__text">{t.ctaText}</p>
          <Link className="ao-btn ao-btn--pri" href={pathOf('contact', lang)} prefetch={false}>
            {t.cta}
          </Link>
        </section>
      )}
      <div className={cls}>
        {lang === 'ar' ? <FooterAr /> : <FooterEn />}
        {f.extras && (
          <div className="mx-fbar">
            {lang === 'ar' ? (
              <span>
                {t.rights} <span className="mx-fbar__own">{`© ${year} ${t.name}`}</span>
              </span>
            ) : (
              <span>{`© ${year} ${t.name}. ${t.rights}`}</span>
            )}
            <button type="button" className="mx-totop" data-mx-totop="">
              {t.top}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 19V5M5 12l7-7 7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}
        {f.wordmark && (
          <div className="mx-wordmark" aria-hidden="true" data-text="AMMAR OMAR">
            AMMAR OMAR
          </div>
        )}
      </div>
    </>
  );
}
