import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAgendaImport,
  buildSeedEvents,
  expandEventsForRange,
  filterOccurrences,
  getMonthGridDates,
  getWeekDates,
  normalizeAgendaEvent,
  parseIcsToPreview,
  parseJsonToPreview,
  serializeAgendaToJson,
  serializeEventsToIcs,
  validateAgendaEventInput,
} from './agenda';

test('validateAgendaEventInput enforces required title and chronological dates', () => {
  const invalidEmpty = validateAgendaEventInput(
    {
      title: '   ',
      start: '2026-12-11T10:00',
      end: '2026-12-11T11:00',
      allDay: false,
      category: 'work',
    },
    'en'
  );
  assert.equal(invalidEmpty.valid, false);
  assert.ok(invalidEmpty.errors.title);

  const invalidOrder = validateAgendaEventInput(
    {
      title: 'Architecture Review',
      start: '2026-12-11T14:00',
      end: '2026-12-11T13:00',
      allDay: false,
      category: 'work',
    },
    'en'
  );
  assert.equal(invalidOrder.valid, false);
  assert.ok(invalidOrder.errors.end);

  const valid = validateAgendaEventInput(
    {
      title: 'Architecture Review',
      start: '2026-12-11T14:00',
      end: '2026-12-11T15:00',
      allDay: false,
      category: 'work',
    },
    'fr'
  );
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('recurrence expansion handles weekly, clamped monthly, and until bounds accurately', () => {
  const weekly = normalizeAgendaEvent({
    id: 'weekly-sync',
    title: 'Weekly Sync',
    start: '2026-12-01T09:00',
    end: '2026-12-01T10:00',
    allDay: false,
    category: 'work',
    recurrence: { freq: 'weekly', interval: 1, until: '2026-12-16' },
  });

  const monthlyEnd = normalizeAgendaEvent({
    id: 'month-end',
    title: 'Month End Review',
    start: '2026-01-31',
    end: '2026-01-31',
    allDay: true,
    category: 'milestone',
    recurrence: { freq: 'monthly', interval: 1 },
  });

  const weeklyOccurrences = expandEventsForRange(
    [weekly],
    '2026-12-01',
    '2026-12-31'
  );
  assert.deepEqual(
    weeklyOccurrences.map((o) => o.occurrenceDate),
    ['2026-12-01', '2026-12-08', '2026-12-15']
  );

  const monthlyOccurrences = expandEventsForRange(
    [monthlyEnd],
    '2026-01-01',
    '2026-03-31'
  );
  assert.deepEqual(
    monthlyOccurrences.map((o) => o.occurrenceDate),
    ['2026-01-31', '2026-02-28', '2026-03-31']
  );
});

test('RFC 5545 .ics export and import round-trip preserves metadata, escaping, all-day, and RRULE', () => {
  const events = [
    normalizeAgendaEvent({
      id: 'evt-ics-1',
      title: 'Design Review, Part 1; Core',
      description: 'Line 1\nLine 2 with, comma; and \\slash',
      location: 'Room A, Paris',
      start: '2026-12-14T09:30',
      end: '2026-12-14T11:00',
      allDay: false,
      category: 'deep-work',
      recurrence: { freq: 'weekly', interval: 2, until: '2027-02-01' },
      reminderMinutes: 15,
    }),
    normalizeAgendaEvent({
      id: 'evt-ics-2',
      title: 'Release Day',
      start: '2026-12-18',
      end: '2026-12-18',
      allDay: true,
      category: 'milestone',
      recurrence: { freq: 'none', interval: 1 },
      reminderMinutes: null,
    }),
  ];

  const ics = serializeEventsToIcs(events);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('RRULE:FREQ=WEEKLY;INTERVAL=2;UNTIL=20270201'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20261218'));
  assert.ok(ics.includes('DTEND;VALUE=DATE:20261219'));

  const preview = parseIcsToPreview(ics, new Set(['evt-ics-1']));
  assert.equal(preview.format, 'ics');
  assert.equal(preview.skippedCount, 0);
  assert.deepEqual(preview.duplicateIds, ['evt-ics-1']);
  assert.equal(preview.validEvents.length, 2);

  const first = preview.validEvents[0];
  assert.equal(first.title, 'Design Review, Part 1; Core');
  assert.equal(first.description, 'Line 1\nLine 2 with, comma; and \\slash');
  assert.equal(first.location, 'Room A, Paris');
  assert.equal(first.category, 'deep-work');
  assert.equal(first.recurrence.freq, 'weekly');
  assert.equal(first.recurrence.interval, 2);
  assert.equal(first.recurrence.until, '2027-02-01');
  assert.equal(first.reminderMinutes, 15);

  const second = preview.validEvents[1];
  assert.equal(second.allDay, true);
  assert.equal(second.start, '2026-12-18');
  assert.equal(second.end, '2026-12-18');
  assert.equal(second.category, 'milestone');
});

test('ICS parser handles folded lines, UTC timestamps, and skips malformed VEVENTs cleanly', () => {
  const rawIcs = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    'UID:folded-1',
    'DTSTART:20261215T100000',
    'DTEND:20261215T110000',
    'SUMMARY:Very Long Folded',
    '  Summary Title',
    'END:VEVENT',
    'BEGIN:VEVENT',
    'UID:broken-no-start',
    'SUMMARY:Missing Start',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const preview = parseIcsToPreview(rawIcs);
  assert.equal(preview.validEvents.length, 1);
  assert.equal(preview.validEvents[0].title, 'Very Long Folded Summary Title');
  assert.equal(preview.skippedCount, 1);
});

test('JSON backup round-trip and merge/replace deduplication behave deterministically', () => {
  const seed = buildSeedEvents(new Date(2026, 11, 11), 'en');
  assert.ok(seed.length >= 5);

  const json = serializeAgendaToJson(seed, {
    defaultView: 'week',
    weekStartsOn: 1,
    remindersEnabled: true,
  });

  const preview = parseJsonToPreview(json, new Set([seed[0].id]));
  assert.equal(preview.format, 'json');
  assert.equal(preview.validEvents.length, seed.length);
  assert.deepEqual(preview.duplicateIds, [seed[0].id]);
  assert.equal(preview.settings?.defaultView, 'week');

  const extra = normalizeAgendaEvent({
    id: 'extra-event',
    title: 'New Custom Event',
    start: '2026-12-20T15:00',
    end: '2026-12-20T16:00',
    allDay: false,
    category: 'personal',
  });

  const merged = applyAgendaImport(seed, [extra], 'merge');
  assert.equal(merged.length, seed.length + 1);

  const replaced = applyAgendaImport(seed, [extra], 'replace');
  assert.equal(replaced.length, 1);
  assert.equal(replaced[0].id, 'extra-event');
});

test('calendar grid helpers and occurrence filters return expected structures', () => {
  const anchor = new Date(2026, 11, 11);
  assert.equal(getMonthGridDates(anchor, 1).length, 42);
  assert.equal(getWeekDates(anchor, 1).length, 7);

  const seed = buildSeedEvents(anchor, 'en');
  const occurrences = expandEventsForRange(seed, '2026-12-01', '2026-12-31');
  const filtered = filterOccurrences(occurrences, 'bootcamp', ['work']);
  assert.ok(filtered.length >= 1);
  assert.ok(filtered.every((item) => item.event.category === 'work'));
});
