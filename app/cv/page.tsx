import type { Metadata } from 'next';
import CvPageView from '@/components/CvPageView';

export const metadata: Metadata = {
  title: 'CV — Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
  description:
    'Printable, ATS-compatible English Curriculum Vitae of LE Long: ENSIMAG 1998 Software Engineer (25+ years), Google AI Studio Architect (F.R.A.I.S.E), AI Agents & Bootcamp Coach.',
  alternates: {
    canonical: '/cv',
    languages: {
      en: '/cv',
      fr: '/fr/cv',
      'x-default': '/cv',
    },
  },
  openGraph: {
    title: 'CV — LE Long | Google AI Studio Architect · Full-Stack AI Agents Engineer',
    description:
      'Printable, ATS-compatible English CV of LE Long (ENSIMAG 1998, 25+ years including 24x7 critical systems, Google AI Studio, RAG & Full-Stack).',
    type: 'profile',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/cv',
  },
};

export default function EnglishCvPage() {
  return <CvPageView locale="en" />;
}
