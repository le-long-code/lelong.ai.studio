import type { Metadata } from 'next';
import AiStudioGuideView from '@/components/AiStudioGuideView';

export const metadata: Metadata = {
  title: 'Google AI Studio Best Practices & Agile Team Playbook',
  description:
    'Architecture guidelines, expert-role agile workflow advice, vertical sprint slicing, and a copyable prompt template for building this Next.js project with Google AI Studio.',
  alternates: {
    canonical: '/tutorials/google-ai-studio-best-practices',
    languages: {
      en: '/tutorials/google-ai-studio-best-practices',
      fr: '/tutoriels/google-ai-studio-best-practices',
      'x-default': '/tutorials/google-ai-studio-best-practices',
    },
  },
};

export default function EnglishAiStudioBestPracticesPage() {
  return <AiStudioGuideView locale="en" />;
}
