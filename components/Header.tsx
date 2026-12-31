import Link from 'next/link';
import { MOTION } from '@/lib/motion-config';
import { FOLD_MARKS } from '@/lib/fx/nav-fold';
import { nav, pathOf, UI, type Lang, type PageKey } from '@/lib/site';

export default function Header({ current, lang }: { current: PageKey; lang: Lang }) {
  const t = UI[lang];
  const other: Lang = lang === 'en' ? 'ar' : 'en';
  const links = nav(lang).map((n) => (
    <Link key={n.key} href={n.href} prefetch={false} aria-current={n.key === current ? 'page' : undefined}>
      {n.label}
    </Link>
  ));
  const switcher = (
    <a className="mx-lang" href={pathOf(current, other)} hrefLang={other} lang={other} aria-label={t.switchLabel}>
      {other === 'en' && MOTION.standard.smallMenu ? (
        <>
          <span className="mx-lang__short">{t.switchTo}</span>
          <span className="mx-lang__whole">English</span>
        </>
      ) : (
        t.switchTo
      )}
    </a>
  );
  const std = MOTION.standard;
  const small = std.fullMenu && std.smallMenu;
  const cls = ['ao-hd', std.activeTab === 'soft' && 'ao-hd--soft', std.fullMenu && 'ao-hd--full', small && 'ao-hd--mini', std.menuStays && 'ao-hd--stay']
    .filter(Boolean)
    .join(' ');
  return (
    <header className={cls}>
      <div className="ao-hd__in">
        <Link className="ao-hd__logo" href={pathOf('home', lang)} prefetch={false} aria-label={t.home}>
          <img
            decoding="async"
            src="/assets/logo-mark.svg"
            data-a="logo-mark.svg"
            alt={lang === 'ar' ? 'Ammar Omar' : 'Ammar Omar'}
          />
        </Link>
        <nav className="ao-hd__nav" aria-label={t.main}>
          {links}
        </nav>
        {switcher}
        <button
          className={std.menuIcon ? 'ao-hd__burger has-icon' : 'ao-hd__burger'}
          type="button"
          aria-label={t.open}
          aria-expanded="false"
          aria-controls={`ao-menu-${current}`}
        >
          <span></span>
          <span></span>
          <span></span>
          {std.menuIcon && <i dangerouslySetInnerHTML={{ __html: FOLD_MARKS.lines }} />}
        </button>
        <nav className="ao-menu" id={`ao-menu-${current}`} aria-label={t.mobile}>
          <button className="ao-menu__close" type="button" aria-label={t.close} data-open={t.open}></button>
          {links}
          {std.fullMenu && !small && (
            <a
              className="ao-menu__lang"
              href={pathOf(current, other)}
              hrefLang={other}
              lang={other}
              aria-label={t.switchLabel}
            >
              {other === 'ar' ? t.switchTo : 'English'}
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
