import type { Metadata } from 'next';
import VideoBuilderPageContent from '@/components/views/VideoBuilderPageContent';

export const metadata: Metadata = {
  title: 'Assembleur Vidéo 10s & Export YouTube — WebApp AI Studio',
  description:
    'Montez vos clips vidéo de 10 secondes (Gemini / Google Flow) localement dans votre navigateur avec IndexedDB, aperçu timeline HTML5, extraction d’images PNG et chapitres YouTube.',
  alternates: {
    canonical: '/fr/ai-studio/video-builder',
    languages: {
      en: '/ai-studio/video-builder',
      fr: '/fr/ai-studio/video-builder',
      'x-default': '/ai-studio/video-builder',
    },
  },
};

export default function FrAiStudioVideoBuilderPage() {
  return <VideoBuilderPageContent locale="fr" />;
}
