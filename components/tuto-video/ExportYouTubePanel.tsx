'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  Check,
  ChevronDown,
  Copy,
  Download,
  Film,
  ImageDown,
  Loader2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  buildTutoCaptionCues,
  buildTutoCaptionFilename,
  generateTutoSrt,
  generateTutoVtt,
  getEffectiveSlideDurationSec,
  type TutoCaptionFormat,
  type TutoVideoProject,
} from '@/lib/tuto-video';
import type { TutoVideoCopy } from '@/lib/tuto-video-copy';
import type { TutoVideoExportOptions } from '@/lib/tuto-video-export';
import {
  buildTutoSlideThumbnailPng,
  buildTutoYouTubeMetadataKit,
  exportTutoProjectToMp4,
  type TutoFfmpegExportProgress,
} from '@/lib/tuto-video-ffmpeg';
import { loadTutoMediaBlob } from '@/lib/tuto-video-store';
import { formatStorageBytes, formatTimelineClock } from '@/lib/video-builder-timeline';
import type {
  AudioExportBitrate,
  VideoCrfQuality,
  VideoEncoderPreset,
} from '@/lib/video-ffmpeg-export';

interface ExportYouTubePanelProps {
  project: TutoVideoProject;
  copy: TutoVideoCopy;
  sectionId?: string;
}

interface ExportedArtifactUrls {
  projectId: string;
  mp4Url: string;
  mp4Filename: string;
  mp4SizeBytes: number;
  thumbUrl: string;
  thumbFilename: string;
  thumbSizeBytes: number;
}

type CopyFieldKey = 'title' | 'description' | 'chapters' | 'tags' | 'full' | 'srt';

function triggerBlobDownload(url: string, filename: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

export default function ExportYouTubePanel({
  project,
  copy,
  sectionId = 'tuto-export-panel',
}: ExportYouTubePanelProps) {
  const [exportOptions, setExportOptions] = useState<
    Required<
      Pick<
        TutoVideoExportOptions,
        'preset' | 'crf' | 'audioBitrate' | 'faststart' | 'transitionsEnabled'
      >
    >
  >({
    preset: 'ultrafast',
    crf: 23,
    audioBitrate: '128k',
    faststart: true,
    transitionsEnabled: true,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState<TutoFfmpegExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exported, setExported] = useState<ExportedArtifactUrls | null>(null);
  const [thumbBusy, setThumbBusy] = useState(false);
  const [copiedField, setCopiedField] = useState<CopyFieldKey | null>(null);
  const [captionFallbackSlideText, setCaptionFallbackSlideText] = useState(false);
  const [showCaptionPreview, setShowCaptionPreview] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const activeUrlsRef = useRef<{ mp4Url?: string; thumbUrl?: string }>({});

  useEffect(() => {
    const refSnapshot = activeUrlsRef.current;
    return () => {
      if (refSnapshot.mp4Url) URL.revokeObjectURL(refSnapshot.mp4Url);
      if (refSnapshot.thumbUrl) URL.revokeObjectURL(refSnapshot.thumbUrl);
    };
  }, []);

  const youtubeKit = useMemo(() => buildTutoYouTubeMetadataKit(project), [project]);

  const captionCues = useMemo(
    () =>
      buildTutoCaptionCues(project, {
        transitionsEnabled: exportOptions.transitionsEnabled,
        source: captionFallbackSlideText ? 'notes-or-slide' : 'speaker-notes',
      }),
    [project, exportOptions.transitionsEnabled, captionFallbackSlideText]
  );

  const srtText = useMemo(
    () =>
      generateTutoSrt(project, {
        transitionsEnabled: exportOptions.transitionsEnabled,
        source: captionFallbackSlideText ? 'notes-or-slide' : 'speaker-notes',
      }),
    [project, exportOptions.transitionsEnabled, captionFallbackSlideText]
  );

  const vttText = useMemo(
    () =>
      generateTutoVtt(project, {
        transitionsEnabled: exportOptions.transitionsEnabled,
        source: captionFallbackSlideText ? 'notes-or-slide' : 'speaker-notes',
      }),
    [project, exportOptions.transitionsEnabled, captionFallbackSlideText]
  );

  const totalDurationSec = useMemo(
    () =>
      project.slides.reduce((sum, scene) => sum + getEffectiveSlideDurationSec(scene), 0),
    [project.slides]
  );

  const activeExported =
    exported && exported.projectId === project.id ? exported : null;

  function revokeOldArtifacts() {
    if (activeUrlsRef.current.mp4Url) {
      URL.revokeObjectURL(activeUrlsRef.current.mp4Url);
      activeUrlsRef.current.mp4Url = undefined;
    }
    if (activeUrlsRef.current.thumbUrl) {
      URL.revokeObjectURL(activeUrlsRef.current.thumbUrl);
      activeUrlsRef.current.thumbUrl = undefined;
    }
  }

  async function handleExportMp4() {
    if (project.slides.length === 0 || exporting) return;
    setExportError(null);
    setExporting(true);
    setProgress({ phase: 'rasterizing-slides', progress: 0.04, totalSlides: project.slides.length });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await exportTutoProjectToMp4({
        project,
        loadBlob: loadTutoMediaBlob,
        exportOptions: {
          resolution: project.resolution,
          preset: exportOptions.preset,
          crf: exportOptions.crf,
          audioBitrate: exportOptions.audioBitrate,
          faststart: exportOptions.faststart,
          transitionsEnabled: exportOptions.transitionsEnabled,
        },
        onProgress: (prog) => setProgress(prog),
        signal: controller.signal,
      });

      revokeOldArtifacts();
      const mp4Url = URL.createObjectURL(result.mp4Blob);
      const thumbUrl = URL.createObjectURL(result.thumbnailBlob);
      activeUrlsRef.current = { mp4Url, thumbUrl };

      setExported({
        projectId: project.id,
        mp4Url,
        mp4Filename: result.mp4Filename,
        mp4SizeBytes: result.mp4SizeBytes,
        thumbUrl,
        thumbFilename: result.thumbnailFilename,
        thumbSizeBytes: result.thumbnailSizeBytes,
      });

      triggerBlobDownload(mp4Url, result.mp4Filename);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setExportError(copy.exportPanel.cancelledMsg);
      } else {
        setExportError(
          err instanceof Error && err.message
            ? `${copy.exportPanel.failedError} (${err.message})`
            : copy.exportPanel.failedError
        );
      }
    } finally {
      abortRef.current = null;
      setExporting(false);
    }
  }

  async function handleDownloadThumbnail() {
    if (activeExported) {
      triggerBlobDownload(activeExported.thumbUrl, activeExported.thumbFilename);
      return;
    }
    if (thumbBusy || project.slides.length === 0) return;
    setThumbBusy(true);
    setExportError(null);
    try {
      const { blob, filename } = await buildTutoSlideThumbnailPng(project);
      const url = URL.createObjectURL(blob);
      triggerBlobDownload(url, filename);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      setExportError(copy.stage.pngError);
    } finally {
      setThumbBusy(false);
    }
  }

  function handleCopyField(field: CopyFieldKey, text: string) {
    if (!text.trim() || typeof navigator === 'undefined' || !navigator.clipboard) return;
    void navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedField(field);
        setTimeout(() => {
          setCopiedField((prev) => (prev === field ? null : prev));
        }, 1800);
      })
      .catch(() => {});
  }

  function handleDownloadCaptions(format: TutoCaptionFormat) {
    if (captionCues.length === 0) return;
    const content = format === 'srt' ? srtText : vttText;
    const mimeType =
      format === 'srt' ? 'text/plain;charset=utf-8' : 'text/vtt;charset=utf-8';
    const blob = new Blob([content], { type: mimeType });
    const filename = buildTutoCaptionFilename(project, format);
    const url = URL.createObjectURL(blob);
    triggerBlobDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function renderPhaseLabel(prog: TutoFfmpegExportProgress): string {
    switch (prog.phase) {
      case 'rasterizing-slides':
        return typeof prog.slideIndex === 'number' && typeof prog.totalSlides === 'number'
          ? `${copy.exportPanel.phaseRasterizing} (${prog.slideIndex + 1}/${prog.totalSlides})`
          : copy.exportPanel.phaseRasterizing;
      case 'loading-core':
        return copy.exportPanel.phaseLoadingCore;
      case 'writing-inputs':
        return copy.exportPanel.phaseWritingInputs;
      case 'encoding':
        return copy.exportPanel.phaseEncoding;
      case 'finalizing':
        return copy.exportPanel.phaseFinalizing;
    }
  }

  const tagsCombined = [youtubeKit.tagsText, youtubeKit.hashtagsText]
    .filter(Boolean)
    .join('\n');

  return (
    <section
      id={sectionId}
      aria-labelledby="tuto-export-panel-heading"
      data-testid="tuto-export-youtube-panel"
      className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-[#111114]"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="max-w-2xl">
          <h2
            id="tuto-export-panel-heading"
            className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50"
          >
            {copy.exportPanel.heading}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {copy.exportPanel.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400 shrink-0">
          <span>{project.aspectRatio}</span>
          <span aria-hidden="true">·</span>
          <span>{project.resolution}</span>
          <span aria-hidden="true">·</span>
          <span>{formatTimelineClock(totalDurationSec, false)}</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: FFmpeg WASM MP4 Export & Slide 1 Thumbnail */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="tuto-export-mp4-btn"
              disabled={project.slides.length === 0 || exporting}
              onClick={() => void handleExportMp4()}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Film className="h-4 w-4" aria-hidden="true" />
              )}
              {exporting ? copy.exportPanel.exportingBtn : copy.exportPanel.exportMp4Btn}
            </button>

            {exporting && (
              <button
                type="button"
                data-testid="tuto-export-cancel-btn"
                onClick={() => abortRef.current?.abort()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.exportPanel.cancelBtn}
              </button>
            )}

            <button
              type="button"
              data-testid="tuto-download-thumbnail-btn"
              disabled={project.slides.length === 0 || thumbBusy || exporting}
              onClick={() => void handleDownloadThumbnail()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
              {thumbBusy
                ? copy.exportPanel.generatingThumbnailBtn
                : copy.exportPanel.downloadThumbnailBtn}
            </button>
          </div>

          {/* Progress Feedback */}
          {exporting && progress && (
            <div data-testid="tuto-export-progress" className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                <span className="truncate font-medium">{renderPhaseLabel(progress)}</span>
                <span className="font-mono font-semibold tabular-nums shrink-0">
                  {Math.round(progress.progress * 100)}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={Math.round(progress.progress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
              >
                <div
                  className="h-full bg-blue-600 transition-all duration-200 dark:bg-cyan-400"
                  style={{ width: `${Math.max(4, Math.round(progress.progress * 100))}%` }}
                />
              </div>
            </div>
          )}

          {exportError && (
            <p
              role="alert"
              data-testid="tuto-export-error"
              className="text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {exportError}
            </p>
          )}

          {/* Export Ready Artifacts (MP4 + Slide 1 Thumbnail Preview) */}
          {activeExported && !exporting && (
            <div
              data-testid="tuto-export-ready"
              className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {copy.exportPanel.readyHeading} · {activeExported.mp4Filename}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-600 dark:text-zinc-400">
                    MP4: {formatStorageBytes(activeExported.mp4SizeBytes)} · PNG:{' '}
                    {formatStorageBytes(activeExported.thumbSizeBytes)}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="tuto-export-download-mp4-again"
                  onClick={() =>
                    triggerBlobDownload(activeExported.mp4Url, activeExported.mp4Filename)
                  }
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-emerald-700 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.exportPanel.downloadMp4AgainBtn}
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeExported.thumbUrl}
                  alt={copy.exportPanel.thumbnailHeading}
                  referrerPolicy="no-referrer"
                  className="h-16 w-28 shrink-0 rounded-md border border-zinc-200 object-cover dark:border-zinc-800"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {copy.exportPanel.thumbnailHeading}
                  </p>
                  <p className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {activeExported.thumbFilename}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Encoding Settings Disclosure */}
          <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <button
              type="button"
              aria-expanded={showAdvanced}
              aria-controls="tuto-advanced-export-settings"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="flex min-h-9 w-full items-center justify-between gap-2 text-xs font-semibold text-zinc-800 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-200 dark:hover:text-cyan-400"
            >
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {copy.exportPanel.advancedSettingsLabel}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                  showAdvanced ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {showAdvanced && (
              <div
                id="tuto-advanced-export-settings"
                className="mt-3 space-y-3.5 border-t border-zinc-200/70 pt-3 text-xs dark:border-zinc-800"
              >
                <div>
                  <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                    {copy.exportPanel.presetLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={copy.exportPanel.presetLabel}
                    className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                  >
                    {(
                      [
                        { id: 'ultrafast', label: copy.exportPanel.presetUltrafast },
                        { id: 'superfast', label: copy.exportPanel.presetSuperfast },
                        { id: 'veryfast', label: copy.exportPanel.presetVeryfast },
                      ] as { id: VideoEncoderPreset; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={exporting}
                        aria-pressed={exportOptions.preset === opt.id}
                        onClick={() =>
                          setExportOptions((prev) => ({ ...prev, preset: opt.id }))
                        }
                        className={`min-h-8 rounded-md px-2 text-[11px] font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
                          exportOptions.preset === opt.id
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                    {copy.exportPanel.crfLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={copy.exportPanel.crfLabel}
                    className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                  >
                    {(
                      [
                        { value: 20, label: copy.exportPanel.crfHigh },
                        { value: 23, label: copy.exportPanel.crfBalanced },
                        { value: 28, label: copy.exportPanel.crfCompact },
                      ] as { value: VideoCrfQuality; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={exporting}
                        aria-pressed={exportOptions.crf === opt.value}
                        onClick={() =>
                          setExportOptions((prev) => ({ ...prev, crf: opt.value }))
                        }
                        className={`min-h-8 rounded-md px-2 text-[11px] font-semibold tabular-nums whitespace-nowrap transition-colors disabled:opacity-50 ${
                          exportOptions.crf === opt.value
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                    {copy.exportPanel.audioBitrateLabel}
                  </span>
                  <div
                    role="group"
                    aria-label={copy.exportPanel.audioBitrateLabel}
                    className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                  >
                    {(['96k', '128k', '192k'] as AudioExportBitrate[]).map((bitrate) => (
                      <button
                        key={bitrate}
                        type="button"
                        disabled={exporting}
                        aria-pressed={exportOptions.audioBitrate === bitrate}
                        onClick={() =>
                          setExportOptions((prev) => ({ ...prev, audioBitrate: bitrate }))
                        }
                        className={`min-h-8 rounded-md px-2 font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap transition-colors disabled:opacity-50 ${
                          exportOptions.audioBitrate === bitrate
                            ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        {bitrate}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-0.5">
                  <label className="flex cursor-pointer items-center gap-2 text-zinc-700 dark:text-zinc-300">
                    <input
                      type="checkbox"
                      disabled={exporting}
                      checked={exportOptions.transitionsEnabled}
                      onChange={(e) =>
                        setExportOptions((prev) => ({
                          ...prev,
                          transitionsEnabled: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
                    />
                    <span>{copy.exportPanel.transitionsToggleLabel}</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-zinc-700 dark:text-zinc-300">
                    <input
                      type="checkbox"
                      disabled={exporting}
                      checked={exportOptions.faststart}
                      onChange={(e) =>
                        setExportOptions((prev) => ({
                          ...prev,
                          faststart: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
                    />
                    <span>{copy.exportPanel.faststartToggleLabel}</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Optional Subtitles / Captions (.srt / .vtt) */}
          <div
            data-testid="tuto-captions-panel"
            className="space-y-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  <Captions className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
                  {copy.exportPanel.captionsHeading}
                </h3>
                <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {copy.exportPanel.captionsSubtitle}
                </p>
              </div>
              <span
                data-testid="tuto-captions-cue-count"
                className="font-mono text-[11px] font-semibold tabular-nums text-zinc-500 whitespace-nowrap shrink-0 dark:text-zinc-400"
              >
                {captionCues.length} {copy.exportPanel.captionsCueUnit}
              </span>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                data-testid="tuto-captions-fallback-toggle"
                checked={captionFallbackSlideText}
                onChange={(e) => setCaptionFallbackSlideText(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
              />
              <span>{copy.exportPanel.captionsFallbackToggle}</span>
            </label>

            {captionCues.length === 0 ? (
              <p
                data-testid="tuto-captions-empty"
                className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400"
              >
                {copy.exportPanel.captionsEmptyHint}
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="tuto-download-srt-btn"
                    onClick={() => handleDownloadCaptions('srt')}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.exportPanel.downloadSrtBtn}
                  </button>

                  <button
                    type="button"
                    data-testid="tuto-download-vtt-btn"
                    onClick={() => handleDownloadCaptions('vtt')}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.exportPanel.downloadVttBtn}
                  </button>

                  <button
                    type="button"
                    data-testid="tuto-copy-srt-btn"
                    onClick={() => handleCopyField('srt', srtText)}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {copiedField === 'srt' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedField === 'srt'
                      ? copy.exportPanel.copiedLabel
                      : copy.exportPanel.copySrtBtn}
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    aria-expanded={showCaptionPreview}
                    aria-controls="tuto-captions-preview"
                    onClick={() => setShowCaptionPreview((prev) => !prev)}
                    className="flex min-h-8 w-full items-center justify-between gap-2 text-[11px] font-semibold text-zinc-600 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-cyan-400"
                  >
                    <span>{copy.exportPanel.captionsPreviewLabel}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        showCaptionPreview ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {showCaptionPreview && (
                    <pre
                      id="tuto-captions-preview"
                      data-testid="tuto-captions-preview"
                      className="mt-1.5 max-h-40 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-[11px] leading-relaxed text-zinc-700 whitespace-pre-wrap dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                    >
                      {srtText}
                    </pre>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Copyable YouTube Metadata Kit (Title, Description, Chapters, Tags) */}
        <div className="space-y-4 border-t border-zinc-200 pt-4 lg:col-span-7 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0 dark:border-zinc-800">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {copy.exportPanel.kitHeading}
              </h3>
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                {copy.exportPanel.kitSubtitle}
              </p>
            </div>

            <button
              type="button"
              data-testid="tuto-copy-full-kit-btn"
              onClick={() => handleCopyField('full', youtubeKit.fullKitText)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {copiedField === 'full' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copiedField === 'full'
                ? copy.exportPanel.copiedLabel
                : copy.exportPanel.copyAllKitBtn}
            </button>
          </div>

          <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
            {/* Title */}
            <div className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {copy.exportPanel.titleLabel}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                  {youtubeKit.title}
                </p>
              </div>
              <button
                type="button"
                data-testid="tuto-copy-title-btn"
                onClick={() => handleCopyField('title', youtubeKit.title)}
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-[11px] font-semibold text-zinc-700 whitespace-nowrap shrink-0 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copiedField === 'title' ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                {copiedField === 'title' ? copy.exportPanel.copiedLabel : copy.exportPanel.copyBtn}
              </button>
            </div>

            {/* Description */}
            <div className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {copy.exportPanel.descriptionLabel}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {youtubeKit.description || copy.exportPanel.noDescriptionHint}
                </p>
              </div>
              <button
                type="button"
                data-testid="tuto-copy-description-btn"
                disabled={!youtubeKit.description}
                onClick={() => handleCopyField('description', youtubeKit.description)}
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-[11px] font-semibold text-zinc-700 whitespace-nowrap shrink-0 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copiedField === 'description' ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                {copiedField === 'description'
                  ? copy.exportPanel.copiedLabel
                  : copy.exportPanel.copyBtn}
              </button>
            </div>

            {/* Chapters (00:00 ...) */}
            <div className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {copy.exportPanel.chaptersLabel}
                </p>
                <ul className="mt-1 space-y-1 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                  {youtubeKit.chapters.map((ch) => (
                    <li key={`${ch.index}-${ch.timestamp}`} className="flex items-center gap-2">
                      <span className="font-semibold tabular-nums text-blue-600 dark:text-cyan-400 shrink-0">
                        {ch.timestamp}
                      </span>
                      <span className="truncate font-sans">{ch.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                data-testid="tuto-copy-chapters-btn"
                disabled={!youtubeKit.chaptersText}
                onClick={() => handleCopyField('chapters', youtubeKit.chaptersText)}
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-[11px] font-semibold text-zinc-700 whitespace-nowrap shrink-0 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copiedField === 'chapters' ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                {copiedField === 'chapters'
                  ? copy.exportPanel.copiedLabel
                  : copy.exportPanel.copyBtn}
              </button>
            </div>

            {/* Tags & Hashtags (unboxed metadata) */}
            <div className="flex items-start justify-between gap-3 pt-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                  {copy.exportPanel.tagsLabel}
                </p>
                {youtubeKit.tags.length > 0 ? (
                  <div className="mt-0.5 space-y-0.5 text-xs">
                    <p className="text-zinc-800 dark:text-zinc-200">{youtubeKit.tagsText}</p>
                    <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      {youtubeKit.hashtagsText}
                    </p>
                  </div>
                ) : (
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {copy.exportPanel.noTagsHint}
                  </p>
                )}
              </div>
              <button
                type="button"
                data-testid="tuto-copy-tags-btn"
                disabled={!tagsCombined}
                onClick={() => handleCopyField('tags', tagsCombined)}
                className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-[11px] font-semibold text-zinc-700 whitespace-nowrap shrink-0 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copiedField === 'tags' ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                {copiedField === 'tags' ? copy.exportPanel.copiedLabel : copy.exportPanel.copyBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
