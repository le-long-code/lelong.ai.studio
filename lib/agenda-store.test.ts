import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AGENDA_SETTINGS,
  normalizeAgendaEvent,
} from './agenda';
import {
  loadAgendaWorkspace,
  loadFromKeyValue,
  persistAgendaWorkspace,
  saveToKeyValue,
  type KeyValueLike,
} from './agenda-store';

function createMockKeyValue(): KeyValueLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

test('loadFromKeyValue seeds deterministic demo events on first run and preserves cleared state', () => {
  const kv = createMockKeyValue();
  const anchor = new Date(2026, 11, 11);

  const initial = loadFromKeyValue(kv, 'localstorage', 'en', anchor);
  assert.equal(initial.backend, 'localstorage');
  assert.equal(initial.seeded, true);
  assert.ok(initial.events.length >= 5);

  // Clearing all events keeps seeded=true so subsequent loads stay empty rather than re-seeding
  saveToKeyValue(kv, [], initial.settings, true);
  const afterClear = loadFromKeyValue(kv, 'localstorage', 'en', anchor);
  assert.equal(afterClear.events.length, 0);
  assert.equal(afterClear.seeded, true);
});

test('loadAgendaWorkspace and persistAgendaWorkspace fall back gracefully when IndexedDB is absent', async () => {
  const anchor = new Date(2026, 11, 11);
  const snapshot = await loadAgendaWorkspace('fr', anchor);
  assert.equal(snapshot.backend, 'memory');
  assert.ok(snapshot.events.length >= 5);

  const customEvent = normalizeAgendaEvent({
    id: 'memory-evt-1',
    title: 'Atelier Test',
    start: '2026-12-12T10:00',
    end: '2026-12-12T11:00',
    allDay: false,
    category: 'work',
  });

  const backend = await persistAgendaWorkspace(
    [customEvent],
    DEFAULT_AGENDA_SETTINGS,
    true
  );
  assert.equal(backend, 'memory');

  const reloaded = await loadAgendaWorkspace('fr', anchor);
  assert.equal(reloaded.events.length, 1);
  assert.equal(reloaded.events[0].title, 'Atelier Test');
});
