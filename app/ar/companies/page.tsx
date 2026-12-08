import SitePage from '@/components/SitePage';
import CompaniesContent from '@/components/pages/ar/CompaniesContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('companies', 'ar');

export default function Page() {
  return (
    <SitePage page="companies" lang="ar">
      <CompaniesContent />
    </SitePage>
  );
}
