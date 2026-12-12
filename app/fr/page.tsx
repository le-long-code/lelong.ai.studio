import type { Metadata } from 'next';
import HomePageView from '@/components/HomePageView';

export const metadata: Metadata = {
  title: 'LE Long — Architecte Google AI Studio · Ingénieur Agents IA FullStack · Formateur Bootcamps',
  description:
    'Ingénieur Logiciel ENSIMAG (25+ ans d’expérience, dont systèmes critiques 24h/24) alliant architecture Google AI Studio (F.R.A.I.S.E & SERVANT), coaching bootcamps Agents IA (formations.ai.studio) et RAG.',
  alternates: {
    canonical: '/fr',
    languages: {
      en: '/',
      fr: '/fr',
      'x-default': '/',
    },
  },
  openGraph: {
    title: 'LE Long — Architecte Google AI Studio · Ingénieur Agents IA FullStack · Formateur Bootcamps',
    description:
      'Ingénieur Logiciel ENSIMAG (25+ ans d’expérience) : architecture Google AI Studio (F.R.A.I.S.E & SERVANT), coaching bootcamps Agents IA (formations.ai.studio), RAG, Vision et systèmes critiques 24h/24.',
    type: 'website',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr',
  },
};

export default function FrenchHomePage() {
  return <HomePageView locale="fr" />;
}
