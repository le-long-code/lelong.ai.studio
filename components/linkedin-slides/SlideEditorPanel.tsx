'use client';

import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from 'lucide-react';
import type {
  LinkedInSlide,
  SlideLayoutType,
} from '@/lib/linkedin-slides';
import type { LinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import type { Locale } from '@/lib/i18n';
import SlideVisualPicker from './SlideVisualPicker';

interface SlideEditorPanelProps {
  slide: LinkedInSlide;
  slideIndex: number;
  totalSlides: number;
  firstComment: string;
  locale: Locale;
  copy: LinkedInSlidesCopy;
  onUpdateSlide: (patch: Partial<LinkedInSlide>) => void;
  onAddSlide: () => void;
  onDuplicateSlide: () => void;
  onMoveSlide: (direction: -1 | 1) => void;
  onDeleteSlide: () => void;
}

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

function linesToArray(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export default function SlideEditorPanel({
  slide,
  slideIndex,
  totalSlides,
  firstComment,
  locale,
  copy,
  onUpdateSlide,
  onAddSlide,
  onDuplicateSlide,
  onMoveSlide,
  onDeleteSlide,
}: SlideEditorPanelProps) {
  return (
    <div className="space-y-5">
      {/* Slide Actions Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <p className="font-mono text-xs font-semibold text-zinc-700 tabular-nums dark:text-zinc-300">
          {copy.slideNav.slideCounterPrefix} {slideIndex + 1} / {totalSlides}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMoveSlide(-1)}
            disabled={slideIndex === 0}
            aria-label={`${copy.slideNav.moveUpAria} ${slideIndex + 1}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onMoveSlide(1)}
            disabled={slideIndex >= totalSlides - 1}
            aria-label={`${copy.slideNav.moveDownAria} ${slideIndex + 1}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDuplicateSlide}
            aria-label={`${copy.slideNav.duplicateSlideAria} ${slideIndex + 1}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDeleteSlide}
            disabled={totalSlides <= 1}
            aria-label={`${copy.slideNav.deleteSlideAria} ${slideIndex + 1}`}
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
            {copy.slideNav.addSlideBtn}
          </button>
        </div>
      </div>

      {/* Layout + Eyebrow */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="slide-layout-select"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.slideFields.layoutLabel}
          </label>
          <select
            id="slide-layout-select"
            value={slide.layout}
            onChange={(e) =>
              onUpdateSlide({ layout: e.target.value as SlideLayoutType })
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
            htmlFor="slide-eyebrow-input"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.slideFields.eyebrowLabel}
          </label>
          <input
            id="slide-eyebrow-input"
            type="text"
            value={slide.eyebrow}
            onChange={(e) => onUpdateSlide({ eyebrow: e.target.value })}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </div>

      {/* Headline */}
      <div>
        <label
          htmlFor="slide-headline-input"
          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
        >
          {copy.slideFields.headlineLabel}
        </label>
        <input
          id="slide-headline-input"
          type="text"
          value={slide.headline}
          onChange={(e) => onUpdateSlide({ headline: e.target.value })}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />
      </div>

      {/* Supporting Copy */}
      {slide.layout !== 'comparison' && (
        <div>
          <label
            htmlFor="slide-body-textarea"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.slideFields.bodyLabel}
          </label>
          <textarea
            id="slide-body-textarea"
            rows={2}
            value={slide.body}
            onChange={(e) => onUpdateSlide({ body: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      )}

      {/* Items for points / steps / cta */}
      {(slide.layout === 'points' ||
        slide.layout === 'steps' ||
        slide.layout === 'cta') && (
        <div>
          <label
            htmlFor="slide-items-textarea"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.slideFields.itemsLabel}
          </label>
          <textarea
            id="slide-items-textarea"
            rows={4}
            value={slide.items.join('\n')}
            onChange={(e) =>
              onUpdateSlide({ items: linesToArray(e.target.value) })
            }
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {copy.slideFields.itemsHint}
          </p>
        </div>
      )}

      {/* Metric fields */}
      {slide.layout === 'metric' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="slide-metric-value"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.slideFields.metricValueLabel}
            </label>
            <input
              id="slide-metric-value"
              type="text"
              value={slide.metricValue}
              onChange={(e) => onUpdateSlide({ metricValue: e.target.value })}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
          <div>
            <label
              htmlFor="slide-metric-label"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.slideFields.metricLabelField}
            </label>
            <input
              id="slide-metric-label"
              type="text"
              value={slide.metricLabel}
              onChange={(e) => onUpdateSlide({ metricLabel: e.target.value })}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
        </div>
      )}

      {/* Comparison fields */}
      {slide.layout === 'comparison' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label
                htmlFor="slide-left-title"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.slideFields.leftTitleLabel}
              </label>
              <input
                id="slide-left-title"
                type="text"
                value={slide.leftTitle}
                onChange={(e) => onUpdateSlide({ leftTitle: e.target.value })}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
            <div>
              <label
                htmlFor="slide-left-items"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.slideFields.leftItemsLabel}
              </label>
              <textarea
                id="slide-left-items"
                rows={4}
                value={slide.leftItems.join('\n')}
                onChange={(e) =>
                  onUpdateSlide({ leftItems: linesToArray(e.target.value) })
                }
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="slide-right-title"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.slideFields.rightTitleLabel}
              </label>
              <input
                id="slide-right-title"
                type="text"
                value={slide.rightTitle}
                onChange={(e) => onUpdateSlide({ rightTitle: e.target.value })}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
            <div>
              <label
                htmlFor="slide-right-items"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {copy.slideFields.rightItemsLabel}
              </label>
              <textarea
                id="slide-right-items"
                rows={4}
                value={slide.rightItems.join('\n')}
                onChange={(e) =>
                  onUpdateSlide({ rightItems: linesToArray(e.target.value) })
                }
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
            </div>
          </div>
        </div>
      )}

      {/* Code snippet fields */}
      {slide.layout === 'code' && (
        <div className="space-y-3">
          <div>
            <label
              htmlFor="slide-code-snippet"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.slideFields.codeSnippetLabel}
            </label>
            <textarea
              id="slide-code-snippet"
              rows={5}
              value={slide.codeSnippet}
              onChange={(e) => onUpdateSlide({ codeSnippet: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 focus:border-blue-600 focus:outline-none dark:border-zinc-800"
            />
          </div>
          <div>
            <label
              htmlFor="slide-code-caption"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              {copy.slideFields.codeCaptionLabel}
            </label>
            <input
              id="slide-code-caption"
              type="text"
              value={slide.codeCaption}
              onChange={(e) => onUpdateSlide({ codeCaption: e.target.value })}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
          </div>
        </div>
      )}

      {/* CTA prompt for cover / cta */}
      {(slide.layout === 'cover' || slide.layout === 'cta') && (
        <div>
          <label
            htmlFor="slide-cta-input"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.slideFields.ctaLabelField}
          </label>
          <input
            id="slide-cta-input"
            type="text"
            value={slide.ctaLabel}
            onChange={(e) => onUpdateSlide({ ctaLabel: e.target.value })}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      )}

      {/* Unified Slide Visual Picker (Image + QR Code) */}
      <SlideVisualPicker
        key={slide.id}
        visual={slide.visual}
        firstComment={firstComment}
        locale={locale}
        copy={copy}
        onChangeVisual={(visual) => onUpdateSlide({ visual })}
      />
    </div>
  );
}
