import type { Metadata } from 'next';
import LinkedInSlidesPageContent from '@/components/views/LinkedInSlidesPageContent';

export const metadata: Metadata = {
  title: 'Créateur de Slides PDF LinkedIn — WebApp AI Studio',
  description:
    'Concevez des carrousels PDF LinkedIn 4:5, 1:1 ou 16:9 avec audit de lisibilité mobile, aperçu de l’accroche avant « voir plus » et export PDF multi-pages dans le navigateur.',
  alternates: {
    canonical: '/fr/ai-studio/linkedin-slides',
    languages: {
      en: '/ai-studio/linkedin-slides',
      fr: '/fr/ai-studio/linkedin-slides',
      'x-default': '/ai-studio/linkedin-slides',
    },
  },
};

export default function FrAiStudioLinkedInSlidesPage() {
  return <LinkedInSlidesPageContent locale="fr" />;
}
