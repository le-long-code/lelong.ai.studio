import type { Metadata } from 'next';
import LinkedInSlidesPageContent from '@/components/views/LinkedInSlidesPageContent';

export const metadata: Metadata = {
  title: 'LinkedIn Slides PDF Builder — AI Studio WebApp',
  description:
    'Build crisp 4:5, 1:1, or 16:9 LinkedIn PDF carousels with live mobile readability checks, 210-character post hook fold preview, and instant browser PDF export.',
  alternates: {
    canonical: '/ai-studio/linkedin-slides',
    languages: {
      en: '/ai-studio/linkedin-slides',
      fr: '/fr/ai-studio/linkedin-slides',
      'x-default': '/ai-studio/linkedin-slides',
    },
  },
};

export default function AiStudioLinkedInSlidesPage() {
  return <LinkedInSlidesPageContent locale="en" />;
}
