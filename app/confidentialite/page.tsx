import type { Metadata } from 'next';
import LegalPageView from '@/components/LegalPageView';
import { getMarkdownLegalDocument } from '@/lib/content-loader';
import { getPrivacyPolicy } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Politique de confidentialité & RGPD',
  description:
    'Traitement des demandes de contact sans stockage en base, fonctionnement sans cookies traceurs conforme CNIL et exercice de vos droits RGPD sur lelong.ai.studio.',
  alternates: {
    canonical: '/confidentialite',
    languages: {
      en: '/privacy',
      fr: '/confidentialite',
      'x-default': '/privacy',
    },
  },
};

export default function ConfidentialitePage() {
  return (
    <LegalPageView
      document={getPrivacyPolicy('fr')}
      locale="fr"
      markdownDocument={getMarkdownLegalDocument('privacy', 'fr')}
    />
  );
}
