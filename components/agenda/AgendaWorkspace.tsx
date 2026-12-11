'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  AGENDA_CATEGORIES,
  DEFAULT_AGENDA_SETTINGS,
  expandEventsForRange,
  filterOccurrences,
  formatDateKey,
  getViewDateRange,
  normalizeAgendaEvent,
  parseDateTimeValue,
  type AgendaCategoryId,
  type AgendaEvent,
  type AgendaEventInput,
  type AgendaSettings,
  type AgendaViewMode,
  type ImportMode,
  type ImportPreviewResult,
} from '@/lib/agenda';
import { getAgendaCopy } from '@/lib/agenda-copy';
import {
  applyImportInStore,
  clearAgendaInStore,
  deleteAgendaEventInStore,
  loadAgendaWorkspace,
  persistAgendaWorkspace,
  resetSeedAgendaInStore,
  upsertAgendaEventInStore,
  type StorageBackendKind,
} from '@/lib/agenda-store';
import type { Locale } from '@/lib/i18n';
import AgendaSidebar from './AgendaSidebar';
import CalendarViews from './CalendarViews';
import EventEditorModal from './EventEditorModal';
import ImportExportModal from './ImportExportModal';

interface AgendaWorkspaceProps {
  locale: Locale;
}

export default function AgendaWorkspace({ locale }: AgendaWorkspaceProps) {
  const copy = getAgendaCopy(locale);

  const [loading, setLoading] = useState(true);
  const [backendKind, setBackendKind] = useState<StorageBackendKind>('indexeddb');
  const [events, setEvents] = useState<AgendaEvent[]>([]);
  const [settings, setSettings] = useState<AgendaSettings>(DEFAULT_AGENDA_SETTINGS);
  const [view, setView] = useState<AgendaViewMode>('month');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() =>
    formatDateKey(new Date())
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AgendaEvent | null>(null);
  const [editorDefaultDateKey, setEditorDefaultDateKey] = useState<string>(() =>
    formatDateKey(new Date())
  );
  const [editorDefaultTime, setEditorDefaultTime] = useState<string>('09:00');
  const [importExportOpen, setImportExportOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeReminder, setActiveReminder] = useState<{
    key: string;
    title: string;
    time: string;
  } | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >('unsupported');

  const notifiedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;

    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const requestedView = params?.get('view');

    loadAgendaWorkspace(locale).then((snapshot) => {
      if (!active) return;
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setNotificationPermission(window.Notification.permission);
      } else {
        setNotificationPermission('unsupported');
      }
      setEvents(snapshot.events);
      setSettings(snapshot.settings);
      setBackendKind(snapshot.backend);
      if (
        requestedView === 'month' ||
        requestedView === 'week' ||
        requestedView === 'day'
      ) {
        setView(requestedView);
      } else {
        setView(snapshot.settings.defaultView);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [locale]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Reminder checker when remindersEnabled is active
  useEffect(() => {
    if (!settings.remindersEnabled || events.length === 0) return;

    function checkUpcoming() {
      const now = new Date();
      const todayKey = formatDateKey(now);
      const todayOccurrences = expandEventsForRange(events, todayKey, todayKey);

      for (const occ of todayOccurrences) {
        if (occ.event.reminderMinutes === null || occ.event.allDay) continue;
        const startDate = parseDateTimeValue(occ.start, false);
        const leadMs = occ.event.reminderMinutes * 60 * 1000;
        const diffMs = startDate.getTime() - now.getTime();
        if (diffMs >= -60000 && diffMs <= leadMs) {
          if (notifiedKeysRef.current.has(occ.occurrenceKey)) continue;
          notifiedKeysRef.current.add(occ.occurrenceKey);
          const timeStr = occ.start.slice(11, 16);
          setActiveReminder({
            key: occ.occurrenceKey,
            title: occ.event.title,
            time: timeStr,
          });
          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            window.Notification.permission === 'granted'
          ) {
            try {
              new window.Notification(occ.event.title, {
                body: `${timeStr}${occ.event.location ? ` · ${occ.event.location}` : ''}`,
              });
            } catch {
              // Ignore browser notification errors cleanly
            }
          }
        }
      }
    }

    checkUpcoming();
    const interval = setInterval(checkUpcoming, 30000);
    return () => clearInterval(interval);
  }, [settings.remindersEnabled, events]);

  const { startDateKey, endDateKey } = useMemo(
    () => getViewDateRange(anchorDate, view, settings.weekStartsOn),
    [anchorDate, view, settings.weekStartsOn]
  );

  const rangeOccurrences = useMemo(
    () => expandEventsForRange(events, startDateKey, endDateKey),
    [events, startDateKey, endDateKey]
  );

  const visibleOccurrences = useMemo(
    () =>
      filterOccurrences(
        rangeOccurrences,
        searchQuery,
        settings.activeCategories
      ),
    [rangeOccurrences, searchQuery, settings.activeCategories]
  );

  const filteredUniqueEvents = useMemo(() => {
    const map = new Map<string, AgendaEvent>();
    for (const occ of visibleOccurrences) {
      map.set(occ.event.id, occ.event);
    }
    return Array.from(map.values());
  }, [visibleOccurrences]);

  const categoryCounts = useMemo(() => {
    const counts: Record<AgendaCategoryId, number> = {
      work: 0,
      'deep-work': 0,
      milestone: 0,
      personal: 0,
      health: 0,
    };
    for (const evt of events) {
      counts[evt.category] = (counts[evt.category] ?? 0) + 1;
    }
    return counts;
  }, [events]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    settings.activeCategories.length < AGENDA_CATEGORIES.length;

  const periodHeading = useMemo(() => {
    const intlLocale = locale === 'fr' ? 'fr-FR' : 'en-US';
    if (view === 'day') {
      return new Intl.DateTimeFormat(intlLocale, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(anchorDate);
    }
    return new Intl.DateTimeFormat(intlLocale, {
      month: 'long',
      year: 'numeric',
    }).format(anchorDate);
  }, [anchorDate, view, locale]);

  function shiftPeriod(direction: -1 | 1) {
    const next = new Date(anchorDate);
    if (view === 'month') {
      next.setMonth(next.getMonth() + direction);
    } else if (view === 'week') {
      next.setDate(next.getDate() + direction * 7);
    } else {
      next.setDate(next.getDate() + direction);
    }
    setAnchorDate(next);
    setSelectedDateKey(formatDateKey(next));
  }

  function jumpToToday() {
    const now = new Date();
    setAnchorDate(now);
    setSelectedDateKey(formatDateKey(now));
  }

  async function handleViewChange(nextView: AgendaViewMode) {
    setView(nextView);
    const nextSettings: AgendaSettings = { ...settings, defaultView: nextView };
    setSettings(nextSettings);
    const kind = await persistAgendaWorkspace(events, nextSettings, true);
    setBackendKind(kind);
  }

  async function handleToggleCategory(categoryId: AgendaCategoryId) {
    const exists = settings.activeCategories.includes(categoryId);
    const nextCategories = exists
      ? settings.activeCategories.filter((c) => c !== categoryId)
      : [...settings.activeCategories, categoryId];
    const nextSettings = { ...settings, activeCategories: nextCategories };
    setSettings(nextSettings);
    await persistAgendaWorkspace(events, nextSettings, true);
  }

  async function handleShowAllCategories() {
    const nextSettings = {
      ...settings,
      activeCategories: AGENDA_CATEGORIES.map((c) => c.id),
    };
    setSettings(nextSettings);
    await persistAgendaWorkspace(events, nextSettings, true);
  }

  async function handleClearFilters() {
    setSearchQuery('');
    await handleShowAllCategories();
  }

  async function handleToggleReminders() {
    const nextEnabled = !settings.remindersEnabled;
    if (
      nextEnabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'default'
    ) {
      try {
        const perm = await window.Notification.requestPermission();
        setNotificationPermission(perm);
      } catch {
        // Ignore if browser rejects permission prompt
      }
    }
    const nextSettings = { ...settings, remindersEnabled: nextEnabled };
    setSettings(nextSettings);
    await persistAgendaWorkspace(events, nextSettings, true);
  }

  function openCreateModal(dateKey: string, startTime = '09:00') {
    setEditingEvent(null);
    setEditorDefaultDateKey(dateKey);
    setEditorDefaultTime(startTime);
    setEditorOpen(true);
  }

  function openEditModal(event: AgendaEvent) {
    setEditingEvent(event);
    setEditorDefaultDateKey(event.start.slice(0, 10));
    setEditorOpen(true);
  }

  async function handleSaveEvent(input: AgendaEventInput) {
    const normalized = normalizeAgendaEvent(input);
    const result = await upsertAgendaEventInStore(events, settings, normalized);
    setEvents(result.events);
    setBackendKind(result.backend);
    setToastMessage(copy.toasts.saved);
  }

  async function handleDeleteEvent(eventId: string) {
    const result = await deleteAgendaEventInStore(events, settings, eventId);
    setEvents(result.events);
    setBackendKind(result.backend);
    setToastMessage(copy.toasts.deleted);
  }

  async function handleApplyImport(
    preview: ImportPreviewResult,
    mode: ImportMode
  ) {
    const result = await applyImportInStore(
      events,
      settings,
      preview.validEvents,
      mode,
      preview.settings
    );
    setEvents(result.events);
    setSettings(result.settings);
    setBackendKind(result.backend);
    setToastMessage(
      `${copy.importExport.importSuccessToast} (${preview.validEvents.length})`
    );
  }

  async function handleResetDemo() {
    const result = await resetSeedAgendaInStore(settings, locale);
    setEvents(result.events);
    setBackendKind(result.backend);
    setToastMessage(copy.toasts.demoRestored);
  }

  async function handleClearAll() {
    const result = await clearAgendaInStore(settings);
    setEvents(result.events);
    setBackendKind(result.backend);
    setToastMessage(copy.toasts.cleared);
  }

  return (
    <div className="space-y-5">
      {/* Reminder Banner (when triggered) */}
      {activeReminder && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-100"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Bell className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span className="truncate">
              <strong>{copy.reminders.upcomingPrefix}</strong>{' '}
              <span className="font-mono tabular-nums">{activeReminder.time}</span> ·{' '}
              {activeReminder.title}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveReminder(null)}
            aria-label={copy.reminders.dismissAria}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-blue-700 hover:bg-blue-100 dark:text-blue-300 dark:hover:bg-blue-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Workspace Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={jumpToToday}
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm font-medium text-zinc-900 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              {copy.toolbar.today}
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftPeriod(-1)}
                aria-label={copy.toolbar.prevPeriod}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => shiftPeriod(1)}
                aria-label={copy.toolbar.nextPeriod}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <h2 className="ml-1 font-display text-lg font-semibold capitalize text-zinc-950 sm:text-xl dark:text-zinc-50">
              {periodHeading}
            </h2>
          </div>

          {/* Segmented View Switcher + Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={locale === 'fr' ? 'Mode d’affichage' : 'Calendar view'}
              className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
            >
              {(['month', 'week', 'day'] as AgendaViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => void handleViewChange(mode)}
                  aria-pressed={view === mode}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    view === mode
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {copy.views[mode]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setImportExportOpen(true)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              {copy.toolbar.importExport}
            </button>

            <button
              type="button"
              onClick={() => openCreateModal(selectedDateKey)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {copy.toolbar.newEvent}
            </button>
          </div>
        </div>

        {/* Search + Mobile Filters Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
          <div className="relative flex-1 min-w-52">
            <label htmlFor="agenda-search-input" className="sr-only">
              {copy.toolbar.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="agenda-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.toolbar.searchPlaceholder}
              className="min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-9 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={copy.toolbar.clearSearch}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowMobileSidebar((prev) => !prev)}
            aria-expanded={showMobileSidebar}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 whitespace-nowrap shrink-0 lg:hidden dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            {copy.toolbar.toggleFilters}
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className={`${
            showMobileSidebar ? 'block' : 'hidden'
          } lg:block lg:col-span-3`}
        >
          <AgendaSidebar
            locale={locale}
            anchorDate={anchorDate}
            selectedDateKey={selectedDateKey}
            weekStartsOn={settings.weekStartsOn}
            activeCategories={settings.activeCategories}
            categoryCounts={categoryCounts}
            totalStoredEvents={events.length}
            backendKind={backendKind}
            remindersEnabled={settings.remindersEnabled}
            notificationPermission={notificationPermission}
            onSelectDate={(date) => {
              setAnchorDate(date);
              setSelectedDateKey(formatDateKey(date));
            }}
            onToggleCategory={(cat) => void handleToggleCategory(cat)}
            onShowAllCategories={() => void handleShowAllCategories()}
            onToggleReminders={() => void handleToggleReminders()}
            onResetDemo={() => void handleResetDemo()}
            onClearAll={() => void handleClearAll()}
          />
        </div>

        <motion.div
          key={`${view}-${startDateKey}`}
          initial={{ opacity: 0.7, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-9 min-w-0"
        >
          <CalendarViews
            locale={locale}
            view={view}
            anchorDate={anchorDate}
            selectedDateKey={selectedDateKey}
            weekStartsOn={settings.weekStartsOn}
            occurrences={visibleOccurrences}
            loading={loading}
            hasAnyEvents={events.length > 0}
            hasActiveFilters={hasActiveFilters}
            onSelectDateKey={(key) => {
              setSelectedDateKey(key);
              if (view === 'day') {
                setAnchorDate(new Date(`${key}T00:00:00`));
              }
            }}
            onCreateEvent={openCreateModal}
            onEditEvent={openEditModal}
            onClearFilters={() => void handleClearFilters()}
            onRestoreDemo={() => void handleResetDemo()}
          />
        </motion.div>
      </div>

      {/* Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 rounded-lg border border-zinc-200 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white shadow-lg dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-950"
        >
          {toastMessage}
        </div>
      )}

      {/* Modals */}
      {editorOpen && (
        <EventEditorModal
          key={`${editingEvent?.id ?? 'new'}-${editorDefaultDateKey}-${editorDefaultTime}`}
          isOpen={editorOpen}
          locale={locale}
          initialEvent={editingEvent}
          defaultDateKey={editorDefaultDateKey}
          defaultStartTime={editorDefaultTime}
          onClose={() => setEditorOpen(false)}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
        />
      )}

      {importExportOpen && (
        <ImportExportModal
          isOpen={importExportOpen}
          locale={locale}
          allEvents={events}
          filteredEvents={filteredUniqueEvents}
          hasActiveFilters={hasActiveFilters}
          settings={settings}
          onClose={() => setImportExportOpen(false)}
          onApplyImport={handleApplyImport}
          onExportDone={() => setToastMessage(copy.importExport.exportSuccessToast)}
        />
      )}
    </div>
  );
}
