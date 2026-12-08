import type { Metadata } from 'next';
import HomePageView from '@/components/HomePageView';

export const metadata: Metadata = {
  title: 'LE Long — Architecte Google AI Studio, Agents IA & Coach Bootcamps',
  description:
    'Ingénieur ENSIMAG : écosystème Google AI Studio (fraise.ai.studio), coaching bootcamps Agents IA gratuits & payants (formations.ai.studio), RAG, Vision et Next.js.',
  alternates: {
    canonical: '/fr',
    languages: {
      en: '/',
      fr: '/fr',
      'x-default': '/',
    },
  },
  openGraph: {
    title: 'LE Long — Architecte Google AI Studio, Agents IA & Coach Bootcamps',
    description:
      'Écosystème Google AI Studio (fraise.ai.studio), coaching bootcamps Agents IA (formations.ai.studio), architectures RAG, Vision et systèmes critiques 24h/24.',
    type: 'website',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
    url: '/fr',
  },
};

export default function FrenchHomePage() {
  return <HomePageView locale="fr" />;
}
