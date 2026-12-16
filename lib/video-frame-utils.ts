import {
  buildClipFrameExtractionPlan,
  type FrameExtractionPlan,
  type FrameExtractTarget,
  type VideoClipItem,
} from './video-builder';

export const DEFAULT_THUMBNAIL_WIDTH = 320;
export const DEFAULT_THUMBNAIL_HEIGHT = 180;
export const DEFAULT_THUMBNAIL_QUALITY = 0.78;
export const SUPPORTED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov'] as const;
export const SUPPORTED_VIDEO_MIME_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'] as const;

const SEEK_END_EPSILON_SEC = 0.04;
const MEDIA_TIMEOUT_MS = 12000;

export interface VideoMetadataProbeResult {
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
}

export interface ContainFitRect {
  dx: number;
  dy: number;
  drawWidth: number;
  drawHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}

export interface ThumbnailCaptureOptions {
  timestampSec?: number;
  width?: number;
  height?: number;
  quality?: number;
}

export interface ExtractedFramePng {
  plan: FrameExtractionPlan;
  blob: Blob;
  filename: string;
  width: number;
  height: number;
}

export interface VideoAudioProbeTarget {
  mozHasAudio?: boolean;
  audioTracks?: { length: number };
  webkitAudioDecodedByteCount?: number;
}

export function isSupportedVideoFile(file: { name?: string; type?: string }): boolean {
  const mime = (file.type ?? '').trim().toLowerCase();
  if ((SUPPORTED_VIDEO_MIME_TYPES as readonly string[]).includes(mime)) return true;
  const name = (file.name ?? '').trim().toLowerCase();
  return SUPPORTED_VIDEO_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export function detectVideoElementHasAudio(video: VideoAudioProbeTarget): boolean {
  if (typeof video.mozHasAudio === 'boolean') return video.mozHasAudio;
  if (video.audioTracks && typeof video.audioTracks.length === 'number') return video.audioTracks.length > 0;
  if (typeof video.webkitAudioDecodedByteCount === 'number' && video.webkitAudioDecodedByteCount > 0) return true;
  return true;
}

export function clampSeekTimestamp(duration: number, targetSec: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  const maxSeek = Math.max(0, duration - SEEK_END_EPSILON_SEC);
  if (!Number.isFinite(targetSec) || targetSec <= 0) return 0;
  return Math.round(Math.min(maxSeek, targetSec) * 1000) / 1000;
}

export function computeDefaultThumbnailTimestamp(duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return clampSeekTimestamp(duration, Math.min(0.5, duration * 0.1));
}

export function computeContainFitRect(
  srcWidth: number,
  srcHeight: number,
  canvasWidth: number,
  canvasHeight: number
): ContainFitRect {
  const cw = Math.max(1, Math.round(Number.isFinite(canvasWidth) ? canvasWidth : DEFAULT_THUMBNAIL_WIDTH));
  const ch = Math.max(1, Math.round(Number.isFinite(canvasHeight) ? canvasHeight : DEFAULT_THUMBNAIL_HEIGHT));
  const sw = Number.isFinite(srcWidth) && srcWidth > 0 ? srcWidth : cw;
  const sh = Number.isFinite(srcHeight) && srcHeight > 0 ? srcHeight : ch;
  const scale = Math.min(cw / sw, ch / sh);
  const drawWidth = Math.max(1, Math.round(sw * scale));
  const drawHeight = Math.max(1, Math.round(sh * scale));
  return { dx: Math.floor((cw - drawWidth) / 2), dy: Math.floor((ch - drawHeight) / 2), drawWidth, drawHeight, canvasWidth: cw, canvasHeight: ch };
}

async function withOffscreenVideo<T>(
  fileOrBlob: Blob,
  waitForEvent: 'loadedmetadata' | 'loadeddata',
  task: (video: HTMLVideoElement) => Promise<T>
): Promise<T> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    throw new Error('Browser video/canvas APIs are unavailable outside a DOM environment.');
  }
  const objectUrl = URL.createObjectURL(fileOrBlob);
  const video = document.createElement('video');
  video.preload = waitForEvent === 'loadeddata' ? 'auto' : 'metadata';
  video.muted = true;
  video.playsInline = true;

  try {
    await new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        video.removeEventListener(waitForEvent, onReady);
        video.removeEventListener('error', onError);
      };
      const timer = setTimeout(() => { cleanup(); reject(new Error('Timed out while loading video metadata.')); }, MEDIA_TIMEOUT_MS);
      const onReady = () => { cleanup(); resolve(); };
      const onError = () => { cleanup(); reject(new Error('Unable to decode video file in this browser.')); };
      video.addEventListener(waitForEvent, onReady, { once: true });
      video.addEventListener('error', onError, { once: true });
      video.src = objectUrl;
      video.load();
    });
    return await task(video);
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}

async function seekVideoTo(video: HTMLVideoElement, timestampSec: number): Promise<void> {
  const safeTime = clampSeekTimestamp(video.duration, timestampSec);
  if (Math.abs(video.currentTime - safeTime) <= 0.005 && video.readyState >= 2) return;
  await new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };
    const timer = setTimeout(() => { cleanup(); reject(new Error(`Timed out seeking video frame at ${safeTime}s.`)); }, MEDIA_TIMEOUT_MS);
    const onSeeked = () => { cleanup(); resolve(); };
    const onError = () => { cleanup(); reject(new Error(`Failed seeking video frame at ${safeTime}s.`)); };
    video.addEventListener('seeked', onSeeked, { once: true });
    video.addEventListener('error', onError, { once: true });
    video.currentTime = safeTime;
  });
}

export async function probeVideoMetadata(fileOrBlob: Blob): Promise<VideoMetadataProbeResult> {
  return withOffscreenVideo(fileOrBlob, 'loadedmetadata', async (video) => {
    if (video.duration === Infinity) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 1500);
        const done = () => {
          clearTimeout(timer);
          video.removeEventListener('durationchange', done);
          video.removeEventListener('timeupdate', done);
          video.removeEventListener('seeked', done);
          resolve();
        };
        video.addEventListener('durationchange', done, { once: true });
        video.addEventListener('timeupdate', done, { once: true });
        video.addEventListener('seeked', done, { once: true });
        try {
          video.currentTime = 1e101;
        } catch {
          done();
        }
      });
    }
    return {
      duration:
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.round(video.duration * 1000) / 1000
          : 0,
      width: video.videoWidth > 0 ? video.videoWidth : 0,
      height: video.videoHeight > 0 ? video.videoHeight : 0,
      hasAudio: detectVideoElementHasAudio(video as unknown as VideoAudioProbeTarget),
    };
  });
}

export async function captureVideoThumbnail(fileOrBlob: Blob, options: ThumbnailCaptureOptions = {}): Promise<string> {
  const width = options.width ?? DEFAULT_THUMBNAIL_WIDTH;
  const height = options.height ?? DEFAULT_THUMBNAIL_HEIGHT;
  const quality = options.quality ?? DEFAULT_THUMBNAIL_QUALITY;
  return withOffscreenVideo(fileOrBlob, 'loadeddata', async (video) => {
    await seekVideoTo(video, options.timestampSec ?? computeDefaultThumbnailTimestamp(video.duration));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable for thumbnail capture.');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);
    const fit = computeContainFitRect(video.videoWidth, video.videoHeight, width, height);
    ctx.drawImage(video, fit.dx, fit.dy, fit.drawWidth, fit.drawHeight);
    return canvas.toDataURL('image/jpeg', quality);
  });
}

export async function extractFramePngAtTimestamp(
  fileOrBlob: Blob,
  timestampSec: number
): Promise<{ blob: Blob; width: number; height: number }> {
  return withOffscreenVideo(fileOrBlob, 'loadeddata', async (video) => {
    await seekVideoTo(video, timestampSec);
    const width = Math.max(1, video.videoWidth || 1280);
    const height = Math.max(1, video.videoHeight || 720);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable for PNG frame extraction.');
    ctx.drawImage(video, 0, 0, width, height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((png) => (png ? resolve(png) : reject(new Error('Failed to encode PNG frame from canvas.'))), 'image/png');
    });
    return { blob, width, height };
  });
}

export async function extractClipFramePng(
  clip: VideoClipItem,
  fileOrBlob: Blob,
  target: FrameExtractTarget,
  useTrimmedBounds = true
): Promise<ExtractedFramePng> {
  const plan = buildClipFrameExtractionPlan(clip, target, useTrimmedBounds);
  const { blob, width, height } = await extractFramePngAtTimestamp(fileOrBlob, plan.timestampSec);
  return { plan, blob, filename: plan.suggestedFilename, width, height };
}

export function extractFirstFramePng(clip: VideoClipItem, fileOrBlob: Blob, useTrimmedBounds = true): Promise<ExtractedFramePng> {
  return extractClipFramePng(clip, fileOrBlob, 'first', useTrimmedBounds);
}

export function extractLastFramePng(clip: VideoClipItem, fileOrBlob: Blob, useTrimmedBounds = true): Promise<ExtractedFramePng> {
  return extractClipFramePng(clip, fileOrBlob, 'last', useTrimmedBounds);
}
