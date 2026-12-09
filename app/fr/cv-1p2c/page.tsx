import type { Metadata } from 'next';
import TwoColCvPageView from '@/components/TwoColCvPageView';

export const metadata: Metadata = {
  title: 'CV 1 Page · 2 Colonnes — Architecte Google AI Studio · Ingénieur Agents IA FullStack',
  description:
    'Curriculum Vitae 1 page sur 2 colonnes optimisé pour la lecture humaine de LE Long (ENSIMAG 1998, 25+ ans d’expérience, Google AI Studio, F.R.A.I.S.E, RAG & NextJS).',
  alternates: {
    canonical: '/fr/cv-1p2c',
    languages: {
      en: '/cv-1p2c',
      fr: '/fr/cv-1p2c',
      'x-default': '/cv-1p2c',
    },
  },
  openGraph: {
    title: 'CV 1 Page · 2 Colonnes — LE Long | Architecte Google AI Studio · Ingénieur Agents IA FullStack',
    description:
      'CV français 1 page sur 2 colonnes optimisé pour la lecture humaine de LE Long (ENSIMAG 1998, 25+ ans dont systèmes critiques 24h/24, Google AI Studio & RAG).',
    type: 'profile',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr/cv-1p2c',
  },
};

export default function FrenchTwoColCvPage() {
  return <TwoColCvPageView locale="fr" />;
}
