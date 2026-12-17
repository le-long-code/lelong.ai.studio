'use client';

import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Film,
  Image as ImageIcon,
  Mic,
  Plus,
  QrCode,
  Trash2,
} from 'lucide-react';
import {
  generateTutoYouTubeChapters,
  getEffectiveSlideDurationSec,
  getTutoProjectTotalDurationSec,
  type TutoVideoProject,
} from '@/lib/tuto-video';
import type { TutoVideoCopy } from '@/lib/tuto-video-copy';
import { formatTimelineClock } from '@/lib/video-builder-timeline';
import TutoSlideStage from './TutoSlideStage';

interface TimelineTrackBarProps {
  project: TutoVideoProject;
  activeSlideIndex: number;
  copy: TutoVideoCopy;
  onSelectSlide: (index: number) => void;
  onAddSlide: () => void;
  onDuplicateSlide: (index: number) => void;
  onMoveSlide: (index: number, direction: -1 | 1) => void;
  onDeleteSlide: (index: number) => void;
}

export default function TimelineTrackBar({
  project,
  activeSlideIndex,
  copy,
  onSelectSlide,
  onAddSlide,
  onDuplicateSlide,
  onMoveSlide,
  onDeleteSlide,
}: TimelineTrackBarProps) {
  const chapters = generateTutoYouTubeChapters(project);
  const totalDurationSec = getTutoProjectTotalDurationSec(project);

  return (
    <section
      aria-labelledby="tuto-timeline-heading"
      className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2
            id="tuto-timeline-heading"
            className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50"
          >
            {copy.timeline.heading}
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              {project.slides.length} {copy.timeline.slidesCountLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {copy.timeline.totalDurationLabel}{' '}
              {formatTimelineClock(totalDurationSec, false)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onAddSlide}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.timeline.addSlideBtn}
        </button>
      </div>

      <div
        data-testid="tuto-timeline-strip"
        className="mt-3 flex gap-3 overflow-x-auto pb-2"
      >
        {project.slides.map((scene, index) => {
          const isActive = index === activeSlideIndex;
          const effDur = getEffectiveSlideDurationSec(scene);
          const chapter = chapters[index];
          const mediaKind = scene.media?.kind ?? 'none';
          const hasVo = Boolean(scene.voiceover?.blobId);

          return (
            <div
              key={scene.id}
              data-testid={`tuto-timeline-item-${index}`}
              className={`flex w-44 shrink-0 flex-col rounded-xl border p-2 transition-colors ${
                isActive
                  ? 'border-blue-600 bg-blue-50/40 dark:border-cyan-400 dark:bg-cyan-950/20'
                  : 'border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSlide(index)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`${copy.timeline.slidePrefix} ${index + 1}: ${
                  scene.headline || copy.layoutNames[scene.layout]
                }`}
                className="w-full text-left focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
              >
                <div className="mb-1.5 flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {String(index + 1).padStart(2, '0')} · {chapter?.timestamp ?? '00:00'}
                  </span>
                  <span>{effDur.toFixed(1)}s</span>
                </div>

                <div className="mx-auto w-full max-w-[140px]">
                  <TutoSlideStage
                    project={project}
                    scene={scene}
                    slideIndex={index}
                    compact
                    testId={`tuto-thumb-${index}`}
                  />
                </div>

                <p className="mt-1.5 truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                  {scene.chapterTitle?.trim() || scene.headline || copy.layoutNames[scene.layout]}
                </p>
              </button>

              {/* Quiet unboxed media indicators + reorder/delete actions */}
              <div className="mt-2 flex items-center justify-between gap-1 border-t border-zinc-200/80 pt-1.5 dark:border-zinc-800">
                <div className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                  {mediaKind === 'video' && (
                    <span className="inline-flex items-center gap-0.5 text-blue-600 dark:text-cyan-400">
                      <Film className="h-3 w-3" aria-hidden="true" />
                      {copy.timeline.videoBadge}
                    </span>
                  )}
                  {mediaKind === 'image' && (
                    <span className="inline-flex items-center gap-0.5">
                      <ImageIcon className="h-3 w-3" aria-hidden="true" />
                      {copy.timeline.imageBadge}
                    </span>
                  )}
                  {mediaKind === 'qr' && (
                    <span className="inline-flex items-center gap-0.5">
                      <QrCode className="h-3 w-3" aria-hidden="true" />
                      {copy.timeline.qrBadge}
                    </span>
                  )}
                  {hasVo && (
                    <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400">
                      <Mic className="h-3 w-3" aria-hidden="true" />
                      {copy.timeline.voiceoverBadge}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveSlide(index, -1)}
                    aria-label={`${copy.timeline.moveLeftAria} ${index + 1}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded text-zinc-500 hover:bg-zinc-200/70 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index >= project.slides.length - 1}
                    onClick={() => onMoveSlide(index, 1)}
                    aria-label={`${copy.timeline.moveRightAria} ${index + 1}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded text-zinc-500 hover:bg-zinc-200/70 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateSlide(index)}
                    aria-label={`${copy.timeline.duplicateSlideAria} ${index + 1}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded text-zinc-500 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={project.slides.length <= 1}
                    onClick={() => onDeleteSlide(index)}
                    aria-label={`${copy.timeline.deleteSlideAria} ${index + 1}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded text-rose-600 hover:bg-rose-50 disabled:opacity-30 dark:text-rose-400 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
