import {
  formatTutoYouTubeMetadataText,
  generateTutoYouTubeChapters,
  type TutoAudioExtension,
  type TutoVideoExtension,
  type TutoVideoProject,
  type TutoVideoResolution,
} from './tuto-video';
import {
  buildTutoExportVideoFilename,
  buildTutoVideoExportPlan,
  normalizeTutoVideoExportOptions,
  type TutoVideoExportOptions,
  type TutoVideoExportPlan,
} from './tuto-video-export';
import type { YouTubeChapter } from './video-builder';
import { detectAudioExtension } from './video-builder-timeline';
import {
  detectVideoBlobExtension,
  getSharedFfmpegInstance,
  resetSharedFfmpegInstance,
} from './video-ffmpeg-export';

export type TutoFfmpegExportPhase =
  | 'rasterizing-slides'
  | 'loading-core'
  | 'writing-inputs'
  | 'encoding'
  | 'finalizing';

export interface TutoFfmpegExportProgress {
  phase: TutoFfmpegExportPhase;
  progress: number; // 0..1
  slideIndex?: number;
  totalSlides?: number;
}

export interface TutoFfmpegClientLike {
  loaded: boolean;
  load(signal?: AbortSignal): Promise<void>;
  writeFile(path: string, data: Uint8Array | string, signal?: AbortSignal): Promise<boolean>;
  hasAudioStream(path: string, signal?: AbortSignal): Promise<boolean>;
  exec(args: string[], timeout?: number, signal?: AbortSignal): Promise<number>;
  readFile(
    path: string,
    encoding?: 'binary' | 'utf8',
    signal?: AbortSignal
  ): Promise<Uint8Array | string>;
  deleteFile(path: string): Promise<boolean>;
  onProgress(callback: (event: { progress: number }) => void): void;
  offProgress(callback: (event: { progress: number }) => void): void;
  onLog(callback: (event: { type?: string; message?: string }) => void): void;
  offLog(callback: (event: { type?: string; message?: string }) => void): void;
}

export type SlidePngRasterizer = (
  project: TutoVideoProject,
  slideIndex: number,
  options?: {
    resolution?: TutoVideoResolution;
    videoCutoutMode?: 'transparent' | 'placeholder';
  }
) => Promise<Blob>;

export interface TutoYouTubeMetadataKit {
  title: string;
  description: string;
  chaptersText: string;
  chapters: YouTubeChapter[];
  tags: string[];
  tagsText: string;
  hashtagsText: string;
  fullKitText: string;
}

export interface TutoVideoMp4ExportResult {
  mp4Blob: Blob;
  mp4Filename: string;
  mp4SizeBytes: number;
  thumbnailBlob: Blob;
  thumbnailFilename: string;
  thumbnailSizeBytes: number;
  plan: TutoVideoExportPlan;
  youtubeKit: TutoYouTubeMetadataKit;
}

export interface ExportTutoProjectOptions {
  project: TutoVideoProject;
  loadBlob: (blobId: string) => Promise<Blob | null>;
  exportOptions?: Partial<TutoVideoExportOptions>;
  onProgress?: (progress: TutoFfmpegExportProgress) => void;
  signal?: AbortSignal;
  ffmpegClient?: TutoFfmpegClientLike;
  renderSlidePng?: SlidePngRasterizer;
}

export function buildTutoThumbnailFilename(
  project: Pick<TutoVideoProject, 'title' | 'resolution'>,
  resolutionOverride?: TutoVideoResolution
): string {
  const mp4Name = buildTutoExportVideoFilename(project, resolutionOverride);
  return mp4Name.replace(/\.mp4$/i, '-thumb.png');
}

export function buildTutoYouTubeMetadataKit(project: TutoVideoProject): TutoYouTubeMetadataKit {
  const title = project.title.trim() || 'Untitled Tutorial Video';
  const description = project.description.trim();
  const chapters = generateTutoYouTubeChapters(project);
  const chaptersText = chapters.map((ch) => `${ch.timestamp} ${ch.label}`).join('\n');

  const tags = project.tags.map((t) => t.trim()).filter(Boolean);
  if (project.aspectRatio === '9:16' && !tags.some((t) => t.toLowerCase() === 'shorts')) {
    tags.unshift('Shorts');
  }
  const tagsText = tags.join(', ');
  const hashtagsText = tags
    .map((t) => `#${t.replace(/^#+/, '').replace(/\s+/g, '')}`)
    .join(' ');

  return {
    title,
    description,
    chaptersText,
    chapters,
    tags,
    tagsText,
    hashtagsText,
    fullKitText: formatTutoYouTubeMetadataText(project),
  };
}

function resolveBlobVideoExtension(
  blob: Blob,
  fallback?: TutoVideoExtension
): TutoVideoExtension {
  const mime = (blob.type ?? '').trim().toLowerCase();
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('quicktime')) return 'mov';
  if (mime.includes('mp4')) return 'mp4';
  if (fallback) return fallback;
  return detectVideoBlobExtension(mime);
}

function resolveBlobAudioExtension(
  blob: Blob,
  label: string,
  fallback?: TutoAudioExtension
): TutoAudioExtension {
  const mime = (blob.type ?? '').trim().toLowerCase();
  if (mime && mime !== 'application/octet-stream') {
    return detectAudioExtension({ type: mime, name: label }) ?? fallback ?? 'mp3';
  }
  if (fallback) return fallback;
  return detectAudioExtension({ name: label, type: mime }) ?? 'mp3';
}

async function defaultRenderSlidePng(
  project: TutoVideoProject,
  slideIndex: number,
  options?: {
    resolution?: TutoVideoResolution;
    videoCutoutMode?: 'transparent' | 'placeholder';
  }
): Promise<Blob> {
  const { buildTutoSlidePngBlob } = await import('../components/shared/slide-canvas-renderer');
  return buildTutoSlidePngBlob(project, slideIndex, options);
}

export async function buildTutoSlideThumbnailPng(
  project: TutoVideoProject,
  options: {
    resolution?: TutoVideoResolution;
    renderSlidePng?: SlidePngRasterizer;
  } = {}
): Promise<{ blob: Blob; filename: string }> {
  if (project.slides.length === 0) {
    throw new Error('Cannot generate a thumbnail without at least one slide.');
  }
  const rasterizer = options.renderSlidePng ?? defaultRenderSlidePng;
  const resolution = options.resolution ?? project.resolution;
  const blob = await rasterizer(project, 0, {
    resolution,
    videoCutoutMode: 'placeholder',
  });
  return {
    blob,
    filename: buildTutoThumbnailFilename(project, resolution),
  };
}

export async function exportTutoProjectToMp4(
  options: ExportTutoProjectOptions
): Promise<TutoVideoMp4ExportResult> {
  const { project, loadBlob, onProgress, signal } = options;

  if (!options.ffmpegClient && (typeof window === 'undefined' || typeof Worker === 'undefined')) {
    throw new Error('FFmpeg WASM video export requires a browser with Web Worker support.');
  }

  if (project.slides.length === 0) {
    throw new Error('Add at least one slide before exporting.');
  }

  if (signal?.aborted) {
    throw new DOMException('Video export aborted', 'AbortError');
  }

  const normalizedOpts = normalizeTutoVideoExportOptions(project, options.exportOptions);
  const rasterizer = options.renderSlidePng ?? defaultRenderSlidePng;

  // 1. Load all referenced media blobs upfront so missing blobs fail fast before rendering
  const blobCache = new Map<string, Blob>();
  const videoExtensions: Record<string, TutoVideoExtension> = {
    ...(options.exportOptions?.videoExtensions ?? {}),
  };
  const voiceoverExtensions: Record<string, TutoAudioExtension> = {
    ...(options.exportOptions?.voiceoverExtensions ?? {}),
  };
  let backgroundAudioExtension: TutoAudioExtension | undefined =
    options.exportOptions?.backgroundAudioExtension;

  const ensureBlob = async (blobId: string, missingLabel: string): Promise<Blob> => {
    const cleanId = blobId.trim();
    const cached = blobCache.get(cleanId);
    if (cached) return cached;
    const loaded = await loadBlob(cleanId);
    if (!loaded) {
      throw new Error(`Missing media blob for ${missingLabel}.`);
    }
    blobCache.set(cleanId, loaded);
    return loaded;
  };

  for (let i = 0; i < project.slides.length; i += 1) {
    if (signal?.aborted) throw new DOMException('Video export aborted', 'AbortError');
    const scene = project.slides[i];

    if (scene.media?.kind === 'video' && scene.media.blobId.trim()) {
      const videoBlob = await ensureBlob(
        scene.media.blobId,
        `embedded video "${scene.media.label}" on slide ${i + 1}`
      );
      videoExtensions[scene.id] = resolveBlobVideoExtension(
        videoBlob,
        scene.media.fileExtension
      );
    }

    if (scene.voiceover && scene.voiceover.blobId.trim()) {
      const voBlob = await ensureBlob(
        scene.voiceover.blobId,
        `voiceover "${scene.voiceover.label}" on slide ${i + 1}`
      );
      voiceoverExtensions[scene.id] = resolveBlobAudioExtension(
        voBlob,
        scene.voiceover.label,
        scene.voiceover.fileExtension
      );
    }
  }

  if (project.backgroundAudio && project.backgroundAudio.blobId.trim()) {
    const bgBlob = await ensureBlob(
      project.backgroundAudio.blobId,
      `background audio "${project.backgroundAudio.label}"`
    );
    backgroundAudioExtension = resolveBlobAudioExtension(
      bgBlob,
      project.backgroundAudio.label,
      project.backgroundAudio.fileExtension
    );
  }

  // 2. Rasterize every slide PNG (with transparent cutout for video-bearing slides) + Slide 1 thumbnail
  const slidePngBlobs: Blob[] = [];
  const totalSlides = project.slides.length;

  for (let i = 0; i < totalSlides; i += 1) {
    if (signal?.aborted) throw new DOMException('Video export aborted', 'AbortError');
    onProgress?.({
      phase: 'rasterizing-slides',
      progress: 0.04 + (i / Math.max(1, totalSlides)) * 0.14,
      slideIndex: i,
      totalSlides,
    });

    const pngBlob = await rasterizer(project, i, {
      resolution: normalizedOpts.resolution,
      videoCutoutMode: 'transparent',
    });
    slidePngBlobs.push(pngBlob);
  }

  const firstSlideHasVideo =
    project.slides[0].media?.kind === 'video' && Boolean(project.slides[0].media.blobId.trim());
  const thumbnailBlob = firstSlideHasVideo
    ? await rasterizer(project, 0, {
        resolution: normalizedOpts.resolution,
        videoCutoutMode: 'placeholder',
      })
    : slidePngBlobs[0];
  const thumbnailFilename = buildTutoThumbnailFilename(project, normalizedOpts.resolution);

  // 3. Load FFmpeg WASM worker
  onProgress?.({ phase: 'loading-core', progress: 0.2, totalSlides });

  const usingSharedWorker = !options.ffmpegClient;
  const ffmpeg = options.ffmpegClient ?? getSharedFfmpegInstance();
  const onAbort = () => {
    if (usingSharedWorker) {
      resetSharedFfmpegInstance();
    }
  };
  signal?.addEventListener('abort', onAbort, { once: true });

  const createdFiles: string[] = [];

  try {
    if (!ffmpeg.loaded) {
      await ffmpeg.load(signal);
    }

    const planOptions: TutoVideoExportOptions = {
      ...options.exportOptions,
      resolution: normalizedOpts.resolution,
      preset: normalizedOpts.preset,
      crf: normalizedOpts.crf,
      audioBitrate: normalizedOpts.audioBitrate,
      fps: normalizedOpts.fps,
      faststart: normalizedOpts.faststart,
      transitionsEnabled: normalizedOpts.transitionsEnabled,
      videoExtensions,
      voiceoverExtensions,
      backgroundAudioExtension,
    };

    const initialPlan = buildTutoVideoExportPlan(project, planOptions);
    onProgress?.({ phase: 'writing-inputs', progress: 0.24, totalSlides });

    const totalInputs = initialPlan.inputs.length;
    for (let idx = 0; idx < totalInputs; idx += 1) {
      if (signal?.aborted) throw new DOMException('Video export aborted', 'AbortError');
      const spec = initialPlan.inputs[idx];

      if (!createdFiles.includes(spec.filename)) {
        let sourceBlob: Blob | undefined;
        if (spec.kind === 'slide-png' && typeof spec.slideIndex === 'number') {
          sourceBlob = slidePngBlobs[spec.slideIndex];
        } else if (spec.blobId) {
          sourceBlob = blobCache.get(spec.blobId.trim());
        }
        if (!sourceBlob) {
          throw new Error(`Missing source bytes for FFmpeg input "${spec.filename}".`);
        }

        const bytes = new Uint8Array(await sourceBlob.arrayBuffer());
        await ffmpeg.writeFile(spec.filename, bytes, signal);
        createdFiles.push(spec.filename);
      }

      onProgress?.({
        phase: 'writing-inputs',
        progress: 0.24 + ((idx + 1) / Math.max(1, totalInputs)) * 0.14,
        totalSlides,
      });
    }

    // 4. Probe embedded video inputs for actual audio streams so silent clips safely use anullsrc
    const videoAudioStatus = new Map<number, boolean>();
    for (const vidSpec of initialPlan.videoInputs) {
      if (typeof vidSpec.slideIndex !== 'number') continue;
      const scene = project.slides[vidSpec.slideIndex];
      const video = scene?.media?.kind === 'video' ? scene.media : null;
      if (!video || video.muted || video.hasAudio === false) {
        videoAudioStatus.set(vidSpec.slideIndex, false);
      } else {
        const hasAudio = await ffmpeg.hasAudioStream(vidSpec.filename, signal);
        videoAudioStatus.set(vidSpec.slideIndex, hasAudio);
      }
    }

    const resolvedProject: TutoVideoProject = {
      ...project,
      slides: project.slides.map((scene, idx) => {
        if (scene.media?.kind !== 'video') return scene;
        const resolvedHasAudio = videoAudioStatus.get(idx);
        if (resolvedHasAudio === undefined) return scene;
        return {
          ...scene,
          media: {
            ...scene.media,
            hasAudio: resolvedHasAudio,
          },
        };
      }),
    };

    const activePlan = buildTutoVideoExportPlan(resolvedProject, planOptions);

    // 5. Execute FFmpeg WASM transcode & compositing
    const recentLogs: string[] = [];
    const progressHandler = ({ progress }: { progress: number }) => {
      const bounded = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
      onProgress?.({
        phase: 'encoding',
        progress: 0.4 + bounded * 0.52,
        totalSlides,
      });
    };
    const logHandler = (entry: { type?: string; message?: string }) => {
      if (typeof entry.message === 'string' && entry.message.trim()) {
        recentLogs.push(entry.message.trim());
        if (recentLogs.length > 25) recentLogs.shift();
      }
    };

    onProgress?.({ phase: 'encoding', progress: 0.4, totalSlides });
    ffmpeg.onProgress(progressHandler);
    ffmpeg.onLog(logHandler);

    let exitCode = 1;
    try {
      exitCode = await ffmpeg.exec(activePlan.args, -1, signal);
    } finally {
      ffmpeg.offProgress(progressHandler);
      ffmpeg.offLog(logHandler);
    }

    if (exitCode !== 0) {
      const detail =
        recentLogs.length > 0 ? ` (${recentLogs[recentLogs.length - 1]})` : '';
      throw new Error(`FFmpeg exited with status ${exitCode}${detail}`);
    }

    // 6. Read output MP4 & finalize
    onProgress?.({ phase: 'finalizing', progress: 0.95, totalSlides });
    const rawOutput = await ffmpeg.readFile(activePlan.virtualOutputPath, 'binary', signal);
    createdFiles.push(activePlan.virtualOutputPath);

    const outputBytes =
      rawOutput instanceof Uint8Array
        ? new Uint8Array(rawOutput)
        : new TextEncoder().encode(String(rawOutput));
    const mp4Blob = new Blob([outputBytes], { type: 'video/mp4' });

    onProgress?.({ phase: 'finalizing', progress: 1, totalSlides });

    return {
      mp4Blob,
      mp4Filename: activePlan.outputFilename,
      mp4SizeBytes: mp4Blob.size,
      thumbnailBlob,
      thumbnailFilename,
      thumbnailSizeBytes: thumbnailBlob.size,
      plan: activePlan,
      youtubeKit: buildTutoYouTubeMetadataKit(resolvedProject),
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
