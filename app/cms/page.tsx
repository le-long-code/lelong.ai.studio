import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CmsWorkspace from '@/components/cms/CmsWorkspace';
import { isCmsEnabled } from '@/lib/cms-schema';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'CMS Workspace',
  description: 'Local browser-persisted Markdown editorial workspace.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CmsPage() {
  if (!isCmsEnabled()) {
    notFound();
  }

  return <CmsWorkspace />;
}
