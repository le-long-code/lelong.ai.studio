import type { Metadata } from 'next';
import AgendaPageContent from '@/components/views/AgendaPageContent';

export const metadata: Metadata = {
  title: 'Agenda & Schedule Manager — AI Studio WebApp',
  description:
    'Privacy-first browser-backed agenda WebApp inside AI Studio with IndexedDB storage, Month/Week/Day views, recurring events, reminders, and iCalendar (.ics) + JSON import/export.',
  alternates: {
    canonical: '/ai-studio/agenda',
    languages: {
      en: '/ai-studio/agenda',
      fr: '/fr/ai-studio/agenda',
      'x-default': '/ai-studio/agenda',
    },
  },
};

export default function AiStudioAgendaPage() {
  return <AgendaPageContent locale="en" />;
}
