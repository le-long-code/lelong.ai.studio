import type { Metadata } from 'next';
import CvPageView from '@/components/CvPageView';

export const metadata: Metadata = {
  title: 'CV — Architecte Google AI Studio · Ingénieur Agents IA FullStack · Formateur Bootcamps',
  description:
    'Curriculum Vitae en français imprimable et compatible ATS de LE Long : Ingénieur Logiciel ENSIMAG 1998 (25+ ans), Architecte Google AI Studio (F.R.A.I.S.E), Agents IA & Bootcamps.',
  alternates: {
    canonical: '/fr/cv',
    languages: {
      en: '/cv',
      fr: '/fr/cv',
      'x-default': '/cv',
    },
  },
  openGraph: {
    title: 'CV — LE Long | Architecte Google AI Studio · Ingénieur Agents IA FullStack',
    description:
      'CV en français imprimable au format PDF et compatible ATS de LE Long (ENSIMAG 1998, 25+ ans dont systèmes critiques 24h/24, Google AI Studio, RAG & FullStack).',
    type: 'profile',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr/cv',
  },
};

export default function FrenchCvPage() {
  return <CvPageView locale="fr" />;
}
