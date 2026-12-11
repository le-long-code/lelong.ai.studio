'use client';

import { Clock, MapPin, Plus, Repeat } from 'lucide-react';
import {
  formatDateKey,
  getCategoryMeta,
  getMonthGridDates,
  getWeekDates,
  type AgendaEvent,
  type AgendaEventOccurrence,
  type AgendaViewMode,
} from '@/lib/agenda';
import { getAgendaCopy } from '@/lib/agenda-copy';
import type { Locale } from '@/lib/i18n';

interface CalendarViewsProps {
  locale: Locale;
  view: AgendaViewMode;
  anchorDate: Date;
  selectedDateKey: string;
  weekStartsOn: 0 | 1;
  occurrences: AgendaEventOccurrence[];
  loading: boolean;
  hasAnyEvents: boolean;
  hasActiveFilters: boolean;
  onSelectDateKey: (dateKey: string) => void;
  onCreateEvent: (dateKey: string, startTime?: string) => void;
  onEditEvent: (event: AgendaEvent) => void;
  onClearFilters: () => void;
  onRestoreDemo: () => void;
}

const WEEK_HOURS = Array.from({ length: 15 }, (_, idx) => idx + 7); // 07:00 - 21:00

function formatTimeRange(occ: AgendaEventOccurrence, allDayLabel: string): string {
  if (occ.event.allDay) return allDayLabel;
  const startT = occ.start.slice(11, 16);
  const endT = occ.end.slice(11, 16);
  return `${startT}–${endT}`;
}

export default function CalendarViews({
  locale,
  view,
  anchorDate,
  selectedDateKey,
  weekStartsOn,
  occurrences,
  loading,
  hasAnyEvents,
  hasActiveFilters,
  onSelectDateKey,
  onCreateEvent,
  onEditEvent,
  onClearFilters,
  onRestoreDemo,
}: CalendarViewsProps) {
  const copy = getAgendaCopy(locale);
  const todayKey = formatDateKey(new Date());

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label={copy.calendar.loadingLabel}
        className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111114]"
      >
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, index) => (
            <div
              key={index}
              className="h-24 rounded-lg bg-zinc-100 dark:bg-zinc-900"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!hasAnyEvents) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-[#111114]">
        <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
          {copy.calendar.noEventsTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {copy.calendar.noEventsBody}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onCreateEvent(selectedDateKey)}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {copy.calendar.createFirstEvent}
          </button>
          <button
            type="button"
            onClick={onRestoreDemo}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {copy.calendar.restoreDemo}
          </button>
        </div>
      </div>
    );
  }

  // Group occurrences by date key (supporting multi-day all-day events cleanly)
  const occurrencesByDate = new Map<string, AgendaEventOccurrence[]>();
  for (const occ of occurrences) {
    const startKey = occ.start.slice(0, 10);
    const endKey = occ.end.slice(0, 10);
    if (startKey === endKey) {
      const list = occurrencesByDate.get(startKey) ?? [];
      list.push(occ);
      occurrencesByDate.set(startKey, list);
    } else {
      const cursor = new Date(`${startKey}T00:00:00`);
      const end = new Date(`${endKey}T00:00:00`);
      let guard = 0;
      while (cursor <= end && guard < 62) {
        const k = formatDateKey(cursor);
        const list = occurrencesByDate.get(k) ?? [];
        list.push(occ);
        occurrencesByDate.set(k, list);
        cursor.setDate(cursor.getDate() + 1);
        guard += 1;
      }
    }
  }

  const filterEmptyBanner =
    occurrences.length === 0 && hasActiveFilters ? (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm dark:border-zinc-800 dark:bg-[#111114]">
        <div>
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            {copy.calendar.noFilterMatchesTitle}
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            {copy.calendar.noFilterMatchesBody}
          </p>
        </div>
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex min-h-9 items-center rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          {copy.calendar.clearFilters}
        </button>
      </div>
    ) : null;

  // =========================================================================
  // MONTH VIEW
  // =========================================================================
  if (view === 'month') {
    const monthDays = getMonthGridDates(anchorDate, weekStartsOn);
    const weekdayNames = getWeekDates(anchorDate, weekStartsOn).map((d) =>
      new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-US', {
        weekday: 'short',
      }).format(d)
    );
    const selectedDayEvents = occurrencesByDate.get(selectedDateKey) ?? [];
    const selectedDateFormatted = new Intl.DateTimeFormat(
      locale === 'fr' ? 'fr-FR' : 'en-US',
      { weekday: 'long', month: 'long', day: 'numeric' }
    ).format(new Date(`${selectedDateKey}T00:00:00`));

    return (
      <div>
        {filterEmptyBanner}
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
          <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/50">
            {weekdayNames.map((name, idx) => (
              <div
                key={idx}
                className="px-2 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                {name}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {monthDays.map((day, idx) => {
              const key = formatDateKey(day);
              const dayEvents = occurrencesByDate.get(key) ?? [];
              const isCurrentMonth = day.getMonth() === anchorDate.getMonth();
              const isToday = key === todayKey;
              const isSelected = key === selectedDateKey;
              const visibleSlice = dayEvents.slice(0, 3);
              const extraCount = dayEvents.length - visibleSlice.length;

              return (
                <div
                  key={key}
                  className={`min-h-20 border-b border-r border-zinc-200/80 p-1.5 sm:min-h-28 sm:p-2 dark:border-zinc-800/80 ${
                    (idx + 1) % 7 === 0 ? 'border-r-0' : ''
                  } ${
                    !isCurrentMonth
                      ? 'bg-zinc-50/60 dark:bg-zinc-950/40'
                      : isSelected
                        ? 'bg-blue-50/40 dark:bg-blue-950/20'
                        : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectDateKey(key)}
                      aria-label={key}
                      aria-pressed={isSelected}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                        isToday
                          ? 'bg-blue-600 font-semibold text-white dark:bg-blue-500'
                          : isSelected
                            ? 'border border-blue-600 font-semibold text-blue-600 dark:border-blue-400 dark:text-blue-400'
                            : isCurrentMonth
                              ? 'font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800'
                              : 'text-zinc-400 hover:bg-zinc-100 dark:text-zinc-600 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {day.getDate()}
                    </button>

                    <button
                      type="button"
                      onClick={() => onCreateEvent(key)}
                      aria-label={`${copy.calendar.addOnDay} ${key}`}
                      className="hidden sm:inline-flex h-6 w-6 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Mobile compact dots */}
                  {dayEvents.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1 sm:hidden">
                      {dayEvents.slice(0, 4).map((occ) => {
                        const cat = getCategoryMeta(occ.event.category);
                        return (
                          <span
                            key={occ.occurrenceKey}
                            className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Desktop event chips */}
                  <div className="mt-1.5 hidden space-y-1 sm:block">
                    {visibleSlice.map((occ) => {
                      const cat = getCategoryMeta(occ.event.category);
                      const timePrefix = occ.event.allDay
                        ? ''
                        : `${occ.start.slice(11, 16)} `;
                      return (
                        <button
                          key={occ.occurrenceKey}
                          type="button"
                          onClick={() => onEditEvent(occ.event)}
                          className={`flex w-full items-center gap-1.5 rounded border px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${cat.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${cat.dotClass}`}
                            aria-hidden="true"
                          />
                          <span className="truncate font-mono tabular-nums">
                            {timePrefix}
                          </span>
                          <span className="truncate">{occ.event.title}</span>
                        </button>
                      );
                    })}
                    {extraCount > 0 && (
                      <button
                        type="button"
                        onClick={() => onSelectDateKey(key)}
                        className="w-full px-1 text-left font-mono text-[11px] font-medium tabular-nums text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      >
                        +{extraCount} {copy.calendar.moreCount}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Drawer below Month Grid (great for mobile 390px and overflow days) */}
        <section
          aria-label={`${copy.calendar.selectedDayLabel} ${selectedDateFormatted}`}
          className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold capitalize text-zinc-950 dark:text-zinc-50">
              {copy.calendar.selectedDayLabel} {selectedDateFormatted}
            </h3>
            <button
              type="button"
              onClick={() => onCreateEvent(selectedDateKey)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.toolbar.newEvent}
            </button>
          </div>

          {selectedDayEvents.length === 0 ? (
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              {copy.calendar.noEventsOnDay}
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-zinc-200/70 dark:divide-zinc-800/80">
              {selectedDayEvents.map((occ) => {
                const cat = getCategoryMeta(occ.event.category);
                return (
                  <li key={occ.occurrenceKey} className="py-2 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onEditEvent(occ.event)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:bg-zinc-900"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${cat.dotClass}`}
                          aria-hidden="true"
                        />
                        <span className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {occ.event.title}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                        {formatTimeRange(occ, copy.calendar.allDay)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // WEEK VIEW
  // =========================================================================
  if (view === 'week') {
    const weekDays = getWeekDates(anchorDate, weekStartsOn);

    return (
      <div>
        {filterEmptyBanner}
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
            {weekDays.map((day) => {
              const key = formatDateKey(day);
              const isToday = key === todayKey;
              const dayEvents = occurrencesByDate.get(key) ?? [];
              const dayName = new Intl.DateTimeFormat(
                locale === 'fr' ? 'fr-FR' : 'en-US',
                { weekday: 'short' }
              ).format(day);

              return (
                <div
                  key={key}
                  className={`flex flex-col rounded-xl border bg-white p-3 dark:bg-[#111114] ${
                    isToday
                      ? 'border-blue-500 dark:border-blue-500'
                      : 'border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-zinc-200/80 pb-2 dark:border-zinc-800">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {dayName}
                      </p>
                      <p
                        className={`font-mono text-base font-semibold tabular-nums ${
                          isToday
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-zinc-950 dark:text-zinc-50'
                        }`}
                      >
                        {day.getDate()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCreateEvent(key)}
                      aria-label={`${copy.calendar.addOnDay} ${key}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex-1 space-y-2">
                    {dayEvents.length === 0 ? (
                      <p className="py-3 text-xs text-zinc-400 dark:text-zinc-600">
                        —
                      </p>
                    ) : (
                      dayEvents.map((occ) => {
                        const cat = getCategoryMeta(occ.event.category);
                        return (
                          <button
                            key={occ.occurrenceKey}
                            type="button"
                            onClick={() => onEditEvent(occ.event)}
                            className={`w-full rounded-lg border p-2 text-left transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-blue-600 ${cat.badgeClass}`}
                          >
                            <p className="font-mono text-[11px] font-medium tabular-nums opacity-85">
                              {formatTimeRange(occ, copy.calendar.allDay)}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold leading-snug">
                              {occ.event.title}
                            </p>
                            {occ.event.location && (
                              <p className="mt-1 truncate text-[11px] opacity-80">
                                {occ.event.location}
                              </p>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // DAY VIEW
  // =========================================================================
  const anchorKey = formatDateKey(anchorDate);
  const dayOccurrences = occurrencesByDate.get(anchorKey) ?? [];
  const allDayEvents = dayOccurrences.filter((o) => o.event.allDay);
  const timedEvents = dayOccurrences.filter((o) => !o.event.allDay);

  return (
    <div>
      {filterEmptyBanner}
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
        {allDayEvents.length > 0 && (
          <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {copy.calendar.allDay}
            </p>
            <div className="mt-2 space-y-2">
              {allDayEvents.map((occ) => {
                const cat = getCategoryMeta(occ.event.category);
                return (
                  <button
                    key={occ.occurrenceKey}
                    type="button"
                    onClick={() => onEditEvent(occ.event)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-blue-600 ${cat.badgeClass}`}
                  >
                    <span className="text-sm font-semibold">
                      {occ.event.title}
                    </span>
                    <span className="text-xs opacity-80">
                      {cat.label[locale]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
          {WEEK_HOURS.map((hour) => {
            const hourStr = String(hour).padStart(2, '0');
            const slotEvents = timedEvents.filter((occ) =>
              occ.start.slice(11, 13) === hourStr
            );

            return (
              <div
                key={hour}
                className="flex min-h-14 items-start gap-4 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => onCreateEvent(anchorKey, `${hourStr}:00`)}
                  aria-label={`${copy.calendar.addOnDay} ${anchorKey} ${hourStr}:00`}
                  className="w-16 shrink-0 pt-1 text-left font-mono text-xs tabular-nums text-zinc-500 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-blue-400"
                >
                  {hourStr}:00
                </button>

                <div className="flex-1 space-y-2">
                  {slotEvents.map((occ) => {
                    const cat = getCategoryMeta(occ.event.category);
                    return (
                      <button
                        key={occ.occurrenceKey}
                        type="button"
                        onClick={() => onEditEvent(occ.event)}
                        className={`w-full rounded-lg border p-3 text-left transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-blue-600 ${cat.badgeClass}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold">
                            {occ.event.title}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums opacity-85">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatTimeRange(occ, copy.calendar.allDay)}
                          </span>
                        </div>

                        {(occ.event.location || occ.isRecurringInstance) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs opacity-85">
                            {occ.event.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                                {occ.event.location}
                              </span>
                            )}
                            {occ.isRecurringInstance && (
                              <span className="inline-flex items-center gap-1">
                                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                                {copy.recurrenceLabels[occ.event.recurrence.freq]}
                              </span>
                            )}
                          </div>
                        )}

                        {occ.event.description && (
                          <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                            {occ.event.description}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
