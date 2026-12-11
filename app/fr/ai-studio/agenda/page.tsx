import type { Metadata } from 'next';
import AgendaPageContent from '@/components/views/AgendaPageContent';

export const metadata: Metadata = {
  title: 'Agenda & Gestionnaire de planning — WebApp AI Studio',
  description:
    'WebApp agenda locale dans AI Studio (IndexedDB) avec vues Mois/Semaine/Jour, récurrences, rappels et import/export iCalendar (.ics) et JSON.',
  alternates: {
    canonical: '/fr/ai-studio/agenda',
    languages: {
      en: '/ai-studio/agenda',
      fr: '/fr/ai-studio/agenda',
      'x-default': '/ai-studio/agenda',
    },
  },
};

export default function FrAiStudioAgendaPage() {
  return <AgendaPageContent locale="fr" />;
}
