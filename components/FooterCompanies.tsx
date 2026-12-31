/* Companies list in the footer: on hover each name turns bold in its company colour. Each name opens that company's own site.
   `line` (one-line description) is kept as data but not shown. */
import { COMPANY_SITES } from '@/lib/site';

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

export default function FooterCompanies() {
  return (
    <>
      {FOOTER_COMPANIES.map((c) => (
        <a
          key={c.id}
          className="ao-ft__co"
          data-co={c.id}
          href={COMPANY_SITES[c.id]}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="ao-ft__co-name" data-text={c.name}>
            {c.name}
          </span>
        </a>
      ))}
    </>
  );
}
