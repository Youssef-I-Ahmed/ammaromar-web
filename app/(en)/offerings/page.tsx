import SitePage from '@/components/SitePage';
import OfferingsContent from '@/components/pages/en/OfferingsContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('offerings', 'en');

export default function Page() {
  return (
    <SitePage page="offerings" lang="en">
      <OfferingsContent />
    </SitePage>
  );
}
