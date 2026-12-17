import type { Locale } from './i18n';
import {
  isSafeSlideImageSrc,
  isValidQrUrl,
  SLIDE_THEMES,
  type LinkedInDeck,
  type LinkedInSlide,
  type SlideImageFit,
  type SlideLayoutType,
  type SlideThemeId,
} from './linkedin-slides';
import {
  clampClipTrims,
  formatChapterTimestamp,
  getTargetDimensions,
  VIDEO_ASPECT_SPECS,
  type AspectRatioPreset,
  type ExportResolution,
  type VideoDimensions,
  type YouTubeChapter,
} from './video-builder';

export type TutoVideoAspectRatio = AspectRatioPreset;
export type TutoVideoResolution = ExportResolution;
export type TutoVideoSyncMode = 'match-video' | 'clip-to-slide' | 'background-loop';
export type TutoSlideTransitionType = 'none' | 'fade' | 'slideleft' | 'wipeleft';
export type TutoAudioExtension = 'mp3' | 'wav' | 'm4a' | 'ogg' | 'webm';
export type TutoVideoExtension = 'mp4' | 'webm' | 'mov';
export type TutoCaptionFormat = 'srt' | 'vtt';
export type TutoCaptionTextSource = 'speaker-notes' | 'notes-or-slide';

export interface TutoCaptionCue {
  index: number;
  slideIndex: number;
  slideId: string;
  startSec: number;
  endSec: number;
  startTimestampSrt: string;
  endTimestampSrt: string;
  startTimestampVtt: string;
  endTimestampVtt: string;
  text: string;
}

export interface TutoCaptionOptions {
  transitionsEnabled?: boolean;
  source?: TutoCaptionTextSource;
  maxCharsPerLine?: number;
  maxLinesPerCue?: number;
}

export interface TutoSlideImageLayer {
  kind: 'image';
  src: string;
  alt: string;
  fit: SlideImageFit;
  caption?: string;
}

export interface TutoSlideQrLayer {
  kind: 'qr';
  url: string;
  label?: string;
}

export interface TutoVideoMediaLayer {
  kind: 'video';
  blobId: string;
  label: string;
  sourceDurationSec: number;
  trimStartSec: number;
  trimEndSec: number;
  syncMode: TutoVideoSyncMode;
  fit: SlideImageFit;
  volume: number;
  muted: boolean;
  loop: boolean;
  width?: number;
  height?: number;
  hasAudio?: boolean;
  fileExtension?: TutoVideoExtension;
  thumbnailDataUrl?: string;
  caption?: string;
}

export type TutoSlideMedia =
  | { kind: 'none' }
  | TutoSlideImageLayer
  | TutoSlideQrLayer
  | TutoVideoMediaLayer;

export interface TutoSlideVoiceover {
  blobId: string;
  label: string;
  durationSec: number;
  volume: number;
  fileExtension?: TutoAudioExtension;
}

export interface TutoBackgroundAudioTrack {
  blobId: string;
  label: string;
  durationSec: number;
  volume: number;
  duckedVolume: number;
  fadeOutSec: number;
  loop: boolean;
  fileExtension?: TutoAudioExtension;
}

export interface TutoSlideScene {
  id: string;
  layout: SlideLayoutType;
  eyebrow: string;
  headline: string;
  body: string;
  items: string[];
  metricValue: string;
  metricLabel: string;
  leftTitle: string;
  leftItems: string[];
  rightTitle: string;
  rightItems: string[];
  codeSnippet: string;
  codeCaption: string;
  ctaLabel: string;
  chapterTitle?: string;
  durationSec: number;
  transition: TutoSlideTransitionType;
  transitionDurationSec: number;
  media?: TutoSlideMedia;
  voiceover?: TutoSlideVoiceover | null;
  speakerNotes?: string;
}

export interface TutoVideoProject {
  id: string;
  title: string;
  description: string;
  tags: string[];
  aspectRatio: TutoVideoAspectRatio;
  resolution: TutoVideoResolution;
  themeId: SlideThemeId;
  authorName: string;
  authorHandle: string;
  authorRole: string;
  showSlideNumbers: boolean;
  defaultSlideDurationSec: number;
  defaultTransition: TutoSlideTransitionType;
  defaultTransitionDurationSec: number;
  slides: TutoSlideScene[];
  backgroundAudio: TutoBackgroundAudioTrack | null;
  updatedAt: string;
}

export interface TutoVideoBundleV1 {
  schemaVersion: 1;
  exportedAt: string;
  project: TutoVideoProject;
}

export interface TutoVideoSlotRect {
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius: number;
}

export const MIN_SLIDE_DURATION_SEC = 1;
export const MAX_SLIDE_DURATION_SEC = 300;
export const DEFAULT_SLIDE_DURATION_SEC = 6;
export const MIN_VIDEO_TRIM_DURATION_SEC = 0.2;
export const MAX_TRANSITION_DURATION_SEC = 1.5;
export const DEFAULT_TRANSITION_DURATION_SEC = 0.4;
export const MAX_TUTO_SLIDES = 40;

export const TUTO_VIDEO_ASPECT_SPECS = VIDEO_ASPECT_SPECS;

const VALID_ASPECT_RATIOS = new Set<TutoVideoAspectRatio>(['16:9', '9:16']);
const VALID_RESOLUTIONS = new Set<TutoVideoResolution>(['720p', '1080p']);
const VALID_SYNC_MODES = new Set<TutoVideoSyncMode>([
  'match-video',
  'clip-to-slide',
  'background-loop',
]);
const VALID_TRANSITIONS = new Set<TutoSlideTransitionType>([
  'none',
  'fade',
  'slideleft',
  'wipeleft',
]);
const VALID_THEMES = new Set<SlideThemeId>(Object.keys(SLIDE_THEMES) as SlideThemeId[]);
const VALID_LAYOUTS = new Set<SlideLayoutType>([
  'cover',
  'points',
  'steps',
  'metric',
  'comparison',
  'code',
  'visual',
  'cta',
]);
const VALID_VIDEO_EXTS = new Set<TutoVideoExtension>(['mp4', 'webm', 'mov']);
const VALID_AUDIO_EXTS = new Set<TutoAudioExtension>(['mp3', 'wav', 'm4a', 'ogg', 'webm']);

const roundSec = (value: number): number => Math.round(value * 1000) / 1000;
const roundEven = (value: number): number => Math.max(2, Math.round(value / 2) * 2);

function clampNumber(value: number, min: number, max: number, fallback = min): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function createTutoSceneId(prefix = 'tscene'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

export function createTutoProjectId(prefix = 'tuto'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}-${Date.now().toString(36).slice(-4)}`;
}

export function getTutoVideoTargetDimensions(
  aspectRatio: TutoVideoAspectRatio,
  resolution: TutoVideoResolution
): VideoDimensions {
  return getTargetDimensions(aspectRatio, resolution);
}

export function clampSlideDurationSec(durationSec: number): number {
  return roundSec(
    clampNumber(
      durationSec,
      MIN_SLIDE_DURATION_SEC,
      MAX_SLIDE_DURATION_SEC,
      DEFAULT_SLIDE_DURATION_SEC
    )
  );
}

export function clampTransitionDurationSec(durationSec: number): number {
  return roundSec(
    clampNumber(
      durationSec,
      0,
      MAX_TRANSITION_DURATION_SEC,
      DEFAULT_TRANSITION_DURATION_SEC
    )
  );
}

export function clampVolume(volume: number, fallback = 1): number {
  return roundSec(clampNumber(volume, 0, 1, fallback));
}

export function clampVideoLayerTrims(
  video: Pick<TutoVideoMediaLayer, 'sourceDurationSec' | 'trimStartSec' | 'trimEndSec'>
): {
  trimStartSec: number;
  trimEndSec: number;
  trimmedDurationSec: number;
} {
  const safeSourceDur =
    Number.isFinite(video.sourceDurationSec) && video.sourceDurationSec > 0
      ? video.sourceDurationSec
      : 0;
  if (safeSourceDur === 0) {
    return { trimStartSec: 0, trimEndSec: 0, trimmedDurationSec: 0 };
  }
  const { trimStart, trimEnd } = clampClipTrims(
    safeSourceDur,
    video.trimStartSec,
    video.trimEndSec,
    MIN_VIDEO_TRIM_DURATION_SEC
  );
  return {
    trimStartSec: trimStart,
    trimEndSec: trimEnd,
    trimmedDurationSec: roundSec(Math.max(0, trimEnd - trimStart)),
  };
}

export function getEffectiveVideoTrimDurationSec(video: TutoVideoMediaLayer): number {
  return clampVideoLayerTrims(video).trimmedDurationSec;
}

export function getEffectiveSlideDurationSec(scene: TutoSlideScene): number {
  const baseDuration = clampSlideDurationSec(scene.durationSec);
  if (scene.media?.kind === 'video') {
    if (scene.media.syncMode === 'match-video') {
      const trimmedDur = getEffectiveVideoTrimDurationSec(scene.media);
      if (trimmedDur > 0) {
        return clampSlideDurationSec(trimmedDur);
      }
    }
  }
  return baseDuration;
}

export function getEffectiveSlideTransitionSec(
  prevScene: TutoSlideScene,
  nextScene: TutoSlideScene
): number {
  if (prevScene.transition === 'none') return 0;
  const requested = clampTransitionDurationSec(prevScene.transitionDurationSec);
  if (requested <= 0) return 0;
  const prevDur = getEffectiveSlideDurationSec(prevScene);
  const nextDur = getEffectiveSlideDurationSec(nextScene);
  const maxSafe = Math.min(prevDur, nextDur) * 0.4;
  return roundSec(Math.min(requested, maxSafe));
}

export function getTutoProjectTotalDurationSec(project: TutoVideoProject): number {
  if (project.slides.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < project.slides.length; i += 1) {
    total += getEffectiveSlideDurationSec(project.slides[i]);
    if (i < project.slides.length - 1) {
      total -= getEffectiveSlideTransitionSec(project.slides[i], project.slides[i + 1]);
    }
  }
  return roundSec(Math.max(0, total));
}

export function computeTutoVideoSlotRect(params: {
  width: number;
  height: number;
  layout: SlideLayoutType;
  syncMode: TutoVideoSyncMode;
}): TutoVideoSlotRect {
  const W = Math.max(2, roundEven(params.width));
  const H = Math.max(2, roundEven(params.height));

  if (params.syncMode === 'background-loop') {
    return { x: 0, y: 0, width: W, height: H, borderRadius: 0 };
  }

  const isLandscape = W >= H;
  if (isLandscape) {
    // 16:9 widescreen: place video cleanly in right-hand column for visual/points/steps/code,
    // or centered lower theater frame for cover/metric/cta.
    if (params.layout === 'visual' || params.layout === 'points' || params.layout === 'steps') {
      const x = roundEven(W * 0.44);
      const y = roundEven(H * 0.16);
      const slotW = roundEven(W * 0.50);
      const slotH = roundEven(H * 0.68);
      return { x, y, width: slotW, height: slotH, borderRadius: Math.round(H * 0.02) };
    }
    const slotW = roundEven(W * 0.62);
    const slotH = roundEven(H * 0.48);
    const x = roundEven((W - slotW) / 2);
    const y = roundEven(H * 0.36);
    return { x, y, width: slotW, height: slotH, borderRadius: Math.round(H * 0.02) };
  }

  // 9:16 vertical Shorts: upper half holds eyebrow/headline, lower half holds crisp video frame
  const slotW = roundEven(W * 0.86);
  const slotH = roundEven(H * 0.42);
  const x = roundEven((W - slotW) / 2);
  const y = roundEven(H * 0.42);
  return { x, y, width: slotW, height: slotH, borderRadius: Math.round(W * 0.025) };
}

export function generateTutoYouTubeChapters(project: TutoVideoProject): YouTubeChapter[] {
  let cursor = 0;
  return project.slides.map((scene, index) => {
    const startSec = roundSec(cursor);
    const label =
      scene.chapterTitle?.trim() ||
      scene.headline.trim() ||
      scene.eyebrow.trim() ||
      (index === 0 ? 'Intro' : `Slide ${index + 1}`);
    const effDur = getEffectiveSlideDurationSec(scene);
    const overlap =
      index < project.slides.length - 1
        ? getEffectiveSlideTransitionSec(scene, project.slides[index + 1])
        : 0;
    cursor += Math.max(0.2, effDur - overlap);
    return {
      index,
      seconds: startSec,
      timestamp: formatChapterTimestamp(startSec),
      label,
    };
  });
}

export function formatTutoYouTubeMetadataText(project: TutoVideoProject): string {
  const title = project.title.trim() || 'Untitled Tutorial Video';
  const chapters = generateTutoYouTubeChapters(project);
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

function formatCaptionTimestamp(seconds: number, decimalSeparator: ',' | '.'): string {
  const safeMs = Math.max(0, Math.round((Number.isFinite(seconds) ? seconds : 0) * 1000));
  const ms = safeMs % 1000;
  const totalSec = Math.floor(safeMs / 1000);
  const secs = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mins = totalMin % 60;
  const hrs = Math.floor(totalSec / 3600);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const pad3 = (n: number) => String(n).padStart(3, '0');
  return `${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}${decimalSeparator}${pad3(ms)}`;
}

export function formatSrtTimestamp(seconds: number): string {
  return formatCaptionTimestamp(seconds, ',');
}

export function formatVttTimestamp(seconds: number): string {
  return formatCaptionTimestamp(seconds, '.');
}

function sanitizeCaptionRawText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/-->/g, '→')
    .trim();
}

function wrapCaptionLines(text: string, maxCharsPerLine: number, maxLinesPerCue: number): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  const words = normalized.split(' ');
  const chunks: string[] = [];
  const maxBlockChars = Math.max(20, maxCharsPerLine * maxLinesPerCue);

  let currentWords: string[] = [];
  let currentLen = 0;

  const flushBlock = (blockWords: string[]) => {
    if (blockWords.length === 0) return;
    const lines: string[] = [];
    let line = '';
    for (const w of blockWords) {
      if (!line) {
        line = w;
      } else if (line.length + 1 + w.length <= maxCharsPerLine || lines.length + 1 >= maxLinesPerCue) {
        line = `${line} ${w}`;
      } else {
        lines.push(line);
        line = w;
      }
    }
    if (line) lines.push(line);
    chunks.push(lines.join('\n'));
  };

  for (const word of words) {
    const nextLen = currentLen === 0 ? word.length : currentLen + 1 + word.length;
    if (nextLen > maxBlockChars && currentWords.length > 0) {
      flushBlock(currentWords);
      currentWords = [word];
      currentLen = word.length;
    } else {
      currentWords.push(word);
      currentLen = nextLen;
    }
  }
  flushBlock(currentWords);
  return chunks;
}

function splitSlideCaptionSegments(
  rawText: string,
  maxCharsPerLine: number,
  maxLinesPerCue: number
): string[] {
  const cleaned = sanitizeCaptionRawText(rawText);
  if (!cleaned) return [];

  const maxBlockChars = Math.max(20, maxCharsPerLine * maxLinesPerCue);
  const paragraphs = cleaned
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const segments: string[] = [];
  for (const para of paragraphs) {
    const explicitLines = para
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (
      explicitLines.length <= maxLinesPerCue &&
      explicitLines.every((l) => l.length <= maxCharsPerLine) &&
      para.length <= maxBlockChars
    ) {
      segments.push(explicitLines.join('\n'));
      continue;
    }

    const sentences = para
      .replace(/\n+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    let pendingSentence = '';
    for (const sentence of sentences) {
      const candidate = pendingSentence ? `${pendingSentence} ${sentence}` : sentence;
      if (candidate.length <= maxBlockChars) {
        pendingSentence = candidate;
      } else {
        if (pendingSentence) {
          segments.push(...wrapCaptionLines(pendingSentence, maxCharsPerLine, maxLinesPerCue));
        }
        if (sentence.length <= maxBlockChars) {
          pendingSentence = sentence;
        } else {
          segments.push(...wrapCaptionLines(sentence, maxCharsPerLine, maxLinesPerCue));
          pendingSentence = '';
        }
      }
    }
    if (pendingSentence) {
      segments.push(...wrapCaptionLines(pendingSentence, maxCharsPerLine, maxLinesPerCue));
    }
  }

  return segments.filter(Boolean);
}

function resolveSlideCaptionSourceText(
  scene: TutoSlideScene,
  source: TutoCaptionTextSource
): string {
  const notes = scene.speakerNotes?.trim() ?? '';
  if (notes) return notes;
  if (source !== 'notes-or-slide') return '';

  const parts: string[] = [];
  const headline = scene.headline.trim();
  const body = scene.body.trim();
  if (headline) parts.push(headline);
  if (body && body !== headline) parts.push(body);
  if (parts.length === 0 && scene.items.length > 0) {
    parts.push(scene.items.slice(0, 4).join('. '));
  }
  if (parts.length === 0 && scene.codeCaption.trim()) {
    parts.push(scene.codeCaption.trim());
  }
  if (parts.length === 0 && scene.ctaLabel.trim()) {
    parts.push(scene.ctaLabel.trim());
  }
  return parts.join('\n\n');
}

export function buildTutoCaptionCues(
  project: TutoVideoProject,
  options: TutoCaptionOptions = {}
): TutoCaptionCue[] {
  if (project.slides.length === 0) return [];
  const transitionsEnabled = options.transitionsEnabled !== false;
  const source: TutoCaptionTextSource = options.source ?? 'speaker-notes';
  const maxCharsPerLine = Math.max(20, Math.min(80, Math.round(options.maxCharsPerLine ?? 42)));
  const maxLinesPerCue = Math.max(1, Math.min(4, Math.round(options.maxLinesPerCue ?? 2)));

  const cues: TutoCaptionCue[] = [];
  let cursor = 0;

  for (let slideIndex = 0; slideIndex < project.slides.length; slideIndex += 1) {
    const scene = project.slides[slideIndex];
    const startSec = roundSec(cursor);
    const effDur = getEffectiveSlideDurationSec(scene);
    const overlap =
      transitionsEnabled && slideIndex < project.slides.length - 1
        ? getEffectiveSlideTransitionSec(scene, project.slides[slideIndex + 1])
        : 0;
    const stepDur = Math.max(0.2, effDur - overlap);
    const windowEndSec =
      slideIndex < project.slides.length - 1
        ? roundSec(startSec + stepDur)
        : roundSec(startSec + effDur);
    cursor += stepDur;

    const rawText = resolveSlideCaptionSourceText(scene, source);
    if (!rawText) continue;

    const segments = splitSlideCaptionSegments(rawText, maxCharsPerLine, maxLinesPerCue);
    if (segments.length === 0) continue;

    const totalWindowSec = Math.max(0.2, roundSec(windowEndSec - startSec));
    const weights = segments.map((seg) => Math.max(1, seg.replace(/\s+/g, ' ').length));
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);

    let subStart = startSec;
    for (let j = 0; j < segments.length; j += 1) {
      const isLastSeg = j === segments.length - 1;
      const sliceDur = (totalWindowSec * weights[j]) / Math.max(1, totalWeight);
      const subEnd = isLastSeg
        ? windowEndSec
        : roundSec(Math.min(windowEndSec, subStart + Math.max(0.25, sliceDur)));
      if (Math.round(subEnd * 1000) <= Math.round(subStart * 1000)) {
        continue;
      }

      const index = cues.length + 1;
      cues.push({
        index,
        slideIndex,
        slideId: scene.id,
        startSec: roundSec(subStart),
        endSec: roundSec(subEnd),
        startTimestampSrt: formatSrtTimestamp(subStart),
        endTimestampSrt: formatSrtTimestamp(subEnd),
        startTimestampVtt: formatVttTimestamp(subStart),
        endTimestampVtt: formatVttTimestamp(subEnd),
        text: segments[j],
      });
      subStart = subEnd;
    }
  }

  return cues;
}

export function generateTutoSrt(
  project: TutoVideoProject,
  options: TutoCaptionOptions = {}
): string {
  const cues = buildTutoCaptionCues(project, options);
  if (cues.length === 0) return '';
  return (
    cues
      .map(
        (cue) =>
          `${cue.index}\n${cue.startTimestampSrt} --> ${cue.endTimestampSrt}\n${cue.text}`
      )
      .join('\n\n') + '\n'
  );
}

export function generateTutoVtt(
  project: TutoVideoProject,
  options: TutoCaptionOptions = {}
): string {
  const cues = buildTutoCaptionCues(project, options);
  if (cues.length === 0) return 'WEBVTT\n';
  const body = cues
    .map((cue) => `${cue.startTimestampVtt} --> ${cue.endTimestampVtt}\n${cue.text}`)
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

export function buildTutoCaptionFilename(
  project: Pick<TutoVideoProject, 'title'>,
  format: TutoCaptionFormat,
  locale?: Locale
): string {
  const slug = project.title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');
  const base = slug || 'tuto-video';
  const suffix = locale ? `.${locale}` : '';
  return `${base}${suffix}.${format}`;
}

export function reorderTutoSlides(
  slides: readonly TutoSlideScene[],
  fromIndex: number,
  toIndex: number
): TutoSlideScene[] {
  if (
    fromIndex < 0 ||
    fromIndex >= slides.length ||
    toIndex < 0 ||
    toIndex >= slides.length ||
    fromIndex === toIndex
  ) {
    return [...slides];
  }
  const next = [...slides];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function duplicateTutoSlideAt(
  slides: readonly TutoSlideScene[],
  index: number
): { slides: TutoSlideScene[]; insertedIndex: number } {
  if (index < 0 || index >= slides.length) {
    return { slides: [...slides], insertedIndex: index };
  }
  const source = slides[index];
  const clone: TutoSlideScene = {
    ...source,
    id: createTutoSceneId(),
    items: [...source.items],
    leftItems: [...source.leftItems],
    rightItems: [...source.rightItems],
    media: source.media ? { ...source.media } : undefined,
    voiceover: source.voiceover ? { ...source.voiceover } : null,
  };
  const next = [...slides];
  next.splice(index + 1, 0, clone);
  return { slides: next, insertedIndex: index + 1 };
}

export function createBlankTutoSlide(
  layout: SlideLayoutType = 'points',
  locale: Locale = 'en'
): TutoSlideScene {
  const isFr = locale === 'fr';
  const base: Omit<TutoSlideScene, 'layout' | 'eyebrow' | 'headline' | 'body' | 'items'> = {
    id: createTutoSceneId(),
    metricValue: '',
    metricLabel: '',
    leftTitle: '',
    leftItems: [],
    rightTitle: '',
    rightItems: [],
    codeSnippet: '',
    codeCaption: '',
    ctaLabel: '',
    durationSec: DEFAULT_SLIDE_DURATION_SEC,
    transition: 'fade',
    transitionDurationSec: DEFAULT_TRANSITION_DURATION_SEC,
    media: { kind: 'none' },
    voiceover: null,
  };

  switch (layout) {
    case 'cover':
      return {
        ...base,
        layout: 'cover',
        eyebrow: isFr ? 'Tutoriel Vidéo · Intro' : 'Video Tutorial · Intro',
        headline: isFr
          ? 'Construire un workflow complet étape par étape'
          : 'Build a Complete Workflow Step by Step',
        body: isFr
          ? 'Présentation claire du problème, de l’architecture et de la démo.'
          : 'Clear walkthrough of the architecture, implementation, and live demo.',
        items: [],
        ctaLabel: isFr ? 'Chapitre 01 →' : 'Chapter 01 →',
        durationSec: 5,
      };
    case 'steps':
      return {
        ...base,
        layout: 'steps',
        eyebrow: isFr ? 'Plan d’action' : 'Implementation Steps',
        headline: isFr ? '3 étapes clés pour démarrer' : '3 steps to get running cleanly',
        body: '',
        items: isFr
          ? [
              'Modéliser les données pures et les bornes',
              'Assembler les médias localement sans serveur',
              'Exporter la vidéo finale avec chapitres YouTube',
            ]
          : [
              'Model pure timeline rules and bounds',
              'Compose slides and clips locally in the browser',
              'Export YouTube-ready MP4 with auto chapters',
            ],
      };
    case 'code':
      return {
        ...base,
        layout: 'code',
        eyebrow: isFr ? 'Extrait Technique' : 'Code Walkthrough',
        headline: isFr ? 'Contrat déterministe de scène' : 'Deterministic scene contract',
        body: isFr
          ? 'Montrez le code essentiel pendant la narration.'
          : 'Highlight the core snippet while explaining the execution flow.',
        items: [],
        codeSnippet:
          'const totalSec = getTutoProjectTotalDurationSec(project);\nconst chapters = generateTutoYouTubeChapters(project);',
        codeCaption: isFr
          ? 'Calcul pur testable indépendamment du rendu.'
          : 'Pure calculation tested independently of browser UI.',
      };
    case 'visual':
      return {
        ...base,
        layout: 'visual',
        eyebrow: isFr ? 'Démo & Visuel' : 'Live Demo & Visual',
        headline: isFr
          ? 'Démonstration vidéo intégrée dans la diapositive'
          : 'Embedded video demo inside the tutorial slide',
        body: isFr
          ? 'Attachez une capture d’écran, un QR code ou un clip vidéo découpé.'
          : 'Attach a screenshot, QR code, or trimmed screen-recording clip.',
        items: [],
        media: {
          kind: 'image',
          src: '/images/projects/servant-ai-studio-live.png',
          alt: isFr ? 'Aperçu AI Studio' : 'AI Studio live preview',
          fit: 'contain',
          caption: isFr
            ? 'Remplacez par votre capture ou clip vidéo.'
            : 'Replace with your own screenshot or trimmed video clip.',
        },
      };
    case 'metric':
      return {
        ...base,
        layout: 'metric',
        eyebrow: isFr ? 'Indicateur Clé' : 'Key Benchmark',
        headline: isFr ? 'Traitement 100 % local navigateur' : '100% browser-local rendering',
        body: isFr
          ? 'Aucun téléversement vidéo requis grâce à Canvas et FFmpeg WASM.'
          : 'Zero server video uploads using HTML5 Canvas and FFmpeg WASM.',
        items: [],
        metricValue: '1080p',
        metricLabel: isFr ? 'Export MP4 H.264 + Chapitres' : 'MP4 H.264 Export + Chapters',
      };
    case 'comparison':
      return {
        ...base,
        layout: 'comparison',
        eyebrow: isFr ? 'Comparatif' : 'Side-by-Side',
        headline: isFr ? 'Workflow manuel vs. TutoVideo' : 'Manual editing vs. TutoVideo',
        body: '',
        items: [],
        leftTitle: isFr ? 'Montage manuel' : 'Manual Editing',
        leftItems: isFr
          ? ['Exporter chaque slide à la main', 'Recaler les chapitres à chaque coupe']
          : ['Exporting every slide manually', 'Recalculating timestamps after edits'],
        rightTitle: 'TutoVideo Builder',
        rightItems: isFr
          ? ['Slides + clips vidéo sur une timeline', 'Chapitres 00:00 recalculés automatiquement']
          : ['Slides + video clips in one timeline', '00:00 chapters recalculated automatically'],
      };
    case 'cta':
      return {
        ...base,
        layout: 'cta',
        eyebrow: isFr ? 'Conclusion' : 'Wrap-Up & Next Step',
        headline: isFr
          ? 'Code source et liens dans la description'
          : 'Source code and links in the description',
        body: isFr
          ? 'Abonnez-vous et laissez un commentaire pour le prochain tutoriel.'
          : 'Subscribe and comment what engineering tutorial you want next.',
        items: isFr
          ? ['Chapitres en description', 'Lien du dépôt GitHub', 'Questions en commentaire']
          : ['Chapters in description', 'GitHub repo linked below', 'Drop questions in comments'],
        ctaLabel: isFr ? 'Merci d’avoir suivi !' : 'Thanks for watching!',
        durationSec: 5,
      };
    case 'points':
    default:
      return {
        ...base,
        layout: 'points',
        eyebrow: isFr ? 'Point Clé' : 'Key Concept',
        headline: isFr ? 'Une idée claire par scène' : 'One clear concept per scene',
        body: isFr
          ? 'Combinez une explication concise et un visuel ou extrait vidéo.'
          : 'Pair concise bullet points with a supporting visual or short clip.',
        items: isFr
          ? ['Contexte en 1 phrase', 'Démonstration ciblée', 'Transition fluide']
          : ['One-sentence context', 'Focused demonstration', 'Smooth transition'],
      };
  }
}

export function buildSeedTutoVideoProject(
  locale: Locale,
  nowIso: string = new Date().toISOString()
): TutoVideoProject {
  const isFr = locale === 'fr';
  return {
    id: isFr ? 'seed-tuto-video-fr' : 'seed-tuto-video-en',
    title: isFr
      ? 'Tutoriel Architecture IA : Du Schéma à la Démo'
      : 'AI Architecture Tutorial: From Slides to Live Demo',
    description: isFr
      ? 'Tutoriel complet généré localement avec diapositives structurées, démonstration vidéo intégrée et chapitres YouTube automatiques.'
      : 'Complete tutorial assembled locally with structured slides, embedded demo clips, and automatic YouTube chapters.',
    tags: isFr ? ['Tutoriel', 'IA', 'Architecture'] : ['Tutorial', 'AI', 'Engineering'],
    aspectRatio: '16:9',
    resolution: '1080p',
    themeId: 'midnight-slate',
    authorName: 'LE Long',
    authorHandle: '@le-long-ai',
    authorRole: 'Full-Stack AI Architect',
    showSlideNumbers: true,
    defaultSlideDurationSec: DEFAULT_SLIDE_DURATION_SEC,
    defaultTransition: 'fade',
    defaultTransitionDurationSec: DEFAULT_TRANSITION_DURATION_SEC,
    slides: [
      {
        ...createBlankTutoSlide('cover', locale),
        id: 'tuto-seed-1',
        chapterTitle: isFr ? 'Introduction' : 'Intro',
      },
      {
        ...createBlankTutoSlide('steps', locale),
        id: 'tuto-seed-2',
        chapterTitle: isFr ? 'Plan en 3 étapes' : '3-Step Plan',
      },
      {
        ...createBlankTutoSlide('code', locale),
        id: 'tuto-seed-3',
        chapterTitle: isFr ? 'Architecture & Code' : 'Architecture & Code',
      },
      {
        ...createBlankTutoSlide('cta', locale),
        id: 'tuto-seed-4',
        chapterTitle: isFr ? 'Conclusion & Ressources' : 'Summary & Links',
      },
    ],
    backgroundAudio: null,
    updatedAt: nowIso,
  };
}

export function isSafeTutoAssetSrc(src: string): boolean {
  return isSafeSlideImageSrc(src);
}

export function sanitizeTutoVideoMediaLayer(raw: unknown): TutoVideoMediaLayer | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  if (rec.kind !== 'video') return undefined;

  const blobId = typeof rec.blobId === 'string' ? rec.blobId.trim().slice(0, 120) : '';
  if (!blobId) return undefined;

  const sourceDurationSec =
    typeof rec.sourceDurationSec === 'number' && Number.isFinite(rec.sourceDurationSec)
      ? Math.max(0, roundSec(rec.sourceDurationSec))
      : 0;
  const rawTrimStart =
    typeof rec.trimStartSec === 'number' && Number.isFinite(rec.trimStartSec)
      ? rec.trimStartSec
      : 0;
  const rawTrimEnd =
    typeof rec.trimEndSec === 'number' && Number.isFinite(rec.trimEndSec)
      ? rec.trimEndSec
      : sourceDurationSec;

  const clampedTrims =
    sourceDurationSec > 0
      ? clampVideoLayerTrims({
          sourceDurationSec,
          trimStartSec: rawTrimStart,
          trimEndSec: rawTrimEnd,
        })
      : {
          trimStartSec: Math.max(0, roundSec(rawTrimStart)),
          trimEndSec: Math.max(Math.max(0, roundSec(rawTrimStart)), roundSec(rawTrimEnd)),
        };

  const syncMode: TutoVideoSyncMode = VALID_SYNC_MODES.has(rec.syncMode as TutoVideoSyncMode)
    ? (rec.syncMode as TutoVideoSyncMode)
    : 'match-video';
  const fit: SlideImageFit = rec.fit === 'cover' ? 'cover' : 'contain';
  const muted = typeof rec.muted === 'boolean' ? rec.muted : false;
  const loop =
    syncMode === 'background-loop'
      ? true
      : typeof rec.loop === 'boolean'
        ? rec.loop
        : false;
  const volume = clampVolume(typeof rec.volume === 'number' ? rec.volume : 1, 1);
  const label =
    typeof rec.label === 'string' && rec.label.trim()
      ? rec.label.trim().slice(0, 120)
      : 'Embedded Video';
  const fileExtension = VALID_VIDEO_EXTS.has(rec.fileExtension as TutoVideoExtension)
    ? (rec.fileExtension as TutoVideoExtension)
    : undefined;
  const caption =
    typeof rec.caption === 'string' && rec.caption.trim()
      ? rec.caption.trim().slice(0, 140)
      : undefined;
  const thumbnailDataUrl =
    typeof rec.thumbnailDataUrl === 'string' && isSafeTutoAssetSrc(rec.thumbnailDataUrl)
      ? rec.thumbnailDataUrl
      : undefined;

  return {
    kind: 'video',
    blobId,
    label,
    sourceDurationSec,
    trimStartSec: clampedTrims.trimStartSec,
    trimEndSec: clampedTrims.trimEndSec,
    syncMode,
    fit,
    volume,
    muted,
    loop,
    ...(typeof rec.width === 'number' && rec.width > 0 ? { width: Math.round(rec.width) } : {}),
    ...(typeof rec.height === 'number' && rec.height > 0 ? { height: Math.round(rec.height) } : {}),
    ...(typeof rec.hasAudio === 'boolean' ? { hasAudio: rec.hasAudio } : {}),
    ...(fileExtension ? { fileExtension } : {}),
    ...(thumbnailDataUrl ? { thumbnailDataUrl } : {}),
    ...(caption ? { caption } : {}),
  };
}

export function sanitizeTutoSlideMedia(raw: unknown): TutoSlideMedia {
  if (!raw || typeof raw !== 'object') return { kind: 'none' };
  const rec = raw as Record<string, unknown>;

  if (rec.kind === 'video') {
    return sanitizeTutoVideoMediaLayer(rec) ?? { kind: 'none' };
  }

  if (rec.kind === 'image') {
    const src = typeof rec.src === 'string' ? rec.src.trim() : '';
    if (!isSafeTutoAssetSrc(src)) return { kind: 'none' };
    const fit: SlideImageFit = rec.fit === 'cover' ? 'cover' : 'contain';
    const alt = typeof rec.alt === 'string' ? rec.alt.trim().slice(0, 180) : '';
    const caption =
      typeof rec.caption === 'string' && rec.caption.trim()
        ? rec.caption.trim().slice(0, 140)
        : undefined;
    return {
      kind: 'image',
      src,
      alt,
      fit,
      ...(caption ? { caption } : {}),
    };
  }

  if (rec.kind === 'qr') {
    const url = typeof rec.url === 'string' ? rec.url.trim().slice(0, 500) : '';
    if (!isValidQrUrl(url)) return { kind: 'none' };
    const label =
      typeof rec.label === 'string' && rec.label.trim()
        ? rec.label.trim().slice(0, 100)
        : undefined;
    return {
      kind: 'qr',
      url,
      ...(label ? { label } : {}),
    };
  }

  return { kind: 'none' };
}

function sanitizeVoiceover(raw: unknown): TutoSlideVoiceover | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as Record<string, unknown>;
  const blobId = typeof rec.blobId === 'string' ? rec.blobId.trim().slice(0, 120) : '';
  if (!blobId) return null;
  const durationSec =
    typeof rec.durationSec === 'number' && Number.isFinite(rec.durationSec)
      ? Math.max(0, roundSec(rec.durationSec))
      : 0;
  const volume = clampVolume(typeof rec.volume === 'number' ? rec.volume : 1, 1);
  const label =
    typeof rec.label === 'string' && rec.label.trim()
      ? rec.label.trim().slice(0, 120)
      : 'Voiceover';
  const fileExtension = VALID_AUDIO_EXTS.has(rec.fileExtension as TutoAudioExtension)
    ? (rec.fileExtension as TutoAudioExtension)
    : undefined;
  return {
    blobId,
    label,
    durationSec,
    volume,
    ...(fileExtension ? { fileExtension } : {}),
  };
}

function sanitizeBackgroundAudio(raw: unknown): TutoBackgroundAudioTrack | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as Record<string, unknown>;
  const blobId = typeof rec.blobId === 'string' ? rec.blobId.trim().slice(0, 120) : '';
  if (!blobId) return null;
  const durationSec =
    typeof rec.durationSec === 'number' && Number.isFinite(rec.durationSec)
      ? Math.max(0, roundSec(rec.durationSec))
      : 0;
  const volume = clampVolume(typeof rec.volume === 'number' ? rec.volume : 0.25, 0.25);
  const duckedVolume = clampVolume(
    typeof rec.duckedVolume === 'number' ? rec.duckedVolume : Math.min(volume, 0.12),
    Math.min(volume, 0.12)
  );
  const fadeOutSec =
    typeof rec.fadeOutSec === 'number' && Number.isFinite(rec.fadeOutSec)
      ? roundSec(clampNumber(rec.fadeOutSec, 0, 10, 1.5))
      : 1.5;
  const loop = typeof rec.loop === 'boolean' ? rec.loop : true;
  const label =
    typeof rec.label === 'string' && rec.label.trim()
      ? rec.label.trim().slice(0, 120)
      : 'Background Audio';
  const fileExtension = VALID_AUDIO_EXTS.has(rec.fileExtension as TutoAudioExtension)
    ? (rec.fileExtension as TutoAudioExtension)
    : undefined;
  return {
    blobId,
    label,
    durationSec,
    volume,
    duckedVolume: Math.min(volume, duckedVolume),
    fadeOutSec,
    loop,
    ...(fileExtension ? { fileExtension } : {}),
  };
}

function normalizeStringArray(raw: unknown, maxItems = 8): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function sanitizeTutoSlideScene(raw: unknown, locale: Locale = 'en'): TutoSlideScene {
  const base = createBlankTutoSlide('points', locale);
  if (!raw || typeof raw !== 'object') return base;
  const rec = raw as Record<string, unknown>;

  const layout = VALID_LAYOUTS.has(rec.layout as SlideLayoutType)
    ? (rec.layout as SlideLayoutType)
    : 'points';
  const transition = VALID_TRANSITIONS.has(rec.transition as TutoSlideTransitionType)
    ? (rec.transition as TutoSlideTransitionType)
    : 'fade';
  const durationSec = clampSlideDurationSec(
    typeof rec.durationSec === 'number' ? rec.durationSec : DEFAULT_SLIDE_DURATION_SEC
  );
  const transitionDurationSec =
    transition === 'none'
      ? 0
      : clampTransitionDurationSec(
          typeof rec.transitionDurationSec === 'number'
            ? rec.transitionDurationSec
            : DEFAULT_TRANSITION_DURATION_SEC
        );

  const chapterTitle =
    typeof rec.chapterTitle === 'string' && rec.chapterTitle.trim()
      ? rec.chapterTitle.trim().slice(0, 120)
      : undefined;
  const speakerNotes =
    typeof rec.speakerNotes === 'string' && rec.speakerNotes.trim()
      ? rec.speakerNotes.trim().slice(0, 2000)
      : undefined;

  return {
    id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim().slice(0, 100) : createTutoSceneId(),
    layout,
    eyebrow: typeof rec.eyebrow === 'string' ? rec.eyebrow.slice(0, 160) : '',
    headline: typeof rec.headline === 'string' ? rec.headline.slice(0, 240) : base.headline,
    body: typeof rec.body === 'string' ? rec.body.slice(0, 1000) : '',
    items: normalizeStringArray(rec.items),
    metricValue: typeof rec.metricValue === 'string' ? rec.metricValue.slice(0, 60) : '',
    metricLabel: typeof rec.metricLabel === 'string' ? rec.metricLabel.slice(0, 160) : '',
    leftTitle: typeof rec.leftTitle === 'string' ? rec.leftTitle.slice(0, 120) : '',
    leftItems: normalizeStringArray(rec.leftItems),
    rightTitle: typeof rec.rightTitle === 'string' ? rec.rightTitle.slice(0, 120) : '',
    rightItems: normalizeStringArray(rec.rightItems),
    codeSnippet: typeof rec.codeSnippet === 'string' ? rec.codeSnippet.slice(0, 3000) : '',
    codeCaption: typeof rec.codeCaption === 'string' ? rec.codeCaption.slice(0, 240) : '',
    ctaLabel: typeof rec.ctaLabel === 'string' ? rec.ctaLabel.slice(0, 160) : '',
    ...(chapterTitle ? { chapterTitle } : {}),
    durationSec,
    transition,
    transitionDurationSec,
    media: sanitizeTutoSlideMedia(rec.media),
    voiceover: sanitizeVoiceover(rec.voiceover),
    ...(speakerNotes ? { speakerNotes } : {}),
  };
}

export function sanitizeTutoVideoProject(
  raw: unknown,
  locale: Locale = 'en'
): TutoVideoProject {
  const fallback = buildSeedTutoVideoProject(locale);
  if (!raw || typeof raw !== 'object') return fallback;
  const rec = raw as Record<string, unknown>;

  const slidesRaw = Array.isArray(rec.slides) ? rec.slides : [];
  const slides =
    slidesRaw.length > 0
      ? slidesRaw.slice(0, MAX_TUTO_SLIDES).map((item) => sanitizeTutoSlideScene(item, locale))
      : fallback.slides;

  const defaultTransition = VALID_TRANSITIONS.has(
    rec.defaultTransition as TutoSlideTransitionType
  )
    ? (rec.defaultTransition as TutoSlideTransitionType)
    : 'fade';

  return {
    id:
      typeof rec.id === 'string' && rec.id.trim()
        ? rec.id.trim().slice(0, 100)
        : createTutoProjectId(),
    title:
      typeof rec.title === 'string' && rec.title.trim()
        ? rec.title.trim().slice(0, 160)
        : fallback.title,
    description:
      typeof rec.description === 'string' ? rec.description.slice(0, 2000) : fallback.description,
    tags: normalizeStringArray(rec.tags, 15).map((t) => t.slice(0, 40)),
    aspectRatio: VALID_ASPECT_RATIOS.has(rec.aspectRatio as TutoVideoAspectRatio)
      ? (rec.aspectRatio as TutoVideoAspectRatio)
      : '16:9',
    resolution: VALID_RESOLUTIONS.has(rec.resolution as TutoVideoResolution)
      ? (rec.resolution as TutoVideoResolution)
      : '1080p',
    themeId: VALID_THEMES.has(rec.themeId as SlideThemeId)
      ? (rec.themeId as SlideThemeId)
      : 'midnight-slate',
    authorName:
      typeof rec.authorName === 'string' ? rec.authorName.slice(0, 100) : fallback.authorName,
    authorHandle:
      typeof rec.authorHandle === 'string' ? rec.authorHandle.slice(0, 100) : fallback.authorHandle,
    authorRole:
      typeof rec.authorRole === 'string' ? rec.authorRole.slice(0, 120) : fallback.authorRole,
    showSlideNumbers:
      typeof rec.showSlideNumbers === 'boolean' ? rec.showSlideNumbers : true,
    defaultSlideDurationSec: clampSlideDurationSec(
      typeof rec.defaultSlideDurationSec === 'number'
        ? rec.defaultSlideDurationSec
        : DEFAULT_SLIDE_DURATION_SEC
    ),
    defaultTransition,
    defaultTransitionDurationSec:
      defaultTransition === 'none'
        ? 0
        : clampTransitionDurationSec(
            typeof rec.defaultTransitionDurationSec === 'number'
              ? rec.defaultTransitionDurationSec
              : DEFAULT_TRANSITION_DURATION_SEC
          ),
    slides,
    backgroundAudio: sanitizeBackgroundAudio(rec.backgroundAudio),
    updatedAt:
      typeof rec.updatedAt === 'string' && rec.updatedAt.trim()
        ? rec.updatedAt
        : new Date().toISOString(),
  };
}

export function serializeTutoProjectToJson(project: TutoVideoProject): string {
  const bundle: TutoVideoBundleV1 = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    project,
  };
  return JSON.stringify(bundle, null, 2);
}

export function parseTutoProjectImportJson(
  rawJson: string,
  locale: Locale = 'en'
): { ok: true; project: TutoVideoProject } | { ok: false; error: string } {
  const isFr = locale === 'fr';
  try {
    const parsed = JSON.parse(rawJson) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        ok: false,
        error: isFr
          ? 'Le fichier JSON ne contient pas un objet valide.'
          : 'JSON file does not contain a valid object.',
      };
    }

    const rec = parsed as Record<string, unknown>;
    if (
      rec.schemaVersion !== undefined &&
      rec.schemaVersion !== 1
    ) {
      return {
        ok: false,
        error: isFr
          ? `Version de schéma non supportée (${String(rec.schemaVersion)}).`
          : `Unsupported TutoVideo bundle schemaVersion (${String(rec.schemaVersion)}).`,
      };
    }

    const candidate = rec.schemaVersion === 1 ? rec.project : parsed;
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return {
        ok: false,
        error: isFr
          ? 'Structure de projet TutoVideo introuvable dans ce JSON.'
          : 'TutoVideo project structure missing from JSON file.',
      };
    }

    const candRec = candidate as Record<string, unknown>;
    if (!Array.isArray(candRec.slides) || candRec.slides.length === 0) {
      return {
        ok: false,
        error: isFr
          ? 'Le projet importé doit contenir au moins une diapositive.'
          : 'Imported TutoVideo project must contain at least one slide.',
      };
    }

    const sanitized = sanitizeTutoVideoProject(candidate, locale);
    return {
      ok: true,
      project: {
        ...sanitized,
        id: createTutoProjectId('imported'),
        updatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return {
      ok: false,
      error: isFr
        ? 'Fichier JSON invalide ou corrompu.'
        : 'Invalid or malformed JSON file.',
    };
  }
}

export interface ImportLinkedInDeckOptions {
  locale?: Locale;
  aspectRatio?: TutoVideoAspectRatio;
  resolution?: TutoVideoResolution;
  defaultSlideDurationSec?: number;
  defaultTransition?: TutoSlideTransitionType;
  defaultTransitionDurationSec?: number;
  title?: string;
  description?: string;
  tags?: string[];
  nowIso?: string;
}

function extractHashtagsFromCaption(caption: string): string[] {
  const matches = caption.match(/#[a-zA-Z0-9_\u00C0-\u024F-]+/g) ?? [];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of matches) {
    const clean = raw.replace(/^#+/, '').trim().slice(0, 40);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(clean);
    if (tags.length >= 15) break;
  }
  return tags;
}

function convertLinkedInSlideToTutoScene(
  slide: LinkedInSlide,
  index: number,
  locale: Locale,
  durationSec: number,
  transition: TutoSlideTransitionType,
  transitionDurationSec: number
): TutoSlideScene {
  const chapterFallback =
    index === 0
      ? locale === 'fr'
        ? 'Introduction'
        : 'Intro'
      : `Slide ${index + 1}`;
  const chapterTitle =
    (typeof slide.headline === 'string' && slide.headline.trim()) ||
    (typeof slide.eyebrow === 'string' && slide.eyebrow.trim()) ||
    chapterFallback;

  return sanitizeTutoSlideScene(
    {
      id: createTutoSceneId('tscene'),
      layout: slide.layout,
      eyebrow: slide.eyebrow ?? '',
      headline: slide.headline ?? '',
      body: slide.body ?? '',
      items: Array.isArray(slide.items) ? [...slide.items] : [],
      metricValue: slide.metricValue ?? '',
      metricLabel: slide.metricLabel ?? '',
      leftTitle: slide.leftTitle ?? '',
      leftItems: Array.isArray(slide.leftItems) ? [...slide.leftItems] : [],
      rightTitle: slide.rightTitle ?? '',
      rightItems: Array.isArray(slide.rightItems) ? [...slide.rightItems] : [],
      codeSnippet: slide.codeSnippet ?? '',
      codeCaption: slide.codeCaption ?? '',
      ctaLabel: slide.ctaLabel ?? '',
      chapterTitle: chapterTitle.slice(0, 120),
      durationSec,
      transition,
      transitionDurationSec,
      media: slide.visual ? sanitizeTutoSlideMedia(slide.visual) : { kind: 'none' },
      voiceover: null,
    },
    locale
  );
}

export function importLinkedInDeckToTutoVideo(
  deck: LinkedInDeck,
  options: ImportLinkedInDeckOptions = {}
): TutoVideoProject {
  const locale: Locale = options.locale ?? 'en';
  const aspectRatio: TutoVideoAspectRatio =
    options.aspectRatio && VALID_ASPECT_RATIOS.has(options.aspectRatio)
      ? options.aspectRatio
      : '16:9';
  const resolution: TutoVideoResolution =
    options.resolution && VALID_RESOLUTIONS.has(options.resolution)
      ? options.resolution
      : '1080p';
  const defaultSlideDurationSec = clampSlideDurationSec(
    options.defaultSlideDurationSec ?? DEFAULT_SLIDE_DURATION_SEC
  );
  const defaultTransition: TutoSlideTransitionType =
    options.defaultTransition && VALID_TRANSITIONS.has(options.defaultTransition)
      ? options.defaultTransition
      : 'fade';
  const defaultTransitionDurationSec =
    defaultTransition === 'none'
      ? 0
      : clampTransitionDurationSec(
          options.defaultTransitionDurationSec ?? DEFAULT_TRANSITION_DURATION_SEC
        );

  const rawSlides = Array.isArray(deck.slides) ? deck.slides.slice(0, MAX_TUTO_SLIDES) : [];
  const convertedSlides =
    rawSlides.length > 0
      ? rawSlides.map((slide, idx) =>
          convertLinkedInSlideToTutoScene(
            slide,
            idx,
            locale,
            defaultSlideDurationSec,
            defaultTransition,
            defaultTransitionDurationSec
          )
        )
      : buildSeedTutoVideoProject(locale).slides;

  const caption = typeof deck.postCaption === 'string' ? deck.postCaption.trim() : '';
  const description =
    typeof options.description === 'string'
      ? options.description
      : caption || (typeof deck.title === 'string' ? deck.title.trim() : '');
  const tags = Array.isArray(options.tags)
    ? options.tags
    : extractHashtagsFromCaption(caption);

  return sanitizeTutoVideoProject(
    {
      id: createTutoProjectId('imported-deck'),
      title:
        (typeof options.title === 'string' && options.title.trim()) ||
        (typeof deck.title === 'string' && deck.title.trim()) ||
        buildSeedTutoVideoProject(locale).title,
      description,
      tags,
      aspectRatio,
      resolution,
      themeId: deck.themeId,
      authorName: deck.authorName,
      authorHandle: deck.authorHandle,
      authorRole: deck.authorRole,
      showSlideNumbers: deck.showSlideNumbers,
      defaultSlideDurationSec,
      defaultTransition,
      defaultTransitionDurationSec,
      slides: convertedSlides,
      backgroundAudio: null,
      updatedAt: options.nowIso ?? new Date().toISOString(),
    },
    locale
  );
}
