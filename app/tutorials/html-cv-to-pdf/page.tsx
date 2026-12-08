import type { Metadata } from 'next';
import CvPdfGuideView from '@/components/CvPdfGuideView';

export const metadata: Metadata = {
  title: 'Exporting an HTML CV to an ATS-Compatible PDF',
  description:
    'Complete guide and @media print CSS reference for turning a bilingual Next.js CV into a clean, single-column, ATS-compatible PDF via native browser print.',
  alternates: {
    canonical: '/tutorials/html-cv-to-pdf',
    languages: {
      en: '/tutorials/html-cv-to-pdf',
      fr: '/tutoriels/html-cv-to-pdf',
      'x-default': '/tutorials/html-cv-to-pdf',
    },
  },
};

export default function EnglishHtmlCvPdfTutorialPage() {
  return <CvPdfGuideView locale="en" />;
}
