/* Companies list in the footer: each name is filled with its company's pattern (solid on hover)
   and a hand-drawn badge with its one-line description appears beside it on hover / focus. */
import Link from 'next/link';
import type { Lang } from '@/lib/site';

export const FOOTER_COMPANIES = [
  { id: 'group', name: 'Connected Group', line: 'Holding Company' },
  { id: 'capital', name: 'Connected Capital', line: 'Funding Access & Financial Solutions' },
  { id: 'ventures', name: 'Connected Ventures', line: 'Business Building & Development' },
  { id: 'systems', name: 'Connected Systems', line: 'Technology & Digital Innovation' },
  { id: 'identity', name: 'Connected Identity', line: 'Brand Strategy & Communication' },
  { id: 'potential', name: 'Connected Potential', line: 'Organisational Learning & Capability Advancement' },
  { id: 'conversions', name: 'Connected Conversions', line: 'Customer Acquisition & Conversion' },
  { id: 'knowledge', name: 'Connected Knowledge', line: 'Personal Learning & Professional Growth' },
  { id: 'flow', name: 'Connected Flow', line: 'Business Automation & Integration' },
] as const;

export default function FooterCompanies({ lang }: { lang: Lang }) {
  const base = lang === 'ar' ? '/ar/companies' : '/companies';
  return (
    <>
      {FOOTER_COMPANIES.map((c) => (
        <Link key={c.id} className="ao-ft__co" data-co={c.id} href={`${base}#${c.id}`} prefetch={false}>
          <span className="ao-ft__co-name" data-text={c.name}>
            {c.name}
          </span>
          <span className="ao-ft__doodle" dir="ltr">
            <span className="ao-ft__doodle-txt">{c.line}</span>
            <svg className="ao-ft__doodle-arrow" viewBox="0 0 40 24" aria-hidden="true">
              <path d="M2 18c8-1 16-5 22-11M24 7c-.5 3 0 5 .8 7M24 7c-3 .3-5 1.2-6.6 2.4" />
            </svg>
          </span>
        </Link>
      ))}
    </>
  );
}
