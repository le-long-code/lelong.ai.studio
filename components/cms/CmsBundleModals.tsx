'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  Upload,
  X,
} from 'lucide-react';
import {
  buildAiStudioCommitPrompt,
  buildCmsBundle,
  parseAndValidateCmsBundle,
  summarizeCmsBundle,
  type CmsBundleDiffSummary,
  type CmsBundleV1,
  type CmsDraftEntry,
} from '@/lib/cms-bundle';
import { buildCmsZipArchive, formatCmsDownloadFilename } from '@/lib/cms-zip';

export function triggerBlobDownload(
  filename: string,
  payload: string | Uint8Array,
  mimeType: string
): void {
  const blobPart: BlobPart =
    typeof payload === 'string' ? payload : Uint8Array.from(payload);
  const blob = new Blob([blobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

interface ExportBundleModalProps {
  open: boolean;
  onClose: () => void;
  baselineHash: string | null;
  baselineFiles: Record<string, string>;
  draftFiles: Record<string, CmsDraftEntry>;
  mergedFiles: Record<string, string>;
}

export function ExportBundleModal({
  open,
  onClose,
  baselineHash,
  baselineFiles,
  draftFiles,
  mergedFiles,
}: ExportBundleModalProps) {
  const [exportMode, setExportMode] = useState<'diff' | 'full'>('diff');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const exportResult = useMemo(() => {
    if (!open || !baselineHash) return null;
    try {
      const bundle = buildCmsBundle({
        baseSnapshotHash: baselineHash,
        baselineFiles,
        draftFiles,
        includeUnchanged: exportMode === 'full',
      });
      const summary = summarizeCmsBundle(bundle, baselineFiles);
      const commitPrompt = buildAiStudioCommitPrompt(bundle, summary);
      return { ok: true as const, bundle, summary, commitPrompt };
    } catch (error) {
      return {
        ok: false as const,
        error:
          error instanceof Error ? error.message : 'Unable to build export bundle.',
      };
    }
  }, [baselineFiles, baselineHash, draftFiles, exportMode, open]);

  if (!open) return null;

  const handleDownloadJson = () => {
    if (!exportResult?.ok) return;
    const json = JSON.stringify(exportResult.bundle, null, 2);
    triggerBlobDownload('cms-bundle.json', json, 'application/json');
  };

  const handleDownloadZip = () => {
    const bytes = buildCmsZipArchive(mergedFiles);
    const filename = formatCmsDownloadFilename('lelong-content-backup', 'zip');
    triggerBlobDownload(filename, bytes, 'application/zip');
  };

  const handleCopyPrompt = async () => {
    if (!exportResult?.ok) return;
    try {
      await navigator.clipboard.writeText(exportResult.commitPrompt);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      setCopiedPrompt(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cms-export-modal-title"
        className="relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#111114] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Git-Backed Bundle &amp; Backup
            </div>
            <h2
              id="cms-export-modal-title"
              className="mt-1 font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              Export CMS Bundle &amp; ZIP Archive
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* Scope Selector */}
          <div>
            <div className="mb-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Export scope
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setExportMode('diff')}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  exportMode === 'diff'
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50'
                }`}
              >
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Changes only (Recommended)
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Exports only created, modified, and deleted drafts.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setExportMode('full')}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  exportMode === 'full'
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50'
                }`}
              >
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Full snapshot
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Includes all {Object.keys(mergedFiles).length} merged Markdown files.
                </div>
              </button>
            </div>
          </div>

          {!exportResult ? null : !exportResult.ok ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              {exportResult.error}
            </div>
          ) : (
            <>
              {/* Diff Counts */}
              <div className="grid grid-cols-3 gap-2 rounded-lg border border-zinc-200 bg-zinc-50/80 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                <div>
                  <div className="font-mono text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {exportResult.summary.created.length}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Created
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">
                    {exportResult.summary.modified.length}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Modified
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold tabular-nums text-red-600 dark:text-red-400">
                    {exportResult.summary.deleted.length}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Deleted
                  </div>
                </div>
              </div>

              {/* Changed files list */}
              {exportResult.bundle.changes.length === 0 ? (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
                  No local draft differences from the committed baseline. Switch
                  to Full snapshot or download a .zip backup below.
                </div>
              ) : (
                <div className="max-h-36 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50/60 p-3 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="mb-1.5 text-zinc-500 dark:text-zinc-400">
                    Bundle entries ({exportResult.bundle.changes.length}):
                  </div>
                  <ul className="space-y-1">
                    {exportResult.bundle.changes.map((change) => (
                      <li
                        key={change.path}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate text-zinc-800 dark:text-zinc-200">
                          {change.path}
                        </span>
                        <span
                          className={`shrink-0 uppercase ${
                            change.action === 'delete'
                              ? 'text-red-600 dark:text-red-400'
                              : baselineFiles[change.path] === undefined
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-blue-600 dark:text-blue-400'
                          }`}
                        >
                          {change.action === 'delete'
                            ? 'delete'
                            : baselineFiles[change.path] === undefined
                              ? 'create'
                              : 'upsert'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Warnings */}
              {exportResult.summary.warnings.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Bilingual / Validation Warnings (
                      {exportResult.summary.warnings.length})
                    </span>
                  </div>
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                    {exportResult.summary.warnings.slice(0, 6).map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* AI Studio Commit Prompt Helper */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    AI Studio / Git Commit Prompt
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyPrompt()}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    {copiedPrompt ? (
                      <>
                        <Check
                          className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="max-h-36 overflow-auto whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] leading-relaxed text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  {exportResult.commitPrompt}
                </pre>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={Object.keys(mergedFiles).length === 0}
            className="inline-flex h-9 whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700"
          >
            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Backup (.zip)</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 whitespace-nowrap shrink-0 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              disabled={!exportResult?.ok || exportResult.bundle.changes.length === 0}
              className="inline-flex h-9 whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download cms-bundle.json</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ImportBundleModalProps {
  open: boolean;
  onClose: () => void;
  baselineHash: string | null;
  baselineFiles: Record<string, string>;
  onImportBundle: (bundle: CmsBundleV1, summary: CmsBundleDiffSummary) => void;
}

export function ImportBundleModal({
  open,
  onClose,
  baselineHash,
  baselineFiles,
  onImportBundle,
}: ImportBundleModalProps) {
  const [rawJsonText, setRawJsonText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [importedSuccess, setImportedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const validation = useMemo(() => {
    if (!rawJsonText.trim()) return null;
    return parseAndValidateCmsBundle(rawJsonText, baselineFiles);
  }, [baselineFiles, rawJsonText]);

  if (!open) return null;

  const handleCloseAndReset = () => {
    setRawJsonText('');
    setFileName(null);
    setImportedSuccess(false);
    onClose();
  };

  const readFile = async (file: File) => {
    const text = await file.text();
    setFileName(file.name);
    setRawJsonText(text);
    setImportedSuccess(false);
  };

  const handleLoadForPreview = () => {
    if (!validation?.ok) return;
    onImportBundle(validation.bundle, validation.summary);
    setImportedSuccess(true);
  };

  const hashMismatch =
    validation?.ok &&
    baselineHash &&
    validation.bundle.baseSnapshotHash !== baselineHash;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
        onClick={handleCloseAndReset}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cms-import-modal-title"
        className="relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#111114] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Preview Without Committing
            </div>
            <h2
              id="cms-import-modal-title"
              className="mt-1 font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              Import &amp; Preview cms-bundle.json
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="Close import modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {importedSuccess ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-5 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <CheckCircle2
                className="mx-auto h-7 w-7 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <h3 className="mt-2.5 font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Bundle Loaded into Browser Drafts
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
                Draft Preview Mode is now enabled. Visit any public route to
                inspect your changes live before committing.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Link
                  href="/"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  <span>Open Live Preview</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleCloseAndReset}
                  className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  Continue in CMS
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const droppedFile = e.dataTransfer.files?.[0];
                  if (droppedFile) {
                    void readFile(droppedFile);
                  }
                }}
                className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-zinc-300 bg-zinc-50/60 dark:border-zinc-700 dark:bg-zinc-900/40'
                }`}
              >
                <FileJson
                  className="mx-auto h-6 w-6 text-zinc-400 dark:text-zinc-500"
                  aria-hidden="true"
                />
                <p className="mt-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {fileName
                    ? `Selected: ${fileName}`
                    : 'Drop cms-bundle.json here or choose a file'}
                </p>
                <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Strictly validated against path traversal and YAML frontmatter schemas.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  aria-label="Upload cms-bundle.json file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void readFile(file);
                    }
                  }}
                  className="mt-3 inline-block max-w-full text-xs text-zinc-600 file:mr-3 file:rounded-md file:border file:border-zinc-300 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-zinc-800 hover:file:border-zinc-400 dark:text-zinc-400 dark:file:border-zinc-700 dark:file:bg-zinc-900 dark:file:text-zinc-200"
                />
              </div>

              {/* Paste fallback */}
              <div>
                <label
                  htmlFor="cms-import-json-textarea"
                  className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Or paste bundle JSON directly
                </label>
                <textarea
                  id="cms-import-json-textarea"
                  rows={4}
                  value={rawJsonText}
                  onChange={(e) => {
                    setRawJsonText(e.target.value);
                    setImportedSuccess(false);
                  }}
                  placeholder='{ "schemaVersion": 1, "exportedAt": "...", "baseSnapshotHash": "...", "changes": [...] }'
                  spellCheck={false}
                  className="w-full rounded-lg border border-zinc-200 bg-white p-2.5 font-mono text-xs text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              {/* Validation Output */}
              {validation && !validation.ok && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                  <div className="font-semibold">Bundle Validation Failed</div>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {validation.errors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {validation?.ok && (
                <div className="space-y-3">
                  {hashMismatch && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                      Snapshot hash differs from current baseline (
                      <span className="font-mono">
                        {validation.bundle.baseSnapshotHash.slice(0, 8)}
                      </span>{' '}
                      vs{' '}
                      <span className="font-mono">{baselineHash.slice(0, 8)}</span>
                      ). Review the diff summary below before loading.
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 rounded-lg border border-zinc-200 bg-zinc-50/80 p-3 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
                    <div>
                      <div className="font-mono text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {validation.summary.created.length}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Created
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">
                        {validation.summary.modified.length}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Modified
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-lg font-bold tabular-nums text-red-600 dark:text-red-400">
                        {validation.summary.deleted.length}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Deleted
                      </div>
                    </div>
                  </div>

                  {validation.summary.warnings.length > 0 && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                      <div className="font-semibold">
                        Parity / Content Warnings (
                        {validation.summary.warnings.length})
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {validation.summary.warnings
                          .slice(0, 5)
                          .map((w, idx) => (
                            <li key={idx}>{w}</li>
                          ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {!importedSuccess && (
          <div className="mt-6 flex items-center justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={handleCloseAndReset}
              className="inline-flex h-9 whitespace-nowrap shrink-0 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!validation?.ok}
              onClick={handleLoadForPreview}
              className="inline-flex h-9 whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load for Preview</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
