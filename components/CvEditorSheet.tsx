'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, FileEdit, RotateCcw, X } from 'lucide-react';
import CvPrintActions from '@/components/CvPrintActions';
import CvPrintEmail from '@/components/CvPrintEmail';
import type { CvDocument } from '@/lib/cv';
import {
  parseCvFromMarkdown,
  serializeCvToMarkdown,
} from '@/lib/cv-markdown';

interface CvEditorSheetProps {
  initialCv: CvDocument;
  guideHref: string;
  guideLinkLabel: string;
  topMetaRow?: React.ReactNode;
}

export default function CvEditorSheet({
  initialCv,
  guideHref,
  guideLinkLabel,
  topMetaRow,
}: CvEditorSheetProps) {
  const initialMarkdown = useMemo(
    () => serializeCvToMarkdown(initialCv),
    [initialCv]
  );

  const [isEditMode, setIsEditMode] = useState(false);
  const [markdownText, setMarkdownText] = useState(initialMarkdown);
  const [copied, setCopied] = useState(false);

  const isFr = initialCv.locale === 'fr';
  const hasEdits = markdownText !== initialMarkdown;

  const liveCv = useMemo(
    () =>
      hasEdits ? parseCvFromMarkdown(markdownText, initialCv) : initialCv,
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
      const textarea = document.getElementById(
        'cv-markdown-editor'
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
              aria-controls="cv-editor-panel"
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
            id="cv-editor-panel"
            aria-label={
              isFr
                ? 'Éditeur Markdown en bloc du CV'
                : 'CV Bulk Markdown Editor'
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
                    ? 'Modifiez plusieurs textes d’un coup ci-dessous : l’aperçu du CV se met à jour en direct. Cliquez ensuite sur « Tout copier » pour me renvoyer le texte complet.'
                    : 'Edit multiple sections below at once—the CV preview updates live. Click "Copy All" when ready to paste the full Markdown back in chat.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  {copied ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-emerald-400 dark:text-emerald-600"
                      aria-hidden="true"
                    />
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
                id="cv-markdown-editor"
                value={markdownText}
                onChange={(e) => setMarkdownText(e.target.value)}
                rows={22}
                spellCheck
                aria-label={
                  isFr
                    ? 'Contenu complet du CV au format Markdown'
                    : 'Full CV content in Markdown format'
                }
                className="w-full resize-y rounded-lg border border-zinc-300 bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-[13px] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                {isFr
                  ? 'Repères : # Nom · ## Section · ### Poste | Org | Lieu | Période (Durée) · #### Clients · - puce'
                  : 'Syntax: # Name · ## Section · ### Role | Org | Location | Period (Duration) · #### Clients · - bullet'}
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
        id="cv-printable"
        aria-label={`Curriculum Vitae — ${liveCv.name}`}
        className="cv-ats-sheet rounded-xl border border-zinc-200 bg-white p-6 sm:p-10 lg:p-12 dark:border-zinc-800 dark:bg-[#111114]"
      >
        {/* ATS-safe single-column document header */}
        <header className="border-b border-zinc-200 pb-6 dark:border-zinc-800 print:border-zinc-300 print:pb-4">
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 print:text-2xl print:text-zinc-950">
            {liveCv.name}
          </h1>
          <p className="mt-2 text-base font-semibold text-blue-700 sm:text-lg dark:text-cyan-400 print:mt-1 print:text-sm print:text-zinc-900">
            {liveCv.headline}
          </p>

          <dl className="mt-4 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300 print:mt-3 print:space-y-1 print:text-xs print:text-zinc-800">
            {liveCv.contactBar.locationValue && (
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {liveCv.contactBar.locationLabel}:
                </dt>
                <dd>{liveCv.contactBar.locationValue}</dd>
              </div>
            )}
            {liveCv.contactBar.availabilityValue && (
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {liveCv.contactBar.availabilityLabel}:
                </dt>
                <dd>{liveCv.contactBar.availabilityValue}</dd>
              </div>
            )}
            <CvPrintEmail label={isFr ? 'E-mail' : 'Email'} />
            {(liveCv.contactBar.websiteUrl ||
              liveCv.contactBar.linkedinUrl ||
              liveCv.contactBar.githubUrl) && (
              <div className="flex flex-col gap-y-1 pt-1 sm:flex-row sm:flex-wrap sm:gap-x-5">
                {liveCv.contactBar.websiteUrl && (
                  <span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                      {liveCv.contactBar.websiteLabel}:{' '}
                    </span>
                    <a
                      href={liveCv.contactBar.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                    >
                      {liveCv.contactBar.websiteUrl}
                    </a>
                  </span>
                )}
                {liveCv.contactBar.linkedinUrl && (
                  <span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                      {liveCv.contactBar.linkedinLabel}:{' '}
                    </span>
                    <a
                      href={liveCv.contactBar.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                    >
                      {liveCv.contactBar.linkedinUrl}
                    </a>
                  </span>
                )}
                {liveCv.contactBar.githubUrl && (
                  <span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                      {liveCv.contactBar.githubLabel}:{' '}
                    </span>
                    <a
                      href={liveCv.contactBar.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                    >
                      {liveCv.contactBar.githubUrl}
                    </a>
                  </span>
                )}
              </div>
            )}
          </dl>
        </header>

        {/* Professional Summary */}
        <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
            {liveCv.headings.summary}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300 print:mt-1.5 print:text-xs print:leading-normal print:text-zinc-800">
            {liveCv.summary}
          </p>
        </section>

        {/* Technical Skills (plain text categories + keywords for ATS parsing) */}
        <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
            {liveCv.headings.skills}
          </h2>
          <div className="mt-3 space-y-3.5 print:mt-2 print:space-y-2">
            {liveCv.skillCategories.map((skill, idx) => (
              <div
                key={`${idx}-${skill.category}`}
                className="cv-print-avoid-break"
              >
                {skill.category && (
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100 print:text-xs print:font-bold print:text-zinc-950">
                    {skill.category}
                  </h3>
                )}
                {skill.items.length > 0 && (
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:mt-0.5 print:space-y-0.5 print:text-xs print:leading-normal print:text-zinc-800 print:marker:text-zinc-700">
                    {skill.items.map((item, iIdx) => (
                      <li key={`${iIdx}-${item}`}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Professional Experience */}
        <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
            {liveCv.headings.experience}
          </h2>

          <div className="mt-4 space-y-7 print:mt-2.5 print:space-y-4">
            {liveCv.experience.map((role, idx) => (
              <div
                key={`${idx}-${role.period}`}
                className="space-y-2.5 print:space-y-1.5"
              >
                <div className="cv-print-avoid-break">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 print:text-sm print:text-zinc-950">
                      {role.title}
                    </h3>
                    {(role.period || role.duration) && (
                      <p className="font-mono text-xs font-semibold text-zinc-700 tabular-nums dark:text-zinc-300 print:text-xs print:text-zinc-900">
                        {role.duration
                          ? `${role.period} (${role.duration})`
                          : role.period}
                      </p>
                    )}
                  </div>
                  {(role.organization || role.location) && (
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 print:text-xs print:text-zinc-800">
                      {[role.organization, role.location]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  {role.summary && (
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 print:mt-1 print:text-xs print:leading-normal print:text-zinc-800">
                      {role.summary}
                    </p>
                  )}
                </div>

                {role.highlights.length > 0 && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:space-y-1 print:text-xs print:leading-normal print:text-zinc-800 print:marker:text-zinc-700">
                    {role.highlights.map((item, hIdx) => (
                      <li
                        key={`${hIdx}-${item}`}
                        className="cv-print-avoid-break"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}

                {role.missions && role.missions.length > 0 && (
                  <div className="pt-2 print:pt-1">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 print:text-zinc-900">
                      {liveCv.headings.keyClients}
                    </h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:mt-1 print:text-xs print:text-zinc-800 print:marker:text-zinc-700">
                      {role.missions.map((mission, mIdx) => {
                        const meta = [mission.period, mission.team]
                          .filter(Boolean)
                          .join(' · ');
                        return (
                          <li
                            key={`${mIdx}-${mission.client}`}
                            className="cv-print-avoid-break"
                          >
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                              {mission.client}
                            </span>
                            {meta ? ` (${meta})` : ''}
                            {mission.stack ? ` — ${mission.stack}` : ''}
                            {mission.note ? ` · ${mission.note}` : ''}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Selected Projects & Initiatives */}
        <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
            {liveCv.headings.projects}
          </h2>

          <div className="mt-4 space-y-4 print:mt-2 print:space-y-2.5">
            {liveCv.selectedProjects.map((project, idx) => (
              <div
                key={`${idx}-${project.slug}`}
                className="cv-print-avoid-break"
              >
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 print:text-xs print:font-bold print:text-zinc-950">
                    {project.title}
                  </h3>
                  {project.year && (
                    <span className="font-mono text-xs text-zinc-600 tabular-nums dark:text-zinc-400 print:text-zinc-800">
                      {project.year}
                    </span>
                  )}
                </div>
                {(project.role || project.url) && (
                  <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-zinc-800">
                    {project.role}
                    {project.url ? (
                      <>
                        {project.role ? ' · ' : ''}
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                        >
                          {project.url}
                        </a>
                      </>
                    ) : null}
                  </p>
                )}
                {project.summary && (
                  <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:text-xs print:leading-normal print:text-zinc-800">
                    {project.summary}
                  </p>
                )}
                {project.stack && (
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 print:text-zinc-800">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-200 print:text-zinc-950">
                      Stack:{' '}
                    </span>
                    {project.stack}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
            {liveCv.headings.education}
          </h2>
          <div className="mt-3 space-y-3 print:mt-2">
            {liveCv.education.map((edu, idx) => (
              <div
                key={`${idx}-${edu.degree}`}
                className="cv-print-avoid-break"
              >
                <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 print:text-xs print:font-bold print:text-zinc-950">
                  {edu.degree}
                </h3>
                {edu.institution && (
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 print:text-xs print:text-zinc-800">
                    {edu.institution}
                  </p>
                )}
                {edu.details && (
                  <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400 print:text-xs print:text-zinc-800">
                    {edu.details}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Languages, Leadership & Details */}
        <section className="cv-print-avoid-break mt-7 print:mt-4">
          <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
            {liveCv.headings.languagesAndDetails}
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-2 print:space-y-1 print:text-xs print:leading-normal print:text-zinc-800">
            {liveCv.languages.length > 0 && (
              <li>
                <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                  {liveCv.languagesLabel}:{' '}
                </span>
                {liveCv.languages.join(', ')}
              </li>
            )}
            {liveCv.softSkills.length > 0 && (
              <li>
                <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                  {liveCv.softSkillsLabel}:{' '}
                </span>
                {liveCv.softSkills.join(' · ')}
              </li>
            )}
            {liveCv.details.length > 0 && (
              <li>
                <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                  {liveCv.detailsLabel}:{' '}
                </span>
                {liveCv.details.join(' · ')}
              </li>
            )}
            {liveCv.interests.length > 0 && (
              <li>
                <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                  {liveCv.interestsLabel}:{' '}
                </span>
                {liveCv.interests.join(', ')}
              </li>
            )}
          </ul>
        </section>
      </article>
    </>
  );
}
