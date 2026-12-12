'use client';

import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MonitorPlay,
  PictureInPicture2,
} from 'lucide-react';
import type { LinkedInDeck, LinkedInSlide } from '@/lib/linkedin-slides';
import type { LinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import SlideStageCard from './SlideStageCard';

interface SlidePreviewCardProps {
  deck: LinkedInDeck;
  slide: LinkedInSlide;
  slideIndex: number;
  copy: LinkedInSlidesCopy;
  onSelectSlide: (index: number) => void;
  onOpenTheater: () => void;
  onOpenFloating: () => void;
  onOpenFullscreen: () => void;
}

export default function SlidePreviewCard({
  deck,
  slide,
  slideIndex,
  copy,
  onSelectSlide,
  onOpenTheater,
  onOpenFloating,
  onOpenFullscreen,
}: SlidePreviewCardProps) {
  const total = deck.slides.length;

  const widthClass =
    deck.aspectRatio === '4:5'
      ? 'max-w-[388px]'
      : deck.aspectRatio === '1:1'
        ? 'max-w-[420px]'
        : 'max-w-[540px]';

  return (
    <div className="space-y-3">
      {/* Live WYSIWYG Slide Frame */}
      <div className="flex justify-center">
        <SlideStageCard
          deck={deck}
          slide={slide}
          slideIndex={slideIndex}
          className={widthClass}
          testId="linkedin-slide-preview"
        />
      </div>

      {/* Prev / Next + Slide Pill Selector */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-[#111114]">
        <button
          type="button"
          onClick={() => onSelectSlide(Math.max(0, slideIndex - 1))}
          disabled={slideIndex === 0}
          aria-label={copy.slideNav.prevSlideAria}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {deck.slides.map((s, idx) => {
            const active = idx === slideIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectSlide(idx)}
                aria-label={`${copy.slideNav.slideCounterPrefix} ${idx + 1}`}
                aria-current={active ? 'step' : undefined}
                className={`h-9 min-w-9 rounded-lg px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-blue-600 text-white dark:bg-blue-500'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSelectSlide(Math.min(total - 1, slideIndex + 1))}
          disabled={slideIndex >= total - 1}
          aria-label={copy.slideNav.nextSlideAria}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Presentation Player Triggers */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onOpenTheater}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <MonitorPlay className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.player.theaterBtn}</span>
        </button>

        <button
          type="button"
          onClick={onOpenFloating}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <PictureInPicture2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.player.floatingBtn}</span>
        </button>

        <button
          type="button"
          onClick={onOpenFullscreen}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.player.fullscreenBtn}</span>
        </button>
      </div>
    </div>
  );
}
