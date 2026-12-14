import {
  clampClipTrims,
  DEFAULT_CROSSFADE_SEC,
  type AspectRatioPreset,
  type AudioOverlayTrack,
  type ExportResolution,
  type VideoClipItem,
  type VideoProject,
} from './video-builder';

export const VIDEO_BUILDER_DB_NAME = 'lelong-video-builder-db';
export const VIDEO_BUILDER_DB_VERSION = 1;
export const VIDEO_PROJECTS_STORE = 'projects';
export const VIDEO_MEDIA_BLOBS_STORE = 'mediaBlobs';

export interface StoredMediaBlobRecord {
  blobId: string;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  name?: string;
  updatedAt: string;
}

export type MediaBlobMetadata = Omit<StoredMediaBlobRecord, 'blob'>;

export interface StorageQuotaEstimate {
  supported: boolean;
  usageBytes: number;
  quotaBytes: number;
  usageRatio: number;
  mediaBlobCount: number;
  mediaBytes: number;
}

export interface PurgeBlobsResult {
  removedBlobIds: string[];
  retainedCount: number;
  freedBytes: number;
}

export interface ObjectUrlApi {
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
}

const memoryProjects = new Map<string, VideoProject>();
const memoryBlobs = new Map<string, StoredMediaBlobRecord>();
const isFinitePos = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
const clampRange = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

export function resetMemoryStoreForTests(): void {
  memoryProjects.clear();
  memoryBlobs.clear();
}

export function createEmptyVideoProject(overrides: Partial<VideoProject> = {}): VideoProject {
  return {
    id: overrides.id?.trim() || `proj-${Date.now()}`,
    title: overrides.title ?? 'Untitled Video',
    description: overrides.description ?? '',
    tags: overrides.tags ? [...overrides.tags] : [],
    aspectRatio: overrides.aspectRatio === '9:16' ? '9:16' : '16:9',
    resolution: overrides.resolution === '720p' ? '720p' : '1080p',
    crossfadeEnabled: Boolean(overrides.crossfadeEnabled),
    crossfadeDurationSec: clampRange(overrides.crossfadeDurationSec, 0, 1.5, DEFAULT_CROSSFADE_SEC),
    clips: overrides.clips ? [...overrides.clips] : [],
    audioTrack: overrides.audioTrack ?? null,
    updatedAt: overrides.updatedAt ?? new Date().toISOString(),
  };
}

export function sanitizeVideoClip(raw: unknown): VideoClipItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === 'string' ? r.id.trim() : '';
  const blobId = typeof r.blobId === 'string' ? r.blobId.trim() : '';
  const duration = isFinitePos(r.duration) ? r.duration : 0;
  if (!id || !blobId || duration <= 0) return null;

  const { trimStart, trimEnd } = clampClipTrims(
    duration,
    typeof r.trimStart === 'number' ? r.trimStart : 0,
    typeof r.trimEnd === 'number' ? r.trimEnd : duration
  );
  return {
    id,
    blobId,
    duration,
    trimStart,
    trimEnd,
    muted: r.muted === true,
    label: typeof r.label === 'string' && r.label.trim() ? r.label.trim() : 'Clip',
    thumbnailDataUrl: typeof r.thumbnailDataUrl === 'string' ? r.thumbnailDataUrl : '',
    width: isFinitePos(r.width) ? Math.round(r.width) : 1920,
    height: isFinitePos(r.height) ? Math.round(r.height) : 1080,
    hasAudio: typeof r.hasAudio === 'boolean' ? r.hasAudio : true,
    fps: isFinitePos(r.fps) ? r.fps : undefined,
    fileSizeBytes: typeof r.fileSizeBytes === 'number' && Number.isFinite(r.fileSizeBytes) && r.fileSizeBytes >= 0 ? Math.round(r.fileSizeBytes) : undefined,
  };
}

export function sanitizeAudioOverlayTrack(raw: unknown): AudioOverlayTrack | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const blobId = typeof r.blobId === 'string' ? r.blobId.trim() : '';
  if (!blobId) return null;
  const ext = r.fileExtension;
  const fileExtension = ext === 'mp3' || ext === 'wav' || ext === 'm4a' || ext === 'ogg' ? ext : undefined;
  return {
    blobId,
    label: typeof r.label === 'string' && r.label.trim() ? r.label.trim() : 'Audio Track',
    duration: isFinitePos(r.duration) ? r.duration : 0,
    volume: clampRange(r.volume, 0, 2, 0.8),
    clipVolume: clampRange(r.clipVolume, 0, 2, 0.5),
    fadeOutSec: typeof r.fadeOutSec === 'number' && Number.isFinite(r.fadeOutSec) ? Math.max(0, r.fadeOutSec) : 1,
    loop: r.loop === true,
    fileExtension,
  };
}

export function sanitizeVideoProject(raw: unknown): VideoProject {
  if (!raw || typeof raw !== 'object') return createEmptyVideoProject();
  const r = raw as Record<string, unknown>;
  const aspectRatio: AspectRatioPreset = r.aspectRatio === '9:16' ? '9:16' : '16:9';
  const resolution: ExportResolution = r.resolution === '720p' ? '720p' : '1080p';
  return {
    id: typeof r.id === 'string' && r.id.trim() ? r.id.trim() : `proj-${Date.now()}`,
    title: typeof r.title === 'string' && r.title.trim() ? r.title : 'Untitled Video',
    description: typeof r.description === 'string' ? r.description : '',
    tags: Array.isArray(r.tags) ? r.tags.filter((t): t is string => typeof t === 'string').map((t) => t.trim()).filter(Boolean) : [],
    aspectRatio,
    resolution,
    crossfadeEnabled: r.crossfadeEnabled === true,
    crossfadeDurationSec: clampRange(r.crossfadeDurationSec, 0, 1.5, DEFAULT_CROSSFADE_SEC),
    clips: Array.isArray(r.clips) ? r.clips.map(sanitizeVideoClip).filter((c): c is VideoClipItem => c !== null) : [],
    audioTrack: sanitizeAudioOverlayTrack(r.audioTrack),
    updatedAt: typeof r.updatedAt === 'string' && r.updatedAt.trim() ? r.updatedAt : new Date().toISOString(),
  };
}

export function collectReferencedBlobIds(projects: readonly VideoProject[], extraBlobIds: Iterable<string> = []): Set<string> {
  const active = new Set<string>();
  for (const project of projects) {
    for (const clip of project.clips) if (clip.blobId) active.add(clip.blobId);
    if (project.audioTrack?.blobId) active.add(project.audioTrack.blobId);
  }
  for (const id of extraBlobIds) if (id) active.add(id);
  return active;
}

export function findOrphanBlobIds(storedBlobIds: Iterable<string>, projects: readonly VideoProject[], extraBlobIds: Iterable<string> = []): string[] {
  const referenced = collectReferencedBlobIds(projects, extraBlobIds);
  return Array.from(storedBlobIds).filter((id) => Boolean(id) && !referenced.has(id));
}

export class ObjectUrlRegistry {
  private readonly registry = new Map<string, string>();
  constructor(private readonly api: ObjectUrlApi = globalThis.URL) {}

  get(blobId: string): string | undefined { return this.registry.get(blobId); }
  has(blobId: string): boolean { return this.registry.has(blobId); }
  size(): number { return this.registry.size; }
  keys(): string[] { return Array.from(this.registry.keys()); }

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
      if (!activeSet.has(blobId) && this.revoke(blobId)) revoked.push(blobId);
    }
    return revoked;
  }

  revokeAll(): number {
    const count = this.registry.size;
    for (const url of this.registry.values()) this.api.revokeObjectURL(url);
    this.registry.clear();
    return count;
  }
}

function openVideoBuilderDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(VIDEO_BUILDER_DB_NAME, VIDEO_BUILDER_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(VIDEO_PROJECTS_STORE)) db.createObjectStore(VIDEO_PROJECTS_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(VIDEO_MEDIA_BLOBS_STORE)) db.createObjectStore(VIDEO_MEDIA_BLOBS_STORE, { keyPath: 'blobId' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open Video Builder IndexedDB'));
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
    db = await openVideoBuilderDb();
    const tx = db.transaction(storeName, mode);
    const res = action(tx.objectStore(storeName));
    const value = res instanceof Promise ? await res : await new Promise<T>((resolve, reject) => {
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

export async function saveVideoProject(project: VideoProject): Promise<VideoProject> {
  const clean = sanitizeVideoProject({ ...project, updatedAt: new Date().toISOString() });
  memoryProjects.set(clean.id, clean);
  await withStore(VIDEO_PROJECTS_STORE, 'readwrite', (s) => s.put(clean), () => clean.id);
  return clean;
}

export async function loadVideoProject(projectId: string): Promise<VideoProject | null> {
  const res = await withStore<unknown>(VIDEO_PROJECTS_STORE, 'readonly', (s) => s.get(projectId), () => memoryProjects.get(projectId) ?? null);
  return res ? sanitizeVideoProject(res) : null;
}

export async function listVideoProjects(): Promise<VideoProject[]> {
  const rows = await withStore<unknown[]>(VIDEO_PROJECTS_STORE, 'readonly', (s) => s.getAll(), () => Array.from(memoryProjects.values()));
  return rows.map(sanitizeVideoProject).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function deleteVideoProject(projectId: string): Promise<void> {
  memoryProjects.delete(projectId);
  await withStore(VIDEO_PROJECTS_STORE, 'readwrite', (s) => s.delete(projectId), () => undefined);
}

export async function saveMediaBlob(blobId: string, blob: Blob, name?: string): Promise<StoredMediaBlobRecord> {
  const record: StoredMediaBlobRecord = {
    blobId,
    blob,
    mimeType: blob.type || 'application/octet-stream',
    sizeBytes: blob.size,
    name: name || (typeof File !== 'undefined' && blob instanceof File ? blob.name : undefined),
    updatedAt: new Date().toISOString(),
  };
  memoryBlobs.set(blobId, record);
  await withStore(VIDEO_MEDIA_BLOBS_STORE, 'readwrite', (s) => s.put(record), () => record.blobId);
  return record;
}

export async function loadMediaBlob(blobId: string): Promise<Blob | null> {
  const record = await withStore<StoredMediaBlobRecord | undefined>(VIDEO_MEDIA_BLOBS_STORE, 'readonly', (s) => s.get(blobId), () => memoryBlobs.get(blobId));
  return record?.blob ?? null;
}

export async function deleteMediaBlob(blobId: string): Promise<void> {
  memoryBlobs.delete(blobId);
  await withStore(VIDEO_MEDIA_BLOBS_STORE, 'readwrite', (s) => s.delete(blobId), () => undefined);
}

export async function listMediaBlobMeta(): Promise<MediaBlobMetadata[]> {
  return withStore<MediaBlobMetadata[]>(
    VIDEO_MEDIA_BLOBS_STORE,
    'readonly',
    (store) => new Promise((resolve, reject) => {
      const items: MediaBlobMetadata[] = [];
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return resolve(items);
        const { blobId, mimeType, sizeBytes, name, updatedAt } = cursor.value as StoredMediaBlobRecord;
        items.push({ blobId, mimeType, sizeBytes, name, updatedAt });
        cursor.continue();
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to scan media blob metadata'));
    }),
    () => Array.from(memoryBlobs.values()).map(({ blobId, mimeType, sizeBytes, name, updatedAt }) => ({ blobId, mimeType, sizeBytes, name, updatedAt }))
  );
}

export async function purgeUnusedBlobs(extraActiveBlobIds: Iterable<string> = []): Promise<PurgeBlobsResult> {
  const [projects, blobMeta] = await Promise.all([listVideoProjects(), listMediaBlobMeta()]);
  const orphanIds = findOrphanBlobIds(blobMeta.map((b) => b.blobId), projects, extraActiveBlobIds);
  const orphanSet = new Set(orphanIds);
  const freedBytes = blobMeta.filter((b) => orphanSet.has(b.blobId)).reduce((sum, b) => sum + b.sizeBytes, 0);
  for (const orphanId of orphanIds) await deleteMediaBlob(orphanId);
  return { removedBlobIds: orphanIds, retainedCount: Math.max(0, blobMeta.length - orphanIds.length), freedBytes };
}

export async function estimateStorageQuota(): Promise<StorageQuotaEstimate> {
  const blobMeta = await listMediaBlobMeta();
  const mediaBytes = blobMeta.reduce((sum, item) => sum + item.sizeBytes, 0);
  const estimateFn = typeof navigator !== 'undefined' ? navigator.storage?.estimate : undefined;
  if (typeof estimateFn !== 'function') {
    return { supported: false, usageBytes: mediaBytes, quotaBytes: 0, usageRatio: 0, mediaBlobCount: blobMeta.length, mediaBytes };
  }
  try {
    const estimate = await estimateFn.call(navigator.storage);
    const usageBytes = typeof estimate.usage === 'number' ? estimate.usage : mediaBytes;
    const quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : 0;
    return { supported: true, usageBytes, quotaBytes, usageRatio: quotaBytes > 0 ? Math.min(1, usageBytes / quotaBytes) : 0, mediaBlobCount: blobMeta.length, mediaBytes };
  } catch {
    return { supported: false, usageBytes: mediaBytes, quotaBytes: 0, usageRatio: 0, mediaBlobCount: blobMeta.length, mediaBytes };
  }
}
