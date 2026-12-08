import type { Metadata } from 'next';
import CvPageView from '@/components/CvPageView';

export const metadata: Metadata = {
  title: 'CV — Architecte Google AI Studio & Ingénieur IA Full-Stack',
  description:
    'Curriculum Vitae en français imprimable et compatible ATS de LE Long : Ingénieur ENSIMAG, architecte Google AI Studio, RAG/Vision et coach de bootcamps Agents IA.',
  alternates: {
    canonical: '/fr/cv',
    languages: {
      en: '/cv',
      fr: '/fr/cv',
      'x-default': '/cv',
    },
  },
  openGraph: {
    title: 'CV — LE Long | Ingénieur IA Full-Stack',
    description:
      'CV en français imprimable au format PDF et compatible ATS de LE Long (ENSIMAG, 25+ ans en production, Google AI Studio, RAG, Vision & Next.js).',
    type: 'profile',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr/cv',
  },
};

export default function FrenchCvPage() {
  return <CvPageView locale="fr" />;
}
