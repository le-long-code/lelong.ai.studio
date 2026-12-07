import type { Metadata } from 'next';
import TutorialsIndexView from '@/components/TutorialsIndexView';

export const metadata: Metadata = {
  title: 'Tutoriels & Guides d’ingénierie',
  description:
    'Guides pratiques et documentation technique pas à pas : bonnes pratiques Google AI Studio en agile et configuration sécurisée Gmail SMTP.',
  alternates: {
    canonical: '/tutoriels',
    languages: {
      en: '/tutorials',
      fr: '/tutoriels',
      'x-default': '/tutorials',
    },
  },
};

export default function TutorielsPage() {
  return <TutorialsIndexView locale="fr" />;
}
