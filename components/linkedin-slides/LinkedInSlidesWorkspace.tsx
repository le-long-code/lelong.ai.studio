'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  Clapperboard,
  Copy,
  Download,
  FileJson,
  FileText,
  Image as ImageIcon,
  LayoutTemplate,
  MessageSquareText,
  Palette,
  Trash2,
} from 'lucide-react';
import {
  auditLinkedInDeck,
  buildArchitectureSeedDeck,
  buildLinkedInPdfFilename,
  createBlankSlide,
  createDeckId,
  duplicateSlideAt,
  moveSlide,
  type DeckTemplatePreset,
  type LinkedInDeck,
  type LinkedInSlide,
} from '@/lib/linkedin-slides';
import { getLinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import type { PlayerMode } from '@/lib/linkedin-slides-player';
import {
  loadLinkedInSlidesWorkspace,
  persistLinkedInSlidesWorkspace,
} from '@/lib/linkedin-slides-store';
import { getTutoVideoHref, type Locale } from '@/lib/i18n';
import { importLinkedInDeckToTutoVideo } from '@/lib/tuto-video';
import {
  loadTutoVideoWorkspace,
  persistTutoVideoWorkspace,
} from '@/lib/tuto-video-store';
import SlidePreviewCard from './SlidePreviewCard';
import SlideEditorPanel from './SlideEditorPanel';
import DeckBrandingPanel from './DeckBrandingPanel';
import DeckPlayer from './DeckPlayer';
import LinkedInPostCompanion from './LinkedInPostCompanion';
import {
  JsonBackupModal,
  TemplatesModal,
} from './TemplatesAndBackupModals';
import {
  buildDeckPdfBlob,
  buildSingleSlidePngBlob,
} from './slide-canvas-renderer';

interface LinkedInSlidesWorkspaceProps {
  locale: Locale;
}

type EditorTab = 'slides' | 'branding' | 'companion';

export default function LinkedInSlidesWorkspace({
  locale,
}: LinkedInSlidesWorkspaceProps) {
  const router = useRouter();
  const copy = getLinkedInSlidesCopy(locale);
  const [hydrated, setHydrated] = useState(false);
  const [decks, setDecks] = useState<LinkedInDeck[]>(() => [
    buildArchitectureSeedDeck(locale),
  ]);
  const [activeDeckId, setActiveDeckId] = useState<string>(
    () => buildArchitectureSeedDeck(locale).id
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<EditorTab>('slides');
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [playerMode, setPlayerMode] = useState<PlayerMode>('closed');
  const [exportBusy, setExportBusy] = useState(false);
  const [handoffBusy, setHandoffBusy] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const playerRootRef = useRef<HTMLDivElement | null>(null);

  const handleRequestFullscreen = useCallback(() => {
    flushSync(() => {
      setPlayerMode('fullscreen');
    });
    const el = playerRootRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      try {
        void Promise.resolve(el.requestFullscreen()).catch(() => {});
      } catch {
        // Fallback smoothly to full-viewport presentation overlay if Fullscreen API is blocked
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLinkedInSlidesWorkspace(locale).then((snapshot) => {
      if (cancelled) return;
      setDecks(snapshot.decks);
      setActiveDeckId(snapshot.activeDeckId);
      setActiveSlideIndex(0);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeDeckId) ?? decks[0] ?? null,
    [decks, activeDeckId]
  );

  const safeSlideIndex = activeDeck
    ? Math.min(activeSlideIndex, Math.max(0, activeDeck.slides.length - 1))
    : 0;
  const activeSlide = activeDeck ? activeDeck.slides[safeSlideIndex] ?? null : null;

  const readinessReport = useMemo(
    () => (activeDeck ? auditLinkedInDeck(activeDeck, locale) : null),
    [activeDeck, locale]
  );

  async function commitDecks(nextDecks: LinkedInDeck[], nextActiveId: string) {
    setDecks(nextDecks);
    setActiveDeckId(nextActiveId);
    await persistLinkedInSlidesWorkspace(nextDecks, nextActiveId, true);
  }

  function handleUpdateDeck(patch: Partial<LinkedInDeck>) {
    if (!activeDeck) return;
    const updated: LinkedInDeck = {
      ...activeDeck,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    const nextDecks = decks.map((d) => (d.id === activeDeck.id ? updated : d));
    void commitDecks(nextDecks, activeDeck.id);
  }

  function handleUpdateSlide(patch: Partial<LinkedInSlide>) {
    if (!activeDeck || !activeSlide) return;
    const nextSlides = activeDeck.slides.map((s, idx) =>
      idx === safeSlideIndex ? { ...s, ...patch } : s
    );
    handleUpdateDeck({ slides: nextSlides });
  }

  function handleAddSlide() {
    if (!activeDeck) return;
    const newSlide = createBlankSlide('points', locale);
    const nextSlides = [...activeDeck.slides];
    const insertAt = safeSlideIndex + 1;
    nextSlides.splice(insertAt, 0, newSlide);
    handleUpdateDeck({ slides: nextSlides });
    setActiveSlideIndex(insertAt);
  }

  function handleDuplicateSlide() {
    if (!activeDeck) return;
    const { slides: nextSlides, insertedIndex } = duplicateSlideAt(
      activeDeck.slides,
      safeSlideIndex
    );
    handleUpdateDeck({ slides: nextSlides });
    setActiveSlideIndex(insertedIndex);
  }

  function handleMoveSlide(direction: -1 | 1) {
    if (!activeDeck) return;
    const target = safeSlideIndex + direction;
    if (target < 0 || target >= activeDeck.slides.length) return;
    const nextSlides = moveSlide(activeDeck.slides, safeSlideIndex, target);
    handleUpdateDeck({ slides: nextSlides });
    setActiveSlideIndex(target);
  }

  function handleDeleteSlide() {
    if (!activeDeck || activeDeck.slides.length <= 1) return;
    const nextSlides = activeDeck.slides.filter((_, idx) => idx !== safeSlideIndex);
    handleUpdateDeck({ slides: nextSlides });
    setActiveSlideIndex(Math.max(0, safeSlideIndex - 1));
  }

  function handleCreateFromTemplate(preset: DeckTemplatePreset) {
    const newDeck = preset.build(locale);
    const nextDecks = [newDeck, ...decks];
    void commitDecks(nextDecks, newDeck.id);
    setActiveSlideIndex(0);
    setTemplatesOpen(false);
  }

  function handleDuplicateDeck() {
    if (!activeDeck) return;
    const cloned: LinkedInDeck = {
      ...activeDeck,
      id: createDeckId('copy'),
      title: `${activeDeck.title} (${locale === 'fr' ? 'copie' : 'copy'})`,
      slides: activeDeck.slides.map((s) => ({
        ...s,
        items: [...s.items],
        leftItems: [...s.leftItems],
        rightItems: [...s.rightItems],
        visual: s.visual ? { ...s.visual } : undefined,
      })),
      updatedAt: new Date().toISOString(),
    };
    const nextDecks = [cloned, ...decks];
    void commitDecks(nextDecks, cloned.id);
    setActiveSlideIndex(0);
  }

  function handleDeleteDeck() {
    if (!activeDeck) return;
    const nextDecks = decks.filter((d) => d.id !== activeDeck.id);
    const nextActiveId = nextDecks[0]?.id ?? '';
    void commitDecks(nextDecks, nextActiveId);
    setActiveSlideIndex(0);
  }

  function handleImportDeck(imported: LinkedInDeck) {
    const nextDecks = [imported, ...decks];
    void commitDecks(nextDecks, imported.id);
    setActiveSlideIndex(0);
  }

  async function handleDownloadPdf() {
    if (!activeDeck || exportBusy) return;
    setExportBusy(true);
    setExportStatus(null);
    try {
      const blob = await buildDeckPdfBlob(activeDeck);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = buildLinkedInPdfFilename(
        activeDeck.title,
        activeDeck.aspectRatio
      );
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus(
        locale === 'fr'
          ? `PDF prêt (${activeDeck.slides.length} slides)`
          : `PDF exported (${activeDeck.slides.length} slides)`
      );
    } catch {
      setExportStatus(
        locale === 'fr'
          ? 'Impossible de générer le PDF.'
          : 'Could not generate PDF.'
      );
    } finally {
      setExportBusy(false);
    }
  }

  async function handleDownloadPng() {
    if (!activeDeck || exportBusy) return;
    try {
      const blob = await buildSingleSlidePngBlob(activeDeck, safeSlideIndex);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `slide-${String(safeSlideIndex + 1).padStart(2, '0')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore transient canvas export errors
    }
  }

  async function handleExportInTutoVideo() {
    if (!activeDeck || handoffBusy) return;
    setHandoffBusy(true);
    setExportStatus(null);
    try {
      await persistLinkedInSlidesWorkspace(decks, activeDeck.id, true);
      const imported = importLinkedInDeckToTutoVideo(activeDeck, { locale });
      const snap = await loadTutoVideoWorkspace(locale);
      await persistTutoVideoWorkspace(
        [imported, ...snap.projects],
        imported.id,
        true
      );
      router.push(getTutoVideoHref(locale));
    } catch {
      setExportStatus(
        locale === 'fr'
          ? 'Impossible d’ouvrir dans TutoVideo.'
          : 'Could not hand off deck to TutoVideo.'
      );
      setHandoffBusy(false);
    }
  }

  return (
    <div
      data-testid="linkedin-slides-workspace"
      data-hydrated={hydrated ? 'true' : 'false'}
      className="space-y-4 sm:space-y-5"
    >
      {/* Top Action Bar */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-zinc-200 bg-white p-3 sm:p-3.5 lg:flex-row lg:items-center lg:justify-between dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-wrap items-center gap-2">
          {decks.length > 0 && activeDeck && (
            <div className="w-full sm:w-auto sm:min-w-[210px]">
              <label htmlFor="deck-library-select" className="sr-only">
                {copy.toolbar.deckSelectLabel}
              </label>
              <select
                id="deck-library-select"
                value={activeDeck.id}
                onChange={(e) => {
                  setActiveDeckId(e.target.value);
                  setActiveSlideIndex(0);
                  void persistLinkedInSlidesWorkspace(
                    decks,
                    e.target.value,
                    true
                  );
                }}
                className="min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none sm:max-w-xs dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              >
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} ({d.slides.length})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={() => setTemplatesOpen(true)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <LayoutTemplate className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.toolbar.newDeckBtn}
          </button>

          {activeDeck && (
            <>
              <button
                type="button"
                onClick={handleDuplicateDeck}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.duplicateDeckBtn}
              </button>

              <button
                type="button"
                onClick={handleDeleteDeck}
                aria-label={`${copy.toolbar.deleteDeckBtn}: ${activeDeck.title}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs font-semibold text-rose-600 whitespace-nowrap shrink-0 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.deleteDeckBtn}
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {exportStatus && (
            <span
              role="status"
              className="font-mono text-xs text-emerald-700 dark:text-emerald-400"
            >
              {exportStatus}
            </span>
          )}

          <button
            type="button"
            onClick={() => setJsonModalOpen(true)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.toolbar.importExportJsonBtn}
          </button>

          {activeDeck && (
            <>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.exportPngBtn}
              </button>

              <button
                type="button"
                data-testid="linkedin-handoff-tuto-video-btn"
                onClick={() => void handleExportInTutoVideo()}
                disabled={handoffBusy}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-2 text-xs font-semibold text-blue-700 whitespace-nowrap shrink-0 transition-colors hover:bg-blue-100 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-cyan-500/30 dark:bg-cyan-950/30 dark:text-cyan-300 dark:hover:bg-cyan-950/50"
              >
                <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
                {handoffBusy
                  ? copy.toolbar.exportingTutoVideoBtn
                  : copy.toolbar.exportTutoVideoBtn}
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exportBusy}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:flex-initial dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {exportBusy
                  ? copy.toolbar.exportingPdfBtn
                  : copy.toolbar.exportPdfBtn}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Empty State vs Main Studio Split */}
      {!activeDeck || !activeSlide || !readinessReport ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-[#111114]">
          <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
            {copy.emptyState.title}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            {copy.emptyState.body}
          </p>
          <button
            type="button"
            onClick={() => setTemplatesOpen(true)}
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
            {copy.emptyState.createFromTemplateBtn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Live WYSIWYG Slide Preview */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <SlidePreviewCard
              deck={activeDeck}
              slide={activeSlide}
              slideIndex={safeSlideIndex}
              copy={copy}
              onSelectSlide={setActiveSlideIndex}
              onOpenTheater={() => setPlayerMode('theater')}
              onOpenFloating={() => setPlayerMode('floating')}
              onOpenFullscreen={handleRequestFullscreen}
            />
          </div>

          {/* Right Column: Tabbed Content, Style/Audit, and Post Companion */}
          <div className="lg:col-span-6">
            <div className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111114]">
              <div
                role="tablist"
                aria-label={copy.title}
                className="mb-6 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
              >
                {(
                  [
                    {
                      id: 'slides' as const,
                      label: copy.tabs.slidesEditor,
                      icon: FileText,
                    },
                    {
                      id: 'branding' as const,
                      label: copy.tabs.brandingStyle,
                      icon: Palette,
                    },
                    {
                      id: 'companion' as const,
                      label: copy.tabs.postCompanion,
                      icon: MessageSquareText,
                    },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                        active
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === 'slides' && (
                <SlideEditorPanel
                  slide={activeSlide}
                  slideIndex={safeSlideIndex}
                  totalSlides={activeDeck.slides.length}
                  firstComment={activeDeck.firstComment}
                  locale={locale}
                  copy={copy}
                  onUpdateSlide={handleUpdateSlide}
                  onAddSlide={handleAddSlide}
                  onDuplicateSlide={handleDuplicateSlide}
                  onMoveSlide={handleMoveSlide}
                  onDeleteSlide={handleDeleteSlide}
                />
              )}

              {activeTab === 'branding' && (
                <DeckBrandingPanel
                  deck={activeDeck}
                  locale={locale}
                  copy={copy}
                  report={readinessReport}
                  onUpdateDeck={handleUpdateDeck}
                />
              )}

              {activeTab === 'companion' && (
                <LinkedInPostCompanion
                  deck={activeDeck}
                  copy={copy}
                  onUpdateDeck={handleUpdateDeck}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <TemplatesModal
        open={templatesOpen}
        locale={locale}
        copy={copy}
        onClose={() => setTemplatesOpen(false)}
        onSelectTemplate={handleCreateFromTemplate}
      />

      <JsonBackupModal
        open={jsonModalOpen}
        locale={locale}
        deck={activeDeck}
        copy={copy}
        onClose={() => setJsonModalOpen(false)}
        onImportDeck={handleImportDeck}
      />

      {activeDeck && (
        <DeckPlayer
          mode={playerMode}
          deck={activeDeck}
          slideIndex={safeSlideIndex}
          copy={copy}
          rootRef={playerRootRef}
          onSelectSlide={setActiveSlideIndex}
          onChangeMode={setPlayerMode}
          onRequestFullscreen={handleRequestFullscreen}
        />
      )}
    </div>
  );
}
