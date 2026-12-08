import SitePage from '@/components/SitePage';
import StoryContent from '@/components/pages/ar/StoryContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('story', 'ar');

export default function Page() {
  return (
    <SitePage page="story" lang="ar">
      <StoryContent />
    </SitePage>
  );
}
