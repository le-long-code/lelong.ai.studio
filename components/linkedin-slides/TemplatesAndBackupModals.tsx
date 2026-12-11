'use client';

import { useEffect, useState } from 'react';
import { Download, FileUp, Layers, X } from 'lucide-react';
import {
  getDeckTemplates,
  parseDeckImportJson,
  serializeDeckToJson,
  type DeckTemplatePreset,
  type LinkedInDeck,
} from '@/lib/linkedin-slides';
import type { LinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import type { Locale } from '@/lib/i18n';

interface TemplatesModalProps {
  open: boolean;
  locale: Locale;
  copy: LinkedInSlidesCopy;
  onClose: () => void;
  onSelectTemplate: (preset: DeckTemplatePreset) => void;
}

export function TemplatesModal({
  open,
  locale,
  copy,
  onClose,
  onSelectTemplate,
}: TemplatesModalProps) {
  const templates = getDeckTemplates(locale);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="templates-modal-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#111114]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h2
              id="templates-modal-title"
              className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50"
            >
              {copy.modals.templatesTitle}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {copy.modals.templatesSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.modals.closeBtn}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums text-blue-600 dark:text-cyan-400">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    {tpl.slideCount} slides
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {tpl.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {tpl.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectTemplate(tpl)}
                className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {copy.modals.useTemplateBtn}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {copy.modals.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

interface JsonBackupModalProps {
  open: boolean;
  locale: Locale;
  deck: LinkedInDeck | null;
  copy: LinkedInSlidesCopy;
  onClose: () => void;
  onImportDeck: (deck: LinkedInDeck) => void;
}

export function JsonBackupModal({
  open,
  locale,
  deck,
  copy,
  onClose,
  onImportDeck,
}: JsonBackupModalProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleDownloadJson() {
    if (!deck) return;
    const jsonText = serializeDeckToJson(deck);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${deck.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseDeckImportJson(text, locale);
      if (!parsed.ok) {
        setErrorMsg(parsed.error);
        return;
      }
      onImportDeck(parsed.deck);
      setSuccessMsg(copy.modals.importSuccess);
    } catch {
      setErrorMsg('Failed to read uploaded file.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="json-backup-modal-title"
        className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#111114]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h2
              id="json-backup-modal-title"
              className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50"
            >
              {copy.modals.jsonTitle}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {copy.modals.jsonSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.modals.closeBtn}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {deck && (
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {copy.modals.downloadJsonBtn}
            </button>
          )}

          <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-950">
            <label
              htmlFor="deck-json-upload"
              className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200"
            >
              <FileUp className="h-4 w-4 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
              {copy.modals.uploadJsonLabel}
            </label>
            <input
              id="deck-json-upload"
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="mt-2 block w-full text-xs text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-700 dark:text-zinc-400"
            />
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              {copy.modals.uploadJsonHint}
            </p>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300"
            >
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
            >
              {successMsg}
            </p>
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {copy.modals.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
