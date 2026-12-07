import type { Metadata } from 'next';
import HomePageView from '@/components/HomePageView';

export const metadata: Metadata = {
  title: 'LE Long — Full-Stack AI Software Engineer & Technical Trainer',
  description:
    'Portfolio of LE Long, ENSIMAG Software Engineer with 25+ years building applied AI pipelines, full-stack web & mobile apps, and 24x7 distributed systems.',
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      fr: '/fr',
    },
  },
  openGraph: {
    title: 'LE Long — Full-Stack AI Software Engineer & Technical Trainer',
    description:
      'ENSIMAG Software Engineer with 25+ years building applied AI pipelines, full-stack web & mobile apps, and 24x7 distributed systems.',
    type: 'website',
    locale: 'en_US',
    url: '/',
    images: [
      {
        url: '/images/projects/ai-vision-agent.svg',
        width: 1200,
        height: 900,
        alt: 'LE Long Portfolio Showcase',
      },
    ],
  },
};

export default function HomePage() {
  return <HomePageView locale="en" />;
}
