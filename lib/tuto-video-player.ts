import {
  clampVideoLayerTrims,
  clampVolume,
  getEffectiveSlideDurationSec,
  getEffectiveSlideTransitionSec,
  getTutoProjectTotalDurationSec,
  type TutoBackgroundAudioTrack,
  type TutoSlideScene,
  type TutoVideoExtension,
  type TutoVideoMediaLayer,
  type TutoVideoProject,
} from './tuto-video';

export interface TutoSceneTimelineSpan {
  slideIndex: number;
  scene: TutoSlideScene;
  startSec: number;
  endSec: number;
  effectiveDurationSec: number;
  overlapToNextSec: number;
}

export interface TutoPlaybackPosition {
  slideIndex: number;
  scene: TutoSlideScene;
  localSlideTimeSec: number;
  effectiveDurationSec: number;
  timelineTimeSec: number;
  totalDurationSec: number;
  nextSlideIndex: number | null;
  videoTargetTimeSec: number | null;
}

export type HybridPlayerMode = 'closed' | 'window' | 'fullscreen';

export type HybridPlayerKeyAction =
  | { type: 'toggle-play' }
  | { type: 'prev-slide' }
  | { type: 'next-slide' }
  | { type: 'first-slide' }
  | { type: 'last-slide' }
  | { type: 'toggle-hud' }
  | { type: 'toggle-fullscreen' }
  | { type: 'toggle-mute' }
  | { type: 'exit' }
  | { type: 'none' };

const round3 = (value: number): number => Math.round(value * 1000) / 1000;

export function buildTutoSceneSpans(project: TutoVideoProject): TutoSceneTimelineSpan[] {
  if (project.slides.length === 0) return [];
  let cursor = 0;

  return project.slides.map((scene, slideIndex) => {
    const effectiveDurationSec = getEffectiveSlideDurationSec(scene);
    const overlapToNextSec =
      slideIndex < project.slides.length - 1
        ? getEffectiveSlideTransitionSec(scene, project.slides[slideIndex + 1])
        : 0;
    const startSec = round3(cursor);
    const endSec = round3(startSec + effectiveDurationSec);
    cursor += Math.max(0.2, effectiveDurationSec - overlapToNextSec);

    return {
      slideIndex,
      scene,
      startSec,
      endSec,
      effectiveDurationSec,
      overlapToNextSec,
    };
  });
}

export function resolveVideoLayerTargetTime(
  video: TutoVideoMediaLayer,
  localSlideTimeSec: number
): number {
  const { trimStartSec, trimEndSec, trimmedDurationSec } = clampVideoLayerTrims(video);
  const safeLocal = Number.isFinite(localSlideTimeSec) && localSlideTimeSec > 0 ? localSlideTimeSec : 0;

  if (trimmedDurationSec <= 0) {
    return trimStartSec;
  }

  const shouldLoop = video.syncMode === 'background-loop' || video.loop;
  if (shouldLoop) {
    const wrapped = safeLocal % trimmedDurationSec;
    return round3(Math.min(trimEndSec, trimStartSec + wrapped));
  }

  return round3(Math.min(trimEndSec, trimStartSec + safeLocal));
}

export function resolveTutoPlaybackAtTime(
  project: TutoVideoProject,
  requestedTimeSec: number
): TutoPlaybackPosition | null {
  const spans = buildTutoSceneSpans(project);
  if (spans.length === 0) return null;

  const totalDurationSec = getTutoProjectTotalDurationSec(project);
  const clampedGlobal = Number.isFinite(requestedTimeSec)
    ? Math.min(totalDurationSec, Math.max(0, requestedTimeSec))
    : 0;

  let activeSpan = spans[spans.length - 1];
  for (let i = 0; i < spans.length; i += 1) {
    const span = spans[i];
    const nextSpan = spans[i + 1];
    const handoffTime = nextSpan ? nextSpan.startSec : span.endSec;
    if (clampedGlobal < handoffTime || i === spans.length - 1) {
      activeSpan = span;
      break;
    }
  }

  const localSlideTimeSec = round3(
    Math.min(activeSpan.effectiveDurationSec, Math.max(0, clampedGlobal - activeSpan.startSec))
  );
  const nextSlideIndex =
    activeSpan.slideIndex + 1 < spans.length ? activeSpan.slideIndex + 1 : null;
  const videoTargetTimeSec =
    activeSpan.scene.media?.kind === 'video'
      ? resolveVideoLayerTargetTime(activeSpan.scene.media, localSlideTimeSec)
      : null;

  return {
    slideIndex: activeSpan.slideIndex,
    scene: activeSpan.scene,
    localSlideTimeSec,
    effectiveDurationSec: activeSpan.effectiveDurationSec,
    timelineTimeSec: round3(clampedGlobal),
    totalDurationSec,
    nextSlideIndex,
    videoTargetTimeSec,
  };
}

export function isSlideSpeechActive(scene: TutoSlideScene | null | undefined): boolean {
  if (!scene) return false;
  if (scene.voiceover && scene.voiceover.blobId.trim() && scene.voiceover.volume > 0.01) {
    return true;
  }
  if (
    scene.media?.kind === 'video' &&
    !scene.media.muted &&
    scene.media.hasAudio !== false &&
    scene.media.volume > 0.01
  ) {
    return true;
  }
  return false;
}

export function computeTutoBackgroundAudioGain(
  track: TutoBackgroundAudioTrack | null,
  speechActive: boolean,
  timelineTimeSec: number,
  totalDurationSec: number
): number {
  if (!track) return 0;
  const baseVol = clampVolume(track.volume, 0.25);
  const duckedVol = Math.min(baseVol, clampVolume(track.duckedVolume, baseVol));
  const targetVol = speechActive ? duckedVol : baseVol;

  if (totalDurationSec <= 0 || track.fadeOutSec <= 0) {
    return round3(targetVol);
  }

  const fadeOut = Math.min(track.fadeOutSec, totalDurationSec / 2);
  const fadeStart = totalDurationSec - fadeOut;
  if (timelineTimeSec <= fadeStart) {
    return round3(targetVol);
  }

  const remaining = Math.max(0, totalDurationSec - timelineTimeSec);
  const factor = fadeOut > 0 ? Math.min(1, remaining / fadeOut) : 1;
  return round3(targetVol * factor);
}

export function detectVideoFileExtension(file: { name?: string; type?: string }): TutoVideoExtension {
  const name = (file.name ?? '').trim().toLowerCase();
  if (name.endsWith('.webm')) return 'webm';
  if (name.endsWith('.mov')) return 'mov';
  if (name.endsWith('.mp4')) return 'mp4';

  const mime = (file.type ?? '').trim().toLowerCase();
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('quicktime')) return 'mov';
  return 'mp4';
}

export function mapHybridPlayerKeyAction(
  key: string,
  options: { mode: HybridPlayerMode; controlsHidden: boolean }
): HybridPlayerKeyAction {
  if (options.mode === 'closed') return { type: 'none' };

  switch (key) {
    case ' ':
    case 'Spacebar':
    case 'k':
    case 'K':
      return { type: 'toggle-play' };
    case 'ArrowLeft':
    case 'ArrowUp':
    case 'PageUp':
      return { type: 'prev-slide' };
    case 'ArrowRight':
    case 'ArrowDown':
    case 'PageDown':
      return { type: 'next-slide' };
    case 'Home':
      return { type: 'first-slide' };
    case 'End':
      return { type: 'last-slide' };
    case 'h':
    case 'H':
      return { type: 'toggle-hud' };
    case 'f':
    case 'F':
      return { type: 'toggle-fullscreen' };
    case 'm':
    case 'M':
      return { type: 'toggle-mute' };
    case 'Escape':
      if (options.controlsHidden) {
        return { type: 'toggle-hud' };
      }
      return { type: 'exit' };
    default:
      return { type: 'none' };
  }
}
