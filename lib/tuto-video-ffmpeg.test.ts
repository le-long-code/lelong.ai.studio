import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSeedTutoVideoProject,
  createBlankTutoSlide,
  type TutoSlideScene,
  type TutoVideoProject,
} from './tuto-video';
import {
  buildTutoSlideThumbnailPng,
  buildTutoThumbnailFilename,
  buildTutoYouTubeMetadataKit,
  exportTutoProjectToMp4,
  type TutoFfmpegClientLike,
  type TutoFfmpegExportProgress,
} from './tuto-video-ffmpeg';

function makeSlide(overrides: Partial<TutoSlideScene> = {}): TutoSlideScene {
  return {
    ...createBlankTutoSlide('points', 'en'),
    id: 'slide-1',
    durationSec: 4,
    transition: 'none',
    transitionDurationSec: 0,
    ...overrides,
  };
}

function makeProject(overrides: Partial<TutoVideoProject> = {}): TutoVideoProject {
  return {
    ...buildSeedTutoVideoProject('en', '2026-12-17T08:00:00.000Z'),
    title: 'FFmpeg Export Test Deck',
    description: 'Walkthrough with slides, clips, and voiceovers.',
    tags: ['AI', 'FFmpeg'],
    slides: [
      makeSlide({ id: 's1', chapterTitle: 'Intro', durationSec: 4 }),
      makeSlide({ id: 's2', chapterTitle: 'Demo', durationSec: 5 }),
    ],
    ...overrides,
  };
}

class MockFfmpegClient implements TutoFfmpegClientLike {
  public loaded = false;
  public files = new Map<string, Uint8Array | string>();
  public deletedPaths: string[] = [];
  public execCalls: string[][] = [];
  public audioStreamMap = new Map<string, boolean>();
  public execExitCode = 0;
  public outputBytes = new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]);
  private progressCallbacks = new Set<(event: { progress: number }) => void>();
  private logCallbacks = new Set<(event: { type?: string; message?: string }) => void>();

  async load(): Promise<void> {
    this.loaded = true;
  }

  async writeFile(path: string, data: Uint8Array | string): Promise<boolean> {
    this.files.set(path, data);
    return true;
  }

  async hasAudioStream(path: string): Promise<boolean> {
    return this.audioStreamMap.get(path) ?? false;
  }

  async exec(args: string[]): Promise<number> {
    this.execCalls.push(args);
    for (const cb of this.logCallbacks) {
      cb({ type: 'stderr', message: 'frame= 120 fps=30 q=23.0 size=128kB' });
    }
    for (const cb of this.progressCallbacks) {
      cb({ progress: 0.5 });
      cb({ progress: 1 });
    }
    if (this.execExitCode === 0) {
      this.files.set('output.mp4', this.outputBytes);
    }
    return this.execExitCode;
  }

  async readFile(path: string): Promise<Uint8Array | string> {
    const data = this.files.get(path);
    if (!data) throw new Error(`Missing virtual file: ${path}`);
    return data;
  }

  async deleteFile(path: string): Promise<boolean> {
    this.deletedPaths.push(path);
    this.files.delete(path);
    return true;
  }

  onProgress(callback: (event: { progress: number }) => void): void {
    this.progressCallbacks.add(callback);
  }

  offProgress(callback: (event: { progress: number }) => void): void {
    this.progressCallbacks.delete(callback);
  }

  onLog(callback: (event: { type?: string; message?: string }) => void): void {
    this.logCallbacks.add(callback);
  }

  offLog(callback: (event: { type?: string; message?: string }) => void): void {
    this.logCallbacks.delete(callback);
  }
}

test('buildTutoThumbnailFilename and buildTutoYouTubeMetadataKit format thumbnail names and Shorts tags', () => {
  const project = makeProject({
    title: 'Tutoriel Shorts IA 2026',
    aspectRatio: '9:16',
    resolution: '720p',
    tags: ['AI', 'Tutorial'],
  });

  assert.equal(buildTutoThumbnailFilename(project), 'tutoriel-shorts-ia-2026-720p-thumb.png');

  const kit = buildTutoYouTubeMetadataKit(project);
  assert.equal(kit.title, 'Tutoriel Shorts IA 2026');
  assert.equal(kit.chaptersText, '00:00 Intro\n00:04 Demo');
  assert.deepEqual(kit.tags, ['Shorts', 'AI', 'Tutorial']);
  assert.equal(kit.tagsText, 'Shorts, AI, Tutorial');
  assert.equal(kit.hashtagsText, '#Shorts #AI #Tutorial');
});

test('exportTutoProjectToMp4 fails cleanly in non-browser environment or when media blobs are missing', async () => {
  const project = makeProject();

  await assert.rejects(
    () =>
      exportTutoProjectToMp4({
        project,
        loadBlob: async () => null,
      }),
    /Web Worker support/i
  );

  const client = new MockFfmpegClient();
  const missingVoProject = makeProject({
    slides: [
      makeSlide({
        id: 's1',
        voiceover: {
          blobId: 'missing-vo',
          label: 'narration.mp3',
          durationSec: 3,
          volume: 1,
        },
      }),
    ],
  });

  await assert.rejects(
    () =>
      exportTutoProjectToMp4({
        project: missingVoProject,
        loadBlob: async () => null,
        ffmpegClient: client,
        renderSlidePng: async () => new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }),
      }),
    /Missing media blob for voiceover/i
  );
  assert.equal(client.loaded, false);
});

test('exportTutoProjectToMp4 exports zero-audio pure-slide deck, reuses Slide 1 PNG thumbnail, and cleans WASM FS', async () => {
  const client = new MockFfmpegClient();
  const project = makeProject();
  const rasterCalls: Array<{ slideIndex: number; mode?: string }> = [];
  const phases: string[] = [];

  const result = await exportTutoProjectToMp4({
    project,
    loadBlob: async () => null,
    ffmpegClient: client,
    renderSlidePng: async (_proj, slideIndex, opts) => {
      rasterCalls.push({ slideIndex, mode: opts?.videoCutoutMode });
      return new Blob([new Uint8Array([137, 80, 78, 71, slideIndex])], { type: 'image/png' });
    },
    onProgress: (p: TutoFfmpegExportProgress) => {
      phases.push(p.phase);
    },
  });

  assert.equal(result.mp4Filename, 'ffmpeg-export-test-deck-1080p.mp4');
  assert.equal(result.mp4Blob.type, 'video/mp4');
  assert.equal(result.mp4SizeBytes, client.outputBytes.byteLength);
  assert.equal(result.thumbnailFilename, 'ffmpeg-export-test-deck-1080p-thumb.png');
  assert.equal(result.thumbnailBlob.type, 'image/png');
  assert.deepEqual(rasterCalls, [
    { slideIndex: 0, mode: 'transparent' },
    { slideIndex: 1, mode: 'transparent' },
  ]);
  assert.ok(phases.includes('rasterizing-slides'));
  assert.ok(phases.includes('loading-core'));
  assert.ok(phases.includes('writing-inputs'));
  assert.ok(phases.includes('encoding'));
  assert.ok(phases.includes('finalizing'));

  // All virtual files created during export are deleted cleanly
  assert.equal(client.files.size, 0);
  assert.deepEqual(client.deletedPaths.sort(), ['output.mp4', 'slide_0.png', 'slide_1.png']);
});

test('exportTutoProjectToMp4 probes video audio streams, renders Slide 1 placeholder thumbnail, and mixes voiceover + bg audio', async () => {
  const client = new MockFfmpegClient();
  // Slide 0 video has NO audio stream; Slide 1 video HAS audio stream
  client.audioStreamMap.set('vid_0.webm', false);
  client.audioStreamMap.set('vid_1.mp4', true);

  const project = makeProject({
    resolution: '720p',
    slides: [
      makeSlide({
        id: 's0',
        layout: 'visual',
        durationSec: 4,
        media: {
          kind: 'video',
          blobId: 'blob-v0',
          label: 'Silent Screen Capture',
          sourceDurationSec: 4,
          trimStartSec: 0,
          trimEndSec: 4,
          syncMode: 'match-video',
          fit: 'contain',
          volume: 1,
          muted: false,
          loop: false,
          fileExtension: 'webm',
        },
        voiceover: {
          blobId: 'blob-vo0',
          label: 'slide0-vo.wav',
          durationSec: 3.5,
          volume: 0.9,
          fileExtension: 'wav',
        },
      }),
      makeSlide({
        id: 's1',
        layout: 'points',
        durationSec: 5,
        media: {
          kind: 'video',
          blobId: 'blob-v1',
          label: 'Clip With Audio',
          sourceDurationSec: 5,
          trimStartSec: 0,
          trimEndSec: 5,
          syncMode: 'clip-to-slide',
          fit: 'cover',
          volume: 0.6,
          muted: false,
          loop: false,
          fileExtension: 'mp4',
        },
      }),
    ],
    backgroundAudio: {
      blobId: 'blob-bg',
      label: 'bed-music.mp3',
      durationSec: 30,
      volume: 0.25,
      duckedVolume: 0.1,
      fadeOutSec: 1.5,
      loop: true,
      fileExtension: 'mp3',
    },
  });

  const blobs = new Map<string, Blob>([
    ['blob-v0', new Blob([new Uint8Array([1, 2])], { type: 'video/webm' })],
    ['blob-v1', new Blob([new Uint8Array([3, 4])], { type: 'video/mp4' })],
    ['blob-vo0', new Blob([new Uint8Array([5, 6])], { type: 'audio/wav' })],
    ['blob-bg', new Blob([new Uint8Array([7, 8])], { type: 'audio/mpeg' })],
  ]);

  const rasterModes: Array<{ slideIndex: number; mode?: string }> = [];

  const result = await exportTutoProjectToMp4({
    project,
    loadBlob: async (id) => blobs.get(id) ?? null,
    ffmpegClient: client,
    renderSlidePng: async (_proj, slideIndex, opts) => {
      rasterModes.push({ slideIndex, mode: opts?.videoCutoutMode });
      return new Blob([new Uint8Array([9, slideIndex])], { type: 'image/png' });
    },
  });

  // Slide 0 had video, so a separate placeholder thumbnail was rendered for Slide 1 PNG
  assert.deepEqual(rasterModes, [
    { slideIndex: 0, mode: 'transparent' },
    { slideIndex: 1, mode: 'transparent' },
    { slideIndex: 0, mode: 'placeholder' },
  ]);

  // Probed silent vid_0.webm did NOT reference [1:a], while vid_1.mp4 DID reference [4:a]
  assert.doesNotMatch(result.plan.filterComplex, /\[1:a\]/);
  assert.match(result.plan.filterComplex, /\[2:a\]atrim=duration=4/); // vo_0.wav
  assert.match(result.plan.filterComplex, /\[4:a\]atrim=start=0:end=5/); // vid_1.mp4 audio
  assert.match(result.plan.filterComplex, /\[5:a\]atrim=duration=9/); // bg_audio.mp3

  assert.equal(client.files.size, 0);
  assert.deepEqual(client.deletedPaths.sort(), [
    'bg_audio.mp3',
    'output.mp4',
    'slide_0.png',
    'slide_1.png',
    'vid_0.webm',
    'vid_1.mp4',
    'vo_0.wav',
  ]);
});

test('exportTutoProjectToMp4 cleans up virtual files even when FFmpeg exec fails', async () => {
  const client = new MockFfmpegClient();
  client.execExitCode = 1;

  await assert.rejects(
    () =>
      exportTutoProjectToMp4({
        project: makeProject(),
        loadBlob: async () => null,
        ffmpegClient: client,
        renderSlidePng: async () => new Blob([new Uint8Array([1])], { type: 'image/png' }),
      }),
    /FFmpeg exited with status 1/
  );

  assert.equal(client.files.size, 0);
  assert.deepEqual(client.deletedPaths.sort(), ['slide_0.png', 'slide_1.png']);
});

test('buildTutoSlideThumbnailPng renders Slide 1 with placeholder mode', async () => {
  const project = makeProject();
  let seenMode: string | undefined;
  const thumb = await buildTutoSlideThumbnailPng(project, {
    renderSlidePng: async (_proj, idx, opts) => {
      assert.equal(idx, 0);
      seenMode = opts?.videoCutoutMode;
      return new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' });
    },
  });
  assert.equal(seenMode, 'placeholder');
  assert.equal(thumb.filename, 'ffmpeg-export-test-deck-1080p-thumb.png');
  assert.equal(thumb.blob.size, 3);
});
