import type { Metadata } from 'next';
import CompactCvPageView from '@/components/CompactCvPageView';

export const metadata: Metadata = {
  title: 'CV 1 Page — Architecte Google AI Studio · Ingénieur Agents IA FullStack',
  description:
    'Curriculum Vitae compact 1 page en français, imprimable et compatible ATS de LE Long (ENSIMAG 1998, 25+ ans d’expérience, Google AI Studio, F.R.A.I.S.E, RAG & NextJS).',
  alternates: {
    canonical: '/fr/cv-1page',
    languages: {
      en: '/cv-1page',
      fr: '/fr/cv-1page',
      'x-default': '/cv-1page',
    },
  },
  openGraph: {
    title: 'CV 1 Page — LE Long | Architecte Google AI Studio · Ingénieur Agents IA FullStack',
    description:
      'CV compact 1 page en français imprimable en PDF et compatible ATS de LE Long (ENSIMAG 1998, 25+ ans dont systèmes critiques 24h/24, Google AI Studio & RAG).',
    type: 'profile',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr/cv-1page',
  },
};

export default function FrenchCompactCvPage() {
  return <CompactCvPageView locale="fr" />;
}
