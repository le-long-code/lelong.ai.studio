'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Mic,
  Play,
  Plus,
  QrCode,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import {
  isExternalHttpUrl,
  isValidQrUrl,
  type SlideImageFit,
  type SlideLayoutType,
} from '@/lib/linkedin-slides';
import {
  BUILT_IN_SLIDE_PRESETS,
  buildQrMatrix,
  compressImageFileToDataUrl,
  getPresetImageLabel,
} from '@/lib/linkedin-slide-visuals';
import {
  clampSlideDurationSec,
  clampTransitionDurationSec,
  clampVideoLayerTrims,
  clampVolume,
  getEffectiveSlideDurationSec,
  MAX_SLIDE_DURATION_SEC,
  MAX_TRANSITION_DURATION_SEC,
  MIN_SLIDE_DURATION_SEC,
  type TutoSlideMedia,
  type TutoSlideScene,
  type TutoSlideTransitionType,
  type TutoVideoMediaLayer,
  type TutoVideoSyncMode,
} from '@/lib/tuto-video';
import type { TutoVideoCopy } from '@/lib/tuto-video-copy';
import { detectVideoFileExtension } from '@/lib/tuto-video-player';
import { saveTutoMediaBlob } from '@/lib/tuto-video-store';
import {
  detectAudioExtension,
  formatTimelineClock,
  isSupportedAudioFile,
} from '@/lib/video-builder-timeline';
import {
  captureVideoThumbnail,
  computeDefaultThumbnailTimestamp,
  isSupportedVideoFile,
  probeVideoMetadata,
} from '@/lib/video-frame-utils';

interface SlideSceneEditorProps {
  scene: TutoSlideScene;
  slideIndex: number;
  totalSlides: number;
  locale: Locale;
  copy: TutoVideoCopy;
  onUpdateScene: (patch: Partial<TutoSlideScene>) => void;
  onAddSlide: () => void;
  onDuplicateSlide: () => void;
  onMoveSlide: (direction: -1 | 1) => void;
  onDeleteSlide: () => void;
  onMediaBlobSaved?: (blobId: string, blob: Blob) => void;
  voiceoverUrl?: string;
}

type MediaTabMode = 'none' | 'image' | 'qr' | 'video';

const LAYOUT_OPTIONS: SlideLayoutType[] = [
  'cover',
  'points',
  'steps',
  'metric',
  'comparison',
  'code',
  'visual',
  'cta',
];

const TRANSITION_OPTIONS: TutoSlideTransitionType[] = [
  'none',
  'fade',
  'slideleft',
  'wipeleft',
];

const SYNC_MODE_OPTIONS: TutoVideoSyncMode[] = [
  'match-video',
  'clip-to-slide',
  'background-loop',
];

function linesToArray(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function probeAudioDuration(file: Blob): Promise<number> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof URL === 'undefined') {
      resolve(0);
      return;
    }
    const url = URL.createObjectURL(file);
    const audio = document.createElement('audio');
    audio.preload = 'metadata';

    const finish = (duration: number) => {
      clearTimeout(timer);
      audio.removeAttribute('src');
      audio.load();
      URL.revokeObjectURL(url);
      resolve(
        Number.isFinite(duration) && duration > 0
          ? Math.round(duration * 100) / 100
          : 0
      );
    };

    const timer = setTimeout(() => finish(0), 6000);
    audio.addEventListener('loadedmetadata', () => finish(audio.duration), {
      once: true,
    });
    audio.addEventListener('error', () => finish(0), { once: true });
    audio.src = url;
    audio.load();
  });
}

const RECORD_MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/ogg',
  'audio/mp4',
] as const;

function pickSupportedAudioRecorderMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  if (typeof MediaRecorder.isTypeSupported !== 'function') return undefined;
  return RECORD_MIME_CANDIDATES.find((mime) => MediaRecorder.isTypeSupported(mime));
}

export default function SlideSceneEditor({
  scene,
  slideIndex,
  totalSlides,
  locale,
  copy,
  onUpdateScene,
  onAddSlide,
  onDuplicateSlide,
  onMoveSlide,
  onDeleteSlide,
  onMediaBlobSaved,
  voiceoverUrl,
}: SlideSceneEditorProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const voInputRef = useRef<HTMLInputElement | null>(null);
  const voPreviewRef = useRef<HTMLAudioElement | null>(null);
  const waveformCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const recStreamRef = useRef<MediaStream | null>(null);
  const recAudioCtxRef = useRef<AudioContext | null>(null);
  const recRafRef = useRef<number | null>(null);
  const recTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recChunksRef = useRef<Blob[]>([]);
  const recStartMsRef = useRef<number>(0);
  const discardRecRef = useRef<boolean>(false);
  const levelBarsRef = useRef<number[]>(new Array(32).fill(0.06));
  const mountedRef = useRef<boolean>(true);

  const currentMediaKind: MediaTabMode = scene.media?.kind ?? 'none';
  const [selectedMediaTab, setSelectedMediaTab] =
    useState<MediaTabMode>(currentMediaKind);

  const [imageBusy, setImageBusy] = useState(false);
  const [videoBusy, setVideoBusy] = useState(false);
  const [voBusy, setVoBusy] = useState(false);
  const [recState, setRecState] = useState<'idle' | 'recording' | 'saving'>('idle');
  const [recElapsedSec, setRecElapsedSec] = useState(0);
  const [recLevelPct, setRecLevelPct] = useState(0);
  const [voPlayingBlobId, setVoPlayingBlobId] = useState<string | null>(null);
  const voPlaying = Boolean(
    scene.voiceover?.blobId && voPlayingBlobId === scene.voiceover.blobId
  );
  const [mediaDragActive, setMediaDragActive] = useState(false);
  const [mediaWarning, setMediaWarning] = useState<string | null>(null);
  const [voError, setVoError] = useState<string | null>(null);
  const [lastImageKb, setLastImageKb] = useState<number | null>(null);

  const activeMediaMode: MediaTabMode =
    currentMediaKind !== 'none' ? currentMediaKind : selectedMediaTab;

  const isMatchVideoLocked =
    scene.media?.kind === 'video' && scene.media.syncMode === 'match-video';
  const effectiveDurationSec = getEffectiveSlideDurationSec(scene);

  const updateMedia = useCallback(
    (nextMedia: TutoSlideMedia) => {
      onUpdateScene({ media: nextMedia });
    },
    [onUpdateScene]
  );

  const handleProcessImageBlob = useCallback(
    async (blob: Blob, fallbackAlt?: string) => {
      setMediaWarning(null);
      if (!blob.type.startsWith('image/')) {
        setMediaWarning(copy.mediaPicker.invalidImageError);
        return;
      }
      setImageBusy(true);
      try {
        const compressed = await compressImageFileToDataUrl(blob);
        setLastImageKb(compressed.approxKb);
        const prevImg = scene.media?.kind === 'image' ? scene.media : null;
        updateMedia({
          kind: 'image',
          src: compressed.dataUrl,
          alt: prevImg?.alt || fallbackAlt || '',
          fit: prevImg?.fit ?? 'contain',
          ...(prevImg?.caption ? { caption: prevImg.caption } : {}),
        });
        setSelectedMediaTab('image');
      } catch {
        setMediaWarning(copy.mediaPicker.invalidImageError);
      } finally {
        setImageBusy(false);
      }
    },
    [copy.mediaPicker.invalidImageError, scene.media, updateMedia]
  );

  // Allow clipboard image paste when Image tab is active
  useEffect(() => {
    if (activeMediaMode !== 'image') return;
    const listener = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (items) {
        for (const item of Array.from(items)) {
          if (item.type.startsWith('image/')) {
            const blob = item.getAsFile();
            if (blob) {
              e.preventDefault();
              void handleProcessImageBlob(blob);
              return;
            }
          }
        }
      }
      const pastedText = e.clipboardData?.getData('text/plain')?.trim() ?? '';
      const activeTag = document.activeElement?.tagName;
      if (
        pastedText &&
        isExternalHttpUrl(pastedText) &&
        activeTag !== 'INPUT' &&
        activeTag !== 'TEXTAREA'
      ) {
        setMediaWarning(copy.mediaPicker.corsWarning);
      }
    };
    window.addEventListener('paste', listener);
    return () => window.removeEventListener('paste', listener);
  }, [activeMediaMode, copy.mediaPicker.corsWarning, handleProcessImageBlob]);

  async function handleProcessVideoFile(file: File | undefined) {
    if (!file) return;
    setMediaWarning(null);
    if (!isSupportedVideoFile(file)) {
      setMediaWarning(copy.mediaPicker.unsupportedVideoError);
      return;
    }

    setVideoBusy(true);
    try {
      const meta = await probeVideoMetadata(file);
      if (meta.duration <= 0) {
        setMediaWarning(copy.mediaPicker.videoImportFailed);
        return;
      }
      const thumbnailDataUrl = await captureVideoThumbnail(file, {
        timestampSec: computeDefaultThumbnailTimestamp(meta.duration),
      }).catch(() => undefined);

      const blobId = `tvideo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await saveTutoMediaBlob(blobId, file, file.name);
      onMediaBlobSaved?.(blobId, file);

      const existingVideo = scene.media?.kind === 'video' ? scene.media : null;
      const syncMode: TutoVideoSyncMode = existingVideo?.syncMode ?? 'match-video';
      const layer: TutoVideoMediaLayer = {
        kind: 'video',
        blobId,
        label: file.name,
        sourceDurationSec: meta.duration,
        trimStartSec: 0,
        trimEndSec: meta.duration,
        syncMode,
        fit: existingVideo?.fit ?? 'contain',
        volume: existingVideo?.volume ?? 1,
        muted: existingVideo?.muted ?? false,
        loop: syncMode === 'background-loop' ? true : (existingVideo?.loop ?? false),
        ...(meta.width > 0 ? { width: meta.width } : {}),
        ...(meta.height > 0 ? { height: meta.height } : {}),
        hasAudio: meta.hasAudio,
        fileExtension: detectVideoFileExtension(file),
        ...(thumbnailDataUrl ? { thumbnailDataUrl } : {}),
        ...(existingVideo?.caption ? { caption: existingVideo.caption } : {}),
      };

      updateMedia(layer);
      setSelectedMediaTab('video');
    } catch {
      setMediaWarning(copy.mediaPicker.videoImportFailed);
    } finally {
      setVideoBusy(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  }

  const cleanupMicResources = useCallback(() => {
    if (recRafRef.current !== null) {
      cancelAnimationFrame(recRafRef.current);
      recRafRef.current = null;
    }
    if (recTimerRef.current !== null) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (recStreamRef.current) {
      for (const track of recStreamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      }
      recStreamRef.current = null;
    }
    if (recAudioCtxRef.current) {
      void recAudioCtxRef.current.close().catch(() => {});
      recAudioCtxRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      discardRecRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore stop on unmount
        }
      }
      cleanupMicResources();
    };
  }, [cleanupMicResources]);

  useEffect(() => {
    const audioEl = voPreviewRef.current;
    if (!audioEl) return;
    audioEl.volume = clampVolume(scene.voiceover?.volume ?? 1, 1);
  }, [scene.voiceover?.volume]);

  useEffect(() => {
    const audioEl = voPreviewRef.current;
    return () => {
      if (audioEl && !audioEl.paused) {
        audioEl.pause();
      }
    };
  }, [scene.voiceover?.blobId]);

  const startWaveformLoop = useCallback((analyser: AnalyserNode) => {
    const timeData = new Uint8Array(analyser.fftSize);
    const drawFrame = () => {
      if (!mountedRef.current || recStreamRef.current === null) return;
      analyser.getByteTimeDomainData(timeData);

      let sumSquares = 0;
      for (let i = 0; i < timeData.length; i += 1) {
        const norm = (timeData[i] - 128) / 128;
        sumSquares += norm * norm;
      }
      const rms = Math.sqrt(sumSquares / Math.max(1, timeData.length));
      const level = Math.min(1, Math.max(0.05, rms * 3.2));
      setRecLevelPct(Math.round(level * 100));

      const bars = levelBarsRef.current;
      bars.shift();
      bars.push(level);

      const canvas = waveformCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);
          const count = bars.length;
          const gap = 3;
          const barW = Math.max(2, (w - gap * (count - 1)) / count);
          for (let i = 0; i < count; i += 1) {
            const amp = bars[i];
            const barH = Math.max(4, Math.round(amp * (h - 6)));
            const x = i * (barW + gap);
            const y = Math.round((h - barH) / 2);
            ctx.fillStyle = i === count - 1 ? '#ef4444' : '#0284c7';
            ctx.fillRect(x, y, barW, barH);
          }
        }
      }

      recRafRef.current = requestAnimationFrame(drawFrame);
    };

    recRafRef.current = requestAnimationFrame(drawFrame);
  }, []);

  async function handleStartMicRecording() {
    if (recState !== 'idle' || voBusy) return;
    setVoError(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoError(copy.voiceover.micUnsupportedError);
      return;
    }

    if (voPreviewRef.current && !voPreviewRef.current.paused) {
      voPreviewRef.current.pause();
      setVoPlayingBlobId(null);
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setVoError(copy.voiceover.micDeniedError);
      return;
    }

    if (!mountedRef.current) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }

    recStreamRef.current = stream;
    recChunksRef.current = [];
    discardRecRef.current = false;
    levelBarsRef.current = new Array(32).fill(0.06);

    const preferredMime = pickSupportedAudioRecorderMime();
    let recorder: MediaRecorder;
    try {
      recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
    } catch {
      cleanupMicResources();
      setVoError(copy.voiceover.micUnsupportedError);
      return;
    }

    recorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        recChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const elapsedSec = Math.max(0.1, (Date.now() - recStartMsRef.current) / 1000);
      const shouldDiscard = discardRecRef.current || !mountedRef.current;
      const recordedMime = recorder.mimeType || preferredMime || 'audio/webm';
      const chunks = [...recChunksRef.current];
      recChunksRef.current = [];
      recorderRef.current = null;
      cleanupMicResources();

      if (shouldDiscard) {
        if (mountedRef.current) {
          setRecState('idle');
          setRecElapsedSec(0);
          setRecLevelPct(0);
        }
        return;
      }

      const blob = new Blob(chunks, { type: recordedMime });
      if (blob.size <= 0) {
        if (mountedRef.current) {
          setRecState('idle');
          setRecElapsedSec(0);
          setRecLevelPct(0);
          setVoError(copy.voiceover.micEmptyError);
        }
        return;
      }

      setRecState('saving');
      void (async () => {
        try {
          const probedDuration = await probeAudioDuration(blob);
          const durationSec =
            probedDuration > 0
              ? probedDuration
              : Math.round(elapsedSec * 100) / 100;
          const fileExt = detectAudioExtension({ type: blob.type }) ?? 'webm';
          const filename = `scene-${slideIndex + 1}-voiceover.${fileExt}`;
          const blobId = `tvo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

          await saveTutoMediaBlob(blobId, blob, filename);
          if (!mountedRef.current) return;

          onMediaBlobSaved?.(blobId, blob);
          onUpdateScene({
            voiceover: {
              blobId,
              label: filename,
              durationSec,
              volume: scene.voiceover?.volume ?? 1,
              fileExtension: fileExt,
            },
          });
        } catch {
          if (mountedRef.current) {
            setVoError(copy.voiceover.unsupportedError);
          }
        } finally {
          if (mountedRef.current) {
            setRecState('idle');
            setRecElapsedSec(0);
            setRecLevelPct(0);
          }
        }
      })();
    };

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        recAudioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);
        startWaveformLoop(analyser);
      }
    } catch {
      // Analyser visualization is optional if Web Audio is unavailable
    }

    recStartMsRef.current = Date.now();
    setRecElapsedSec(0);
    setRecState('recording');
    recTimerRef.current = setInterval(() => {
      if (!mountedRef.current) return;
      setRecElapsedSec((Date.now() - recStartMsRef.current) / 1000);
    }, 100);

    try {
      recorder.start(250);
    } catch {
      discardRecRef.current = true;
      cleanupMicResources();
      setRecState('idle');
      setVoError(copy.voiceover.micUnsupportedError);
    }
  }

  function handleStopMicRecording(discard = false) {
    discardRecRef.current = discard;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        cleanupMicResources();
        setRecState('idle');
      }
    } else {
      cleanupMicResources();
      setRecState('idle');
    }
  }

  function handleTogglePreviewVoiceover() {
    const audioEl = voPreviewRef.current;
    const blobId = scene.voiceover?.blobId;
    if (!audioEl || !voiceoverUrl || !blobId) return;
    if (voPlaying) {
      audioEl.pause();
      audioEl.currentTime = 0;
      setVoPlayingBlobId(null);
    } else {
      audioEl.volume = clampVolume(scene.voiceover?.volume ?? 1, 1);
      audioEl.currentTime = 0;
      void audioEl
        .play()
        .then(() => setVoPlayingBlobId(blobId))
        .catch(() => setVoPlayingBlobId(null));
    }
  }

  async function handleUploadVoiceover(file: File | undefined) {
    if (!file) return;
    setVoError(null);
    if (!isSupportedAudioFile(file)) {
      setVoError(copy.voiceover.unsupportedError);
      return;
    }

    setVoBusy(true);
    try {
      const durationSec = await probeAudioDuration(file);
      const blobId = `tvo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await saveTutoMediaBlob(blobId, file, file.name);
      onMediaBlobSaved?.(blobId, file);

      onUpdateScene({
        voiceover: {
          blobId,
          label: file.name,
          durationSec,
          volume: scene.voiceover?.volume ?? 1,
          fileExtension: detectAudioExtension(file),
        },
      });
    } catch {
      setVoError(copy.voiceover.unsupportedError);
    } finally {
      setVoBusy(false);
      if (voInputRef.current) voInputRef.current.value = '';
    }
  }

  function handleSelectMediaMode(mode: MediaTabMode) {
    setMediaWarning(null);
    setSelectedMediaTab(mode);
    if (mode === 'none') {
      updateMedia({ kind: 'none' });
      return;
    }
    if (mode === 'qr') {
      if (scene.media?.kind === 'qr') return;
      updateMedia({
        kind: 'qr',
        url:
          locale === 'fr'
            ? 'https://lelong.ai.studio/fr/ai-studio/tuto-video'
            : 'https://lelong.ai.studio/ai-studio/tuto-video',
        label: locale === 'fr' ? 'Scanner pour ouvrir' : 'Scan to explore',
      });
      return;
    }
    if (mode === 'image' && scene.media?.kind !== 'image') {
      updateMedia({ kind: 'none' });
      return;
    }
    if (mode === 'video' && scene.media?.kind !== 'video') {
      updateMedia({ kind: 'none' });
    }
  }

  const qrMatrix = useMemo(() => {
    if (scene.media?.kind !== 'qr' || !isValidQrUrl(scene.media.url)) {
      return null;
    }
    return buildQrMatrix(scene.media.url);
  }, [scene.media]);

  const videoLayer = scene.media?.kind === 'video' ? scene.media : null;
  const clampedVideoTrims = videoLayer
    ? clampVideoLayerTrims(videoLayer)
    : null;

  return (
    <div className="space-y-5">
      {/* Scene Actions Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <p className="font-mono text-xs font-semibold text-zinc-700 tabular-nums dark:text-zinc-300">
          {copy.sceneEditor.slideCounterPrefix} {slideIndex + 1} / {totalSlides}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMoveSlide(-1)}
            disabled={slideIndex === 0}
            aria-label={`${copy.sceneEditor.moveUpAria} ${slideIndex + 1}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onMoveSlide(1)}
            disabled={slideIndex >= totalSlides - 1}
            aria-label={`${copy.sceneEditor.moveDownAria} ${slideIndex + 1}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDuplicateSlide}
            aria-label={`${copy.sceneEditor.duplicateSlideAria} ${slideIndex + 1}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDeleteSlide}
            disabled={totalSlides <= 1}
            aria-label={`${copy.sceneEditor.deleteSlideAria} ${slideIndex + 1}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-rose-400 dark:hover:bg-rose-950/30"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onAddSlide}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.sceneEditor.addSlideBtn}
          </button>
        </div>
      </div>

      {/* Layout + Eyebrow */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tuto-slide-layout"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.sceneEditor.layoutLabel}
          </label>
          <select
            id="tuto-slide-layout"
            value={scene.layout}
            onChange={(e) =>
              onUpdateScene({ layout: e.target.value as SlideLayoutType })
            }
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          >
            {LAYOUT_OPTIONS.map((layout) => (
              <option key={layout} value={layout}>
                {copy.layoutNames[layout]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tuto-slide-eyebrow"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.sceneEditor.eyebrowLabel}
          </label>
          <input
            id="tuto-slide-eyebrow"
            type="text"
            value={scene.eyebrow}
            onChange={(e) => onUpdateScene({ eyebrow: e.target.value })}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </div>

      {/* Headline */}
      <div>
        <label
          htmlFor="tuto-slide-headline"
          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
        >
          {copy.sceneEditor.headlineLabel}
        </label>
        <input
          id="tuto-slide-headline"
          type="text"
          value={scene.headline}
          onChange={(e) => onUpdateScene({ headline: e.target.value })}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />
      </div>

      {/* Supporting Body */}
      {scene.layout !== 'comparison' && (
        <div>
          <label
            htmlFor="tuto-slide-body"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.sceneEditor.bodyLabel}
          </label>
          <textarea
            id="tuto-slide-body"
            rows={2}
            value={scene.body}
            onChange={(e) => onUpdateScene({ body: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      )}

      {/* Items */}
      {(scene.layout === 'points' ||
        scene.layout === 'steps' ||
        scene.layout === 'cta') && (
        <div>
          <label
            htmlFor="tuto-slide-items"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.sceneEditor.itemsLabel}
          </label>
          <textarea
            id="tuto-slide-items"
            rows={3}
            value={scene.items.join('\n')}
            onChange={(e) =>
              onUpdateScene({ items: linesToArray(e.target.value) })
            }
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {copy.sceneEditor.itemsHint}
          </p>
        </div>
      )}

      {/* Metric */}
      {scene.layout === 'metric' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tuto-slide-metric-val"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.sceneEditor.metricValueLabel}
            </label>
            <input
              id="tuto-slide-metric-val"
              type="text"
              value={scene.metricValue}
              onChange={(e) => onUpdateScene({ metricValue: e.target.value })}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
          <div>
            <label
              htmlFor="tuto-slide-metric-lbl"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.sceneEditor.metricLabelField}
            </label>
            <input
              id="tuto-slide-metric-lbl"
              type="text"
              value={scene.metricLabel}
              onChange={(e) => onUpdateScene({ metricLabel: e.target.value })}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
        </div>
      )}

      {/* Comparison */}
      {scene.layout === 'comparison' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label
                htmlFor="tuto-slide-left-title"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.sceneEditor.leftTitleLabel}
              </label>
              <input
                id="tuto-slide-left-title"
                type="text"
                value={scene.leftTitle}
                onChange={(e) => onUpdateScene({ leftTitle: e.target.value })}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
            <div>
              <label
                htmlFor="tuto-slide-left-items"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.sceneEditor.leftItemsLabel}
              </label>
              <textarea
                id="tuto-slide-left-items"
                rows={3}
                value={scene.leftItems.join('\n')}
                onChange={(e) =>
                  onUpdateScene({ leftItems: linesToArray(e.target.value) })
                }
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="tuto-slide-right-title"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.sceneEditor.rightTitleLabel}
              </label>
              <input
                id="tuto-slide-right-title"
                type="text"
                value={scene.rightTitle}
                onChange={(e) => onUpdateScene({ rightTitle: e.target.value })}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
            <div>
              <label
                htmlFor="tuto-slide-right-items"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.sceneEditor.rightItemsLabel}
              </label>
              <textarea
                id="tuto-slide-right-items"
                rows={3}
                value={scene.rightItems.join('\n')}
                onChange={(e) =>
                  onUpdateScene({ rightItems: linesToArray(e.target.value) })
                }
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
          </div>
        </div>
      )}

      {/* Code */}
      {scene.layout === 'code' && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor="tuto-slide-code"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.sceneEditor.codeSnippetLabel}
            </label>
            <textarea
              id="tuto-slide-code"
              rows={4}
              value={scene.codeSnippet}
              onChange={(e) => onUpdateScene({ codeSnippet: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 focus:border-blue-600 focus:outline-none dark:border-zinc-800"
            />
          </div>
          <div>
            <label
              htmlFor="tuto-slide-code-caption"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.sceneEditor.codeCaptionLabel}
            </label>
            <input
              id="tuto-slide-code-caption"
              type="text"
              value={scene.codeCaption}
              onChange={(e) => onUpdateScene({ codeCaption: e.target.value })}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
        </div>
      )}

      {/* CTA Label */}
      {(scene.layout === 'cover' || scene.layout === 'cta') && (
        <div>
          <label
            htmlFor="tuto-slide-cta"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.sceneEditor.ctaLabelField}
          </label>
          <input
            id="tuto-slide-cta"
            type="text"
            value={scene.ctaLabel}
            onChange={(e) => onUpdateScene({ ctaLabel: e.target.value })}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      )}

      {/* Slide Visual & Video Layer Picker */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {copy.mediaPicker.heading}
          </span>

          <div
            role="group"
            aria-label={copy.mediaPicker.heading}
            className="inline-flex flex-wrap rounded-lg bg-zinc-200/80 p-0.5 dark:bg-zinc-900"
          >
            {(
              [
                { id: 'none' as const, label: copy.mediaPicker.modeNone, icon: X },
                {
                  id: 'image' as const,
                  label: copy.mediaPicker.modeImage,
                  icon: ImageIcon,
                },
                { id: 'qr' as const, label: copy.mediaPicker.modeQr, icon: QrCode },
                { id: 'video' as const, label: copy.mediaPicker.modeVideo, icon: Film },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeMediaMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`tuto-media-tab-${tab.id}`}
                  onClick={() => handleSelectMediaMode(tab.id)}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {mediaWarning && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{mediaWarning}</span>
          </div>
        )}

        {/* IMAGE MODE */}
        {activeMediaMode === 'image' && (
          <div className="mt-3.5 space-y-4">
            <div
              tabIndex={0}
              onDragOver={(e) => {
                e.preventDefault();
                setMediaDragActive(true);
              }}
              onDragLeave={() => setMediaDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setMediaDragActive(false);
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  const nameNoExt = file.name
                    .replace(/\.[^.]+$/, '')
                    .replace(/[-_]+/g, ' ');
                  void handleProcessImageBlob(file, nameNoExt);
                }
              }}
              className={`rounded-lg border-2 border-dashed p-3.5 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                mediaDragActive
                  ? 'border-blue-500 bg-blue-50/70 dark:border-cyan-400 dark:bg-cyan-950/30'
                  : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900/70'
              }`}
            >
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const nameNoExt = file.name
                      .replace(/\.[^.]+$/, '')
                      .replace(/[-_]+/g, ' ');
                    void handleProcessImageBlob(file, nameNoExt);
                  }
                  e.target.value = '';
                }}
              />
              <div className="flex flex-col items-center gap-1.5">
                <Upload
                  className="h-5 w-5 text-blue-600 dark:text-cyan-400"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {imageBusy
                    ? copy.mediaPicker.compressingImage
                    : copy.mediaPicker.imageDropzoneTitle}
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {copy.mediaPicker.imageDropzoneHint}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={imageBusy}
                    onClick={() => imageInputRef.current?.click()}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1 text-xs font-semibold text-white whitespace-nowrap hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.mediaPicker.chooseImageBtn}
                  </button>
                  {scene.media?.kind === 'image' && (
                    <button
                      type="button"
                      onClick={() => handleSelectMediaMode('none')}
                      className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                      {copy.mediaPicker.removeMediaBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {scene.media?.kind === 'image' && (
              <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={scene.media.src}
                      alt={scene.media.alt || copy.mediaPicker.imageReadyLabel}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full ${
                        scene.media.fit === 'cover'
                          ? 'object-cover'
                          : 'object-contain'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.mediaPicker.imageReadyLabel}</span>
                      {lastImageKb !== null && (
                        <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          (~{lastImageKb} KB)
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {copy.mediaPicker.fitLabel}:
                      </span>
                      {(['contain', 'cover'] as SlideImageFit[]).map((fit) => (
                        <button
                          key={fit}
                          type="button"
                          onClick={() =>
                            scene.media?.kind === 'image' &&
                            updateMedia({ ...scene.media, fit })
                          }
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            scene.media?.kind === 'image' &&
                            scene.media.fit === fit
                              ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-cyan-400 dark:bg-cyan-950/40 dark:text-cyan-300'
                              : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {fit === 'contain'
                            ? copy.mediaPicker.fitContain
                            : copy.mediaPicker.fitCover}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tuto-img-alt"
                      className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                    >
                      {copy.mediaPicker.altLabel}
                    </label>
                    <input
                      id="tuto-img-alt"
                      type="text"
                      value={scene.media.alt}
                      placeholder={copy.mediaPicker.altPlaceholder}
                      onChange={(e) =>
                        scene.media?.kind === 'image' &&
                        updateMedia({ ...scene.media, alt: e.target.value })
                      }
                      className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tuto-img-caption"
                      className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                    >
                      {copy.mediaPicker.captionLabel}
                    </label>
                    <input
                      id="tuto-img-caption"
                      type="text"
                      value={scene.media.caption ?? ''}
                      placeholder={copy.mediaPicker.captionPlaceholder}
                      onChange={(e) =>
                        scene.media?.kind === 'image' &&
                        updateMedia({
                          ...scene.media,
                          caption: e.target.value || undefined,
                        })
                      }
                      className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                {copy.mediaPicker.presetsHeading}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {BUILT_IN_SLIDE_PRESETS.map((preset) => {
                  const { title, alt } = getPresetImageLabel(preset, locale);
                  const selected =
                    scene.media?.kind === 'image' &&
                    scene.media.src === preset.src;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setMediaWarning(null);
                        setLastImageKb(null);
                        updateMedia({
                          kind: 'image',
                          src: preset.src,
                          alt,
                          fit:
                            preset.src.endsWith('.svg') ||
                            preset.id === 'servant-studio-live'
                              ? 'contain'
                              : 'cover',
                        });
                      }}
                      className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all ${
                        selected
                          ? 'border-blue-600 ring-2 ring-blue-600/20 dark:border-cyan-400 dark:ring-cyan-400/20'
                          : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preset.src}
                          alt={title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <span className="truncate px-2 py-1 text-[10px] font-medium text-zinc-700 dark:text-zinc-300">
                        {title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* QR CODE MODE */}
        {activeMediaMode === 'qr' && scene.media?.kind === 'qr' && (
          <div className="mt-3.5 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="flex shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white p-2.5 dark:border-zinc-700">
                {qrMatrix ? (
                  <svg
                    viewBox={`0 0 ${qrMatrix.size + 4} ${qrMatrix.size + 4}`}
                    className="h-20 w-20"
                    role="img"
                    aria-label={scene.media.label || scene.media.url}
                  >
                    <rect
                      width={qrMatrix.size + 4}
                      height={qrMatrix.size + 4}
                      fill="#FFFFFF"
                    />
                    {qrMatrix.modules.map((dark, idx) => {
                      if (!dark) return null;
                      const x = (idx % qrMatrix.size) + 2;
                      const y = Math.floor(idx / qrMatrix.size) + 2;
                      return (
                        <rect
                          key={idx}
                          x={x}
                          y={y}
                          width={1}
                          height={1}
                          fill="#111827"
                        />
                      );
                    })}
                  </svg>
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center text-zinc-400">
                    <QrCode className="h-8 w-8" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <label
                    htmlFor="tuto-qr-url"
                    className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.mediaPicker.qrUrlLabel}
                  </label>
                  <input
                    id="tuto-qr-url"
                    type="url"
                    value={scene.media.url}
                    placeholder={copy.mediaPicker.qrUrlPlaceholder}
                    onChange={(e) =>
                      scene.media?.kind === 'qr' &&
                      updateMedia({ ...scene.media, url: e.target.value })
                    }
                    className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tuto-qr-label"
                    className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.mediaPicker.qrLabelField}
                  </label>
                  <input
                    id="tuto-qr-label"
                    type="text"
                    value={scene.media.label ?? ''}
                    placeholder={copy.mediaPicker.qrLabelPlaceholder}
                    onChange={(e) =>
                      scene.media?.kind === 'qr' &&
                      updateMedia({
                        ...scene.media,
                        label: e.target.value || undefined,
                      })
                    }
                    className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                  />
                </div>
              </div>
            </div>

            {!isValidQrUrl(scene.media.url) && (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                {copy.mediaPicker.qrInvalidHint}
              </p>
            )}
          </div>
        )}

        {/* VIDEO LAYER MODE */}
        {activeMediaMode === 'video' && (
          <div className="mt-3.5 space-y-4">
            <input
              ref={videoInputRef}
              type="file"
              accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
              className="sr-only"
              onChange={(e) => void handleProcessVideoFile(e.target.files?.[0])}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setMediaDragActive(true);
              }}
              onDragLeave={() => setMediaDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setMediaDragActive(false);
                void handleProcessVideoFile(e.dataTransfer.files?.[0]);
              }}
              className={`rounded-lg border-2 border-dashed p-3.5 text-center transition-colors ${
                mediaDragActive
                  ? 'border-blue-500 bg-blue-50/70 dark:border-cyan-400 dark:bg-cyan-950/30'
                  : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900/70'
              }`}
            >
              <div className="flex flex-col items-center gap-1.5">
                <Film
                  className="h-5 w-5 text-blue-600 dark:text-cyan-400"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {videoBusy
                    ? copy.mediaPicker.importingVideo
                    : copy.mediaPicker.videoDropzoneTitle}
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {copy.mediaPicker.videoDropzoneHint}
                </p>
                <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={videoBusy}
                    onClick={() => videoInputRef.current?.click()}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1 text-xs font-semibold text-white whitespace-nowrap hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {videoLayer
                      ? copy.mediaPicker.replaceVideoBtn
                      : copy.mediaPicker.chooseVideoBtn}
                  </button>
                  {videoLayer && (
                    <button
                      type="button"
                      onClick={() => handleSelectMediaMode('none')}
                      className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                      {copy.mediaPicker.removeMediaBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {videoLayer && clampedVideoTrims && (
              <div className="space-y-4 rounded-lg border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-24 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-950 dark:border-zinc-700">
                    {videoLayer.thumbnailDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={videoLayer.thumbnailDataUrl}
                        alt={videoLayer.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-zinc-500">
                        <Film className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {copy.mediaPicker.videoSourceLabel}
                    </p>
                    <p className="truncate text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                      {videoLayer.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                      {videoLayer.sourceDurationSec.toFixed(1)}s
                      {videoLayer.width && videoLayer.height
                        ? ` · ${videoLayer.width}×${videoLayer.height}`
                        : ''}
                    </p>
                  </div>
                </div>

                {/* Trim In / Trim Out Sliders */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <label htmlFor="tuto-vid-trim-in">
                        {copy.mediaPicker.trimInLabel}
                      </label>
                      <span className="font-mono tabular-nums">
                        {clampedVideoTrims.trimStartSec.toFixed(1)}s
                      </span>
                    </div>
                    <input
                      id="tuto-vid-trim-in"
                      type="range"
                      min={0}
                      max={Math.max(0.2, videoLayer.sourceDurationSec)}
                      step={0.1}
                      value={clampedVideoTrims.trimStartSec}
                      onChange={(e) => {
                        const next = clampVideoLayerTrims({
                          sourceDurationSec: videoLayer.sourceDurationSec,
                          trimStartSec: Number(e.target.value),
                          trimEndSec: videoLayer.trimEndSec,
                        });
                        updateMedia({
                          ...videoLayer,
                          trimStartSec: next.trimStartSec,
                          trimEndSec: next.trimEndSec,
                        });
                      }}
                      className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <label htmlFor="tuto-vid-trim-out">
                        {copy.mediaPicker.trimOutLabel}
                      </label>
                      <span className="font-mono tabular-nums">
                        {clampedVideoTrims.trimEndSec.toFixed(1)}s
                      </span>
                    </div>
                    <input
                      id="tuto-vid-trim-out"
                      type="range"
                      min={0}
                      max={Math.max(0.2, videoLayer.sourceDurationSec)}
                      step={0.1}
                      value={clampedVideoTrims.trimEndSec}
                      onChange={(e) => {
                        const next = clampVideoLayerTrims({
                          sourceDurationSec: videoLayer.sourceDurationSec,
                          trimStartSec: videoLayer.trimStartSec,
                          trimEndSec: Number(e.target.value),
                        });
                        updateMedia({
                          ...videoLayer,
                          trimStartSec: next.trimStartSec,
                          trimEndSec: next.trimEndSec,
                        });
                      }}
                      className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
                    />
                  </div>
                </div>

                <p className="font-mono text-xs font-medium tabular-nums text-blue-600 dark:text-cyan-400">
                  {copy.mediaPicker.trimmedDurationLabel}:{' '}
                  {clampedVideoTrims.trimmedDurationSec.toFixed(1)}s
                </p>

                {/* Sync Mode Selector */}
                <div>
                  <label
                    htmlFor="tuto-vid-sync-mode"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.mediaPicker.syncModeLabel}
                  </label>
                  <select
                    id="tuto-vid-sync-mode"
                    value={videoLayer.syncMode}
                    onChange={(e) => {
                      const nextMode = e.target.value as TutoVideoSyncMode;
                      updateMedia({
                        ...videoLayer,
                        syncMode: nextMode,
                        loop: nextMode === 'background-loop' ? true : videoLayer.loop,
                      });
                    }}
                    className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  >
                    {SYNC_MODE_OPTIONS.map((mode) => (
                      <option key={mode} value={mode}>
                        {copy.syncModeNames[mode]}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {copy.mediaPicker.syncModeDescriptions[videoLayer.syncMode]}
                  </p>
                </div>

                {/* Framing + Audio Mute/Volume + Loop */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 pt-3 dark:border-zinc-800">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {copy.mediaPicker.fitLabel}:
                    </span>
                    {(['contain', 'cover'] as SlideImageFit[]).map((fit) => (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => updateMedia({ ...videoLayer, fit })}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                          videoLayer.fit === fit
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-cyan-400 dark:bg-cyan-950/40 dark:text-cyan-300'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {fit === 'contain'
                          ? copy.mediaPicker.fitContain
                          : copy.mediaPicker.fitCover}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateMedia({ ...videoLayer, muted: !videoLayer.muted })
                    }
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      videoLayer.muted
                        ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {videoLayer.muted ? (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {videoLayer.muted
                      ? copy.mediaPicker.unmuteVideoBtn
                      : copy.mediaPicker.muteVideoBtn}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <label htmlFor="tuto-vid-volume">
                        {copy.mediaPicker.videoVolumeLabel}
                      </label>
                      <span className="font-mono tabular-nums">
                        {videoLayer.muted
                          ? '0%'
                          : `${Math.round(videoLayer.volume * 100)}%`}
                      </span>
                    </div>
                    <input
                      id="tuto-vid-volume"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      disabled={videoLayer.muted}
                      value={videoLayer.volume}
                      onChange={(e) =>
                        updateMedia({
                          ...videoLayer,
                          volume: clampVolume(Number(e.target.value), 1),
                        })
                      }
                      className="mt-1 h-2 w-full cursor-pointer accent-blue-600 disabled:opacity-40 dark:accent-cyan-400"
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 self-end pb-1 text-xs text-zinc-700 dark:text-zinc-300">
                    <input
                      type="checkbox"
                      checked={
                        videoLayer.syncMode === 'background-loop' ||
                        videoLayer.loop
                      }
                      disabled={videoLayer.syncMode === 'background-loop'}
                      onChange={(e) =>
                        updateMedia({ ...videoLayer, loop: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-zinc-300 accent-blue-600 disabled:opacity-50 dark:border-zinc-700"
                    />
                    <span>{copy.mediaPicker.loopVideoLabel}</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Per-Slide Voiceover Recording & Upload */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              {copy.voiceover.heading}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {copy.voiceover.subtitle}
            </p>
          </div>

          <input
            ref={voInputRef}
            type="file"
            accept=".mp3,.wav,.m4a,.ogg,.webm,audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/webm"
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => void handleUploadVoiceover(e.target.files?.[0])}
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {recState === 'recording' ? (
              <>
                <button
                  type="button"
                  data-testid="tuto-vo-stop-btn"
                  onClick={() => handleStopMicRecording(false)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600"
                >
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  {copy.voiceover.stopRecordBtn}
                </button>
                <button
                  type="button"
                  data-testid="tuto-vo-cancel-btn"
                  onClick={() => handleStopMicRecording(true)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 whitespace-nowrap shrink-0 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.voiceover.cancelRecordBtn}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  data-testid={scene.voiceover ? 'tuto-vo-retake-btn' : 'tuto-vo-record-btn'}
                  disabled={voBusy || recState === 'saving'}
                  onClick={() => void handleStartMicRecording()}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  {recState === 'saving'
                    ? copy.voiceover.savingRecordLabel
                    : scene.voiceover
                      ? copy.voiceover.retakeBtn
                      : copy.voiceover.recordBtn}
                </button>

                <button
                  type="button"
                  data-testid="tuto-vo-upload-btn"
                  disabled={voBusy || recState !== 'idle'}
                  onClick={() => voInputRef.current?.click()}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {voBusy
                    ? copy.voiceover.loadingLabel
                    : scene.voiceover
                      ? copy.voiceover.replaceBtn
                      : copy.voiceover.chooseBtn}
                </button>

                {scene.voiceover && (
                  <button
                    type="button"
                    data-testid="tuto-vo-remove-btn"
                    disabled={recState !== 'idle'}
                    onClick={() => {
                      if (voPreviewRef.current) {
                        voPreviewRef.current.pause();
                        setVoPlayingBlobId(null);
                      }
                      onUpdateScene({ voiceover: null });
                    }}
                    aria-label={copy.voiceover.removeBtn}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Live Microphone Waveform & Elapsed Timer */}
        {recState === 'recording' && (
          <div
            data-testid="tuto-vo-recorder-live"
            className="mt-3 space-y-2 rounded-lg border border-rose-200 bg-white p-3 dark:border-rose-900/60 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-rose-600 dark:text-rose-400">
                {copy.voiceover.recordingLabel}
              </span>
              <div className="flex items-center gap-2.5 font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {recLevelPct}%
                </span>
                <span data-testid="tuto-vo-timer" className="font-semibold text-zinc-950 dark:text-zinc-50">
                  {formatTimelineClock(recElapsedSec)}
                </span>
              </div>
            </div>
            <canvas
              ref={waveformCanvasRef}
              data-testid="tuto-vo-waveform"
              width={320}
              height={40}
              aria-hidden="true"
              className="h-10 w-full rounded bg-zinc-50 dark:bg-zinc-950"
            />
          </div>
        )}

        {voError && (
          <p role="alert" data-testid="tuto-vo-error" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
            {voError}
          </p>
        )}

        {!scene.voiceover ? (
          recState === 'idle' && (
            <p className="mt-2.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {copy.voiceover.emptyHint}
            </p>
          )
        ) : (
          <div
            data-testid="tuto-vo-attached"
            className="mt-3 space-y-2.5 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                {voiceoverUrl && (
                  <button
                    type="button"
                    data-testid="tuto-vo-preview-btn"
                    onClick={handleTogglePreviewVoiceover}
                    aria-label={
                      voPlaying
                        ? copy.voiceover.previewStopBtn
                        : copy.voiceover.previewPlayBtn
                    }
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                  >
                    {voPlaying ? (
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    )}
                  </button>
                )}
                <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                  {scene.voiceover.label}
                </span>
              </div>

              {scene.voiceover.durationSec > 0 && (
                <span className="font-mono tabular-nums text-zinc-500 shrink-0 dark:text-zinc-400">
                  {formatTimelineClock(scene.voiceover.durationSec)}
                </span>
              )}
            </div>

            {voiceoverUrl && (
              <audio
                key={scene.voiceover.blobId}
                ref={voPreviewRef}
                src={voiceoverUrl}
                preload="metadata"
                onPause={() => setVoPlayingBlobId(null)}
                onEnded={() => setVoPlayingBlobId(null)}
                className="hidden"
              />
            )}

            <div>
              <div className="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
                <label htmlFor="tuto-vo-volume">{copy.voiceover.volumeLabel}</label>
                <span className="font-mono tabular-nums">
                  {Math.round(scene.voiceover.volume * 100)}%
                </span>
              </div>
              <input
                id="tuto-vo-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={scene.voiceover.volume}
                onChange={(e) =>
                  scene.voiceover &&
                  onUpdateScene({
                    voiceover: {
                      ...scene.voiceover,
                      volume: clampVolume(Number(e.target.value), 1),
                    },
                  })
                }
                className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
              />
            </div>
          </div>
        )}
      </div>

      {/* Timing & Transition */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3 dark:border-zinc-800 dark:bg-zinc-950/60">
        <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          {copy.sceneEditor.timingHeading}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="tuto-slide-duration"
              className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.sceneEditor.durationLabel}
            </label>
            <input
              id="tuto-slide-duration"
              type="number"
              min={MIN_SLIDE_DURATION_SEC}
              max={MAX_SLIDE_DURATION_SEC}
              step={0.5}
              disabled={isMatchVideoLocked}
              value={isMatchVideoLocked ? effectiveDurationSec : scene.durationSec}
              onChange={(e) =>
                onUpdateScene({
                  durationSec: clampSlideDurationSec(Number(e.target.value)),
                })
              }
              className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums text-zinc-950 focus:border-blue-600 focus:outline-none disabled:bg-zinc-100 disabled:text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:disabled:bg-zinc-900/50"
            />
          </div>

          <div>
            <label
              htmlFor="tuto-slide-transition"
              className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.sceneEditor.transitionLabel}
            </label>
            <select
              id="tuto-slide-transition"
              value={scene.transition}
              onChange={(e) => {
                const nextTransition = e.target.value as TutoSlideTransitionType;
                onUpdateScene({
                  transition: nextTransition,
                  transitionDurationSec:
                    nextTransition === 'none'
                      ? 0
                      : scene.transitionDurationSec > 0
                        ? scene.transitionDurationSec
                        : 0.4,
                });
              }}
              className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
            >
              {TRANSITION_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {copy.transitionNames[t]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tuto-slide-transition-dur"
              className="block text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.sceneEditor.transitionDurationLabel}
            </label>
            <input
              id="tuto-slide-transition-dur"
              type="number"
              min={0}
              max={MAX_TRANSITION_DURATION_SEC}
              step={0.1}
              disabled={scene.transition === 'none'}
              value={scene.transition === 'none' ? 0 : scene.transitionDurationSec}
              onChange={(e) =>
                onUpdateScene({
                  transitionDurationSec: clampTransitionDurationSec(
                    Number(e.target.value)
                  ),
                })
              }
              className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums text-zinc-950 focus:border-blue-600 focus:outline-none disabled:bg-zinc-100 disabled:text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50 dark:disabled:bg-zinc-900/50"
            />
          </div>
        </div>

        {isMatchVideoLocked && (
          <p className="text-[11px] text-blue-700 dark:text-cyan-400">
            {copy.sceneEditor.durationAutoHint}
          </p>
        )}
      </div>

      {/* Chapter Title + Speaker Notes */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tuto-slide-chapter"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.sceneEditor.chapterTitleLabel}
          </label>
          <input
            id="tuto-slide-chapter"
            type="text"
            value={scene.chapterTitle ?? ''}
            placeholder={copy.sceneEditor.chapterTitlePlaceholder}
            onChange={(e) =>
              onUpdateScene({ chapterTitle: e.target.value || undefined })
            }
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>

        <div>
          <label
            htmlFor="tuto-slide-notes"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.sceneEditor.speakerNotesLabel}
          </label>
          <textarea
            id="tuto-slide-notes"
            rows={2}
            value={scene.speakerNotes ?? ''}
            placeholder={copy.sceneEditor.speakerNotesPlaceholder}
            onChange={(e) =>
              onUpdateScene({ speakerNotes: e.target.value || undefined })
            }
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </div>
    </div>
  );
}
