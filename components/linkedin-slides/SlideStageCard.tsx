'use client';

import {
  SLIDE_THEMES,
  type LinkedInDeck,
  type LinkedInSlide,
} from '@/lib/linkedin-slides';

interface SlideStageCardProps {
  deck: LinkedInDeck;
  slide: LinkedInSlide;
  slideIndex: number;
  className?: string;
  compact?: boolean;
  testId?: string;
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
      <div className={`my-auto flex flex-col justify-center ${compact ? 'py-1.5' : 'py-3'}`}>
        {slide.layout === 'cover' && (
          <div className={compact ? 'space-y-2' : 'space-y-3 sm:space-y-4'}>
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

        {slide.layout === 'metric' && (
          <div className={compact ? 'space-y-2' : 'space-y-3'}>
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
          </div>
        )}

        {slide.layout === 'comparison' && (
          <div className={compact ? 'space-y-2' : 'space-y-3'}>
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
                  {slide.leftItems.slice(0, 4).map((item, i) => (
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
                  {slide.rightItems.slice(0, 4).map((item, i) => (
                    <li key={`${slide.id}-r-${i}`}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {slide.layout === 'code' && (
          <div className={compact ? 'space-y-1.5' : 'space-y-3'}>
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
          </div>
        )}

        {(slide.layout === 'points' ||
          slide.layout === 'steps' ||
          slide.layout === 'cta') && (
          <div className={compact ? 'space-y-2' : 'space-y-3'}>
            <h2 className={`font-display font-bold [text-wrap:balance] ${sectionTitleClass}`}>
              {slide.headline}
            </h2>
            {slide.body.trim() && (
              <p className={bodyCopyClass} style={{ color: theme.mutedTextHex }}>
                {slide.body}
              </p>
            )}
            {slide.items.length > 0 && (
              <ul className={compact ? 'space-y-1' : 'space-y-2'}>
                {slide.items.slice(0, 4).map((item, idx) => (
                  <li
                    key={`${slide.id}-item-${idx}`}
                    className={`flex items-start gap-2 rounded-lg border leading-snug ${
                      compact
                        ? 'px-2 py-1 text-[10px]'
                        : 'gap-2.5 px-3 py-2 text-xs sm:text-[13px]'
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
