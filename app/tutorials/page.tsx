import type { Metadata } from 'next';
import TutorialsIndexView from '@/components/TutorialsIndexView';

export const metadata: Metadata = {
  title: 'Tutorials & Setup Guides',
  description:
    'Step-by-step guides and documentation for configuring integrations and features.',
  alternates: {
    canonical: '/tutorials',
    languages: {
      en: '/tutorials',
      fr: '/tutoriels',
    },
  },
};

export default function TutorialsPage() {
  return <TutorialsIndexView locale="en" />;
}
