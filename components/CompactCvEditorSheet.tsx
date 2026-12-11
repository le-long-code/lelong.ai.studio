'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, FileEdit, RotateCcw, X } from 'lucide-react';
import CvPrintActions from '@/components/CvPrintActions';
import CvPrintEmail from '@/components/CvPrintEmail';
import type { CompactCvDocument } from '@/lib/cv';
import {
  parseCompactCvFromMarkdown,
  serializeCompactCvToMarkdown,
} from '@/lib/compact-cv-markdown';

interface CompactCvEditorSheetProps {
  initialCv: CompactCvDocument;
  guideHref: string;
  guideLinkLabel: string;
  topMetaRow?: React.ReactNode;
}

export default function CompactCvEditorSheet({
  initialCv,
  guideHref,
  guideLinkLabel,
  topMetaRow,
}: CompactCvEditorSheetProps) {
  const initialMarkdown = useMemo(
    () => serializeCompactCvToMarkdown(initialCv),
    [initialCv]
  );

  const [isEditMode, setIsEditMode] = useState(false);
  const [markdownText, setMarkdownText] = useState(initialMarkdown);
  const [copied, setCopied] = useState(false);

  const isFr = initialCv.locale === 'fr';
  const hasEdits = markdownText !== initialMarkdown;

  const liveCv = useMemo(
    () =>
      hasEdits
        ? parseCompactCvFromMarkdown(markdownText, initialCv)
        : initialCv,
    [hasEdits, markdownText, initialCv]
  );

  const stats = useMemo(() => {
    const trimmed = markdownText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = markdownText.length;
    return { words, chars };
  }, [markdownText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdownText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.getElementById(
        'compact-cv-markdown-editor'
      ) as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleReset = () => {
    setMarkdownText(initialMarkdown);
  };

  return (
    <>
      <div className="mb-8 space-y-5 print:hidden">
        {topMetaRow}

        <CvPrintActions
          locale={initialCv.locale}
          printFilenameTitle={liveCv.printFilenameTitle}
          printPdfButtonLabel={liveCv.printPdfButtonLabel}
          atsTipsToggleLabel={liveCv.atsTipsToggleLabel}
          atsTipsHeading={liveCv.atsTipsHeading}
          atsTipsIntro={liveCv.atsTipsIntro}
          atsTips={liveCv.atsTips}
          guideHref={guideHref}
          guideLinkLabel={guideLinkLabel}
          extraActions={
            <button
              type="button"
              aria-expanded={isEditMode}
              aria-controls="compact-cv-editor-panel"
              onClick={() => setIsEditMode((prev) => !prev)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isEditMode
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-cyan-400 dark:bg-cyan-950/40 dark:text-cyan-300'
                  : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white'
              }`}
            >
              <FileEdit className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isFr
                  ? isEditMode
                    ? 'Fermer l’éditeur'
                    : 'Mode édition (Markdown)'
                  : isEditMode
                    ? 'Close Editor'
                    : 'Edit Mode (Markdown)'}
              </span>
            </button>
          }
        />

        {isEditMode && (
          <section
            id="compact-cv-editor-panel"
            aria-label={
              isFr
                ? 'Éditeur Markdown en bloc du CV 1 page'
                : '1-Page CV Bulk Markdown Editor'
            }
            className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111114]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {isFr
                    ? 'Éditeur en bloc · Structure Markdown'
                    : 'Bulk Text Editor · Markdown Structure'}
                </h2>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {isFr
                    ? 'Modifiez plusieurs textes d’un coup ci-dessous : l’aperçu 1 page se met à jour en direct. Cliquez ensuite sur « Tout copier » pour me renvoyer le texte complet.'
                    : 'Edit multiple sections below at once—the 1-page CV preview updates live. Click "Copy All" when ready to paste the full Markdown back in chat.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400 dark:text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {copied
                      ? isFr
                        ? 'Copié !'
                        : 'Copied!'
                      : isFr
                        ? 'Tout copier'
                        : 'Copy All'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!hasEdits}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{isFr ? 'Réinitialiser' : 'Reset'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditMode(false)}
                  aria-label={isFr ? 'Fermer l’éditeur' : 'Close editor'}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-4">
              <textarea
                id="compact-cv-markdown-editor"
                value={markdownText}
                onChange={(e) => setMarkdownText(e.target.value)}
                rows={22}
                spellCheck
                aria-label={
                  isFr
                    ? 'Contenu complet du CV 1 page au format Markdown'
                    : 'Full 1-page CV content in Markdown format'
                }
                className="w-full resize-y rounded-lg border border-zinc-300 bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-[13px] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                {isFr
                  ? 'Repères : # Nom · ## Section · ### Poste | Organisation | Période (Durée) · - **Clé :** texte · - puce'
                  : 'Syntax: # Name · ## Section · ### Role | Organization | Period (Duration) · - **Label:** text · - bullet'}
              </span>
              <span className="font-mono tabular-nums">
                {stats.words} {isFr ? 'mots' : 'words'} · {stats.chars}{' '}
                {isFr ? 'car.' : 'chars'}
                {hasEdits ? (isFr ? ' · Modifié' : ' · Edited') : ''}
              </span>
            </div>
          </section>
        )}
      </div>

      <article
        id="cv-compact-printable"
        aria-label={`1-Page Curriculum Vitae — ${liveCv.name}`}
        className="cv-ats-sheet cv-compact-sheet overflow-hidden rounded-xl border border-zinc-200 border-t-4 border-t-blue-600 bg-white p-6 sm:p-8 lg:p-10 dark:border-zinc-800 dark:border-t-cyan-400 dark:bg-[#111114] print:rounded-none"
      >
        {/* Compact ATS-safe single-column header */}
        <header className="border-b border-zinc-200 pb-4 dark:border-zinc-800 print:border-zinc-300 print:pb-3.5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h1 className="font-display text-2xl font-bold uppercase tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50 print:text-[20pt] print:leading-tight print:text-zinc-950">
              {liveCv.name}
            </h1>
            {liveCv.locationLine && (
              <span className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-[9.5pt] print:text-zinc-700">
                {liveCv.locationLine}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm font-semibold text-blue-700 sm:text-base dark:text-cyan-400 print:mt-1 print:text-[10.8pt] print:leading-snug print:text-blue-800">
            {liveCv.headline}
          </p>

          <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-700 dark:text-zinc-300 print:mt-2.5 print:gap-x-4 print:gap-y-1 print:text-[9.4pt] print:leading-[1.4] print:text-zinc-800">
            {liveCv.focusLine && (
              <div className="flex flex-wrap gap-x-1">
                <dt className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {isFr ? 'Axes :' : 'Focus:'}
                </dt>
                <dd>{liveCv.focusLine}</dd>
              </div>
            )}
            <CvPrintEmail label={isFr ? 'E-mail' : 'Email'} />
            <div className="flex flex-wrap gap-x-3.5">
              <span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {isFr ? 'Site :' : 'Web:'}{' '}
                </span>
                <a
                  href={liveCv.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                >
                  {liveCv.websiteUrl}
                </a>
              </span>
              <span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {isFr ? 'LinkedIn :' : 'LinkedIn:'}{' '}
                </span>
                <a
                  href={liveCv.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                >
                  {liveCv.linkedinUrl}
                </a>
              </span>
              <span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {isFr ? 'GitHub :' : 'GitHub:'}{' '}
                </span>
                <a
                  href={liveCv.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                >
                  {liveCv.githubUrl}
                </a>
              </span>
            </div>
          </dl>
        </header>

        {/* Compact Summary */}
        <section className="mt-5 border-b border-zinc-200 pb-4 dark:border-zinc-800 print:mt-3.5 print:border-zinc-300 print:pb-3.5">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950 dark:text-zinc-50 print:text-[10.5pt] print:text-zinc-950">
            {liveCv.headings.summary}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-1.5 print:text-[10pt] print:leading-[1.46] print:text-zinc-800">
            {liveCv.summary}
          </p>
        </section>

        {/* Compact Inline Skills */}
        <section className="mt-5 border-b border-zinc-200 pb-4 dark:border-zinc-800 print:mt-3.5 print:border-zinc-300 print:pb-3.5">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950 dark:text-zinc-50 print:text-[10.5pt] print:text-zinc-950">
            {liveCv.headings.skills}
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-2 print:space-y-1.5 print:text-[9.7pt] print:leading-[1.42] print:text-zinc-800">
            {liveCv.skillLines.map((skill, idx) => (
              <li key={`${idx}-${skill.category}`}>
                {skill.category && (
                  <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                    {skill.category}
                    {skill.keywords ? (isFr ? ' :' : ':') : ''}{' '}
                  </span>
                )}
                {skill.keywords}
              </li>
            ))}
          </ul>
        </section>

        {/* Compact Chronological Experience */}
        <section className="mt-5 border-b border-zinc-200 pb-4 dark:border-zinc-800 print:mt-3.5 print:border-zinc-300 print:pb-3.5">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950 dark:text-zinc-50 print:text-[10.5pt] print:text-zinc-950">
            {liveCv.headings.experience}
          </h2>

          <div className="mt-3 space-y-4 print:mt-2.5 print:space-y-3.5">
            {liveCv.experience.map((role, idx) => (
              <div
                key={`${idx}-${role.period}`}
                className="cv-print-avoid-break space-y-1 print:space-y-1"
              >
                <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                  <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50 print:text-[10.2pt] print:font-bold print:leading-tight print:text-zinc-950">
                    {role.title}
                  </h3>
                  {(role.period || role.duration) && (
                    <p className="font-mono text-xs font-semibold text-zinc-700 tabular-nums dark:text-zinc-300 print:text-[9.3pt] print:text-zinc-900">
                      {role.period}
                      {role.duration ? ` (${role.duration})` : ''}
                    </p>
                  )}
                </div>
                {role.organization && (
                  <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-[9.4pt] print:leading-tight print:text-zinc-700">
                    {role.organization}
                  </p>
                )}
                {role.bullets.length > 0 && (
                  <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:mt-1 print:space-y-1 print:pl-4 print:text-[9.7pt] print:leading-[1.42] print:text-zinc-800 print:marker:text-zinc-700">
                    {role.bullets.map((bullet, bIdx) => (
                      <li key={`${bIdx}-${bullet}`}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Compact Education & Details */}
        <section className="mt-5 print:mt-3.5">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950 dark:text-zinc-50 print:text-[10.5pt] print:text-zinc-950">
            {liveCv.headings.educationAndInfo}
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-1.5 print:space-y-1.5 print:text-[9.7pt] print:leading-[1.42] print:text-zinc-800">
            {liveCv.infoItems.map((item, idx) => (
              <li key={`${idx}-${item.label}`}>
                {item.label && (
                  <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                    {item.label}
                    {isFr ? ' :' : ':'}{' '}
                  </span>
                )}
                {item.text}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  );
}
