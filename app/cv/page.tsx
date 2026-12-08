import type { Metadata } from 'next';
import CvPageView from '@/components/CvPageView';

export const metadata: Metadata = {
  title: 'CV — AI Studio Ecosystem Architect & Full-Stack AI Engineer',
  description:
    'Printable, ATS-compatible English Curriculum Vitae of LE Long: ENSIMAG Software Engineer, Google AI Studio ecosystem architect, RAG/Vision engineer, and AI bootcamp coach.',
  alternates: {
    canonical: '/cv',
    languages: {
      en: '/cv',
      fr: '/fr/cv',
      'x-default': '/cv',
    },
  },
  openGraph: {
    title: 'CV — LE Long | Full-Stack AI Software Engineer',
    description:
      'Printable, ATS-compatible English CV of LE Long (ENSIMAG, 25+ years in production systems, Google AI Studio, RAG, Vision & Next.js).',
    type: 'profile',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/cv',
  },
};

export default function EnglishCvPage() {
  return <CvPageView locale="en" />;
}
