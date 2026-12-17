'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  FileJson,
  Film,
  HardDrive,
  ImageDown,
  Import,
  Layers,
  Maximize2,
  Mic,
  Music,
  Palette,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { buildTutoSlidePngBlob } from '@/components/shared/slide-canvas-renderer';
import type { Locale } from '@/lib/i18n';
import {
  SLIDE_THEMES,
  type LinkedInDeck,
  type SlideThemeId,
} from '@/lib/linkedin-slides';
import { loadLinkedInSlidesWorkspace } from '@/lib/linkedin-slides-store';
import {
  buildSeedTutoVideoProject,
  clampSlideDurationSec,
  clampVolume,
  createBlankTutoSlide,
  createTutoProjectId,
  duplicateTutoSlideAt,
  formatTutoYouTubeMetadataText,
  generateTutoYouTubeChapters,
  importLinkedInDeckToTutoVideo,
  parseTutoProjectImportJson,
  reorderTutoSlides,
  serializeTutoProjectToJson,
  type TutoSlideScene,
  type TutoSlideTransitionType,
  type TutoVideoAspectRatio,
  type TutoVideoProject,
  type TutoVideoResolution,
} from '@/lib/tuto-video';
import { getTutoVideoCopy } from '@/lib/tuto-video-copy';
import type { HybridPlayerMode } from '@/lib/tuto-video-player';
import {
  collectReferencedTutoBlobIds,
  estimateTutoStorageQuota,
  loadTutoMediaBlob,
  loadTutoVideoWorkspace,
  ObjectUrlRegistry,
  persistTutoVideoWorkspace,
  purgeUnusedTutoBlobs,
  saveTutoMediaBlob,
  type TutoStorageQuotaEstimate,
} from '@/lib/tuto-video-store';
import {
  detectAudioExtension,
  formatStorageBytes,
  formatTimelineClock,
  isSupportedAudioFile,
} from '@/lib/video-builder-timeline';
import ExportYouTubePanel from './ExportYouTubePanel';
import HybridSlidePlayer from './HybridSlidePlayer';
import SlideSceneEditor from './SlideSceneEditor';
import TimelineTrackBar from './TimelineTrackBar';
import TutoSlideStage from './TutoSlideStage';

interface TutoVideoWorkbenchProps {
  locale: Locale;
}

type InspectorTab = 'scene' | 'project' | 'audio';

const THEME_IDS = Object.keys(SLIDE_THEMES) as SlideThemeId[];
const STATIC_SEED_ISO = '2026-01-01T00:00:00.000Z';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function probeAudioDuration(file: Blob): Promise<number> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || typeof URL === 'undefined') {
      resolve(0);
      return;
    }
    const url = URL.createObjectURL(file);
    const audio = document.createElement('audio');
    audio.preload = 'metadata';

    const finish = (duration: number) => {
      clearTimeout(timer);
      audio.removeAttribute('src');
      audio.load();
      URL.revokeObjectURL(url);
      resolve(
        Number.isFinite(duration) && duration > 0
          ? Math.round(duration * 100) / 100
          : 0
      );
    };

    const timer = setTimeout(() => finish(0), 6000);
    audio.addEventListener('loadedmetadata', () => finish(audio.duration), {
      once: true,
    });
    audio.addEventListener('error', () => finish(0), { once: true });
    audio.src = url;
    audio.load();
  });
}

export default function TutoVideoWorkbench({
  locale,
}: TutoVideoWorkbenchProps) {
  const copy = useMemo(() => getTutoVideoCopy(locale), [locale]);

  const [projects, setProjects] = useState<TutoVideoProject[]>(() => [
    buildSeedTutoVideoProject(locale, STATIC_SEED_ISO),
  ]);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => buildSeedTutoVideoProject(locale, STATIC_SEED_ISO).id
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<InspectorTab>('scene');

  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const urlRegistryRef = useRef<ObjectUrlRegistry | null>(null);

  const [quotaEstimate, setQuotaEstimate] =
    useState<TutoStorageQuotaEstimate | null>(null);
  const [purging, setPurging] = useState(false);
  const [purgeNote, setPurgeNote] = useState<string | null>(null);

  const [downloadingPng, setDownloadingPng] = useState(false);
  const [pngStatus, setPngStatus] = useState<string | null>(null);
  const [defaultsAppliedNote, setDefaultsAppliedNote] = useState(false);
  const [copiedKit, setCopiedKit] = useState(false);

  const [bgAudioBusy, setBgAudioBusy] = useState(false);
  const [bgAudioError, setBgAudioError] = useState<string | null>(null);
  const bgAudioInputRef = useRef<HTMLInputElement | null>(null);

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [linkedInDecks, setLinkedInDecks] = useState<LinkedInDeck[]>([]);
  const [loadingLinkedInDecks, setLoadingLinkedInDecks] = useState(false);

  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [jsonStatus, setJsonStatus] = useState<string | null>(null);
  const jsonUploadRef = useRef<HTMLInputElement | null>(null);

  const [playerMode, setPlayerMode] = useState<HybridPlayerMode>('closed');
  const [playerSessionKey, setPlayerSessionKey] = useState(0);
  const playerRootRef = useRef<HTMLDivElement | null>(null);

  const getRegistry = useCallback((): ObjectUrlRegistry | null => {
    if (typeof URL === 'undefined') return null;
    if (!urlRegistryRef.current) {
      urlRegistryRef.current = new ObjectUrlRegistry();
    }
    return urlRegistryRef.current;
  }, []);

  const activeProject = useMemo(
    () =>
      projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const safeSlideIndex = Math.min(
    Math.max(0, activeSlideIndex),
    Math.max(0, (activeProject?.slides.length ?? 1) - 1)
  );
  const activeScene =
    activeProject?.slides[safeSlideIndex] ?? activeProject?.slides[0];

  const syncQuota = useCallback(async () => {
    const est = await estimateTutoStorageQuota();
    setQuotaEstimate(est);
  }, []);

  const syncProjectBlobUrls = useCallback(
    async (projectList: TutoVideoProject[]) => {
      const registry = getRegistry();
      if (!registry) return;

      const referencedIds = collectReferencedTutoBlobIds(projectList);
      registry.reconcile(referencedIds);

      for (const blobId of referencedIds) {
        if (!registry.has(blobId)) {
          const blob = await loadTutoMediaBlob(blobId);
          if (blob) {
            registry.getOrCreate(blobId, blob);
          }
        }
      }

      const nextMap: Record<string, string> = {};
      for (const id of registry.keys()) {
        const url = registry.get(id);
        if (url) nextMap[id] = url;
      }
      setBlobUrls(nextMap);
    },
    [getRegistry]
  );

  // Hydrate workspace from IndexedDB + clean up ObjectURLs on unmount
  useEffect(() => {
    let cancelled = false;
    const registry = getRegistry();

    async function hydrate() {
      const snap = await loadTutoVideoWorkspace(locale);
      if (cancelled) return;
      if (snap.projects.length > 0) {
        setProjects(snap.projects);
        setActiveProjectId(snap.activeProjectId || snap.projects[0].id);
        await syncProjectBlobUrls(snap.projects);
      }
      await syncQuota();
    }

    void hydrate();
    return () => {
      cancelled = true;
      registry?.revokeAll();
    };
  }, [getRegistry, locale, syncProjectBlobUrls, syncQuota]);

  const commitWorkspace = useCallback(
    (nextProjects: TutoVideoProject[], nextActiveId: string) => {
      setProjects(nextProjects);
      setActiveProjectId(nextActiveId);
      void persistTutoVideoWorkspace(nextProjects, nextActiveId, true).then(
        () => {
          void syncQuota();
        }
      );
      void syncProjectBlobUrls(nextProjects);
    },
    [syncProjectBlobUrls, syncQuota]
  );

  const updateActiveProject = useCallback(
    (updater: (prev: TutoVideoProject) => TutoVideoProject) => {
      if (!activeProject) return;
      const updated = {
        ...updater(activeProject),
        updatedAt: new Date().toISOString(),
      };
      const nextProjects = projects.map((p) =>
        p.id === updated.id ? updated : p
      );
      commitWorkspace(nextProjects, updated.id);
    },
    [activeProject, commitWorkspace, projects]
  );

  const handleMediaBlobSaved = useCallback(
    (blobId: string, blob: Blob) => {
      const registry = getRegistry();
      if (!registry) return;
      const url = registry.replace(blobId, blob);
      setBlobUrls((prev) => ({ ...prev, [blobId]: url }));
      void syncQuota();
    },
    [getRegistry, syncQuota]
  );

  function handleCreateProject() {
    const fresh = buildSeedTutoVideoProject(locale);
    fresh.id = createTutoProjectId();
    fresh.title = copy.toolbar.defaultProjectTitle;
    const nextProjects = [fresh, ...projects];
    setActiveSlideIndex(0);
    commitWorkspace(nextProjects, fresh.id);
  }

  function handleDuplicateProject() {
    if (!activeProject) return;
    const cloned: TutoVideoProject = {
      ...activeProject,
      id: createTutoProjectId(),
      title: `${activeProject.title} (${locale === 'fr' ? 'copie' : 'copy'})`,
      slides: activeProject.slides.map((s) => ({
        ...s,
        items: [...s.items],
        leftItems: [...s.leftItems],
        rightItems: [...s.rightItems],
        media: s.media ? { ...s.media } : undefined,
        voiceover: s.voiceover ? { ...s.voiceover } : null,
      })),
      backgroundAudio: activeProject.backgroundAudio
        ? { ...activeProject.backgroundAudio }
        : null,
      updatedAt: new Date().toISOString(),
    };
    const nextProjects = [cloned, ...projects];
    setActiveSlideIndex(0);
    commitWorkspace(nextProjects, cloned.id);
  }

  function handleDeleteProject() {
    if (!activeProject) return;
    if (projects.length <= 1) {
      const fresh = buildSeedTutoVideoProject(locale);
      setActiveSlideIndex(0);
      commitWorkspace([fresh], fresh.id);
      return;
    }
    const remaining = projects.filter((p) => p.id !== activeProject.id);
    setActiveSlideIndex(0);
    commitWorkspace(remaining, remaining[0].id);
  }

  function handleUpdateScene(patch: Partial<TutoSlideScene>) {
    updateActiveProject((prev) => ({
      ...prev,
      slides: prev.slides.map((s, idx) =>
        idx === safeSlideIndex ? { ...s, ...patch } : s
      ),
    }));
  }

  function handleAddScene() {
    if (!activeProject) return;
    const newScene = createBlankTutoSlide('points', locale);
    newScene.durationSec = activeProject.defaultSlideDurationSec;
    newScene.transition = activeProject.defaultTransition;
    newScene.transitionDurationSec =
      activeProject.defaultTransition === 'none'
        ? 0
        : activeProject.defaultTransitionDurationSec;

    const insertAt = safeSlideIndex + 1;
    const nextSlides = [...activeProject.slides];
    nextSlides.splice(insertAt, 0, newScene);
    updateActiveProject((prev) => ({ ...prev, slides: nextSlides }));
    setActiveSlideIndex(insertAt);
  }

  function handleDuplicateScene(index: number) {
    if (!activeProject) return;
    const { slides, insertedIndex } = duplicateTutoSlideAt(
      activeProject.slides,
      index
    );
    updateActiveProject((prev) => ({ ...prev, slides }));
    setActiveSlideIndex(insertedIndex);
  }

  function handleMoveScene(index: number, direction: -1 | 1) {
    if (!activeProject) return;
    const target = index + direction;
    if (target < 0 || target >= activeProject.slides.length) return;
    const nextSlides = reorderTutoSlides(activeProject.slides, index, target);
    updateActiveProject((prev) => ({ ...prev, slides: nextSlides }));
    setActiveSlideIndex(target);
  }

  function handleDeleteScene(index: number) {
    if (!activeProject || activeProject.slides.length <= 1) return;
    const nextSlides = activeProject.slides.filter((_, idx) => idx !== index);
    updateActiveProject((prev) => ({ ...prev, slides: nextSlides }));
    setActiveSlideIndex(Math.min(index, nextSlides.length - 1));
  }

  async function handleOpenImportModal() {
    setImportModalOpen(true);
    setLoadingLinkedInDecks(true);
    try {
      const snap = await loadLinkedInSlidesWorkspace(locale);
      setLinkedInDecks(snap.decks);
    } finally {
      setLoadingLinkedInDecks(false);
    }
  }

  function handleImportLinkedInDeck(deck: LinkedInDeck) {
    if (!activeProject) return;
    const imported = importLinkedInDeckToTutoVideo(deck, {
      locale,
      aspectRatio: activeProject.aspectRatio,
      resolution: activeProject.resolution,
      defaultSlideDurationSec: activeProject.defaultSlideDurationSec,
      defaultTransition: activeProject.defaultTransition,
      defaultTransitionDurationSec: activeProject.defaultTransitionDurationSec,
    });
    const nextProjects = [imported, ...projects];
    setActiveSlideIndex(0);
    setImportModalOpen(false);
    commitWorkspace(nextProjects, imported.id);
  }

  async function handleDownloadSlidePng() {
    if (!activeProject) return;
    setDownloadingPng(true);
    setPngStatus(null);
    try {
      const blob = await buildTutoSlidePngBlob(activeProject, safeSlideIndex, {
        videoCutoutMode: 'placeholder',
      });
      const safeName =
        activeProject.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'tuto-slide';
      triggerDownload(
        blob,
        `${safeName}-slide-${String(safeSlideIndex + 1).padStart(2, '0')}.png`
      );
      setPngStatus(`${copy.stage.pngReadyPrefix} #${safeSlideIndex + 1}.`);
    } catch {
      setPngStatus(copy.stage.pngError);
    } finally {
      setDownloadingPng(false);
    }
  }

  async function handleUploadBgAudio(file: File | undefined) {
    if (!file || !activeProject) return;
    setBgAudioError(null);
    if (!isSupportedAudioFile(file)) {
      setBgAudioError(copy.audioChapters.unsupportedAudioError);
      return;
    }
    setBgAudioBusy(true);
    try {
      const durationSec = await probeAudioDuration(file);
      const blobId = `tbgaudio-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await saveTutoMediaBlob(blobId, file, file.name);
      handleMediaBlobSaved(blobId, file);

      updateActiveProject((prev) => ({
        ...prev,
        backgroundAudio: {
          blobId,
          label: file.name,
          durationSec,
          volume: prev.backgroundAudio?.volume ?? 0.25,
          duckedVolume: prev.backgroundAudio?.duckedVolume ?? 0.1,
          fadeOutSec: prev.backgroundAudio?.fadeOutSec ?? 1.5,
          loop: prev.backgroundAudio?.loop ?? true,
          fileExtension: detectAudioExtension(file),
        },
      }));
    } catch {
      setBgAudioError(copy.audioChapters.unsupportedAudioError);
    } finally {
      setBgAudioBusy(false);
      if (bgAudioInputRef.current) bgAudioInputRef.current.value = '';
    }
  }

  async function handlePurgeOrphanBlobs() {
    setPurging(true);
    setPurgeNote(null);
    try {
      const extraIds = collectReferencedTutoBlobIds(projects);
      const result = await purgeUnusedTutoBlobs(extraIds);
      await syncQuota();
      setPurgeNote(
        result.removedBlobIds.length > 0
          ? `${copy.storage.purgeResultPrefix} ${formatStorageBytes(result.freedBytes)} (${result.removedBlobIds.length})`
          : copy.storage.purgeNothing
      );
    } finally {
      setPurging(false);
    }
  }

  async function handleImportJsonFile(file: File | undefined) {
    if (!file) return;
    setJsonStatus(null);
    const text = await file.text();
    const res = parseTutoProjectImportJson(text, locale);
    if (!res.ok) {
      setJsonStatus(res.error);
      return;
    }
    const nextProjects = [res.project, ...projects];
    setActiveSlideIndex(0);
    commitWorkspace(nextProjects, res.project.id);
    setJsonStatus(copy.modals.importSuccess);
    if (jsonUploadRef.current) jsonUploadRef.current.value = '';
  }

  function handleOpenWindowPlayer() {
    setPlayerSessionKey((k) => k + 1);
    setPlayerMode('window');
  }

  function handleRequestFullscreenPlayer() {
    const targetEl = playerRootRef.current;
    setPlayerSessionKey((k) => (playerMode === 'closed' ? k + 1 : k));
    flushSync(() => {
      setPlayerMode('fullscreen');
    });
    if (targetEl && typeof targetEl.requestFullscreen === 'function') {
      void targetEl.requestFullscreen().catch(() => {
        setPlayerMode('window');
      });
    } else {
      setPlayerMode('window');
    }
  }

  const chapters = useMemo(
    () => (activeProject ? generateTutoYouTubeChapters(activeProject) : []),
    [activeProject]
  );
  const youtubeKitText = useMemo(
    () =>
      activeProject ? formatTutoYouTubeMetadataText(activeProject) : '',
    [activeProject]
  );

  if (!activeProject || !activeScene) return null;

  const activeVideoLayer =
    activeScene.media?.kind === 'video' ? activeScene.media : null;
  const activeVideoUrl = activeVideoLayer
    ? blobUrls[activeVideoLayer.blobId]
    : undefined;
  const isWide = activeProject.aspectRatio === '16:9';

  return (
    <div className="space-y-6">
      {/* Studio Top Toolbar */}
      <section
        aria-label={copy.toolbar.projectLabel}
        className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]"
      >
        <div className="flex flex-col gap-3">
          {/* Row 1: Saved project selector & CRUD actions */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-[220px] flex-1 sm:max-w-md">
              <label
                htmlFor="tuto-project-select"
                className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400"
              >
                {copy.toolbar.projectLabel}
              </label>
              <select
                id="tuto-project-select"
                value={activeProject.id}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setActiveSlideIndex(0);
                  commitWorkspace(projects, nextId);
                }}
                className="mt-1 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCreateProject}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.newProjectBtn}
              </button>

              <button
                type="button"
                onClick={handleDuplicateProject}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.duplicateProjectBtn}
              </button>

              <button
                type="button"
                onClick={handleDeleteProject}
                aria-label={copy.toolbar.deleteProjectBtn}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Row 2: Aspect, Resolution, Imports, and Hybrid Player Launchers */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-zinc-200/80 pt-3 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label={copy.toolbar.aspectLabel}
                className="inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
              >
                {(['16:9', '9:16'] as TutoVideoAspectRatio[]).map((ratio) => {
                  const selected = activeProject.aspectRatio === ratio;
                  return (
                    <button
                      key={ratio}
                      type="button"
                      data-testid={`tuto-aspect-${ratio}`}
                      onClick={() =>
                        updateActiveProject((prev) => ({
                          ...prev,
                          aspectRatio: ratio,
                        }))
                      }
                      className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        selected
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {ratio === '16:9'
                        ? copy.toolbar.aspectYoutube
                        : copy.toolbar.aspectShorts}
                    </button>
                  );
                })}
              </div>

              <div
                role="group"
                aria-label={copy.toolbar.resolutionLabel}
                className="inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
              >
                {(['720p', '1080p'] as TutoVideoResolution[]).map((res) => {
                  const selected = activeProject.resolution === res;
                  return (
                    <button
                      key={res}
                      type="button"
                      data-testid={`tuto-res-${res}`}
                      onClick={() =>
                        updateActiveProject((prev) => ({
                          ...prev,
                          resolution: res,
                        }))
                      }
                      className={`min-h-8 rounded-md px-2.5 py-1 font-mono text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        selected
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {res}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="tuto-open-import-deck-btn"
                onClick={() => void handleOpenImportModal()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Import className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.importLinkedInBtn}
              </button>

              <button
                type="button"
                onClick={() => {
                  setJsonStatus(null);
                  setJsonModalOpen(true);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.jsonBackupBtn}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="tuto-launch-player-btn"
                onClick={handleOpenWindowPlayer}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.playPresentationBtn}
              </button>

              <button
                type="button"
                onClick={handleRequestFullscreenPlayer}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.fullscreenBtn}
              </button>

              <button
                type="button"
                data-testid="tuto-jump-export-btn"
                onClick={() => {
                  document
                    .getElementById('tuto-export-panel')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-900 px-3 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.toolbar.exportYoutubeBtn}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Stage + Inspector Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Live Slide + Video Stage Column */}
        <section
          aria-labelledby="tuto-stage-heading"
          className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 lg:col-span-6 dark:border-zinc-800 dark:bg-[#111114]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <h2
              id="tuto-stage-heading"
              className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50"
            >
              {copy.stage.previewHeading}
            </h2>
            <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {activeProject.aspectRatio} · {activeProject.resolution}
            </span>
          </div>

          <div className="mt-4 flex justify-center">
            <div className={isWide ? 'w-full' : 'w-full max-w-[300px]'}>
              <TutoSlideStage
                project={activeProject}
                scene={activeScene}
                slideIndex={safeSlideIndex}
                videoUrl={activeVideoUrl}
                className="shadow-sm"
                testId="tuto-workbench-stage"
              />
            </div>
          </div>

          {/* Unboxed Media Metadata + PNG Action */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-3.5 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              {activeVideoLayer && (
                <span className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-cyan-400">
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.stage.videoAttachedLabel}
                </span>
              )}
              {activeScene.voiceover && (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.stage.voiceoverAttachedLabel}
                </span>
              )}
              {activeProject.backgroundAudio && (
                <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
                  <Music className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.stage.bgAudioActiveLabel}
                </span>
              )}
              {!activeVideoLayer &&
                !activeScene.voiceover &&
                !activeProject.backgroundAudio && (
                  <span>{copy.toolbar.savedLocally}</span>
                )}
            </div>

            <button
              type="button"
              disabled={downloadingPng}
              onClick={() => void handleDownloadSlidePng()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:bg-zinc-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
              {downloadingPng
                ? copy.stage.downloadingPngBtn
                : copy.stage.downloadPngBtn}
            </button>
          </div>

          {pngStatus && (
            <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {pngStatus}
            </p>
          )}
        </section>

        {/* Tabbed Inspector Column */}
        <section className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 lg:col-span-6 dark:border-zinc-800 dark:bg-[#111114]">
          <div
            role="tablist"
            aria-label={copy.title}
            className="mb-5 flex flex-wrap gap-1.5 border-b border-zinc-200 pb-3 dark:border-zinc-800"
          >
            {(
              [
                {
                  id: 'scene' as const,
                  label: copy.tabs.sceneMedia,
                  icon: Layers,
                },
                {
                  id: 'project' as const,
                  label: copy.tabs.projectTheme,
                  icon: Palette,
                },
                {
                  id: 'audio' as const,
                  label: copy.tabs.audioChapters,
                  icon: Music,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`tuto-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    selected
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'bg-zinc-100 text-zinc-600 hover:text-zinc-950 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'scene' && (
            <SlideSceneEditor
              key={activeScene.id}
              scene={activeScene}
              slideIndex={safeSlideIndex}
              totalSlides={activeProject.slides.length}
              locale={locale}
              copy={copy}
              onUpdateScene={handleUpdateScene}
              onAddSlide={handleAddScene}
              onDuplicateSlide={() => handleDuplicateScene(safeSlideIndex)}
              onMoveSlide={(dir) => handleMoveScene(safeSlideIndex, dir)}
              onDeleteSlide={() => handleDeleteScene(safeSlideIndex)}
              onMediaBlobSaved={handleMediaBlobSaved}
              voiceoverUrl={
                activeScene.voiceover?.blobId
                  ? blobUrls[activeScene.voiceover.blobId]
                  : undefined
              }
            />
          )}

          {activeTab === 'project' && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="tuto-project-title"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  {copy.projectPanel.titleLabel}
                </label>
                <input
                  id="tuto-project-title"
                  type="text"
                  value={activeProject.title}
                  placeholder={copy.projectPanel.titlePlaceholder}
                  onChange={(e) =>
                    updateActiveProject((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div>
                <label
                  htmlFor="tuto-project-description"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  {copy.projectPanel.descriptionLabel}
                </label>
                <textarea
                  id="tuto-project-description"
                  rows={3}
                  value={activeProject.description}
                  placeholder={copy.projectPanel.descriptionPlaceholder}
                  onChange={(e) =>
                    updateActiveProject((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
              </div>

              <div>
                <label
                  htmlFor="tuto-project-tags"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  {copy.projectPanel.tagsLabel}
                </label>
                <input
                  id="tuto-project-tags"
                  type="text"
                  value={activeProject.tags.join(', ')}
                  onChange={(e) =>
                    updateActiveProject((prev) => ({
                      ...prev,
                      tags: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .slice(0, 15),
                    }))
                  }
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                />
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {copy.projectPanel.tagsHint}
                </p>
              </div>

              {/* Theme Swatches */}
              <div>
                <p className="mb-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {copy.projectPanel.themeLabel}
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {THEME_IDS.map((themeId) => {
                    const spec = SLIDE_THEMES[themeId];
                    const selected = activeProject.themeId === themeId;
                    return (
                      <button
                        key={themeId}
                        type="button"
                        onClick={() =>
                          updateActiveProject((prev) => ({ ...prev, themeId }))
                        }
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-blue-600 bg-blue-50/40 text-zinc-950 dark:border-cyan-400 dark:bg-cyan-950/20 dark:text-zinc-50'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: spec.backgroundHex }}
                        />
                        <span className="truncate">
                          {locale === 'fr' ? spec.nameFr : spec.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Author Footer Metadata */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="tuto-author-name"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.projectPanel.authorNameLabel}
                  </label>
                  <input
                    id="tuto-author-name"
                    type="text"
                    value={activeProject.authorName}
                    onChange={(e) =>
                      updateActiveProject((prev) => ({
                        ...prev,
                        authorName: e.target.value,
                      }))
                    }
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tuto-author-handle"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.projectPanel.authorHandleLabel}
                  </label>
                  <input
                    id="tuto-author-handle"
                    type="text"
                    value={activeProject.authorHandle}
                    onChange={(e) =>
                      updateActiveProject((prev) => ({
                        ...prev,
                        authorHandle: e.target.value,
                      }))
                    }
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tuto-author-role"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    {copy.projectPanel.authorRoleLabel}
                  </label>
                  <input
                    id="tuto-author-role"
                    type="text"
                    value={activeProject.authorRole}
                    onChange={(e) =>
                      updateActiveProject((prev) => ({
                        ...prev,
                        authorRole: e.target.value,
                      }))
                    }
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={activeProject.showSlideNumbers}
                  onChange={(e) =>
                    updateActiveProject((prev) => ({
                      ...prev,
                      showSlideNumbers: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
                />
                <span>{copy.projectPanel.showSlideNumbersLabel}</span>
              </label>

              {/* Default Pacing Controls */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tuto-default-dur"
                      className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                    >
                      {copy.projectPanel.defaultDurationLabel}
                    </label>
                    <input
                      id="tuto-default-dur"
                      type="number"
                      min={1}
                      max={300}
                      step={0.5}
                      value={activeProject.defaultSlideDurationSec}
                      onChange={(e) =>
                        updateActiveProject((prev) => ({
                          ...prev,
                          defaultSlideDurationSec: clampSlideDurationSec(
                            Number(e.target.value)
                          ),
                        }))
                      }
                      className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tuto-default-trans"
                      className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                    >
                      {copy.projectPanel.defaultTransitionLabel}
                    </label>
                    <select
                      id="tuto-default-trans"
                      value={activeProject.defaultTransition}
                      onChange={(e) =>
                        updateActiveProject((prev) => ({
                          ...prev,
                          defaultTransition: e.target
                            .value as TutoSlideTransitionType,
                        }))
                      }
                      className="mt-1 min-h-9 w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    >
                      {(['none', 'fade', 'slideleft', 'wipeleft'] as const).map(
                        (t) => (
                          <option key={t} value={t}>
                            {copy.transitionNames[t]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      updateActiveProject((prev) => ({
                        ...prev,
                        slides: prev.slides.map((s) => ({
                          ...s,
                          durationSec: prev.defaultSlideDurationSec,
                          transition: prev.defaultTransition,
                          transitionDurationSec:
                            prev.defaultTransition === 'none'
                              ? 0
                              : prev.defaultTransitionDurationSec,
                        })),
                      }));
                      setDefaultsAppliedNote(true);
                    }}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {copy.projectPanel.applyDefaultsBtn}
                  </button>
                  {defaultsAppliedNote && (
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {copy.projectPanel.appliedDefaultsNote}
                    </span>
                  )}
                </div>
              </div>

              {/* Local Browser Media Store Quota & Purge */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <HardDrive
                      className="h-4 w-4 text-blue-600 dark:text-cyan-400"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {copy.storage.heading}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={purging}
                    onClick={() => void handlePurgeOrphanBlobs()}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    {purging ? copy.storage.purgingBtn : copy.storage.purgeBtn}
                  </button>
                </div>

                {quotaEstimate && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="font-mono tabular-nums">
                      {copy.storage.blobsLabel}: {quotaEstimate.mediaBlobCount}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {copy.storage.mediaUsedLabel}:{' '}
                      {formatStorageBytes(quotaEstimate.mediaBytes)}
                    </span>
                    {quotaEstimate.supported && quotaEstimate.quotaBytes > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {copy.storage.quotaUsedLabel}:{' '}
                          {(quotaEstimate.usageRatio * 100).toFixed(1)}%
                        </span>
                      </>
                    )}
                  </div>
                )}

                {purgeNote && (
                  <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {purgeNote}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="space-y-6">
              {/* Continuous Background Audio Track */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {copy.audioChapters.bgAudioHeading}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {copy.audioChapters.bgAudioSubtitle}
                    </p>
                  </div>

                  <input
                    ref={bgAudioInputRef}
                    type="file"
                    accept=".mp3,.wav,.m4a,.ogg,.webm,audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/webm"
                    className="hidden"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={(e) =>
                      void handleUploadBgAudio(e.target.files?.[0])
                    }
                  />

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={bgAudioBusy}
                      onClick={() => bgAudioInputRef.current?.click()}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {bgAudioBusy
                        ? copy.audioChapters.loadingBg
                        : activeProject.backgroundAudio
                          ? copy.audioChapters.replaceBgBtn
                          : copy.audioChapters.chooseBgBtn}
                    </button>

                    {activeProject.backgroundAudio && (
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveProject((prev) => ({
                            ...prev,
                            backgroundAudio: null,
                          }))
                        }
                        aria-label={copy.audioChapters.removeBgBtn}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {bgAudioError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {bgAudioError}
                  </p>
                )}

                {!activeProject.backgroundAudio ? (
                  <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {copy.audioChapters.noBgHint}
                  </p>
                ) : (
                  <div className="mt-4 space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                    <div className="flex items-center gap-2 text-xs text-zinc-800 dark:text-zinc-200">
                      <Music
                        className="h-4 w-4 shrink-0 text-blue-600 dark:text-cyan-400"
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">
                        {activeProject.backgroundAudio.label}
                      </span>
                      {activeProject.backgroundAudio.durationSec > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                            {formatTimelineClock(
                              activeProject.backgroundAudio.durationSec
                            )}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                          <label htmlFor="tuto-bg-vol">
                            {copy.audioChapters.bgVolumeLabel}
                          </label>
                          <span className="font-mono tabular-nums">
                            {Math.round(
                              activeProject.backgroundAudio.volume * 100
                            )}
                            %
                          </span>
                        </div>
                        <input
                          id="tuto-bg-vol"
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={activeProject.backgroundAudio.volume}
                          onChange={(e) =>
                            updateActiveProject((prev) =>
                              prev.backgroundAudio
                                ? {
                                    ...prev,
                                    backgroundAudio: {
                                      ...prev.backgroundAudio,
                                      volume: clampVolume(
                                        Number(e.target.value),
                                        0.25
                                      ),
                                    },
                                  }
                                : prev
                            )
                          }
                          className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                          <label htmlFor="tuto-bg-ducked">
                            {copy.audioChapters.bgDuckedLabel}
                          </label>
                          <span className="font-mono tabular-nums">
                            {Math.round(
                              activeProject.backgroundAudio.duckedVolume * 100
                            )}
                            %
                          </span>
                        </div>
                        <input
                          id="tuto-bg-ducked"
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={activeProject.backgroundAudio.duckedVolume}
                          onChange={(e) =>
                            updateActiveProject((prev) =>
                              prev.backgroundAudio
                                ? {
                                    ...prev,
                                    backgroundAudio: {
                                      ...prev.backgroundAudio,
                                      duckedVolume: clampVolume(
                                        Number(e.target.value),
                                        0.1
                                      ),
                                    },
                                  }
                                : prev
                            )
                          }
                          className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                          <label htmlFor="tuto-bg-fade">
                            {copy.audioChapters.bgFadeOutLabel}
                          </label>
                          <span className="font-mono tabular-nums">
                            {activeProject.backgroundAudio.fadeOutSec.toFixed(1)}
                            s
                          </span>
                        </div>
                        <input
                          id="tuto-bg-fade"
                          type="range"
                          min={0}
                          max={5}
                          step={0.2}
                          value={activeProject.backgroundAudio.fadeOutSec}
                          onChange={(e) =>
                            updateActiveProject((prev) =>
                              prev.backgroundAudio
                                ? {
                                    ...prev,
                                    backgroundAudio: {
                                      ...prev.backgroundAudio,
                                      fadeOutSec: Number(e.target.value),
                                    },
                                  }
                                : prev
                            )
                          }
                          className="mt-1 h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
                        />
                      </div>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={activeProject.backgroundAudio.loop}
                        onChange={(e) =>
                          updateActiveProject((prev) =>
                            prev.backgroundAudio
                              ? {
                                  ...prev,
                                  backgroundAudio: {
                                    ...prev.backgroundAudio,
                                    loop: e.target.checked,
                                  },
                                }
                              : prev
                          )
                        }
                        className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
                      />
                      <span>{copy.audioChapters.bgLoopLabel}</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Auto-Calculated YouTube Chapters & Metadata Kit */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {copy.audioChapters.chaptersHeading}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                      {copy.audioChapters.chaptersSubtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard
                        .writeText(youtubeKitText)
                        .then(() => {
                          setCopiedKit(true);
                          setTimeout(() => setCopiedKit(false), 1800);
                        })
                        .catch(() => {});
                    }}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    {copiedKit ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedKit
                      ? copy.audioChapters.copiedLabel
                      : copy.audioChapters.copyKitBtn}
                  </button>
                </div>

                <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                  {chapters.map((ch) => (
                    <li
                      key={`${ch.index}-${ch.timestamp}`}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSlideIndex(ch.index);
                          setActiveTab('scene');
                        }}
                        className="flex min-w-0 items-center gap-2.5 text-left hover:text-blue-600 dark:hover:text-cyan-400"
                      >
                        <span className="font-mono font-semibold tabular-nums text-blue-600 dark:text-cyan-400 shrink-0">
                          {ch.timestamp}
                        </span>
                        <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                          {ch.label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {copy.audioChapters.exportSprintNote}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Horizontal Scene Sequence & Chapters Timeline */}
      <TimelineTrackBar
        project={activeProject}
        activeSlideIndex={safeSlideIndex}
        copy={copy}
        onSelectSlide={(idx) => setActiveSlideIndex(idx)}
        onAddSlide={handleAddScene}
        onDuplicateSlide={handleDuplicateScene}
        onMoveSlide={handleMoveScene}
        onDeleteSlide={handleDeleteScene}
      />

      {/* YouTube MP4 Export & Metadata Kit */}
      <ExportYouTubePanel
        project={activeProject}
        copy={copy}
        sectionId="tuto-export-panel"
      />

      {/* LinkedIn Deck Import Modal */}
      {importModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tuto-import-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#111114]">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <div>
                <h2
                  id="tuto-import-modal-title"
                  className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50"
                >
                  {copy.modals.importDeckTitle}
                </h2>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {copy.modals.importDeckSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                aria-label={copy.modals.closeBtn}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto">
              {loadingLinkedInDecks ? (
                <p className="py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  {copy.modals.importDeckLoading}
                </p>
              ) : linkedInDecks.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  {copy.modals.importDeckEmpty}
                </p>
              ) : (
                linkedInDecks.map((deck) => {
                  const themeSpec = SLIDE_THEMES[deck.themeId];
                  return (
                    <div
                      key={deck.id}
                      data-testid={`tuto-import-deck-${deck.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 rounded-full border border-black/15"
                          style={{
                            backgroundColor:
                              themeSpec?.backgroundHex ?? '#0f172a',
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                            {deck.title}
                          </p>
                          <p className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                            {deck.slides.length} {copy.modals.importDeckSlidesUnit} ·{' '}
                            {deck.aspectRatio}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid={`tuto-confirm-import-deck-${deck.id}`}
                        onClick={() => handleImportLinkedInDeck(deck)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.modals.importDeckUseBtn}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* JSON Backup & Import Modal */}
      {jsonModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tuto-json-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-[#111114]">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <div>
                <h2
                  id="tuto-json-modal-title"
                  className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50"
                >
                  {copy.modals.jsonTitle}
                </h2>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {copy.modals.jsonSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJsonModalOpen(false)}
                aria-label={copy.modals.closeBtn}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <button
                type="button"
                onClick={() => {
                  const raw = serializeTutoProjectToJson(activeProject);
                  const blob = new Blob([raw], { type: 'application/json' });
                  const slug =
                    activeProject.title
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '') || 'tuto-video';
                  triggerDownload(blob, `${slug}.tutovideo.json`);
                }}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {copy.modals.downloadJsonBtn}
              </button>

              <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <label
                  htmlFor="tuto-json-upload"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  {copy.modals.uploadJsonLabel}
                </label>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {copy.modals.uploadJsonHint}
                </p>
                <input
                  id="tuto-json-upload"
                  ref={jsonUploadRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handleImportJsonFile(e.target.files?.[0])}
                  className="mt-2 block w-full text-xs text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-zinc-900 hover:file:bg-zinc-200 dark:text-zinc-300 dark:file:bg-zinc-800 dark:file:text-zinc-100"
                />
              </div>

              {jsonStatus && (
                <p className="text-xs font-medium text-blue-600 dark:text-cyan-400">
                  {jsonStatus}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hybrid Video-in-Slide Player */}
      <HybridSlidePlayer
        mode={playerMode}
        sessionKey={playerSessionKey}
        project={activeProject}
        initialSlideIndex={safeSlideIndex}
        blobUrls={blobUrls}
        copy={copy}
        rootRef={playerRootRef}
        onChangeMode={setPlayerMode}
        onRequestFullscreen={handleRequestFullscreenPlayer}
        onSelectSlide={(idx) => setActiveSlideIndex(idx)}
      />
    </div>
  );
}
