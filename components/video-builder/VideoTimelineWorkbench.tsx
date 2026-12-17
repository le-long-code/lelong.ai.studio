'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Clapperboard,
  Copy,
  Download,
  Film,
  HardDrive,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { getTutorialHref, getTutoVideoHref, type Locale } from '@/lib/i18n';
import {
  formatYouTubeMetadataText,
  generateYouTubeChapters,
  getProjectTotalDuration,
  reorderClips,
  type AspectRatioPreset,
  type AudioOverlayTrack,
  type ExportResolution,
  type VideoClipItem,
  type VideoProject,
} from '@/lib/video-builder';
import { getVideoBuilderCopy } from '@/lib/video-builder-copy';
import {
  collectReferencedBlobIds,
  createEmptyVideoProject,
  deleteVideoProject,
  estimateStorageQuota,
  listVideoProjects,
  loadMediaBlob,
  ObjectUrlRegistry,
  purgeUnusedBlobs,
  saveMediaBlob,
  saveVideoProject,
  type StorageQuotaEstimate,
} from '@/lib/video-builder-store';
import {
  buildTimelineSpans,
  calculateProjectMediaBytes,
  computeOverlayAudioGain,
  formatStorageBytes,
  formatTimelineClock,
  LARGE_MEDIA_WARNING_BYTES,
  resolveTimelinePlaybackPosition,
} from '@/lib/video-builder-timeline';
import {
  captureVideoThumbnail,
  isSupportedVideoFile,
  probeVideoMetadata,
} from '@/lib/video-frame-utils';
import {
  canUseStreamCopy,
  DEFAULT_VIDEO_EXPORT_OPTIONS,
  exportProjectVideo,
  type AudioExportBitrate,
  type HlsSegmentDurationSec,
  type VideoCrfQuality,
  type VideoEncoderPreset,
  type VideoExportFormat,
  type VideoExportMode,
  type VideoExportOptions,
  type VideoExportProgress,
} from '@/lib/video-ffmpeg-export';
import AudioTrackPanel from './AudioTrackPanel';
import ClipCard from './ClipCard';

interface VideoTimelineWorkbenchProps {
  locale: Locale;
}

export default function VideoTimelineWorkbench({ locale }: VideoTimelineWorkbenchProps) {
  const copy = getVideoBuilderCopy(locale);
  const urlRegistryRef = useRef<ObjectUrlRegistry>(new ObjectUrlRegistry());
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const preloadVideoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [projects, setProjects] = useState<VideoProject[]>(() => [
    createEmptyVideoProject({ id: 'proj-default', title: copy.toolbar.defaultProjectTitle }),
  ]);
  const [activeProjectId, setActiveProjectId] = useState('proj-default');
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const [quota, setQuota] = useState<StorageQuotaEstimate | null>(null);
  const [purgeNote, setPurgeNote] = useState<string | null>(null);
  const [purging, setPurging] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [copiedMeta, setCopiedMeta] = useState(false);
  const exportAbortRef = useRef<AbortController | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<VideoExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportedVideo, setExportedVideo] = useState<{
    url: string;
    filename: string;
    sizeBytes: number;
    mode: VideoExportMode;
    format: VideoExportFormat;
  } | null>(null);
  const [showAdvancedExport, setShowAdvancedExport] = useState(false);
  const [exportOptions, setExportOptions] = useState<VideoExportOptions>(
    DEFAULT_VIDEO_EXPORT_OPTIONS
  );

  const refreshQuota = useCallback(async () => {
    setQuota(await estimateStorageQuota());
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const saved = await listVideoProjects();
      if (cancelled) return;
      if (saved.length > 0) {
        setProjects(saved);
        setActiveProjectId(saved[0].id);
      } else {
        const seed = await saveVideoProject(
          createEmptyVideoProject({ id: 'proj-default', title: copy.toolbar.defaultProjectTitle })
        );
        if (cancelled) return;
        setProjects([seed]);
        setActiveProjectId(seed.id);
      }
      await refreshQuota();
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [copy.toolbar.defaultProjectTitle, refreshQuota]);

  useEffect(() => {
    const registry = urlRegistryRef.current;
    return () => {
      exportAbortRef.current?.abort();
      registry.revokeAll();
    };
  }, []);

  useEffect(() => {
    const url = exportedVideo?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [exportedVideo?.url]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const activeBlobIdsKey = useMemo(() => {
    if (!activeProject) return '';
    return Array.from(collectReferencedBlobIds([activeProject])).join('|');
  }, [activeProject]);

  useEffect(() => {
    let cancelled = false;
    async function syncObjectUrls() {
      const ids = activeBlobIdsKey ? activeBlobIdsKey.split('|') : [];
      const registry = urlRegistryRef.current;
      registry.reconcile(ids);

      for (const id of ids) {
        if (!registry.has(id)) {
          const blob = await loadMediaBlob(id);
          if (cancelled) return;
          if (blob) registry.getOrCreate(id, blob);
        }
      }
      if (cancelled) return;
      const nextMap: Record<string, string> = {};
      for (const id of ids) {
        const url = registry.get(id);
        if (url) nextMap[id] = url;
      }
      setBlobUrls(nextMap);
    }
    void syncObjectUrls();
    return () => {
      cancelled = true;
    };
  }, [activeBlobIdsKey]);

  const totalDurationSec = useMemo(
    () => (activeProject ? getProjectTotalDuration(activeProject) : 0),
    [activeProject]
  );
  const spans = useMemo(
    () => (activeProject ? buildTimelineSpans(activeProject) : []),
    [activeProject]
  );
  const playbackPos = useMemo(
    () => (activeProject ? resolveTimelinePlaybackPosition(activeProject, playheadSec) : null),
    [activeProject, playheadSec]
  );
  const chapters = useMemo(
    () => (activeProject ? generateYouTubeChapters(activeProject) : []),
    [activeProject]
  );
  const youtubeMetaText = useMemo(
    () => (activeProject ? formatYouTubeMetadataText(activeProject) : ''),
    [activeProject]
  );
  const projectMediaBytes = useMemo(
    () => (activeProject ? calculateProjectMediaBytes(activeProject) : 0),
    [activeProject]
  );

  const activeClipUrl = playbackPos ? blobUrls[playbackPos.clip.blobId] ?? '' : '';
  const preloadClipUrl =
    playbackPos && playbackPos.nextClipIndex !== null
      ? blobUrls[activeProject.clips[playbackPos.nextClipIndex]?.blobId ?? ''] ?? ''
      : '';
  const audioOverlayUrl = activeProject?.audioTrack
    ? blobUrls[activeProject.audioTrack.blobId] ?? ''
    : '';

  const commitProject = useCallback(async (updated: VideoProject) => {
    const saved = await saveVideoProject(updated);
    setProjects((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
    });
  }, []);

  function updateActiveProject(patch: Partial<VideoProject>) {
    if (!activeProject) return;
    void commitProject({ ...activeProject, ...patch, updatedAt: new Date().toISOString() });
  }

  async function handleNewProject() {
    setIsPlaying(false);
    setPlayheadSec(0);
    const created = await saveVideoProject(
      createEmptyVideoProject({
        id: `proj-${Date.now()}`,
        title: `${copy.toolbar.defaultProjectTitle} ${projects.length + 1}`,
        aspectRatio: activeProject?.aspectRatio ?? '16:9',
        resolution: activeProject?.resolution ?? '1080p',
      })
    );
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
  }

  async function handleDeleteProject() {
    if (!activeProject || projects.length <= 1) return;
    setIsPlaying(false);
    setPlayheadSec(0);
    const remaining = projects.filter((p) => p.id !== activeProject.id);
    await deleteVideoProject(activeProject.id);
    setProjects(remaining);
    setActiveProjectId(remaining[0].id);
  }

  async function handleImportFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0 || !activeProject) return;
    setImportError(null);
    const files = Array.from(fileList);
    if (files.some((f) => !isSupportedVideoFile(f))) {
      setImportError(copy.importer.unsupportedError);
      return;
    }

    setImporting(true);
    try {
      const added: VideoClipItem[] = [];
      for (const file of files) {
        const meta = await probeVideoMetadata(file);
        if (meta.duration <= 0) throw new Error(copy.importer.importFailedError);
        const thumbnailDataUrl = await captureVideoThumbnail(file);
        const blobId = `clip-blob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        await saveMediaBlob(blobId, file, file.name);
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'Clip';
        added.push({
          id: `clip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          blobId,
          duration: meta.duration,
          trimStart: 0,
          trimEnd: meta.duration,
          muted: false,
          label: baseName,
          thumbnailDataUrl,
          width: meta.width || 1920,
          height: meta.height || 1080,
          hasAudio: meta.hasAudio,
          fileSizeBytes: file.size,
        });
      }
      await commitProject({
        ...activeProject,
        clips: [...activeProject.clips, ...added],
      });
      await refreshQuota();
    } catch {
      setImportError(copy.importer.importFailedError);
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handlePurgeUnused() {
    setPurging(true);
    setPurgeNote(null);
    try {
      const res = await purgeUnusedBlobs();
      await refreshQuota();
      setPurgeNote(
        res.removedBlobIds.length > 0
          ? `${copy.storage.purgeResultPrefix} ${formatStorageBytes(res.freedBytes)} (${res.removedBlobIds.length})`
          : copy.storage.purgeNothing
      );
    } finally {
      setPurging(false);
    }
  }

  function handleClipUpdate(clipId: string, patch: Partial<VideoClipItem>) {
    if (!activeProject) return;
    updateActiveProject({
      clips: activeProject.clips.map((c) => (c.id === clipId ? { ...c, ...patch } : c)),
    });
  }

  function handleClipMove(index: number, direction: -1 | 1) {
    if (!activeProject) return;
    updateActiveProject({ clips: reorderClips(activeProject.clips, index, index + direction) });
  }

  function handleClipDelete(clipId: string) {
    if (!activeProject) return;
    setIsPlaying(false);
    setPlayheadSec(0);
    updateActiveProject({ clips: activeProject.clips.filter((c) => c.id !== clipId) });
  }

  function seekToGlobalTime(nextSec: number) {
    const clamped = Math.min(totalDurationSec, Math.max(0, nextSec));
    setPlayheadSec(clamped);
    const pos = resolveTimelinePlaybackPosition(activeProject, clamped);
    if (pos && videoRef.current && Math.abs(videoRef.current.currentTime - pos.clipLocalTimeSec) > 0.12) {
      try {
        videoRef.current.currentTime = pos.clipLocalTimeSec;
      } catch {
        // Ignore seek errors while media element metadata is loading
      }
    }
    if (audioRef.current && activeProject.audioTrack) {
      const dur = audioRef.current.duration;
      const targetAudioTime =
        dur > 0 ? (activeProject.audioTrack.loop ? clamped % dur : Math.min(clamped, dur)) : clamped;
      try {
        audioRef.current.currentTime = targetAudioTime;
      } catch {
        // Ignore audio seek before metadata ready
      }
    }
  }

  const activeClipId = playbackPos?.clip.id ?? '';
  const activeClipMuted = playbackPos?.clip.muted ?? false;
  const activeClipLocalTime = playbackPos?.clipLocalTimeSec ?? 0;

  // Sync <video> mute/volume, clip transitions, and <audio> overlay play/pause
  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video || !activeClipId) return;

    const clipVol = activeProject.audioTrack
      ? Math.min(1, Math.max(0, activeProject.audioTrack.clipVolume))
      : 1;
    video.muted = activeClipMuted || clipVol === 0;
    video.volume = clipVol;

    if (!isPlaying && Math.abs(video.currentTime - activeClipLocalTime) > 0.25) {
      try {
        video.currentTime = activeClipLocalTime;
      } catch {
        // Ignore before loadedmetadata
      }
    }

    if (audio && activeProject.audioTrack) {
      audio.loop = activeProject.audioTrack.loop;
      audio.volume = computeOverlayAudioGain(
        activeProject.audioTrack,
        playheadSec,
        totalDurationSec
      );
    }

    if (isPlaying) {
      void video.play().catch(() => setIsPlaying(false));
      if (audio && audioOverlayUrl) {
        void audio.play().catch(() => {});
      }
    } else {
      video.pause();
      audio?.pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, activeClipId, activeClipMuted, activeClipUrl, audioOverlayUrl, activeProject.audioTrack]);

  function handleVideoTimeUpdate() {
    const video = videoRef.current;
    if (!video || !isPlaying || !playbackPos) return;
    const span = spans[playbackPos.clipIndex];
    if (!span) return;
    const currentGlobal = span.timelineStartSec + Math.max(0, video.currentTime - span.trimStartSec);
    const nextSpan = spans[playbackPos.clipIndex + 1];

    if (audioRef.current && activeProject.audioTrack) {
      audioRef.current.volume = computeOverlayAudioGain(
        activeProject.audioTrack,
        currentGlobal,
        totalDurationSec
      );
    }

    if (video.currentTime >= span.trimEndSec - 0.04) {
      if (nextSpan) {
        setPlayheadSec(nextSpan.timelineStartSec);
      } else {
        setIsPlaying(false);
        setPlayheadSec(totalDurationSec);
      }
    } else {
      setPlayheadSec(Math.min(totalDurationSec, currentGlobal));
    }
  }

  function handleCopyMetadata() {
    if (!youtubeMetaText) return;
    void navigator.clipboard?.writeText(youtubeMetaText).then(() => {
      setCopiedMeta(true);
      setTimeout(() => setCopiedMeta(false), 1800);
    });
  }

  const streamCopyEligible = useMemo(
    () => (activeProject ? canUseStreamCopy(activeProject, undefined, exportOptions) : false),
    [activeProject, exportOptions]
  );

  const tutorialSlug =
    locale === 'fr' ? 'formats-video-et-streaming' : 'video-formats-and-streaming';
  const formatsTutorialHref = getTutorialHref(tutorialSlug, locale);

  function triggerBlobDownload(url: string, filename: string) {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  async function handleExportVideo() {
    if (!activeProject || activeProject.clips.length === 0 || exporting) return;
    setIsPlaying(false);
    setExportError(null);
    setExporting(true);
    setExportProgress({
      phase: 'loading-core',
      progress: 0.02,
      mode: streamCopyEligible ? 'stream-copy' : 'transcode',
    });

    const controller = new AbortController();
    exportAbortRef.current = controller;

    try {
      const result = await exportProjectVideo({
        project: activeProject,
        loadBlob: loadMediaBlob,
        exportOptions,
        onProgress: (prog) => setExportProgress(prog),
        signal: controller.signal,
      });
      const url = URL.createObjectURL(result.blob);
      setExportedVideo({
        url,
        filename: result.filename,
        sizeBytes: result.sizeBytes,
        mode: result.mode,
        format: result.format,
      });
      triggerBlobDownload(url, result.filename);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setExportError(copy.videoExport.cancelledMsg);
      } else {
        setExportError(copy.videoExport.failedError);
      }
    } finally {
      exportAbortRef.current = null;
      setExporting(false);
    }
  }

  function handleCancelExport() {
    exportAbortRef.current?.abort();
  }

  function renderExportPhaseLabel(prog: VideoExportProgress): string {
    switch (prog.phase) {
      case 'loading-core':
        return copy.videoExport.phaseLoadingCore;
      case 'writing-inputs':
        return copy.videoExport.phaseWritingInputs;
      case 'encoding':
        return copy.videoExport.phaseEncoding;
      case 'finalizing':
        return copy.videoExport.phaseFinalizing;
    }
  }

  const isPortrait = activeProject.aspectRatio === '9:16';

  return (
    <div className="space-y-6">
      {/* Project & Format Toolbar */}
      <section
        aria-label={copy.toolbar.projectLabel}
        className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="vb-project-select"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                {copy.toolbar.projectLabel}
              </label>
              <div className="mt-1 flex items-center gap-2">
                <select
                  id="vb-project-select"
                  value={activeProject.id}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setPlayheadSec(0);
                    setActiveProjectId(e.target.value);
                  }}
                  className="min-h-10 w-full min-w-0 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm font-medium text-zinc-950 focus:border-blue-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                >
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void handleNewProject()}
                  aria-label={copy.toolbar.newProjectBtn}
                  className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{copy.toolbar.newProjectBtn}</span>
                </button>
                {projects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteProject()}
                    aria-label={copy.toolbar.deleteProjectBtn}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="vb-project-title"
                className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
              >
                {copy.toolbar.projectTitleLabel}
              </label>
              <input
                id="vb-project-title"
                type="text"
                value={activeProject.title}
                placeholder={copy.toolbar.projectTitlePlaceholder}
                onChange={(e) => updateActiveProject({ title: e.target.value })}
                className="mt-1 min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-400 dark:focus:border-blue-500 dark:focus:bg-zinc-900 dark:focus:text-zinc-50"
              />
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div>
                <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {copy.toolbar.aspectLabel}
                </span>
                <div
                  role="group"
                  aria-label={copy.toolbar.aspectLabel}
                  className="mt-1 inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                >
                  {(['16:9', '9:16'] as AspectRatioPreset[]).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      aria-pressed={activeProject.aspectRatio === ratio}
                      onClick={() => updateActiveProject({ aspectRatio: ratio })}
                      className={`min-h-8 rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        activeProject.aspectRatio === ratio
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {ratio === '16:9' ? copy.toolbar.aspectYoutube : copy.toolbar.aspectShorts}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {copy.toolbar.resolutionLabel}
                </span>
                <div
                  role="group"
                  aria-label={copy.toolbar.resolutionLabel}
                  className="mt-1 inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                >
                  {(['720p', '1080p'] as ExportResolution[]).map((res) => (
                    <button
                      key={res}
                      type="button"
                      aria-pressed={activeProject.resolution === res}
                      onClick={() => updateActiveProject({ resolution: res })}
                      className={`min-h-8 rounded-md px-2.5 font-mono text-xs font-semibold whitespace-nowrap transition-colors ${
                        activeProject.resolution === res
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Storage Quota & Crossfade Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/70 pt-3 text-xs dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={activeProject.crossfadeEnabled}
                onChange={(e) => updateActiveProject({ crossfadeEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
              />
              <span>{copy.toolbar.crossfadeLabel}</span>
            </label>
            <span className="text-zinc-500 dark:text-zinc-400">{copy.toolbar.savedLocally}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
              <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                {copy.storage.mediaUsedLabel}: {formatStorageBytes(quota?.mediaBytes ?? 0)} ·{' '}
                {quota?.mediaBlobCount ?? 0} {copy.storage.clipsCountLabel}
                {quota?.supported && quota.quotaBytes > 0
                  ? ` (${(quota.usageRatio * 100).toFixed(1)}% ${copy.storage.quotaUsedLabel})`
                  : ''}
              </span>
            </div>

            {quota && quota.quotaBytes > 0 && (
              <div
                aria-hidden="true"
                className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
              >
                <div
                  className="h-full bg-blue-600 dark:bg-cyan-400"
                  style={{ width: `${Math.min(100, Math.max(2, quota.usageRatio * 100))}%` }}
                />
              </div>
            )}

            <button
              type="button"
              disabled={purging}
              onClick={() => void handlePurgeUnused()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              {purging ? copy.storage.purgingBtn : copy.storage.purgeBtn}
            </button>
          </div>
        </div>

        {purgeNote && (
          <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {purgeNote}
          </p>
        )}

        {projectMediaBytes > LARGE_MEDIA_WARNING_BYTES && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{copy.storage.mobileRamWarning}</span>
          </div>
        )}
      </section>

      {/* Cross-App Handoff Tip to TutoVideo Builder */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex items-start gap-3 min-w-0">
          <Clapperboard
            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-cyan-400"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {copy.tutoVideoHandoff.title}
            </p>
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
              {copy.tutoVideoHandoff.description}
            </p>
          </div>
        </div>
        <Link
          href={getTutoVideoHref(locale)}
          data-testid="video-builder-tuto-video-link"
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 whitespace-nowrap transition-colors hover:border-blue-300 hover:bg-blue-50/60 focus-visible:outline-2 focus-visible:outline-blue-600 sm:self-center dark:border-zinc-700 dark:bg-zinc-900 dark:text-cyan-400 dark:hover:bg-zinc-800"
        >
          {copy.tutoVideoHandoff.cta}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Main Grid: Virtual Player + Clips on Left, Audio + Export Kit on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Virtual HTML5 Timeline Preview Player */}
          <section
            aria-labelledby="virtual-player-heading"
            className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="virtual-player-heading"
                  className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50"
                >
                  {copy.player.heading}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{copy.player.preloadHint}</p>
              </div>
              <p className="font-mono text-xs font-medium tabular-nums text-zinc-700 dark:text-zinc-300">
                {formatTimelineClock(playheadSec)} / {formatTimelineClock(totalDurationSec)}
              </p>
            </div>

            {activeProject.clips.length === 0 ? (
              <div className="flex min-h-60 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center dark:border-zinc-700 dark:bg-zinc-950/60">
                <Film className="h-8 w-8 text-zinc-400" aria-hidden="true" />
                <h3 className="mt-3 font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {copy.player.emptyTitle}
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {copy.player.emptyBody}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-center rounded-xl bg-zinc-950 p-3">
                  <div
                    className={`relative overflow-hidden rounded-lg bg-black ${
                      isPortrait
                        ? 'aspect-[9/16] h-[360px] max-w-full'
                        : 'aspect-video w-full'
                    }`}
                  >
                    <video
                      key={activeClipId}
                      ref={videoRef}
                      src={activeClipUrl || undefined}
                      playsInline
                      preload="auto"
                      onLoadedMetadata={() => {
                        if (videoRef.current && playbackPos) {
                          videoRef.current.currentTime = playbackPos.clipLocalTimeSec;
                          if (isPlaying) void videoRef.current.play().catch(() => {});
                        }
                      }}
                      onTimeUpdate={handleVideoTimeUpdate}
                      onEnded={() => {
                        const nextSpan = playbackPos ? spans[playbackPos.clipIndex + 1] : undefined;
                        if (nextSpan) setPlayheadSec(nextSpan.timelineStartSec);
                        else {
                          setIsPlaying(false);
                          setPlayheadSec(totalDurationSec);
                        }
                      }}
                      className="h-full w-full object-contain"
                    />
                    {preloadClipUrl && (
                      <video
                        ref={preloadVideoRef}
                        src={preloadClipUrl}
                        preload="auto"
                        muted
                        playsInline
                        aria-hidden="true"
                        className="hidden"
                      />
                    )}
                    {audioOverlayUrl && (
                      <audio ref={audioRef} src={audioOverlayUrl} preload="auto" className="hidden" />
                    )}
                  </div>
                </div>

                {/* Scrubber & Transport */}
                <div className="space-y-3">
                  <input
                    type="range"
                    aria-label={copy.player.scrubAria}
                    min={0}
                    max={Math.max(0.1, totalDurationSec)}
                    step={0.05}
                    value={Math.min(playheadSec, totalDurationSec)}
                    onChange={(e) => seekToGlobalTime(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-blue-600 dark:accent-cyan-400"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isPlaying && playheadSec >= totalDurationSec - 0.05) {
                            seekToGlobalTime(0);
                          }
                          setIsPlaying((prev) => !prev);
                        }}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                      >
                        {isPlaying ? (
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isPlaying ? copy.player.pauseBtn : copy.player.playBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsPlaying(false);
                          seekToGlobalTime(0);
                        }}
                        aria-label={copy.player.restartBtn}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.player.restartBtn}
                      </button>
                    </div>

                    {playbackPos && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        {copy.player.activeClipLabel}:{' '}
                        <span className="font-semibold text-zinc-950 dark:text-zinc-100">
                          {playbackPos.clip.label}
                        </span>
                        {playbackPos.clip.muted && (
                          <>
                            {' '}
                            <span aria-hidden="true">·</span> {copy.player.mutedTag}
                          </>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Clip Importer Dropzone */}
          <section
            aria-labelledby="importer-heading"
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              void handleImportFiles(e.dataTransfer.files);
            }}
            className={`rounded-xl border-2 border-dashed p-5 transition-colors ${
              dragActive
                ? 'border-blue-600 bg-blue-50/50 dark:border-cyan-400 dark:bg-cyan-950/20'
                : 'border-zinc-300 bg-white dark:border-zinc-700 dark:bg-[#111114]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
              onChange={(e) => void handleImportFiles(e.target.files)}
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />

            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2
                  id="importer-heading"
                  className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50"
                >
                  {copy.importer.dropzoneTitle}
                </h2>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {copy.importer.dropzoneHint}
                </p>
              </div>

              <button
                type="button"
                disabled={importing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-zinc-800 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {importing ? copy.importer.importingLabel : copy.importer.chooseFilesBtn}
              </button>
            </div>

            {importError && (
              <p role="alert" className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
                {importError}
              </p>
            )}
          </section>

          {/* Clip Sequence */}
          <section aria-labelledby="sequence-heading" className="space-y-3">
            <h2
              id="sequence-heading"
              className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50"
            >
              {copy.timeline.heading} ({activeProject.clips.length})
            </h2>

            {activeProject.clips.length === 0 ? (
              <p className="rounded-xl border border-zinc-200 bg-white p-5 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-400">
                {copy.timeline.emptyHint}
              </p>
            ) : (
              <div className="space-y-3">
                {activeProject.clips.map((clip, index) => (
                  <ClipCard
                    key={clip.id}
                    clip={clip}
                    index={index}
                    totalClips={activeProject.clips.length}
                    isActive={playbackPos?.clipIndex === index}
                    copy={copy.timeline}
                    onUpdate={handleClipUpdate}
                    onMove={handleClipMove}
                    onDelete={handleClipDelete}
                    onSelectTime={(idx) => {
                      const targetSpan = spans[idx];
                      if (targetSpan) seekToGlobalTime(targetSpan.timelineStartSec);
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar: MP4 Export + Audio Track + YouTube Export Kit Preview */}
        <aside className="space-y-6 lg:col-span-4">
          <section
            aria-labelledby="mp4-export-heading"
            className="rounded-xl border border-zinc-200 bg-white p-5 space-y-4 dark:border-zinc-800 dark:bg-[#111114]"
          >
            <div>
              <h2
                id="mp4-export-heading"
                className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50"
              >
                {copy.videoExport.heading}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {copy.videoExport.subtitle}
              </p>
            </div>

            {activeProject.clips.length === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {copy.videoExport.emptyHint}
              </p>
            ) : (
              <p className="rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                {exportOptions.format === 'hls-zip'
                  ? copy.videoExport.hlsHint
                  : exportOptions.format === 'webm-vp9'
                    ? copy.videoExport.webmHint
                    : streamCopyEligible
                      ? copy.videoExport.streamCopyHint
                      : copy.videoExport.transcodeHint}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={activeProject.clips.length === 0 || exporting}
                onClick={() => void handleExportVideo()}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {exporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {exporting
                  ? copy.videoExport.exportingBtn
                  : exportOptions.format === 'hls-zip'
                    ? copy.videoExport.exportHlsBtn
                    : exportOptions.format === 'webm-vp9'
                      ? copy.videoExport.exportWebmBtn
                      : copy.videoExport.exportMp4Btn}
              </button>

              {exporting && (
                <button
                  type="button"
                  onClick={handleCancelExport}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.videoExport.cancelBtn}
                </button>
              )}
            </div>

            <div className="border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
              <button
                type="button"
                aria-expanded={showAdvancedExport}
                aria-controls="vb-advanced-export-panel"
                onClick={() => setShowAdvancedExport((prev) => !prev)}
                className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg px-1 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-zinc-200 dark:hover:text-cyan-400"
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {copy.videoExport.advancedToggleLabel}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                    showAdvancedExport ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {showAdvancedExport && (
                <div
                  id="vb-advanced-export-panel"
                  className="mt-3 space-y-3.5 border-t border-zinc-200/70 pt-3 text-xs dark:border-zinc-800"
                >
                  <div>
                    <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                      {copy.videoExport.formatLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={copy.videoExport.formatLabel}
                      className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                    >
                      {(
                        [
                          { id: 'mp4-h264', label: copy.videoExport.formatMp4Label },
                          { id: 'hls-zip', label: copy.videoExport.formatHlsLabel },
                          { id: 'webm-vp9', label: copy.videoExport.formatWebmLabel },
                        ] as { id: VideoExportFormat; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={exporting}
                          aria-pressed={exportOptions.format === opt.id}
                          onClick={() =>
                            setExportOptions((prev) => ({ ...prev, format: opt.id }))
                          }
                          className={`min-h-8 rounded-md px-2 text-[11px] font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
                            exportOptions.format === opt.id
                              ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                      {copy.videoExport.crfLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={copy.videoExport.crfLabel}
                      className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                    >
                      {(
                        [
                          { value: 20, label: copy.videoExport.crfHigh },
                          { value: 23, label: copy.videoExport.crfBalanced },
                          { value: 28, label: copy.videoExport.crfCompact },
                        ] as { value: VideoCrfQuality; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={exporting}
                          aria-pressed={exportOptions.crf === opt.value}
                          onClick={() =>
                            setExportOptions((prev) => ({ ...prev, crf: opt.value }))
                          }
                          className={`min-h-8 rounded-md px-2 text-[11px] font-semibold whitespace-nowrap tabular-nums transition-colors disabled:opacity-50 ${
                            exportOptions.crf === opt.value
                              ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {exportOptions.format !== 'webm-vp9' && (
                    <div>
                      <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                        {copy.videoExport.presetLabel}
                      </span>
                      <div
                        role="group"
                        aria-label={copy.videoExport.presetLabel}
                        className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                      >
                        {(
                          [
                            { id: 'ultrafast', label: copy.videoExport.presetUltrafast },
                            { id: 'superfast', label: copy.videoExport.presetSuperfast },
                            { id: 'veryfast', label: copy.videoExport.presetVeryfast },
                          ] as { id: VideoEncoderPreset; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={exporting}
                            aria-pressed={exportOptions.preset === opt.id}
                            onClick={() =>
                              setExportOptions((prev) => ({ ...prev, preset: opt.id }))
                            }
                            className={`min-h-8 rounded-md px-2 text-[11px] font-semibold whitespace-nowrap transition-colors disabled:opacity-50 ${
                              exportOptions.preset === opt.id
                                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                      {copy.videoExport.audioBitrateLabel}
                    </span>
                    <div
                      role="group"
                      aria-label={copy.videoExport.audioBitrateLabel}
                      className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                    >
                      {(['96k', '128k', '192k'] as AudioExportBitrate[]).map((bitrate) => (
                        <button
                          key={bitrate}
                          type="button"
                          disabled={exporting}
                          aria-pressed={exportOptions.audioBitrate === bitrate}
                          onClick={() =>
                            setExportOptions((prev) => ({ ...prev, audioBitrate: bitrate }))
                          }
                          className={`min-h-8 rounded-md px-2 font-mono text-[11px] font-semibold whitespace-nowrap tabular-nums transition-colors disabled:opacity-50 ${
                            exportOptions.audioBitrate === bitrate
                              ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                          }`}
                        >
                          {bitrate}
                        </button>
                      ))}
                    </div>
                  </div>

                  {exportOptions.format === 'hls-zip' && (
                    <div>
                      <span className="block font-medium text-zinc-700 dark:text-zinc-300">
                        {copy.videoExport.hlsSegmentLabel}
                      </span>
                      <div
                        role="group"
                        aria-label={copy.videoExport.hlsSegmentLabel}
                        className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
                      >
                        {([4, 6, 10] as HlsSegmentDurationSec[]).map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            disabled={exporting}
                            aria-pressed={exportOptions.hlsSegmentSec === sec}
                            onClick={() =>
                              setExportOptions((prev) => ({ ...prev, hlsSegmentSec: sec }))
                            }
                            className={`min-h-8 rounded-md px-2 font-mono text-[11px] font-semibold whitespace-nowrap tabular-nums transition-colors disabled:opacity-50 ${
                              exportOptions.hlsSegmentSec === sec
                                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                            }`}
                          >
                            {sec}s
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {exportOptions.format === 'mp4-h264' && (
                    <div className="space-y-2 pt-0.5">
                      <label className="flex cursor-pointer items-start gap-2 text-zinc-700 dark:text-zinc-300">
                        <input
                          type="checkbox"
                          disabled={exporting}
                          checked={exportOptions.faststart}
                          onChange={(e) =>
                            setExportOptions((prev) => ({
                              ...prev,
                              faststart: e.target.checked,
                            }))
                          }
                          className="mt-0.5 h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
                        />
                        <span className="leading-snug">{copy.videoExport.faststartLabel}</span>
                      </label>

                      <label className="flex cursor-pointer items-start gap-2 text-zinc-700 dark:text-zinc-300">
                        <input
                          type="checkbox"
                          disabled={exporting}
                          checked={exportOptions.forceTranscode}
                          onChange={(e) =>
                            setExportOptions((prev) => ({
                              ...prev,
                              forceTranscode: e.target.checked,
                            }))
                          }
                          className="mt-0.5 h-4 w-4 rounded border-zinc-300 accent-blue-600 dark:border-zinc-700"
                        />
                        <span className="leading-snug">
                          {copy.videoExport.forceTranscodeLabel}
                        </span>
                      </label>
                    </div>
                  )}

                  <div className="pt-1">
                    <Link
                      href={formatsTutorialHref}
                      className="inline-flex items-center gap-1.5 font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-cyan-400 dark:hover:text-cyan-300"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{copy.videoExport.formatsGuideLinkLabel}</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {exporting && exportProgress && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                  <span>{renderExportPhaseLabel(exportProgress)}</span>
                  <span className="font-mono tabular-nums">
                    {Math.round(exportProgress.progress * 100)}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={Math.round(exportProgress.progress * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                >
                  <div
                    className="h-full bg-blue-600 transition-all duration-200 dark:bg-cyan-400"
                    style={{ width: `${Math.max(4, Math.round(exportProgress.progress * 100))}%` }}
                  />
                </div>
              </div>
            )}

            {exportError && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {exportError}
              </p>
            )}

            {exportedVideo && !exporting && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-950/20">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-emerald-900 dark:text-emerald-200">
                    {copy.videoExport.readyPrefix}: {exportedVideo.filename}
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-emerald-700 dark:text-emerald-300">
                    {formatStorageBytes(exportedVideo.sizeBytes)} · {exportedVideo.mode} ·{' '}
                    {exportedVideo.format}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(exportedVideo.url, exportedVideo.filename)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-md border border-emerald-300 bg-white px-2.5 text-xs font-semibold text-emerald-800 whitespace-nowrap hover:bg-emerald-50 dark:border-emerald-600/50 dark:bg-zinc-900 dark:text-emerald-200"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.videoExport.downloadAgainBtn}
                </button>
              </div>
            )}
          </section>

          <AudioTrackPanel
            audioTrack={activeProject.audioTrack}
            copy={copy.audio}
            onChange={(nextTrack: AudioOverlayTrack | null) =>
              updateActiveProject({ audioTrack: nextTrack })
            }
          />

          <section
            aria-labelledby="export-kit-heading"
            className="rounded-xl border border-zinc-200 bg-white p-5 space-y-4 dark:border-zinc-800 dark:bg-[#111114]"
          >
            <div>
              <h2
                id="export-kit-heading"
                className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50"
              >
                {copy.exportKit.heading}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {copy.exportKit.subtitle}
              </p>
            </div>

            <div className="border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {copy.exportKit.chaptersHeading}
              </h3>
              {chapters.length === 0 ? (
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {copy.exportKit.noChaptersHint}
                </p>
              ) : (
                <ul className="mt-2 space-y-1 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                  {chapters.map((ch) => (
                    <li key={`${ch.index}-${ch.timestamp}`} className="flex items-center gap-2">
                      <span className="tabular-nums text-blue-600 dark:text-cyan-400">
                        {ch.timestamp}
                      </span>
                      <span className="truncate font-sans">{ch.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {chapters.length > 0 && (
              <div className="border-t border-zinc-200/70 pt-3 dark:border-zinc-800">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {copy.exportKit.metadataHeading}
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyMetadata}
                    className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-800 whitespace-nowrap transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    {copiedMeta ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {copiedMeta ? copy.exportKit.copiedLabel : copy.exportKit.copyMetadataBtn}
                  </button>
                </div>
                <pre className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-[11px] leading-relaxed text-zinc-700 whitespace-pre-wrap dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  {youtubeMetaText}
                </pre>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
