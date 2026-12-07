import type { Metadata } from 'next';
import TutorialsIndexView from '@/components/TutorialsIndexView';

export const metadata: Metadata = {
  title: 'Tutoriels & Guides pratiques',
  description:
    'Guides pas à pas et documentation pour configurer et utiliser les fonctionnalités du site.',
  alternates: {
    canonical: '/tutoriels',
    languages: {
      en: '/tutorials',
      fr: '/tutoriels',
    },
  },
};

export default function TutorielsPage() {
  return <TutorialsIndexView locale="fr" />;
}
