import type { Metadata } from 'next';
import CompactCvPageView from '@/components/CompactCvPageView';

export const metadata: Metadata = {
  title: '1-Page CV — Google AI Studio Architect · Full-Stack AI Agents Engineer',
  description:
    'Compact 1-page ATS-compatible English Curriculum Vitae of LE Long (ENSIMAG 1998, 25+ years experience, Google AI Studio, F.R.A.I.S.E, RAG & NextJS).',
  alternates: {
    canonical: '/cv-1page',
    languages: {
      en: '/cv-1page',
      fr: '/fr/cv-1page',
      'x-default': '/cv-1page',
    },
  },
  openGraph: {
    title: '1-Page CV — LE Long | Google AI Studio Architect · Full-Stack AI Agents Engineer',
    description:
      'Compact 1-page printable ATS-ready English CV of LE Long (ENSIMAG 1998, 25+ years including 24x7 critical systems, Google AI Studio & RAG).',
    type: 'profile',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/cv-1page',
  },
};

export default function EnglishCompactCvPage() {
  return <CompactCvPageView locale="en" />;
}
