import type { Metadata } from 'next';
import AgendaPageContent from '@/components/views/AgendaPageContent';

export const metadata: Metadata = {
  title: 'Agenda & Schedule Manager (Browser-Backed · .ics & JSON)',
  description:
    'Privacy-first browser-backed agenda web app with IndexedDB storage, Month/Week/Day views, recurring events, reminders, and iCalendar (.ics) + JSON import/export.',
  alternates: {
    canonical: '/agenda',
    languages: {
      en: '/agenda',
      fr: '/fr/agenda',
      'x-default': '/agenda',
    },
  },
};

export default function AgendaPage() {
  return <AgendaPageContent locale="en" />;
}
