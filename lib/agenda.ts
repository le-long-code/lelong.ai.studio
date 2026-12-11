import type { Locale } from './i18n';

export type AgendaViewMode = 'month' | 'week' | 'day';

export type AgendaCategoryId =
  | 'work'
  | 'deep-work'
  | 'milestone'
  | 'personal'
  | 'health';

export type RecurrenceFrequency =
  | 'none'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly';

export interface AgendaRecurrence {
  freq: RecurrenceFrequency;
  interval: number;
  until?: string; // YYYY-MM-DD
}

export interface AgendaEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  start: string; // YYYY-MM-DDTHH:mm (or YYYY-MM-DD for allDay)
  end: string; // YYYY-MM-DDTHH:mm (or YYYY-MM-DD for allDay, inclusive)
  allDay: boolean;
  category: AgendaCategoryId;
  recurrence: AgendaRecurrence;
  reminderMinutes: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AgendaEventOccurrence {
  occurrenceKey: string;
  event: AgendaEvent;
  occurrenceDate: string; // YYYY-MM-DD
  start: string;
  end: string;
  isRecurringInstance: boolean;
}

export interface AgendaSettings {
  defaultView: AgendaViewMode;
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
  remindersEnabled: boolean;
  activeCategories: AgendaCategoryId[];
}

export interface AgendaBackupBundle {
  schemaVersion: 1;
  exportedAt: string;
  source: 'lelong-agenda';
  events: AgendaEvent[];
  settings?: Partial<AgendaSettings>;
}

export type ImportMode = 'merge' | 'replace';

export interface ImportPreviewResult {
  format: 'ics' | 'json';
  validEvents: AgendaEvent[];
  skippedCount: number;
  duplicateIds: string[];
  warnings: string[];
  settings?: Partial<AgendaSettings>;
}

export interface AgendaValidationErrors {
  title?: string;
  start?: string;
  end?: string;
  until?: string;
}

export interface AgendaCategoryMeta {
  id: AgendaCategoryId;
  label: Record<Locale, string>;
  dotClass: string;
  badgeClass: string;
  borderClass: string;
  icsName: string;
}

export const AGENDA_CATEGORIES: AgendaCategoryMeta[] = [
  {
    id: 'work',
    label: { en: 'Engineering & Meetings', fr: 'Ingénierie & Réunions' },
    dotClass: 'bg-blue-600 dark:bg-blue-400',
    badgeClass:
      'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-200 dark:border-blue-900',
    borderClass: 'border-blue-300 dark:border-blue-800',
    icsName: 'WORK',
  },
  {
    id: 'deep-work',
    label: { en: 'Deep Work & AI Studio', fr: 'Deep Work & AI Studio' },
    dotClass: 'bg-indigo-600 dark:bg-indigo-400',
    badgeClass:
      'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-900',
    borderClass: 'border-indigo-300 dark:border-indigo-800',
    icsName: 'DEEP-WORK',
  },
  {
    id: 'milestone',
    label: { en: 'Sprint Milestones', fr: 'Jalons Sprint' },
    dotClass: 'bg-amber-600 dark:bg-amber-400',
    badgeClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-900',
    borderClass: 'border-amber-300 dark:border-amber-800',
    icsName: 'MILESTONE',
  },
  {
    id: 'personal',
    label: { en: 'Personal', fr: 'Personnel' },
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
    badgeClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-900',
    borderClass: 'border-emerald-300 dark:border-emerald-800',
    icsName: 'PERSONAL',
  },
  {
    id: 'health',
    label: { en: 'Sport & Recovery', fr: 'Sport & Récupération' },
    dotClass: 'bg-rose-600 dark:bg-rose-400',
    badgeClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-900',
    borderClass: 'border-rose-300 dark:border-rose-800',
    icsName: 'HEALTH',
  },
];

export const DEFAULT_AGENDA_SETTINGS: AgendaSettings = {
  defaultView: 'month',
  weekStartsOn: 1,
  remindersEnabled: false,
  activeCategories: AGENDA_CATEGORIES.map((c) => c.id),
};

export function getCategoryMeta(id: AgendaCategoryId): AgendaCategoryMeta {
  return (
    AGENDA_CATEGORIES.find((category) => category.id === id) ??
    AGENDA_CATEGORIES[0]
  );
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate()
  )}`;
}

export function formatLocalDateTime(date: Date): string {
  return `${formatDateKey(date)}T${pad2(date.getHours())}:${pad2(
    date.getMinutes()
  )}`;
}

export function parseDateKey(dateKey: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) {
    throw new Error(`Invalid date key: ${dateKey}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day, 0, 0, 0, 0);
}

export function parseDateTimeValue(value: string, allDay: boolean): Date {
  const trimmed = value.trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
      0,
      0,
      0,
      0
    );
  }
  const dateTime = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(trimmed);
  if (!dateTime) {
    throw new Error(`Invalid date-time value: ${value}`);
  }
  if (allDay) {
    return new Date(
      Number(dateTime[1]),
      Number(dateTime[2]) - 1,
      Number(dateTime[3]),
      0,
      0,
      0,
      0
    );
  }
  return new Date(
    Number(dateTime[1]),
    Number(dateTime[2]) - 1,
    Number(dateTime[3]),
    Number(dateTime[4]),
    Number(dateTime[5]),
    0,
    0
  );
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + deltaDays);
  return formatDateKey(d);
}

export function addMonthsClamped(
  year: number,
  monthZeroIndexed: number,
  dayOfMonth: number,
  deltaMonths: number
): Date {
  const targetFirst = new Date(year, monthZeroIndexed + deltaMonths, 1);
  const lastDayOfTargetMonth = new Date(
    targetFirst.getFullYear(),
    targetFirst.getMonth() + 1,
    0
  ).getDate();
  return new Date(
    targetFirst.getFullYear(),
    targetFirst.getMonth(),
    Math.min(dayOfMonth, lastDayOfTargetMonth),
    0,
    0,
    0,
    0
  );
}

export function getMonthGridDates(
  anchorDate: Date,
  weekStartsOn: 0 | 1 = 1
): Date[] {
  const firstOfMonth = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    1
  );
  const dayOfWeek = firstOfMonth.getDay();
  const diff = (dayOfWeek - weekStartsOn + 7) % 7;
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(firstOfMonth.getDate() - diff);

  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    const cell = new Date(gridStart);
    cell.setDate(gridStart.getDate() + i);
    days.push(cell);
  }
  return days;
}

export function getWeekDates(
  anchorDate: Date,
  weekStartsOn: 0 | 1 = 1
): Date[] {
  const dayOfWeek = anchorDate.getDay();
  const diff = (dayOfWeek - weekStartsOn + 7) % 7;
  const start = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate() - diff
  );
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

export function getViewDateRange(
  anchorDate: Date,
  view: AgendaViewMode,
  weekStartsOn: 0 | 1 = 1
): { startDateKey: string; endDateKey: string } {
  if (view === 'day') {
    const key = formatDateKey(anchorDate);
    return { startDateKey: key, endDateKey: key };
  }
  if (view === 'week') {
    const week = getWeekDates(anchorDate, weekStartsOn);
    return {
      startDateKey: formatDateKey(week[0]),
      endDateKey: formatDateKey(week[6]),
    };
  }
  const month = getMonthGridDates(anchorDate, weekStartsOn);
  return {
    startDateKey: formatDateKey(month[0]),
    endDateKey: formatDateKey(month[month.length - 1]),
  };
}

export function generateEventId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `evt-${crypto.randomUUID()}`;
  }
  return `evt-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export interface AgendaEventInput {
  id?: string;
  title: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  allDay: boolean;
  category: AgendaCategoryId;
  recurrence?: Partial<AgendaRecurrence>;
  reminderMinutes?: number | null;
}

export function validateAgendaEventInput(
  input: AgendaEventInput,
  locale: Locale = 'en'
): { valid: boolean; errors: AgendaValidationErrors } {
  const errors: AgendaValidationErrors = {};

  if (!input.title || input.title.trim().length === 0) {
    errors.title =
      locale === 'fr'
        ? 'Le titre de l’événement est requis.'
        : 'Event title is required.';
  } else if (input.title.trim().length > 140) {
    errors.title =
      locale === 'fr'
        ? 'Le titre ne doit pas dépasser 140 caractères.'
        : 'Event title must be 140 characters or fewer.';
  }

  let parsedStart: Date | null = null;
  let parsedEnd: Date | null = null;

  try {
    parsedStart = parseDateTimeValue(input.start, input.allDay);
  } catch {
    errors.start =
      locale === 'fr'
        ? 'Date ou heure de début invalide.'
        : 'Invalid start date or time.';
  }

  try {
    parsedEnd = parseDateTimeValue(input.end, input.allDay);
  } catch {
    errors.end =
      locale === 'fr'
        ? 'Date ou heure de fin invalide.'
        : 'Invalid end date or time.';
  }

  if (parsedStart && parsedEnd && parsedEnd.getTime() < parsedStart.getTime()) {
    errors.end =
      locale === 'fr'
        ? 'La fin doit être postérieure ou égale au début.'
        : 'End must be on or after the start time.';
  }

  if (input.recurrence?.until) {
    try {
      const untilDate = parseDateKey(input.recurrence.until);
      if (parsedStart) {
        const startDay = new Date(
          parsedStart.getFullYear(),
          parsedStart.getMonth(),
          parsedStart.getDate()
        );
        if (untilDate.getTime() < startDay.getTime()) {
          errors.until =
            locale === 'fr'
              ? 'La date de fin de récurrence doit suivre le début.'
              : 'Recurrence end date must be on or after the start date.';
        }
      }
    } catch {
      errors.until =
        locale === 'fr'
          ? 'Date de fin de récurrence invalide.'
          : 'Invalid recurrence end date.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function normalizeAgendaEvent(input: AgendaEventInput): AgendaEvent {
  const now = new Date().toISOString();
  const freq: RecurrenceFrequency = input.recurrence?.freq ?? 'none';
  const intervalRaw = Number(input.recurrence?.interval ?? 1);
  const interval =
    Number.isFinite(intervalRaw) && intervalRaw >= 1
      ? Math.min(365, Math.floor(intervalRaw))
      : 1;
  const startDay = input.start.slice(0, 10);
  const endDay = input.end.slice(0, 10);

  return {
    id: input.id && input.id.trim() ? input.id.trim() : generateEventId(),
    title: input.title.trim(),
    description: (input.description ?? '').trim(),
    location: (input.location ?? '').trim(),
    start: input.allDay ? startDay : input.start.slice(0, 16),
    end: input.allDay ? (endDay >= startDay ? endDay : startDay) : input.end.slice(0, 16),
    allDay: Boolean(input.allDay),
    category: AGENDA_CATEGORIES.some((c) => c.id === input.category)
      ? input.category
      : 'work',
    recurrence: {
      freq,
      interval,
      ...(freq !== 'none' && input.recurrence?.until
        ? { until: input.recurrence.until.slice(0, 10) }
        : {}),
    },
    reminderMinutes:
      input.reminderMinutes === null || input.reminderMinutes === undefined
        ? null
        : Math.max(0, Math.floor(Number(input.reminderMinutes))),
    createdAt: now,
    updatedAt: now,
  };
}

function getDateKeyFromIso(value: string): string {
  return value.slice(0, 10);
}

function getTimePartFromIso(value: string, fallback: string): string {
  const match = /T(\d{2}:\d{2})/.exec(value);
  return match ? match[1] : fallback;
}

function daysBetweenDateKeys(startKey: string, endKey: string): number {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  return Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
}

export function expandEventsForRange(
  events: AgendaEvent[],
  rangeStartKey: string,
  rangeEndKey: string
): AgendaEventOccurrence[] {
  const occurrences: AgendaEventOccurrence[] = [];
  const maxIterations = 800;

  for (const event of events) {
    const baseStartKey = getDateKeyFromIso(event.start);
    const baseEndKey = getDateKeyFromIso(event.end);
    const durationDays = Math.max(0, daysBetweenDateKeys(baseStartKey, baseEndKey));
    const startTime = getTimePartFromIso(event.start, '09:00');
    const endTime = getTimePartFromIso(event.end, '10:00');
    const freq = event.recurrence.freq;
    const interval = Math.max(1, event.recurrence.interval || 1);
    const untilKey = event.recurrence.until;
    const effectiveEndKey =
      untilKey && untilKey < rangeEndKey ? untilKey : rangeEndKey;

    if (freq === 'none') {
      if (baseEndKey >= rangeStartKey && baseStartKey <= rangeEndKey) {
        occurrences.push({
          occurrenceKey: `${event.id}::${baseStartKey}`,
          event,
          occurrenceDate: baseStartKey,
          start: event.start,
          end: event.end,
          isRecurringInstance: false,
        });
      }
      continue;
    }

    const baseDate = parseDateKey(baseStartKey);
    let step = 0;

    while (step < maxIterations) {
      let currentStart: Date;
      if (freq === 'daily') {
        currentStart = new Date(
          baseDate.getFullYear(),
          baseDate.getMonth(),
          baseDate.getDate() + step * interval
        );
      } else if (freq === 'weekly') {
        currentStart = new Date(
          baseDate.getFullYear(),
          baseDate.getMonth(),
          baseDate.getDate() + step * interval * 7
        );
      } else if (freq === 'monthly') {
        currentStart = addMonthsClamped(
          baseDate.getFullYear(),
          baseDate.getMonth(),
          baseDate.getDate(),
          step * interval
        );
      } else {
        currentStart = addMonthsClamped(
          baseDate.getFullYear(),
          baseDate.getMonth(),
          baseDate.getDate(),
          step * interval * 12
        );
      }

      const occStartKey = formatDateKey(currentStart);
      if (occStartKey > effectiveEndKey) {
        break;
      }

      const occEndKey = addDaysToDateKey(occStartKey, durationDays);
      if (occEndKey >= rangeStartKey && occStartKey <= rangeEndKey) {
        occurrences.push({
          occurrenceKey: `${event.id}::${occStartKey}`,
          event,
          occurrenceDate: occStartKey,
          start: event.allDay ? occStartKey : `${occStartKey}T${startTime}`,
          end: event.allDay ? occEndKey : `${occEndKey}T${endTime}`,
          isRecurringInstance: true,
        });
      }

      step += 1;
    }
  }

  occurrences.sort((a, b) => {
    if (a.start !== b.start) return a.start.localeCompare(b.start);
    if (a.event.allDay !== b.event.allDay) return a.event.allDay ? -1 : 1;
    return a.event.title.localeCompare(b.event.title);
  });

  return occurrences;
}

export function filterOccurrences(
  occurrences: AgendaEventOccurrence[],
  query: string,
  activeCategories: AgendaCategoryId[]
): AgendaEventOccurrence[] {
  const normalizedQuery = query.trim().toLowerCase();
  const categorySet = new Set(activeCategories);

  return occurrences.filter((item) => {
    if (!categorySet.has(item.event.category)) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      item.event.title,
      item.event.description,
      item.event.location,
      item.event.category,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

// ============================================================================
// RFC 5545 iCalendar (.ics) Serialization & Parsing
// ============================================================================

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function unescapeIcsText(value: string): string {
  return value
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

function foldIcsLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  chunks.push(line.slice(0, 75));
  let offset = 75;
  while (offset < line.length) {
    chunks.push(' ' + line.slice(offset, offset + 74));
    offset += 74;
  }
  return chunks.join('\r\n');
}

function formatIcsDateOnly(dateKey: string): string {
  return dateKey.replace(/-/g, '');
}

function formatIcsDateTime(iso: string): string {
  const datePart = iso.slice(0, 10).replace(/-/g, '');
  const timePart = getTimePartFromIso(iso, '00:00').replace(/:/g, '');
  return `${datePart}T${timePart}00`;
}

function formatIcsTimestampUtc(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '20261211T000000Z';
  }
  return (
    date.getUTCFullYear() +
    pad2(date.getUTCMonth() + 1) +
    pad2(date.getUTCDate()) +
    'T' +
    pad2(date.getUTCHours()) +
    pad2(date.getUTCMinutes()) +
    pad2(date.getUTCSeconds()) +
    'Z'
  );
}

export function serializeEventsToIcs(events: AgendaEvent[]): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LE Long//Browser Agenda//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const event of events) {
    const categoryMeta = getCategoryMeta(event.category);
    lines.push('BEGIN:VEVENT');
    lines.push(foldIcsLine(`UID:${escapeIcsText(event.id)}`));
    lines.push(`DTSTAMP:${formatIcsTimestampUtc(event.updatedAt)}`);

    if (event.allDay) {
      const startKey = getDateKeyFromIso(event.start);
      // RFC 5545 DTEND for VALUE=DATE is exclusive (+1 day)
      const exclusiveEnd = addDaysToDateKey(getDateKeyFromIso(event.end), 1);
      lines.push(`DTSTART;VALUE=DATE:${formatIcsDateOnly(startKey)}`);
      lines.push(`DTEND;VALUE=DATE:${formatIcsDateOnly(exclusiveEnd)}`);
    } else {
      lines.push(`DTSTART:${formatIcsDateTime(event.start)}`);
      lines.push(`DTEND:${formatIcsDateTime(event.end)}`);
    }

    lines.push(foldIcsLine(`SUMMARY:${escapeIcsText(event.title)}`));
    if (event.description) {
      lines.push(foldIcsLine(`DESCRIPTION:${escapeIcsText(event.description)}`));
    }
    if (event.location) {
      lines.push(foldIcsLine(`LOCATION:${escapeIcsText(event.location)}`));
    }

    lines.push(`CATEGORIES:${categoryMeta.icsName}`);
    lines.push(`X-AGENDA-CATEGORY:${event.category}`);

    if (event.recurrence.freq !== 'none') {
      const rruleParts = [
        `FREQ=${event.recurrence.freq.toUpperCase()}`,
        `INTERVAL=${Math.max(1, event.recurrence.interval)}`,
      ];
      if (event.recurrence.until) {
        rruleParts.push(`UNTIL=${formatIcsDateOnly(event.recurrence.until)}`);
      }
      lines.push(`RRULE:${rruleParts.join(';')}`);
    }

    if (event.reminderMinutes !== null) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(foldIcsLine(`DESCRIPTION:${escapeIcsText(event.title)}`));
      lines.push(`TRIGGER:-PT${Math.max(0, event.reminderMinutes)}M`);
      lines.push('END:VALARM');
    }

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

function parseIcsDateValue(
  rawValue: string,
  params: string
): { value: string; isDateOnly: boolean } {
  const cleaned = rawValue.trim();
  const isDateParam = /VALUE=DATE\b/i.test(params);

  const dateOnlyMatch = /^(\d{4})(\d{2})(\d{2})$/.exec(cleaned);
  if (dateOnlyMatch || isDateParam) {
    const match = /^(\d{4})(\d{2})(\d{2})/.exec(cleaned);
    if (!match) {
      throw new Error(`Invalid ICS date: ${cleaned}`);
    }
    return {
      value: `${match[1]}-${match[2]}-${match[3]}`,
      isDateOnly: true,
    };
  }

  const dtMatch = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/i.exec(
    cleaned
  );
  if (!dtMatch) {
    throw new Error(`Invalid ICS datetime: ${cleaned}`);
  }

  const year = Number(dtMatch[1]);
  const month = Number(dtMatch[2]) - 1;
  const day = Number(dtMatch[3]);
  const hour = Number(dtMatch[4]);
  const minute = Number(dtMatch[5]);
  const second = Number(dtMatch[6]);
  const isUtc = dtMatch[7].toUpperCase() === 'Z';

  if (isUtc) {
    const utcDate = new Date(Date.UTC(year, month, day, hour, minute, second));
    return {
      value: formatLocalDateTime(utcDate),
      isDateOnly: false,
    };
  }

  return {
    value: `${dtMatch[1]}-${dtMatch[2]}-${dtMatch[3]}T${dtMatch[4]}:${dtMatch[5]}`,
    isDateOnly: false,
  };
}

function mapIcsCategoryToId(
  xCategory?: string,
  categories?: string
): AgendaCategoryId {
  const normalizedX = (xCategory ?? '').trim().toLowerCase();
  if (AGENDA_CATEGORIES.some((c) => c.id === normalizedX)) {
    return normalizedX as AgendaCategoryId;
  }

  const rawCats = (categories ?? '')
    .split(',')
    .map((c) => c.trim().toLowerCase());
  for (const cat of rawCats) {
    if (cat === 'deep-work' || cat.includes('ai')) return 'deep-work';
    if (cat === 'milestone' || cat.includes('sprint')) return 'milestone';
    if (cat === 'personal' || cat.includes('perso')) return 'personal';
    if (cat === 'health' || cat.includes('sport')) return 'health';
    if (cat === 'work' || cat.includes('meeting')) return 'work';
  }
  return 'work';
}

function parseIcsRrule(raw: string): AgendaRecurrence {
  const parts = raw.split(';');
  const map: Record<string, string> = {};
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq > 0) {
      map[part.slice(0, eq).trim().toUpperCase()] = part
        .slice(eq + 1)
        .trim()
        .toUpperCase();
    }
  }

  const freqMap: Record<string, RecurrenceFrequency> = {
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
    YEARLY: 'yearly',
  };
  const freq = freqMap[map.FREQ ?? ''] ?? 'none';
  const intervalNum = Number(map.INTERVAL ?? '1');
  const interval =
    Number.isFinite(intervalNum) && intervalNum >= 1
      ? Math.floor(intervalNum)
      : 1;

  let until: string | undefined;
  if (map.UNTIL) {
    const m = /^(\d{4})(\d{2})(\d{2})/.exec(map.UNTIL);
    if (m) {
      until = `${m[1]}-${m[2]}-${m[3]}`;
    }
  }

  return {
    freq,
    interval,
    ...(freq !== 'none' && until ? { until } : {}),
  };
}

function parseTriggerMinutes(trigger: string): number | null {
  const match = /^-PT(\d+)M$/i.exec(trigger.trim());
  if (match) return Number(match[1]);
  const hourMatch = /^-PT(\d+)H$/i.exec(trigger.trim());
  if (hourMatch) return Number(hourMatch[1]) * 60;
  return null;
}

export function parseIcsToPreview(
  icsContent: string,
  existingIds: Set<string> = new Set()
): ImportPreviewResult {
  const unfolded = icsContent.replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);

  const validEvents: AgendaEvent[] = [];
  const duplicateIds: string[] = [];
  const warnings: string[] = [];
  let skippedCount = 0;

  let inEvent = false;
  let inAlarm = false;
  let props: Record<string, { value: string; params: string }> = {};
  let alarmTrigger: string | undefined;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      inAlarm = false;
      props = {};
      alarmTrigger = undefined;
      continue;
    }

    if (line === 'BEGIN:VALARM' && inEvent) {
      inAlarm = true;
      continue;
    }

    if (line === 'END:VALARM' && inEvent) {
      inAlarm = false;
      continue;
    }

    if (line === 'END:VEVENT' && inEvent) {
      inEvent = false;
      inAlarm = false;

      try {
        const summary = props.SUMMARY
          ? unescapeIcsText(props.SUMMARY.value)
          : '';
        if (!summary.trim() || !props.DTSTART) {
          skippedCount += 1;
          warnings.push('Skipped VEVENT missing SUMMARY or DTSTART.');
          continue;
        }

        const startParsed = parseIcsDateValue(
          props.DTSTART.value,
          props.DTSTART.params
        );
        let endValue: string;

        if (props.DTEND) {
          const endParsed = parseIcsDateValue(
            props.DTEND.value,
            props.DTEND.params
          );
          if (startParsed.isDateOnly && endParsed.isDateOnly) {
            // Convert exclusive RFC 5545 DTEND back to inclusive day
            const prevDay = addDaysToDateKey(endParsed.value, -1);
            endValue =
              prevDay >= startParsed.value ? prevDay : startParsed.value;
          } else {
            endValue = endParsed.value;
          }
        } else if (startParsed.isDateOnly) {
          endValue = startParsed.value;
        } else {
          const dt = parseDateTimeValue(startParsed.value, false);
          dt.setHours(dt.getHours() + 1);
          endValue = formatLocalDateTime(dt);
        }

        const uid = props.UID ? unescapeIcsText(props.UID.value) : generateEventId();
        const event = normalizeAgendaEvent({
          id: uid,
          title: summary,
          description: props.DESCRIPTION
            ? unescapeIcsText(props.DESCRIPTION.value)
            : '',
          location: props.LOCATION ? unescapeIcsText(props.LOCATION.value) : '',
          start: startParsed.value,
          end: endValue,
          allDay: startParsed.isDateOnly,
          category: mapIcsCategoryToId(
            props['X-AGENDA-CATEGORY']?.value,
            props.CATEGORIES?.value
          ),
          recurrence: props.RRULE
            ? parseIcsRrule(props.RRULE.value)
            : { freq: 'none', interval: 1 },
          reminderMinutes: alarmTrigger ? parseTriggerMinutes(alarmTrigger) : null,
        });

        if (existingIds.has(event.id)) {
          duplicateIds.push(event.id);
        }
        validEvents.push(event);
      } catch {
        skippedCount += 1;
        warnings.push('Skipped VEVENT with invalid date formatting.');
      }
      continue;
    }

    if (!inEvent) continue;

    const colonIndex = line.indexOf(':');
    if (colonIndex <= 0) continue;

    const keyPart = line.slice(0, colonIndex);
    const valPart = line.slice(colonIndex + 1);
    const semiIndex = keyPart.indexOf(';');
    const propName = (
      semiIndex >= 0 ? keyPart.slice(0, semiIndex) : keyPart
    ).toUpperCase();
    const params = semiIndex >= 0 ? keyPart.slice(semiIndex + 1) : '';

    if (inAlarm) {
      if (propName === 'TRIGGER') {
        alarmTrigger = valPart;
      }
      continue;
    }

    props[propName] = { value: valPart, params };
  }

  return {
    format: 'ics',
    validEvents,
    skippedCount,
    duplicateIds,
    warnings,
  };
}

// ============================================================================
// JSON Backup Serialization, Validation & Merge/Replace
// ============================================================================

export function serializeAgendaToJson(
  events: AgendaEvent[],
  settings?: Partial<AgendaSettings>
): string {
  const bundle: AgendaBackupBundle = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    source: 'lelong-agenda',
    events,
    ...(settings ? { settings } : {}),
  };
  return JSON.stringify(bundle, null, 2);
}

export function parseJsonToPreview(
  jsonText: string,
  existingIds: Set<string> = new Set()
): ImportPreviewResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      format: 'json',
      validEvents: [],
      skippedCount: 0,
      duplicateIds: [],
      warnings: ['Invalid JSON syntax.'],
    };
  }

  const rawEvents = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { events?: unknown }).events)
      ? (parsed as { events: unknown[] }).events
      : null;

  if (!rawEvents) {
    return {
      format: 'json',
      validEvents: [],
      skippedCount: 0,
      duplicateIds: [],
      warnings: ['JSON file must contain an events array or Agenda backup bundle.'],
    };
  }

  const validEvents: AgendaEvent[] = [];
  const duplicateIds: string[] = [];
  const warnings: string[] = [];
  let skippedCount = 0;

  rawEvents.forEach((rawItem, idx) => {
    if (!rawItem || typeof rawItem !== 'object') {
      skippedCount += 1;
      warnings.push(`Skipped non-object event at index ${idx}.`);
      return;
    }
    const rec = rawItem as Record<string, unknown>;
    const input: AgendaEventInput = {
      id: typeof rec.id === 'string' ? rec.id : undefined,
      title: typeof rec.title === 'string' ? rec.title : '',
      description: typeof rec.description === 'string' ? rec.description : '',
      location: typeof rec.location === 'string' ? rec.location : '',
      start: typeof rec.start === 'string' ? rec.start : '',
      end: typeof rec.end === 'string' ? rec.end : '',
      allDay: Boolean(rec.allDay),
      category:
        typeof rec.category === 'string'
          ? (rec.category as AgendaCategoryId)
          : 'work',
      recurrence:
        rec.recurrence && typeof rec.recurrence === 'object'
          ? (rec.recurrence as Partial<AgendaRecurrence>)
          : { freq: 'none', interval: 1 },
      reminderMinutes:
        typeof rec.reminderMinutes === 'number' ? rec.reminderMinutes : null,
    };

    const validation = validateAgendaEventInput(input, 'en');
    if (!validation.valid) {
      skippedCount += 1;
      warnings.push(`Skipped invalid event at index ${idx}.`);
      return;
    }

    const normalized = normalizeAgendaEvent(input);
    if (existingIds.has(normalized.id)) {
      duplicateIds.push(normalized.id);
    }
    validEvents.push(normalized);
  });

  let settings: Partial<AgendaSettings> | undefined;
  if (
    parsed &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    (parsed as { settings?: unknown }).settings &&
    typeof (parsed as { settings?: unknown }).settings === 'object'
  ) {
    const rawSettings = (parsed as { settings: Record<string, unknown> })
      .settings;
    settings = {
      ...(rawSettings.defaultView === 'month' ||
      rawSettings.defaultView === 'week' ||
      rawSettings.defaultView === 'day'
        ? { defaultView: rawSettings.defaultView }
        : {}),
      ...(rawSettings.weekStartsOn === 0 || rawSettings.weekStartsOn === 1
        ? { weekStartsOn: rawSettings.weekStartsOn }
        : {}),
      ...(typeof rawSettings.remindersEnabled === 'boolean'
        ? { remindersEnabled: rawSettings.remindersEnabled }
        : {}),
    };
  }

  return {
    format: 'json',
    validEvents,
    skippedCount,
    duplicateIds,
    warnings,
    settings,
  };
}

export function applyAgendaImport(
  existingEvents: AgendaEvent[],
  incomingEvents: AgendaEvent[],
  mode: ImportMode
): AgendaEvent[] {
  if (mode === 'replace') {
    const deduped = new Map<string, AgendaEvent>();
    for (const evt of incomingEvents) {
      deduped.set(evt.id, evt);
    }
    return Array.from(deduped.values());
  }

  const merged = new Map<string, AgendaEvent>();
  for (const evt of existingEvents) {
    merged.set(evt.id, evt);
  }
  for (const evt of incomingEvents) {
    merged.set(evt.id, evt);
  }
  return Array.from(merged.values());
}

// ============================================================================
// Deterministic Demo Seed Schedule
// ============================================================================

export function buildSeedEvents(
  anchorDate: Date = new Date(),
  locale: Locale = 'en'
): AgendaEvent[] {
  const week = getWeekDates(anchorDate, 1);
  const mon = formatDateKey(week[0]);
  const tue = formatDateKey(week[1]);
  const wed = formatDateKey(week[2]);
  const thu = formatDateKey(week[3]);
  const fri = formatDateKey(week[4]);
  const sat = formatDateKey(week[5]);
  const timestamp = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate(),
    9,
    0,
    0
  ).toISOString();

  const items: AgendaEventInput[] = [
    {
      id: 'seed-sprint-planning',
      title:
        locale === 'fr'
          ? 'Planification Sprint AI Studio'
          : 'AI Studio Sprint Planning',
      description:
        locale === 'fr'
          ? 'Découpage en tranches verticales et checklist 4 rôles.'
          : 'Vertical sprint slicing and 4-role exit checklist review.',
      location: 'Remote · Meet',
      start: `${mon}T09:30`,
      end: `${mon}T10:30`,
      allDay: false,
      category: 'work',
      recurrence: { freq: 'weekly', interval: 1 },
      reminderMinutes: 15,
    },
    {
      id: 'seed-deep-work-architecture',
      title:
        locale === 'fr'
          ? 'Architecture moteur .ics & IndexedDB'
          : 'Deep Work: .ics Engine & IndexedDB',
      description:
        locale === 'fr'
          ? 'Implémentation pure TypeScript et tests unitaires node:test.'
          : 'Pure TypeScript parser/serializer implementation and node:test suite.',
      location: 'Focus Studio',
      start: `${tue}T10:00`,
      end: `${tue}T12:30`,
      allDay: false,
      category: 'deep-work',
      recurrence: { freq: 'none', interval: 1 },
      reminderMinutes: 15,
    },
    {
      id: 'seed-bootcamp-coaching',
      title:
        locale === 'fr'
          ? 'Coaching Bootcamp Agents IA'
          : 'AI Agents Bootcamp Coaching',
      description:
        locale === 'fr'
          ? 'Session pratique sur formations.ai.studio.'
          : 'Hands-on architecture clinic for formations.ai.studio.',
      location: 'formations.ai.studio',
      start: `${wed}T14:00`,
      end: `${wed}T16:00`,
      allDay: false,
      category: 'work',
      recurrence: { freq: 'weekly', interval: 1 },
      reminderMinutes: 15,
    },
    {
      id: 'seed-release-milestone',
      title:
        locale === 'fr'
          ? 'Jalon Livraison Agenda v1'
          : 'Agenda v1 Release Milestone',
      description:
        locale === 'fr'
          ? 'Validation npm run verify + inspection Playwright.'
          : 'Full npm run verify gate and Playwright desktop/mobile check.',
      location: '',
      start: thu,
      end: thu,
      allDay: true,
      category: 'milestone',
      recurrence: { freq: 'none', interval: 1 },
      reminderMinutes: null,
    },
    {
      id: 'seed-fraise-sync',
      title:
        locale === 'fr'
          ? 'Revue réseau F.R.A.I.S.E'
          : 'F.R.A.I.S.E Network Architecture Sync',
      description:
        locale === 'fr'
          ? 'Partage des bonnes pratiques Google AI Studio.'
          : 'Sharing Google AI Studio engineering patterns with builders.',
      location: 'fraise.ai.studio',
      start: `${fri}T11:00`,
      end: `${fri}T12:00`,
      allDay: false,
      category: 'deep-work',
      recurrence: { freq: 'none', interval: 1 },
      reminderMinutes: 15,
    },
    {
      id: 'seed-weekend-trail',
      title: locale === 'fr' ? 'Course & Récupération' : 'Morning Trail Run',
      description:
        locale === 'fr'
          ? 'Sortie longue sans écran.'
          : 'Screen-free outdoor endurance session.',
      location: 'Outdoor',
      start: `${sat}T08:30`,
      end: `${sat}T10:00`,
      allDay: false,
      category: 'health',
      recurrence: { freq: 'weekly', interval: 1 },
      reminderMinutes: 30,
    },
  ];

  return items.map((item) => ({
    ...normalizeAgendaEvent(item),
    createdAt: timestamp,
    updatedAt: timestamp,
  }));
}
