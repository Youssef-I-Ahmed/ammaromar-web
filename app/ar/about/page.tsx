import SitePage from '@/components/SitePage';
import AboutContent from '@/components/pages/ar/AboutContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('about', 'ar');

export default function Page() {
  return (
    <SitePage page="about" lang="ar">
      <AboutContent />
    </SitePage>
  );
}
