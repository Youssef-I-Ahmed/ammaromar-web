import SitePage from '@/components/SitePage';
import AboutContent from '@/components/pages/en/AboutContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('about', 'en');

export default function Page() {
  return (
    <SitePage page="about" lang="en">
      <AboutContent />
    </SitePage>
  );
}
