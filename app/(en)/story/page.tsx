import SitePage from '@/components/SitePage';
import StoryContent from '@/components/pages/en/StoryContent';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('story', 'en');

export default function Page() {
  return (
    <SitePage page="story" lang="en">
      <StoryContent />
    </SitePage>
  );
}
