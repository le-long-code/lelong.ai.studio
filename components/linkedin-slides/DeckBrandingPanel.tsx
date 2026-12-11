'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  SLIDE_ASPECT_SPECS,
  SLIDE_THEMES,
  type DeckReadinessReport,
  type LinkedInDeck,
  type SlideAspectRatio,
  type SlideThemeId,
} from '@/lib/linkedin-slides';
import type { LinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import type { Locale } from '@/lib/i18n';

interface DeckBrandingPanelProps {
  deck: LinkedInDeck;
  locale: Locale;
  copy: LinkedInSlidesCopy;
  report: DeckReadinessReport;
  onUpdateDeck: (patch: Partial<LinkedInDeck>) => void;
}

const ASPECT_OPTIONS: SlideAspectRatio[] = ['4:5', '1:1', '16:9'];
const THEME_OPTIONS: SlideThemeId[] = [
  'editorial-light',
  'midnight-slate',
  'executive-navy',
  'emerald-studio',
  'warm-minimal',
];

export default function DeckBrandingPanel({
  deck,
  locale,
  copy,
  report,
  onUpdateDeck,
}: DeckBrandingPanelProps) {
  const aspectSpec = SLIDE_ASPECT_SPECS[deck.aspectRatio];

  return (
    <div className="space-y-6">
      {/* Deck Title */}
      <div>
        <label
          htmlFor="deck-title-input"
          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
        >
          {copy.branding.deckTitleLabel}
        </label>
        <input
          id="deck-title-input"
          type="text"
          value={deck.title}
          onChange={(e) => onUpdateDeck({ title: e.target.value })}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />
      </div>

      {/* Aspect Ratio Selector */}
      <div>
        <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          {copy.branding.aspectRatioLabel}
        </p>
        <div
          role="group"
          aria-label={copy.branding.aspectRatioLabel}
          className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {ASPECT_OPTIONS.map((ratio) => {
            const spec = SLIDE_ASPECT_SPECS[ratio];
            const active = deck.aspectRatio === ratio;
            return (
              <button
                key={ratio}
                type="button"
                onClick={() => onUpdateDeck({ aspectRatio: ratio })}
                aria-pressed={active}
                className={`min-h-10 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
                }`}
              >
                <span className="font-mono tabular-nums">
                  {locale === 'fr' ? spec.labelFr : spec.labelEn}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          {locale === 'fr'
            ? aspectSpec.recommendationFr
            : aspectSpec.recommendationEn}
        </p>
      </div>

      {/* Theme Selector */}
      <div>
        <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          {copy.branding.themeLabel}
        </p>
        <div
          role="group"
          aria-label={copy.branding.themeLabel}
          className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          {THEME_OPTIONS.map((themeId) => {
            const theme = SLIDE_THEMES[themeId];
            const active = deck.themeId === themeId;
            return (
              <button
                key={themeId}
                type="button"
                onClick={() => onUpdateDeck({ themeId })}
                aria-pressed={active}
                className={`flex min-h-10 items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-950 dark:border-cyan-400 dark:bg-zinc-900 dark:text-zinc-50'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border"
                  style={{
                    backgroundColor: theme.backgroundHex,
                    borderColor: theme.borderHex,
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: theme.accentHex }}
                  />
                </span>
                <span className="truncate">
                  {locale === 'fr' ? theme.nameFr : theme.nameEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Author Identity */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="author-name-input"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.branding.authorNameLabel}
          </label>
          <input
            id="author-name-input"
            type="text"
            value={deck.authorName}
            onChange={(e) => onUpdateDeck({ authorName: e.target.value })}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>

        <div>
          <label
            htmlFor="author-handle-input"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.branding.authorHandleLabel}
          </label>
          <input
            id="author-handle-input"
            type="text"
            value={deck.authorHandle}
            onChange={(e) => onUpdateDeck({ authorHandle: e.target.value })}
            className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="author-role-input"
          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
        >
          {copy.branding.authorRoleLabel}
        </label>
        <input
          id="author-role-input"
          type="text"
          value={deck.authorRole}
          onChange={(e) => onUpdateDeck({ authorRole: e.target.value })}
          className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />
      </div>

      {/* Footer Options */}
      <div className="flex flex-wrap gap-5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
          <input
            type="checkbox"
            checked={deck.showSlideNumbers}
            onChange={(e) =>
              onUpdateDeck({ showSlideNumbers: e.target.checked })
            }
            className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600"
          />
          {copy.branding.showNumbersLabel}
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
          <input
            type="checkbox"
            checked={deck.showSwipeHint}
            onChange={(e) => onUpdateDeck({ showSwipeHint: e.target.checked })}
            className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600"
          />
          {copy.branding.showSwipeHintLabel}
        </label>
      </div>

      {/* Deterministic Readability Diagnostics */}
      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          {copy.branding.readinessHeading}
        </h3>
        <ul className="mt-2.5 space-y-2">
          {report.findings.map((finding) => (
            <li
              key={finding.id}
              className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
            >
              {finding.severity === 'ok' ? (
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
              )}
              <span>{finding.message}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
