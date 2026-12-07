import type { Metadata } from 'next';
import TutorialsIndexView from '@/components/TutorialsIndexView';

export const metadata: Metadata = {
  title: 'Tutorials & Engineering Guides',
  description:
    'Step-by-step engineering playbooks and integration guides for Google AI Studio agile delivery and secure server-side Gmail SMTP setup.',
  alternates: {
    canonical: '/tutorials',
    languages: {
      en: '/tutorials',
      fr: '/tutoriels',
      'x-default': '/tutorials',
    },
  },
};

export default function TutorialsPage() {
  return <TutorialsIndexView locale="en" />;
}
