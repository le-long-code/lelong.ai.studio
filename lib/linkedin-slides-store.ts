import type { Locale } from './i18n';
import {
  buildArchitectureSeedDeck,
  sanitizeDeck,
  type LinkedInDeck,
} from './linkedin-slides';

export type SlidesStorageBackendKind = 'indexeddb' | 'localstorage' | 'memory';

export interface SlidesWorkspaceSnapshot {
  backend: SlidesStorageBackendKind;
  decks: LinkedInDeck[];
  activeDeckId: string;
  seeded: boolean;
}

export interface KeyValueLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const DB_NAME = 'lelong-linkedin-slides-db';
const DB_VERSION = 1;
const DECKS_STORE = 'decks';
const META_STORE = 'meta';

const LS_DECKS_KEY = 'lelong-linkedin-slides-decks-v1';
const LS_ACTIVE_ID_KEY = 'lelong-linkedin-slides-active-v1';
const LS_SEEDED_KEY = 'lelong-linkedin-slides-seeded-v1';

const memoryMap = new Map<string, string>();
const memoryKv: KeyValueLike = {
  getItem: (key) => memoryMap.get(key) ?? null,
  setItem: (key, value) => {
    memoryMap.set(key, value);
  },
  removeItem: (key) => {
    memoryMap.delete(key);
  },
};

function getSafeLocalStorage(): { storage: KeyValueLike; kind: 'localstorage' | 'memory' } {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = '__linkedin_slides_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return { storage: window.localStorage, kind: 'localstorage' };
    }
  } catch {
    // Incognito or restricted storage
  }
  return { storage: memoryKv, kind: 'memory' };
}

function openSlidesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DECKS_STORE)) {
        db.createObjectStore(DECKS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

function readAllDecksIdb(db: IDBDatabase): Promise<LinkedInDeck[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DECKS_STORE, 'readonly');
    const store = tx.objectStore(DECKS_STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as LinkedInDeck[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('Failed to read decks'));
  });
}

function readMetaIdb<T>(db: IDBDatabase, key: string): Promise<T | null> {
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

function writeSnapshotIdb(
  db: IDBDatabase,
  decks: LinkedInDeck[],
  activeDeckId: string,
  seeded: boolean
): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction([DECKS_STORE, META_STORE], 'readwrite');
    const decksStore = tx.objectStore(DECKS_STORE);
    const metaStore = tx.objectStore(META_STORE);

    decksStore.clear();
    for (const deck of decks) {
      decksStore.put(deck);
    }
    metaStore.put({ key: 'activeDeckId', value: activeDeckId });
    metaStore.put({ key: 'seeded', value: seeded });

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to write IndexedDB'));
  });
}

export function loadSlidesFromKeyValue(
  kv: KeyValueLike,
  kind: SlidesStorageBackendKind,
  locale: Locale
): SlidesWorkspaceSnapshot {
  const seededRaw = kv.getItem(LS_SEEDED_KEY);
  const decksRaw = kv.getItem(LS_DECKS_KEY);
  const activeRaw = kv.getItem(LS_ACTIVE_ID_KEY);

  if (!seededRaw && !decksRaw) {
    const seedDeck = buildArchitectureSeedDeck(locale);
    saveSlidesToKeyValue(kv, [seedDeck], seedDeck.id, true);
    return {
      backend: kind,
      decks: [seedDeck],
      activeDeckId: seedDeck.id,
      seeded: true,
    };
  }

  let decks: LinkedInDeck[] = [];
  if (decksRaw) {
    try {
      const parsed = JSON.parse(decksRaw);
      if (Array.isArray(parsed)) {
        decks = parsed.map((d) => sanitizeDeck(d, locale));
      }
    } catch {
      decks = [];
    }
  }

  const activeDeckId =
    activeRaw && decks.some((d) => d.id === activeRaw)
      ? activeRaw
      : (decks[0]?.id ?? '');

  return {
    backend: kind,
    decks,
    activeDeckId,
    seeded: seededRaw === '1',
  };
}

export function saveSlidesToKeyValue(
  kv: KeyValueLike,
  decks: LinkedInDeck[],
  activeDeckId: string,
  seeded = true
): void {
  kv.setItem(LS_DECKS_KEY, JSON.stringify(decks));
  kv.setItem(LS_ACTIVE_ID_KEY, activeDeckId);
  kv.setItem(LS_SEEDED_KEY, seeded ? '1' : '0');
}

export async function loadLinkedInSlidesWorkspace(
  locale: Locale
): Promise<SlidesWorkspaceSnapshot> {
  try {
    const db = await openSlidesDb();
    try {
      const [rawDecks, rawActiveId, rawSeeded] = await Promise.all([
        readAllDecksIdb(db),
        readMetaIdb<string>(db, 'activeDeckId'),
        readMetaIdb<boolean>(db, 'seeded'),
      ]);

      if (rawSeeded === null && rawDecks.length === 0) {
        const seedDeck = buildArchitectureSeedDeck(locale);
        await writeSnapshotIdb(db, [seedDeck], seedDeck.id, true);
        return {
          backend: 'indexeddb',
          decks: [seedDeck],
          activeDeckId: seedDeck.id,
          seeded: true,
        };
      }

      const decks = rawDecks.map((d) => sanitizeDeck(d, locale));
      const activeDeckId =
        rawActiveId && decks.some((d) => d.id === rawActiveId)
          ? rawActiveId
          : (decks[0]?.id ?? '');

      return {
        backend: 'indexeddb',
        decks,
        activeDeckId,
        seeded: Boolean(rawSeeded),
      };
    } finally {
      db.close();
    }
  } catch {
    const { storage, kind } = getSafeLocalStorage();
    return loadSlidesFromKeyValue(storage, kind, locale);
  }
}

export async function persistLinkedInSlidesWorkspace(
  decks: LinkedInDeck[],
  activeDeckId: string,
  seeded = true
): Promise<SlidesStorageBackendKind> {
  try {
    const db = await openSlidesDb();
    try {
      await writeSnapshotIdb(db, decks, activeDeckId, seeded);
      return 'indexeddb';
    } finally {
      db.close();
    }
  } catch {
    const { storage, kind } = getSafeLocalStorage();
    saveSlidesToKeyValue(storage, decks, activeDeckId, seeded);
    return kind;
  }
}
