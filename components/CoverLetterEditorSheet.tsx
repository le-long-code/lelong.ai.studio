'use client';

import { Fragment, useEffect, useId, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  FileEdit,
  FileText,
  Printer,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import BrowserEmailSetting from '@/components/BrowserEmailSetting';
import CvPrintEmail from '@/components/CvPrintEmail';
import type { CoverLetterDocument } from '@/lib/cover-letter';
import {
  parseCoverLetterFromMarkdown,
  serializeCoverLetterToMarkdown,
  serializeCoverLetterToPlainText,
  type PlainTextExportMode,
} from '@/lib/cover-letter-markdown';
import {
  applyQuickFillToCoverLetter,
  deleteSavedCoverLetterDraft,
  getCoverLetterPresetById,
  getCoverLetterRolePresets,
  readSavedCoverLetterDrafts,
  saveCoverLetterDraft,
  type CoverLetterRolePresetId,
  type SavedCoverLetterDraft,
} from '@/lib/cover-letter-presets';
import {
  CANDIDATE_EMAIL_CHANGED_EVENT,
  CV_PREPARE_PRINT_EVENT,
  readStoredPrintContactEmail,
} from '@/lib/cv-print-contact';

interface CoverLetterEditorSheetProps {
  initialLetter: CoverLetterDocument;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Parse **bold** and *italic* safely into React nodes without raw HTML injection.
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export default function CoverLetterEditorSheet({
  initialLetter,
}: CoverLetterEditorSheetProps) {
  const isFr = initialLetter.locale === 'fr';
  const roleInputId = useId();
  const companyInputId = useId();
  const draftNameInputId = useId();

  const presets = useMemo(
    () => getCoverLetterRolePresets(initialLetter.locale),
    [initialLetter.locale]
  );

  const defaultMarkdown = useMemo(
    () => serializeCoverLetterToMarkdown(initialLetter),
    [initialLetter]
  );

  const [activePresetId, setActivePresetId] =
    useState<CoverLetterRolePresetId>('standard');
  const [quickRole, setQuickRole] = useState('');
  const [quickCompany, setQuickCompany] = useState('');
  const [markdownText, setMarkdownText] = useState(defaultMarkdown);

  const [savedDrafts, setSavedDrafts] = useState<SavedCoverLetterDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [isSaveDraftOpen, setIsSaveDraftOpen] = useState(false);
  const [draftNameInput, setDraftNameInput] = useState('');
  const [draftFeedback, setDraftFeedback] = useState('');

  const [storedEmail, setStoredEmail] = useState('');
  const [includeEmailInFullText, setIncludeEmailInFullText] = useState(true);

  const [isEditMode, setIsEditMode] = useState(false);
  const [isPlainTextOpen, setIsPlainTextOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [plainTextMode, setPlainTextMode] =
    useState<PlainTextExportMode>('body-only');

  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copiedPlainText, setCopiedPlainText] = useState(false);

  useEffect(() => {
    const syncEmail = () => {
      setStoredEmail(readStoredPrintContactEmail());
    };
    const syncDrafts = () => {
      setSavedDrafts(readSavedCoverLetterDrafts(initialLetter.locale));
    };

    syncEmail();
    syncDrafts();

    window.addEventListener(CANDIDATE_EMAIL_CHANGED_EVENT, syncEmail);
    return () => {
      window.removeEventListener(CANDIDATE_EMAIL_CHANGED_EVENT, syncEmail);
    };
  }, [initialLetter.locale]);

  const activePreset = useMemo(
    () => getCoverLetterPresetById(initialLetter.locale, activePresetId),
    [initialLetter.locale, activePresetId]
  );

  const presetMarkdown = useMemo(
    () => serializeCoverLetterToMarkdown(activePreset.document),
    [activePreset]
  );

  const hasMarkdownEdits = markdownText !== presetMarkdown;
  const hasAnyCustomization =
    activePresetId !== 'standard' ||
    Boolean(quickCompany.trim()) ||
    Boolean(quickRole.trim()) ||
    markdownText !== defaultMarkdown;

  const parsedMarkdownLetter = useMemo(
    () =>
      hasMarkdownEdits
        ? parseCoverLetterFromMarkdown(markdownText, activePreset.document)
        : activePreset.document,
    [hasMarkdownEdits, markdownText, activePreset.document]
  );

  const liveLetter = useMemo(
    () =>
      applyQuickFillToCoverLetter(parsedMarkdownLetter, {
        company: quickCompany,
        role: quickRole,
        presetDefaultRoleTitle: activePreset.defaultRoleTitle,
      }),
    [
      parsedMarkdownLetter,
      quickCompany,
      quickRole,
      activePreset.defaultRoleTitle,
    ]
  );

  const liveSerializedMarkdown = useMemo(
    () => serializeCoverLetterToMarkdown(liveLetter),
    [liveLetter]
  );

  const plainTextOutput = useMemo(
    () =>
      serializeCoverLetterToPlainText(liveLetter, {
        mode: plainTextMode,
        email:
          plainTextMode === 'full' && includeEmailInFullText && storedEmail
            ? storedEmail
            : undefined,
      }),
    [liveLetter, plainTextMode, includeEmailInFullText, storedEmail]
  );

  const markdownStats = useMemo(() => {
    const trimmed = markdownText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return { words, chars: markdownText.length };
  }, [markdownText]);

  const plainTextStats = useMemo(() => {
    const trimmed = plainTextOutput.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return { words, chars: plainTextOutput.length };
  }, [plainTextOutput]);

  const handleSelectPreset = (presetId: CoverLetterRolePresetId) => {
    const nextPreset = getCoverLetterPresetById(initialLetter.locale, presetId);
    setActivePresetId(presetId);
    setMarkdownText(serializeCoverLetterToMarkdown(nextPreset.document));
    setQuickRole(nextPreset.defaultRoleTitle);
    setActiveDraftId(null);
    setDraftFeedback('');
  };

  const handleOpenSaveDraft = () => {
    const suggested = [quickRole.trim(), quickCompany.trim()]
      .filter(Boolean)
      .join(' @ ');
    const activeExisting = savedDrafts.find((d) => d.id === activeDraftId);
    setDraftNameInput(
      activeExisting?.name || suggested || activePreset.label
    );
    setIsSaveDraftOpen(true);
    setDraftFeedback('');
  };

  const handleSaveDraftSubmit = (e: React.FormEvent, asNew = false) => {
    e.preventDefault();
    const result = saveCoverLetterDraft({
      id: !asNew && activeDraftId ? activeDraftId : undefined,
      name: draftNameInput,
      locale: initialLetter.locale,
      presetId: activePresetId,
      quickCompany,
      quickRole,
      markdown: markdownText,
    });
    setSavedDrafts(result.drafts);
    setActiveDraftId(result.savedDraft.id);
    setIsSaveDraftOpen(false);
    setDraftFeedback(
      isFr
        ? `Brouillon « ${result.savedDraft.name} » enregistré.`
        : `Saved draft "${result.savedDraft.name}" locally.`
    );
  };

  const handleLoadDraft = (draft: SavedCoverLetterDraft) => {
    setActivePresetId(draft.presetId);
    setQuickCompany(draft.quickCompany);
    setQuickRole(draft.quickRole);
    setMarkdownText(draft.markdown);
    setActiveDraftId(draft.id);
    setIsSaveDraftOpen(false);
    setDraftFeedback('');
  };

  const handleDeleteDraft = (draftId: string) => {
    const remaining = deleteSavedCoverLetterDraft(draftId, initialLetter.locale);
    setSavedDrafts(remaining);
    if (activeDraftId === draftId) {
      setActiveDraftId(null);
    }
    setDraftFeedback('');
  };

  const handleResetAll = () => {
    setActivePresetId('standard');
    setQuickCompany('');
    setQuickRole('');
    setMarkdownText(defaultMarkdown);
    setActiveDraftId(null);
    setIsSaveDraftOpen(false);
    setDraftFeedback('');
  };

  const handleResetMarkdownOnly = () => {
    setMarkdownText(presetMarkdown);
  };

  const handlePrint = () => {
    window.dispatchEvent(new CustomEvent(CV_PREPARE_PRINT_EVENT));

    const previousTitle = document.title;
    document.title = liveLetter.printFilenameTitle;

    let restored = false;
    const restoreTitle = () => {
      if (restored) return;
      restored = true;
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();
    window.setTimeout(restoreTitle, 2000);
  };

  const copyToClipboard = async (
    text: string,
    fallbackElementId: string,
    onDone: () => void
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      const textarea = document.getElementById(
        fallbackElementId
      ) as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.select();
        document.execCommand('copy');
        onDone();
      }
    }
  };

  const handleCopyMarkdown = () => {
    void copyToClipboard(
      liveSerializedMarkdown,
      'cover-letter-markdown-editor',
      () => {
        setCopiedMarkdown(true);
        window.setTimeout(() => setCopiedMarkdown(false), 2000);
      }
    );
  };

  const handleCopyPlainText = () => {
    void copyToClipboard(
      plainTextOutput,
      'cover-letter-plaintext-preview',
      () => {
        setCopiedPlainText(true);
        window.setTimeout(() => setCopiedPlainText(false), 2000);
      }
    );
  };

  const handleDownloadPlainText = () => {
    const blob = new Blob([plainTextOutput], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = liveLetter.plainTextFilename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="mb-8 space-y-5 print:hidden">
        {/* Primary Action Bar */}
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={handlePrint}
            className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{liveLetter.printPdfButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyPlainText}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white"
          >
            {copiedPlainText ? (
              <Check
                className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {copiedPlainText
                ? isFr
                  ? 'Texte copié !'
                  : 'Text Copied!'
                : isFr
                  ? 'Copier texte brut'
                  : 'Copy Plain Text'}
            </span>
          </button>

          <button
            type="button"
            aria-expanded={isPlainTextOpen}
            aria-controls="cover-letter-plaintext-panel"
            onClick={() => setIsPlainTextOpen((prev) => !prev)}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm ${
              isPlainTextOpen
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-cyan-400 dark:bg-cyan-950/40 dark:text-cyan-300'
                : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white'
            }`}
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isFr ? 'Texte formulaire (.txt)' : 'Form Text (.txt)'}
            </span>
          </button>

          <button
            type="button"
            aria-expanded={isEditMode}
            aria-controls="cover-letter-editor-panel"
            onClick={() => setIsEditMode((prev) => !prev)}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm ${
              isEditMode
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-cyan-400 dark:bg-cyan-950/40 dark:text-cyan-300'
                : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white'
            }`}
          >
            <FileEdit className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isFr
                ? isEditMode
                  ? 'Fermer éditeur'
                  : 'Édition (Markdown)'
                : isEditMode
                  ? 'Close Editor'
                  : 'Edit (Markdown)'}
            </span>
          </button>

          <button
            type="button"
            aria-expanded={tipsOpen}
            aria-controls="cover-letter-export-tips"
            onClick={() => setTipsOpen((prev) => !prev)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>{liveLetter.tipsToggleLabel}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform duration-150 ${tipsOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Role Presets, Saved Drafts, Quick-Fill Inputs & Browser Email */}
        <section
          aria-label={
            isFr
              ? 'Personnalisation rapide, modèles de poste et brouillons navigateur'
              : 'Quick-Fill Target, Role Presets, and Browser Drafts'
          }
          className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-[#111114]"
        >
          {/* Role Presets + Save Draft Trigger */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {isFr ? 'Modèle de poste' : 'Role Preset'}
              </p>
              <div
                role="group"
                aria-label={isFr ? 'Modèles de poste' : 'Role presets'}
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
              >
                {presets.map((preset) => {
                  const isActive = preset.id === activePresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      aria-pressed={isActive}
                      className={`min-h-9 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isActive
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
              <button
                type="button"
                onClick={handleOpenSaveDraft}
                aria-expanded={isSaveDraftOpen}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white"
              >
                <BookmarkPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {activeDraftId
                    ? isFr
                      ? 'Enregistrer / Dupliquer'
                      : 'Update / Save Draft'
                    : isFr
                      ? 'Enregistrer le brouillon'
                      : 'Save Draft'}
                </span>
              </button>

              {hasAnyCustomization && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{isFr ? 'Tout réinitialiser' : 'Reset All'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Inline Save Draft Form */}
          {isSaveDraftOpen && (
            <form
              onSubmit={(e) => handleSaveDraftSubmit(e, false)}
              className="mt-4 flex flex-col gap-2.5 border-t border-zinc-200/80 pt-4 sm:flex-row sm:items-end dark:border-zinc-800"
            >
              <div className="flex-1 space-y-1">
                <label
                  htmlFor={draftNameInputId}
                  className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                >
                  {isFr
                    ? 'Nom du brouillon (stocké uniquement dans votre navigateur)'
                    : 'Draft Name (stored only in your browser)'}
                </label>
                <input
                  id={draftNameInputId}
                  type="text"
                  value={draftNameInput}
                  onChange={(e) => setDraftNameInput(e.target.value)}
                  placeholder={
                    isFr
                      ? 'ex. Mistral AI — Architecte IA'
                      : 'e.g. Mistral AI — AI Architect'
                  }
                  className="min-h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus-visible:outline-none focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {activeDraftId
                      ? isFr
                        ? 'Mettre à jour'
                        : 'Update Draft'
                      : isFr
                        ? 'Enregistrer'
                        : 'Save Draft'}
                  </span>
                </button>

                {activeDraftId && (
                  <button
                    type="button"
                    onClick={(e) => handleSaveDraftSubmit(e, true)}
                    className="inline-flex min-h-10 items-center rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white"
                  >
                    {isFr ? 'Enregistrer comme nouveau' : 'Save as New'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsSaveDraftOpen(false)}
                  className="inline-flex min-h-10 items-center rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-600 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  {isFr ? 'Annuler' : 'Cancel'}
                </button>
              </div>
            </form>
          )}

          {draftFeedback && (
            <p
              role="status"
              className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400"
            >
              {draftFeedback}
            </p>
          )}

          {/* Browser-Saved Drafts List */}
          {savedDrafts.length > 0 && (
            <div className="mt-4 border-t border-zinc-200/80 pt-3.5 dark:border-zinc-800">
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {isFr
                  ? 'Brouillons enregistrés (navigateur)'
                  : 'Saved Browser Drafts'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {savedDrafts.map((draft) => {
                  const isCurrent = draft.id === activeDraftId;
                  return (
                    <div
                      key={draft.id}
                      className={`inline-flex max-w-full items-center overflow-hidden rounded-lg border transition-colors ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/70 dark:border-cyan-400 dark:bg-cyan-950/30'
                          : 'border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadDraft(draft)}
                        className={`min-h-10 max-w-60 truncate px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                          isCurrent
                            ? 'text-blue-800 dark:text-cyan-300'
                            : 'text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white'
                        }`}
                        title={draft.name}
                      >
                        {draft.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(draft.id)}
                        aria-label={
                          isFr
                            ? `Supprimer le brouillon ${draft.name}`
                            : `Delete draft ${draft.name}`
                        }
                        className="inline-flex min-h-10 items-center justify-center border-l border-zinc-200/80 px-2.5 text-zinc-500 transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick-Fill Target Role, Company Name & Browser Email */}
          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-zinc-200/80 pt-4 md:grid-cols-3 dark:border-zinc-800">
            <div className="space-y-1.5">
              <label
                htmlFor={roleInputId}
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                {isFr ? 'Poste visé (remplissage rapide)' : 'Target Role'}
              </label>
              <input
                id={roleInputId}
                type="text"
                value={quickRole}
                onChange={(e) => setQuickRole(e.target.value)}
                placeholder={
                  isFr
                    ? 'ex. Architecte Systèmes IA'
                    : 'e.g. Principal AI Architect'
                }
                className="min-h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
              <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {isFr
                  ? 'Met à jour l’objet, le détail du poste et le texte.'
                  : 'Updates the subject line, target detail, and body live.'}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={companyInputId}
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                {isFr ? 'Entreprise ciblée' : 'Company Name'}
              </label>
              <input
                id={companyInputId}
                type="text"
                value={quickCompany}
                onChange={(e) => setQuickCompany(e.target.value)}
                placeholder={
                  isFr ? 'ex. Mistral AI' : 'e.g. Anthropic / Mistral AI'
                }
                className="min-h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
              <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {isFr
                  ? 'Remplace le destinataire et les occurrences dans la lettre.'
                  : 'Fills the recipient block and company mentions live.'}
              </p>
            </div>

            <BrowserEmailSetting locale={initialLetter.locale} compact />
          </div>
        </section>

        {tipsOpen && (
          <section
            id="cover-letter-export-tips"
            aria-label={liveLetter.tipsHeading}
            className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111114]"
          >
            <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
              {liveLetter.tipsHeading}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {liveLetter.tipsIntro}
            </p>
            <ul className="mt-4 space-y-3 border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
              {liveLetter.tips.map((tip) => (
                <li key={tip.title} className="text-sm leading-relaxed">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {tip.title}:{' '}
                  </span>
                  <span className="text-zinc-600 dark:text-zinc-400">
                    {tip.detail}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {isPlainTextOpen && (
          <section
            id="cover-letter-plaintext-panel"
            aria-label={
              isFr
                ? 'Export texte brut sans balises pour formulaires'
                : 'Uncoded Plain Text Export for Application Forms'
            }
            className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111114]"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {isFr
                    ? 'Export texte brut · Prêt pour formulaires web'
                    : 'Plain Text Export · Ready for Application Forms'}
                </h2>
                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {isFr
                    ? 'Aucune balise Markdown (#, **, *) ni code HTML : collez ce texte directement dans les champs textarea des portails de recrutement.'
                    : 'Zero Markdown symbols (#, **, *) or HTML code—paste directly into online application form textareas.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPlainText}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  {copiedPlainText ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-emerald-400 dark:text-emerald-600"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {copiedPlainText
                      ? isFr
                        ? 'Texte copié !'
                        : 'Copied!'
                      : isFr
                        ? 'Copier le texte brut'
                        : 'Copy Plain Text'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPlainText}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{isFr ? 'Télécharger .txt' : 'Download .txt'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlainTextOpen(false)}
                  aria-label={
                    isFr
                      ? 'Fermer l’export texte brut'
                      : 'Close plain text export'
                  }
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label={
                  isFr
                    ? 'Portée de l’export texte brut'
                    : 'Plain text export scope'
                }
                className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <button
                  type="button"
                  onClick={() => setPlainTextMode('body-only')}
                  aria-pressed={plainTextMode === 'body-only'}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    plainTextMode === 'body-only'
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {isFr
                    ? 'Corps uniquement (champ formulaire)'
                    : 'Body Only (Form Textarea)'}
                </button>
                <button
                  type="button"
                  onClick={() => setPlainTextMode('full')}
                  aria-pressed={plainTextMode === 'full'}
                  className={`min-h-8 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    plainTextMode === 'full'
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {isFr
                    ? 'Lettre complète (avec en-tête)'
                    : 'Full Letter (With Header)'}
                </button>
              </div>

              {plainTextMode === 'full' && (
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      checked={includeEmailInFullText}
                      onChange={(e) =>
                        setIncludeEmailInFullText(e.target.checked)
                      }
                      className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <span>
                      {isFr
                        ? 'Inclure mon e-mail navigateur dans l’en-tête'
                        : 'Include browser email in header'}
                    </span>
                  </label>
                  {includeEmailInFullText && !storedEmail && (
                    <span className="text-xs text-amber-700 dark:text-amber-400">
                      {isFr
                        ? 'Renseignez un e-mail ci-dessus pour l’inclure.'
                        : 'Enter a contact email above to include it.'}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="mt-3">
              <textarea
                id="cover-letter-plaintext-preview"
                readOnly
                value={plainTextOutput}
                rows={14}
                aria-label={
                  isFr
                    ? 'Aperçu du texte brut sans balises'
                    : 'Uncoded plain text preview'
                }
                className="w-full resize-y rounded-lg border border-zinc-300 bg-zinc-50 p-4 font-sans text-sm leading-relaxed text-zinc-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                {isFr
                  ? 'Texte UTF-8 sans mise en forme codée · Compatible tous formulaires ATS'
                  : 'Clean UTF-8 plain text · Compatible with all web application portals'}
              </span>
              <span className="font-mono tabular-nums">
                {plainTextStats.words} {isFr ? 'mots' : 'words'} ·{' '}
                {plainTextStats.chars} {isFr ? 'car.' : 'chars'}
              </span>
            </div>
          </section>
        )}

        {isEditMode && (
          <section
            id="cover-letter-editor-panel"
            aria-label={
              isFr
                ? 'Éditeur Markdown de la lettre de motivation'
                : 'Motivation Letter Markdown Editor'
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
                    ? 'Modifiez librement la structure ou les paragraphes ci-dessous : l’aperçu PDF et l’export texte brut se mettent à jour en direct.'
                    : 'Customize sections or paragraphs below—both the PDF preview and plain text export update live.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  {copiedMarkdown ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-emerald-400 dark:text-emerald-600"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {copiedMarkdown
                      ? isFr
                        ? 'Copié !'
                        : 'Copied!'
                      : isFr
                        ? 'Copier Markdown'
                        : 'Copy Markdown'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleResetMarkdownOnly}
                  disabled={!hasMarkdownEdits}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{isFr ? 'Réinitialiser texte' : 'Reset Text'}</span>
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
                id="cover-letter-markdown-editor"
                value={markdownText}
                onChange={(e) => setMarkdownText(e.target.value)}
                rows={20}
                spellCheck
                aria-label={
                  isFr
                    ? 'Contenu de la lettre de motivation au format Markdown'
                    : 'Motivation letter content in Markdown format'
                }
                className="w-full resize-y rounded-lg border border-zinc-300 bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-[13px] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                {isFr
                  ? 'Repères : [Nom de l’entreprise] / [Intitulé du poste] sont remplis automatiquement via les champs ci-dessus.'
                  : 'Tip: [Company Name] and [Target Role] tokens auto-fill from the Quick-Fill inputs above.'}
              </span>
              <span className="font-mono tabular-nums">
                {markdownStats.words} {isFr ? 'mots' : 'words'} ·{' '}
                {markdownStats.chars} {isFr ? 'car.' : 'chars'}
                {hasMarkdownEdits ? (isFr ? ' · Modifié' : ' · Edited') : ''}
              </span>
            </div>
          </section>
        )}
      </div>

      {/* Printable formal A4 motivation letter sheet */}
      <article
        id="cover-letter-printable"
        aria-label={
          isFr
            ? `Lettre de motivation — ${liveLetter.sender.name}`
            : `Cover Letter — ${liveLetter.sender.name}`
        }
        className="cv-ats-sheet cover-letter-sheet overflow-hidden rounded-xl border border-zinc-200 border-t-4 border-t-blue-600 bg-white p-6 sm:p-10 lg:p-12 dark:border-zinc-800 dark:border-t-cyan-400 dark:bg-[#111114] print:rounded-none"
      >
        {/* Sender header */}
        <header className="border-b border-zinc-200 pb-6 dark:border-zinc-800 print:border-zinc-300 print:pb-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h1 className="font-display text-2xl font-bold uppercase tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50 print:text-xl print:text-zinc-950">
              {liveLetter.sender.name}
            </h1>
            {liveLetter.sender.locationValue && (
              <span className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-xs print:text-zinc-700">
                {liveLetter.sender.locationValue}
              </span>
            )}
          </div>

          {liveLetter.sender.headline && (
            <p className="mt-1.5 text-sm font-semibold text-blue-700 sm:text-base dark:text-cyan-400 print:mt-1 print:text-sm print:text-blue-800">
              {liveLetter.sender.headline}
            </p>
          )}

          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-700 dark:text-zinc-300 print:mt-2.5 print:text-[9.5pt] print:text-zinc-800">
            <CvPrintEmail label={isFr ? 'E-mail' : 'Email'} />
            {liveLetter.sender.websiteUrl && (
              <span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {liveLetter.sender.websiteLabel}:{' '}
                </span>
                <a
                  href={liveLetter.sender.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                >
                  {liveLetter.sender.websiteUrl}
                </a>
              </span>
            )}
            {liveLetter.sender.linkedinUrl && (
              <span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {liveLetter.sender.linkedinLabel}:{' '}
                </span>
                <a
                  href={liveLetter.sender.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                >
                  {liveLetter.sender.linkedinUrl}
                </a>
              </span>
            )}
            {liveLetter.sender.githubUrl && (
              <span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                  {liveLetter.sender.githubLabel}:{' '}
                </span>
                <a
                  href={liveLetter.sender.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                >
                  {liveLetter.sender.githubUrl}
                </a>
              </span>
            )}
          </dl>
        </header>

        {/* Recipient & Application Context */}
        <section
          aria-label={liveLetter.sectionHeadings.applicationDetails}
          className="mt-6 flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-start dark:border-zinc-800 print:mt-4 print:flex-row print:border-zinc-300 print:pb-3.5"
        >
          <div className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300 print:text-[10pt] print:text-zinc-800">
            {liveLetter.recipient.companyValue && (
              <p className="font-semibold text-zinc-950 dark:text-zinc-50 print:text-zinc-950">
                {liveLetter.recipient.companyValue}
              </p>
            )}
            {liveLetter.recipient.recipientValue && (
              <p>{liveLetter.recipient.recipientValue}</p>
            )}
            {liveLetter.recipient.roleValue && (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 print:text-[9.5pt] print:text-zinc-700">
                {liveLetter.recipient.roleLabel}
                {isFr ? ' :' : ':'} {liveLetter.recipient.roleValue}
              </p>
            )}
            {liveLetter.recipient.locationValue && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 print:text-[9.5pt] print:text-zinc-700">
                {liveLetter.recipient.locationValue}
              </p>
            )}
          </div>

          {liveLetter.recipient.dateValue && (
            <p className="font-mono text-xs font-medium text-zinc-600 sm:text-right dark:text-zinc-400 print:text-right print:text-[9.5pt] print:text-zinc-800">
              {liveLetter.recipient.dateValue}
            </p>
          )}
        </section>

        {/* Subject line */}
        {liveLetter.subject && (
          <div className="mt-6 print:mt-4">
            <p className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50 print:text-[10.8pt] print:text-zinc-950">
              <span className="text-blue-700 dark:text-cyan-400 print:text-zinc-950">
                {liveLetter.subjectLabel}
                {isFr ? ' :' : ':'}{' '}
              </span>
              {liveLetter.subject}
            </p>
          </div>
        )}

        {/* Letter body */}
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-800 sm:text-[15px] dark:text-zinc-200 print:mt-4 print:space-y-3 print:text-[10.2pt] print:leading-[1.52] print:text-zinc-900">
          {liveLetter.salutation && (
            <p className="font-medium text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
              {renderInlineMarkdown(liveLetter.salutation)}
            </p>
          )}

          {liveLetter.bodyBlocks.map((block, bIdx) => {
            if (block.type === 'paragraph') {
              return <p key={bIdx}>{renderInlineMarkdown(block.text)}</p>;
            }

            return (
              <ul
                key={bIdx}
                className="list-disc space-y-2 pl-5 marker:text-blue-600 dark:marker:text-cyan-400 print:space-y-1.5 print:marker:text-zinc-800"
              >
                {block.items.map((item, iIdx) => (
                  <li key={`${bIdx}-${iIdx}`} className="cv-print-avoid-break">
                    {renderInlineMarkdown(item)}
                  </li>
                ))}
              </ul>
            );
          })}

          {liveLetter.closing && (
            <p className="pt-2 print:pt-1">
              {renderInlineMarkdown(liveLetter.closing)}
            </p>
          )}

          {(liveLetter.signatureName || liveLetter.signatureTitle) && (
            <div className="cv-print-avoid-break pt-3 print:pt-2">
              {liveLetter.signatureName && (
                <p className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50 print:text-[11pt] print:text-zinc-950">
                  {liveLetter.signatureName}
                </p>
              )}
              {liveLetter.signatureTitle && (
                <p className="text-xs text-zinc-600 dark:text-zinc-400 print:text-[9.5pt] print:text-zinc-700">
                  {liveLetter.signatureTitle}
                </p>
              )}
            </div>
          )}
        </div>
      </article>
    </>
  );
}
