import type { Metadata } from 'next';
import CoverLetterPageView from '@/components/CoverLetterPageView';

export const metadata: Metadata = {
  title:
    'Cover Letter — Printable PDF & Plain Text Export | LE Long',
  description:
    'Standard motivation letter of LE Long (ENSIMAG 1998, Google AI Studio Architect, Full-Stack AI Engineer) with A4 PDF export, live Markdown editor, and uncoded plain text export for application forms.',
  alternates: {
    canonical: '/cover-letter',
    languages: {
      en: '/cover-letter',
      fr: '/fr/lettre-de-motivation',
      'x-default': '/cover-letter',
    },
  },
  openGraph: {
    title: 'Cover Letter — LE Long | Google AI Studio & Full-Stack Architect',
    description:
      'Printable A4 motivation letter with live Markdown editing and zero-markup plain text export for online application forms.',
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: '/cover-letter',
  },
};

export default function EnglishCoverLetterPage() {
  return <CoverLetterPageView locale="en" />;
}
