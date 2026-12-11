import type { Metadata } from 'next';
import AiStudioHubContent from '@/components/views/AiStudioHubContent';

export const metadata: Metadata = {
  title: 'WebApps AI Studio — Outils locaux & Feuille de route',
  description:
    'Espace WebApps AI Studio regroupant les applications dans le navigateur (Agenda & Gestionnaire de planning, Studio CV ATS) et les propositions d’outils IA.',
  alternates: {
    canonical: '/fr/ai-studio',
    languages: {
      en: '/ai-studio',
      fr: '/fr/ai-studio',
      'x-default': '/ai-studio',
    },
  },
};

export default function FrAiStudioPage() {
  return <AiStudioHubContent locale="fr" />;
}
