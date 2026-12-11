'use client';

import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  AGENDA_CATEGORIES,
  type AgendaCategoryId,
  type AgendaEvent,
  type AgendaEventInput,
  type AgendaValidationErrors,
  type RecurrenceFrequency,
  validateAgendaEventInput,
} from '@/lib/agenda';
import { getAgendaCopy } from '@/lib/agenda-copy';
import type { Locale } from '@/lib/i18n';

interface EventEditorModalProps {
  isOpen: boolean;
  locale: Locale;
  initialEvent: AgendaEvent | null;
  defaultDateKey: string;
  defaultStartTime?: string;
  onClose: () => void;
  onSave: (input: AgendaEventInput) => Promise<void> | void;
  onDelete: (eventId: string) => Promise<void> | void;
}

function addOneHour(startDateTime: string): string {
  const datePart = startDateTime.slice(0, 10);
  const timeMatch = /T(\d{2}):(\d{2})/.exec(startDateTime);
  if (!timeMatch) return `${datePart}T10:00`;
  const h = Number(timeMatch[1]);
  const m = Number(timeMatch[2]);
  const nextH = Math.min(23, h + 1);
  return `${datePart}T${String(nextH).padStart(2, '0')}:${String(m).padStart(
    2,
    '0'
  )}`;
}

export default function EventEditorModal({
  isOpen,
  locale,
  initialEvent,
  defaultDateKey,
  defaultStartTime = '09:00',
  onClose,
  onSave,
  onDelete,
}: EventEditorModalProps) {
  const copy = getAgendaCopy(locale);

  const initialStart = initialEvent
    ? initialEvent.start
    : `${defaultDateKey}T${defaultStartTime}`;
  const initialEnd = initialEvent ? initialEvent.end : addOneHour(initialStart);

  const [title, setTitle] = useState(initialEvent?.title ?? '');
  const [allDay, setAllDay] = useState(initialEvent?.allDay ?? false);
  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const [category, setCategory] = useState<AgendaCategoryId>(
    initialEvent?.category ?? 'work'
  );
  const [freq, setFreq] = useState<RecurrenceFrequency>(
    initialEvent?.recurrence.freq ?? 'none'
  );
  const [interval, setInterval] = useState(
    initialEvent?.recurrence.interval || 1
  );
  const [until, setUntil] = useState(initialEvent?.recurrence.until ?? '');
  const [reminderMinutes, setReminderMinutes] = useState<string>(
    initialEvent
      ? initialEvent.reminderMinutes === null
        ? ''
        : String(initialEvent.reminderMinutes)
      : '15'
  );
  const [location, setLocation] = useState(initialEvent?.location ?? '');
  const [description, setDescription] = useState(
    initialEvent?.description ?? ''
  );
  const [errors, setErrors] = useState<AgendaValidationErrors>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleAllDayToggle(checked: boolean) {
    setAllDay(checked);
    if (checked) {
      setStart(start.slice(0, 10));
      setEnd(end.slice(0, 10) >= start.slice(0, 10) ? end.slice(0, 10) : start.slice(0, 10));
    } else {
      const s = `${start.slice(0, 10)}T09:00`;
      setStart(s);
      setEnd(addOneHour(s));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: AgendaEventInput = {
      id: initialEvent?.id,
      title,
      allDay,
      start,
      end,
      category,
      recurrence: {
        freq,
        interval,
        ...(freq !== 'none' && until ? { until } : {}),
      },
      reminderMinutes:
        reminderMinutes === '' ? null : Number(reminderMinutes),
      location,
      description,
    };

    const validation = validateAgendaEventInput(payload, locale);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSave(payload);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteClick() {
    if (!initialEvent) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSubmitting(true);
    try {
      await onDelete(initialEvent.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="agenda-editor-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-[#111114]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <h2
            id="agenda-editor-title"
            className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50"
          >
            {initialEvent ? copy.editor.editTitle : copy.editor.createTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.editor.closeAria}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="event-title-input"
              className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
              {copy.editor.titleLabel}
            </label>
            <input
              id="event-title-input"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors({ ...errors, title: undefined });
              }}
              placeholder={copy.editor.titlePlaceholder}
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-blue-500"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.title}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <input
              id="event-all-day-checkbox"
              type="checkbox"
              checked={allDay}
              onChange={(e) => handleAllDayToggle(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-700 dark:bg-zinc-900"
            />
            <label
              htmlFor="event-all-day-checkbox"
              className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              {copy.editor.allDayLabel}
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event-start-input"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                {copy.editor.startLabel}
              </label>
              <input
                id="event-start-input"
                type={allDay ? 'date' : 'datetime-local'}
                value={allDay ? start.slice(0, 10) : start.slice(0, 16)}
                onChange={(e) => {
                  setStart(e.target.value);
                  if (errors.start) setErrors({ ...errors, start: undefined });
                }}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
              {errors.start && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.start}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="event-end-input"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                {copy.editor.endLabel}
              </label>
              <input
                id="event-end-input"
                type={allDay ? 'date' : 'datetime-local'}
                value={allDay ? end.slice(0, 10) : end.slice(0, 16)}
                onChange={(e) => {
                  setEnd(e.target.value);
                  if (errors.end) setErrors({ ...errors, end: undefined });
                }}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              />
              {errors.end && (
                <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.end}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="event-category-select"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                {copy.editor.categoryLabel}
              </label>
              <select
                id="event-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as AgendaCategoryId)}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              >
                {AGENDA_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label[locale]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="event-reminder-select"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                {copy.editor.reminderLabel}
              </label>
              <select
                id="event-reminder-select"
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              >
                <option value="">{copy.editor.reminderNone}</option>
                <option value="0">{copy.editor.reminderAtTime}</option>
                <option value="5">5 {copy.editor.reminderMinutesBefore}</option>
                <option value="15">15 {copy.editor.reminderMinutesBefore}</option>
                <option value="30">30 {copy.editor.reminderMinutesBefore}</option>
                <option value="60">60 {copy.editor.reminderMinutesBefore}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="event-recurrence-select"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                {copy.editor.recurrenceLabel}
              </label>
              <select
                id="event-recurrence-select"
                value={freq}
                onChange={(e) => setFreq(e.target.value as RecurrenceFrequency)}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
              >
                {(['none', 'daily', 'weekly', 'monthly', 'yearly'] as RecurrenceFrequency[]).map(
                  (option) => (
                    <option key={option} value={option}>
                      {copy.recurrenceLabels[option]}
                    </option>
                  )
                )}
              </select>
            </div>

            {freq !== 'none' && (
              <>
                <div>
                  <label
                    htmlFor="event-interval-input"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    {copy.editor.intervalLabel}
                  </label>
                  <input
                    id="event-interval-input"
                    type="number"
                    min={1}
                    max={365}
                    value={interval}
                    onChange={(e) => setInterval(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
                <div>
                  <label
                    htmlFor="event-until-input"
                    className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
                  >
                    {copy.editor.untilLabel}
                  </label>
                  <input
                    id="event-until-input"
                    type="date"
                    value={until}
                    onChange={(e) => setUntil(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                  {errors.until && (
                    <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.until}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          <div>
            <label
              htmlFor="event-location-input"
              className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
              {copy.editor.locationLabel}
            </label>
            <input
              id="event-location-input"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={copy.editor.locationPlaceholder}
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500"
            />
          </div>

          <div>
            <label
              htmlFor="event-description-input"
              className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
              {copy.editor.descriptionLabel}
            </label>
            <textarea
              id="event-description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={copy.editor.descriptionPlaceholder}
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div>
              {initialEvent && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleDeleteClick}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 ${
                    confirmDelete
                      ? 'border-rose-600 bg-rose-600 text-white hover:bg-rose-700'
                      : 'border-zinc-200 text-rose-600 hover:border-rose-300 hover:bg-rose-50 dark:border-zinc-800 dark:text-rose-400 dark:hover:bg-rose-950/30'
                  }`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  {confirmDelete ? copy.editor.confirmDelete : copy.editor.delete}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copy.editor.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {copy.editor.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
