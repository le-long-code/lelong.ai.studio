import type { Metadata } from 'next';
import LegalPageView from '@/components/LegalPageView';
import { getMarkdownLegalDocument } from '@/lib/content-loader';
import { getPrivacyPolicy } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Privacy Policy & GDPR',
  description:
    'How lelong.ai.studio processes contact inquiries without database retention, operates without tracking cookies under CNIL rules, and honors your GDPR rights.',
  alternates: {
    canonical: '/privacy',
    languages: {
      en: '/privacy',
      fr: '/confidentialite',
      'x-default': '/privacy',
    },
  },
};

export default function PrivacyPage() {
  return (
    <LegalPageView
      document={getPrivacyPolicy('en')}
      locale="en"
      markdownDocument={getMarkdownLegalDocument('privacy', 'en')}
    />
  );
}
