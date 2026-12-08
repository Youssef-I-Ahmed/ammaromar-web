import SitePage from '@/components/SitePage';
import HomeContent from '@/components/pages/en/HomeContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('home', 'en');

export default function Page() {
  return (
    <SitePage page="home" lang="en">
      <HomeContent />
    </SitePage>
  );
}
