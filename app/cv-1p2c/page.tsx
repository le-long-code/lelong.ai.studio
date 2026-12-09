import type { Metadata } from 'next';
import TwoColCvPageView from '@/components/TwoColCvPageView';

export const metadata: Metadata = {
  title: '1-Page 2-Column CV — Google AI Studio Architect · Full-Stack AI Agents Engineer',
  description:
    'Human-first 2-column, 1-page printable English Curriculum Vitae of LE Long (ENSIMAG 1998, 25+ years experience, Google AI Studio, F.R.A.I.S.E, RAG & NextJS).',
  alternates: {
    canonical: '/cv-1p2c',
    languages: {
      en: '/cv-1p2c',
      fr: '/fr/cv-1p2c',
      'x-default': '/cv-1p2c',
    },
  },
  openGraph: {
    title: '1-Page 2-Column CV — LE Long | Google AI Studio Architect · Full-Stack AI Agents Engineer',
    description:
      'Human-first 2-column 1-page English CV of LE Long (ENSIMAG 1998, 25+ years including 24x7 critical systems, Google AI Studio & RAG).',
    type: 'profile',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/cv-1p2c',
  },
};

export default function EnglishTwoColCvPage() {
  return <TwoColCvPageView locale="en" />;
}
