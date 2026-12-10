import type { Metadata } from 'next';
import CoverLetterPageView from '@/components/CoverLetterPageView';

export const metadata: Metadata = {
  title:
    'Lettre de motivation — Export PDF & Texte brut pour formulaires | LE Long',
  description:
    'Lettre de motivation standard de LE Long (Ingénieur ENSIMAG 1998, Architecte Google AI Studio & Full-Stack IA) avec export PDF A4, éditeur Markdown en direct et export texte brut sans balises pour formulaires de candidature.',
  alternates: {
    canonical: '/fr/lettre-de-motivation',
    languages: {
      en: '/cover-letter',
      fr: '/fr/lettre-de-motivation',
      'x-default': '/cover-letter',
    },
  },
  openGraph: {
    title:
      'Lettre de motivation — LE Long | Architecte Google AI Studio & Full-Stack',
    description:
      'Lettre de motivation imprimable au format PDF A4 avec édition Markdown en direct et export texte brut sans balises pour les formulaires en ligne.',
    type: 'website',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr/lettre-de-motivation',
  },
};

export default function FrenchCoverLetterPage() {
  return <CoverLetterPageView locale="fr" />;
}
