import SitePage from '@/components/SitePage';
import HomeContent from '@/components/pages/ar/HomeContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('home', 'ar');

export default function Page() {
  return (
    <SitePage page="home" lang="ar">
      <HomeContent />
    </SitePage>
  );
}
