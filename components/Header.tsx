import Link from 'next/link';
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
      {t.switchTo}
    </a>
  );
  return (
    <header className="ao-hd">
      <div className="ao-hd__in">
        <Link className="ao-hd__logo" href={pathOf('home', lang)} prefetch={false} aria-label={t.home}>
          <img
            decoding="async"
            src="/assets/logo-mark.svg"
            data-a="logo-mark.svg"
            alt={lang === 'ar' ? 'عمار عمر' : 'Ammar Omar'}
          />
        </Link>
        <nav className="ao-hd__nav" aria-label={t.main}>
          {links}
        </nav>
        {switcher}
        <button
          className="ao-hd__burger"
          type="button"
          aria-label={t.open}
          aria-expanded="false"
          aria-controls={`ao-menu-${current}`}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <nav className="ao-menu" id={`ao-menu-${current}`} aria-label={t.mobile}>
          <button className="ao-menu__close" type="button" aria-label={t.close}></button>
          {links}
        </nav>
      </div>
    </header>
  );
}
