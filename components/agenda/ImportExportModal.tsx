'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileUp,
  Upload,
  X,
} from 'lucide-react';
import {
  parseIcsToPreview,
  parseJsonToPreview,
  serializeAgendaToJson,
  serializeEventsToIcs,
  type AgendaEvent,
  type AgendaSettings,
  type ImportMode,
  type ImportPreviewResult,
} from '@/lib/agenda';
import { getAgendaCopy } from '@/lib/agenda-copy';
import type { Locale } from '@/lib/i18n';

interface ImportExportModalProps {
  isOpen: boolean;
  locale: Locale;
  allEvents: AgendaEvent[];
  filteredEvents: AgendaEvent[];
  hasActiveFilters: boolean;
  settings: AgendaSettings;
  onClose: () => void;
  onApplyImport: (
    preview: ImportPreviewResult,
    mode: ImportMode
  ) => Promise<void> | void;
  onExportDone: () => void;
}

function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ImportExportModal({
  isOpen,
  locale,
  allEvents,
  filteredEvents,
  hasActiveFilters,
  settings,
  onClose,
  onApplyImport,
  onExportDone,
}: ImportExportModalProps) {
  const copy = getAgendaCopy(locale);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [exportScope, setExportScope] = useState<'all' | 'filtered'>('all');
  const [importMode, setImportMode] = useState<ImportMode>('merge');
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const eventsToExport =
    exportScope === 'filtered' && hasActiveFilters ? filteredEvents : allEvents;

  function handleExportIcs() {
    const ics = serializeEventsToIcs(eventsToExport);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      ics,
      `agenda-${stamp}.ics`,
      'text/calendar;charset=utf-8'
    );
    onExportDone();
  }

  function handleExportJson() {
    const json = serializeAgendaToJson(eventsToExport, settings);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      json,
      `agenda-backup-${stamp}.json`,
      'application/json;charset=utf-8'
    );
    onExportDone();
  }

  async function processUploadedFile(file: File) {
    setFileError(null);
    setPreview(null);

    try {
      const text = await file.text();
      const existingIds = new Set(allEvents.map((e) => e.id));
      const lowerName = file.name.toLowerCase();
      const looksLikeIcs =
        lowerName.endsWith('.ics') || text.includes('BEGIN:VCALENDAR');
      const looksLikeJson =
        lowerName.endsWith('.json') ||
        text.trim().startsWith('{') ||
        text.trim().startsWith('[');

      let result: ImportPreviewResult;
      if (looksLikeIcs) {
        result = parseIcsToPreview(text, existingIds);
      } else if (looksLikeJson) {
        result = parseJsonToPreview(text, existingIds);
      } else {
        setFileError(copy.importExport.invalidFileError);
        return;
      }

      if (result.validEvents.length === 0 && result.warnings.length > 0) {
        setFileError(result.warnings[0]);
        return;
      }

      setPreview(result);
    } catch {
      setFileError(copy.importExport.invalidFileError);
    }
  }

  async function handleConfirmImport() {
    if (!preview) return;
    setApplying(true);
    try {
      await onApplyImport(preview, importMode);
      onClose();
    } finally {
      setApplying(false);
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
        aria-labelledby="import-export-modal-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-[#111114]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h2
              id="import-export-modal-title"
              className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50"
            >
              {copy.importExport.modalTitle}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {copy.importExport.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.importExport.closeAria}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* EXPORT SECTION */}
        <section className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {copy.importExport.exportSectionTitle}
            </h3>
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {eventsToExport.length} events
            </span>
          </div>

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <label className="inline-flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                <input
                  type="radio"
                  name="export-scope"
                  checked={exportScope === 'all'}
                  onChange={() => setExportScope('all')}
                  className="text-blue-600 focus:ring-blue-600"
                />
                {copy.importExport.exportScopeAll} ({allEvents.length})
              </label>
              <label className="inline-flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                <input
                  type="radio"
                  name="export-scope"
                  checked={exportScope === 'filtered'}
                  onChange={() => setExportScope('filtered')}
                  className="text-blue-600 focus:ring-blue-600"
                />
                {copy.importExport.exportScopeFiltered} ({filteredEvents.length})
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={eventsToExport.length === 0}
              onClick={handleExportIcs}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-blue-500 dark:hover:bg-blue-500"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              {copy.importExport.exportIcsBtn}
            </button>

            <button
              type="button"
              disabled={eventsToExport.length === 0}
              onClick={handleExportJson}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:border-blue-600 hover:bg-blue-600 hover:text-white disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-blue-500 dark:hover:bg-blue-500"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              {copy.importExport.exportJsonBtn}
            </button>
          </div>
        </section>

        {/* IMPORT SECTION */}
        <section className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {copy.importExport.importSectionTitle}
          </h3>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) {
                void processUploadedFile(file);
              }
            }}
            className={`mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center transition-colors ${
              dragActive
                ? 'border-blue-600 bg-blue-50/50 dark:border-blue-400 dark:bg-blue-950/20'
                : 'border-zinc-300 bg-zinc-50/60 dark:border-zinc-700 dark:bg-zinc-900/40'
            }`}
          >
            <Upload
              className="h-6 w-6 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {copy.importExport.importDropLabel}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {copy.importExport.importSupportedHint}
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".ics,.json,text/calendar,application/json"
              className="sr-only"
              aria-label={copy.importExport.importChooseFile}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  void processUploadedFile(file);
                }
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <FileUp className="h-4 w-4" aria-hidden="true" />
              {copy.importExport.importChooseFile}
            </button>
          </div>

          {fileError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}

          {preview && (
            <div className="mt-5 space-y-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                <CheckCircle2
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{copy.importExport.previewTitle}</span>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">
                    {copy.importExport.previewFormat}
                  </dt>
                  <dd className="mt-0.5 font-mono font-semibold uppercase text-zinc-900 dark:text-zinc-100">
                    .{preview.format}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">
                    {copy.importExport.previewValidCount}
                  </dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {preview.validEvents.length}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">
                    {copy.importExport.previewDuplicateCount}
                  </dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {preview.duplicateIds.length}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">
                    {copy.importExport.previewSkippedCount}
                  </dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {preview.skippedCount}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {copy.importExport.modeLabel}
                </p>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <input
                    type="radio"
                    name="import-mode"
                    checked={importMode === 'merge'}
                    onChange={() => setImportMode('merge')}
                    className="mt-0.5 text-blue-600 focus:ring-blue-600"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {copy.importExport.modeMerge}
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      {copy.importExport.modeMergeDesc}
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <input
                    type="radio"
                    name="import-mode"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="mt-0.5 text-blue-600 focus:ring-blue-600"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {copy.importExport.modeReplace}
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      {copy.importExport.modeReplaceDesc}
                    </span>
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 whitespace-nowrap transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {copy.importExport.discardPreviewBtn}
                </button>
                <button
                  type="button"
                  disabled={applying || preview.validEvents.length === 0}
                  onClick={handleConfirmImport}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  {copy.importExport.applyImportBtn}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
