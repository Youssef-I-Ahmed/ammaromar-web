import SitePage from '@/components/SitePage';
import ContactContent from '@/components/pages/en/ContactContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('contact', 'en');

export default function Page() {
  return (
    <SitePage page="contact" lang="en">
      <ContactContent />
    </SitePage>
  );
}
