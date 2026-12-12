'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  MonitorPlay,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { LinkedInDeck } from '@/lib/linkedin-slides';
import type { LinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import {
  clampFloatingPosition,
  computeAutoPlayProgressPercent,
  getDefaultFloatingPosition,
  getFloatingWindowDimensions,
  mapPlayerKeyboardAction,
  PLAYER_INTERVAL_OPTIONS,
  resolveNextPlayerSlideIndex,
  resolvePrevPlayerSlideIndex,
  type FloatingWindowPosition,
  type FloatingWindowSize,
  type PlayerIntervalSeconds,
  type PlayerMode,
  type ViewportBounds,
} from '@/lib/linkedin-slides-player';
import SlideStageCard from './SlideStageCard';

interface DeckPlayerProps {
  mode: PlayerMode;
  deck: LinkedInDeck;
  slideIndex: number;
  copy: LinkedInSlidesCopy;
  rootRef: React.RefObject<HTMLDivElement | null>;
  onSelectSlide: (index: number) => void;
  onChangeMode: (nextMode: PlayerMode) => void;
  onRequestFullscreen: () => void;
}

export default function DeckPlayer({
  mode,
  deck,
  slideIndex,
  copy,
  rootRef,
  onSelectSlide,
  onChangeMode,
  onRequestFullscreen,
}: DeckPlayerProps) {
  const prefersReducedMotion = useReducedMotion();
  const totalSlides = deck.slides.length;
  const safeIndex = Math.min(slideIndex, Math.max(0, totalSlides - 1));
  const activeSlide = deck.slides[safeIndex] ?? deck.slides[0];

  const [isPlaying, setIsPlaying] = useState(false);
  const [intervalSeconds, setIntervalSeconds] =
    useState<PlayerIntervalSeconds>(5);
  const [loop, setLoop] = useState(true);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [controlsHidden, setControlsHidden] = useState(false);

  const [floatingSize, setFloatingSize] =
    useState<FloatingWindowSize>('compact');
  const [customFloatingPos, setCustomFloatingPos] =
    useState<FloatingWindowPosition | null>(null);
  const [viewport, setViewport] = useState<ViewportBounds>(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 800 }
  );

  const dragOffsetRef = useRef<{ dx: number; dy: number } | null>(null);

  const effectivePlaying = isPlaying && mode !== 'closed';
  const effectiveControlsHidden =
    controlsHidden && mode !== 'floating' && mode !== 'closed';

  const resolvedFloatingPos = customFloatingPos
    ? clampFloatingPosition(customFloatingPos, floatingSize, viewport)
    : getDefaultFloatingPosition(floatingSize, viewport);

  // Track viewport resize cleanly via external event callback
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sync native browser Fullscreen API exits (e.g. pressing browser Esc)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleFullscreenChange = () => {
      const activeFullscreenEl = document.fullscreenElement;
      if (!activeFullscreenEl && mode === 'fullscreen') {
        setIsPlaying(false);
        setControlsHidden(false);
        onChangeMode('closed');
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [mode, onChangeMode]);

  const exitPlayer = useCallback(() => {
    setIsPlaying(false);
    setControlsHidden(false);
    setElapsedMs(0);
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    onChangeMode('closed');
  }, [onChangeMode]);

  const exitFullscreenToTheater = useCallback(() => {
    if (typeof document !== 'undefined' && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    onChangeMode('theater');
  }, [onChangeMode]);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      setElapsedMs(0);
      onSelectSlide(nextIndex);
    },
    [onSelectSlide]
  );

  // Auto-play tick interval — resets naturally per slide and stops cleanly without effect setState
  useEffect(() => {
    if (!effectivePlaying || totalSlides <= 1) return;

    const tickMs = 50;
    let localElapsed = 0;

    const timer = window.setInterval(() => {
      localElapsed += tickMs;
      if (localElapsed >= intervalSeconds * 1000) {
        localElapsed = 0;
        setElapsedMs(0);
        const targetSlide = resolveNextPlayerSlideIndex(
          safeIndex,
          totalSlides,
          loop
        );
        if (targetSlide === null) {
          setIsPlaying(false);
          return;
        }
        onSelectSlide(targetSlide);
      } else {
        setElapsedMs(localElapsed);
      }
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [effectivePlaying, intervalSeconds, loop, safeIndex, totalSlides, onSelectSlide]);

  // Global keyboard shortcuts when player is open
  useEffect(() => {
    if (mode === 'closed') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      // In floating mode, never intercept typing inside the editor workspace
      if (mode === 'floating' && isEditingInput) {
        return;
      }

      const action = mapPlayerKeyboardAction(e.key, {
        mode,
        controlsHidden: effectiveControlsHidden,
      });
      if (action.type === 'none') return;

      e.preventDefault();
      switch (action.type) {
        case 'next': {
          const nextIdx = resolveNextPlayerSlideIndex(
            safeIndex,
            totalSlides,
            true
          );
          if (nextIdx !== null) goToSlide(nextIdx);
          break;
        }
        case 'prev': {
          goToSlide(resolvePrevPlayerSlideIndex(safeIndex, totalSlides, true));
          break;
        }
        case 'first':
          goToSlide(0);
          break;
        case 'last':
          goToSlide(Math.max(0, totalSlides - 1));
          break;
        case 'toggle-play':
          setElapsedMs(0);
          setIsPlaying((prev) => !prev);
          break;
        case 'toggle-hud':
          if (mode !== 'floating') {
            setControlsHidden((prev) => !prev);
          }
          break;
        case 'toggle-fullscreen':
          if (mode === 'fullscreen') {
            exitFullscreenToTheater();
          } else {
            onRequestFullscreen();
          }
          break;
        case 'exit':
          exitPlayer();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    mode,
    effectiveControlsHidden,
    safeIndex,
    totalSlides,
    goToSlide,
    exitPlayer,
    exitFullscreenToTheater,
    onRequestFullscreen,
  ]);

  // Floating window pointer drag handlers
  function handleFloatingDragStart(e: React.PointerEvent<HTMLDivElement>) {
    if (mode !== 'floating') return;
    if ((e.target as HTMLElement).closest('button, select')) return;
    e.preventDefault();
    dragOffsetRef.current = {
      dx: e.clientX - resolvedFloatingPos.x,
      dy: e.clientY - resolvedFloatingPos.y,
    };

    const handlePointerMove = (moveEvent: PointerEvent) => {
      if (!dragOffsetRef.current) return;
      const currentViewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      setCustomFloatingPos(
        clampFloatingPosition(
          {
            x: moveEvent.clientX - dragOffsetRef.current.dx,
            y: moveEvent.clientY - dragOffsetRef.current.dy,
          },
          floatingSize,
          currentViewport
        )
      );
    };

    const handlePointerUp = () => {
      dragOffsetRef.current = null;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  }

  const progressPercent = effectivePlaying
    ? computeAutoPlayProgressPercent(elapsedMs, intervalSeconds)
    : 0;

  const stageMaxWidthClass =
    deck.aspectRatio === '4:5'
      ? 'max-w-[min(92vw,calc(74vh*0.8))]'
      : deck.aspectRatio === '1:1'
        ? 'max-w-[min(92vw,74vh)]'
        : 'max-w-[min(94vw,calc(74vh*1.778))]';

  const floatingDims = getFloatingWindowDimensions(floatingSize, viewport);

  function handleStepPrev() {
    goToSlide(resolvePrevPlayerSlideIndex(safeIndex, totalSlides, true));
  }

  function handleStepNext() {
    const nextIdx = resolveNextPlayerSlideIndex(safeIndex, totalSlides, true);
    if (nextIdx !== null) goToSlide(nextIdx);
  }

  function handleTogglePlay() {
    setElapsedMs(0);
    setIsPlaying((p) => !p);
  }

  // Always keep rootRef mounted so requestFullscreen() targets a mounted container
  if (mode === 'closed' || !activeSlide) {
    return (
      <div
        ref={rootRef}
        data-testid="linkedin-deck-player-root"
        data-player-mode="closed"
        className="hidden"
        aria-hidden="true"
      />
    );
  }

  if (mode === 'floating') {
    return (
      <div
        ref={rootRef}
        data-testid="linkedin-deck-player-root"
        data-player-mode="floating"
        role="region"
        aria-label={copy.player.floatingTitle}
        style={{
          left: `${resolvedFloatingPos.x}px`,
          top: `${resolvedFloatingPos.y}px`,
          width: `${floatingDims.width}px`,
        }}
        className="fixed z-50 flex max-h-[calc(100vh-24px)] flex-col overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-xl dark:border-zinc-700 dark:bg-[#111114]"
      >
        {/* Draggable Floating Header */}
        <div
          onPointerDown={handleFloatingDragStart}
          className="flex cursor-grab items-center justify-between gap-1.5 border-b border-zinc-200 bg-zinc-50 px-2.5 py-1.5 active:cursor-grabbing dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <PictureInPicture2
              className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400"
              aria-hidden="true"
            />
            <span className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {copy.player.switchFloatingBtn}
            </span>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-zinc-500 shrink-0 dark:text-zinc-400">
              {String(safeIndex + 1).padStart(2, '0')}/
              {String(totalSlides).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                const nextSize =
                  floatingSize === 'compact' ? 'large' : 'compact';
                setFloatingSize(nextSize);
                if (customFloatingPos) {
                  setCustomFloatingPos(
                    clampFloatingPosition(customFloatingPos, nextSize, viewport)
                  );
                }
              }}
              aria-label={
                floatingSize === 'compact'
                  ? copy.player.largeSizeBtn
                  : copy.player.compactSizeBtn
              }
              title={
                floatingSize === 'compact'
                  ? copy.player.largeSizeBtn
                  : copy.player.compactSizeBtn
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-xs font-mono font-semibold text-zinc-700 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {floatingSize === 'compact' ? 'L' : 'S'}
            </button>

            <button
              type="button"
              onClick={() => onChangeMode('theater')}
              aria-label={copy.player.switchTheaterBtn}
              title={copy.player.switchTheaterBtn}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onRequestFullscreen}
              aria-label={copy.player.enterFullscreenBtn}
              title={copy.player.enterFullscreenBtn}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={exitPlayer}
              aria-label={copy.player.closeBtn}
              title={copy.player.closeBtn}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Live Slide Stage */}
        <div className="bg-zinc-100 p-2.5 dark:bg-zinc-950">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSlide.id}
              initial={prefersReducedMotion ? false : { opacity: 0.7 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0.7 }}
              transition={{ duration: 0.14 }}
            >
              <SlideStageCard
                deck={deck}
                slide={activeSlide}
                slideIndex={safeIndex}
                compact={floatingSize === 'compact'}
                testId="linkedin-player-slide"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Auto-Play Progress Track */}
        <div className="h-0.5 w-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full origin-left bg-blue-600 dark:bg-cyan-400"
            style={{ transform: `scaleX(${progressPercent / 100})` }}
          />
        </div>

        {/* Slim Playback Footer */}
        <div className="flex items-center justify-between gap-2 px-2.5 py-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleStepPrev}
              aria-label={copy.slideNav.prevSlideAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={
                effectivePlaying ? copy.player.pauseBtn : copy.player.playBtn
              }
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-blue-600 px-2.5 text-xs font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {effectivePlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {effectivePlaying ? copy.player.pauseBtn : copy.player.playBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={handleStepNext}
              aria-label={copy.slideNav.nextSlideAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <label htmlFor="floating-interval-select" className="sr-only">
              {copy.player.intervalLabel}
            </label>
            <select
              id="floating-interval-select"
              value={intervalSeconds}
              onChange={(e) => {
                setElapsedMs(0);
                setIntervalSeconds(
                  Number(e.target.value) as PlayerIntervalSeconds
                );
              }}
              className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-2 font-mono text-xs font-semibold text-zinc-800 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              {PLAYER_INTERVAL_OPTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}s
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setLoop((l) => !l)}
              aria-pressed={loop}
              aria-label={
                loop ? copy.player.loopOnLabel : copy.player.loopOffLabel
              }
              title={
                loop ? copy.player.loopOnLabel : copy.player.loopOffLabel
              }
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                loop
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-cyan-400 dark:bg-cyan-950/30 dark:text-cyan-300'
                  : 'border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Theater Window & Full-Screen Presentation Modes
  const isFullscreenMode = mode === 'fullscreen';
  const dialogLabel = isFullscreenMode
    ? copy.player.fullscreenTitle
    : copy.player.theaterTitle;

  return (
    <div
      ref={rootRef}
      data-testid="linkedin-deck-player-root"
      data-player-mode={mode}
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-zinc-950 text-zinc-50"
    >
      {/* Top Bar (hidden in clean screen-recording mode) */}
      {!effectiveControlsHidden ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 bg-zinc-950/90 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="truncate text-sm font-semibold text-zinc-100">
              {deck.title}
            </span>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-zinc-400 shrink-0">
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(totalSlides).padStart(2, '0')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setControlsHidden(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.player.hideControlsBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                if (
                  typeof document !== 'undefined' &&
                  document.fullscreenElement
                ) {
                  void document.exitFullscreen().catch(() => {});
                }
                onChangeMode('floating');
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <PictureInPicture2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.player.switchFloatingBtn}
            </button>

            {isFullscreenMode ? (
              <button
                type="button"
                onClick={exitFullscreenToTheater}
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
              onClick={exitPlayer}
              aria-label={copy.player.closeBtn}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              {copy.modals.closeBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="pointer-events-none flex justify-end p-4">
          <button
            type="button"
            onClick={() => setControlsHidden(false)}
            aria-label={copy.player.showControlsBtn}
            className="pointer-events-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-800/80 bg-zinc-900/80 px-3 py-1.5 text-xs font-semibold text-zinc-200 opacity-15 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.player.showControlsBtn}
          </button>
        </div>
      )}

      {/* Center Clean Presentation Slide Canvas */}
      <div className="flex flex-1 items-center justify-center overflow-hidden px-4 py-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSlide.id}
            initial={
              prefersReducedMotion ? false : { opacity: 0.65, scale: 0.985 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion ? undefined : { opacity: 0.65, scale: 0.985 }
            }
            transition={{ duration: 0.16 }}
            className={`w-full ${stageMaxWidthClass}`}
          >
            <SlideStageCard
              deck={deck}
              slide={activeSlide}
              slideIndex={safeIndex}
              className="shadow-2xl"
              testId="linkedin-player-slide"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Playback & Timer Bar (hidden in clean screen-recording mode) */}
      {!effectiveControlsHidden && (
        <div className="border-t border-zinc-800/80 bg-zinc-950/90 px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-4xl flex-col gap-2.5">
            {effectivePlaying && (
              <div className="h-0.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full origin-left bg-cyan-400"
                  style={{ transform: `scaleX(${progressPercent / 100})` }}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleStepPrev}
                  aria-label={copy.slideNav.prevSlideAria}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  {effectivePlaying ? (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4" aria-hidden="true" />
                  )}
                  {effectivePlaying
                    ? copy.player.pauseBtn
                    : copy.player.playBtn}
                </button>

                <button
                  type="button"
                  onClick={handleStepNext}
                  aria-label={copy.slideNav.nextSlideAria}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-zinc-400">
                  {copy.player.intervalLabel}
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-zinc-900 p-1">
                  {PLAYER_INTERVAL_OPTIONS.map((sec) => {
                    const selected = intervalSeconds === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setElapsedMs(0);
                          setIntervalSeconds(sec);
                        }}
                        aria-pressed={selected}
                        className={`h-8 rounded-md px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                          selected
                            ? 'bg-zinc-700 text-white'
                            : 'text-zinc-400 hover:text-zinc-100'
                        }`}
                      >
                        {sec}s
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setLoop((l) => !l)}
                  aria-pressed={loop}
                  aria-label={
                    loop ? copy.player.loopOnLabel : copy.player.loopOffLabel
                  }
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
