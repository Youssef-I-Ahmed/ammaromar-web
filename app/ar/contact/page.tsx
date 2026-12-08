import SitePage from '@/components/SitePage';
import ContactContent from '@/components/pages/ar/ContactContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('contact', 'ar');

export default function Page() {
  return (
    <SitePage page="contact" lang="ar">
      <ContactContent />
    </SitePage>
  );
}
