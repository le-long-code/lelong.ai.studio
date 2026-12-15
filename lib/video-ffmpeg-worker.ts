import {
  buildFfmpegExportPlan,
  type FfmpegExportPlan,
  type VideoProject,
} from './video-builder';
import { loadMediaBlob } from './video-builder-store';
import {
  calculateProjectMediaBytes,
  MOBILE_WASM_WARNING_BYTES,
} from './video-builder-timeline';

export type FfmpegExportPhase =
  | 'loading-clips'
  | 'normalizing'
  | 'muxing-audio'
  | 'finalizing';

export interface FfmpegWorkerProgress {
  phase: FfmpegExportPhase;
  percent: number;
  ratio: number;
  detail?: string;
}

export type MobileWasmWarningReason = 'size-exceeds-250mb' | 'mobile-1080p';

export interface MobileWasmGuardrail {
  shouldWarn: boolean;
  totalMediaBytes: number;
  isMobileDevice: boolean;
  isHighResolution: boolean;
  reasons: MobileWasmWarningReason[];
}

export interface FfmpegPlanHandoff {
  plan: FfmpegExportPlan;
  clipInputs: Array<{ filename: string; blobId: string }>;
  audioInput: { filename: string; blobId: string } | null;
}

export interface FfmpegExportResult {
  blob: Blob;
  filename: string;
  mode: FfmpegExportPlan['mode'];
  durationSec: number;
  sizeBytes: number;
  warnings: MobileWasmGuardrail;
}

export type FfmpegWorkerProtocolMessage =
  | { type: 'phase'; phase: FfmpegExportPhase }
  | { type: 'progress'; phase: FfmpegExportPhase; percent: number; ratio: number }
  | { type: 'log'; message: string }
  | { type: 'complete'; filename: string; sizeBytes: number }
  | { type: 'aborted' }
  | { type: 'error'; message: string };

export interface ExportWithFfmpegOptions {
  project: VideoProject;
  signal?: AbortSignal;
  forceReencode?: boolean;
  targetFps?: number;
  coreBaseUrl?: string;
  loadBlob?: (blobId: string) => Promise<Blob | null>;
  onProgress?: (progress: FfmpegWorkerProgress) => void;
  onLog?: (message: string) => void;
}

const MOBILE_UA_REGEX = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
const clamp01 = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

export function isMobileUserAgent(userAgent?: string): boolean {
  const ua = userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  return MOBILE_UA_REGEX.test(ua);
}

export function evaluateMobileWasmGuardrails(
  project: VideoProject,
  mobileOverride?: string | boolean
): MobileWasmGuardrail {
  const totalMediaBytes = calculateProjectMediaBytes(project);
  const isMobileDevice =
    typeof mobileOverride === 'boolean' ? mobileOverride : isMobileUserAgent(mobileOverride);
  const isHighResolution = project.resolution === '1080p';
  const reasons: MobileWasmWarningReason[] = [];

  if (totalMediaBytes > MOBILE_WASM_WARNING_BYTES) reasons.push('size-exceeds-250mb');
  if (isMobileDevice && isHighResolution) reasons.push('mobile-1080p');

  return {
    shouldWarn: reasons.length > 0,
    totalMediaBytes,
    isMobileDevice,
    isHighResolution,
    reasons,
  };
}

export function createFfmpegPlanHandoff(
  project: VideoProject,
  options: { forceReencode?: boolean; targetFps?: number } = {}
): FfmpegPlanHandoff {
  const plan = buildFfmpegExportPlan(project, options);
  const clipInputs = project.clips.map((clip, idx) => ({
    filename: plan.inputFiles[idx] ?? `clip_${idx}.mp4`,
    blobId: clip.blobId,
  }));
  const audioFilename = plan.inputFiles[project.clips.length];
  const audioInput =
    project.audioTrack && audioFilename && plan.mode === 'normalized-encode'
      ? { filename: audioFilename, blobId: project.audioTrack.blobId }
      : null;

  return { plan, clipInputs, audioInput };
}

export function mapFfmpegProgressToExport(params: {
  rawProgress: number;
  phase: FfmpegExportPhase;
  mode: FfmpegExportPlan['mode'];
  hasAudioOverlay: boolean;
}): FfmpegWorkerProgress {
  const ratio = clamp01(params.rawProgress);
  const [start, end] =
    params.phase === 'loading-clips'
      ? [0, 20]
      : params.phase === 'normalizing'
        ? params.hasAudioOverlay && params.mode === 'normalized-encode'
          ? [20, 74]
          : [20, 90]
        : params.phase === 'muxing-audio'
          ? [74, 92]
          : [92, 100];

  const percent = Math.round(start + (end - start) * ratio);
  return { phase: params.phase, percent: Math.min(100, Math.max(0, percent)), ratio };
}

export function inferFfmpegPhaseFromLog(
  message: string,
  plan: FfmpegExportPlan,
  currentPhase: FfmpegExportPhase
): FfmpegExportPhase {
  const lower = message.toLowerCase();
  if (
    lower.includes('muxing overhead') ||
    lower.includes('starting second pass: moving the moov atom')
  ) {
    return 'finalizing';
  }
  if (
    currentPhase === 'normalizing' &&
    plan.mode === 'normalized-encode' &&
    plan.inputFiles.some((f) => f.startsWith('audio_overlay.')) &&
    (lower.includes('amix') || lower.includes('aoverlay') || lower.includes('audio_overlay'))
  ) {
    return 'muxing-audio';
  }
  return currentPhase;
}

export function formatWorkerProtocolMessage(msg: FfmpegWorkerProtocolMessage): string {
  return JSON.stringify(msg);
}

function createAbortError(): Error {
  return typeof DOMException !== 'undefined'
    ? new DOMException('Export aborted by user', 'AbortError')
    : Object.assign(new Error('Export aborted by user'), { name: 'AbortError' });
}

export function isAbortError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === 'object' &&
      (('name' in error && (error as { name?: string }).name === 'AbortError') ||
        ('message' in error && String((error as { message?: string }).message).includes('terminated')))
  );
}

export async function exportProjectWithFfmpegWorker(
  options: ExportWithFfmpegOptions
): Promise<FfmpegExportResult> {
  const {
    project,
    signal,
    forceReencode = false,
    targetFps,
    coreBaseUrl,
    loadBlob = loadMediaBlob,
    onProgress,
    onLog,
  } = options;

  if (signal?.aborted) throw createAbortError();
  const warnings = evaluateMobileWasmGuardrails(project);
  const handoff = createFfmpegPlanHandoff(project, { forceReencode, targetFps });
  const hasAudioOverlay = Boolean(handoff.audioInput);

  const { FFmpeg } = await import('@ffmpeg/ffmpeg');
  if (signal?.aborted) throw createAbortError();

  const ffmpeg = new FFmpeg();
  let activePhase: FfmpegExportPhase = 'loading-clips';
  let lastLogLine = '';
  const writtenFiles: string[] = [];

  const emit = (phase: FfmpegExportPhase, rawProgress: number, detail?: string) => {
    const mapped = mapFfmpegProgressToExport({
      rawProgress,
      phase,
      mode: handoff.plan.mode,
      hasAudioOverlay,
    });
    onProgress?.({ ...mapped, detail });
  };

  const handleAbort = () => {
    ffmpeg.terminate();
  };
  signal?.addEventListener('abort', handleAbort, { once: true });

  ffmpeg.on('log', ({ message }) => {
    if (message.trim()) lastLogLine = message.trim();
    onLog?.(message);
    activePhase = inferFfmpegPhaseFromLog(message, handoff.plan, activePhase);
  });

  ffmpeg.on('progress', ({ progress }) => {
    if (activePhase === 'loading-clips') activePhase = 'normalizing';
    emit(activePhase, progress);
  });

  try {
    emit('loading-clips', 0.05);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const base = (coreBaseUrl ?? `${origin}/api/ffmpeg`).replace(/\/+$/, '');
    await ffmpeg.load(
      {
        classWorkerURL: `${base}/worker.js`,
        coreURL: `${base}/ffmpeg-core.js`,
        wasmURL: `${base}/ffmpeg-core.wasm`,
      },
      { signal }
    );

    const totalInputs = handoff.clipInputs.length + (handoff.audioInput ? 1 : 0);
    let loadedInputs = 0;

    for (const item of handoff.clipInputs) {
      if (signal?.aborted) throw createAbortError();
      const blob = await loadBlob(item.blobId);
      if (!blob) throw new Error(`Missing clip media blob (${item.blobId}) in IndexedDB.`);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      await ffmpeg.writeFile(item.filename, bytes, { signal });
      writtenFiles.push(item.filename);
      loadedInputs += 1;
      emit('loading-clips', loadedInputs / Math.max(1, totalInputs), item.filename);
    }

    if (handoff.audioInput) {
      if (signal?.aborted) throw createAbortError();
      const audioBlob = await loadBlob(handoff.audioInput.blobId);
      if (!audioBlob) throw new Error(`Missing audio overlay blob (${handoff.audioInput.blobId}).`);
      const audioBytes = new Uint8Array(await audioBlob.arrayBuffer());
      await ffmpeg.writeFile(handoff.audioInput.filename, audioBytes, { signal });
      writtenFiles.push(handoff.audioInput.filename);
      loadedInputs += 1;
      emit('loading-clips', loadedInputs / Math.max(1, totalInputs), handoff.audioInput.filename);
    }

    if (handoff.plan.concatManifest) {
      await ffmpeg.writeFile('concat.txt', handoff.plan.concatManifest, { signal });
      writtenFiles.push('concat.txt');
    }

    activePhase = 'normalizing';
    emit('normalizing', 0);

    const exitCode = await ffmpeg.exec(handoff.plan.args, -1, { signal });
    if (signal?.aborted) throw createAbortError();
    if (exitCode !== 0) {
      throw new Error(
        `FFmpeg exited with code ${exitCode}${lastLogLine ? `: ${lastLogLine}` : ''}`
      );
    }

    activePhase = 'finalizing';
    emit('finalizing', 0.35, handoff.plan.outputFilename);

    const rawOutput = await ffmpeg.readFile(handoff.plan.outputFilename, 'binary', { signal });
    const outputBytes =
      rawOutput instanceof Uint8Array
        ? new Uint8Array(rawOutput)
        : new TextEncoder().encode(rawOutput);
    writtenFiles.push(handoff.plan.outputFilename);

    const blob = new Blob([outputBytes], { type: 'video/mp4' });
    emit('finalizing', 1, handoff.plan.outputFilename);

    return {
      blob,
      filename: handoff.plan.outputFilename,
      mode: handoff.plan.mode,
      durationSec: handoff.plan.estimatedDurationSec,
      sizeBytes: blob.size,
      warnings,
    };
  } catch (error) {
    if (signal?.aborted || isAbortError(error)) throw createAbortError();
    if (error instanceof Error) throw error;
    throw new Error(typeof error === 'string' && error.trim() ? error : 'FFmpeg worker error');
  } finally {
    signal?.removeEventListener('abort', handleAbort);
    for (const file of writtenFiles) {
      await ffmpeg.deleteFile(file).catch(() => {});
    }
    ffmpeg.terminate();
  }
}
