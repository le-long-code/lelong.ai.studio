import type { Metadata } from 'next';
import AiStudioGuideView from '@/components/AiStudioGuideView';

export const metadata: Metadata = {
  title: 'Bonnes pratiques Google AI Studio & Workflow Agile',
  description:
    'Garde-fous d’architecture, conseil sur la définition d’une équipe d’experts en étapes agiles, découpage en tranches verticales et modèle de prompt pour ce projet Next.js.',
  alternates: {
    canonical: '/tutoriels/google-ai-studio-best-practices',
    languages: {
      en: '/tutorials/google-ai-studio-best-practices',
      fr: '/tutoriels/google-ai-studio-best-practices',
      'x-default': '/tutorials/google-ai-studio-best-practices',
    },
  },
};

export default function FrenchAiStudioBestPracticesPage() {
  return <AiStudioGuideView locale="fr" />;
}
