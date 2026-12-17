import type { Metadata } from 'next';
import TutoVideoPageContent from '@/components/views/TutoVideoPageContent';

export const metadata: Metadata = {
  title: 'TutoVideo Builder — Atelier Hybride Slides & Vidéo AI Studio',
  description:
    'Concevez des diapositives de tutoriel, intégrez des captures vidéo découpées ou des clips IA dans n’importe quelle slide, ajoutez voix off et musique 100 % localement.',
  alternates: {
    canonical: '/fr/ai-studio/tuto-video',
    languages: {
      en: '/ai-studio/tuto-video',
      fr: '/fr/ai-studio/tuto-video',
      'x-default': '/ai-studio/tuto-video',
    },
  },
};

export default function FrAiStudioTutoVideoPage() {
  return <TutoVideoPageContent locale="fr" />;
}
