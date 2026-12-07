import type { Metadata } from 'next';
import HomePageView from '@/components/HomePageView';

export const metadata: Metadata = {
  title: 'LE Long — Ingénieur Logiciel Full-Stack, IA & Formateur Technique',
  description:
    'Portfolio de LE Long, ingénieur diplômé ENSIMAG avec plus de 25 ans d’expérience en architectures IA appliquée, applications web et mobiles, et systèmes critiques 24h/24.',
  alternates: {
    canonical: '/fr',
    languages: {
      en: '/',
      fr: '/fr',
    },
  },
  openGraph: {
    title: 'LE Long — Ingénieur Logiciel Full-Stack, IA & Formateur Technique',
    description:
      'Ingénieur ENSIMAG avec plus de 25 ans d’expérience en architectures IA appliquée, applications web et mobiles, et systèmes critiques 24h/24.',
    type: 'website',
    locale: 'fr_FR',
    url: '/fr',
    images: [
      {
        url: '/images/projects/ai-vision-agent.svg',
        width: 1200,
        height: 900,
        alt: 'Portfolio de LE Long',
      },
    ],
  },
};

export default function FrenchHomePage() {
  return <HomePageView locale="fr" />;
}
