'use client';

import { useEffect, useId, useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import {
  CANDIDATE_EMAIL_CHANGED_EVENT,
  readStoredPrintContactEmail,
  sanitizeStoredEmail,
  writeStoredPrintContactEmail,
} from '@/lib/cv-print-contact';
import type { Locale } from '@/lib/i18n';

interface BrowserEmailSettingProps {
  locale: Locale;
  compact?: boolean;
}

export default function BrowserEmailSetting({
  locale,
  compact = false,
}: BrowserEmailSettingProps) {
  const inputId = useId();
  const isFr = locale === 'fr';
  const [draftValue, setDraftValue] = useState('');
  const [savedEmail, setSavedEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const sync = () => {
      const current = readStoredPrintContactEmail();
      setSavedEmail(current);
      setDraftValue(current);
    };
    sync();
    window.addEventListener(CANDIDATE_EMAIL_CHANGED_EVENT, sync);
    return () => {
      window.removeEventListener(CANDIDATE_EMAIL_CHANGED_EVENT, sync);
    };
  }, []);

  const handleSave = (nextRaw: string) => {
    setDraftValue(nextRaw);
    const trimmed = nextRaw.trim();
    if (!trimmed) {
      writeStoredPrintContactEmail('');
      setSavedEmail('');
      setStatusMessage('');
      return;
    }

    const clean = sanitizeStoredEmail(trimmed);
    if (clean) {
      writeStoredPrintContactEmail(clean);
      setSavedEmail(clean);
      setStatusMessage(
        isFr ? 'Enregistré dans ce navigateur' : 'Saved in browser'
      );
    } else {
      setStatusMessage('');
    }
  };

  const handleClear = () => {
    writeStoredPrintContactEmail('');
    setDraftValue('');
    setSavedEmail('');
    setStatusMessage('');
  };

  const labelText = compact
    ? isFr
      ? 'E-mail (navigateur)'
      : 'Contact Email (Browser)'
    : isFr
      ? 'E-mail pour export PDF / texte (navigateur uniquement)'
      : 'Contact email for PDF / text export (browser only)';

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap dark:text-zinc-200"
        >
          <Lock
            className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
          <span>{labelText}</span>
        </label>

        {savedEmail && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0 dark:text-emerald-400">
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {compact
              ? isFr
                ? 'Enregistré'
                : 'Saved'
              : statusMessage ||
                (isFr ? 'Enregistré localement' : 'Saved locally')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="email"
          value={draftValue}
          onChange={(e) => handleSave(e.target.value)}
          placeholder={isFr ? 'vous@exemple.com' : 'you@example.com'}
          autoComplete="email"
          className="min-h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
        />
        {(draftValue || savedEmail) && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={
              isFr ? 'Effacer l’e-mail enregistré' : 'Clear saved email'
            }
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-zinc-300 bg-white px-2.5 text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        {isFr
          ? 'Stocké uniquement dans votre navigateur (localStorage), jamais dans le code ni envoyé à un serveur.'
          : 'Stored only in your browser (localStorage)—never committed to the repo or sent to a server.'}
      </p>
    </div>
  );
}
