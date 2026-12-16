import type { Locale } from './i18n';
import {
  buildSeedTutoVideoProject,
  sanitizeTutoVideoProject,
  type TutoVideoProject,
} from './tuto-video';

export const TUTO_VIDEO_DB_NAME = 'lelong-tuto-video-db';
export const TUTO_VIDEO_DB_VERSION = 1;
export const TUTO_PROJECTS_STORE = 'projects';
export const TUTO_MEDIA_BLOBS_STORE = 'mediaBlobs';
export const TUTO_META_STORE = 'meta';

const LS_PROJECTS_KEY = 'lelong-tuto-video-projects-v1';
const LS_ACTIVE_ID_KEY = 'lelong-tuto-video-active-v1';
const LS_SEEDED_KEY = 'lelong-tuto-video-seeded-v1';

export type TutoStorageBackendKind = 'indexeddb' | 'localstorage' | 'memory';

export interface TutoWorkspaceSnapshot {
  backend: TutoStorageBackendKind;
  projects: TutoVideoProject[];
  activeProjectId: string;
  seeded: boolean;
}

export interface KeyValueLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StoredTutoMediaBlobRecord {
  blobId: string;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  name?: string;
  updatedAt: string;
}

export type TutoMediaBlobMetadata = Omit<StoredTutoMediaBlobRecord, 'blob'>;

export interface TutoStorageQuotaEstimate {
  supported: boolean;
  usageBytes: number;
  quotaBytes: number;
  usageRatio: number;
  mediaBlobCount: number;
  mediaBytes: number;
}

export interface TutoPurgeBlobsResult {
  removedBlobIds: string[];
  retainedCount: number;
  freedBytes: number;
}

export interface ObjectUrlApi {
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
}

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

const memoryBlobs = new Map<string, StoredTutoMediaBlobRecord>();

export function resetTutoMemoryStoreForTests(): void {
  memoryMap.clear();
  memoryBlobs.clear();
}

function getSafeLocalStorage(): { storage: KeyValueLike; kind: 'localstorage' | 'memory' } {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const probe = '__tuto_video_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return { storage: window.localStorage, kind: 'localstorage' };
    }
  } catch {
    // Restricted storage or incognito mode
  }
  return { storage: memoryKv, kind: 'memory' };
}

function readFallbackProjects(locale: Locale = 'en'): TutoVideoProject[] {
  const { storage } = getSafeLocalStorage();
  const raw = storage.getItem(LS_PROJECTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => sanitizeTutoVideoProject(item, locale))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

function writeFallbackProjects(projects: TutoVideoProject[]): void {
  try {
    const { storage } = getSafeLocalStorage();
    storage.setItem(LS_PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Ignore localStorage quota failures
  }
}

export function collectReferencedTutoBlobIds(
  projects: readonly TutoVideoProject[],
  extraBlobIds: Iterable<string> = []
): Set<string> {
  const active = new Set<string>();
  for (const project of projects) {
    for (const slide of project.slides) {
      if (slide.media?.kind === 'video' && slide.media.blobId.trim()) {
        active.add(slide.media.blobId.trim());
      }
      if (slide.voiceover?.blobId && slide.voiceover.blobId.trim()) {
        active.add(slide.voiceover.blobId.trim());
      }
    }
    if (project.backgroundAudio?.blobId && project.backgroundAudio.blobId.trim()) {
      active.add(project.backgroundAudio.blobId.trim());
    }
  }
  for (const id of extraBlobIds) {
    if (typeof id === 'string' && id.trim()) {
      active.add(id.trim());
    }
  }
  return active;
}

export function findOrphanTutoBlobIds(
  storedBlobIds: Iterable<string>,
  projects: readonly TutoVideoProject[],
  extraBlobIds: Iterable<string> = []
): string[] {
  const referenced = collectReferencedTutoBlobIds(projects, extraBlobIds);
  return Array.from(storedBlobIds).filter((id) => Boolean(id) && !referenced.has(id));
}

export class ObjectUrlRegistry {
  private readonly registry = new Map<string, string>();
  constructor(private readonly api: ObjectUrlApi = globalThis.URL) {}

  get(blobId: string): string | undefined {
    return this.registry.get(blobId);
  }

  has(blobId: string): boolean {
    return this.registry.has(blobId);
  }

  size(): number {
    return this.registry.size;
  }

  keys(): string[] {
    return Array.from(this.registry.keys());
  }

  getOrCreate(blobId: string, blob: Blob): string {
    const existing = this.registry.get(blobId);
    if (existing) return existing;
    const url = this.api.createObjectURL(blob);
    this.registry.set(blobId, url);
    return url;
  }

  replace(blobId: string, blob: Blob): string {
    this.revoke(blobId);
    return this.getOrCreate(blobId, blob);
  }

  revoke(blobId: string): boolean {
    const existing = this.registry.get(blobId);
    if (!existing) return false;
    this.api.revokeObjectURL(existing);
    this.registry.delete(blobId);
    return true;
  }

  reconcile(activeBlobIds: Iterable<string>): string[] {
    const activeSet = new Set(activeBlobIds);
    const revoked: string[] = [];
    for (const blobId of Array.from(this.registry.keys())) {
      if (!activeSet.has(blobId) && this.revoke(blobId)) {
        revoked.push(blobId);
      }
    }
    return revoked;
  }

  revokeAll(): number {
    const count = this.registry.size;
    for (const url of this.registry.values()) {
      this.api.revokeObjectURL(url);
    }
    this.registry.clear();
    return count;
  }
}

function openTutoVideoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(TUTO_VIDEO_DB_NAME, TUTO_VIDEO_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(TUTO_PROJECTS_STORE)) {
        db.createObjectStore(TUTO_PROJECTS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(TUTO_MEDIA_BLOBS_STORE)) {
        db.createObjectStore(TUTO_MEDIA_BLOBS_STORE, { keyPath: 'blobId' });
      }
      if (!db.objectStoreNames.contains(TUTO_META_STORE)) {
        db.createObjectStore(TUTO_META_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open TutoVideo IndexedDB'));
  });
}

async function withStore<T>(
  storeName: string,
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T> | Promise<T>,
  fallback: () => T | Promise<T>
): Promise<T> {
  if (typeof indexedDB === 'undefined') return fallback();
  let db: IDBDatabase | null = null;
  try {
    db = await openTutoVideoDb();
    const tx = db.transaction(storeName, mode);
    const res = action(tx.objectStore(storeName));
    const value =
      res instanceof Promise
        ? await res
        : await new Promise<T>((resolve, reject) => {
            res.onsuccess = () => resolve(res.result);
            res.onerror = () => reject(res.error ?? new Error('IndexedDB request failed'));
          });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
    });
    return value;
  } catch {
    return fallback();
  } finally {
    db?.close();
  }
}

export function loadTutoProjectsFromKeyValue(
  kv: KeyValueLike,
  kind: TutoStorageBackendKind,
  locale: Locale
): TutoWorkspaceSnapshot {
  const seededRaw = kv.getItem(LS_SEEDED_KEY);
  const projectsRaw = kv.getItem(LS_PROJECTS_KEY);
  const activeRaw = kv.getItem(LS_ACTIVE_ID_KEY);

  if (!seededRaw && !projectsRaw) {
    const seed = buildSeedTutoVideoProject(locale);
    saveTutoProjectsToKeyValue(kv, [seed], seed.id, true);
    return {
      backend: kind,
      projects: [seed],
      activeProjectId: seed.id,
      seeded: true,
    };
  }

  let projects: TutoVideoProject[] = [];
  if (projectsRaw) {
    try {
      const parsed = JSON.parse(projectsRaw);
      if (Array.isArray(parsed)) {
        projects = parsed
          .map((p) => sanitizeTutoVideoProject(p, locale))
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      }
    } catch {
      projects = [];
    }
  }

  const activeProjectId =
    activeRaw && projects.some((p) => p.id === activeRaw)
      ? activeRaw
      : (projects[0]?.id ?? '');

  return {
    backend: kind,
    projects,
    activeProjectId,
    seeded: seededRaw === '1',
  };
}

export function saveTutoProjectsToKeyValue(
  kv: KeyValueLike,
  projects: TutoVideoProject[],
  activeProjectId: string,
  seeded = true
): void {
  kv.setItem(LS_PROJECTS_KEY, JSON.stringify(projects));
  kv.setItem(LS_ACTIVE_ID_KEY, activeProjectId);
  kv.setItem(LS_SEEDED_KEY, seeded ? '1' : '0');
}

export async function saveTutoProject(
  project: TutoVideoProject,
  locale: Locale = 'en'
): Promise<TutoVideoProject> {
  const clean = sanitizeTutoVideoProject(
    { ...project, updatedAt: new Date().toISOString() },
    locale
  );

  await withStore(
    TUTO_PROJECTS_STORE,
    'readwrite',
    (s) => s.put(clean),
    () => {
      const existing = readFallbackProjects(locale).filter((p) => p.id !== clean.id);
      writeFallbackProjects([clean, ...existing]);
      return clean.id;
    }
  );
  return clean;
}

export async function loadTutoProject(
  projectId: string,
  locale: Locale = 'en'
): Promise<TutoVideoProject | null> {
  const res = await withStore<unknown>(
    TUTO_PROJECTS_STORE,
    'readonly',
    (s) => s.get(projectId),
    () => readFallbackProjects(locale).find((p) => p.id === projectId) ?? null
  );
  return res ? sanitizeTutoVideoProject(res, locale) : null;
}

export async function listTutoProjects(
  locale: Locale = 'en'
): Promise<TutoVideoProject[]> {
  const rows = await withStore<unknown[]>(
    TUTO_PROJECTS_STORE,
    'readonly',
    (s) => s.getAll(),
    () => readFallbackProjects(locale)
  );
  return rows
    .map((row) => sanitizeTutoVideoProject(row, locale))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function deleteTutoProject(projectId: string): Promise<void> {
  await withStore(
    TUTO_PROJECTS_STORE,
    'readwrite',
    (s) => s.delete(projectId),
    () => {
      const remaining = readFallbackProjects().filter((p) => p.id !== projectId);
      writeFallbackProjects(remaining);
      return undefined;
    }
  );
}

export async function loadTutoVideoWorkspace(
  locale: Locale
): Promise<TutoWorkspaceSnapshot> {
  if (typeof indexedDB === 'undefined') {
    const { storage, kind } = getSafeLocalStorage();
    return loadTutoProjectsFromKeyValue(storage, kind, locale);
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openTutoVideoDb();
    const [rawProjects, rawActiveId, rawSeeded] = await Promise.all([
      new Promise<unknown[]>((resolve, reject) => {
        const tx = db!.transaction(TUTO_PROJECTS_STORE, 'readonly');
        const req = tx.objectStore(TUTO_PROJECTS_STORE).getAll();
        req.onsuccess = () => resolve((req.result as unknown[]) ?? []);
        req.onerror = () => reject(req.error ?? new Error('Failed to read TutoVideo projects'));
      }),
      new Promise<string | null>((resolve, reject) => {
        const tx = db!.transaction(TUTO_META_STORE, 'readonly');
        const req = tx.objectStore(TUTO_META_STORE).get('activeProjectId');
        req.onsuccess = () => {
          const row = req.result as { key: string; value: string } | undefined;
          resolve(row ? row.value : null);
        };
        req.onerror = () => reject(req.error ?? new Error('Failed to read activeProjectId'));
      }),
      new Promise<boolean | null>((resolve, reject) => {
        const tx = db!.transaction(TUTO_META_STORE, 'readonly');
        const req = tx.objectStore(TUTO_META_STORE).get('seeded');
        req.onsuccess = () => {
          const row = req.result as { key: string; value: boolean } | undefined;
          resolve(row ? row.value : null);
        };
        req.onerror = () => reject(req.error ?? new Error('Failed to read seeded flag'));
      }),
    ]);

    if (rawSeeded === null && rawProjects.length === 0) {
      const seed = buildSeedTutoVideoProject(locale);
      await persistTutoVideoWorkspace([seed], seed.id, true);
      return {
        backend: 'indexeddb',
        projects: [seed],
        activeProjectId: seed.id,
        seeded: true,
      };
    }

    const projects = rawProjects
      .map((row) => sanitizeTutoVideoProject(row, locale))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const activeProjectId =
      rawActiveId && projects.some((p) => p.id === rawActiveId)
        ? rawActiveId
        : (projects[0]?.id ?? '');

    return {
      backend: 'indexeddb',
      projects,
      activeProjectId,
      seeded: Boolean(rawSeeded),
    };
  } catch {
    const { storage, kind } = getSafeLocalStorage();
    return loadTutoProjectsFromKeyValue(storage, kind, locale);
  } finally {
    db?.close();
  }
}

export async function persistTutoVideoWorkspace(
  projects: TutoVideoProject[],
  activeProjectId: string,
  seeded = true
): Promise<TutoStorageBackendKind> {
  if (typeof indexedDB === 'undefined') {
    const { storage, kind } = getSafeLocalStorage();
    saveTutoProjectsToKeyValue(storage, projects, activeProjectId, seeded);
    return kind;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openTutoVideoDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction([TUTO_PROJECTS_STORE, TUTO_META_STORE], 'readwrite');
      const projectStore = tx.objectStore(TUTO_PROJECTS_STORE);
      const metaStore = tx.objectStore(TUTO_META_STORE);

      projectStore.clear();
      for (const project of projects) {
        projectStore.put(project);
      }
      metaStore.put({ key: 'activeProjectId', value: activeProjectId });
      metaStore.put({ key: 'seeded', value: seeded });

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to write TutoVideo workspace'));
    });
    return 'indexeddb';
  } catch {
    const { storage, kind } = getSafeLocalStorage();
    saveTutoProjectsToKeyValue(storage, projects, activeProjectId, seeded);
    return kind;
  } finally {
    db?.close();
  }
}

export async function saveTutoMediaBlob(
  blobId: string,
  blob: Blob,
  name?: string
): Promise<StoredTutoMediaBlobRecord> {
  const cleanId = blobId.trim();
  if (!cleanId) {
    throw new Error('Cannot save media blob with an empty blobId.');
  }
  const record: StoredTutoMediaBlobRecord = {
    blobId: cleanId,
    blob,
    mimeType: blob.type || 'application/octet-stream',
    sizeBytes: blob.size,
    name:
      name ||
      (typeof File !== 'undefined' && blob instanceof File ? blob.name : undefined),
    updatedAt: new Date().toISOString(),
  };
  memoryBlobs.set(cleanId, record);
  await withStore(
    TUTO_MEDIA_BLOBS_STORE,
    'readwrite',
    (s) => s.put(record),
    () => record.blobId
  );
  return record;
}

export async function loadTutoMediaBlob(blobId: string): Promise<Blob | null> {
  const cleanId = blobId.trim();
  if (!cleanId) return null;
  const record = await withStore<StoredTutoMediaBlobRecord | undefined>(
    TUTO_MEDIA_BLOBS_STORE,
    'readonly',
    (s) => s.get(cleanId),
    () => memoryBlobs.get(cleanId)
  );
  return record?.blob ?? null;
}

export async function deleteTutoMediaBlob(blobId: string): Promise<void> {
  const cleanId = blobId.trim();
  if (!cleanId) return;
  memoryBlobs.delete(cleanId);
  await withStore(
    TUTO_MEDIA_BLOBS_STORE,
    'readwrite',
    (s) => s.delete(cleanId),
    () => undefined
  );
}

export async function listTutoMediaBlobMeta(): Promise<TutoMediaBlobMetadata[]> {
  return withStore<TutoMediaBlobMetadata[]>(
    TUTO_MEDIA_BLOBS_STORE,
    'readonly',
    (store) =>
      new Promise((resolve, reject) => {
        const items: TutoMediaBlobMetadata[] = [];
        const req = store.openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) {
            resolve(items);
            return;
          }
          const { blobId, mimeType, sizeBytes, name, updatedAt } =
            cursor.value as StoredTutoMediaBlobRecord;
          items.push({ blobId, mimeType, sizeBytes, name, updatedAt });
          cursor.continue();
        };
        req.onerror = () =>
          reject(req.error ?? new Error('Failed to scan TutoVideo media blob metadata'));
      }),
    () =>
      Array.from(memoryBlobs.values()).map(
        ({ blobId, mimeType, sizeBytes, name, updatedAt }) => ({
          blobId,
          mimeType,
          sizeBytes,
          name,
          updatedAt,
        })
      )
  );
}

export async function purgeUnusedTutoBlobs(
  extraActiveBlobIds: Iterable<string> = []
): Promise<TutoPurgeBlobsResult> {
  const [projects, blobMeta] = await Promise.all([
    listTutoProjects(),
    listTutoMediaBlobMeta(),
  ]);
  const orphanIds = findOrphanTutoBlobIds(
    blobMeta.map((b) => b.blobId),
    projects,
    extraActiveBlobIds
  );
  const orphanSet = new Set(orphanIds);
  const freedBytes = blobMeta
    .filter((b) => orphanSet.has(b.blobId))
    .reduce((sum, b) => sum + b.sizeBytes, 0);

  for (const orphanId of orphanIds) {
    await deleteTutoMediaBlob(orphanId);
  }

  return {
    removedBlobIds: orphanIds,
    retainedCount: Math.max(0, blobMeta.length - orphanIds.length),
    freedBytes,
  };
}

export async function estimateTutoStorageQuota(): Promise<TutoStorageQuotaEstimate> {
  const blobMeta = await listTutoMediaBlobMeta();
  const mediaBytes = blobMeta.reduce((sum, item) => sum + item.sizeBytes, 0);
  const estimateFn =
    typeof navigator !== 'undefined' ? navigator.storage?.estimate : undefined;
  if (typeof estimateFn !== 'function') {
    return {
      supported: false,
      usageBytes: mediaBytes,
      quotaBytes: 0,
      usageRatio: 0,
      mediaBlobCount: blobMeta.length,
      mediaBytes,
    };
  }
  try {
    const estimate = await estimateFn.call(navigator.storage);
    const usageBytes =
      typeof estimate.usage === 'number' ? estimate.usage : mediaBytes;
    const quotaBytes =
      typeof estimate.quota === 'number' ? estimate.quota : 0;
    return {
      supported: true,
      usageBytes,
      quotaBytes,
      usageRatio: quotaBytes > 0 ? Math.min(1, usageBytes / quotaBytes) : 0,
      mediaBlobCount: blobMeta.length,
      mediaBytes,
    };
  } catch {
    return {
      supported: false,
      usageBytes: mediaBytes,
      quotaBytes: 0,
      usageRatio: 0,
      mediaBlobCount: blobMeta.length,
      mediaBytes,
    };
  }
}
