import type { Metadata } from 'next';
import HomePageView from '@/components/HomePageView';

export const metadata: Metadata = {
  title: 'LE Long — Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
  description:
    'ENSIMAG Software Engineer (25+ years, including 24x7 critical systems) uniting Google AI Studio architecture (F.R.A.I.S.E), AI Agents bootcamp coaching (formations.ai.studio), RAG & Full-Stack delivery.',
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      fr: '/fr',
      'x-default': '/',
    },
  },
  openGraph: {
    title: 'LE Long — Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
    description:
      'ENSIMAG Software Engineer (25+ years, including 24x7 critical systems) uniting Google AI Studio architecture (F.R.A.I.S.E), AI Agents bootcamp coaching (formations.ai.studio), and RAG.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/',
  },
};

export default function HomePage() {
  return <HomePageView locale="en" />;
}
