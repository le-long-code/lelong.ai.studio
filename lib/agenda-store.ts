import {
  applyAgendaImport,
  buildSeedEvents,
  DEFAULT_AGENDA_SETTINGS,
  type AgendaEvent,
  type AgendaSettings,
  type ImportMode,
} from './agenda';
import type { Locale } from './i18n';

export type StorageBackendKind = 'indexeddb' | 'localstorage' | 'memory';

export interface AgendaWorkspaceSnapshot {
  backend: StorageBackendKind;
  events: AgendaEvent[];
  settings: AgendaSettings;
  seeded: boolean;
}

export interface KeyValueLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const DB_NAME = 'lelong-agenda-db';
const DB_VERSION = 1;
const EVENTS_STORE = 'events';
const META_STORE = 'meta';

const LS_EVENTS_KEY = 'lelong-agenda-events-v1';
const LS_SETTINGS_KEY = 'lelong-agenda-settings-v1';
const LS_SEEDED_KEY = 'lelong-agenda-seeded-v1';

const memoryFallbackMap = new Map<string, string>();
const memoryKeyValue: KeyValueLike = {
  getItem: (key) => memoryFallbackMap.get(key) ?? null,
  setItem: (key, value) => {
    memoryFallbackMap.set(key, value);
  },
  removeItem: (key) => {
    memoryFallbackMap.delete(key);
  },
};

function sanitizeSettings(raw: unknown): AgendaSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_AGENDA_SETTINGS };
  }
  const rec = raw as Record<string, unknown>;
  const defaultView =
    rec.defaultView === 'month' ||
    rec.defaultView === 'week' ||
    rec.defaultView === 'day'
      ? rec.defaultView
      : DEFAULT_AGENDA_SETTINGS.defaultView;
  const weekStartsOn =
    rec.weekStartsOn === 0 || rec.weekStartsOn === 1
      ? rec.weekStartsOn
      : DEFAULT_AGENDA_SETTINGS.weekStartsOn;
  const remindersEnabled =
    typeof rec.remindersEnabled === 'boolean'
      ? rec.remindersEnabled
      : DEFAULT_AGENDA_SETTINGS.remindersEnabled;
  const activeCategories = Array.isArray(rec.activeCategories)
    ? rec.activeCategories.filter((c): c is AgendaSettings['activeCategories'][number] =>
        DEFAULT_AGENDA_SETTINGS.activeCategories.includes(
          c as AgendaSettings['activeCategories'][number]
        )
      )
    : [...DEFAULT_AGENDA_SETTINGS.activeCategories];

  return {
    defaultView,
    weekStartsOn,
    remindersEnabled,
    activeCategories,
  };
}

function getSafeLocalStorage(): { storage: KeyValueLike; kind: 'localstorage' | 'memory' } {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = '__agenda_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return { storage: window.localStorage, kind: 'localstorage' };
    }
  } catch {
    // Private browsing or blocked storage: fall back cleanly
  }
  return { storage: memoryKeyValue, kind: 'memory' };
}

function openAgendaDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(EVENTS_STORE)) {
        db.createObjectStore(EVENTS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readAllEventsFromIdb(db: IDBDatabase): Promise<AgendaEvent[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(EVENTS_STORE, 'readonly');
    const store = tx.objectStore(EVENTS_STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as AgendaEvent[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('Failed to read events'));
  });
}

function readMetaFromIdb<T>(db: IDBDatabase, key: string): Promise<T | null> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(META_STORE, 'readonly');
    const store = tx.objectStore(META_STORE);
    const req = store.get(key);
    req.onsuccess = () => {
      const row = req.result as { key: string; value: T } | undefined;
      resolve(row ? row.value : null);
    };
    req.onerror = () => reject(req.error ?? new Error('Failed to read meta'));
  });
}

function writeSnapshotToIdb(
  db: IDBDatabase,
  events: AgendaEvent[],
  settings: AgendaSettings,
  seeded: boolean
): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction([EVENTS_STORE, META_STORE], 'readwrite');
    const eventsStore = tx.objectStore(EVENTS_STORE);
    const metaStore = tx.objectStore(META_STORE);

    eventsStore.clear();
    for (const evt of events) {
      eventsStore.put(evt);
    }
    metaStore.put({ key: 'settings', value: settings });
    metaStore.put({ key: 'seeded', value: seeded });

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to write IndexedDB'));
  });
}

export function loadFromKeyValue(
  kv: KeyValueLike,
  kind: StorageBackendKind,
  locale: Locale,
  anchorDate: Date = new Date()
): AgendaWorkspaceSnapshot {
  const seededRaw = kv.getItem(LS_SEEDED_KEY);
  const eventsRaw = kv.getItem(LS_EVENTS_KEY);
  const settingsRaw = kv.getItem(LS_SETTINGS_KEY);

  let settings = { ...DEFAULT_AGENDA_SETTINGS };
  if (settingsRaw) {
    try {
      settings = sanitizeSettings(JSON.parse(settingsRaw));
    } catch {
      settings = { ...DEFAULT_AGENDA_SETTINGS };
    }
  }

  if (!seededRaw && !eventsRaw) {
    const seededEvents = buildSeedEvents(anchorDate, locale);
    saveToKeyValue(kv, seededEvents, settings, true);
    return {
      backend: kind,
      events: seededEvents,
      settings,
      seeded: true,
    };
  }

  let events: AgendaEvent[] = [];
  if (eventsRaw) {
    try {
      const parsed = JSON.parse(eventsRaw);
      if (Array.isArray(parsed)) {
        events = parsed as AgendaEvent[];
      }
    } catch {
      events = [];
    }
  }

  return {
    backend: kind,
    events,
    settings,
    seeded: seededRaw === '1',
  };
}

export function saveToKeyValue(
  kv: KeyValueLike,
  events: AgendaEvent[],
  settings: AgendaSettings,
  seeded = true
): void {
  kv.setItem(LS_EVENTS_KEY, JSON.stringify(events));
  kv.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
  kv.setItem(LS_SEEDED_KEY, seeded ? '1' : '0');
}

export async function loadAgendaWorkspace(
  locale: Locale,
  anchorDate: Date = new Date()
): Promise<AgendaWorkspaceSnapshot> {
  try {
    const db = await openAgendaDatabase();
    try {
      const [events, rawSettings, rawSeeded] = await Promise.all([
        readAllEventsFromIdb(db),
        readMetaFromIdb<AgendaSettings>(db, 'settings'),
        readMetaFromIdb<boolean>(db, 'seeded'),
      ]);

      const settings = sanitizeSettings(rawSettings);
      if (rawSeeded === null && events.length === 0) {
        const seededEvents = buildSeedEvents(anchorDate, locale);
        await writeSnapshotToIdb(db, seededEvents, settings, true);
        return {
          backend: 'indexeddb',
          events: seededEvents,
          settings,
          seeded: true,
        };
      }

      return {
        backend: 'indexeddb',
        events,
        settings,
        seeded: Boolean(rawSeeded),
      };
    } finally {
      db.close();
    }
  } catch {
    const { storage, kind } = getSafeLocalStorage();
    return loadFromKeyValue(storage, kind, locale, anchorDate);
  }
}

export async function persistAgendaWorkspace(
  events: AgendaEvent[],
  settings: AgendaSettings,
  seeded = true
): Promise<StorageBackendKind> {
  try {
    const db = await openAgendaDatabase();
    try {
      await writeSnapshotToIdb(db, events, settings, seeded);
      return 'indexeddb';
    } finally {
      db.close();
    }
  } catch {
    const { storage, kind } = getSafeLocalStorage();
    saveToKeyValue(storage, events, settings, seeded);
    return kind;
  }
}

export async function upsertAgendaEventInStore(
  currentEvents: AgendaEvent[],
  settings: AgendaSettings,
  event: AgendaEvent
): Promise<{ events: AgendaEvent[]; backend: StorageBackendKind }> {
  const index = currentEvents.findIndex((item) => item.id === event.id);
  const nextEvents =
    index >= 0
      ? currentEvents.map((item, i) => (i === index ? event : item))
      : [...currentEvents, event];
  const backend = await persistAgendaWorkspace(nextEvents, settings, true);
  return { events: nextEvents, backend };
}

export async function deleteAgendaEventInStore(
  currentEvents: AgendaEvent[],
  settings: AgendaSettings,
  eventId: string
): Promise<{ events: AgendaEvent[]; backend: StorageBackendKind }> {
  const nextEvents = currentEvents.filter((item) => item.id !== eventId);
  const backend = await persistAgendaWorkspace(nextEvents, settings, true);
  return { events: nextEvents, backend };
}

export async function applyImportInStore(
  currentEvents: AgendaEvent[],
  currentSettings: AgendaSettings,
  incomingEvents: AgendaEvent[],
  mode: ImportMode,
  incomingSettings?: Partial<AgendaSettings>
): Promise<{
  events: AgendaEvent[];
  settings: AgendaSettings;
  backend: StorageBackendKind;
}> {
  const nextEvents = applyAgendaImport(currentEvents, incomingEvents, mode);
  const nextSettings = incomingSettings
    ? sanitizeSettings({ ...currentSettings, ...incomingSettings })
    : currentSettings;
  const backend = await persistAgendaWorkspace(nextEvents, nextSettings, true);
  return { events: nextEvents, settings: nextSettings, backend };
}

export async function resetSeedAgendaInStore(
  currentSettings: AgendaSettings,
  locale: Locale,
  anchorDate: Date = new Date()
): Promise<{ events: AgendaEvent[]; backend: StorageBackendKind }> {
  const seededEvents = buildSeedEvents(anchorDate, locale);
  const backend = await persistAgendaWorkspace(seededEvents, currentSettings, true);
  return { events: seededEvents, backend };
}

export async function clearAgendaInStore(
  currentSettings: AgendaSettings
): Promise<{ events: AgendaEvent[]; backend: StorageBackendKind }> {
  const backend = await persistAgendaWorkspace([], currentSettings, true);
  return { events: [], backend };
}
