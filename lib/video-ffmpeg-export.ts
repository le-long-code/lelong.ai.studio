import { strToU8, zipSync } from 'fflate';
import {
  clampClipTrims,
  getEffectiveClipDuration,
  getEffectiveCrossfadeDuration,
  getProjectTotalDuration,
  getTargetDimensions,
  type VideoProject,
} from './video-builder';

export type VideoExportMode = 'stream-copy' | 'transcode';

export type VideoExportFormat = 'mp4-h264' | 'hls-zip' | 'webm-vp9';
export type VideoEncoderPreset = 'ultrafast' | 'superfast' | 'veryfast';
export type VideoCrfQuality = 20 | 23 | 28;
export type AudioExportBitrate = '96k' | '128k' | '192k';
export type HlsSegmentDurationSec = 4 | 6 | 10;

export interface VideoExportOptions {
  format: VideoExportFormat;
  preset: VideoEncoderPreset;
  crf: VideoCrfQuality;
  audioBitrate: AudioExportBitrate;
  faststart: boolean;
  hlsSegmentSec: HlsSegmentDurationSec;
  forceTranscode: boolean;
}

export const DEFAULT_VIDEO_EXPORT_OPTIONS: VideoExportOptions = {
  format: 'mp4-h264',
  preset: 'ultrafast',
  crf: 23,
  audioBitrate: '128k',
  faststart: true,
  hlsSegmentSec: 6,
  forceTranscode: false,
};

export type VideoExportPhase =
  | 'loading-core'
  | 'writing-inputs'
  | 'encoding'
  | 'finalizing';

export interface VideoExportProgress {
  phase: VideoExportPhase;
  progress: number; // 0..1
  mode: VideoExportMode;
}

export interface FfmpegClipInputSpec {
  filename: string;
  extension: 'mp4' | 'webm' | 'mov';
  blobId: string;
}

export interface FfmpegExportPlan {
  mode: VideoExportMode;
  format: VideoExportFormat;
  outputFilename: string;
  virtualOutputPath: string;
  clipInputs: FfmpegClipInputSpec[];
  audioInputFilename: string | null;
  concatListText: string | null;
  args: string[];
  totalDurationSec: number;
}

export interface VideoExportResult {
  blob: Blob;
  filename: string;
  mode: VideoExportMode;
  format: VideoExportFormat;
  sizeBytes: number;
}

const FFMPEG_CORE_ASSETS = {
  classWorkerURL: '/ffmpeg/worker.js',
  coreURL: '/ffmpeg/ffmpeg-core.js',
  wasmURL: '/ffmpeg/ffmpeg-core.wasm',
} as const;

const round3 = (n: number): number => Math.round(n * 1000) / 1000;

export function normalizeVideoExportOptions(
  input?: Partial<VideoExportOptions>
): VideoExportOptions {
  const format: VideoExportFormat =
    input?.format === 'hls-zip' || input?.format === 'webm-vp9'
      ? input.format
      : 'mp4-h264';
  const preset: VideoEncoderPreset =
    input?.preset === 'superfast' || input?.preset === 'veryfast'
      ? input.preset
      : 'ultrafast';
  const crf: VideoCrfQuality =
    input?.crf === 20 || input?.crf === 28 ? input.crf : 23;
  const audioBitrate: AudioExportBitrate =
    input?.audioBitrate === '96k' || input?.audioBitrate === '192k'
      ? input.audioBitrate
      : '128k';
  const hlsSegmentSec: HlsSegmentDurationSec =
    input?.hlsSegmentSec === 4 || input?.hlsSegmentSec === 10
      ? input.hlsSegmentSec
      : 6;

  return {
    format,
    preset,
    crf,
    audioBitrate,
    faststart: input?.faststart !== false,
    hlsSegmentSec,
    forceTranscode: input?.forceTranscode === true,
  };
}

export function mapVp9Crf(crf: VideoCrfQuality): number {
  switch (crf) {
    case 20:
      return 28;
    case 28:
      return 38;
    case 23:
    default:
      return 32;
  }
}

export function buildExportVideoFilename(
  project: Pick<VideoProject, 'title' | 'resolution'>,
  format: VideoExportFormat = 'mp4-h264'
): string {
  const slug = project.title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const safeBase = slug || 'ai-studio-video';
  if (format === 'hls-zip') return `${safeBase}-${project.resolution}-hls.zip`;
  if (format === 'webm-vp9') return `${safeBase}-${project.resolution}.webm`;
  return `${safeBase}-${project.resolution}.mp4`;
}

export function detectVideoBlobExtension(mimeOrName?: string): 'mp4' | 'webm' | 'mov' {
  const value = (mimeOrName ?? '').trim().toLowerCase();
  if (value.includes('webm')) return 'webm';
  if (value.includes('quicktime') || value.endsWith('.mov')) return 'mov';
  return 'mp4';
}

export function canUseStreamCopy(
  project: VideoProject,
  clipExtensions?: readonly ('mp4' | 'webm' | 'mov')[],
  exportOptions?: Partial<VideoExportOptions>
): boolean {
  const opts = normalizeVideoExportOptions(exportOptions);
  if (opts.format !== 'mp4-h264' || opts.forceTranscode) return false;
  if (project.clips.length === 0) return false;
  if (project.audioTrack !== null) return false;
  if (project.crossfadeEnabled && project.clips.length >= 2) return false;

  const target = getTargetDimensions(project.aspectRatio, project.resolution);
  const firstClip = project.clips[0];
  const firstHasAudio = firstClip.hasAudio !== false;

  for (let i = 0; i < project.clips.length; i += 1) {
    const clip = project.clips[i];
    const ext = clipExtensions?.[i] ?? 'mp4';
    if (ext !== 'mp4') return false;
    if (clip.muted) return false;
    if ((clip.hasAudio !== false) !== firstHasAudio) return false;

    const { trimStart, trimEnd } = clampClipTrims(clip.duration, clip.trimStart, clip.trimEnd);
    if (trimStart > 0.05 || trimEnd < Math.max(0, clip.duration - 0.05)) {
      return false;
    }

    if (clip.width > 0 && clip.height > 0) {
      if (clip.width !== target.width || clip.height !== target.height) {
        return false;
      }
    }
  }

  return true;
}

export function parseHlsSegmentFilenames(m3u8Text: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const rawLine of m3u8Text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    // Allow only safe simple segment filenames in the virtual root
    if (!/^[a-zA-Z0-9._-]+$/.test(line) || line.includes('..')) continue;
    if (!seen.has(line)) {
      seen.add(line);
      result.push(line);
    }
  }

  return result;
}

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildHlsPlayerHtml(
  projectTitle: string,
  playlistFilename = 'playlist.m3u8'
): string {
  const safeTitle = escapeHtmlText(projectTitle.trim() || 'HLS Stream Preview');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #09090b; color: #f4f4f5; font-family: system-ui, sans-serif; padding: 24px; }
    main { width: 100%; max-width: 960px; }
    h1 { font-size: 1.125rem; margin: 0 0 12px; }
    video { width: 100%; border-radius: 12px; background: #000; }
    p { font-size: 0.875rem; color: #a1a1aa; margin-top: 12px; }
  </style>
</head>
<body>
  <main>
    <h1>${safeTitle}</h1>
    <video id="video" controls playsinline preload="metadata"></video>
    <p>Static HLS VOD bundle (${playlistFilename}). Host all files in the same directory on any Apache or Nginx shared hosting.</p>
  </main>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js"></script>
  <script>
    const video = document.getElementById('video');
    const source = '${playlistFilename}';
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
    } else if (window.Hls && window.Hls.isSupported()) {
      const hls = new window.Hls();
      hls.loadSource(source);
      hls.attachMedia(video);
    }
  </script>
</body>
</html>
`;
}

export function buildHlsZipArchive(params: {
  playlistText: string;
  segments: Record<string, Uint8Array>;
  projectTitle: string;
  playlistFilename?: string;
}): Uint8Array {
  const playlistFilename = params.playlistFilename ?? 'playlist.m3u8';
  const entries: Record<string, Uint8Array> = {
    [playlistFilename]: strToU8(params.playlistText),
    'index.html': strToU8(buildHlsPlayerHtml(params.projectTitle, playlistFilename)),
  };

  for (const name of Object.keys(params.segments).sort()) {
    entries[name] = params.segments[name];
  }

  return zipSync(entries, { level: 0 });
}

export function buildFfmpegExportPlan(
  project: VideoProject,
  options: {
    clipExtensions?: readonly ('mp4' | 'webm' | 'mov')[];
    forceTranscode?: boolean;
    exportOptions?: Partial<VideoExportOptions>;
  } = {}
): FfmpegExportPlan {
  if (project.clips.length === 0) {
    throw new Error('Cannot build FFmpeg export plan without at least one clip.');
  }

  const opts = normalizeVideoExportOptions({
    ...options.exportOptions,
    ...(options.forceTranscode ? { forceTranscode: true } : {}),
  });

  const outputFilename = buildExportVideoFilename(project, opts.format);
  const totalDurationSec = getProjectTotalDuration(project);
  const clipInputs: FfmpegClipInputSpec[] = project.clips.map((clip, idx) => {
    const ext = options.clipExtensions?.[idx] ?? 'mp4';
    return {
      filename: `clip_${idx}.${ext}`,
      extension: ext,
      blobId: clip.blobId,
    };
  });

  const audioExt = project.audioTrack?.fileExtension ?? 'mp3';
  const audioInputFilename = project.audioTrack ? `overlay.${audioExt}` : null;

  const useCopy = canUseStreamCopy(project, options.clipExtensions, opts);

  if (useCopy) {
    const concatListText = clipInputs.map((c) => `file '${c.filename}'`).join('\n');
    const faststartArgs = opts.faststart ? ['-movflags', '+faststart'] : [];
    const args =
      clipInputs.length === 1
        ? ['-i', clipInputs[0].filename, '-c', 'copy', ...faststartArgs, 'output.mp4']
        : [
            '-f',
            'concat',
            '-safe',
            '0',
            '-i',
            'concat.txt',
            '-c',
            'copy',
            ...faststartArgs,
            'output.mp4',
          ];

    return {
      mode: 'stream-copy',
      format: 'mp4-h264',
      outputFilename,
      virtualOutputPath: 'output.mp4',
      clipInputs,
      audioInputFilename: null,
      concatListText: clipInputs.length === 1 ? null : concatListText,
      args,
      totalDurationSec,
    };
  }

  const target = getTargetDimensions(project.aspectRatio, project.resolution);
  const fade = getEffectiveCrossfadeDuration(project);
  const clipVolume = project.audioTrack
    ? Math.min(1, Math.max(0, project.audioTrack.clipVolume))
    : 1;

  const args: string[] = [];
  for (const input of clipInputs) {
    args.push('-i', input.filename);
  }
  if (audioInputFilename && project.audioTrack) {
    if (project.audioTrack.loop) {
      args.push('-stream_loop', '-1');
    }
    args.push('-i', audioInputFilename);
  }

  const filterParts: string[] = [];
  const clipDurations: number[] = [];

  for (let i = 0; i < project.clips.length; i += 1) {
    const clip = project.clips[i];
    const { trimStart, trimEnd } = clampClipTrims(clip.duration, clip.trimStart, clip.trimEnd);
    const effDur = Math.max(0.1, getEffectiveClipDuration(clip));
    clipDurations.push(effDur);

    filterParts.push(
      `[${i}:v]trim=start=${round3(trimStart)}:end=${round3(trimEnd)},setpts=PTS-STARTPTS,` +
        `scale=${target.width}:${target.height}:force_original_aspect_ratio=decrease,` +
        `pad=${target.width}:${target.height}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=30,format=yuv420p[v${i}]`
    );

    const silentClip = clip.muted || clip.hasAudio === false || clipVolume <= 0.001;
    if (silentClip) {
      filterParts.push(
        `anullsrc=channel_layout=stereo:sample_rate=48000,atrim=duration=${round3(effDur)},asetpts=PTS-STARTPTS[a${i}]`
      );
    } else {
      const volFilter = clipVolume < 0.999 ? `,volume=${clipVolume.toFixed(3)}` : '';
      filterParts.push(
        `[${i}:a]atrim=start=${round3(trimStart)}:end=${round3(trimEnd)},asetpts=PTS-STARTPTS,` +
          `aformat=sample_rates=48000:channel_layouts=stereo${volFilter}[a${i}]`
      );
    }
  }

  let videoOutLabel = 'v0';
  let audioOutLabel = 'a0';

  if (project.clips.length >= 2) {
    if (fade > 0) {
      let currentV = 'v0';
      let currentA = 'a0';
      let timelineCursor = clipDurations[0];

      for (let i = 1; i < project.clips.length; i += 1) {
        const offset = Math.max(0.05, round3(timelineCursor - fade));
        const nextV = i === project.clips.length - 1 ? 'vcat' : `vx${i}`;
        const nextA = i === project.clips.length - 1 ? 'acat' : `ax${i}`;
        filterParts.push(
          `[${currentV}][v${i}]xfade=transition=fade:duration=${round3(fade)}:offset=${offset}[${nextV}]`
        );
        filterParts.push(
          `[${currentA}][a${i}]acrossfade=d=${round3(fade)}:c1=tri:c2=tri[${nextA}]`
        );
        currentV = nextV;
        currentA = nextA;
        timelineCursor += Math.max(0.05, clipDurations[i] - fade);
      }
      videoOutLabel = 'vcat';
      audioOutLabel = 'acat';
    } else {
      const concatInputs = project.clips.map((_, i) => `[v${i}][a${i}]`).join('');
      filterParts.push(`${concatInputs}concat=n=${project.clips.length}:v=1:a=1[vcat][acat]`);
      videoOutLabel = 'vcat';
      audioOutLabel = 'acat';
    }
  }

  if (audioInputFilename && project.audioTrack) {
    const audioInputIdx = project.clips.length;
    const overlayVol = Math.min(1, Math.max(0, project.audioTrack.volume));
    const safeTotalDur = Math.max(0.2, round3(totalDurationSec));
    const effectiveFadeOut =
      project.audioTrack.fadeOutSec > 0
        ? round3(Math.min(project.audioTrack.fadeOutSec, safeTotalDur / 2))
        : 0;
    const fadeStart = round3(Math.max(0, safeTotalDur - effectiveFadeOut));
    const fadeClause =
      effectiveFadeOut > 0 ? `,afade=t=out:st=${fadeStart}:d=${effectiveFadeOut}` : '';

    filterParts.push(
      `[${audioInputIdx}:a]atrim=duration=${safeTotalDur},asetpts=PTS-STARTPTS,` +
        `aformat=sample_rates=48000:channel_layouts=stereo,volume=${overlayVol.toFixed(3)}${fadeClause}[aovr]`
    );
    filterParts.push(
      `[${audioOutLabel}][aovr]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]`
    );
    audioOutLabel = 'aout';
  }

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    `[${videoOutLabel}]`,
    '-map',
    `[${audioOutLabel}]`
  );

  let virtualOutputPath = 'output.mp4';

  if (opts.format === 'webm-vp9') {
    virtualOutputPath = 'output.webm';
    args.push(
      '-c:v',
      'libvpx-vp9',
      '-b:v',
      '0',
      '-crf',
      String(mapVp9Crf(opts.crf)),
      '-deadline',
      'realtime',
      '-cpu-used',
      '5',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'libopus',
      '-b:a',
      opts.audioBitrate,
      '-threads',
      '1',
      virtualOutputPath
    );
  } else if (opts.format === 'hls-zip') {
    virtualOutputPath = 'playlist.m3u8';
    args.push(
      '-c:v',
      'libx264',
      '-preset',
      opts.preset,
      '-crf',
      String(opts.crf),
      '-pix_fmt',
      'yuv420p',
      '-g',
      '60',
      '-keyint_min',
      '60',
      '-sc_threshold',
      '0',
      '-c:a',
      'aac',
      '-b:a',
      opts.audioBitrate,
      '-threads',
      '1',
      '-f',
      'hls',
      '-hls_time',
      String(opts.hlsSegmentSec),
      '-hls_playlist_type',
      'vod',
      '-hls_flags',
      'independent_segments',
      '-hls_segment_filename',
      'seg_%03d.ts',
      virtualOutputPath
    );
  } else {
    virtualOutputPath = 'output.mp4';
    args.push(
      '-c:v',
      'libx264',
      '-preset',
      opts.preset,
      '-crf',
      String(opts.crf),
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      opts.audioBitrate,
      '-threads',
      '1',
      ...(opts.faststart ? ['-movflags', '+faststart'] : []),
      virtualOutputPath
    );
  }

  return {
    mode: 'transcode',
    format: opts.format,
    outputFilename,
    virtualOutputPath,
    clipInputs,
    audioInputFilename,
    concatListText: null,
    args,
    totalDurationSec,
  };
}

interface WorkerMessageResponse {
  id: number;
  type: string;
  data: unknown;
}

export class FfmpegWorkerClient {
  private worker: Worker | null = null;
  private nextMessageId = 0;
  private resolves = new Map<number, (value: unknown) => void>();
  private rejects = new Map<number, (reason?: unknown) => void>();
  private progressCallbacks = new Set<(event: { progress: number }) => void>();
  private logCallbacks = new Set<(event: { type?: string; message?: string }) => void>();
  public loaded = false;

  onProgress(callback: (event: { progress: number }) => void): void {
    this.progressCallbacks.add(callback);
  }

  offProgress(callback: (event: { progress: number }) => void): void {
    this.progressCallbacks.delete(callback);
  }

  onLog(callback: (event: { type?: string; message?: string }) => void): void {
    this.logCallbacks.add(callback);
  }

  offLog(callback: (event: { type?: string; message?: string }) => void): void {
    this.logCallbacks.delete(callback);
  }

  private send<T = unknown>(
    type: string,
    data: unknown,
    transfer: Transferable[] = [],
    signal?: AbortSignal
  ): Promise<T> {
    if (!this.worker) {
      return Promise.reject(new Error('FFmpeg worker is not loaded.'));
    }
    if (signal?.aborted) {
      return Promise.reject(new DOMException('Video export aborted', 'AbortError'));
    }

    return new Promise<T>((resolve, reject) => {
      const id = this.nextMessageId++;
      this.resolves.set(id, resolve as (value: unknown) => void);
      this.rejects.set(id, reject);

      const onAbort = () => {
        this.resolves.delete(id);
        this.rejects.delete(id);
        reject(new DOMException('Video export aborted', 'AbortError'));
      };
      signal?.addEventListener('abort', onAbort, { once: true });

      this.worker!.postMessage({ id, type, data }, transfer);
    });
  }

  async load(signal?: AbortSignal): Promise<void> {
    if (!this.worker) {
      const worker = new Worker(FFMPEG_CORE_ASSETS.classWorkerURL, {
        type: 'module',
      });
      worker.onmessage = (event: MessageEvent<WorkerMessageResponse>) => {
        const { id, type, data } = event.data;
        if (type === 'LOAD') {
          this.loaded = true;
          this.resolves.get(id)?.(data);
        } else if (type === 'PROGRESS') {
          const payload = (data && typeof data === 'object' ? data : {}) as {
            progress?: number;
          };
          this.progressCallbacks.forEach((cb) =>
            cb({ progress: Number(payload.progress ?? 0) })
          );
          return;
        } else if (type === 'LOG') {
          const logPayload = (data && typeof data === 'object' ? data : {}) as {
            type?: string;
            message?: string;
          };
          this.logCallbacks.forEach((cb) => cb(logPayload));
          return;
        } else if (type === 'ERROR') {
          this.rejects.get(id)?.(new Error(String(data)));
        } else {
          this.resolves.get(id)?.(data);
        }
        this.resolves.delete(id);
        this.rejects.delete(id);
      };
      worker.onerror = (err) => {
        const error = new Error(err.message || 'FFmpeg worker error');
        for (const [id, rej] of this.rejects.entries()) {
          rej(error);
          this.rejects.delete(id);
          this.resolves.delete(id);
        }
      };
      this.worker = worker;
    }

    const origin = window.location.origin;
    await this.send(
      'LOAD',
      {
        coreURL: new URL(FFMPEG_CORE_ASSETS.coreURL, origin).href,
        wasmURL: new URL(FFMPEG_CORE_ASSETS.wasmURL, origin).href,
      },
      [],
      signal
    );
  }

  writeFile(path: string, data: Uint8Array | string, signal?: AbortSignal): Promise<boolean> {
    const transfer: Transferable[] = [];
    let payloadData: Uint8Array | string = data;
    if (data instanceof Uint8Array) {
      const copy = new Uint8Array(data);
      transfer.push(copy.buffer);
      payloadData = copy;
    }
    return this.send<boolean>('WRITE_FILE', { path, data: payloadData }, transfer, signal);
  }

  exec(args: string[], timeout = -1, signal?: AbortSignal): Promise<number> {
    return this.send<number>('EXEC', { args, timeout }, [], signal);
  }

  ffprobe(args: string[], timeout = -1, signal?: AbortSignal): Promise<number> {
    return this.send<number>('FFPROBE', { args, timeout }, [], signal);
  }

  async hasAudioStream(path: string, signal?: AbortSignal): Promise<boolean> {
    const lines: string[] = [];
    const onLog = (entry: { type?: string; message?: string }) => {
      if (typeof entry.message === 'string') lines.push(entry.message);
    };
    this.onLog(onLog);
    try {
      await this.ffprobe(
        ['-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', path],
        -1,
        signal
      );
    } catch {
      // Ignore ffprobe exit errors and inspect collected stream lines
    } finally {
      this.offLog(onLog);
    }
    return lines.some((line) => /\baudio\b/i.test(line));
  }

  readFile(path: string, encoding: 'binary' | 'utf8' = 'binary', signal?: AbortSignal): Promise<Uint8Array | string> {
    return this.send<Uint8Array | string>('READ_FILE', { path, encoding }, [], signal);
  }

  deleteFile(path: string): Promise<boolean> {
    return this.send<boolean>('DELETE_FILE', { path });
  }

  terminate(): void {
    const abortErr = new DOMException('Video export aborted', 'AbortError');
    for (const [id, rej] of this.rejects.entries()) {
      rej(abortErr);
      this.rejects.delete(id);
      this.resolves.delete(id);
    }
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.loaded = false;
    }
  }
}

let sharedFfmpeg: FfmpegWorkerClient | null = null;

export function getSharedFfmpegInstance(): FfmpegWorkerClient {
  if (!sharedFfmpeg) {
    sharedFfmpeg = new FfmpegWorkerClient();
  }
  return sharedFfmpeg;
}

export function resetSharedFfmpegInstance(): void {
  if (sharedFfmpeg) {
    try {
      sharedFfmpeg.terminate();
    } catch {
      // Ignore worker termination errors
    }
    sharedFfmpeg = null;
  }
}

export async function exportProjectVideo(options: {
  project: VideoProject;
  loadBlob: (blobId: string) => Promise<Blob | null>;
  exportOptions?: Partial<VideoExportOptions>;
  onProgress?: (progress: VideoExportProgress) => void;
  signal?: AbortSignal;
}): Promise<VideoExportResult> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    throw new Error('FFmpeg WASM video export requires a browser with Web Worker support.');
  }

  const { project, loadBlob, onProgress, signal } = options;
  const normalizedOptions = normalizeVideoExportOptions(options.exportOptions);

  if (project.clips.length === 0) {
    throw new Error('Add at least one clip before exporting.');
  }

  if (signal?.aborted) {
    throw new DOMException('Video export aborted', 'AbortError');
  }

  const clipBlobs: Blob[] = [];
  const clipExtensions: ('mp4' | 'webm' | 'mov')[] = [];

  for (const clip of project.clips) {
    const blob = await loadBlob(clip.blobId);
    if (!blob) {
      throw new Error(`Missing media blob for clip "${clip.label}".`);
    }
    clipBlobs.push(blob);
    clipExtensions.push(detectVideoBlobExtension(blob.type));
  }

  const audioBlob = project.audioTrack ? await loadBlob(project.audioTrack.blobId) : null;
  if (project.audioTrack && !audioBlob) {
    throw new Error(`Missing audio blob for "${project.audioTrack.label}".`);
  }

  const initialPlan = buildFfmpegExportPlan(project, {
    clipExtensions,
    exportOptions: normalizedOptions,
  });
  onProgress?.({ phase: 'loading-core', progress: 0.05, mode: initialPlan.mode });

  if (!sharedFfmpeg) {
    sharedFfmpeg = new FfmpegWorkerClient();
  }
  const ffmpeg = sharedFfmpeg;

  const onAbort = () => {
    resetSharedFfmpegInstance();
  };
  signal?.addEventListener('abort', onAbort, { once: true });

  const createdFiles: string[] = [];

  try {
    if (!ffmpeg.loaded) {
      await ffmpeg.load(signal);
    }

    onProgress?.({ phase: 'writing-inputs', progress: 0.15, mode: initialPlan.mode });

    for (let i = 0; i < initialPlan.clipInputs.length; i += 1) {
      if (signal?.aborted) throw new DOMException('Video export aborted', 'AbortError');
      const spec = initialPlan.clipInputs[i];
      if (!createdFiles.includes(spec.filename)) {
        const bytes = new Uint8Array(await clipBlobs[i].arrayBuffer());
        await ffmpeg.writeFile(spec.filename, bytes, signal);
        createdFiles.push(spec.filename);
      }
    }

    if (
      initialPlan.audioInputFilename &&
      audioBlob &&
      !createdFiles.includes(initialPlan.audioInputFilename)
    ) {
      const audioBytes = new Uint8Array(await audioBlob.arrayBuffer());
      await ffmpeg.writeFile(initialPlan.audioInputFilename, audioBytes, signal);
      createdFiles.push(initialPlan.audioInputFilename);
    }

    // Probe actual audio streams in WASM FS so video-only MP4/WebM clips safely use anullsrc
    const resolvedHasAudio: boolean[] = [];
    for (let i = 0; i < project.clips.length; i += 1) {
      const clip = project.clips[i];
      if (clip.muted || clip.hasAudio === false) {
        resolvedHasAudio.push(false);
      } else {
        const detected = await ffmpeg.hasAudioStream(initialPlan.clipInputs[i].filename, signal);
        resolvedHasAudio.push(detected);
      }
    }

    const resolvedProject: VideoProject = {
      ...project,
      clips: project.clips.map((clip, i) => ({
        ...clip,
        hasAudio: resolvedHasAudio[i],
      })),
    };

    const ensureConcatFile = async (plan: FfmpegExportPlan) => {
      if (plan.concatListText && !createdFiles.includes('concat.txt')) {
        await ffmpeg.writeFile('concat.txt', plan.concatListText, signal);
        createdFiles.push('concat.txt');
      }
    };

    let lastExecLogs: string[] = [];

    const runExec = async (plan: FfmpegExportPlan): Promise<number> => {
      lastExecLogs = [];
      const progressHandler = ({ progress }: { progress: number }) => {
        const bounded = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
        onProgress?.({
          phase: 'encoding',
          progress: 0.2 + bounded * 0.72,
          mode: plan.mode,
        });
      };
      const logHandler = (entry: { type?: string; message?: string }) => {
        if (typeof entry.message === 'string' && entry.message.trim()) {
          lastExecLogs.push(entry.message.trim());
          if (lastExecLogs.length > 20) lastExecLogs.shift();
        }
      };

      ffmpeg.onProgress(progressHandler);
      ffmpeg.onLog(logHandler);
      try {
        onProgress?.({ phase: 'encoding', progress: 0.2, mode: plan.mode });
        return await ffmpeg.exec(plan.args, -1, signal);
      } finally {
        ffmpeg.offProgress(progressHandler);
        ffmpeg.offLog(logHandler);
      }
    };

    let activePlan = buildFfmpegExportPlan(resolvedProject, {
      clipExtensions,
      exportOptions: normalizedOptions,
    });
    await ensureConcatFile(activePlan);
    let exitCode = await runExec(activePlan);

    // Fallback to full transcode if stream-copy failed due to mixed clip codecs/timebases
    if (exitCode !== 0 && activePlan.mode === 'stream-copy') {
      try {
        await ffmpeg.deleteFile(activePlan.virtualOutputPath);
      } catch {
        // Ignore if output wasn't written
      }
      activePlan = buildFfmpegExportPlan(resolvedProject, {
        clipExtensions,
        forceTranscode: true,
        exportOptions: normalizedOptions,
      });
      await ensureConcatFile(activePlan);
      exitCode = await runExec(activePlan);
    }

    if (exitCode !== 0) {
      const detail = lastExecLogs.length > 0 ? ` (${lastExecLogs[lastExecLogs.length - 1]})` : '';
      throw new Error(`FFmpeg exited with status ${exitCode}${detail}`);
    }

    onProgress?.({ phase: 'finalizing', progress: 0.95, mode: activePlan.mode });

    let outputBlob: Blob;

    if (activePlan.format === 'hls-zip') {
      const rawPlaylist = await ffmpeg.readFile(activePlan.virtualOutputPath, 'utf8', signal);
      createdFiles.push(activePlan.virtualOutputPath);
      const playlistText =
        typeof rawPlaylist === 'string'
          ? rawPlaylist
          : new TextDecoder().decode(rawPlaylist);
      const segmentNames = parseHlsSegmentFilenames(playlistText);
      const segments: Record<string, Uint8Array> = {};

      for (const segName of segmentNames) {
        const rawSeg = await ffmpeg.readFile(segName, 'binary', signal);
        createdFiles.push(segName);
        segments[segName] =
          rawSeg instanceof Uint8Array
            ? new Uint8Array(rawSeg)
            : new TextEncoder().encode(String(rawSeg));
      }

      const zipBytes = buildHlsZipArchive({
        playlistText,
        segments,
        projectTitle: project.title,
        playlistFilename: activePlan.virtualOutputPath,
      });
      outputBlob = new Blob([new Uint8Array(zipBytes)], { type: 'application/zip' });
    } else {
      const rawOutput = await ffmpeg.readFile(activePlan.virtualOutputPath, 'binary', signal);
      createdFiles.push(activePlan.virtualOutputPath);

      const outputBytes =
        rawOutput instanceof Uint8Array
          ? new Uint8Array(rawOutput)
          : new TextEncoder().encode(String(rawOutput));

      const mimeType = activePlan.format === 'webm-vp9' ? 'video/webm' : 'video/mp4';
      outputBlob = new Blob([outputBytes], { type: mimeType });
    }

    onProgress?.({ phase: 'finalizing', progress: 1, mode: activePlan.mode });

    return {
      blob: outputBlob,
      filename: activePlan.outputFilename,
      mode: activePlan.mode,
      format: activePlan.format,
      sizeBytes: outputBlob.size,
    };
  } finally {
    signal?.removeEventListener('abort', onAbort);
    if (ffmpeg.loaded) {
      for (const file of createdFiles) {
        try {
          await ffmpeg.deleteFile(file);
        } catch {
          // Best-effort virtual FS cleanup
        }
      }
    }
  }
}

export async function exportProjectToMp4(options: {
  project: VideoProject;
  loadBlob: (blobId: string) => Promise<Blob | null>;
  onProgress?: (progress: VideoExportProgress) => void;
  signal?: AbortSignal;
}): Promise<VideoExportResult> {
  return exportProjectVideo(options);
}
