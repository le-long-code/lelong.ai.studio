import type { Metadata } from 'next';
import CompactCvPageView from '@/components/CompactCvPageView';

export const metadata: Metadata = {
  title: '1-Page CV — AI Studio Ecosystem Architect & Full-Stack AI Engineer',
  description:
    'Compact 1-page ATS-compatible English Curriculum Vitae of LE Long (ENSIMAG, 25+ years experience, Google AI Studio, RAG/Vision & Next.js) for side-by-side benchmarking.',
  alternates: {
    canonical: '/cv-1page',
    languages: {
      en: '/cv-1page',
      fr: '/fr/cv-1page',
      'x-default': '/cv-1page',
    },
  },
  openGraph: {
    title: '1-Page CV — LE Long | Full-Stack AI Software Engineer',
    description:
      'Compact 1-page printable ATS-ready English CV of LE Long (ENSIMAG, 25+ years in production systems, Google AI Studio, RAG, Vision & Next.js).',
    type: 'profile',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/cv-1page',
  },
};

export default function EnglishCompactCvPage() {
  return <CompactCvPageView locale="en" />;
}
