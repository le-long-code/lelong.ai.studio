import type { Metadata } from 'next';
import AgendaPageContent from '@/components/views/AgendaPageContent';

export const metadata: Metadata = {
  title: 'Agenda & Gestionnaire de planning (Stockage navigateur · .ics & JSON)',
  description:
    'Application agenda locale stockée dans votre navigateur (IndexedDB) avec vues Mois/Semaine/Jour, récurrences, rappels et import/export iCalendar (.ics) et JSON.',
  alternates: {
    canonical: '/fr/agenda',
    languages: {
      en: '/agenda',
      fr: '/fr/agenda',
      'x-default': '/agenda',
    },
  },
};

export default function FrAgendaPage() {
  return <AgendaPageContent locale="fr" />;
}
