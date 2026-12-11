'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  SLIDE_THEMES,
  type LinkedInDeck,
  type LinkedInSlide,
} from '@/lib/linkedin-slides';

interface SlidePreviewCardProps {
  deck: LinkedInDeck;
  slide: LinkedInSlide;
  slideIndex: number;
  prevAria: string;
  nextAria: string;
  counterPrefix: string;
  onSelectSlide: (index: number) => void;
}

export default function SlidePreviewCard({
  deck,
  slide,
  slideIndex,
  prevAria,
  nextAria,
  counterPrefix,
  onSelectSlide,
}: SlidePreviewCardProps) {
  const theme = SLIDE_THEMES[deck.themeId];
  const total = deck.slides.length;
  const isWide = deck.aspectRatio === '16:9';

  const aspectClass =
    deck.aspectRatio === '4:5'
      ? 'aspect-[4/5] max-w-[388px]'
      : deck.aspectRatio === '1:1'
        ? 'aspect-square max-w-[420px]'
        : 'aspect-[16/9] max-w-[540px]';

  const authorLine = [deck.authorName.trim(), deck.authorHandle.trim()]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="space-y-4">
      {/* Live WYSIWYG Slide Frame */}
      <div className="flex justify-center">
        <div
          data-testid="linkedin-slide-preview"
          data-aspect={deck.aspectRatio}
          data-theme={deck.themeId}
          className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border p-5 sm:p-7 transition-colors duration-150 ${aspectClass}`}
          style={{
            backgroundColor: theme.backgroundHex,
            color: theme.textHex,
            borderColor: theme.borderHex,
          }}
        >
          {/* Top Accent Bar */}
          <div
            className="absolute inset-x-0 top-0 h-1.5"
            style={{ backgroundColor: theme.accentHex }}
          />

          {/* Slide Header */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <p
              className="truncate text-[11px] font-semibold sm:text-xs"
              style={{ color: theme.accentHex }}
            >
              {slide.eyebrow || '\u00A0'}
            </p>
            {deck.showSlideNumbers && (
              <span
                className="font-mono text-[11px] font-semibold tabular-nums shrink-0 sm:text-xs"
                style={{ color: theme.mutedTextHex }}
              >
                {String(slideIndex + 1).padStart(2, '0')} /{' '}
                {String(total).padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Slide Body by Layout */}
          <div className="my-auto flex flex-col justify-center py-3">
            {slide.layout === 'cover' && (
              <div className="space-y-3 sm:space-y-4">
                <h2
                  className={`font-display font-bold leading-[1.15] tracking-tight [text-wrap:balance] ${
                    isWide ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[28px]'
                  }`}
                >
                  {slide.headline}
                </h2>
                {slide.body.trim() && (
                  <p
                    className="text-xs leading-relaxed sm:text-sm"
                    style={{ color: theme.mutedTextHex }}
                  >
                    {slide.body}
                  </p>
                )}
                {slide.ctaLabel.trim() && (
                  <div className="pt-1">
                    <span
                      className="inline-block rounded-lg px-3.5 py-2 text-xs font-semibold"
                      style={{
                        backgroundColor: theme.accentHex,
                        color: theme.accentContrastHex,
                      }}
                    >
                      {slide.ctaLabel}
                    </span>
                  </div>
                )}
              </div>
            )}

            {slide.layout === 'metric' && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold leading-snug sm:text-xl [text-wrap:balance]">
                  {slide.headline}
                </h2>
                <div
                  className="rounded-xl border p-4 sm:p-5"
                  style={{
                    backgroundColor: theme.surfaceHex,
                    borderColor: theme.borderHex,
                  }}
                >
                  <p
                    className="font-mono text-4xl font-bold tracking-tight tabular-nums sm:text-5xl"
                    style={{ color: theme.accentHex }}
                  >
                    {slide.metricValue || '100%'}
                  </p>
                  {slide.metricLabel.trim() && (
                    <p
                      className="mt-1.5 text-xs font-medium sm:text-sm"
                      style={{ color: theme.mutedTextHex }}
                    >
                      {slide.metricLabel}
                    </p>
                  )}
                </div>
                {slide.body.trim() && (
                  <p
                    className="text-xs leading-relaxed sm:text-sm"
                    style={{ color: theme.mutedTextHex }}
                  >
                    {slide.body}
                  </p>
                )}
              </div>
            )}

            {slide.layout === 'comparison' && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold leading-snug sm:text-xl [text-wrap:balance]">
                  {slide.headline}
                </h2>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div
                    className="rounded-lg border p-3"
                    style={{
                      backgroundColor: theme.surfaceHex,
                      borderColor: theme.borderHex,
                    }}
                  >
                    <p
                      className="text-xs font-bold"
                      style={{ color: theme.mutedTextHex }}
                    >
                      {slide.leftTitle || 'Avoid'}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-[11px] leading-snug sm:text-xs">
                      {slide.leftItems.slice(0, 4).map((item, i) => (
                        <li key={`${slide.id}-l-${i}`}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div
                    className="rounded-lg border-2 p-3"
                    style={{
                      backgroundColor: theme.surfaceHex,
                      borderColor: theme.accentHex,
                    }}
                  >
                    <p
                      className="text-xs font-bold"
                      style={{ color: theme.accentHex }}
                    >
                      {slide.rightTitle || 'Do This'}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-[11px] leading-snug sm:text-xs">
                      {slide.rightItems.slice(0, 4).map((item, i) => (
                        <li key={`${slide.id}-r-${i}`}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {slide.layout === 'code' && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold leading-snug sm:text-xl [text-wrap:balance]">
                  {slide.headline}
                </h2>
                {slide.body.trim() && (
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: theme.mutedTextHex }}
                  >
                    {slide.body}
                  </p>
                )}
                <pre
                  className="overflow-x-auto rounded-lg p-3.5 font-mono text-[11px] leading-relaxed sm:text-xs"
                  style={{
                    backgroundColor: theme.codeBgHex,
                    color: theme.codeTextHex,
                  }}
                >
                  <code>{slide.codeSnippet}</code>
                </pre>
                {slide.codeCaption.trim() && (
                  <p
                    className="text-[11px] font-medium sm:text-xs"
                    style={{ color: theme.mutedTextHex }}
                  >
                    {slide.codeCaption}
                  </p>
                )}
              </div>
            )}

            {(slide.layout === 'points' ||
              slide.layout === 'steps' ||
              slide.layout === 'cta') && (
              <div className="space-y-3">
                <h2 className="font-display text-lg font-bold leading-snug sm:text-xl [text-wrap:balance]">
                  {slide.headline}
                </h2>
                {slide.body.trim() && (
                  <p
                    className="text-xs leading-relaxed sm:text-sm"
                    style={{ color: theme.mutedTextHex }}
                  >
                    {slide.body}
                  </p>
                )}
                {slide.items.length > 0 && (
                  <ul className="space-y-2">
                    {slide.items.slice(0, 4).map((item, idx) => (
                      <li
                        key={`${slide.id}-item-${idx}`}
                        className="flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs leading-snug sm:text-[13px]"
                        style={{
                          backgroundColor: theme.surfaceHex,
                          borderColor: theme.borderHex,
                        }}
                      >
                        {slide.layout === 'steps' ? (
                          <span
                            className="font-mono text-xs font-bold tabular-nums shrink-0"
                            style={{ color: theme.accentHex }}
                          >
                            0{idx + 1}
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: theme.accentHex }}
                          />
                        )}
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {slide.layout === 'cta' && slide.ctaLabel.trim() && (
                  <div className="pt-1">
                    <span
                      className="inline-block rounded-lg px-3.5 py-2 text-xs font-semibold"
                      style={{
                        backgroundColor: theme.accentHex,
                        color: theme.accentContrastHex,
                      }}
                    >
                      {slide.ctaLabel}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Slide Footer */}
          <div
            className="flex items-center justify-between gap-2 border-t pt-3 text-[11px]"
            style={{ borderColor: theme.borderHex }}
          >
            <span className="truncate font-semibold">{authorLine || '\u00A0'}</span>
            {deck.showSwipeHint && slideIndex < total - 1 ? (
              <span
                className="font-mono font-semibold shrink-0"
                style={{ color: theme.accentHex }}
              >
                Swipe →
              </span>
            ) : (
              <span
                className="truncate"
                style={{ color: theme.mutedTextHex }}
              >
                {deck.authorRole}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Prev / Next + Slide Pill Selector */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-[#111114]">
        <button
          type="button"
          onClick={() => onSelectSlide(Math.max(0, slideIndex - 1))}
          disabled={slideIndex === 0}
          aria-label={prevAria}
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
                aria-label={`${counterPrefix} ${idx + 1}`}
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
          aria-label={nextAria}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
