'use client';

import { useRef, useState } from 'react';
import { Music, Trash2, Upload } from 'lucide-react';
import type { AudioOverlayTrack } from '@/lib/video-builder';
import type { VideoBuilderCopy } from '@/lib/video-builder-copy';
import { saveMediaBlob } from '@/lib/video-builder-store';
import {
  detectAudioExtension,
  formatTimelineClock,
  isSupportedAudioFile,
} from '@/lib/video-builder-timeline';

interface AudioTrackPanelProps {
  audioTrack: AudioOverlayTrack | null;
  copy: VideoBuilderCopy['audio'];
  onChange: (nextTrack: AudioOverlayTrack | null) => void;
}

function probeAudioDuration(file: Blob): Promise<number> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof URL === 'undefined') {
      resolve(0);
      return;
    }
    const url = URL.createObjectURL(file);
    const audio = document.createElement('audio');
    audio.preload = 'metadata';

    const finish = (duration: number) => {
      clearTimeout(timer);
      audio.removeAttribute('src');
      audio.load();
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(duration) && duration > 0 ? Math.round(duration * 100) / 100 : 0);
    };

    const timer = setTimeout(() => finish(0), 6000);
    audio.addEventListener('loadedmetadata', () => finish(audio.duration), { once: true });
    audio.addEventListener('error', () => finish(0), { once: true });
    audio.src = url;
    audio.load();
  });
}

export default function AudioTrackPanel({
  audioTrack,
  copy,
  onChange,
}: AudioTrackPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setErrorMsg(null);
    if (!isSupportedAudioFile(file)) {
      setErrorMsg(copy.unsupportedAudioError);
      return;
    }

    setLoading(true);
    try {
      const blobId = `audio-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = await probeAudioDuration(file);
      await saveMediaBlob(blobId, file, file.name);
      onChange({
        blobId,
        label: file.name,
        duration,
        volume: audioTrack?.volume ?? 0.8,
        clipVolume: audioTrack?.clipVolume ?? 0.5,
        fadeOutSec: audioTrack?.fadeOutSec ?? 1.0,
        loop: audioTrack?.loop ?? false,
        fileExtension: detectAudioExtension(file),
      });
    } catch {
      setErrorMsg(copy.unsupportedAudioError);
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <section
      aria-labelledby="audio-overlay-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="audio-overlay-heading"
            className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50"
          >
            {copy.heading}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {copy.subtitle}
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".mp3,.wav,.m4a,.ogg,audio/mpeg,audio/wav,audio/mp4,audio/ogg"
          onChange={(e) => void handleFileSelect(e.target.files?.[0])}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
        />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {loading
              ? copy.loadingAudio
              : audioTrack
                ? copy.replaceAudioBtn
                : copy.chooseAudioBtn}
          </button>

          {audioTrack && (
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label={copy.removeAudioBtn}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <p role="alert" className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
          {errorMsg}
        </p>
      )}

      {!audioTrack ? (
        <p className="mt-4 rounded-lg border border-dashed border-zinc-200 px-4 py-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          {copy.noTrackHint}
        </p>
      ) : (
        <div className="mt-4 space-y-4 border-t border-zinc-200/70 pt-4 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
            <Music className="h-4 w-4 shrink-0 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
            <span className="truncate font-medium">{audioTrack.label}</span>
            {audioTrack.duration > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                  {formatTimelineClock(audioTrack.duration)}
                </span>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                <label htmlFor="audio-overlay-vol">{copy.overlayVolumeLabel}</label>
                <span className="font-mono tabular-nums">
                  {Math.round(audioTrack.volume * 100)}%
                </span>
              </div>
              <input
                id="audio-overlay-vol"
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={audioTrack.volume}
                onChange={(e) =>
                  onChange({ ...audioTrack, volume: Number(e.target.value) })
                }
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                <label htmlFor="audio-clip-vol">{copy.clipVolumeLabel}</label>
                <span className="font-mono tabular-nums">
                  {Math.round(audioTrack.clipVolume * 100)}%
                </span>
              </div>
              <input
                id="audio-clip-vol"
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={audioTrack.clipVolume}
                onChange={(e) =>
                  onChange({ ...audioTrack, clipVolume: Number(e.target.value) })
                }
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="w-full sm:w-48">
              <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                <label htmlFor="audio-fade-out">{copy.fadeOutLabel}</label>
                <span className="font-mono tabular-nums">
                  {audioTrack.fadeOutSec.toFixed(1)}s
                </span>
              </div>
              <input
                id="audio-fade-out"
                type="range"
                min={0}
                max={5}
                step={0.2}
                value={audioTrack.fadeOutSec}
                onChange={(e) =>
                  onChange({ ...audioTrack, fadeOutSec: Number(e.target.value) })
                }
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={audioTrack.loop}
                onChange={(e) =>
                  onChange({ ...audioTrack, loop: e.target.checked })
                }
                className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
              />
              <span>{copy.loopLabel}</span>
            </label>
          </div>
        </div>
      )}
    </section>
  );
}
