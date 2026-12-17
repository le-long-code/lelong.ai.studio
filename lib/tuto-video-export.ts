import {
  clampVideoLayerTrims,
  clampVolume,
  computeTutoVideoSlotRect,
  getEffectiveSlideDurationSec,
  getEffectiveSlideTransitionSec,
  getTutoProjectTotalDurationSec,
  getTutoVideoTargetDimensions,
  type TutoAudioExtension,
  type TutoSlideScene,
  type TutoVideoExtension,
  type TutoVideoProject,
  type TutoVideoResolution,
} from './tuto-video';
import type { VideoDimensions } from './video-builder';
import type {
  AudioExportBitrate,
  VideoCrfQuality,
  VideoEncoderPreset,
} from './video-ffmpeg-export';

export interface TutoVideoExportInputSpec {
  kind: 'slide-png' | 'embedded-video' | 'voiceover' | 'background-audio';
  filename: string;
  slideIndex?: number;
  slideId?: string;
  blobId?: string;
  extension: 'png' | TutoVideoExtension | TutoAudioExtension;
}

export interface TutoVideoExportOptions {
  resolution?: TutoVideoResolution;
  preset?: VideoEncoderPreset;
  crf?: VideoCrfQuality;
  audioBitrate?: AudioExportBitrate;
  fps?: number;
  faststart?: boolean;
  transitionsEnabled?: boolean;
  videoExtensions?: Record<string, TutoVideoExtension>;
  voiceoverExtensions?: Record<string, TutoAudioExtension>;
  backgroundAudioExtension?: TutoAudioExtension;
}

export interface NormalizedTutoVideoExportOptions {
  resolution: TutoVideoResolution;
  preset: VideoEncoderPreset;
  crf: VideoCrfQuality;
  audioBitrate: AudioExportBitrate;
  fps: number;
  faststart: boolean;
  transitionsEnabled: boolean;
}

export interface TutoVideoExportPlan {
  outputFilename: string;
  virtualOutputPath: string;
  dimensions: VideoDimensions;
  fps: number;
  totalDurationSec: number;
  inputs: TutoVideoExportInputSpec[];
  slideInputs: TutoVideoExportInputSpec[];
  videoInputs: TutoVideoExportInputSpec[];
  voiceoverInputs: TutoVideoExportInputSpec[];
  backgroundAudioInput: TutoVideoExportInputSpec | null;
  filterComplex: string;
  args: string[];
  slideDurationsSec: number[];
  transitionDurationsSec: number[];
  hasTransparentCutouts: boolean;
}

const VALID_VIDEO_EXTS = new Set<TutoVideoExtension>(['mp4', 'webm', 'mov']);
const VALID_AUDIO_EXTS = new Set<TutoAudioExtension>(['mp3', 'wav', 'm4a', 'ogg', 'webm']);

const round3 = (n: number): number => Math.round(n * 1000) / 1000;

export function sanitizeFfmpegVirtualFilename(raw: string, fallback = 'media.bin'): string {
  const base = raw
    .replace(/\\/g, '/')
    .split('/')
    .pop() ?? '';
  const cleaned = base
    .replace(/\.\.+/g, '.')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/^\.+/, '');
  if (!cleaned || cleaned === '.' || cleaned === '..') {
    return fallback;
  }
  return cleaned.slice(0, 96);
}

export function buildTutoExportVideoFilename(
  project: Pick<TutoVideoProject, 'title' | 'resolution'>,
  resolutionOverride?: TutoVideoResolution
): string {
  const resolution = resolutionOverride ?? project.resolution;
  const slug = project.title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  const safeBase = slug || 'tuto-video';
  return `${safeBase}-${resolution}.mp4`;
}

export function normalizeTutoVideoExportOptions(
  project: Pick<TutoVideoProject, 'resolution'>,
  input?: TutoVideoExportOptions
): NormalizedTutoVideoExportOptions {
  const resolution: TutoVideoResolution =
    input?.resolution === '720p' || input?.resolution === '1080p'
      ? input.resolution
      : project.resolution;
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
  const rawFps = typeof input?.fps === 'number' && Number.isFinite(input.fps) ? input.fps : 30;
  const fps = Math.min(60, Math.max(24, Math.round(rawFps)));

  return {
    resolution,
    preset,
    crf,
    audioBitrate,
    fps,
    faststart: input?.faststart !== false,
    transitionsEnabled: input?.transitionsEnabled !== false,
  };
}

function resolveVideoExt(
  scene: TutoSlideScene,
  blobId: string,
  fallback: TutoVideoExtension | undefined,
  overrides?: Record<string, TutoVideoExtension>
): TutoVideoExtension {
  const candidate = overrides?.[scene.id] ?? overrides?.[blobId] ?? fallback ?? 'mp4';
  return VALID_VIDEO_EXTS.has(candidate) ? candidate : 'mp4';
}

function resolveAudioExt(
  keyId: string,
  blobId: string,
  fallback: TutoAudioExtension | undefined,
  overrides?: Record<string, TutoAudioExtension>
): TutoAudioExtension {
  const candidate = overrides?.[keyId] ?? overrides?.[blobId] ?? fallback ?? 'mp3';
  return VALID_AUDIO_EXTS.has(candidate) ? candidate : 'mp3';
}

export function buildTutoVideoExportPlan(
  project: TutoVideoProject,
  options: TutoVideoExportOptions = {}
): TutoVideoExportPlan {
  if (project.slides.length === 0) {
    throw new Error('Cannot build TutoVideo export plan without at least one slide.');
  }

  const opts = normalizeTutoVideoExportOptions(project, options);
  const dimensions = getTutoVideoTargetDimensions(project.aspectRatio, opts.resolution);
  const W = dimensions.width;
  const H = dimensions.height;
  const fps = opts.fps;

  const slideDurationsSec = project.slides.map((slide) => getEffectiveSlideDurationSec(slide));
  const transitionDurationsSec: number[] = [];
  for (let i = 0; i < project.slides.length - 1; i += 1) {
    const trans = opts.transitionsEnabled
      ? getEffectiveSlideTransitionSec(project.slides[i], project.slides[i + 1])
      : 0;
    transitionDurationsSec.push(trans);
  }

  const totalDurationSec = opts.transitionsEnabled
    ? getTutoProjectTotalDurationSec(project)
    : round3(slideDurationsSec.reduce((sum, d) => sum + d, 0));

  const inputs: TutoVideoExportInputSpec[] = [];
  const slideInputs: TutoVideoExportInputSpec[] = [];
  const videoInputs: TutoVideoExportInputSpec[] = [];
  const voiceoverInputs: TutoVideoExportInputSpec[] = [];
  let backgroundAudioInput: TutoVideoExportInputSpec | null = null;

  const args: string[] = [];
  const filterParts: string[] = [];

  interface SlideInputMapping {
    slideInputIdx: number;
    videoInputIdx: number | null;
    voiceoverInputIdx: number | null;
  }

  const mappings: SlideInputMapping[] = [];
  let nextInputIdx = 0;
  let hasTransparentCutouts = false;

  // 1. Register FFmpeg -i inputs sequentially
  for (let i = 0; i < project.slides.length; i += 1) {
    const scene = project.slides[i];
    const effDur = slideDurationsSec[i];

    const slideFilename = sanitizeFfmpegVirtualFilename(`slide_${i}.png`, `slide_${i}.png`);
    const slideSpec: TutoVideoExportInputSpec = {
      kind: 'slide-png',
      filename: slideFilename,
      slideIndex: i,
      slideId: scene.id,
      extension: 'png',
    };
    inputs.push(slideSpec);
    slideInputs.push(slideSpec);
    args.push('-loop', '1', '-t', String(round3(effDur)), '-i', slideFilename);
    const slideInputIdx = nextInputIdx++;

    let videoInputIdx: number | null = null;
    if (scene.media?.kind === 'video' && scene.media.blobId.trim()) {
      hasTransparentCutouts = true;
      const video = scene.media;
      const ext = resolveVideoExt(scene, video.blobId, video.fileExtension, options.videoExtensions);
      const vidFilename = sanitizeFfmpegVirtualFilename(`vid_${i}.${ext}`, `vid_${i}.mp4`);
      const vidSpec: TutoVideoExportInputSpec = {
        kind: 'embedded-video',
        filename: vidFilename,
        slideIndex: i,
        slideId: scene.id,
        blobId: video.blobId,
        extension: ext,
      };
      inputs.push(vidSpec);
      videoInputs.push(vidSpec);

      const shouldLoop = video.syncMode === 'background-loop' || video.loop;
      const { trimStartSec } = clampVideoLayerTrims(video);
      if (shouldLoop) {
        if (trimStartSec > 0.05) {
          args.push('-ss', String(round3(trimStartSec)));
        }
        args.push('-stream_loop', '-1', '-t', String(round3(effDur)), '-i', vidFilename);
      } else {
        args.push('-i', vidFilename);
      }
      videoInputIdx = nextInputIdx++;
    }

    let voiceoverInputIdx: number | null = null;
    if (scene.voiceover && scene.voiceover.blobId.trim()) {
      const vo = scene.voiceover;
      const ext = resolveAudioExt(scene.id, vo.blobId, vo.fileExtension, options.voiceoverExtensions);
      const voFilename = sanitizeFfmpegVirtualFilename(`vo_${i}.${ext}`, `vo_${i}.mp3`);
      const voSpec: TutoVideoExportInputSpec = {
        kind: 'voiceover',
        filename: voFilename,
        slideIndex: i,
        slideId: scene.id,
        blobId: vo.blobId,
        extension: ext,
      };
      inputs.push(voSpec);
      voiceoverInputs.push(voSpec);
      args.push('-i', voFilename);
      voiceoverInputIdx = nextInputIdx++;
    }

    mappings.push({ slideInputIdx, videoInputIdx, voiceoverInputIdx });
  }

  let bgInputIdx: number | null = null;
  if (project.backgroundAudio && project.backgroundAudio.blobId.trim()) {
    const bg = project.backgroundAudio;
    const ext =
      options.backgroundAudioExtension && VALID_AUDIO_EXTS.has(options.backgroundAudioExtension)
        ? options.backgroundAudioExtension
        : bg.fileExtension && VALID_AUDIO_EXTS.has(bg.fileExtension)
          ? bg.fileExtension
          : 'mp3';
    const bgFilename = sanitizeFfmpegVirtualFilename(`bg_audio.${ext}`, `bg_audio.mp3`);
    backgroundAudioInput = {
      kind: 'background-audio',
      filename: bgFilename,
      blobId: bg.blobId,
      extension: ext,
    };
    inputs.push(backgroundAudioInput);
    if (bg.loop) {
      args.push('-stream_loop', '-1');
    }
    args.push('-i', bgFilename);
    bgInputIdx = nextInputIdx++;
  }

  // 2. Build per-slide video + audio filtergraph chains
  const speechIntervals: Array<[number, number]> = [];
  let speechCursor = 0;

  for (let i = 0; i < project.slides.length; i += 1) {
    const scene = project.slides[i];
    const effDur = slideDurationsSec[i];
    const { slideInputIdx, videoInputIdx, voiceoverInputIdx } = mappings[i];

    // 2a. Video stream [v{i}]
    if (videoInputIdx !== null && scene.media?.kind === 'video') {
      const video = scene.media;
      const shouldLoop = video.syncMode === 'background-loop' || video.loop;
      const { trimStartSec, trimEndSec, trimmedDurationSec } = clampVideoLayerTrims(video);
      const slot = computeTutoVideoSlotRect({
        width: W,
        height: H,
        layout: scene.layout,
        syncMode: video.syncMode,
      });

      // Slide PNG with alpha cutout/scrim
      filterParts.push(
        `[${slideInputIdx}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,` +
          `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${fps},format=rgba[s${i}]`
      );

      // Embedded video trim / loop / hold-last-frame
      let vidTimeFilter: string;
      if (shouldLoop) {
        vidTimeFilter = `trim=duration=${round3(effDur)},setpts=PTS-STARTPTS`;
      } else {
        const hasSourceRange = trimmedDurationSec > 0;
        const baseTrim = hasSourceRange
          ? `trim=start=${round3(trimStartSec)}:end=${round3(trimEndSec)},setpts=PTS-STARTPTS`
          : `trim=duration=${round3(effDur)},setpts=PTS-STARTPTS`;
        const padHold =
          hasSourceRange && effDur > trimmedDurationSec + 0.05
            ? `,tpad=stop_mode=clone:stop_duration=${round3(effDur - trimmedDurationSec)}`
            : '';
        vidTimeFilter = `${baseTrim}${padHold},trim=duration=${round3(effDur)},setpts=PTS-STARTPTS`;
      }

      const fitFilter =
        video.fit === 'cover'
          ? `scale=${slot.width}:${slot.height}:force_original_aspect_ratio=increase,crop=${slot.width}:${slot.height}`
          : `scale=${slot.width}:${slot.height}:force_original_aspect_ratio=decrease,pad=${slot.width}:${slot.height}:(ow-iw)/2:(oh-ih)/2:black`;

      const isFullCanvas =
        slot.x === 0 && slot.y === 0 && slot.width === W && slot.height === H;
      const canvasPositionFilter = isFullCanvas
        ? ''
        : `,pad=${W}:${H}:${slot.x}:${slot.y}:black`;

      filterParts.push(
        `[${videoInputIdx}:v]${vidTimeFilter},${fitFilter},setsar=1,fps=${fps},format=yuv420p${canvasPositionFilter}[vunder${i}]`
      );
      filterParts.push(
        `[vunder${i}][s${i}]overlay=0:0:shortest=1,format=yuv420p[v${i}]`
      );
    } else {
      filterParts.push(
        `[${slideInputIdx}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,` +
          `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${fps},format=yuv420p[v${i}]`
      );
    }

    // 2b. Audio stream [a{i}]
    const video = scene.media?.kind === 'video' ? scene.media : null;
    const videoVol = video ? clampVolume(video.volume, 1) : 0;
    const hasVideoAudio =
      videoInputIdx !== null &&
      video !== null &&
      !video.muted &&
      video.hasAudio !== false &&
      videoVol > 0.001;

    const vo = scene.voiceover ?? null;
    const voVol = vo ? clampVolume(vo.volume, 1) : 0;
    const hasVoiceover = voiceoverInputIdx !== null && vo !== null && voVol > 0.001;

    if (!hasVideoAudio && !hasVoiceover) {
      filterParts.push(
        `anullsrc=channel_layout=stereo:sample_rate=48000,atrim=duration=${round3(effDur)},asetpts=PTS-STARTPTS[a${i}]`
      );
    } else {
      // Exact-duration silent base guarantees amix(duration=first) never clips or hangs
      filterParts.push(
        `anullsrc=channel_layout=stereo:sample_rate=48000,atrim=duration=${round3(effDur)},asetpts=PTS-STARTPTS[asil${i}]`
      );
      const mixLabels = [`[asil${i}]`];

      if (hasVideoAudio && video && videoInputIdx !== null) {
        const shouldLoop = video.syncMode === 'background-loop' || video.loop;
        const { trimStartSec, trimEndSec, trimmedDurationSec } = clampVideoLayerTrims(video);
        const audioTrimClause =
          shouldLoop || trimmedDurationSec <= 0
            ? `atrim=duration=${round3(effDur)}`
            : `atrim=start=${round3(trimStartSec)}:end=${round3(
                Math.min(trimEndSec, trimStartSec + effDur)
              )}`;
        filterParts.push(
          `[${videoInputIdx}:a]${audioTrimClause},asetpts=PTS-STARTPTS,` +
            `aformat=sample_rates=48000:channel_layouts=stereo,volume=${videoVol.toFixed(3)}[va${i}]`
        );
        mixLabels.push(`[va${i}]`);
      }

      if (hasVoiceover && voiceoverInputIdx !== null) {
        filterParts.push(
          `[${voiceoverInputIdx}:a]atrim=duration=${round3(effDur)},asetpts=PTS-STARTPTS,` +
            `aformat=sample_rates=48000:channel_layouts=stereo,volume=${voVol.toFixed(3)}[voa${i}]`
        );
        mixLabels.push(`[voa${i}]`);
      }

      filterParts.push(
        `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0[a${i}]`
      );

      speechIntervals.push([round3(speechCursor), round3(speechCursor + effDur)]);
    }

    const overlapToNext =
      i < transitionDurationsSec.length ? transitionDurationsSec[i] : 0;
    speechCursor += Math.max(0.2, effDur - overlapToNext);
  }

  // 3. Join all slides (concat or per-slide xfade + acrossfade)
  let videoOutLabel = 'v0';
  let audioOutLabel = 'a0';

  if (project.slides.length >= 2) {
    const hasAnyTransition = transitionDurationsSec.some((d) => d > 0);
    if (!hasAnyTransition) {
      const concatInputs = project.slides.map((_, i) => `[v${i}][a${i}]`).join('');
      filterParts.push(
        `${concatInputs}concat=n=${project.slides.length}:v=1:a=1[vcat][acat]`
      );
      videoOutLabel = 'vcat';
      audioOutLabel = 'acat';
    } else {
      let currentV = 'v0';
      let currentA = 'a0';
      let timelineCursor = slideDurationsSec[0];

      for (let i = 1; i < project.slides.length; i += 1) {
        const transDur = transitionDurationsSec[i - 1] ?? 0;
        const prevScene = project.slides[i - 1];
        const isLast = i === project.slides.length - 1;
        const nextV = isLast ? 'vcat' : `vx${i}`;
        const nextA = isLast ? 'acat' : `ax${i}`;

        if (transDur > 0 && prevScene.transition !== 'none') {
          const offset = Math.max(0.05, round3(timelineCursor - transDur));
          filterParts.push(
            `[${currentV}][v${i}]xfade=transition=${prevScene.transition}:duration=${round3(transDur)}:offset=${offset}[${nextV}]`
          );
          filterParts.push(
            `[${currentA}][a${i}]acrossfade=d=${round3(transDur)}:c1=tri:c2=tri[${nextA}]`
          );
          timelineCursor += Math.max(0.05, slideDurationsSec[i] - transDur);
        } else {
          filterParts.push(
            `[${currentV}][${currentA}][v${i}][a${i}]concat=n=2:v=1:a=1[${nextV}][${nextA}]`
          );
          timelineCursor += slideDurationsSec[i];
        }

        currentV = nextV;
        currentA = nextA;
      }

      videoOutLabel = 'vcat';
      audioOutLabel = 'acat';
    }
  }

  // 4. Mix continuous background audio track (with optional speech ducking & fade out)
  if (bgInputIdx !== null && project.backgroundAudio) {
    const bg = project.backgroundAudio;
    const bgVol = clampVolume(bg.volume, 0.25);
    const duckVol = clampVolume(bg.duckedVolume, bgVol);
    const safeTotalDur = Math.max(0.2, round3(totalDurationSec));

    const duckRatio = bgVol > 0.001 ? clampVolume(duckVol / bgVol, 1) : 1;
    const betweenExpr = speechIntervals
      .map(([start, end]) => `between(t,${round3(start)},${round3(end)})`)
      .join('+');
    const duckClause =
      speechIntervals.length > 0 && duckRatio < 0.995
        ? `,volume=${duckRatio.toFixed(3)}:enable='${betweenExpr}'`
        : '';

    const effectiveFadeOut =
      bg.fadeOutSec > 0 ? round3(Math.min(bg.fadeOutSec, safeTotalDur / 2)) : 0;
    const fadeStart = round3(Math.max(0, safeTotalDur - effectiveFadeOut));
    const fadeClause =
      effectiveFadeOut > 0 ? `,afade=t=out:st=${fadeStart}:d=${effectiveFadeOut}` : '';

    filterParts.push(
      `[${bgInputIdx}:a]atrim=duration=${safeTotalDur},asetpts=PTS-STARTPTS,` +
        `aformat=sample_rates=48000:channel_layouts=stereo,volume=${bgVol.toFixed(3)}${duckClause}${fadeClause}[abg]`
    );
    filterParts.push(
      `[${audioOutLabel}][abg]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]`
    );
    audioOutLabel = 'aout';
  }

  const filterComplex = filterParts.join(';');
  const outputFilename = buildTutoExportVideoFilename(project, opts.resolution);
  const virtualOutputPath = 'output.mp4';

  args.push(
    '-filter_complex',
    filterComplex,
    '-map',
    `[${videoOutLabel}]`,
    '-map',
    `[${audioOutLabel}]`,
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

  return {
    outputFilename,
    virtualOutputPath,
    dimensions,
    fps,
    totalDurationSec,
    inputs,
    slideInputs,
    videoInputs,
    voiceoverInputs,
    backgroundAudioInput,
    filterComplex,
    args,
    slideDurationsSec,
    transitionDurationsSec,
    hasTransparentCutouts,
  };
}
