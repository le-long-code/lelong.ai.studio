'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Film,
  ImageDown,
  Loader2,
  Square,
  X,
} from 'lucide-react';
import {
  assessFastCopyEligibility,
  formatYouTubeMetadataText,
  getProjectTotalDuration,
  getTargetDimensions,
  type AspectRatioPreset,
  type ExportResolution,
  type FrameExtractTarget,
  type VideoProject,
} from '@/lib/video-builder';
import type { VideoBuilderCopy } from '@/lib/video-builder-copy';
import { loadMediaBlob } from '@/lib/video-builder-store';
import { formatStorageBytes, formatTimelineClock } from '@/lib/video-builder-timeline';
import {
  evaluateMobileWasmGuardrails,
  exportProjectWithFfmpegWorker,
  isAbortError,
  type FfmpegExportPhase,
  type FfmpegExportResult,
  type FfmpegWorkerProgress,
} from '@/lib/video-ffmpeg-worker';
import { extractFirstFramePng, extractLastFramePng } from '@/lib/video-frame-utils';

interface YouTubeExportModalProps {
  open: boolean;
  project: VideoProject;
  copy: VideoBuilderCopy;
  onClose: () => void;
  onUpdateProject: (patch: Partial<VideoProject>) => void;
}

const EXPORT_PHASES: FfmpegExportPhase[] = [
  'loading-clips',
  'normalizing',
  'muxing-audio',
  'finalizing',
];

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function YouTubeExportModal({
  open,
  project,
  copy,
  onClose,
  onUpdateProject,
}: YouTubeExportModalProps) {
  const abortRef = useRef<AbortController | null>(null);
  const [forceReencode, setForceReencode] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState<FfmpegWorkerProgress | null>(null);
  const [result, setResult] = useState<FfmpegExportResult | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [abortedNote, setAbortedNote] = useState<string | null>(null);
  const [thumbBusy, setThumbBusy] = useState<FrameExtractTarget | null>(null);
  const [thumbStatus, setThumbStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedMeta, setCopiedMeta] = useState(false);

  const dims = getTargetDimensions(project.aspectRatio, project.resolution);
  const totalDur = getProjectTotalDuration(project);
  const eligibility = useMemo(() => assessFastCopyEligibility(project), [project]);
  const isNormalized = forceReencode || !eligibility.eligible;
  const guardrails = useMemo(() => evaluateMobileWasmGuardrails(project), [project]);
  const youtubeText = useMemo(() => formatYouTubeMetadataText(project), [project]);
  const visiblePhases = isNormalized && project.audioTrack
    ? EXPORT_PHASES
    : EXPORT_PHASES.filter((p) => p !== 'muxing-audio');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exporting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, exporting, onClose]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!open) return null;

  async function handleStartExport() {
    if (project.clips.length === 0 || exporting) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setExporting(true);
    setResult(null);
    setExportError(null);
    setAbortedNote(null);
    setProgress({ phase: 'loading-clips', percent: 2, ratio: 0 });
    try {
      const exported = await exportProjectWithFfmpegWorker({
        project,
        signal: controller.signal,
        forceReencode,
        onProgress: setProgress,
      });
      setResult(exported);
    } catch (err) {
      if (isAbortError(err)) setAbortedNote(copy.exportKit.abortedNote);
      else {
        const msg = err instanceof Error ? err.message : typeof err === 'string' && err.trim() ? err : 'Unknown error';
        setExportError(`${copy.exportKit.renderErrorPrefix} ${msg}`);
      }
    } finally {
      abortRef.current = null;
      setExporting(false);
    }
  }

  async function handleExtractThumb(target: FrameExtractTarget) {
    const clip = target === 'first' ? project.clips[0] : project.clips[project.clips.length - 1];
    if (!clip || thumbBusy) return;
    setThumbBusy(target);
    setThumbStatus(null);
    try {
      const blob = await loadMediaBlob(clip.blobId);
      if (!blob) throw new Error(copy.exportKit.thumbErrorNote);
      const extracted = target === 'first'
        ? await extractFirstFramePng(clip, blob, true)
        : await extractLastFramePng(clip, blob, true);
      triggerBlobDownload(extracted.blob, extracted.filename);
      setThumbStatus({ ok: true, text: `${copy.exportKit.thumbReadyNote}: ${extracted.filename}` });
    } catch {
      setThumbStatus({ ok: false, text: copy.exportKit.thumbErrorNote });
    } finally {
      setThumbBusy(null);
    }
  }

  function handleClose() {
    if (exporting) abortRef.current?.abort();
    onClose();
  }

  const activePhaseIdx = progress ? visiblePhases.indexOf(progress.phase) : -1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="yt-export-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => { if (e.target === e.currentTarget && !exporting) onClose(); }}
    >
      <div className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-4 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="min-w-0">
            <h2 id="yt-export-modal-title" className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
              {copy.exportKit.modalTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {copy.exportKit.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.exportKit.closeModalAria}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {project.clips.length === 0 && (
            <p role="status" className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              {copy.exportKit.emptyClipsNotice}
            </p>
          )}

          {guardrails.shouldWarn && (
            <div role="status" className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                {guardrails.reasons.includes('size-exceeds-250mb') && <p>{copy.storage.mobileRamWarning}</p>}
                {guardrails.reasons.includes('mobile-1080p') && <p>{copy.exportKit.mobile1080pWarning}</p>}
              </div>
            </div>
          )}

          {/* Export Configuration Summary & Controls */}
          <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{copy.exportKit.summaryHeading}</h3>
              <p className="font-mono text-xs text-zinc-600 tabular-nums dark:text-zinc-400">
                {project.aspectRatio} ({dims.width}×{dims.height}) · {formatTimelineClock(totalDur, false)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div role="group" aria-label={copy.exportKit.aspectSummaryLabel} className="inline-flex rounded-lg bg-zinc-200/70 p-1 dark:bg-zinc-900">
                {(['16:9', '9:16'] as AspectRatioPreset[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    disabled={exporting}
                    aria-pressed={project.aspectRatio === ratio}
                    onClick={() => onUpdateProject({ aspectRatio: ratio })}
                    className={`min-h-8 rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${project.aspectRatio === ratio ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50' : 'text-zinc-600 dark:text-zinc-400'}`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
              <div role="group" aria-label={copy.exportKit.resolutionSummaryLabel} className="inline-flex rounded-lg bg-zinc-200/70 p-1 dark:bg-zinc-900">
                {(['720p', '1080p'] as ExportResolution[]).map((res) => (
                  <button
                    key={res}
                    type="button"
                    disabled={exporting}
                    aria-pressed={project.resolution === res}
                    onClick={() => onUpdateProject({ resolution: res })}
                    className={`min-h-8 rounded-md px-2.5 font-mono text-xs font-semibold whitespace-nowrap transition-colors ${project.resolution === res ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50' : 'text-zinc-600 dark:text-zinc-400'}`}
                  >
                    {res}
                  </button>
                ))}
              </div>
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {copy.exportKit.modeLabel}: {isNormalized ? copy.exportKit.modeBadgeNormalized : copy.exportKit.modeBadgeFast}
              </span>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                disabled={exporting}
                checked={forceReencode}
                onChange={(e) => setForceReencode(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
              />
              <span>{copy.exportKit.forceNormalizeLabel}</span>
            </label>
          </div>

          {/* Render Progress & Action Controls */}
          <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            {(exporting || progress) && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {progress ? copy.exportKit.phases[progress.phase] : ''}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-blue-600 dark:text-cyan-400">
                    {progress?.percent ?? 0}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress?.percent ?? 0}
                  className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                >
                  <div
                    className="h-full bg-blue-600 transition-all duration-150 dark:bg-cyan-400"
                    style={{ width: `${progress?.percent ?? 0}%` }}
                  />
                </div>
                <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {visiblePhases.map((phase, idx) => {
                    const done = result !== null || idx < activePhaseIdx;
                    const active = exporting && idx === activePhaseIdx;
                    return (
                      <li key={phase} className={`inline-flex items-center gap-1 ${active ? 'font-semibold text-blue-600 dark:text-cyan-400' : done ? 'text-emerald-700 dark:text-emerald-400' : ''}`}>
                        {done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                        <span>{copy.exportKit.phases[phase]}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={project.clips.length === 0 || exporting}
                onClick={() => void handleStartExport()}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Film className="h-3.5 w-3.5" aria-hidden="true" />}
                {result ? copy.exportKit.reRenderBtn : copy.exportKit.startRenderBtn}
              </button>

              {exporting && (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 whitespace-nowrap hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-rose-600 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-300"
                >
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.exportKit.abortRenderBtn}
                </button>
              )}

              {result && (
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(result.blob, result.filename)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.exportKit.downloadMp4Btn} ({formatStorageBytes(result.sizeBytes)})
                </button>
              )}
            </div>

            {result && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{copy.exportKit.renderSuccessNote}: {result.filename}</p>}
            {abortedNote && <p role="status" className="text-xs font-medium text-amber-700 dark:text-amber-300">{abortedNote}</p>}
            {exportError && <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">{exportError}</p>}
          </div>

          {/* Thumbnail Keyframe PNG Downloads */}
          <div className="space-y-2.5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{copy.exportKit.thumbnailsHeading}</h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={project.clips.length === 0 || thumbBusy !== null}
                onClick={() => void handleExtractThumb('first')}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                {thumbBusy === 'first' ? copy.exportKit.extractingThumbBtn : copy.exportKit.downloadFirstThumbBtn}
              </button>
              <button
                type="button"
                disabled={project.clips.length === 0 || thumbBusy !== null}
                onClick={() => void handleExtractThumb('last')}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                {thumbBusy === 'last' ? copy.exportKit.extractingThumbBtn : copy.exportKit.downloadLastThumbBtn}
              </button>
            </div>
            {thumbStatus && (
              <p className={`text-xs font-medium ${thumbStatus.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {thumbStatus.text}
              </p>
            )}
          </div>

          {/* Editable YouTube Metadata + Copy-Ready Chapters */}
          <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="yt-meta-title" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {copy.exportKit.youtubeTitleLabel}
                </label>
                <input
                  id="yt-meta-title"
                  type="text"
                  value={project.title}
                  onChange={(e) => onUpdateProject({ title: e.target.value })}
                  className="mt-1 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>
              <div>
                <label htmlFor="yt-meta-tags" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {copy.exportKit.youtubeTagsLabel}
                </label>
                <input
                  id="yt-meta-tags"
                  type="text"
                  value={project.tags.join(', ')}
                  placeholder={copy.exportKit.youtubeTagsPlaceholder}
                  onChange={(e) => onUpdateProject({ tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                  className="mt-1 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>
            </div>

            <div>
              <label htmlFor="yt-meta-desc" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {copy.exportKit.youtubeDescLabel}
              </label>
              <textarea
                id="yt-meta-desc"
                rows={2}
                value={project.description}
                placeholder={copy.exportKit.youtubeDescPlaceholder}
                onChange={(e) => onUpdateProject({ description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{copy.exportKit.metadataHeading}</h3>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(youtubeText).then(() => {
                    setCopiedMeta(true);
                    setTimeout(() => setCopiedMeta(false), 1800);
                  });
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold text-zinc-800 whitespace-nowrap hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                {copiedMeta ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copiedMeta ? copy.exportKit.copiedLabel : copy.exportKit.copyMetadataBtn}
              </button>
            </div>
            <pre className="max-h-36 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] leading-relaxed text-zinc-700 whitespace-pre-wrap dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
              {youtubeText}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
