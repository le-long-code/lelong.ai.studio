import type { Metadata } from 'next';
import CompactCvPageView from '@/components/CompactCvPageView';

export const metadata: Metadata = {
  title: 'CV 1 Page — Architecte Google AI Studio & Ingénieur IA Full-Stack',
  description:
    'Curriculum Vitae compact 1 page en français, imprimable et compatible ATS de LE Long (ENSIMAG, 25+ ans d’expérience, Google AI Studio, RAG/Vision & Next.js) pour benchmark.',
  alternates: {
    canonical: '/fr/cv-1page',
    languages: {
      en: '/cv-1page',
      fr: '/fr/cv-1page',
      'x-default': '/cv-1page',
    },
  },
  openGraph: {
    title: 'CV 1 Page — LE Long | Ingénieur IA Full-Stack',
    description:
      'CV compact 1 page en français imprimable en PDF et compatible ATS de LE Long (ENSIMAG, 25+ ans en production, Google AI Studio, RAG, Vision & Next.js).',
    type: 'profile',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr/cv-1page',
  },
};

export default function FrenchCompactCvPage() {
  return <CompactCvPageView locale="fr" />;
}
