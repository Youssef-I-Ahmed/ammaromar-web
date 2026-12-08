import SitePage from '@/components/SitePage';
import CompaniesContent from '@/components/pages/en/CompaniesContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('companies', 'en');

export default function Page() {
  return (
    <SitePage page="companies" lang="en">
      <CompaniesContent />
    </SitePage>
  );
}
