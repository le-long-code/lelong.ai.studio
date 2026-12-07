import type { Metadata } from 'next';
import HomePageView from '@/components/HomePageView';

export const metadata: Metadata = {
  title: 'LE Long — Ingénieur Logiciel Full-Stack, IA & Formateur Technique',
  description:
    'Ingénieur ENSIMAG avec 25+ ans d’expérience : architectures IA & RAG, applications web et mobiles, systèmes critiques 24h/24 et formation technique. France & Remote.',
  alternates: {
    canonical: '/fr',
    languages: {
      en: '/',
      fr: '/fr',
      'x-default': '/',
    },
  },
  openGraph: {
    title: 'LE Long — Ingénieur Logiciel Full-Stack, IA & Formateur Technique',
    description:
      'Ingénieur ENSIMAG avec 25+ ans d’expérience en architectures IA appliquée, applications web et mobiles, et systèmes critiques 24h/24.',
    type: 'website',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr',
  },
};

export default function FrenchHomePage() {
  return <HomePageView locale="fr" />;
}
