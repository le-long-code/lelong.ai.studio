import type { Metadata } from 'next';
import LegalPageView from '@/components/LegalPageView';
import { getMarkdownLegalDocument } from '@/lib/content-loader';
import { getLegalNotice } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description:
    'Mentions légales obligatoires du site lelong.ai.studio : éditeur, direction de publication, hébergement Google Cloud et propriété intellectuelle (loi LCEN).',
  alternates: {
    canonical: '/mentions-legales',
    languages: {
      en: '/legal-notice',
      fr: '/mentions-legales',
      'x-default': '/legal-notice',
    },
  },
};

export default function MentionsLegalesPage() {
  return (
    <LegalPageView
      document={getLegalNotice('fr')}
      locale="fr"
      markdownDocument={getMarkdownLegalDocument('legal-notice', 'fr')}
    />
  );
}
