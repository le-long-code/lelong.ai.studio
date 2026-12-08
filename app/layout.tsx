import type { Metadata } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import CookielessAnalytics from '@/components/CookielessAnalytics';
import { buildCanonicalUrl, getSiteOrigin } from '@/lib/site';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = getSiteOrigin();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'LE Long — Full-Stack AI Engineer & Technical Trainer',
    template: '%s | LE Long',
  },
  description:
    'ENSIMAG Software Engineer with 25+ years building mission-critical distributed platforms, AI agent pipelines, and full-stack web & mobile products.',
  keywords: [
    'LE Long',
    'Full-Stack AI Engineer',
    'ENSIMAG',
    'Software Architect',
    'RAG',
    'NextJS',
    'TypeScript',
    'Go',
    'Python',
    'Computer Vision',
    'Symfony',
    'Technical Trainer',
  ],
  authors: [{ name: 'LE Long', url: siteUrl }],
  creator: 'LE Long',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/',
    siteName: 'LE Long — Engineering Portfolio',
    title: 'LE Long — Full-Stack AI Engineer & Technical Trainer',
    description:
      'ENSIMAG Software Engineer with 25+ years building mission-critical distributed platforms, AI agent pipelines, and full-stack web & mobile products.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LE Long — Full-Stack AI Engineer & Technical Trainer',
    description:
      'ENSIMAG Software Engineer with 25+ years building mission-critical distributed platforms, AI agent pipelines, and full-stack web & mobile products.',
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('lelong-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = (stored === 'dark' || stored === 'light') ? stored : (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${buildCanonicalUrl('/')}#person`,
      name: 'LE Long',
      familyName: 'LE',
      givenName: 'Long',
      jobTitle: 'Full-Stack AI Software Engineer & Technical Trainer',
      url: buildCanonicalUrl('/'),
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'ENSIMAG',
      },
      sameAs: [
        'https://www.linkedin.com/in/le-long-ai-engineer',
        'https://github.com/le-long-code',
        buildCanonicalUrl('/'),
      ],
      knowsLanguage: ['fr', 'en'],
      knowsAbout: [
        'Artificial Intelligence',
        'Retrieval-Augmented Generation (RAG)',
        'Computer Vision',
        'Large Language Models',
        'Full-Stack Software Engineering',
        'Distributed Systems',
        'Go',
        'TypeScript',
        'Python',
        'PHP Symfony',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${buildCanonicalUrl('/')}#website`,
      name: 'LE Long — Full-Stack AI Software Engineer',
      url: buildCanonicalUrl('/'),
      inLanguage: ['en', 'fr'],
      publisher: {
        '@id': `${buildCanonicalUrl('/')}#person`,
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FAFAFA] text-[#18181B] antialiased selection:bg-blue-600 selection:text-white dark:bg-[#09090B] dark:text-[#F4F4F5] dark:selection:bg-blue-500"
      >
        {children}
        <CookielessAnalytics />
      </body>
    </html>
  );
}
