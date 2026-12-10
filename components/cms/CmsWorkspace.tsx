'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Columns2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderTree,
  PencilLine,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import ThemeToggle from '@/components/ThemeToggle';
import {
  ExportBundleModal,
  ImportBundleModal,
  triggerBlobDownload,
} from '@/components/cms/CmsBundleModals';
import CmsFrontmatterForm from '@/components/cms/CmsFrontmatterForm';
import {
  inferLocaleFromPath,
  type CmsBundleDiffSummary,
  type CmsBundleV1,
} from '@/lib/cms-bundle';
import {
  applyDraftChange,
  computeDraftStatuses,
  countDirtyDrafts,
  createEmptyDraftState,
  createNewBilingualPairFiles,
  getLiveHrefForCmsPath,
  importBundleIntoDraftState,
  loadCmsDraftState,
  markDraftDeleted,
  mergeBaselineWithDrafts,
  revertDraftPath,
  saveCmsDraftState,
  type CmsDraftState,
  type CmsFileDiffStatus,
} from '@/lib/cms-draft-store';
import { buildCmsZipArchive, formatCmsDownloadFilename } from '@/lib/cms-zip';
import {
  inferTemplateTypeFromPath,
  isValidSlug,
  parseAndValidateCmsDocument,
  parseMarkdownSafe,
  serializeCmsDocument,
  type CmsFrontmatter,
  type CmsPageSectionFrontmatter,
  type CmsProjectFrontmatter,
  type CmsTemplateType,
  type CmsTutorialFrontmatter,
} from '@/lib/cms-schema';
import type { Locale } from '@/lib/i18n';

interface SnapshotResponse {
  ok: boolean;
  baseSnapshotHash?: string;
  files?: Record<string, string>;
  errors?: string[];
  parityIssues?: string[];
  error?: string;
}

type TemplateFilter = 'all' | CmsTemplateType;
type LocaleFilter = 'all' | Locale;
type EditorMode = 'structured' | 'raw';
type ViewMode = 'split' | 'edit' | 'preview';

const TEMPLATE_FILTER_OPTIONS: { id: TemplateFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tutorial', label: 'Tutorials' },
  { id: 'project', label: 'Projects' },
  { id: 'legal', label: 'Legal' },
  { id: 'page-section', label: 'Home' },
];

const TEMPLATE_LABELS: Record<CmsTemplateType, string> = {
  tutorial: 'Tutorial',
  project: 'Project',
  legal: 'Legal',
  'page-section': 'Home',
};

function getDisplayTitle(filePath: string, rawContent: string): string {
  try {
    const parsed = parseMarkdownSafe(rawContent);
    const title = parsed.data?.title;
    if (typeof title === 'string' && title.trim().length > 0) {
      return title.trim();
    }
    const section = parsed.data?.section;
    if (typeof section === 'string' && section.trim().length > 0) {
      return section.trim();
    }
  } catch {
    // Fallback to filename when user is mid-typing broken YAML
  }
  return filePath.replace(/^content\//, '');
}

function formatStatusLabel(status: CmsFileDiffStatus): string {
  switch (status) {
    case 'modified':
      return 'Modified';
    case 'created':
      return 'Created';
    case 'deleted':
      return 'Deleted';
    default:
      return '';
  }
}

export default function CmsWorkspace() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [baselineHash, setBaselineHash] = useState<string | null>(null);
  const [baselineFiles, setBaselineFiles] = useState<Record<string, string>>({});
  const [serverIssues, setServerIssues] = useState<string[]>([]);
  const [draftState, setDraftState] = useState<CmsDraftState>(() =>
    createEmptyDraftState(null)
  );

  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [templateFilter, setTemplateFilter] = useState<TemplateFilter>('all');
  const [localeFilter, setLocaleFilter] = useState<LocaleFilter>('all');
  const [editorMode, setEditorMode] = useState<EditorMode>('structured');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);
  const [frontmatterExpanded, setFrontmatterExpanded] = useState(true);

  const [newPairOpen, setNewPairOpen] = useState(false);
  const [newPairType, setNewPairType] = useState<'tutorial' | 'project'>(
    'tutorial'
  );
  const [newPairId, setNewPairId] = useState('');
  const [newPairError, setNewPairError] = useState<string | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const persistDraftState = useCallback((nextState: CmsDraftState) => {
    setDraftState(nextState);
    void saveCmsDraftState(nextState);
  }, []);

  const fetchSnapshotAndDrafts = useCallback(async () => {
    const [res, storedDrafts] = await Promise.all([
      fetch('/api/cms/snapshot', { cache: 'no-store' }),
      loadCmsDraftState(),
    ]);
    const data = (await res.json()) as SnapshotResponse;
    if (!res.ok || !data.ok || !data.files || !data.baseSnapshotHash) {
      throw new Error(data.error ?? 'Failed to fetch CMS baseline snapshot.');
    }
    return {
      files: data.files,
      baseSnapshotHash: data.baseSnapshotHash,
      errors: data.errors ?? [],
      parityIssues: data.parityIssues ?? [],
      storedDrafts,
    };
  }, []);

  const applyLoadedSnapshot = useCallback(
    (loaded: {
      files: Record<string, string>;
      baseSnapshotHash: string;
      errors: string[];
      parityIssues: string[];
      storedDrafts: CmsDraftState;
    }) => {
      setBaselineFiles(loaded.files);
      setBaselineHash(loaded.baseSnapshotHash);
      setServerIssues([...loaded.errors, ...loaded.parityIssues]);

      const nextState: CmsDraftState = loaded.storedDrafts.baseSnapshotHash
        ? loaded.storedDrafts
        : {
            ...loaded.storedDrafts,
            baseSnapshotHash: loaded.baseSnapshotHash,
          };

      setDraftState(nextState);
      if (!loaded.storedDrafts.baseSnapshotHash) {
        void saveCmsDraftState(nextState);
      }

      const allPaths = Array.from(
        new Set([
          ...Object.keys(loaded.files),
          ...Object.keys(nextState.drafts),
        ])
      ).sort();

      setSelectedPath((current) =>
        current && allPaths.includes(current) ? current : (allPaths[0] ?? null)
      );
    },
    []
  );

  const loadSnapshotAndDrafts = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const loaded = await fetchSnapshotAndDrafts();
      applyLoadedSnapshot(loaded);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to the CMS snapshot endpoint.'
      );
    } finally {
      setLoading(false);
    }
  }, [applyLoadedSnapshot, fetchSnapshotAndDrafts]);

  useEffect(() => {
    let active = true;
    fetchSnapshotAndDrafts()
      .then((loaded) => {
        if (!active) return;
        applyLoadedSnapshot(loaded);
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : 'Unable to connect to the CMS snapshot endpoint.'
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyLoadedSnapshot, fetchSnapshotAndDrafts]);

  const statuses = useMemo(
    () => computeDraftStatuses(baselineFiles, draftState.drafts),
    [baselineFiles, draftState.drafts]
  );

  const dirtyStats = useMemo(
    () => countDirtyDrafts(baselineFiles, draftState.drafts),
    [baselineFiles, draftState.drafts]
  );

  const mergedFiles = useMemo(
    () => mergeBaselineWithDrafts(baselineFiles, draftState.drafts),
    [baselineFiles, draftState.drafts]
  );

  const allDocumentEntries = useMemo(() => {
    const allPaths = Array.from(
      new Set([...Object.keys(baselineFiles), ...Object.keys(draftState.drafts)])
    ).sort();

    return allPaths
      .map((filePath) => {
        const templateType = inferTemplateTypeFromPath(filePath);
        if (!templateType) return null;
        const locale = inferLocaleFromPath(filePath) ?? 'en';
        const status = statuses[filePath] ?? 'clean';
        const raw =
          status === 'deleted'
            ? (baselineFiles[filePath] ?? '')
            : (mergedFiles[filePath] ?? baselineFiles[filePath] ?? '');
        const title = getDisplayTitle(filePath, raw);
        return {
          path: filePath,
          templateType,
          locale,
          status,
          title,
          raw,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [baselineFiles, draftState.drafts, mergedFiles, statuses]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDocumentEntries.filter((entry) => {
      if (templateFilter !== 'all' && entry.templateType !== templateFilter) {
        return false;
      }
      if (localeFilter !== 'all' && entry.locale !== localeFilter) {
        return false;
      }
      if (
        q &&
        !entry.path.toLowerCase().includes(q) &&
        !entry.title.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allDocumentEntries, localeFilter, searchQuery, templateFilter]);

  const activePath = selectedPath;
  const activeStatus: CmsFileDiffStatus = activePath
    ? (statuses[activePath] ?? 'clean')
    : 'clean';
  const activeTemplateType = activePath
    ? inferTemplateTypeFromPath(activePath)
    : null;
  const activeLocale: Locale =
    (activePath ? inferLocaleFromPath(activePath) : undefined) ?? 'en';
  const activeRaw = activePath
    ? activeStatus === 'deleted'
      ? (baselineFiles[activePath] ?? '')
      : (mergedFiles[activePath] ?? baselineFiles[activePath] ?? '')
    : '';

  const parsedActive = useMemo(() => {
    if (!activePath || !activeTemplateType || !activeRaw) {
      return null;
    }
    return parseAndValidateCmsDocument(activeRaw, activeTemplateType, {
      path: activePath,
      expectedLocale: activeLocale,
    });
  }, [activeLocale, activePath, activeRaw, activeTemplateType]);

  const safeBodyForPreview = useMemo(() => {
    if (!activeRaw) return '';
    try {
      return parseMarkdownSafe(activeRaw).content;
    } catch {
      return activeRaw;
    }
  }, [activeRaw]);

  const activeLiveHref = useMemo(
    () =>
      activePath && activeStatus !== 'deleted'
        ? getLiveHrefForCmsPath(activePath, activeRaw)
        : null,
    [activePath, activeRaw, activeStatus]
  );

  const baselineDriftDetected =
    Boolean(baselineHash) &&
    Boolean(draftState.baseSnapshotHash) &&
    baselineHash !== draftState.baseSnapshotHash;

  const handleRawUpdate = (nextRaw: string) => {
    if (!activePath) return;
    const nextState = applyDraftChange(
      draftState,
      activePath,
      nextRaw,
      baselineFiles
    );
    persistDraftState(nextState);
  };

  const handleFrontmatterUpdate = (nextFrontmatter: CmsFrontmatter) => {
    if (!activePath) return;
    const nextRaw = serializeCmsDocument(
      nextFrontmatter as unknown as Record<string, unknown>,
      safeBodyForPreview
    );
    const nextState = applyDraftChange(
      draftState,
      activePath,
      nextRaw,
      baselineFiles
    );
    persistDraftState(nextState);
  };

  const handleBodyUpdate = (nextBody: string) => {
    if (!activePath) return;
    if (parsedActive?.ok) {
      const nextRaw = serializeCmsDocument(
        parsedActive.document.frontmatter as unknown as Record<string, unknown>,
        nextBody
      );
      handleRawUpdate(nextRaw);
      return;
    }
    try {
      const parsed = parseMarkdownSafe(activeRaw);
      const nextRaw = serializeCmsDocument(parsed.data, nextBody);
      handleRawUpdate(nextRaw);
    } catch {
      handleRawUpdate(nextBody);
    }
  };

  const handleResetActiveFile = () => {
    if (!activePath) return;
    const nextState = revertDraftPath(draftState, activePath);
    persistDraftState(nextState);
    if (baselineFiles[activePath] === undefined) {
      const remaining = allDocumentEntries
        .map((entry) => entry.path)
        .filter((p) => p !== activePath);
      setSelectedPath(remaining[0] ?? null);
    }
  };

  const handleDeleteOrRestoreActiveFile = () => {
    if (!activePath) return;
    if (activeStatus === 'deleted') {
      const nextState = revertDraftPath(draftState, activePath);
      persistDraftState(nextState);
      return;
    }
    const nextState = markDraftDeleted(draftState, activePath, baselineFiles);
    persistDraftState(nextState);
    if (baselineFiles[activePath] === undefined) {
      const remaining = allDocumentEntries
        .map((entry) => entry.path)
        .filter((p) => p !== activePath);
      setSelectedPath(remaining[0] ?? null);
    }
  };

  const handleCreateBilingualPair = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanedId = newPairId.trim().toLowerCase();
    if (!isValidSlug(cleanedId)) {
      setNewPairError('Use lowercase kebab-case letters, numbers, and hyphens.');
      return;
    }

    const expectedEn = `content/${
      newPairType === 'tutorial' ? 'tutorials' : 'projects'
    }/${cleanedId}/en.md`;
    const expectedFr = `content/${
      newPairType === 'tutorial' ? 'tutorials' : 'projects'
    }/${cleanedId}/fr.md`;

    if (
      baselineFiles[expectedEn] !== undefined ||
      draftState.drafts[expectedEn] !== undefined ||
      baselineFiles[expectedFr] !== undefined ||
      draftState.drafts[expectedFr] !== undefined
    ) {
      setNewPairError(`A ${newPairType} with ID "${cleanedId}" already exists.`);
      return;
    }

    const pair = createNewBilingualPairFiles({
      templateType: newPairType,
      id: cleanedId,
    });

    let nextState = applyDraftChange(
      draftState,
      pair.enPath,
      pair.enContent,
      baselineFiles
    );
    nextState = applyDraftChange(
      nextState,
      pair.frPath,
      pair.frContent,
      baselineFiles
    );
    persistDraftState(nextState);

    setNewPairId('');
    setNewPairError(null);
    setNewPairOpen(false);
    setTemplateFilter('all');
    setLocaleFilter('all');
    setSearchQuery('');
    setSelectedPath(pair.enPath);
    setMobileTreeOpen(false);
  };

  const handleImportBundle = (
    bundle: CmsBundleV1,
    summary: CmsBundleDiffSummary
  ) => {
    const nextState = importBundleIntoDraftState(
      {
        ...draftState,
        baseSnapshotHash: baselineHash ?? draftState.baseSnapshotHash,
      },
      bundle,
      baselineFiles
    );
    persistDraftState(nextState);

    const firstChangedPath =
      summary.created[0] ?? summary.modified[0] ?? summary.deleted[0] ?? null;
    if (firstChangedPath) {
      setSelectedPath(firstChangedPath);
    }
  };

  const handleQuickZipBackup = () => {
    if (Object.keys(mergedFiles).length === 0) return;
    const bytes = buildCmsZipArchive(mergedFiles);
    const filename = formatCmsDownloadFilename('lelong-content-backup', 'zip');
    triggerBlobDownload(filename, bytes, 'application/zip');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Search + New Pair Trigger */}
      <div className="border-b border-zinc-200 p-3 dark:border-zinc-800">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search CMS documents"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search path or title..."
            className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pr-2.5 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        {/* Template Filter */}
        <div
          role="group"
          aria-label="Filter by template"
          className="mt-2.5 flex flex-wrap gap-1"
        >
          {TEMPLATE_FILTER_OPTIONS.map((option) => {
            const active = templateFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setTemplateFilter(option.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Locale Filter + Create Pair button */}
        <div className="mt-2 flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter by locale"
            className="flex items-center gap-1"
          >
            {(['all', 'en', 'fr'] as LocaleFilter[]).map((loc) => {
              const active = localeFilter === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocaleFilter(loc)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] uppercase transition-colors ${
                    active
                      ? 'bg-blue-600 text-white dark:bg-blue-500'
                      : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                  }`}
                >
                  {loc}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setNewPairOpen((prev) => !prev);
              setNewPairError(null);
            }}
            className="inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700"
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
            New Pair
          </button>
        </div>

        {newPairOpen && (
          <form
            onSubmit={handleCreateBilingualPair}
            className="mt-3 space-y-2.5 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-800 dark:text-zinc-200">
                Create Bilingual EN/FR Pair
              </span>
              <button
                type="button"
                aria-label="Close new pair form"
                onClick={() => setNewPairOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {(['tutorial', 'project'] as const).map((typeOption) => (
                <button
                  key={typeOption}
                  type="button"
                  onClick={() => setNewPairType(typeOption)}
                  className={`rounded-md border px-2 py-1 text-xs font-medium capitalize ${
                    newPairType === typeOption
                      ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:border-blue-400 dark:text-blue-300'
                      : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                  }`}
                >
                  {typeOption}
                </button>
              ))}
            </div>

            <div>
              <label
                htmlFor="cms-new-pair-id"
                className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400"
              >
                Document ID (kebab-case)
              </label>
              <input
                id="cms-new-pair-id"
                type="text"
                value={newPairId}
                onChange={(e) => {
                  setNewPairId(e.target.value);
                  setNewPairError(null);
                }}
                placeholder="edge-caching-guide"
                className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            {newPairError && (
              <p className="text-[11px] text-red-600 dark:text-red-400">
                {newPairError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Create EN + FR Drafts
            </button>
          </form>
        )}
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
        {filteredEntries.length === 0 ? (
          <div className="p-4 text-xs text-zinc-500 dark:text-zinc-400">
            No documents match the current filters.
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const isSelected = entry.path === activePath;
            const statusText = formatStatusLabel(entry.status);
            return (
              <button
                key={entry.path}
                type="button"
                onClick={() => {
                  setSelectedPath(entry.path);
                  setMobileTreeOpen(false);
                }}
                className={`block w-full px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'bg-blue-50/70 dark:bg-blue-950/30'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-zinc-500 dark:text-zinc-400">
                    <span className="uppercase">{entry.locale}</span> ·{' '}
                    {TEMPLATE_LABELS[entry.templateType]}
                  </span>
                  {statusText && (
                    <span
                      className={`font-medium ${
                        entry.status === 'created'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : entry.status === 'deleted'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {statusText}
                    </span>
                  )}
                </div>
                <div
                  className={`mt-0.5 truncate text-xs font-medium ${
                    entry.status === 'deleted'
                      ? 'text-zinc-400 line-through dark:text-zinc-500'
                      : isSelected
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  {entry.title}
                </div>
                <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                  {entry.path}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Footer stats + ZIP backup */}
      <div className="flex items-center justify-between gap-2 border-t border-zinc-200 px-3 py-2 font-mono text-[11px] tabular-nums text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <span>
          {filteredEntries.length} / {allDocumentEntries.length} files
        </span>
        <button
          type="button"
          onClick={handleQuickZipBackup}
          disabled={Object.keys(mergedFiles).length === 0}
          title="Download full content/*.md .zip backup"
          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-sans text-[11px] font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 disabled:opacity-45 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
        >
          <Archive className="h-3 w-3" aria-hidden="true" />
          <span>.zip</span>
        </button>
      </div>
    </div>
  );

  const renderPreviewMetadataSummary = () => {
    if (!parsedActive?.ok) return null;
    const { templateType, frontmatter } = parsedActive.document;

    if (templateType === 'tutorial') {
      const fm = frontmatter as CmsTutorialFrontmatter;
      return (
        <div className="mb-6 border-b border-zinc-200 pb-5 dark:border-zinc-800">
          <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {fm.category} · {fm.readTime}
            {fm.updatedAt ? ` · ${fm.updatedAt}` : ''}
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {fm.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {fm.description}
          </p>
        </div>
      );
    }

    if (templateType === 'project') {
      const fm = frontmatter as CmsProjectFrontmatter;
      return (
        <div className="mb-6 border-b border-zinc-200 pb-5 dark:border-zinc-800">
          <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {fm.categoryLabel ?? fm.category} · {fm.year} · {fm.role}
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {fm.title}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {fm.subtitle}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {fm.summary}
          </p>
          {fm.stack.length > 0 && (
            <div className="mt-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              Stack: {fm.stack.join(' · ')}
            </div>
          )}
        </div>
      );
    }

    if (templateType === 'page-section') {
      const fm = frontmatter as CmsPageSectionFrontmatter;
      return (
        <div className="mb-6 border-b border-zinc-200 pb-5 dark:border-zinc-800">
          {fm.eyebrow && (
            <div className="font-mono text-xs uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {fm.eyebrow}
            </div>
          )}
          {fm.title && (
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              {fm.title}
            </h1>
          )}
          {fm.subtitle && (
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {fm.subtitle}
            </p>
          )}
          {(fm.ctaLabel || fm.secondaryCtaLabel) && (
            <div className="mt-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              {[
                fm.ctaLabel ? `${fm.ctaLabel} (${fm.ctaHref ?? '#'})` : null,
                fm.secondaryCtaLabel
                  ? `${fm.secondaryCtaLabel} (${fm.secondaryCtaHref ?? '#'})`
                  : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
          )}
        </div>
      );
    }

    const fm = frontmatter as { title: string; eyebrow?: string; description?: string };
    return (
      <div className="mb-6 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        {fm.eyebrow && (
          <div className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {fm.eyebrow}
          </div>
        )}
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          {fm.title}
        </h1>
        {fm.description && (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {fm.description}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100 lg:h-screen lg:overflow-hidden">
      {/* Top SaaS Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-[#111114]/95">
        <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileTreeOpen((prev) => !prev)}
              aria-label="Toggle document tree"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 lg:hidden"
            >
              <FolderTree className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Files</span>
            </button>

            <Link
              href="/"
              className="whitespace-nowrap font-display text-sm font-bold tracking-tight text-zinc-950 hover:text-blue-600 dark:text-zinc-50 dark:hover:text-blue-400"
            >
              LE Long
            </Link>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <h1 className="truncate font-display text-sm font-semibold text-zinc-700 dark:text-zinc-200">
              CMS Workspace
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <div className="hidden items-center gap-1.5 text-xs tabular-nums md:flex">
              <span
                className={
                  dirtyStats.total > 0
                    ? 'font-medium text-blue-600 dark:text-blue-400'
                    : 'text-zinc-500 dark:text-zinc-400'
                }
              >
                {dirtyStats.total === 0
                  ? 'Baseline synced'
                  : `${dirtyStats.total} unsaved`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              aria-label="Import and preview bundle"
              title="Import & Preview cms-bundle.json"
              className="inline-flex h-8 w-8 whitespace-nowrap shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 sm:h-9 sm:w-auto sm:px-2.5"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Import</span>
            </button>

            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              aria-label="Export bundle or ZIP backup"
              title="Export cms-bundle.json or .zip backup"
              className="inline-flex h-8 w-8 whitespace-nowrap shrink-0 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 sm:h-9 sm:w-auto sm:px-2.5"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              aria-pressed={draftState.previewEnabled}
              onClick={() =>
                persistDraftState({
                  ...draftState,
                  previewEnabled: !draftState.previewEnabled,
                })
              }
              title="Toggle draft preview mode for public site sessions"
              className={`inline-flex h-8 w-8 whitespace-nowrap shrink-0 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors sm:h-9 sm:w-auto sm:px-2.5 ${
                draftState.previewEnabled
                  ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:border-blue-400 dark:text-blue-300'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {draftState.previewEnabled ? 'Preview On' : 'Preview Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void loadSnapshotAndDrafts()}
              aria-label="Reload baseline snapshot"
              title="Reload baseline snapshot"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 sm:h-9 sm:w-9"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>

            <ThemeToggle />

            <Link
              href="/"
              className="hidden h-9 whitespace-nowrap shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 sm:inline-flex"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Shell */}
      {loading && Object.keys(baselineFiles).length === 0 ? (
        <div className="grid flex-1 lg:grid-cols-[18rem_1fr]">
          <div className="hidden border-r border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114] lg:block">
            <div className="h-8 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
            <div className="mt-4 space-y-2.5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900"
                />
              ))}
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="h-10 w-2/3 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
            <div className="h-64 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-900" />
          </div>
        </div>
      ) : loadError ? (
        <main className="flex flex-1 items-center justify-center p-6">
          <div className="max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-[#111114]">
            <AlertTriangle
              className="mx-auto h-6 w-6 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              Unable to load CMS baseline
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
              {loadError}
            </p>
            <button
              type="button"
              onClick={() => void loadSnapshotAndDrafts()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        </main>
      ) : (
        <div className="relative flex flex-1 min-h-0 lg:overflow-hidden">
          {/* Desktop Sidebar */}
          <aside className="hidden w-72 shrink-0 border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114] lg:flex lg:h-full lg:flex-col">
            {renderSidebarContent()}
          </aside>

          {/* Mobile Drawer Sidebar */}
          {mobileTreeOpen && (
            <div className="fixed inset-0 z-40 flex lg:hidden">
              <div
                className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
                onClick={() => setMobileTreeOpen(false)}
                aria-hidden="true"
              />
              <aside className="relative z-10 flex h-full w-80 max-w-[88vw] flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
                <div className="flex h-12 items-center justify-between border-b border-zinc-200 px-3 dark:border-zinc-800">
                  <span className="font-display text-sm font-semibold">
                    Documents
                  </span>
                  <button
                    type="button"
                    aria-label="Close document tree"
                    onClick={() => setMobileTreeOpen(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex-1 min-h-0">{renderSidebarContent()}</div>
              </aside>
            </div>
          )}

          {/* Editor Main */}
          <main className="flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-hidden">
            {baselineDriftDetected && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                <span>
                  Committed baseline updated on server. Your IndexedDB browser
                  drafts remain preserved.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    persistDraftState({
                      ...draftState,
                      baseSnapshotHash: baselineHash,
                    })
                  }
                  className="font-medium underline underline-offset-2"
                >
                  Acknowledge baseline
                </button>
              </div>
            )}

            {serverIssues.length > 0 && (
              <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                Server validation warnings ({serverIssues.length}):{' '}
                {serverIssues[0]}
              </div>
            )}

            {!activePath ? (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-zinc-500 dark:text-zinc-400">
                Select a Markdown document from the tree or create a new bilingual
                pair.
              </div>
            ) : (
              <>
                {/* Document Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 py-2.5 dark:border-zinc-800 dark:bg-[#111114] sm:px-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="truncate font-mono text-xs text-zinc-700 dark:text-zinc-300">
                      {activePath}
                    </span>
                    {activeStatus !== 'clean' && (
                      <span
                        className={`shrink-0 text-xs font-medium ${
                          activeStatus === 'created'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : activeStatus === 'deleted'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        · {formatStatusLabel(activeStatus)}
                      </span>
                    )}
                    {activeStatus !== 'deleted' && parsedActive && (
                      <span
                        className={`hidden shrink-0 items-center gap-1 text-xs sm:inline-flex ${
                          parsedActive.ok
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {parsedActive.ok ? (
                          <>
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Valid</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span className="tabular-nums">
                              {parsedActive.errors.length} error
                              {parsedActive.errors.length === 1 ? '' : 's'}
                            </span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Toolbar Actions */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div
                      role="group"
                      aria-label="Editor format mode"
                      className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                      <button
                        type="button"
                        onClick={() => setEditorMode('structured')}
                        className={`whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                          editorMode === 'structured'
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        Structured
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorMode('raw')}
                        className={`whitespace-nowrap shrink-0 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                          editorMode === 'raw'
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        Raw .md
                      </button>
                    </div>

                    <div
                      role="group"
                      aria-label="Pane view mode"
                      className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                      <button
                        type="button"
                        onClick={() => setViewMode('split')}
                        className={`hidden whitespace-nowrap shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors lg:inline-flex ${
                          viewMode === 'split'
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Split
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('edit')}
                        className={`inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                          viewMode === 'edit'
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('preview')}
                        className={`inline-flex whitespace-nowrap shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                          viewMode === 'preview'
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Preview
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={activeStatus === 'clean'}
                      onClick={handleResetActiveFile}
                      className="inline-flex h-8 whitespace-nowrap shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset to baseline</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDeleteOrRestoreActiveFile}
                      className={`inline-flex h-8 whitespace-nowrap shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                        activeStatus === 'deleted'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-red-300 hover:text-red-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-red-800 dark:hover:text-red-400'
                      }`}
                    >
                      {activeStatus === 'deleted' ? (
                        <>
                          <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Restore</span>
                        </>
                      ) : (
                        <>
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </>
                      )}
                    </button>

                    {activeLiveHref && (
                      <Link
                        href={activeLiveHref}
                        className="inline-flex h-8 whitespace-nowrap shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-blue-600 hover:border-blue-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-blue-400"
                      >
                        <span>Open Live</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Validation errors banner */}
                {activeStatus !== 'deleted' &&
                  parsedActive &&
                  !parsedActive.ok && (
                    <div className="border-b border-red-200 bg-red-50/80 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                      <div className="font-semibold">
                        Frontmatter / Schema Validation Errors:
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {parsedActive.errors.map((err, idx) => (
                          <li key={idx}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                {/* Editor + Live Preview Grid */}
                {activeStatus === 'deleted' ? (
                  <div className="flex flex-1 items-center justify-center p-8">
                    <div className="max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-[#111114]">
                      <Trash2
                        className="mx-auto h-6 w-6 text-red-500"
                        aria-hidden="true"
                      />
                      <h2 className="mt-3 font-display text-base font-semibold">
                        Marked for deletion in browser draft
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        This file remains intact in the committed repository until
                        exported and applied.
                      </p>
                      <button
                        type="button"
                        onClick={handleDeleteOrRestoreActiveFile}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                      >
                        <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Restore file
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`grid flex-1 min-h-0 lg:overflow-hidden ${
                      viewMode === 'split'
                        ? 'grid-cols-1 lg:grid-cols-2'
                        : 'grid-cols-1'
                    }`}
                  >
                    {/* Editor Pane */}
                    <section
                      aria-label="Markdown editor pane"
                      className={`${
                        viewMode === 'preview' ? 'hidden' : 'flex'
                      } min-w-0 flex-col border-b border-zinc-200 bg-[#FAFAFA] dark:border-zinc-800 dark:bg-[#09090B] lg:h-full lg:overflow-y-auto lg:border-r lg:border-b-0`}
                    >
                      {editorMode === 'structured' ? (
                        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-5">
                          <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
                            <button
                              type="button"
                              onClick={() =>
                                setFrontmatterExpanded((prev) => !prev)
                              }
                              className="flex w-full items-center justify-between border-b border-zinc-200 px-4 py-2.5 text-left text-xs font-semibold text-zinc-800 dark:border-zinc-800 dark:text-zinc-200"
                            >
                              <span>
                                Frontmatter Fields (
                                {activeTemplateType
                                  ? TEMPLATE_LABELS[activeTemplateType]
                                  : 'Document'}
                                )
                              </span>
                              <span className="font-mono text-[11px] font-normal text-zinc-500 dark:text-zinc-400">
                                {frontmatterExpanded ? 'Hide' : 'Show'}
                              </span>
                            </button>

                            {frontmatterExpanded && (
                              <div className="p-4">
                                {parsedActive?.ok && activeTemplateType ? (
                                  <CmsFrontmatterForm
                                    key={`${activePath}:${editorMode}`}
                                    templateType={activeTemplateType}
                                    frontmatter={
                                      parsedActive.document.frontmatter
                                    }
                                    onChange={handleFrontmatterUpdate}
                                  />
                                ) : (
                                  <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                                    <p>
                                      Switch to{' '}
                                      <button
                                        type="button"
                                        onClick={() => setEditorMode('raw')}
                                        className="font-medium text-blue-600 underline dark:text-blue-400"
                                      >
                                        Raw .md
                                      </button>{' '}
                                      mode to fix YAML syntax or missing required
                                      fields before editing structured inputs.
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col">
                            <label
                              htmlFor="cms-markdown-body-editor"
                              className="mb-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400"
                            >
                              Markdown Body
                            </label>
                            <textarea
                              id="cms-markdown-body-editor"
                              value={safeBodyForPreview}
                              onChange={(e) => handleBodyUpdate(e.target.value)}
                              spellCheck={false}
                              className="min-h-[360px] flex-1 resize-y rounded-xl border border-zinc-200 bg-white p-4 font-mono text-sm leading-relaxed text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-100"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                          <label
                            htmlFor="cms-raw-markdown-editor"
                            className="mb-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400"
                          >
                            Raw Markdown Document (Frontmatter + Body)
                          </label>
                          <textarea
                            id="cms-raw-markdown-editor"
                            value={activeRaw}
                            onChange={(e) => handleRawUpdate(e.target.value)}
                            spellCheck={false}
                            className="min-h-[540px] flex-1 resize-y rounded-xl border border-zinc-200 bg-white p-4 font-mono text-sm leading-relaxed text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-100"
                          />
                        </div>
                      )}
                    </section>

                    {/* Live Preview Pane */}
                    <section
                      aria-label="Live rendered preview pane"
                      className={`${
                        viewMode === 'edit' ? 'hidden' : 'block'
                      } min-w-0 overflow-y-auto bg-white p-5 dark:bg-[#111114] sm:p-7 lg:h-full`}
                    >
                      <div className="mx-auto max-w-3xl">
                        {renderPreviewMetadataSummary()}
                        {safeBodyForPreview.trim().length > 0 ? (
                          <MarkdownRenderer
                            content={safeBodyForPreview}
                            locale={activeLocale}
                          />
                        ) : (
                          <p className="text-sm italic text-zinc-400 dark:text-zinc-500">
                            No Markdown body content in this file yet.
                          </p>
                        )}
                      </div>
                    </section>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      )}

      <ExportBundleModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        baselineHash={baselineHash}
        baselineFiles={baselineFiles}
        draftFiles={draftState.drafts}
        mergedFiles={mergedFiles}
      />

      <ImportBundleModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        baselineHash={baselineHash}
        baselineFiles={baselineFiles}
        onImportBundle={handleImportBundle}
      />
    </div>
  );
}
