import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import CmsPreviewBanner from '@/components/cms/CmsPreviewBanner';
import CmsPreviewProvider from '@/components/cms/CmsPreviewProvider';
import CookielessAnalytics from '@/components/CookielessAnalytics';
import { buildCanonicalUrl, getSiteOrigin } from '@/lib/site';
import './globals.css';

const siteUrl = getSiteOrigin();

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'LE Long — Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
    template: '%s | LE Long',
  },
  description:
    'ENSIMAG Software Engineer (25+ years, including 24x7 critical systems) uniting Google AI Studio architecture (F.R.A.I.S.E & SERVANT), AI Agents bootcamp coaching (formations.ai.studio), RAG & Full-Stack delivery.',
  keywords: [
    'LE Long',
    'Google AI Studio',
    'F.R.A.I.S.E',
    'fraise.ai.studio',
    'formations.ai.studio',
    'SERVANT',
    'servant.ai.studio',
    'Coolify',
    'AI Agents',
    'Bootcamp Coach',
    'ENSIMAG',
    'RAG',
    'FastAPI',
    'NextJS',
    'TypeScript',
    'Python',
  ],
  authors: [{ name: 'LE Long', url: siteUrl }],
  creator: 'LE Long',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/',
    siteName: 'LE Long — Engineering Portfolio',
    title: 'LE Long — Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
    description:
      'ENSIMAG Software Engineer (25+ years, including 24x7 critical systems) uniting Google AI Studio architecture (F.R.A.I.S.E & SERVANT), AI Agents bootcamp coaching (formations.ai.studio), RAG & Full-Stack delivery.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LE Long — Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
    description:
      'ENSIMAG Software Engineer (25+ years) uniting Google AI Studio architecture (fraise.ai.studio, servant.ai.studio) and AI Agents bootcamp coaching (formations.ai.studio).',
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
      jobTitle: 'Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
      url: buildCanonicalUrl('/'),
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'ENSIMAG',
      },
      sameAs: [
        'https://www.linkedin.com/in/le-long-ai-engineer',
        'https://github.com/le-long-code',
        'https://fraise.ai.studio',
        'https://formations.ai.studio',
        'https://servant.ai.studio',
        'https://github.com/le-long-code/servant',
        buildCanonicalUrl('/'),
      ],
      knowsLanguage: ['fr', 'en'],
      knowsAbout: [
        'Google AI Studio',
        'Antigravity',
        'Gemini API',
        'AI Agents',
        'Retrieval-Augmented Generation (RAG)',
        'Design Patterns & Microservices',
        'Multi-Runtime Server Templates (Node.js, Python, Go, PHP)',
        'FastAPI & NextJS',
        'TypeScript & Python',
        'Playwright, Docker & Coolify',
        'OWASP & GDPR',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${buildCanonicalUrl('/')}#website`,
      name: 'LE Long — Google AI Studio Architect · Full-Stack AI Agents Engineer',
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
      className={`${bricolageGrotesque.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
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
        className="min-h-screen bg-[#FAFAFA] text-[#18181B] antialiased selection:bg-blue-600 selection:text-white dark:bg-[#09090B] dark:text-[#F4F4F5] dark:selection:bg-blue-500 print:min-h-0 print:bg-white"
      >
        <CmsPreviewProvider>
          {children}
          <CmsPreviewBanner />
        </CmsPreviewProvider>
        <CookielessAnalytics />
      </body>
    </html>
  );
}
