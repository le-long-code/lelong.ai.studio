import type { Metadata } from 'next';
import TutoVideoPageContent from '@/components/views/TutoVideoPageContent';

export const metadata: Metadata = {
  title: 'TutoVideo Builder — Hybrid Slides & Video Studio WebApp',
  description:
    'Author structured tutorial slides, embed trimmed screen recordings or 10s AI clips inside any slide, mix voiceover and background music, and preview locally.',
  alternates: {
    canonical: '/ai-studio/tuto-video',
    languages: {
      en: '/ai-studio/tuto-video',
      fr: '/fr/ai-studio/tuto-video',
      'x-default': '/ai-studio/tuto-video',
    },
  },
};

export default function AiStudioTutoVideoPage() {
  return <TutoVideoPageContent locale="en" />;
}
