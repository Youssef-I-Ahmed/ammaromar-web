import type { ReactNode } from 'react';
import RootDocument from '@/components/RootDocument';
import { rootMetadata, rootViewport } from '@/lib/root-metadata';
import '../site.css';
import '../fixes.css';
import '../footer.css';
import '../standard.css';

export const metadata = rootMetadata('en');
export const viewport = rootViewport;

export default function Layout({ children }: { children: ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}
