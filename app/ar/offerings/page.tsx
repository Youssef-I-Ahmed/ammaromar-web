import SitePage from '@/components/SitePage';
import OfferingsContent from '@/components/pages/ar/OfferingsContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('offerings', 'ar');

export default function Page() {
  return (
    <SitePage page="offerings" lang="ar">
      <OfferingsContent />
    </SitePage>
  );
}
