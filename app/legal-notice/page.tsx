import type { Metadata } from 'next';
import LegalPageView from '@/components/LegalPageView';
import { getMarkdownLegalDocument } from '@/lib/content-loader';
import { getLegalNotice } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Legal Notice',
  description:
    'Mandatory publisher, editorial responsibility, Google Cloud hosting, and intellectual property disclosures for lelong.ai.studio under French Law (LCEN).',
  alternates: {
    canonical: '/legal-notice',
    languages: {
      en: '/legal-notice',
      fr: '/mentions-legales',
      'x-default': '/legal-notice',
    },
  },
};

export default function LegalNoticePage() {
  return (
    <LegalPageView
      document={getLegalNotice('en')}
      locale="en"
      markdownDocument={getMarkdownLegalDocument('legal-notice', 'en')}
    />
  );
}
