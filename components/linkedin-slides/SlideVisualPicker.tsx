'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Image as ImageIcon,
  Link2,
  QrCode,
  Upload,
  X,
} from 'lucide-react';
import {
  extractFirstUrlFromText,
  isExternalHttpUrl,
  isValidQrUrl,
  type SlideImageFit,
  type SlideVisual,
} from '@/lib/linkedin-slides';
import {
  BUILT_IN_SLIDE_PRESETS,
  buildQrMatrix,
  compressImageFileToDataUrl,
  getPresetImageLabel,
} from '@/lib/linkedin-slide-visuals';
import type { LinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import type { Locale } from '@/lib/i18n';

interface SlideVisualPickerProps {
  visual?: SlideVisual;
  firstComment: string;
  locale: Locale;
  copy: LinkedInSlidesCopy;
  onChangeVisual: (next: SlideVisual | undefined) => void;
}

type VisualTabMode = 'none' | 'image' | 'qr';

export default function SlideVisualPicker({
  visual,
  firstComment,
  locale,
  copy,
  onChangeVisual,
}: SlideVisualPickerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedTab, setSelectedTab] = useState<VisualTabMode>(
    visual?.kind ?? 'none'
  );
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [lastKb, setLastKb] = useState<number | null>(null);

  const activeMode: VisualTabMode = visual?.kind ?? selectedTab;
  const commentUrl = useMemo(
    () => extractFirstUrlFromText(firstComment),
    [firstComment]
  );

  const processImageBlob = useCallback(
    async (blob: Blob, fallbackAlt?: string) => {
      setWarningMsg(null);
      if (!blob.type.startsWith('image/')) {
        setWarningMsg(copy.visualPicker.invalidFileError);
        return;
      }
      setBusy(true);
      try {
        const compressed = await compressImageFileToDataUrl(blob);
        setLastKb(compressed.approxKb);
        const prevImg = visual?.kind === 'image' ? visual : null;
        onChangeVisual({
          kind: 'image',
          src: compressed.dataUrl,
          alt: prevImg?.alt || fallbackAlt || '',
          fit: prevImg?.fit ?? 'contain',
          ...(prevImg?.caption ? { caption: prevImg.caption } : {}),
        });
        setSelectedTab('image');
      } catch {
        setWarningMsg(copy.visualPicker.invalidFileError);
      } finally {
        setBusy(false);
      }
    },
    [
      copy.visualPicker.invalidFileError,
      onChangeVisual,
      visual,
    ]
  );

  // Global clipboard image paste listener when Image tab is open
  useEffect(() => {
    if (activeMode !== 'image') return;
    const listener = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (items) {
        for (const item of Array.from(items)) {
          if (item.type.startsWith('image/')) {
            const blob = item.getAsFile();
            if (blob) {
              e.preventDefault();
              void processImageBlob(blob);
              return;
            }
          }
        }
      }
      const pastedText = e.clipboardData?.getData('text/plain')?.trim() ?? '';
      const activeTag = document.activeElement?.tagName;
      if (
        pastedText &&
        isExternalHttpUrl(pastedText) &&
        activeTag !== 'INPUT' &&
        activeTag !== 'TEXTAREA'
      ) {
        setWarningMsg(copy.visualPicker.corsWarning);
      }
    };
    window.addEventListener('paste', listener);
    return () => window.removeEventListener('paste', listener);
  }, [activeMode, copy.visualPicker.corsWarning, processImageBlob]);

  function handleSelectMode(mode: VisualTabMode) {
    setWarningMsg(null);
    setSelectedTab(mode);
    if (mode === 'none') {
      onChangeVisual(undefined);
      return;
    }
    if (mode === 'qr') {
      if (visual?.kind === 'qr') return;
      const defaultUrl =
        commentUrl ||
        (locale === 'fr'
          ? 'https://lelong.ai.studio/fr/ai-studio/linkedin-slides'
          : 'https://lelong.ai.studio/ai-studio/linkedin-slides');
      onChangeVisual({
        kind: 'qr',
        url: defaultUrl,
        label: locale === 'fr' ? 'Scanner pour ouvrir' : 'Scan to explore',
      });
      return;
    }
    // Switching to 'image' keeps existing image or waits for user upload/preset
    if (visual?.kind === 'qr') {
      onChangeVisual(undefined);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const nameNoExt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      void processImageBlob(file, nameNoExt);
      return;
    }
    const droppedText = e.dataTransfer.getData('text/plain')?.trim() ?? '';
    if (droppedText && isExternalHttpUrl(droppedText)) {
      setWarningMsg(copy.visualPicker.corsWarning);
    }
  }

  function handleDropzonePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    const items = e.clipboardData?.items;
    if (items) {
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            void processImageBlob(blob);
            return;
          }
        }
      }
    }
    const text = e.clipboardData?.getData('text/plain')?.trim() ?? '';
    if (text && isExternalHttpUrl(text)) {
      e.preventDefault();
      setWarningMsg(copy.visualPicker.corsWarning);
    }
  }

  const qrMatrix = useMemo(() => {
    if (visual?.kind !== 'qr' || !isValidQrUrl(visual.url)) return null;
    return buildQrMatrix(visual.url);
  }, [visual]);

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {copy.visualPicker.sectionTitle}
        </span>

        <div
          role="group"
          aria-label={copy.visualPicker.sectionTitle}
          className="inline-flex rounded-lg bg-zinc-200/80 p-0.5 dark:bg-zinc-900"
        >
          {(
            [
              { id: 'none' as const, label: copy.visualPicker.modeNone, icon: X },
              { id: 'image' as const, label: copy.visualPicker.modeImage, icon: ImageIcon },
              { id: 'qr' as const, label: copy.visualPicker.modeQr, icon: QrCode },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectMode(tab.id)}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {warningMsg && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{warningMsg}</span>
        </div>
      )}

      {/* IMAGE SELECTION PANEL */}
      {activeMode === 'image' && (
        <div className="mt-3.5 space-y-4">
          {/* Dropzone + File + Paste */}
          <div
            tabIndex={0}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onPaste={handleDropzonePaste}
            className={`rounded-lg border-2 border-dashed p-3.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              dragActive
                ? 'border-blue-500 bg-blue-50/70 dark:border-cyan-400 dark:bg-cyan-950/30'
                : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const nameNoExt = file.name
                    .replace(/\.[^.]+$/, '')
                    .replace(/[-_]+/g, ' ');
                  void processImageBlob(file, nameNoExt);
                }
                e.target.value = '';
              }}
            />

            <div className="flex flex-col items-center gap-1.5">
              <Upload
                className="h-5 w-5 text-blue-600 dark:text-cyan-400"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {busy
                  ? copy.visualPicker.compressingLabel
                  : copy.visualPicker.dropzoneTitle}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {copy.visualPicker.dropzoneHint}
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.visualPicker.chooseFileBtn}
                </button>
                {visual?.kind === 'image' && (
                  <button
                    type="button"
                    onClick={() => handleSelectMode('none')}
                    className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                    {copy.visualPicker.removeVisualBtn}
                  </button>
                )}
              </div>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                {copy.visualPicker.pasteHint}
              </p>
            </div>
          </div>

          {/* Active Image Metadata & Framing */}
          {visual?.kind === 'image' && (
            <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={visual.src}
                    alt={visual.alt || copy.visualPicker.imageReadyLabel}
                    className={`h-full w-full ${
                      visual.fit === 'cover' ? 'object-cover' : 'object-contain'
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.visualPicker.imageReadyLabel}</span>
                    {lastKb !== null && (
                      <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                        (~{lastKb} KB)
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {copy.visualPicker.fitLabel}:
                    </span>
                    {(['contain', 'cover'] as SlideImageFit[]).map((fit) => (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => onChangeVisual({ ...visual, fit })}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                          visual.fit === fit
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-cyan-400 dark:bg-cyan-950/40 dark:text-cyan-300'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {fit === 'contain'
                          ? copy.visualPicker.fitContain
                          : copy.visualPicker.fitCover}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="slide-visual-alt"
                    className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.visualPicker.altLabel}
                  </label>
                  <input
                    id="slide-visual-alt"
                    type="text"
                    value={visual.alt}
                    placeholder={copy.visualPicker.altPlaceholder}
                    onChange={(e) =>
                      onChangeVisual({ ...visual, alt: e.target.value })
                    }
                    className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
                <div>
                  <label
                    htmlFor="slide-visual-caption"
                    className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.visualPicker.captionLabel}
                  </label>
                  <input
                    id="slide-visual-caption"
                    type="text"
                    value={visual.caption ?? ''}
                    placeholder={copy.visualPicker.captionPlaceholder}
                    onChange={(e) =>
                      onChangeVisual({
                        ...visual,
                        caption: e.target.value || undefined,
                      })
                    }
                    className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Built-in Studio & Portfolio Presets */}
          <div>
            <p className="mb-2 text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
              {copy.visualPicker.presetsHeading}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {BUILT_IN_SLIDE_PRESETS.map((preset) => {
                const { title, alt } = getPresetImageLabel(preset, locale);
                const selected =
                  visual?.kind === 'image' && visual.src === preset.src;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setWarningMsg(null);
                      setLastKb(null);
                      onChangeVisual({
                        kind: 'image',
                        src: preset.src,
                        alt,
                        fit:
                          preset.src.endsWith('.svg') ||
                          preset.id === 'servant-studio-live'
                            ? 'contain'
                            : 'cover',
                        ...(visual?.kind === 'image' && visual.caption
                          ? { caption: visual.caption }
                          : {}),
                      });
                    }}
                    className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all ${
                      selected
                        ? 'border-blue-600 ring-2 ring-blue-600/20 dark:border-cyan-400 dark:ring-cyan-400/20'
                        : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.src}
                        alt={title}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    <span className="truncate px-2 py-1 text-[10px] font-medium text-zinc-700 dark:text-zinc-300">
                      {title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* QR CODE PANEL */}
      {activeMode === 'qr' && visual?.kind === 'qr' && (
        <div className="mt-3.5 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            {/* Live QR Mini Preview on White Quiet Zone */}
            <div className="flex shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white p-2.5 shadow-2xs dark:border-zinc-700">
              {qrMatrix ? (
                <svg
                  viewBox={`0 0 ${qrMatrix.size + 4} ${qrMatrix.size + 4}`}
                  className="h-20 w-20"
                  role="img"
                  aria-label={visual.label || visual.url}
                >
                  <rect
                    width={qrMatrix.size + 4}
                    height={qrMatrix.size + 4}
                    fill="#FFFFFF"
                  />
                  {qrMatrix.modules.map((dark, idx) => {
                    if (!dark) return null;
                    const x = (idx % qrMatrix.size) + 2;
                    const y = Math.floor(idx / qrMatrix.size) + 2;
                    return (
                      <rect
                        key={idx}
                        x={x}
                        y={y}
                        width={1}
                        height={1}
                        fill="#111827"
                      />
                    );
                  })}
                </svg>
              ) : (
                <div className="flex h-20 w-20 items-center justify-center text-zinc-400">
                  <QrCode className="h-8 w-8" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="slide-qr-url"
                    className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.visualPicker.qrUrlLabel}
                  </label>
                  {commentUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeVisual({ ...visual, url: commentUrl })
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 dark:border-cyan-900 dark:bg-cyan-950/50 dark:text-cyan-300"
                    >
                      <Link2 className="h-3 w-3" aria-hidden="true" />
                      {copy.visualPicker.useFirstCommentUrlBtn}
                    </button>
                  )}
                </div>
                <input
                  id="slide-qr-url"
                  type="url"
                  value={visual.url}
                  placeholder={copy.visualPicker.qrUrlPlaceholder}
                  onChange={(e) =>
                    onChangeVisual({ ...visual, url: e.target.value })
                  }
                  className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </div>

              <div>
                <label
                  htmlFor="slide-qr-label"
                  className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  {copy.visualPicker.qrLabelField}
                </label>
                <input
                  id="slide-qr-label"
                  type="text"
                  value={visual.label ?? ''}
                  placeholder={copy.visualPicker.qrLabelPlaceholder}
                  onChange={(e) =>
                    onChangeVisual({
                      ...visual,
                      label: e.target.value || undefined,
                    })
                  }
                  className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                />
              </div>
            </div>
          </div>

          {!isValidQrUrl(visual.url) ? (
            <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
              {copy.visualPicker.qrInvalidHint}
            </p>
          ) : visual.url.trim().length > 120 ? (
            <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
              {copy.visualPicker.qrLongUrlHint}
            </p>
          ) : (
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {copy.visualPicker.qrMobileTip}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
