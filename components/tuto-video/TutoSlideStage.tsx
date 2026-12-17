'use client';

import { Film } from 'lucide-react';
import {
  isSafeSlideImageSrc,
  isValidQrUrl,
  SLIDE_THEMES,
  type SlideThemeSpec,
} from '@/lib/linkedin-slides';
import { buildQrMatrix } from '@/lib/linkedin-slide-visuals';
import {
  computeSlideSafeRegionWithVideoSlot,
  computeVideoSlotRect,
  hexToRgba,
  isFullCanvasVideoSlot,
} from '@/lib/slide-canvas-layout';
import {
  getTutoVideoTargetDimensions,
  type TutoSlideMedia,
  type TutoSlideScene,
  type TutoVideoProject,
} from '@/lib/tuto-video';

interface TutoSlideStageProps {
  project: TutoVideoProject;
  scene: TutoSlideScene;
  slideIndex: number;
  videoUrl?: string;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  compact?: boolean;
  interactiveVideo?: boolean;
  className?: string;
  testId?: string;
}

function formatQrDisplayUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    const combined = `${parsed.hostname}${path}`;
    return combined.length > 40 ? `${combined.slice(0, 37)}...` : combined;
  } catch {
    return raw.slice(0, 40);
  }
}

function StaticSlideMediaBlock({
  media,
  theme,
  compact,
  featured,
  isWide,
}: {
  media: TutoSlideMedia;
  theme: SlideThemeSpec;
  compact: boolean;
  featured: boolean;
  isWide: boolean;
}) {
  if (media.kind === 'image') {
    if (!isSafeSlideImageSrc(media.src)) return null;
    const heightClass = featured
      ? compact
        ? 'h-16'
        : isWide
          ? 'h-32 sm:h-40'
          : 'h-40 sm:h-52'
      : compact
        ? 'h-10'
        : 'h-20 sm:h-24';

    return (
      <div className={featured ? 'space-y-1' : 'mt-1.5 space-y-1'}>
        <div
          className={`w-full overflow-hidden rounded-lg border ${heightClass}`}
          style={{
            backgroundColor: theme.surfaceHex,
            borderColor: theme.borderHex,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media.src}
            alt={media.alt || 'Slide visual'}
            referrerPolicy="no-referrer"
            className={`h-full w-full ${
              media.fit === 'cover' ? 'object-cover' : 'object-contain p-1'
            }`}
          />
        </div>
        {media.caption && !compact && (
          <p
            className="truncate text-[11px] font-medium"
            style={{ color: theme.mutedTextHex }}
          >
            {media.caption}
          </p>
        )}
      </div>
    );
  }

  if (media.kind === 'qr') {
    if (!isValidQrUrl(media.url)) return null;
    const matrix = buildQrMatrix(media.url);
    if (!matrix) return null;

    const qrSizeClass = featured
      ? compact
        ? 'h-12 w-12'
        : 'h-20 w-20 sm:h-28 sm:w-28'
      : compact
        ? 'h-8 w-8'
        : 'h-12 w-12 sm:h-14 sm:w-14';

    return (
      <div
        className={`flex items-center gap-2.5 rounded-lg border ${
          featured ? (compact ? 'p-1.5' : 'p-3') : compact ? 'mt-1 p-1' : 'mt-2 p-2'
        }`}
        style={{
          backgroundColor: theme.surfaceHex,
          borderColor: theme.borderHex,
        }}
      >
        <div className={`shrink-0 rounded-md bg-white ${compact ? 'p-0.5' : 'p-1'}`}>
          <svg
            viewBox={`0 0 ${matrix.size + 4} ${matrix.size + 4}`}
            className={qrSizeClass}
            role="img"
            aria-label={media.label || media.url}
          >
            <rect width={matrix.size + 4} height={matrix.size + 4} fill="#FFFFFF" />
            {matrix.modules.map((dark, idx) => {
              if (!dark) return null;
              const x = (idx % matrix.size) + 2;
              const y = Math.floor(idx / matrix.size) + 2;
              return <rect key={idx} x={x} y={y} width={1} height={1} fill="#111827" />;
            })}
          </svg>
        </div>
        {!compact && (
          <div className="min-w-0 flex-1">
            {media.label && (
              <p
                className="truncate text-xs font-semibold"
                style={{ color: theme.textHex }}
              >
                {media.label}
              </p>
            )}
            <p
              className="mt-0.5 truncate font-mono text-[10px]"
              style={{ color: theme.accentHex }}
            >
              {formatQrDisplayUrl(media.url)}
            </p>
          </div>
        )}
      </div>
    );
  }

  return null;
}

export default function TutoSlideStage({
  project,
  scene,
  slideIndex,
  videoUrl,
  videoRef,
  compact = false,
  interactiveVideo = false,
  className = '',
  testId = 'tuto-slide-stage',
}: TutoSlideStageProps) {
  const theme = SLIDE_THEMES[project.themeId];
  const total = project.slides.length;
  const isWide = project.aspectRatio === '16:9';
  const aspectClass = isWide ? 'aspect-[16/9]' : 'aspect-[9/16]';

  const dims = getTutoVideoTargetDimensions(project.aspectRatio, project.resolution);
  const videoMedia = scene.media?.kind === 'video' ? scene.media : null;
  const videoSlot = videoMedia
    ? computeVideoSlotRect({
        width: dims.width,
        height: dims.height,
        layout: scene.layout,
        syncMode: videoMedia.syncMode,
      })
    : null;

  const isFullBgVideo = isFullCanvasVideoSlot(videoSlot, dims.width, dims.height);
  const hasFramedVideo = Boolean(videoSlot) && !isFullBgVideo;

  const safeRegion = videoSlot
    ? computeSlideSafeRegionWithVideoSlot({
        width: dims.width,
        height: dims.height,
        padX: isWide ? 112 : 84,
        headerBottomY: (isWide ? 72 : 104) + 16 + (isWide ? 54 : 64),
        footerTop: dims.height - (isWide ? 64 : 96) - 54,
        videoSlotRect: videoSlot,
      })
    : null;

  const isLeftColumnLayout = safeRegion?.mode === 'left-column';
  const isTopBandLayout = safeRegion?.mode === 'top-band';

  const authorLine = [project.authorName.trim(), project.authorHandle.trim()]
    .filter(Boolean)
    .join(' · ');

  const padClass = compact
    ? 'p-2.5'
    : 'p-[clamp(11px,3.6cqw,28px)]';
  const kickerClass = compact
    ? 'text-[9px]'
    : 'text-[clamp(8.5px,1.9cqw,13px)]';
  const titleClass = compact
    ? 'text-[11px] leading-tight'
    : hasFramedVideo
      ? 'text-[clamp(12px,3cqw,24px)] leading-[1.16]'
      : isWide
        ? 'text-[clamp(13px,3.3cqw,28px)] leading-[1.14]'
        : 'text-[clamp(13px,4.2cqw,26px)] leading-[1.14]';
  const bodyClass = compact
    ? 'text-[9px] leading-tight'
    : hasFramedVideo
      ? 'text-[clamp(9.5px,1.9cqw,14px)] leading-snug'
      : 'text-[clamp(10px,2.1cqw,16px)] leading-relaxed';

  const staticMedia =
    !hasFramedVideo && scene.media && scene.media.kind !== 'none' && scene.media.kind !== 'video'
      ? scene.media
      : null;

  const slotStyle =
    videoSlot && !isFullBgVideo
      ? {
          left: `${(videoSlot.x / dims.width) * 100}%`,
          top: `${(videoSlot.y / dims.height) * 100}%`,
          width: `${(videoSlot.width / dims.width) * 100}%`,
          height: `${(videoSlot.height / dims.height) * 100}%`,
          borderRadius: compact ? '6px' : '12px',
          borderColor: theme.accentHex,
          backgroundColor: theme.surfaceHex,
        }
      : undefined;

  const contentAreaStyle = isLeftColumnLayout
    ? { width: '40%' }
    : isTopBandLayout && videoSlot
      ? { maxHeight: `${Math.max(24, (videoSlot.y / dims.height) * 100 - 11)}%` }
      : undefined;

  return (
    <div
      data-testid={testId}
      data-aspect={project.aspectRatio}
      data-theme={project.themeId}
      data-sync-mode={videoMedia?.syncMode ?? 'none'}
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border transition-colors duration-150 ${aspectClass} ${padClass} ${className}`}
      style={{
        containerType: compact ? undefined : 'inline-size',
        backgroundColor: theme.backgroundHex,
        color: theme.textHex,
        borderColor: theme.borderHex,
      }}
    >
      {/* Full-Bleed Background-Loop Video + Readability Scrim */}
      {isFullBgVideo && videoMedia && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          {videoUrl && !compact ? (
            <video
              ref={videoRef}
              src={videoUrl}
              muted={!interactiveVideo || videoMedia.muted}
              playsInline
              autoPlay={!interactiveVideo}
              loop
              preload="auto"
              className={`h-full w-full ${
                videoMedia.fit === 'cover' ? 'object-cover' : 'object-contain'
              }`}
            />
          ) : videoMedia.thumbnailDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={videoMedia.thumbnailDataUrl}
              alt={videoMedia.label}
              referrerPolicy="no-referrer"
              className={`h-full w-full ${
                videoMedia.fit === 'cover' ? 'object-cover' : 'object-contain'
              }`}
            />
          ) : null}
          <div
            className="absolute inset-0"
            style={{ backgroundColor: hexToRgba(theme.backgroundHex, 0.78) }}
          />
        </div>
      )}

      {/* Top Accent Bar */}
      <div
        className="absolute inset-x-0 top-0 z-20 h-1.5"
        style={{ backgroundColor: theme.accentHex }}
      />

      {/* Slide Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
        <p
          className={`truncate font-semibold ${kickerClass}`}
          style={{ color: theme.accentHex }}
        >
          {scene.eyebrow || '\u00A0'}
        </p>
        {project.showSlideNumbers && (
          <span
            className={`font-mono font-semibold tabular-nums shrink-0 ${kickerClass}`}
            style={{ color: theme.mutedTextHex }}
          >
            {String(slideIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        )}
      </div>

      {/* Main Content Region */}
      <div
        className={`relative z-10 flex flex-1 flex-col overflow-hidden ${
          compact ? 'py-1' : 'py-[clamp(4px,1.2cqw,12px)]'
        }`}
      >
        <div
          className="my-auto flex flex-col space-y-[clamp(4px,1.2cqw,10px)]"
          style={contentAreaStyle}
        >
          {scene.layout === 'cover' && (
            <div className={compact ? 'space-y-1' : 'space-y-[clamp(4px,1.3cqw,12px)]'}>
              <h2 className={`font-display font-bold tracking-tight [text-wrap:balance] ${titleClass}`}>
                {scene.headline}
              </h2>
              {scene.body.trim() && (
                <p className={`${bodyClass} line-clamp-3`} style={{ color: theme.mutedTextHex }}>
                  {scene.body}
                </p>
              )}
              {staticMedia && (
                <StaticSlideMediaBlock
                  media={staticMedia}
                  theme={theme}
                  compact={compact}
                  featured={false}
                  isWide={isWide}
                />
              )}
              {scene.ctaLabel.trim() && !hasFramedVideo && !compact && (
                <div className="pt-0.5">
                  <span
                    className="inline-block rounded-lg px-[clamp(8px,2.2cqw,14px)] py-[clamp(3px,0.9cqw,7px)] text-[clamp(9px,1.85cqw,13px)] font-semibold"
                    style={{
                      backgroundColor: theme.accentHex,
                      color: theme.accentContrastHex,
                    }}
                  >
                    {scene.ctaLabel}
                  </span>
                </div>
              )}
            </div>
          )}

          {scene.layout === 'visual' && (
            <div className={compact ? 'space-y-1' : 'space-y-2'}>
              <h2 className={`font-display font-bold [text-wrap:balance] ${titleClass}`}>
                {scene.headline}
              </h2>
              {scene.body.trim() && (
                <p className={`${bodyClass} line-clamp-3`} style={{ color: theme.mutedTextHex }}>
                  {scene.body}
                </p>
              )}
              {staticMedia && (
                <StaticSlideMediaBlock
                  media={staticMedia}
                  theme={theme}
                  compact={compact}
                  featured={true}
                  isWide={isWide}
                />
              )}
            </div>
          )}

          {scene.layout === 'metric' && (
            <div className={compact ? 'space-y-1' : 'space-y-2'}>
              <h2 className={`font-display font-bold [text-wrap:balance] ${titleClass}`}>
                {scene.headline}
              </h2>
              <div
                className={`rounded-lg border ${compact ? 'p-1.5' : 'p-3 sm:p-4'}`}
                style={{
                  backgroundColor: theme.surfaceHex,
                  borderColor: theme.borderHex,
                }}
              >
                <p
                  className={`font-mono font-bold tabular-nums tracking-tight ${
                    compact ? 'text-base' : hasFramedVideo ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
                  }`}
                  style={{ color: theme.accentHex }}
                >
                  {scene.metricValue || '100%'}
                </p>
                {scene.metricLabel.trim() && !compact && (
                  <p
                    className="mt-1 truncate text-xs font-medium"
                    style={{ color: theme.mutedTextHex }}
                  >
                    {scene.metricLabel}
                  </p>
                )}
              </div>
              {!hasFramedVideo && !compact && scene.body.trim() && (
                <p className={`${bodyClass} line-clamp-2`} style={{ color: theme.mutedTextHex }}>
                  {scene.body}
                </p>
              )}
              {staticMedia && (
                <StaticSlideMediaBlock
                  media={staticMedia}
                  theme={theme}
                  compact={compact}
                  featured={false}
                  isWide={isWide}
                />
              )}
            </div>
          )}

          {scene.layout === 'comparison' && (
            <div className={compact ? 'space-y-1' : 'space-y-2'}>
              <h2 className={`font-display font-bold [text-wrap:balance] ${titleClass}`}>
                {scene.headline}
              </h2>
              <div className={`grid grid-cols-2 ${compact ? 'gap-1' : 'gap-2 sm:gap-3'}`}>
                <div
                  className={`rounded-lg border ${compact ? 'p-1' : 'p-2.5'}`}
                  style={{
                    backgroundColor: theme.surfaceHex,
                    borderColor: theme.borderHex,
                  }}
                >
                  <p
                    className={`truncate font-bold ${compact ? 'text-[8px]' : 'text-xs'}`}
                    style={{ color: theme.mutedTextHex }}
                  >
                    {scene.leftTitle || 'Before'}
                  </p>
                  {!compact && (
                    <ul className="mt-1 space-y-0.5 text-[11px] leading-snug">
                      {scene.leftItems.slice(0, hasFramedVideo ? 2 : 3).map((item, i) => (
                        <li key={`${scene.id}-l-${i}`} className="truncate">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div
                  className={`rounded-lg border-2 ${compact ? 'p-1' : 'p-2.5'}`}
                  style={{
                    backgroundColor: theme.surfaceHex,
                    borderColor: theme.accentHex,
                  }}
                >
                  <p
                    className={`truncate font-bold ${compact ? 'text-[8px]' : 'text-xs'}`}
                    style={{ color: theme.accentHex }}
                  >
                    {scene.rightTitle || 'After'}
                  </p>
                  {!compact && (
                    <ul className="mt-1 space-y-0.5 text-[11px] leading-snug">
                      {scene.rightItems.slice(0, hasFramedVideo ? 2 : 3).map((item, i) => (
                        <li key={`${scene.id}-r-${i}`} className="truncate">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              {staticMedia && (
                <StaticSlideMediaBlock
                  media={staticMedia}
                  theme={theme}
                  compact={compact}
                  featured={false}
                  isWide={isWide}
                />
              )}
            </div>
          )}

          {scene.layout === 'code' && (
            <div className={compact ? 'space-y-1' : 'space-y-2'}>
              <h2 className={`font-display font-bold [text-wrap:balance] ${titleClass}`}>
                {scene.headline}
              </h2>
              {!hasFramedVideo && !compact && scene.body.trim() && (
                <p className={`${bodyClass} line-clamp-2`} style={{ color: theme.mutedTextHex }}>
                  {scene.body}
                </p>
              )}
              <pre
                className={`overflow-hidden rounded-lg font-mono leading-snug ${
                  compact ? 'p-1.5 text-[7px]' : 'p-3 text-[10px] sm:text-xs'
                }`}
                style={{
                  backgroundColor: theme.codeBgHex,
                  color: theme.codeTextHex,
                }}
              >
                <code className="line-clamp-4">{scene.codeSnippet}</code>
              </pre>
              {!hasFramedVideo && !compact && scene.codeCaption.trim() && (
                <p className="truncate text-[11px] font-medium" style={{ color: theme.mutedTextHex }}>
                  {scene.codeCaption}
                </p>
              )}
              {staticMedia && (
                <StaticSlideMediaBlock
                  media={staticMedia}
                  theme={theme}
                  compact={compact}
                  featured={false}
                  isWide={isWide}
                />
              )}
            </div>
          )}

          {(scene.layout === 'points' ||
            scene.layout === 'steps' ||
            scene.layout === 'cta') && (
            <div className={compact ? 'space-y-1' : 'space-y-2'}>
              <h2 className={`font-display font-bold [text-wrap:balance] ${titleClass}`}>
                {scene.headline}
              </h2>
              {!compact && scene.body.trim() && (
                <p className={`${bodyClass} line-clamp-2`} style={{ color: theme.mutedTextHex }}>
                  {scene.body}
                </p>
              )}
              {scene.items.length > 0 && !compact && (
                <ul className="space-y-1">
                  {scene.items
                    .slice(0, hasFramedVideo || staticMedia ? 3 : 4)
                    .map((item, idx) => (
                      <li
                        key={`${scene.id}-item-${idx}`}
                        className="flex items-start gap-2 rounded-lg border px-2.5 py-1 text-[11px] leading-snug sm:text-xs"
                        style={{
                          backgroundColor: theme.surfaceHex,
                          borderColor: theme.borderHex,
                        }}
                      >
                        {scene.layout === 'steps' ? (
                          <span
                            className="font-mono font-bold tabular-nums shrink-0"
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
                        <span className="line-clamp-2">{item}</span>
                      </li>
                    ))}
                </ul>
              )}
              {staticMedia && (
                <StaticSlideMediaBlock
                  media={staticMedia}
                  theme={theme}
                  compact={compact}
                  featured={false}
                  isWide={isWide}
                />
              )}
              {scene.layout === 'cta' && scene.ctaLabel.trim() && !hasFramedVideo && !compact && (
                <div className="pt-0.5">
                  <span
                    className="inline-block rounded-lg px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: theme.accentHex,
                      color: theme.accentContrastHex,
                    }}
                  >
                    {scene.ctaLabel}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Framed Embedded Video Layer (Exact Computed Slot) */}
      {hasFramedVideo && videoMedia && slotStyle && (
        <div
          data-testid="tuto-slide-video-slot"
          className="absolute z-10 overflow-hidden border-2 shadow-sm"
          style={slotStyle}
        >
          {videoUrl && !compact ? (
            <video
              ref={videoRef}
              src={videoUrl}
              muted={!interactiveVideo || videoMedia.muted}
              playsInline
              preload="auto"
              controls={!interactiveVideo}
              className={`h-full w-full ${
                videoMedia.fit === 'cover' ? 'object-cover' : 'object-contain'
              }`}
            />
          ) : videoMedia.thumbnailDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={videoMedia.thumbnailDataUrl}
              alt={videoMedia.label}
              referrerPolicy="no-referrer"
              className={`h-full w-full ${
                videoMedia.fit === 'cover' ? 'object-cover' : 'object-contain'
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center">
              <Film className="h-5 w-5 opacity-60" aria-hidden="true" />
              <span className="truncate text-[10px] font-medium opacity-75">
                {videoMedia.label}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Slide Footer */}
      <div
        className={`relative z-10 flex items-center justify-between gap-2 border-t ${
          compact
            ? 'pt-1 text-[8px]'
            : 'pt-[clamp(4px,1.4cqw,10px)] text-[clamp(8.5px,1.8cqw,12px)]'
        }`}
        style={{ borderColor: theme.borderHex }}
      >
        <span className="truncate font-semibold">{authorLine || '\u00A0'}</span>
        {!compact && (
          <span className="truncate" style={{ color: theme.mutedTextHex }}>
            {project.authorRole}
          </span>
        )}
      </div>
    </div>
  );
}
