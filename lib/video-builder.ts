export type AspectRatioPreset = '16:9' | '9:16';
export type ExportResolution = '720p' | '1080p';
export type FrameExtractTarget = 'first' | 'last';

export interface VideoDimensions {
  width: number;
  height: number;
}

export interface VideoClipItem {
  id: string;
  duration: number;
  trimStart: number;
  trimEnd: number;
  muted: boolean;
  label: string;
  blobId: string;
  thumbnailDataUrl: string;
  width: number;
  height: number;
  hasAudio?: boolean;
  fps?: number;
  fileSizeBytes?: number;
}

export interface AudioOverlayTrack {
  blobId: string;
  label: string;
  duration: number;
  volume: number;
  clipVolume: number;
  fadeOutSec: number;
  loop: boolean;
  fileExtension?: 'mp3' | 'wav' | 'm4a' | 'ogg' | 'webm';
}

export interface VideoProject {
  id: string;
  title: string;
  description: string;
  tags: string[];
  aspectRatio: AspectRatioPreset;
  resolution: ExportResolution;
  crossfadeEnabled: boolean;
  crossfadeDurationSec: number;
  clips: VideoClipItem[];
  audioTrack: AudioOverlayTrack | null;
  updatedAt: string;
}

export interface YouTubeChapter {
  index: number;
  seconds: number;
  timestamp: string;
  label: string;
}

export interface FrameExtractionPlan {
  clipId: string;
  blobId: string;
  target: FrameExtractTarget;
  timestampSec: number;
  suggestedFilename: string;
  useTrimmedBounds: boolean;
}

export const DEFAULT_MIN_CLIP_DURATION_SEC = 0.2;
export const DEFAULT_CROSSFADE_SEC = 0.3;
const LAST_FRAME_EPSILON_SEC = 0.04;

export const VIDEO_ASPECT_SPECS: Record<AspectRatioPreset, Record<ExportResolution, VideoDimensions>> = {
  '16:9': { '720p': { width: 1280, height: 720 }, '1080p': { width: 1920, height: 1080 } },
  '9:16': { '720p': { width: 720, height: 1280 }, '1080p': { width: 1080, height: 1920 } },
};

const roundSec = (value: number): number => Math.round(value * 1000) / 1000;
const clampNumber = (value: number, min: number, max: number): number =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

function slugifySegment(raw: string, fallback = 'video'): string {
  const slug = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || fallback;
}

export function getTargetDimensions(aspectRatio: AspectRatioPreset, resolution: ExportResolution): VideoDimensions {
  return VIDEO_ASPECT_SPECS[aspectRatio][resolution];
}

export function clampClipTrims(
  duration: number,
  trimStart: number,
  trimEnd: number,
  minClipDuration = DEFAULT_MIN_CLIP_DURATION_SEC
): { trimStart: number; trimEnd: number } {
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  if (safeDuration === 0) return { trimStart: 0, trimEnd: 0 };

  const effectiveMin = Math.min(safeDuration, Math.max(0.05, minClipDuration));
  let start = clampNumber(trimStart, 0, safeDuration);
  let end = clampNumber(Number.isFinite(trimEnd) ? trimEnd : safeDuration, 0, safeDuration);
  if (end < start) [start, end] = [end, start];

  if (end - start < effectiveMin) {
    if (start + effectiveMin <= safeDuration) end = start + effectiveMin;
    else {
      end = safeDuration;
      start = Math.max(0, safeDuration - effectiveMin);
    }
  }
  return { trimStart: roundSec(start), trimEnd: roundSec(end) };
}

export function updateClipTrims(clip: VideoClipItem, trimStart: number, trimEnd: number): VideoClipItem {
  const clamped = clampClipTrims(clip.duration, trimStart, trimEnd);
  return { ...clip, trimStart: clamped.trimStart, trimEnd: clamped.trimEnd };
}

export function reorderClips(clips: readonly VideoClipItem[], fromIndex: number, toIndex: number): VideoClipItem[] {
  if (fromIndex < 0 || fromIndex >= clips.length || toIndex < 0 || toIndex >= clips.length || fromIndex === toIndex) {
    return [...clips];
  }
  const next = [...clips];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function getEffectiveClipDuration(clip: VideoClipItem): number {
  const { trimStart, trimEnd } = clampClipTrims(clip.duration, clip.trimStart, clip.trimEnd);
  return roundSec(Math.max(0, trimEnd - trimStart));
}

export function getEffectiveCrossfadeDuration(project: VideoProject): number {
  if (!project.crossfadeEnabled || project.clips.length < 2) return 0;
  const requested = clampNumber(project.crossfadeDurationSec || DEFAULT_CROSSFADE_SEC, 0, 1.5);
  if (requested <= 0) return 0;
  const minClipDur = Math.min(...project.clips.map((clip) => getEffectiveClipDuration(clip)));
  return roundSec(Math.min(requested, minClipDur * 0.4));
}

export function getProjectTotalDuration(project: VideoProject): number {
  if (project.clips.length === 0) return 0;
  const rawSum = project.clips.reduce((sum, clip) => sum + getEffectiveClipDuration(clip), 0);
  const overlap = getEffectiveCrossfadeDuration(project) * (project.clips.length - 1);
  return roundSec(Math.max(0, rawSum - overlap));
}

export function buildClipFrameExtractionPlan(
  clip: VideoClipItem,
  target: FrameExtractTarget,
  useTrimmedBounds = true
): FrameExtractionPlan {
  const bounds = useTrimmedBounds
    ? clampClipTrims(clip.duration, clip.trimStart, clip.trimEnd)
    : { trimStart: 0, trimEnd: Math.max(0, clip.duration) };
  const timestampSec =
    target === 'first'
      ? roundSec(bounds.trimStart)
      : roundSec(Math.max(bounds.trimStart, bounds.trimEnd - LAST_FRAME_EPSILON_SEC));
  return {
    clipId: clip.id,
    blobId: clip.blobId,
    target,
    timestampSec,
    suggestedFilename: `${slugifySegment(clip.label, clip.id || 'clip')}-${target}-frame.png`,
    useTrimmedBounds,
  };
}

export function formatChapterTimestamp(seconds: number): string {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function generateYouTubeChapters(project: VideoProject): YouTubeChapter[] {
  const fade = getEffectiveCrossfadeDuration(project);
  let cursor = 0;
  return project.clips.map((clip, index) => {
    const startSec = roundSec(cursor);
    const label = clip.label.trim() || (index === 0 ? 'Intro' : `Clip ${index + 1}`);
    cursor += Math.max(0, getEffectiveClipDuration(clip) - fade);
    return { index, seconds: startSec, timestamp: formatChapterTimestamp(startSec), label };
  });
}

export function formatYouTubeMetadataText(project: VideoProject): string {
  const title = project.title.trim() || 'Untitled Video';
  const chapters = generateYouTubeChapters(project);
  const chapterLines = chapters.map((ch) => `${ch.timestamp} ${ch.label}`).join('\n');
  const rawTags = project.tags.map((t) => t.trim()).filter(Boolean);
  if (project.aspectRatio === '9:16' && !rawTags.some((t) => t.toLowerCase() === 'shorts')) {
    rawTags.unshift('Shorts');
  }
  const hashtags = rawTags.map((t) => `#${t.replace(/^#+/, '').replace(/\s+/g, '')}`).join(' ');
  return [
    `TITLE:\n${title}`,
    project.description.trim() ? `DESCRIPTION:\n${project.description.trim()}` : null,
    chapters.length > 0 ? `CHAPTERS:\n${chapterLines}` : null,
    rawTags.length > 0 ? `TAGS:\n${rawTags.join(', ')}\n${hashtags}` : null,
  ]
    .filter((section): section is string => Boolean(section))
    .join('\n\n');
}
