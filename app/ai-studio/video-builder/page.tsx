import type { Metadata } from 'next';
import VideoBuilderPageContent from '@/components/views/VideoBuilderPageContent';

export const metadata: Metadata = {
  title: '10s Clip Video Builder & YouTube Assembler — AI Studio WebApp',
  description:
    'Assemble 10-second clips from Gemini or Google Flow locally in your browser with IndexedDB storage, gapless HTML5 timeline preview, PNG frame extraction, and YouTube chapters.',
  alternates: {
    canonical: '/ai-studio/video-builder',
    languages: {
      en: '/ai-studio/video-builder',
      fr: '/fr/ai-studio/video-builder',
      'x-default': '/ai-studio/video-builder',
    },
  },
};

export default function AiStudioVideoBuilderPage() {
  return <VideoBuilderPageContent locale="en" />;
}
