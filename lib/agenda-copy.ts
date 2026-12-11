import type { Locale } from './i18n';
import type { RecurrenceFrequency } from './agenda';

export interface AgendaUiCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  readTutorialCta: string;
  backHome: string;
  views: {
    month: string;
    week: string;
    day: string;
  };
  toolbar: {
    today: string;
    prevPeriod: string;
    nextPeriod: string;
    searchLabel: string;
    searchPlaceholder: string;
    clearSearch: string;
    importExport: string;
    newEvent: string;
    toggleFilters: string;
  };
  sidebar: {
    miniCalendar: string;
    categories: string;
    showAll: string;
    storageTitle: string;
    storageIndexedDb: string;
    storageLocalStorage: string;
    storageMemory: string;
    eventsStoredLabel: string;
    remindersTitle: string;
    remindersEnabledLabel: string;
    remindersEnableCta: string;
    remindersDisableCta: string;
    remindersDeniedNote: string;
    remindersUnsupportedNote: string;
    resetDemo: string;
    clearAll: string;
    confirmClearAll: string;
  };
  calendar: {
    allDay: string;
    moreCount: string;
    noEventsTitle: string;
    noEventsBody: string;
    noFilterMatchesTitle: string;
    noFilterMatchesBody: string;
    clearFilters: string;
    createFirstEvent: string;
    restoreDemo: string;
    selectedDayLabel: string;
    noEventsOnDay: string;
    addOnDay: string;
    recurringBadge: string;
    loadingLabel: string;
  };
  editor: {
    createTitle: string;
    editTitle: string;
    closeAria: string;
    titleLabel: string;
    titlePlaceholder: string;
    allDayLabel: string;
    startLabel: string;
    endLabel: string;
    categoryLabel: string;
    recurrenceLabel: string;
    intervalLabel: string;
    untilLabel: string;
    reminderLabel: string;
    reminderNone: string;
    reminderAtTime: string;
    reminderMinutesBefore: string;
    locationLabel: string;
    locationPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    save: string;
    cancel: string;
    delete: string;
    confirmDelete: string;
  };
  recurrenceLabels: Record<RecurrenceFrequency, string>;
  importExport: {
    modalTitle: string;
    modalSubtitle: string;
    closeAria: string;
    exportSectionTitle: string;
    exportScopeAll: string;
    exportScopeFiltered: string;
    exportIcsBtn: string;
    exportJsonBtn: string;
    importSectionTitle: string;
    importDropLabel: string;
    importChooseFile: string;
    importSupportedHint: string;
    previewTitle: string;
    previewFormat: string;
    previewValidCount: string;
    previewDuplicateCount: string;
    previewSkippedCount: string;
    modeLabel: string;
    modeMerge: string;
    modeMergeDesc: string;
    modeReplace: string;
    modeReplaceDesc: string;
    applyImportBtn: string;
    discardPreviewBtn: string;
    invalidFileError: string;
    importSuccessToast: string;
    exportSuccessToast: string;
  };
  reminders: {
    upcomingPrefix: string;
    dismissAria: string;
  };
  toasts: {
    saved: string;
    deleted: string;
    demoRestored: string;
    cleared: string;
  };
}

export const AGENDA_COPY: Record<Locale, AgendaUiCopy> = {
  en: {
    eyebrow: 'AI Studio WebApp · Browser-Backed',
    title: 'Agenda & Schedule Manager',
    subtitle:
      'Runs 100% in your browser with IndexedDB persistence, recurring events, and standard iCalendar (.ics) & JSON import/export.',
    readTutorialCta: 'Read AI Studio Agenda Playbook',
    backHome: 'Back to AI Studio',
    views: {
      month: 'Month',
      week: 'Week',
      day: 'Day',
    },
    toolbar: {
      today: 'Today',
      prevPeriod: 'Previous period',
      nextPeriod: 'Next period',
      searchLabel: 'Search events',
      searchPlaceholder: 'Search title, location, notes...',
      clearSearch: 'Clear search',
      importExport: 'Import / Export',
      newEvent: 'New Event',
      toggleFilters: 'Filters & Storage',
    },
    sidebar: {
      miniCalendar: 'Jump to Date',
      categories: 'Categories',
      showAll: 'Show all',
      storageTitle: 'Browser Backend',
      storageIndexedDb: 'IndexedDB active',
      storageLocalStorage: 'localStorage fallback',
      storageMemory: 'Session memory fallback',
      eventsStoredLabel: 'events stored locally',
      remindersTitle: 'Reminders',
      remindersEnabledLabel: 'Browser notifications on',
      remindersEnableCta: 'Enable browser reminders',
      remindersDisableCta: 'Disable reminders',
      remindersDeniedNote:
        'Browser notifications are blocked—in-page reminder banners remain active.',
      remindersUnsupportedNote:
        'Using in-page reminder banners while this browser session is open.',
      resetDemo: 'Restore demo data',
      clearAll: 'Clear all',
      confirmClearAll: 'Click again to confirm clearing all events',
    },
    calendar: {
      allDay: 'All day',
      moreCount: 'more',
      noEventsTitle: 'Your agenda is empty',
      noEventsBody:
        'Create a new event, import an existing .ics or .json calendar, or restore the sample sprint schedule.',
      noFilterMatchesTitle: 'No matching events',
      noFilterMatchesBody:
        'No events match your current search query or category selection in this period.',
      clearFilters: 'Clear filters',
      createFirstEvent: 'Create First Event',
      restoreDemo: 'Restore Demo Schedule',
      selectedDayLabel: 'Events on',
      noEventsOnDay: 'No events scheduled for this day.',
      addOnDay: 'Add event on this day',
      recurringBadge: 'Recurring',
      loadingLabel: 'Loading local calendar storage...',
    },
    editor: {
      createTitle: 'Create Event',
      editTitle: 'Edit Event',
      closeAria: 'Close event editor',
      titleLabel: 'Event title',
      titlePlaceholder: 'e.g. Architecture Review',
      allDayLabel: 'All-day event',
      startLabel: 'Start',
      endLabel: 'End',
      categoryLabel: 'Category',
      recurrenceLabel: 'Repeat',
      intervalLabel: 'Every',
      untilLabel: 'Repeat until (optional)',
      reminderLabel: 'Reminder',
      reminderNone: 'No reminder',
      reminderAtTime: 'At event time',
      reminderMinutesBefore: 'minutes before',
      locationLabel: 'Location (optional)',
      locationPlaceholder: 'Room, video link, or city',
      descriptionLabel: 'Notes (optional)',
      descriptionPlaceholder: 'Agenda items, links, or preparation notes...',
      save: 'Save Event',
      cancel: 'Cancel',
      delete: 'Delete Event',
      confirmDelete: 'Confirm Delete',
    },
    recurrenceLabels: {
      none: 'Does not repeat',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      yearly: 'Yearly',
    },
    importExport: {
      modalTitle: 'Import & Export Agenda',
      modalSubtitle:
        'Exchange schedules with Google Calendar, Apple Calendar, or Outlook (.ics), or download a lossless JSON backup.',
      closeAria: 'Close import and export dialog',
      exportSectionTitle: 'Export Calendar',
      exportScopeAll: 'All stored events',
      exportScopeFiltered: 'Currently filtered events only',
      exportIcsBtn: 'Download .ics (iCalendar)',
      exportJsonBtn: 'Download .json Backup',
      importSectionTitle: 'Import from .ics or .json',
      importDropLabel: 'Drop a .ics or .json file here, or browse from your device',
      importChooseFile: 'Choose Calendar File',
      importSupportedHint: 'Supports RFC 5545 (.ics) and Agenda JSON backups.',
      previewTitle: 'Import Preview',
      previewFormat: 'Detected format',
      previewValidCount: 'Valid events',
      previewDuplicateCount: 'Matching IDs',
      previewSkippedCount: 'Skipped entries',
      modeLabel: 'Import behavior',
      modeMerge: 'Merge with existing',
      modeMergeDesc: 'Adds new events and updates matching IDs without deleting others.',
      modeReplace: 'Replace entire agenda',
      modeReplaceDesc: 'Replaces current browser storage with the imported events.',
      applyImportBtn: 'Confirm Import',
      discardPreviewBtn: 'Cancel Preview',
      invalidFileError: 'Unsupported or unreadable file. Please choose a valid .ics or .json file.',
      importSuccessToast: 'Imported events into browser storage.',
      exportSuccessToast: 'Calendar export downloaded.',
    },
    reminders: {
      upcomingPrefix: 'Upcoming:',
      dismissAria: 'Dismiss reminder',
    },
    toasts: {
      saved: 'Event saved locally.',
      deleted: 'Event removed.',
      demoRestored: 'Demo schedule restored.',
      cleared: 'All events cleared.',
    },
  },
  fr: {
    eyebrow: 'WebApp AI Studio · Navigateur comme backend',
    title: 'Agenda & Gestionnaire de planning',
    subtitle:
      '100 % stocké dans votre navigateur via IndexedDB, avec événements récurrents et import/export standard iCalendar (.ics) et JSON.',
    readTutorialCta: 'Lire le guide AI Studio Agenda',
    backHome: 'Retour à AI Studio',
    views: {
      month: 'Mois',
      week: 'Semaine',
      day: 'Jour',
    },
    toolbar: {
      today: 'Aujourd’hui',
      prevPeriod: 'Période précédente',
      nextPeriod: 'Période suivante',
      searchLabel: 'Rechercher des événements',
      searchPlaceholder: 'Rechercher un titre, lieu, note...',
      clearSearch: 'Effacer la recherche',
      importExport: 'Importer / Exporter',
      newEvent: 'Nouvel événement',
      toggleFilters: 'Filtres & Stockage',
    },
    sidebar: {
      miniCalendar: 'Aller à une date',
      categories: 'Catégories',
      showAll: 'Tout afficher',
      storageTitle: 'Backend navigateur',
      storageIndexedDb: 'IndexedDB actif',
      storageLocalStorage: 'Repli localStorage',
      storageMemory: 'Repli mémoire session',
      eventsStoredLabel: 'événements en local',
      remindersTitle: 'Rappels',
      remindersEnabledLabel: 'Notifications navigateur actives',
      remindersEnableCta: 'Activer les rappels',
      remindersDisableCta: 'Désactiver les rappels',
      remindersDeniedNote:
        'Notifications bloquées : les bannières de rappel intégrées restent actives.',
      remindersUnsupportedNote:
        'Rappels affichés directement dans la page pendant votre session.',
      resetDemo: 'Restaurer la démo',
      clearAll: 'Tout effacer',
      confirmClearAll: 'Cliquer à nouveau pour confirmer la suppression',
    },
    calendar: {
      allDay: 'Journée',
      moreCount: 'de plus',
      noEventsTitle: 'Votre agenda est vide',
      noEventsBody:
        'Créez un événement, importez un fichier .ics ou .json existant, ou restaurez le planning de démonstration.',
      noFilterMatchesTitle: 'Aucun événement correspondant',
      noFilterMatchesBody:
        'Aucun événement ne correspond à votre recherche ou aux catégories sélectionnées sur cette période.',
      clearFilters: 'Réinitialiser les filtres',
      createFirstEvent: 'Créer un premier événement',
      restoreDemo: 'Restaurer le planning démo',
      selectedDayLabel: 'Événements du',
      noEventsOnDay: 'Aucun événement prévu ce jour.',
      addOnDay: 'Ajouter un événement ce jour',
      recurringBadge: 'Récurrent',
      loadingLabel: 'Chargement du stockage local...',
    },
    editor: {
      createTitle: 'Créer un événement',
      editTitle: 'Modifier l’événement',
      closeAria: 'Fermer l’éditeur',
      titleLabel: 'Titre de l’événement',
      titlePlaceholder: 'Ex. Revue d’architecture',
      allDayLabel: 'Toute la journée',
      startLabel: 'Début',
      endLabel: 'Fin',
      categoryLabel: 'Catégorie',
      recurrenceLabel: 'Répétition',
      intervalLabel: 'Tous les',
      untilLabel: 'Répéter jusqu’au (optionnel)',
      reminderLabel: 'Rappel',
      reminderNone: 'Aucun rappel',
      reminderAtTime: 'À l’heure de l’événement',
      reminderMinutesBefore: 'minutes avant',
      locationLabel: 'Lieu (optionnel)',
      locationPlaceholder: 'Salle, lien visio ou ville',
      descriptionLabel: 'Notes (optionnel)',
      descriptionPlaceholder: 'Ordre du jour, liens ou notes...',
      save: 'Enregistrer',
      cancel: 'Annuler',
      delete: 'Supprimer',
      confirmDelete: 'Confirmer la suppression',
    },
    recurrenceLabels: {
      none: 'Ne se répète pas',
      daily: 'Tous les jours',
      weekly: 'Toutes les semaines',
      monthly: 'Tous les mois',
      yearly: 'Tous les ans',
    },
    importExport: {
      modalTitle: 'Importer & Exporter l’agenda',
      modalSubtitle:
        'Échangez vos événements avec Google Agenda, Apple Calendar ou Outlook (.ics), ou téléchargez une sauvegarde JSON complète.',
      closeAria: 'Fermer la fenêtre import/export',
      exportSectionTitle: 'Exporter le calendrier',
      exportScopeAll: 'Tous les événements enregistrés',
      exportScopeFiltered: 'Uniquement les événements filtrés',
      exportIcsBtn: 'Télécharger .ics (iCalendar)',
      exportJsonBtn: 'Télécharger sauvegarde .json',
      importSectionTitle: 'Importer depuis .ics ou .json',
      importDropLabel: 'Déposez un fichier .ics ou .json ici, ou sélectionnez-le',
      importChooseFile: 'Choisir un fichier',
      importSupportedHint: 'Compatible RFC 5545 (.ics) et sauvegardes JSON Agenda.',
      previewTitle: 'Aperçu avant import',
      previewFormat: 'Format détecté',
      previewValidCount: 'Événements valides',
      previewDuplicateCount: 'Identifiants existants',
      previewSkippedCount: 'Entrées ignorées',
      modeLabel: 'Mode d’importation',
      modeMerge: 'Fusionner avec l’existant',
      modeMergeDesc: 'Ajoute les nouveaux événements et met à jour les identifiants existants.',
      modeReplace: 'Remplacer tout l’agenda',
      modeReplaceDesc: 'Remplace le stockage local actuel par les événements importés.',
      applyImportBtn: 'Confirmer l’import',
      discardPreviewBtn: 'Annuler l’aperçu',
      invalidFileError: 'Fichier non reconnu ou illisible. Choisissez un fichier .ics ou .json valide.',
      importSuccessToast: 'Événements importés dans le navigateur.',
      exportSuccessToast: 'Export du calendrier téléchargé.',
    },
    reminders: {
      upcomingPrefix: 'À venir :',
      dismissAria: 'Fermer le rappel',
    },
    toasts: {
      saved: 'Événement enregistré en local.',
      deleted: 'Événement supprimé.',
      demoRestored: 'Planning de démonstration restauré.',
      cleared: 'Tous les événements ont été effacés.',
    },
  },
};

export function getAgendaCopy(locale: Locale): AgendaUiCopy {
  return AGENDA_COPY[locale];
}
