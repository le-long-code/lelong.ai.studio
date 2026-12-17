'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  clampVideoLayerTrims,
  clampVolume,
  getTutoProjectTotalDurationSec,
  type TutoSlideScene,
  type TutoVideoProject,
} from '@/lib/tuto-video';
import type { TutoVideoCopy } from '@/lib/tuto-video-copy';
import {
  buildTutoSceneSpans,
  computeTutoBackgroundAudioGain,
  isSlideSpeechActive,
  mapHybridPlayerKeyAction,
  resolveTutoPlaybackAtTime,
  type HybridPlayerMode,
} from '@/lib/tuto-video-player';
import { formatTimelineClock } from '@/lib/video-builder-timeline';
import TutoSlideStage from './TutoSlideStage';

interface HybridSlidePlayerProps {
  mode: HybridPlayerMode;
  sessionKey: number;
  project: TutoVideoProject;
  initialSlideIndex: number;
  blobUrls: Record<string, string>;
  copy: TutoVideoCopy;
  rootRef: React.RefObject<HTMLDivElement | null>;
  onChangeMode: (nextMode: HybridPlayerMode) => void;
  onRequestFullscreen: () => void;
  onSelectSlide?: (index: number) => void;
}

function getTransitionVariants(
  scene: TutoSlideScene,
  reducedMotion: boolean | null
) {
  if (reducedMotion || scene.transition === 'none') {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
      duration: 0,
    };
  }
  const dur = Math.min(0.45, Math.max(0.15, scene.transitionDurationSec || 0.25));
  if (scene.transition === 'slideleft' || scene.transition === 'wipeleft') {
    return {
      initial: { opacity: 0.7, x: 24 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0.7, x: -24 },
      duration: dur,
    };
  }
  return {
    initial: { opacity: 0.65 },
    animate: { opacity: 1 },
    exit: { opacity: 0.65 },
    duration: dur,
  };
}

function HybridPlayerSession({
  mode,
  project,
  initialSlideIndex,
  blobUrls,
  copy,
  onChangeMode,
  onRequestFullscreen,
  onSelectSlide,
  returningToWindowRef,
}: Omit<HybridSlidePlayerProps, 'rootRef' | 'sessionKey'> & {
  returningToWindowRef: React.RefObject<boolean>;
}) {
  const prefersReducedMotion = useReducedMotion();
  const spans = useMemo(() => buildTutoSceneSpans(project), [project]);
  const totalDurationSec = useMemo(
    () => getTutoProjectTotalDurationSec(project),
    [project]
  );

  const safeInitialIdx = Math.min(
    Math.max(0, initialSlideIndex),
    Math.max(0, project.slides.length - 1)
  );
  const initialStartSec = spans[safeInitialIdx]?.startSec ?? 0;

  const [playheadSec, setPlayheadSec] = useState(initialStartSec);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [masterMuted, setMasterMuted] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [seekSeq, setSeekSeq] = useState(0);

  const activeVideoRef = useRef<HTMLVideoElement | null>(null);
  const preloadVideoRef = useRef<HTMLVideoElement | null>(null);
  const voAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);

  const pos = useMemo(
    () => resolveTutoPlaybackAtTime(project, playheadSec),
    [project, playheadSec]
  );

  const activeIndex = pos?.slideIndex ?? safeInitialIdx;
  const activeScene = pos?.scene ?? project.slides[0];
  const activeVideoLayer =
    activeScene?.media?.kind === 'video' ? activeScene.media : null;
  const activeVideoUrl = activeVideoLayer
    ? blobUrls[activeVideoLayer.blobId]
    : undefined;

  const nextSlide =
    pos?.nextSlideIndex !== null && pos?.nextSlideIndex !== undefined
      ? project.slides[pos.nextSlideIndex]
      : undefined;
  const nextVideoLayer =
    nextSlide?.media?.kind === 'video' ? nextSlide.media : null;
  const nextVideoUrl = nextVideoLayer
    ? blobUrls[nextVideoLayer.blobId]
    : undefined;

  const voUrl = activeScene?.voiceover?.blobId
    ? blobUrls[activeScene.voiceover.blobId]
    : undefined;
  const bgAudioUrl = project.backgroundAudio?.blobId
    ? blobUrls[project.backgroundAudio.blobId]
    : undefined;

  const exitPlayer = useCallback(() => {
    setIsPlaying(false);
    setControlsHidden(false);
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      returningToWindowRef.current = false;
      void document.exitFullscreen().catch(() => {});
    }
    onChangeMode('closed');
  }, [onChangeMode, returningToWindowRef]);

  const exitFullscreenToWindow = useCallback(() => {
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      returningToWindowRef.current = true;
      void document.exitFullscreen().catch(() => {});
    }
    onChangeMode('window');
  }, [onChangeMode, returningToWindowRef]);

  const jumpToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.min(
        Math.max(0, nextIndex),
        Math.max(0, spans.length - 1)
      );
      const startSec = spans[clamped]?.startSec ?? 0;
      setPlayheadSec(startSec);
      setSeekSeq((s) => s + 1);
      onSelectSlide?.(clamped);
    },
    [onSelectSlide, spans]
  );

  // Sync timeline playhead clock using rAF when playing
  useEffect(() => {
    if (!isPlaying || totalDurationSec <= 0) return;

    let rafId = 0;
    let lastTs = performance.now();

    const step = (now: number) => {
      const dtSec = Math.min(0.1, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      setPlayheadSec((prev) => {
        const next = prev + dtSec;
        if (next >= totalDurationSec) {
          if (loop) {
            return 0;
          }
          setIsPlaying(false);
          return totalDurationSec;
        }
        return next;
      });

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, loop, totalDurationSec]);

  // Sync active embedded <video> playback & volume with resolved timeline target
  useEffect(() => {
    const vid = activeVideoRef.current;
    if (!vid || !activeVideoLayer || !activeVideoUrl) return;

    vid.muted = masterMuted || activeVideoLayer.muted;
    vid.volume = clampVolume(activeVideoLayer.volume, 1);

    const targetTime = pos?.videoTargetTimeSec;
    if (typeof targetTime === 'number' && Number.isFinite(targetTime)) {
      const drift = Math.abs(vid.currentTime - targetTime);
      if (drift > 0.35 || !isPlaying) {
        try {
          vid.currentTime = targetTime;
        } catch {
          // Ignore seek before metadata ready
        }
      }
    }

    if (isPlaying) {
      if (vid.paused) {
        void vid.play().catch(() => {});
      }
    } else if (!vid.paused) {
      vid.pause();
    }
  }, [
    activeScene?.id,
    activeVideoLayer,
    activeVideoUrl,
    isPlaying,
    masterMuted,
    pos?.videoTargetTimeSec,
    seekSeq,
  ]);

  // Sync per-slide voiceover <audio>
  useEffect(() => {
    const voEl = voAudioRef.current;
    const vo = activeScene?.voiceover;
    if (!voEl || !vo || !voUrl || !pos) return;

    voEl.muted = masterMuted;
    voEl.volume = clampVolume(vo.volume, 1);

    const withinVo = vo.durationSec <= 0 || pos.localSlideTimeSec < vo.durationSec;
    if (withinVo) {
      const drift = Math.abs(voEl.currentTime - pos.localSlideTimeSec);
      if (drift > 0.45 || !isPlaying) {
        try {
          voEl.currentTime = pos.localSlideTimeSec;
        } catch {
          // Ignore seek before ready
        }
      }
      if (isPlaying && voEl.paused) {
        void voEl.play().catch(() => {});
      } else if (!isPlaying && !voEl.paused) {
        voEl.pause();
      }
    } else if (!voEl.paused) {
      voEl.pause();
    }
  }, [activeScene?.id, activeScene?.voiceover, isPlaying, masterMuted, pos, seekSeq, voUrl]);

  // Sync continuous background music <audio> with automatic speech ducking & fade-out
  useEffect(() => {
    const bgEl = bgAudioRef.current;
    const track = project.backgroundAudio;
    if (!bgEl || !track || !bgAudioUrl || !pos) return;

    const gain = masterMuted
      ? 0
      : computeTutoBackgroundAudioGain(
          track,
          isSlideSpeechActive(activeScene),
          pos.timelineTimeSec,
          pos.totalDurationSec
        );
    bgEl.muted = masterMuted;
    bgEl.volume = clampVolume(gain, 0.25);

    if (track.durationSec > 0) {
      const desiredTime = track.loop
        ? pos.timelineTimeSec % track.durationSec
        : Math.min(track.durationSec, pos.timelineTimeSec);
      if (Math.abs(bgEl.currentTime - desiredTime) > 0.6 || !isPlaying) {
        try {
          bgEl.currentTime = desiredTime;
        } catch {
          // Ignore before metadata ready
        }
      }
    }

    if (isPlaying && (track.loop || track.durationSec <= 0 || pos.timelineTimeSec < track.durationSec)) {
      if (bgEl.paused) {
        void bgEl.play().catch(() => {});
      }
    } else if (!bgEl.paused) {
      bgEl.pause();
    }
  }, [
    activeScene,
    bgAudioUrl,
    isPlaying,
    masterMuted,
    pos,
    project.backgroundAudio,
    seekSeq,
  ]);

  // Pre-seek preloaded next-slide <video> to its trimStartSec for instant transition
  useEffect(() => {
    const preloadEl = preloadVideoRef.current;
    if (!preloadEl || !nextVideoLayer || !nextVideoUrl) return;
    const { trimStartSec } = clampVideoLayerTrims(nextVideoLayer);

    const applyTrimStart = () => {
      try {
        preloadEl.currentTime = trimStartSec;
      } catch {
        // Ignore
      }
    };

    if (preloadEl.readyState >= 1) {
      applyTrimStart();
    } else {
      preloadEl.addEventListener('loadedmetadata', applyTrimStart, { once: true });
      return () => preloadEl.removeEventListener('loadedmetadata', applyTrimStart);
    }
  }, [nextVideoLayer, nextVideoUrl]);

  // Keyboard shortcuts while player is active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditingInput && e.key !== 'Escape') return;

      const action = mapHybridPlayerKeyAction(e.key, {
        mode,
        controlsHidden,
      });
      if (action.type === 'none') return;

      e.preventDefault();
      switch (action.type) {
        case 'toggle-play':
          setIsPlaying((p) => {
            if (!p && playheadSec >= totalDurationSec && totalDurationSec > 0) {
              setPlayheadSec(0);
              setSeekSeq((s) => s + 1);
            }
            return !p;
          });
          break;
        case 'prev-slide':
          jumpToSlide(activeIndex > 0 ? activeIndex - 1 : project.slides.length - 1);
          break;
        case 'next-slide':
          jumpToSlide(activeIndex + 1 < project.slides.length ? activeIndex + 1 : 0);
          break;
        case 'first-slide':
          jumpToSlide(0);
          break;
        case 'last-slide':
          jumpToSlide(Math.max(0, project.slides.length - 1));
          break;
        case 'toggle-hud':
          setControlsHidden((h) => !h);
          break;
        case 'toggle-fullscreen':
          if (mode === 'fullscreen') {
            exitFullscreenToWindow();
          } else {
            onRequestFullscreen();
          }
          break;
        case 'toggle-mute':
          setMasterMuted((m) => !m);
          break;
        case 'exit':
          exitPlayer();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeIndex,
    controlsHidden,
    exitFullscreenToWindow,
    exitPlayer,
    jumpToSlide,
    mode,
    onRequestFullscreen,
    playheadSec,
    project.slides.length,
    totalDurationSec,
  ]);

  if (!activeScene || !pos) return null;

  const isWide = project.aspectRatio === '16:9';
  const stageMaxWidthClass = isWide
    ? 'max-w-[min(94vw,calc(74vh*1.778))]'
    : 'max-w-[min(92vw,calc(74vh*0.5625))]';
  const anim = getTransitionVariants(activeScene, prefersReducedMotion);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        mode === 'fullscreen'
          ? copy.player.fullscreenTitle
          : copy.player.windowTitle
      }
      className="fixed inset-0 z-50 flex flex-col justify-between bg-zinc-950 text-zinc-50"
    >
      {/* Preloaded Next-Slide Video + Audio Elements */}
      {nextVideoUrl && nextVideoLayer && (
        <video
          ref={preloadVideoRef}
          src={nextVideoUrl}
          preload="auto"
          muted
          playsInline
          aria-hidden="true"
          data-testid="tuto-player-preload-video"
          className="hidden"
        />
      )}
      {voUrl && (
        <audio
          ref={voAudioRef}
          src={voUrl}
          preload="auto"
          aria-hidden="true"
          className="hidden"
        />
      )}
      {bgAudioUrl && (
        <audio
          ref={bgAudioRef}
          src={bgAudioUrl}
          loop={Boolean(project.backgroundAudio?.loop)}
          preload="auto"
          aria-hidden="true"
          className="hidden"
        />
      )}

      {/* Top HUD Bar */}
      {!controlsHidden ? (
        <div
          data-testid="tuto-player-top-hud"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 bg-zinc-950/90 px-4 py-3 sm:px-6"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate text-sm font-semibold text-zinc-100">
              {project.title}
            </span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-zinc-400 shrink-0">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(project.slides.length).padStart(2, '0')}
            </span>
            {nextVideoUrl && (
              <>
                <span aria-hidden="true" className="hidden sm:inline text-zinc-700">
                  ·
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400">
                  <Film className="h-3 w-3" aria-hidden="true" />
                  {copy.player.preloadHint}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNotes((n) => !n)}
              aria-pressed={showNotes}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                showNotes
                  ? 'border-cyan-500/60 bg-cyan-950/40 text-cyan-300'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.player.notesBtn}
            </button>

            <button
              type="button"
              data-testid="tuto-player-hide-hud-btn"
              onClick={() => setControlsHidden(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.player.hideHudBtn}
            </button>

            {mode === 'fullscreen' ? (
              <button
                type="button"
                onClick={exitFullscreenToWindow}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.player.exitFullscreenBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={onRequestFullscreen}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.player.enterFullscreenBtn}
              </button>
            )}

            <button
              type="button"
              data-testid="tuto-player-close-btn"
              onClick={exitPlayer}
              aria-label={copy.player.closeBtn}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              {copy.player.closeBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="pointer-events-none flex justify-end p-4">
          <button
            type="button"
            data-testid="tuto-player-show-hud-btn"
            onClick={() => setControlsHidden(false)}
            aria-label={copy.player.showHudBtn}
            className="pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800/80 bg-zinc-900/80 px-3 py-1.5 text-xs font-semibold text-zinc-200 opacity-15 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.player.showHudBtn}
          </button>
        </div>
      )}

      {/* Center Stage + Optional Notes Panel */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeScene.id}
            initial={anim.initial}
            animate={anim.animate}
            exit={anim.exit}
            transition={{ duration: anim.duration }}
            className={`w-full ${stageMaxWidthClass}`}
          >
            <TutoSlideStage
              project={project}
              scene={activeScene}
              slideIndex={activeIndex}
              videoUrl={activeVideoUrl}
              videoRef={activeVideoRef}
              interactiveVideo
              className="shadow-2xl"
              testId="tuto-player-stage"
            />
          </motion.div>
        </AnimatePresence>

        {showNotes && !controlsHidden && (
          <aside
            aria-label={copy.player.notesBtn}
            className="absolute right-4 bottom-4 z-20 max-h-48 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-900/95 p-3.5 text-xs leading-relaxed text-zinc-200 shadow-xl"
          >
            <p className="mb-1 font-semibold text-cyan-400">
              {copy.player.notesBtn}
            </p>
            <p className="whitespace-pre-wrap">
              {activeScene.speakerNotes?.trim() || copy.player.noNotesHint}
            </p>
          </aside>
        )}
      </div>

      {/* Bottom Timeline Scrubber & Transport Controls */}
      {!controlsHidden && (
        <div
          data-testid="tuto-player-bottom-hud"
          className="border-t border-zinc-800/80 bg-zinc-950/90 px-4 py-3 sm:px-6"
        >
          <div className="mx-auto flex max-w-4xl flex-col gap-2.5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tabular-nums text-zinc-300 shrink-0">
                {formatTimelineClock(pos.timelineTimeSec, false)}
              </span>
              <input
                type="range"
                aria-label={copy.player.scrubAria}
                min={0}
                max={Math.max(0.1, totalDurationSec)}
                step={0.05}
                value={pos.timelineTimeSec}
                onChange={(e) => {
                  setPlayheadSec(Number(e.target.value));
                  setSeekSeq((s) => s + 1);
                }}
                className="h-2 w-full cursor-pointer accent-cyan-400"
              />
              <span className="font-mono text-xs tabular-nums text-zinc-500 shrink-0">
                {formatTimelineClock(pos.totalDurationSec, false)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => jumpToSlide(0)}
                  aria-label={copy.player.restartBtn}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    jumpToSlide(
                      activeIndex > 0
                        ? activeIndex - 1
                        : project.slides.length - 1
                    )
                  }
                  aria-label={copy.player.prevSlideAria}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="tuto-player-play-toggle"
                  onClick={() =>
                    setIsPlaying((p) => {
                      if (!p && playheadSec >= totalDurationSec && totalDurationSec > 0) {
                        setPlayheadSec(0);
                        setSeekSeq((s) => s + 1);
                      }
                      return !p;
                    })
                  }
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isPlaying ? copy.player.pauseBtn : copy.player.playBtn}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    jumpToSlide(
                      activeIndex + 1 < project.slides.length
                        ? activeIndex + 1
                        : 0
                    )
                  }
                  aria-label={copy.player.nextSlideAria}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMasterMuted((m) => !m)}
                  aria-pressed={masterMuted}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    masterMuted
                      ? 'border-amber-500/60 bg-amber-950/40 text-amber-300'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  {masterMuted ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {masterMuted ? copy.player.unmuteAllBtn : copy.player.muteAllBtn}
                </button>

                <button
                  type="button"
                  onClick={() => setLoop((l) => !l)}
                  aria-pressed={loop}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                    loop
                      ? 'border-cyan-500/60 bg-cyan-950/40 text-cyan-300'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                  {loop ? copy.player.loopOnLabel : copy.player.loopOffLabel}
                </button>
              </div>
            </div>

            <p className="hidden text-center font-mono text-[11px] text-zinc-500 sm:block">
              {copy.player.keyboardHint}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HybridSlidePlayer({
  mode,
  sessionKey,
  project,
  initialSlideIndex,
  blobUrls,
  copy,
  rootRef,
  onChangeMode,
  onRequestFullscreen,
  onSelectSlide,
}: HybridSlidePlayerProps) {
  const returningToWindowRef = useRef(false);

  // Sync browser Esc exit from native Fullscreen API
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && mode === 'fullscreen') {
        if (returningToWindowRef.current) {
          returningToWindowRef.current = false;
          onChangeMode('window');
        } else {
          onChangeMode('closed');
        }
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [mode, onChangeMode]);

  return (
    <div
      ref={rootRef}
      data-testid="tuto-hybrid-player-root"
      data-player-mode={mode}
      className={mode === 'closed' ? 'hidden' : undefined}
      aria-hidden={mode === 'closed' ? true : undefined}
    >
      {mode !== 'closed' && (
        <HybridPlayerSession
          key={sessionKey}
          mode={mode}
          project={project}
          initialSlideIndex={initialSlideIndex}
          blobUrls={blobUrls}
          copy={copy}
          onChangeMode={onChangeMode}
          onRequestFullscreen={onRequestFullscreen}
          onSelectSlide={onSelectSlide}
          returningToWindowRef={returningToWindowRef}
        />
      )}
    </div>
  );
}
