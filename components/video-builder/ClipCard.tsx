'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Film,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  clampClipTrims,
  getEffectiveClipDuration,
  type FrameExtractTarget,
  type VideoClipItem,
} from '@/lib/video-builder';
import type { VideoBuilderCopy } from '@/lib/video-builder-copy';
import { loadMediaBlob } from '@/lib/video-builder-store';
import {
  formatStorageBytes,
  formatTimelineClock,
} from '@/lib/video-builder-timeline';
import {
  extractFirstFramePng,
  extractLastFramePng,
} from '@/lib/video-frame-utils';

interface ClipCardProps {
  clip: VideoClipItem;
  index: number;
  totalClips: number;
  isActive: boolean;
  copy: VideoBuilderCopy['timeline'];
  onUpdate: (clipId: string, patch: Partial<VideoClipItem>) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onDelete: (clipId: string) => void;
  onSelectTime?: (index: number) => void;
}

export default function ClipCard({
  clip,
  index,
  totalClips,
  isActive,
  copy,
  onUpdate,
  onMove,
  onDelete,
  onSelectTime,
}: ClipCardProps) {
  const [useTrimmedBounds, setUseTrimmedBounds] = useState(true);
  const [extracting, setExtracting] = useState<FrameExtractTarget | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const effectiveDur = getEffectiveClipDuration(clip);
  const clipIndexStr = String(index + 1).padStart(2, '0');

  function handleTrimChange(field: 'trimStart' | 'trimEnd', rawValue: number) {
    const nextStart = field === 'trimStart' ? rawValue : clip.trimStart;
    const nextEnd = field === 'trimEnd' ? rawValue : clip.trimEnd;
    const clamped = clampClipTrims(clip.duration, nextStart, nextEnd);
    onUpdate(clip.id, clamped);
  }

  async function handleExtractFrame(target: FrameExtractTarget) {
    setExtracting(target);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const blob = await loadMediaBlob(clip.blobId);
      if (!blob) throw new Error(copy.extractError);
      const extracted =
        target === 'first'
          ? await extractFirstFramePng(clip, blob, useTrimmedBounds)
          : await extractLastFramePng(clip, blob, useTrimmedBounds);

      const url = URL.createObjectURL(extracted.blob);
      try {
        const link = document.createElement('a');
        link.href = url;
        link.download = extracted.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } finally {
        URL.revokeObjectURL(url);
      }
      setFeedback(`${copy.extractedSuccess}: ${extracted.filename}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : copy.extractError);
    } finally {
      setExtracting(null);
    }
  }

  return (
    <article
      data-testid={`clip-card-${clip.id}`}
      className={`rounded-xl border p-4 transition-colors ${
        isActive
          ? 'border-blue-600 bg-blue-50/40 dark:border-cyan-400 dark:bg-cyan-950/20'
          : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <button
          type="button"
          onClick={() => onSelectTime?.(index)}
          aria-label={`${copy.clipPrefix} ${clipIndexStr}: ${clip.label}`}
          className="group relative aspect-video w-full shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950 sm:w-52 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800"
        >
          {clip.thumbnailDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={clip.thumbnailDataUrl}
              alt={`${clip.label} thumbnail`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain transition-transform duration-150 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-500">
              <Film className="h-7 w-7" aria-hidden="true" />
            </div>
          )}
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white tabular-nums">
            {formatTimelineClock(effectiveDur)}
          </span>
        </button>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {copy.clipPrefix} {clipIndexStr}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {clip.width}×{clip.height}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {copy.effectiveLabel} {formatTimelineClock(effectiveDur)}
                </span>
                {typeof clip.fileSizeBytes === 'number' && clip.fileSizeBytes > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatStorageBytes(clip.fileSizeBytes)}
                    </span>
                  </>
                )}
              </div>

              <label htmlFor={`clip-label-${clip.id}`} className="sr-only">
                {copy.clipTitleLabel}
              </label>
              <input
                id={`clip-label-${clip.id}`}
                type="text"
                value={clip.label}
                onChange={(e) => onUpdate(clip.id, { label: e.target.value })}
                className="mt-1.5 min-h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm font-medium text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onUpdate(clip.id, { muted: !clip.muted })}
                aria-pressed={clip.muted}
                aria-label={`${clip.muted ? copy.unmuteBtn : copy.muteBtn} "${clip.label}"`}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  clip.muted
                    ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                {clip.muted ? (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {clip.muted ? copy.unmuteBtn : copy.muteBtn}
                </span>
              </button>

              <button
                type="button"
                disabled={index === 0}
                onClick={() => onMove(index, -1)}
                aria-label={`${copy.moveUpAria} "${clip.label}"`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={index === totalClips - 1}
                onClick={() => onMove(index, 1)}
                aria-label={`${copy.moveDownAria} "${clip.label}"`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onDelete(clip.id)}
                aria-label={`${copy.deleteClipAria} "${clip.label}"`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                <label htmlFor={`trim-in-${clip.id}`}>{copy.trimInLabel}</label>
                <span className="font-mono tabular-nums">{clip.trimStart.toFixed(1)}s</span>
              </div>
              <input
                id={`trim-in-${clip.id}`}
                type="range"
                min={0}
                max={clip.duration}
                step={0.1}
                value={clip.trimStart}
                onChange={(e) => handleTrimChange('trimStart', Number(e.target.value))}
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                <label htmlFor={`trim-out-${clip.id}`}>{copy.trimOutLabel}</label>
                <span className="font-mono tabular-nums">{clip.trimEnd.toFixed(1)}s</span>
              </div>
              <input
                id={`trim-out-${clip.id}`}
                type="range"
                min={0}
                max={clip.duration}
                step={0.1}
                value={clip.trimEnd}
                onChange={(e) => handleTrimChange('trimEnd', Number(e.target.value))}
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <input
                type="checkbox"
                checked={useTrimmedBounds}
                onChange={(e) => setUseTrimmedBounds(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
              />
              <span>{copy.useTrimmedBoundsLabel}</span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={extracting !== null}
                onClick={() => void handleExtractFrame('first')}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {extracting === 'first' ? copy.extractingBtn : copy.extractFirstBtn}
              </button>

              <button
                type="button"
                disabled={extracting !== null}
                onClick={() => void handleExtractFrame('last')}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {extracting === 'last' ? copy.extractingBtn : copy.extractLastBtn}
              </button>
            </div>
          </div>

          {feedback && (
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {feedback}
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
