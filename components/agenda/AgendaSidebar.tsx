'use client';

import { useState } from 'react';
import {
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  Database,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  AGENDA_CATEGORIES,
  formatDateKey,
  getMonthGridDates,
  type AgendaCategoryId,
} from '@/lib/agenda';
import { getAgendaCopy } from '@/lib/agenda-copy';
import type { StorageBackendKind } from '@/lib/agenda-store';
import type { Locale } from '@/lib/i18n';

interface AgendaSidebarProps {
  locale: Locale;
  anchorDate: Date;
  selectedDateKey: string;
  weekStartsOn: 0 | 1;
  activeCategories: AgendaCategoryId[];
  categoryCounts: Record<AgendaCategoryId, number>;
  totalStoredEvents: number;
  backendKind: StorageBackendKind;
  remindersEnabled: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
  onSelectDate: (date: Date) => void;
  onToggleCategory: (categoryId: AgendaCategoryId) => void;
  onShowAllCategories: () => void;
  onToggleReminders: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export default function AgendaSidebar({
  locale,
  anchorDate,
  selectedDateKey,
  weekStartsOn,
  activeCategories,
  categoryCounts,
  totalStoredEvents,
  backendKind,
  remindersEnabled,
  notificationPermission,
  onSelectDate,
  onToggleCategory,
  onShowAllCategories,
  onToggleReminders,
  onResetDemo,
  onClearAll,
}: AgendaSidebarProps) {
  const copy = getAgendaCopy(locale);
  const [miniMonthDate, setMiniMonthDate] = useState(
    () => new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1)
  );
  const [confirmClear, setConfirmClear] = useState(false);

  const miniDays = getMonthGridDates(miniMonthDate, weekStartsOn);
  const todayKey = formatDateKey(new Date());

  const weekdayLabels =
    weekStartsOn === 1
      ? locale === 'fr'
        ? ['L', 'M', 'M', 'J', 'V', 'S', 'D']
        : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
      : locale === 'fr'
        ? ['D', 'L', 'M', 'M', 'J', 'V', 'S']
        : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const miniMonthTitle = new Intl.DateTimeFormat(
    locale === 'fr' ? 'fr-FR' : 'en-US',
    { month: 'long', year: 'numeric' }
  ).format(miniMonthDate);

  const storageLabel =
    backendKind === 'indexeddb'
      ? copy.sidebar.storageIndexedDb
      : backendKind === 'localstorage'
        ? copy.sidebar.storageLocalStorage
        : copy.sidebar.storageMemory;

  function handleClearClick() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    onClearAll();
  }

  return (
    <aside
      aria-label={copy.toolbar.toggleFilters}
      className="space-y-6 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
    >
      {/* Mini Calendar */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {copy.sidebar.miniCalendar}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setMiniMonthDate(
                  new Date(
                    miniMonthDate.getFullYear(),
                    miniMonthDate.getMonth() - 1,
                    1
                  )
                )
              }
              aria-label={copy.toolbar.prevPeriod}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                setMiniMonthDate(
                  new Date(
                    miniMonthDate.getFullYear(),
                    miniMonthDate.getMonth() + 1,
                    1
                  )
                )
              }
              aria-label={copy.toolbar.nextPeriod}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="mt-2 text-sm font-semibold capitalize text-zinc-900 dark:text-zinc-100">
          {miniMonthTitle}
        </p>

        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
          {weekdayLabels.map((label, idx) => (
            <span
              key={idx}
              className="py-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500"
            >
              {label}
            </span>
          ))}
          {miniDays.map((day) => {
            const key = formatDateKey(day);
            const isCurrentMonth =
              day.getMonth() === miniMonthDate.getMonth();
            const isToday = key === todayKey;
            const isSelected = key === selectedDateKey;

            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectDate(day)}
                aria-label={key}
                aria-pressed={isSelected}
                className={`inline-flex h-8 w-full items-center justify-center rounded-md font-mono text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                  isSelected
                    ? 'bg-blue-600 font-semibold text-white dark:bg-blue-500'
                    : isToday
                      ? 'border border-blue-600 font-semibold text-blue-600 dark:border-blue-400 dark:text-blue-400'
                      : isCurrentMonth
                        ? 'text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800'
                        : 'text-zinc-400 hover:bg-zinc-100 dark:text-zinc-600 dark:hover:bg-zinc-900'
                }`}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filters */}
      <div className="border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {copy.sidebar.categories}
          </h2>
          {activeCategories.length < AGENDA_CATEGORIES.length && (
            <button
              type="button"
              onClick={onShowAllCategories}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {copy.sidebar.showAll}
            </button>
          )}
        </div>

        <ul className="mt-3 space-y-1.5">
          {AGENDA_CATEGORIES.map((category) => {
            const checked = activeCategories.includes(category.id);
            const count = categoryCounts[category.id] ?? 0;

            return (
              <li key={category.id}>
                <label className="flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900">
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCategory(category.id)}
                      className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${category.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm text-zinc-800 dark:text-zinc-200">
                      {category.label[locale]}
                    </span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    {count}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Browser Reminders */}
      <div className="border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {copy.sidebar.remindersTitle}
        </h2>
        <button
          type="button"
          onClick={onToggleReminders}
          className={`mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            remindersEnabled
              ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300'
              : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
          }`}
        >
          {remindersEnabled ? (
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {remindersEnabled
            ? copy.sidebar.remindersDisableCta
            : copy.sidebar.remindersEnableCta}
        </button>

        {notificationPermission === 'denied' && (
          <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {copy.sidebar.remindersDeniedNote}
          </p>
        )}
        {notificationPermission === 'unsupported' && remindersEnabled && (
          <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {copy.sidebar.remindersUnsupportedNote}
          </p>
        )}
      </div>

      {/* Browser Backend Storage & Reset */}
      <div className="border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          <Database className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{copy.sidebar.storageTitle}</span>
        </div>

        <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">
          <span>{storageLabel}</span>
          <span aria-hidden="true"> · </span>
          <span className="font-mono tabular-nums">{totalStoredEvents}</span>{' '}
          <span>{copy.sidebar.eventsStoredLabel}</span>
        </p>

        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              setConfirmClear(false);
              onResetDemo();
            }}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.sidebar.resetDemo}
          </button>

          <button
            type="button"
            onClick={handleClearClick}
            className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 ${
              confirmClear
                ? 'border-rose-600 bg-rose-600 text-white hover:bg-rose-700'
                : 'border-zinc-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {confirmClear ? copy.sidebar.confirmClearAll : copy.sidebar.clearAll}
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}
