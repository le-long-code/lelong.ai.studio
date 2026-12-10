import type { CmsBundleV1, CmsDraftEntry } from './cms-bundle';
import {
  inferTemplateTypeFromPath,
  isValidCmsPath,
  isValidSlug,
  parseAndValidateCmsDocument,
  serializeCmsDocument,
  type CmsBaseFrontmatter,
  type CmsPageSectionFrontmatter,
} from './cms-schema';
import type { Locale } from './i18n';

export const CMS_DRAFT_DB_NAME = 'lelong-cms-drafts';
export const CMS_DRAFT_DB_VERSION = 1;
export const CMS_DRAFT_STORE_NAME = 'draft-state';
export const CMS_DRAFT_RECORD_KEY = 'singleton';
export const CMS_PREVIEW_STORAGE_KEY = 'lelong-cms-preview';

export type CmsFileDiffStatus = 'clean' | 'modified' | 'created' | 'deleted';

export interface CmsDraftState {
  baseSnapshotHash: string | null;
  previewEnabled: boolean;
  drafts: Record<string, CmsDraftEntry>;
}

export interface CmsDraftStats {
  total: number;
  created: number;
  modified: number;
  deleted: number;
}

export function createEmptyDraftState(
  baseSnapshotHash: string | null = null
): CmsDraftState {
  return {
    baseSnapshotHash,
    previewEnabled: false,
    drafts: {},
  };
}

export function mergeBaselineWithDrafts(
  baselineFiles: Record<string, string>,
  drafts: Record<string, CmsDraftEntry>
): Record<string, string> {
  const merged: Record<string, string> = { ...baselineFiles };

  for (const [filePath, entry] of Object.entries(drafts)) {
    if (!isValidCmsPath(filePath)) continue;
    if (entry.deleted) {
      delete merged[filePath];
    } else {
      merged[filePath] = entry.content;
    }
  }

  return merged;
}

export function getFileDiffStatus(
  filePath: string,
  baselineFiles: Record<string, string>,
  drafts: Record<string, CmsDraftEntry>
): CmsFileDiffStatus {
  const entry = drafts[filePath];
  const existsInBaseline = baselineFiles[filePath] !== undefined;

  if (!entry) {
    return 'clean';
  }
  if (entry.deleted) {
    return existsInBaseline ? 'deleted' : 'clean';
  }
  if (!existsInBaseline) {
    return 'created';
  }
  if (entry.content !== baselineFiles[filePath]) {
    return 'modified';
  }
  return 'clean';
}

export function computeDraftStatuses(
  baselineFiles: Record<string, string>,
  drafts: Record<string, CmsDraftEntry>
): Record<string, CmsFileDiffStatus> {
  const allPaths = new Set([
    ...Object.keys(baselineFiles),
    ...Object.keys(drafts),
  ]);
  const statuses: Record<string, CmsFileDiffStatus> = {};

  for (const filePath of Array.from(allPaths).sort()) {
    statuses[filePath] = getFileDiffStatus(filePath, baselineFiles, drafts);
  }

  return statuses;
}

export function countDirtyDrafts(
  baselineFiles: Record<string, string>,
  drafts: Record<string, CmsDraftEntry>
): CmsDraftStats {
  const statuses = computeDraftStatuses(baselineFiles, drafts);
  let created = 0;
  let modified = 0;
  let deleted = 0;

  for (const status of Object.values(statuses)) {
    if (status === 'created') created += 1;
    else if (status === 'modified') modified += 1;
    else if (status === 'deleted') deleted += 1;
  }

  return {
    total: created + modified + deleted,
    created,
    modified,
    deleted,
  };
}

export function applyDraftChange(
  state: CmsDraftState,
  filePath: string,
  content: string,
  baselineFiles: Record<string, string>,
  updatedAt: string = new Date().toISOString()
): CmsDraftState {
  if (!isValidCmsPath(filePath)) {
    throw new Error(`Invalid CMS path: "${filePath}".`);
  }

  const nextDrafts = { ...state.drafts };
  if (baselineFiles[filePath] === content) {
    delete nextDrafts[filePath];
  } else {
    nextDrafts[filePath] = {
      content,
      deleted: false,
      updatedAt,
    };
  }

  return {
    ...state,
    drafts: nextDrafts,
  };
}

export function markDraftDeleted(
  state: CmsDraftState,
  filePath: string,
  baselineFiles: Record<string, string>,
  updatedAt: string = new Date().toISOString()
): CmsDraftState {
  if (!isValidCmsPath(filePath)) {
    throw new Error(`Invalid CMS path: "${filePath}".`);
  }

  const nextDrafts = { ...state.drafts };
  if (baselineFiles[filePath] === undefined) {
    delete nextDrafts[filePath];
  } else {
    nextDrafts[filePath] = {
      content: baselineFiles[filePath],
      deleted: true,
      updatedAt,
    };
  }

  return {
    ...state,
    drafts: nextDrafts,
  };
}

export function revertDraftPath(
  state: CmsDraftState,
  filePath: string
): CmsDraftState {
  const nextDrafts = { ...state.drafts };
  delete nextDrafts[filePath];
  return {
    ...state,
    drafts: nextDrafts,
  };
}

export function importBundleIntoDraftState(
  currentState: CmsDraftState,
  bundle: CmsBundleV1,
  baselineFiles: Record<string, string>,
  updatedAt: string = new Date().toISOString()
): CmsDraftState {
  let nextState: CmsDraftState = {
    baseSnapshotHash:
      currentState.baseSnapshotHash ?? bundle.baseSnapshotHash ?? null,
    previewEnabled: true,
    drafts: {},
  };

  for (const change of bundle.changes) {
    if (change.action === 'delete') {
      nextState = markDraftDeleted(
        nextState,
        change.path,
        baselineFiles,
        updatedAt
      );
    } else {
      nextState = applyDraftChange(
        nextState,
        change.path,
        change.content,
        baselineFiles,
        updatedAt
      );
    }
  }

  return nextState;
}

export function createNewBilingualPairFiles(params: {
  templateType: 'tutorial' | 'project';
  id: string;
  enSlug?: string;
  frSlug?: string;
}): {
  enPath: string;
  enContent: string;
  frPath: string;
  frContent: string;
} {
  const id = params.id.trim().toLowerCase();
  const enSlug = (params.enSlug ?? id).trim().toLowerCase();
  const frSlug = (params.frSlug ?? id).trim().toLowerCase();

  if (!isValidSlug(id)) {
    throw new Error('Document ID must be lowercase kebab-case (e.g. edge-caching).');
  }
  if (!isValidSlug(enSlug) || !isValidSlug(frSlug)) {
    throw new Error('Slugs must be lowercase kebab-case (a-z, 0-9, hyphens).');
  }

  const today = new Date().toISOString().slice(0, 7);

  if (params.templateType === 'tutorial') {
    const enPath = `content/tutorials/${id}/en.md`;
    const frPath = `content/tutorials/${id}/fr.md`;

    const enContent = serializeCmsDocument(
      {
        id,
        locale: 'en',
        slug: enSlug,
        alternateSlug: frSlug,
        title: `New Guide: ${id}`,
        description: 'Step-by-step engineering guide and production checklist.',
        category: 'Architecture',
        readTime: '5 min read',
        updatedAt: today,
        published: true,
        tags: ['Architecture', 'Next.js'],
      },
      '## 01. Overview\n\nDescribe the engineering context and architecture decisions here.\n\n## 02. Verification Checklist\n\n- Keep private keys on the server\n- Validate inputs and render outputs safely\n'
    );

    const frContent = serializeCmsDocument(
      {
        id,
        locale: 'fr',
        slug: frSlug,
        alternateSlug: enSlug,
        title: `Nouveau guide : ${id}`,
        description: 'Guide technique pas à pas et checklist de mise en production.',
        category: 'Architecture',
        readTime: '5 min de lecture',
        updatedAt: today,
        published: true,
        tags: ['Architecture', 'Next.js'],
      },
      '## 01. Vue d’ensemble\n\nDécrivez ici le contexte technique et les choix d’architecture.\n\n## 02. Checklist de vérification\n\n- Conserver les secrets côté serveur\n- Valider les entrées et sécuriser le rendu\n'
    );

    return { enPath, enContent, frPath, frContent };
  }

  const enPath = `content/projects/${id}/en.md`;
  const frPath = `content/projects/${id}/fr.md`;

  const enContent = serializeCmsDocument(
    {
      id,
      locale: 'en',
      slug: enSlug,
      alternateSlug: frSlug,
      title: `New Case Study: ${id}`,
      subtitle: 'Engineering case study subtitle summarizing architecture and impact',
      category: 'ai-studio',
      categoryLabel: 'AI Studio',
      year: String(new Date().getFullYear()),
      role: 'Principal Architect & Engineer',
      clientOrContext: 'Production Platform',
      thumbnail: '/images/projects/fraise-ai-network.svg',
      thumbnailAlt: 'Architecture preview diagram for the engineering platform',
      sceneSetting: 'indoor',
      mediaCaption: 'System architecture overview',
      summary:
        'Concise summary of the system built, technical challenges solved, and measurable delivery outcome.',
      stack: ['Next.js', 'TypeScript', 'Playwright'],
      architecture: [
        'Modular TypeScript domain core separated from UI presentation layers.',
        'Automated test suite and strict schema validation.',
      ],
      decisions: [
        {
          title: 'Modular verification boundaries',
          rationale:
            'Keeps domain invariants fast to test independently of framework routing.',
        },
      ],
      metrics: [
        { label: 'Delivery Cadence', value: 'Verified CI' },
        { label: 'Test Coverage', value: 'Core Flows' },
      ],
      published: true,
    },
    '## 01. Overview\n\nExplain the product vision and architectural scope.\n\n## 02. The Problem\n\nDescribe the constraints and bottlenecks solved by this build.\n'
  );

  const frContent = serializeCmsDocument(
    {
      id,
      locale: 'fr',
      slug: frSlug,
      alternateSlug: enSlug,
      title: `Nouvelle étude de cas : ${id}`,
      subtitle: 'Sous-titre synthétisant l’architecture et l’impact du projet',
      category: 'ai-studio',
      categoryLabel: 'AI Studio',
      year: String(new Date().getFullYear()),
      role: 'Architecte Principal & Ingénieur',
      clientOrContext: 'Plateforme en production',
      thumbnail: '/images/projects/fraise-ai-network.svg',
      thumbnailAlt: 'Aperçu architectural de la plateforme technique',
      sceneSetting: 'indoor',
      mediaCaption: 'Vue d’ensemble de l’architecture système',
      summary:
        'Résumé concis du système conçu, des contraintes techniques résolues et des résultats mesurables.',
      stack: ['Next.js', 'TypeScript', 'Playwright'],
      architecture: [
        'Cœur métier TypeScript modulaire séparé des composants d’interface.',
        'Suite de tests automatisés et validation stricte des schémas.',
      ],
      decisions: [
        {
          title: 'Séparation modulaire des règles métier',
          rationale:
            'Permet de tester les invariants rapidement indépendamment du routage.',
        },
      ],
      metrics: [
        { label: 'Cadence de livraison', value: 'CI vérifiée' },
        { label: 'Couverture tests', value: 'Flux clés' },
      ],
      published: true,
    },
    '## 01. Vue d’ensemble\n\nPrésentez le contexte produit et le périmètre architectural.\n\n## 02. Problématique adressée\n\nDécrivez les contraintes et verrous techniques levés.\n'
  );

  return { enPath, enContent, frPath, frContent };
}

export function getLiveHrefForCmsPath(
  filePath: string,
  rawContent?: string
): string | null {
  const templateType = inferTemplateTypeFromPath(filePath);
  if (!templateType || !rawContent) {
    return null;
  }

  const parsed = parseAndValidateCmsDocument(rawContent, templateType, {
    path: filePath,
  });
  if (!parsed.ok) {
    return null;
  }

  const doc = parsed.document;
  if (templateType === 'page-section') {
    const fm = doc.frontmatter as CmsPageSectionFrontmatter;
    if (fm.page !== 'home') return null;
    const base = fm.locale === 'fr' ? '/fr' : '/';
    if (fm.section === 'projects-intro') return `${base}#projects`;
    if (fm.section === 'skills-intro') return `${base}#skills`;
    if (fm.section === 'experience-intro') return `${base}#experience`;
    if (fm.section === 'contact-intro') return `${base}#contact`;
    return base;
  }

  const fm = doc.frontmatter as CmsBaseFrontmatter;
  const locale: Locale = fm.locale;

  if (templateType === 'tutorial') {
    return locale === 'fr' ? `/tutoriels/${fm.slug}` : `/tutorials/${fm.slug}`;
  }
  if (templateType === 'project') {
    return locale === 'fr' ? `/fr/projets/${fm.slug}` : `/projects/${fm.slug}`;
  }
  if (templateType === 'legal') {
    if (fm.id === 'privacy') {
      return locale === 'fr' ? '/confidentialite' : '/privacy';
    }
    if (fm.id === 'legal-notice') {
      return locale === 'fr' ? '/mentions-legales' : '/legal-notice';
    }
  }

  return null;
}

// Browser IndexedDB persistence + lightweight localStorage preview flag
let fallbackMemoryState: CmsDraftState | null = null;

function sanitizeDraftState(raw: unknown): CmsDraftState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyDraftState();
  }
  const obj = raw as Record<string, unknown>;
  const baseSnapshotHash =
    typeof obj.baseSnapshotHash === 'string' ? obj.baseSnapshotHash : null;
  const previewEnabled = obj.previewEnabled === true;
  const drafts: Record<string, CmsDraftEntry> = {};

  if (obj.drafts && typeof obj.drafts === 'object' && !Array.isArray(obj.drafts)) {
    for (const [filePath, entry] of Object.entries(
      obj.drafts as Record<string, unknown>
    )) {
      if (!isValidCmsPath(filePath) || !entry || typeof entry !== 'object') {
        continue;
      }
      const rec = entry as Record<string, unknown>;
      if (typeof rec.content !== 'string') continue;
      drafts[filePath] = {
        content: rec.content,
        deleted: rec.deleted === true,
        updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : undefined,
      };
    }
  }

  return {
    baseSnapshotHash,
    previewEnabled,
    drafts,
  };
}

function openDraftDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = indexedDB.open(CMS_DRAFT_DB_NAME, CMS_DRAFT_DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(CMS_DRAFT_STORE_NAME)) {
        db.createObjectStore(CMS_DRAFT_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export function syncPreviewFlagToLocalStorage(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      window.localStorage.setItem(CMS_PREVIEW_STORAGE_KEY, 'true');
    } else {
      window.localStorage.removeItem(CMS_PREVIEW_STORAGE_KEY);
    }
  } catch {
    // Ignore restricted storage frames
  }
}

export function readPreviewFlagFromLocalStorage(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(CMS_PREVIEW_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function notifyCmsPreviewListeners(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new Event('lelong-cms-preview-change'));
  } catch {
    // Ignore dispatch errors
  }
}

export async function loadCmsDraftState(): Promise<CmsDraftState> {
  if (typeof indexedDB === 'undefined') {
    return fallbackMemoryState ?? createEmptyDraftState();
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openDraftDatabase();
    return await new Promise<CmsDraftState>((resolve, reject) => {
      const tx = db!.transaction(CMS_DRAFT_STORE_NAME, 'readonly');
      const store = tx.objectStore(CMS_DRAFT_STORE_NAME);
      const req = store.get(CMS_DRAFT_RECORD_KEY);
      req.onsuccess = () => resolve(sanitizeDraftState(req.result));
      req.onerror = () =>
        reject(req.error ?? new Error('Failed to read draft state'));
    });
  } catch {
    return fallbackMemoryState ?? createEmptyDraftState();
  } finally {
    db?.close();
  }
}

export async function saveCmsDraftState(state: CmsDraftState): Promise<void> {
  const cleanState = sanitizeDraftState(state);
  fallbackMemoryState = cleanState;
  syncPreviewFlagToLocalStorage(cleanState.previewEnabled);

  if (typeof indexedDB === 'undefined') {
    notifyCmsPreviewListeners();
    return;
  }

  let db: IDBDatabase | null = null;
  try {
    db = await openDraftDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(CMS_DRAFT_STORE_NAME, 'readwrite');
      const store = tx.objectStore(CMS_DRAFT_STORE_NAME);
      store.put(cleanState, CMS_DRAFT_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Failed to write draft state'));
    });
  } catch {
    // fallbackMemoryState retains state for the current session if IndexedDB is blocked
  } finally {
    db?.close();
    notifyCmsPreviewListeners();
  }
}
