import type { Metadata } from 'next';
import AiStudioHubContent from '@/components/views/AiStudioHubContent';

export const metadata: Metadata = {
  title: 'AI Studio WebApps — Browser-Backed Tools & Roadmap',
  description:
    'AI Studio WebApps area grouping practical browser-backed applications (Agenda & Schedule Manager, ATS CV Studio) and proposed AI engineering WebApps.',
  alternates: {
    canonical: '/ai-studio',
    languages: {
      en: '/ai-studio',
      fr: '/fr/ai-studio',
      'x-default': '/ai-studio',
    },
  },
};

export default function AiStudioPage() {
  return <AiStudioHubContent locale="en" />;
}
