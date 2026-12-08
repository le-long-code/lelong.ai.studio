import type { Metadata } from 'next';
import CvPdfGuideView from '@/components/CvPdfGuideView';

export const metadata: Metadata = {
  title: 'Exporter un CV HTML en PDF compatible ATS',
  description:
    'Guide complet et référence CSS @media print pour exporter un CV Next.js bilingue en PDF sur une colonne, 100 % sélectionnable et compatible ATS.',
  alternates: {
    canonical: '/tutoriels/html-cv-to-pdf',
    languages: {
      en: '/tutorials/html-cv-to-pdf',
      fr: '/tutoriels/html-cv-to-pdf',
      'x-default': '/tutorials/html-cv-to-pdf',
    },
  },
};

export default function FrenchHtmlCvPdfTutorialPage() {
  return <CvPdfGuideView locale="fr" />;
}
