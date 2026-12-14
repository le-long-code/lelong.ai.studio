export type AspectRatioPreset = '16:9' | '9:16';
export type ExportResolution = '720p' | '1080p';
export type FrameExtractTarget = 'first' | 'last';
export type FfmpegWasmTarget = 'single-threaded-core';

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
  fileExtension?: 'mp3' | 'wav' | 'm4a' | 'ogg';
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

export type FastCopyIneligibilityReason =
  | 'no-clips'
  | 'dimension-mismatch'
  | 'active-trim'
  | 'clip-muted'
  | 'crossfade-enabled'
  | 'audio-overlay-active'
  | 'fps-mismatch';

export interface FastCopyAssessment {
  eligible: boolean;
  reasons: FastCopyIneligibilityReason[];
}

export interface FfmpegExportPlan {
  mode: 'fast-copy' | 'normalized-encode';
  wasmTarget: FfmpegWasmTarget;
  requiresCrossOriginIsolation: false;
  targetDimensions: VideoDimensions;
  outputFilename: string;
  inputFiles: string[];
  concatManifest: string | null;
  filterComplex: string | null;
  args: string[];
  estimatedDurationSec: number;
}

export const FFMPEG_WASM_TARGET: FfmpegWasmTarget = 'single-threaded-core';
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

export function assessFastCopyEligibility(project: VideoProject): FastCopyAssessment {
  if (project.clips.length === 0) return { eligible: false, reasons: ['no-clips'] };
  const reasons: FastCopyIneligibilityReason[] = [];
  const target = getTargetDimensions(project.aspectRatio, project.resolution);

  if (project.clips.some((c) => c.width !== target.width || c.height !== target.height)) {
    reasons.push('dimension-mismatch');
  }
  if (
    project.clips.some((c) => {
      const clamped = clampClipTrims(c.duration, c.trimStart, c.trimEnd);
      return clamped.trimStart > 0.01 || clamped.trimEnd < c.duration - 0.01;
    })
  ) {
    reasons.push('active-trim');
  }
  if (project.clips.some((c) => c.muted)) reasons.push('clip-muted');
  if (project.crossfadeEnabled && project.clips.length >= 2) reasons.push('crossfade-enabled');
  if (project.audioTrack) reasons.push('audio-overlay-active');

  const fpsSet = new Set(project.clips.map((c) => c.fps).filter((f): f is number => typeof f === 'number' && f > 0));
  if (fpsSet.size > 1) reasons.push('fps-mismatch');
  return { eligible: reasons.length === 0, reasons };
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

export function buildFfmpegExportPlan(
  project: VideoProject,
  options: { forceReencode?: boolean; targetFps?: number } = {}
): FfmpegExportPlan {
  if (project.clips.length === 0) throw new Error('Cannot build FFmpeg export plan for an empty project.');
  const targetDimensions = getTargetDimensions(project.aspectRatio, project.resolution);
  const ratioTag = project.aspectRatio === '9:16' ? 'shorts-9x16' : 'youtube-16x9';
  const outputFilename = `${slugifySegment(project.title)}-${ratioTag}-${project.resolution}.mp4`;
  const estimatedDurationSec = getProjectTotalDuration(project);
  const inputFiles = project.clips.map((_, idx) => `clip_${idx}.mp4`);

  if (assessFastCopyEligibility(project).eligible && !options.forceReencode) {
    return {
      mode: 'fast-copy',
      wasmTarget: FFMPEG_WASM_TARGET,
      requiresCrossOriginIsolation: false,
      targetDimensions,
      outputFilename,
      inputFiles,
      concatManifest: inputFiles.map((file) => `file '${file}'`).join('\n'),
      filterComplex: null,
      args: ['-f', 'concat', '-safe', '0', '-i', 'concat.txt', '-c', 'copy', '-movflags', '+faststart', outputFilename],
      estimatedDurationSec,
    };
  }

  const fps = options.targetFps ?? 30;
  const { width, height } = targetDimensions;
  const fade = getEffectiveCrossfadeDuration(project);
  const filterParts: string[] = [];
  const clipAudioVol = project.audioTrack ? clampNumber(project.audioTrack.clipVolume, 0, 2) : 1;

  project.clips.forEach((clip, idx) => {
    const { trimStart, trimEnd } = clampClipTrims(clip.duration, clip.trimStart, clip.trimEnd);
    const clipDur = roundSec(trimEnd - trimStart);
    filterParts.push(
      `[${idx}:v]trim=start=${trimStart}:end=${trimEnd},setpts=PTS-STARTPTS,scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${fps},format=yuv420p[v${idx}]`
    );
    filterParts.push(
      clip.muted || clip.hasAudio === false
        ? `anullsrc=channel_layout=stereo:sample_rate=44100,atrim=duration=${clipDur},asetpts=PTS-STARTPTS[a${idx}]`
        : `[${idx}:a]atrim=start=${trimStart}:end=${trimEnd},asetpts=PTS-STARTPTS,aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo${clipAudioVol !== 1 ? `,volume=${roundSec(clipAudioVol)}` : ''}[a${idx}]`
    );
  });

  const clipCount = project.clips.length;
  let videoOutLabel = 'v0';
  let clipAudioLabel = 'a0';
  if (clipCount >= 2 && fade > 0) {
    let runningDur = getEffectiveClipDuration(project.clips[0]);
    let prevV = 'v0';
    let prevA = 'a0';
    for (let i = 1; i < clipCount; i += 1) {
      const offset = roundSec(Math.max(0, runningDur - fade));
      const nextV = i === clipCount - 1 ? 'vout' : `vx${i}`;
      const nextA = i === clipCount - 1 ? 'aclip' : `ax${i}`;
      filterParts.push(`[${prevV}][v${i}]xfade=transition=fade:duration=${fade}:offset=${offset}[${nextV}]`);
      filterParts.push(`[${prevA}][a${i}]acrossfade=d=${fade}:c1=tri:c2=tri[${nextA}]`);
      runningDur += getEffectiveClipDuration(project.clips[i]) - fade;
      prevV = nextV;
      prevA = nextA;
    }
    videoOutLabel = 'vout';
    clipAudioLabel = 'aclip';
  } else if (clipCount >= 2) {
    filterParts.push(`${project.clips.map((_, i) => `[v${i}]`).join('')}concat=n=${clipCount}:v=1:a=0[vout]`);
    filterParts.push(`${project.clips.map((_, i) => `[a${i}]`).join('')}concat=n=${clipCount}:v=0:a=1[aclip]`);
    videoOutLabel = 'vout';
    clipAudioLabel = 'aclip';
  }

  let finalAudioLabel = clipAudioLabel;
  if (project.audioTrack) {
    const track = project.audioTrack;
    const audioIdx = inputFiles.length;
    inputFiles.push(`audio_overlay.${track.fileExtension ?? 'mp3'}`);
    const fadeOut = clampNumber(track.fadeOutSec, 0, Math.max(0, estimatedDurationSec / 2));
    const fadeStart = roundSec(Math.max(0, estimatedDurationSec - fadeOut));
    const fadeClause = fadeOut > 0 ? `,afade=t=out:st=${fadeStart}:d=${roundSec(fadeOut)}` : '';
    const loopClause = track.loop ? ',aloop=loop=-1:size=2147483647' : '';
    filterParts.push(
      `[${audioIdx}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo${loopClause},atrim=duration=${estimatedDurationSec},asetpts=PTS-STARTPTS,volume=${roundSec(clampNumber(track.volume, 0, 2))}${fadeClause}[aoverlay]`
    );
    filterParts.push(`[${clipAudioLabel}][aoverlay]amix=inputs=2:duration=first:dropout_transition=2:normalize=0[aout]`);
    finalAudioLabel = 'aout';
  }

  const filterComplex = filterParts.join(';');
  return {
    mode: 'normalized-encode',
    wasmTarget: FFMPEG_WASM_TARGET,
    requiresCrossOriginIsolation: false,
    targetDimensions,
    outputFilename,
    inputFiles,
    concatManifest: null,
    filterComplex,
    args: [
      ...inputFiles.flatMap((file) => ['-i', file]),
      '-filter_complex', filterComplex,
      '-map', `[${videoOutLabel}]`, '-map', `[${finalAudioLabel}]`,
      '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outputFilename,
    ],
    estimatedDurationSec,
  };
}
