'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  LINKEDIN_MAX_CAPTION_CHARS,
  splitLinkedInPostHook,
  type LinkedInDeck,
} from '@/lib/linkedin-slides';
import type { LinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';

interface LinkedInPostCompanionProps {
  deck: LinkedInDeck;
  copy: LinkedInSlidesCopy;
  onUpdateDeck: (patch: Partial<LinkedInDeck>) => void;
}

export default function LinkedInPostCompanion({
  deck,
  copy,
  onUpdateDeck,
}: LinkedInPostCompanionProps) {
  const [copiedField, setCopiedField] = useState<'caption' | 'comment' | null>(
    null
  );
  const hook = splitLinkedInPostHook(deck.postCaption);

  async function copyText(text: string, field: 'caption' | 'comment') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard blocked in headless/restricted environments
    }
  }

  return (
    <div className="space-y-5">
      {/* Main Post Caption */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="linkedin-caption-textarea"
            className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.companion.captionLabel}
          </label>
          <span
            className={`font-mono text-xs tabular-nums ${
              hook.remainingChars < 0
                ? 'font-semibold text-rose-600 dark:text-rose-400'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {hook.totalChars} / {LINKEDIN_MAX_CAPTION_CHARS} ·{' '}
            {hook.remainingChars} {copy.companion.charsRemainingLabel}
          </span>
        </div>

        <textarea
          id="linkedin-caption-textarea"
          rows={7}
          value={deck.postCaption}
          onChange={(e) => onUpdateDeck({ postCaption: e.target.value })}
          placeholder={copy.companion.captionPlaceholder}
          className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm leading-relaxed text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => copyText(deck.postCaption, 'caption')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {copiedField === 'caption' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                {copy.companion.copiedLabel}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.companion.copyCaptionBtn}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live 210-character Feed Hook Fold Preview */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          {copy.companion.hookPreviewHeading}
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {copy.companion.hookPreviewHint}
        </p>
        <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-3 text-xs leading-relaxed whitespace-pre-wrap text-zinc-900 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-100">
          {hook.beforeFold}
          {hook.isTruncated && (
            <span className="ml-1 font-semibold text-blue-600 dark:text-cyan-400">
              {copy.companion.seeMoreLabel}
            </span>
          )}
        </div>
      </div>

      {/* First Comment */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="linkedin-first-comment"
            className="text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            {copy.companion.firstCommentLabel}
          </label>
          <button
            type="button"
            onClick={() => copyText(deck.firstComment, 'comment')}
            className="inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-cyan-400"
          >
            {copiedField === 'comment' ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.companion.copiedLabel}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.companion.copyCommentBtn}
              </>
            )}
          </button>
        </div>

        <textarea
          id="linkedin-first-comment"
          rows={3}
          value={deck.firstComment}
          onChange={(e) => onUpdateDeck({ firstComment: e.target.value })}
          placeholder={copy.companion.firstCommentPlaceholder}
          className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />
      </div>

      {/* Publishing Steps */}
      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          {copy.companion.publishStepsHeading}
        </h3>
        <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {copy.companion.publishSteps.map((step, idx) => (
            <li key={step} className="flex items-start gap-2.5">
              <span className="font-mono font-semibold text-blue-600 tabular-nums dark:text-cyan-400">
                0{idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
