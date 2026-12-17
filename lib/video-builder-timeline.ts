import {
  clampClipTrims,
  getEffectiveCrossfadeDuration,
  getProjectTotalDuration,
  type AudioOverlayTrack,
  type VideoClipItem,
  type VideoProject,
} from './video-builder';

export const LARGE_MEDIA_WARNING_BYTES = 250 * 1024 * 1024;
export const SUPPORTED_AUDIO_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.ogg', '.webm'] as const;
export const SUPPORTED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/ogg',
  'audio/opus',
  'audio/webm',
] as const;

export interface TimelineClipSpan {
  clipIndex: number;
  clip: VideoClipItem;
  timelineStartSec: number;
  timelineEndSec: number;
  trimStartSec: number;
  trimEndSec: number;
  effectiveDurationSec: number;
}

export interface TimelinePlaybackPosition {
  clipIndex: number;
  clip: VideoClipItem;
  clipLocalTimeSec: number;
  timelineTimeSec: number;
  totalDurationSec: number;
  nextClipIndex: number | null;
}

const roundSec = (value: number): number => Math.round(value * 1000) / 1000;

export function buildTimelineSpans(project: VideoProject): TimelineClipSpan[] {
  if (project.clips.length === 0) return [];
  const fade = getEffectiveCrossfadeDuration(project);
  let cursor = 0;

  return project.clips.map((clip, clipIndex) => {
    const { trimStart, trimEnd } = clampClipTrims(clip.duration, clip.trimStart, clip.trimEnd);
    const effectiveDurationSec = roundSec(Math.max(0, trimEnd - trimStart));
    const timelineStartSec = roundSec(cursor);
    const timelineEndSec = roundSec(timelineStartSec + effectiveDurationSec);
    cursor += Math.max(0, effectiveDurationSec - fade);

    return {
      clipIndex,
      clip,
      timelineStartSec,
      timelineEndSec,
      trimStartSec: trimStart,
      trimEndSec: trimEnd,
      effectiveDurationSec,
    };
  });
}

export function resolveTimelinePlaybackPosition(
  project: VideoProject,
  requestedTimeSec: number
): TimelinePlaybackPosition | null {
  const spans = buildTimelineSpans(project);
  if (spans.length === 0) return null;

  const totalDurationSec = getProjectTotalDuration(project);
  const clampedGlobal = Number.isFinite(requestedTimeSec)
    ? Math.min(totalDurationSec, Math.max(0, requestedTimeSec))
    : 0;

  let activeSpan = spans[spans.length - 1];
  for (let i = 0; i < spans.length; i += 1) {
    const span = spans[i];
    const nextSpan = spans[i + 1];
    const handoffTime = nextSpan ? nextSpan.timelineStartSec : span.timelineEndSec;
    if (clampedGlobal < handoffTime || i === spans.length - 1) {
      activeSpan = span;
      break;
    }
  }

  const offsetInClip = Math.max(0, clampedGlobal - activeSpan.timelineStartSec);
  const clipLocalTimeSec = roundSec(
    Math.min(activeSpan.trimEndSec, activeSpan.trimStartSec + offsetInClip)
  );
  const nextClipIndex =
    activeSpan.clipIndex + 1 < spans.length ? activeSpan.clipIndex + 1 : null;

  return {
    clipIndex: activeSpan.clipIndex,
    clip: activeSpan.clip,
    clipLocalTimeSec,
    timelineTimeSec: roundSec(clampedGlobal),
    totalDurationSec,
    nextClipIndex,
  };
}

export function computeOverlayAudioGain(
  track: AudioOverlayTrack | null,
  timelineTimeSec: number,
  totalDurationSec: number
): number {
  if (!track) return 0;
  const baseVol = Math.min(1, Math.max(0, Number.isFinite(track.volume) ? track.volume : 0.8));
  if (totalDurationSec <= 0 || track.fadeOutSec <= 0) return roundSec(baseVol);

  const fadeOut = Math.min(track.fadeOutSec, totalDurationSec / 2);
  const fadeStart = totalDurationSec - fadeOut;
  if (timelineTimeSec <= fadeStart) return roundSec(baseVol);

  const remaining = Math.max(0, totalDurationSec - timelineTimeSec);
  const factor = fadeOut > 0 ? Math.min(1, remaining / fadeOut) : 1;
  return roundSec(baseVol * factor);
}

export function formatTimelineClock(seconds: number, includeTenths = true): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
  const mins = Math.floor(safe / 60);
  const secsFloat = safe % 60;
  const wholeSecs = Math.floor(secsFloat);
  const tenths = Math.floor((secsFloat - wholeSecs) * 10);
  const base = `${String(mins).padStart(2, '0')}:${String(wholeSecs).padStart(2, '0')}`;
  return includeTenths ? `${base}.${tenths}` : base;
}

export function formatStorageBytes(bytes: number): string {
  const safe = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  if (safe < 1024) return `${Math.round(safe)} B`;
  const kb = safe / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export function isSupportedAudioFile(file: { name?: string; type?: string }): boolean {
  const rawMime = (file.type ?? '').trim().toLowerCase();
  const baseMime = rawMime.split(';')[0].trim();
  if (
    (SUPPORTED_AUDIO_MIME_TYPES as readonly string[]).includes(rawMime) ||
    (SUPPORTED_AUDIO_MIME_TYPES as readonly string[]).includes(baseMime)
  ) {
    return true;
  }
  const name = (file.name ?? '').trim().toLowerCase();
  return SUPPORTED_AUDIO_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export function detectAudioExtension(
  file: { name?: string; type?: string }
): AudioOverlayTrack['fileExtension'] {
  const name = (file.name ?? '').trim().toLowerCase();
  if (name.endsWith('.wav')) return 'wav';
  if (name.endsWith('.m4a')) return 'm4a';
  if (name.endsWith('.ogg')) return 'ogg';
  if (name.endsWith('.webm')) return 'webm';
  if (name.endsWith('.mp3')) return 'mp3';

  const mime = (file.type ?? '').trim().toLowerCase();
  if (mime.includes('wav')) return 'wav';
  if (mime.includes('mp4') || mime.includes('m4a') || mime.includes('aac')) return 'm4a';
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('ogg') || mime.includes('opus')) return 'ogg';
  return 'mp3';
}

export function calculateProjectMediaBytes(project: VideoProject): number {
  return project.clips.reduce((sum, clip) => sum + (clip.fileSizeBytes ?? 0), 0);
}
