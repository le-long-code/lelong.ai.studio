'use client';

import {
  isSafeSlideImageSrc,
  isValidQrUrl,
  SLIDE_THEMES,
  type LinkedInDeck,
  type LinkedInSlide,
  type SlideThemeSpec,
  type SlideVisual,
} from '@/lib/linkedin-slides';
import { buildQrMatrix } from '@/lib/linkedin-slide-visuals';

interface SlideStageCardProps {
  deck: LinkedInDeck;
  slide: LinkedInSlide;
  slideIndex: number;
  className?: string;
  compact?: boolean;
  testId?: string;
}

function formatQrDisplayUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    const combined = `${parsed.hostname}${path}`;
    return combined.length > 42 ? `${combined.slice(0, 39)}...` : combined;
  } catch {
    return raw.slice(0, 42);
  }
}

function SlideVisualRenderer({
  visual,
  theme,
  compact,
  featured,
  isWide,
}: {
  visual: SlideVisual;
  theme: SlideThemeSpec;
  compact: boolean;
  featured: boolean;
  isWide: boolean;
}) {
  if (visual.kind === 'image') {
    if (!isSafeSlideImageSrc(visual.src)) return null;
    const heightClass = featured
      ? compact
        ? 'h-20'
        : isWide
          ? 'h-36 sm:h-44'
          : 'h-44 sm:h-56'
      : compact
        ? 'h-12'
        : 'h-24 sm:h-28';

    return (
      <div className={featured ? 'space-y-1.5' : 'mt-2 space-y-1'}>
        <div
          className={`w-full overflow-hidden rounded-lg border ${heightClass}`}
          style={{
            backgroundColor: theme.surfaceHex,
            borderColor: theme.borderHex,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={visual.src}
            alt={visual.alt || 'Slide visual'}
            className={`h-full w-full ${
              visual.fit === 'cover' ? 'object-cover' : 'object-contain p-1'
            }`}
          />
        </div>
        {visual.caption && (
          <p
            className={`font-medium leading-snug ${
              compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
            }`}
            style={{ color: theme.mutedTextHex }}
          >
            {visual.caption}
          </p>
        )}
      </div>
    );
  }

  if (!isValidQrUrl(visual.url)) return null;
  const matrix = buildQrMatrix(visual.url);
  if (!matrix) return null;

  const qrSizeClass = featured
    ? compact
      ? 'h-14 w-14'
      : 'h-24 w-24 sm:h-32 sm:w-32'
    : compact
      ? 'h-9 w-9'
      : 'h-14 w-14 sm:h-16 sm:w-16';

  return (
    <div
      className={`flex items-center gap-3 rounded-xl border ${
        featured ? (compact ? 'p-2' : 'p-3.5 sm:p-4') : compact ? 'mt-1.5 p-1.5' : 'mt-2.5 p-2.5'
      }`}
      style={{
        backgroundColor: theme.surfaceHex,
        borderColor: theme.borderHex,
      }}
    >
      {/* Solid #FFFFFF quiet-zone card across both light & dark themes */}
      <div
        className={`shrink-0 rounded-lg bg-white shadow-2xs ${
          compact ? 'p-1' : 'p-1.5'
        }`}
      >
        <svg
          viewBox={`0 0 ${matrix.size + 4} ${matrix.size + 4}`}
          className={qrSizeClass}
          role="img"
          aria-label={visual.label || visual.url}
        >
          <rect
            width={matrix.size + 4}
            height={matrix.size + 4}
            fill="#FFFFFF"
          />
          {matrix.modules.map((dark, idx) => {
            if (!dark) return null;
            const x = (idx % matrix.size) + 2;
            const y = Math.floor(idx / matrix.size) + 2;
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
      </div>

      <div className="min-w-0 flex-1">
        {visual.label && (
          <p
            className={`font-semibold leading-snug ${
              featured
                ? compact
                  ? 'text-[10px]'
                  : 'text-xs sm:text-sm'
                : compact
                  ? 'text-[9px]'
                  : 'text-[11px] sm:text-xs'
            }`}
            style={{ color: theme.textHex }}
          >
            {visual.label}
          </p>
        )}
        <p
          className={`mt-0.5 truncate font-mono ${
            compact ? 'text-[8px]' : 'text-[10px] sm:text-[11px]'
          }`}
          style={{ color: theme.accentHex }}
        >
          {formatQrDisplayUrl(visual.url)}
        </p>
      </div>
    </div>
  );
}

export default function SlideStageCard({
  deck,
  slide,
  slideIndex,
  className = '',
  compact = false,
  testId = 'linkedin-slide-preview',
}: SlideStageCardProps) {
  const theme = SLIDE_THEMES[deck.themeId];
  const total = deck.slides.length;
  const isWide = deck.aspectRatio === '16:9';

  const aspectClass =
    deck.aspectRatio === '4:5'
      ? 'aspect-[4/5]'
      : deck.aspectRatio === '1:1'
        ? 'aspect-square'
        : 'aspect-[16/9]';

  const authorLine = [deck.authorName.trim(), deck.authorHandle.trim()]
    .filter(Boolean)
    .join(' · ');

  const padClass = compact ? 'p-3.5' : 'p-5 sm:p-7';
  const kickerClass = compact
    ? 'text-[10px]'
    : 'text-[11px] sm:text-xs';
  const coverTitleClass = compact
    ? isWide
      ? 'text-sm leading-tight'
      : 'text-base leading-tight'
    : isWide
      ? 'text-xl sm:text-2xl leading-[1.15]'
      : 'text-2xl sm:text-[28px] leading-[1.15]';
  const sectionTitleClass = compact
    ? 'text-sm leading-snug'
    : 'text-lg sm:text-xl leading-snug';
  const bodyCopyClass = compact
    ? 'text-[11px] leading-snug'
    : 'text-xs leading-relaxed sm:text-sm';

  return (
    <div
      data-testid={testId}
      data-aspect={deck.aspectRatio}
      data-theme={deck.themeId}
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-xl border transition-colors duration-150 ${aspectClass} ${padClass} ${className}`}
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
          className={`truncate font-semibold ${kickerClass}`}
          style={{ color: theme.accentHex }}
        >
          {slide.eyebrow || '\u00A0'}
        </p>
        {deck.showSlideNumbers && (
          <span
            className={`font-mono font-semibold tabular-nums shrink-0 ${kickerClass}`}
            style={{ color: theme.mutedTextHex }}
          >
            {String(slideIndex + 1).padStart(2, '0')} /{' '}
            {String(total).padStart(2, '0')}
          </span>
        )}
      </div>

      {/* Slide Body by Layout */}
      <div className={`my-auto flex flex-col justify-center ${compact ? 'py-1.5' : 'py-2.5'}`}>
        {slide.layout === 'cover' && (
          <div className={compact ? 'space-y-2' : 'space-y-3 sm:space-y-3.5'}>
            <h2
              className={`font-display font-bold tracking-tight [text-wrap:balance] ${coverTitleClass}`}
            >
              {slide.headline}
            </h2>
            {slide.body.trim() && (
              <p className={bodyCopyClass} style={{ color: theme.mutedTextHex }}>
                {slide.body}
              </p>
            )}
            {slide.visual && (
              <SlideVisualRenderer
                visual={slide.visual}
                theme={theme}
                compact={compact}
                featured={false}
                isWide={isWide}
              />
            )}
            {slide.ctaLabel.trim() && (
              <div className="pt-0.5">
                <span
                  className={`inline-block rounded-lg font-semibold ${
                    compact ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-2 text-xs'
                  }`}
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

        {slide.layout === 'visual' && (
          <div className={compact ? 'space-y-1.5' : 'space-y-2.5'}>
            <h2 className={`font-display font-bold [text-wrap:balance] ${sectionTitleClass}`}>
              {slide.headline}
            </h2>
            {slide.body.trim() && (
              <p className={bodyCopyClass} style={{ color: theme.mutedTextHex }}>
                {slide.body}
              </p>
            )}
            {slide.visual && (
              <SlideVisualRenderer
                visual={slide.visual}
                theme={theme}
                compact={compact}
                featured={true}
                isWide={isWide}
              />
            )}
          </div>
        )}

        {slide.layout === 'metric' && (
          <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
            <h2 className={`font-display font-bold [text-wrap:balance] ${sectionTitleClass}`}>
              {slide.headline}
            </h2>
            <div
              className={`rounded-xl border ${compact ? 'p-2.5' : 'p-4 sm:p-5'}`}
              style={{
                backgroundColor: theme.surfaceHex,
                borderColor: theme.borderHex,
              }}
            >
              <p
                className={`font-mono font-bold tracking-tight tabular-nums ${
                  compact ? 'text-2xl' : 'text-4xl sm:text-5xl'
                }`}
                style={{ color: theme.accentHex }}
              >
                {slide.metricValue || '100%'}
              </p>
              {slide.metricLabel.trim() && (
                <p
                  className={`mt-1 font-medium ${compact ? 'text-[10px]' : 'text-xs sm:text-sm'}`}
                  style={{ color: theme.mutedTextHex }}
                >
                  {slide.metricLabel}
                </p>
              )}
            </div>
            {slide.body.trim() && (
              <p className={bodyCopyClass} style={{ color: theme.mutedTextHex }}>
                {slide.body}
              </p>
            )}
            {slide.visual && (
              <SlideVisualRenderer
                visual={slide.visual}
                theme={theme}
                compact={compact}
                featured={false}
                isWide={isWide}
              />
            )}
          </div>
        )}

        {slide.layout === 'comparison' && (
          <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
            <h2 className={`font-display font-bold [text-wrap:balance] ${sectionTitleClass}`}>
              {slide.headline}
            </h2>
            <div className={`grid grid-cols-2 ${compact ? 'gap-1.5' : 'gap-2.5 sm:gap-3'}`}>
              <div
                className={`rounded-lg border ${compact ? 'p-2' : 'p-3'}`}
                style={{
                  backgroundColor: theme.surfaceHex,
                  borderColor: theme.borderHex,
                }}
              >
                <p
                  className={`font-bold ${compact ? 'text-[10px]' : 'text-xs'}`}
                  style={{ color: theme.mutedTextHex }}
                >
                  {slide.leftTitle || 'Avoid'}
                </p>
                <ul
                  className={`mt-1.5 space-y-1 leading-snug ${
                    compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
                  }`}
                >
                  {slide.leftItems.slice(0, slide.visual ? 3 : 4).map((item, i) => (
                    <li key={`${slide.id}-l-${i}`}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div
                className={`rounded-lg border-2 ${compact ? 'p-2' : 'p-3'}`}
                style={{
                  backgroundColor: theme.surfaceHex,
                  borderColor: theme.accentHex,
                }}
              >
                <p
                  className={`font-bold ${compact ? 'text-[10px]' : 'text-xs'}`}
                  style={{ color: theme.accentHex }}
                >
                  {slide.rightTitle || 'Do This'}
                </p>
                <ul
                  className={`mt-1.5 space-y-1 leading-snug ${
                    compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'
                  }`}
                >
                  {slide.rightItems.slice(0, slide.visual ? 3 : 4).map((item, i) => (
                    <li key={`${slide.id}-r-${i}`}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
            {slide.visual && (
              <SlideVisualRenderer
                visual={slide.visual}
                theme={theme}
                compact={compact}
                featured={false}
                isWide={isWide}
              />
            )}
          </div>
        )}

        {slide.layout === 'code' && (
          <div className={compact ? 'space-y-1.5' : 'space-y-2.5'}>
            <h2 className={`font-display font-bold [text-wrap:balance] ${sectionTitleClass}`}>
              {slide.headline}
            </h2>
            {slide.body.trim() && (
              <p
                className={compact ? 'text-[10px] leading-snug' : 'text-xs leading-relaxed'}
                style={{ color: theme.mutedTextHex }}
              >
                {slide.body}
              </p>
            )}
            <pre
              className={`overflow-x-auto rounded-lg font-mono leading-relaxed ${
                compact ? 'p-2 text-[9px]' : 'p-3.5 text-[11px] sm:text-xs'
              }`}
              style={{
                backgroundColor: theme.codeBgHex,
                color: theme.codeTextHex,
              }}
            >
              <code>{slide.codeSnippet}</code>
            </pre>
            {slide.codeCaption.trim() && (
              <p
                className={`font-medium ${compact ? 'text-[9px]' : 'text-[11px] sm:text-xs'}`}
                style={{ color: theme.mutedTextHex }}
              >
                {slide.codeCaption}
              </p>
            )}
            {slide.visual && (
              <SlideVisualRenderer
                visual={slide.visual}
                theme={theme}
                compact={compact}
                featured={false}
                isWide={isWide}
              />
            )}
          </div>
        )}

        {(slide.layout === 'points' ||
          slide.layout === 'steps' ||
          slide.layout === 'cta') && (
          <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
            <h2 className={`font-display font-bold [text-wrap:balance] ${sectionTitleClass}`}>
              {slide.headline}
            </h2>
            {slide.body.trim() && (
              <p className={bodyCopyClass} style={{ color: theme.mutedTextHex }}>
                {slide.body}
              </p>
            )}
            {slide.items.length > 0 && (
              <ul className={compact ? 'space-y-1' : 'space-y-1.5'}>
                {slide.items
                  .slice(0, slide.visual ? 3 : 4)
                  .map((item, idx) => (
                    <li
                      key={`${slide.id}-item-${idx}`}
                      className={`flex items-start gap-2 rounded-lg border leading-snug ${
                        compact
                          ? 'px-2 py-1 text-[10px]'
                          : 'gap-2.5 px-3 py-1.5 text-xs sm:text-[13px]'
                      }`}
                      style={{
                        backgroundColor: theme.surfaceHex,
                        borderColor: theme.borderHex,
                      }}
                    >
                      {slide.layout === 'steps' ? (
                        <span
                          className={`font-mono font-bold tabular-nums shrink-0 ${
                            compact ? 'text-[10px]' : 'text-xs'
                          }`}
                          style={{ color: theme.accentHex }}
                        >
                          0{idx + 1}
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className={`shrink-0 rounded-full ${
                            compact ? 'mt-1 h-1 w-1' : 'mt-1.5 h-1.5 w-1.5'
                          }`}
                          style={{ backgroundColor: theme.accentHex }}
                        />
                      )}
                      <span>{item}</span>
                    </li>
                  ))}
              </ul>
            )}
            {slide.visual && (
              <SlideVisualRenderer
                visual={slide.visual}
                theme={theme}
                compact={compact}
                featured={false}
                isWide={isWide}
              />
            )}
            {slide.layout === 'cta' && slide.ctaLabel.trim() && (
              <div className="pt-0.5">
                <span
                  className={`inline-block rounded-lg font-semibold ${
                    compact ? 'px-2.5 py-1 text-[10px]' : 'px-3.5 py-2 text-xs'
                  }`}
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
        className={`flex items-center justify-between gap-2 border-t ${
          compact ? 'pt-2 text-[9px]' : 'pt-3 text-[11px]'
        }`}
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
          <span className="truncate" style={{ color: theme.mutedTextHex }}>
            {deck.authorRole}
          </span>
        )}
      </div>
    </div>
  );
}
