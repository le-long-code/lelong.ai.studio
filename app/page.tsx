import type { Metadata } from 'next';
import HomePageView from '@/components/HomePageView';

export const metadata: Metadata = {
  title: 'LE Long — Full-Stack AI Software Engineer & Technical Trainer',
  description:
    'ENSIMAG Full-Stack AI Engineer with 25+ years building applied AI & RAG pipelines, web & mobile apps, and 24x7 distributed systems. Available for consulting & roles.',
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      fr: '/fr',
      'x-default': '/',
    },
  },
  openGraph: {
    title: 'LE Long — Full-Stack AI Software Engineer & Technical Trainer',
    description:
      'ENSIMAG Full-Stack AI Engineer with 25+ years building applied AI & RAG pipelines, web & mobile apps, and 24x7 distributed systems.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/',
  },
};

export default function HomePage() {
  return <HomePageView locale="en" />;
}
