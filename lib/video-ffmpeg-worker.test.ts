import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFfmpegPlanHandoff,
  evaluateMobileWasmGuardrails,
  exportProjectWithFfmpegWorker,
  formatWorkerProtocolMessage,
  inferFfmpegPhaseFromLog,
  isAbortError,
  isMobileUserAgent,
  mapFfmpegProgressToExport,
} from './video-ffmpeg-worker';
import type { VideoClipItem, VideoProject } from './video-builder';

function makeClip(overrides: Partial<VideoClipItem> = {}): VideoClipItem {
  return {
    id: 'clip-1',
    duration: 10,
    trimStart: 0,
    trimEnd: 10,
    muted: false,
    label: 'Intro',
    blobId: 'blob-1',
    thumbnailDataUrl: '',
    width: 1920,
    height: 1080,
    hasAudio: true,
    fps: 30,
    fileSizeBytes: 25 * 1024 * 1024,
    ...overrides,
  };
}

function makeProject(overrides: Partial<VideoProject> = {}): VideoProject {
  return {
    id: 'proj-1',
    title: 'Demo Reel',
    description: 'Two clips',
    tags: ['AI'],
    aspectRatio: '16:9',
    resolution: '1080p',
    crossfadeEnabled: false,
    crossfadeDurationSec: 0.3,
    clips: [
      makeClip({ id: 'c1', blobId: 'b1' }),
      makeClip({ id: 'c2', blobId: 'b2', label: 'Architecture' }),
    ],
    audioTrack: null,
    updatedAt: '2026-12-14T10:00:00.000Z',
    ...overrides,
  };
}

test('createFfmpegPlanHandoff maps clip blobs and optional audio overlay cleanly', () => {
  const fastHandoff = createFfmpegPlanHandoff(makeProject());
  assert.equal(fastHandoff.plan.mode, 'fast-copy');
  assert.deepEqual(fastHandoff.clipInputs, [
    { filename: 'clip_0.mp4', blobId: 'b1' },
    { filename: 'clip_1.mp4', blobId: 'b2' },
  ]);
  assert.equal(fastHandoff.audioInput, null);

  const normalizedHandoff = createFfmpegPlanHandoff(
    makeProject({
      audioTrack: {
        blobId: 'aud-9',
        label: 'Voiceover.mp3',
        duration: 20,
        volume: 0.9,
        clipVolume: 0.3,
        fadeOutSec: 1,
        loop: false,
        fileExtension: 'mp3',
      },
    })
  );
  assert.equal(normalizedHandoff.plan.mode, 'normalized-encode');
  assert.deepEqual(normalizedHandoff.audioInput, {
    filename: 'audio_overlay.mp3',
    blobId: 'aud-9',
  });
});

test('mapFfmpegProgressToExport maps phases monotonically and clamps out-of-range values', () => {
  const loadStart = mapFfmpegProgressToExport({
    rawProgress: -0.2,
    phase: 'loading-clips',
    mode: 'fast-copy',
    hasAudioOverlay: false,
  });
  assert.equal(loadStart.percent, 0);
  assert.equal(loadStart.ratio, 0);

  const normMid = mapFfmpegProgressToExport({
    rawProgress: 0.5,
    phase: 'normalizing',
    mode: 'normalized-encode',
    hasAudioOverlay: true,
  });
  assert.equal(normMid.percent, 47);

  const muxMid = mapFfmpegProgressToExport({
    rawProgress: 0.5,
    phase: 'muxing-audio',
    mode: 'normalized-encode',
    hasAudioOverlay: true,
  });
  assert.equal(muxMid.percent, 83);

  const finEnd = mapFfmpegProgressToExport({
    rawProgress: 1.4,
    phase: 'finalizing',
    mode: 'normalized-encode',
    hasAudioOverlay: true,
  });
  assert.equal(finEnd.percent, 100);
  assert.equal(finEnd.ratio, 1);
});

test('inferFfmpegPhaseFromLog and worker protocol messages transition deterministically', () => {
  const handoff = createFfmpegPlanHandoff(
    makeProject({
      audioTrack: {
        blobId: 'aud-1',
        label: 'BGM.mp3',
        duration: 15,
        volume: 0.6,
        clipVolume: 0.5,
        fadeOutSec: 1,
        loop: true,
        fileExtension: 'mp3',
      },
    })
  );

  assert.equal(
    inferFfmpegPhaseFromLog('Parsed_amix_9 @ 0x1234', handoff.plan, 'normalizing'),
    'muxing-audio'
  );
  assert.equal(
    inferFfmpegPhaseFromLog('muxing overhead: 0.42%', handoff.plan, 'muxing-audio'),
    'finalizing'
  );

  const serialized = formatWorkerProtocolMessage({
    type: 'progress',
    phase: 'normalizing',
    percent: 45,
    ratio: 0.5,
  });
  assert.deepEqual(JSON.parse(serialized), {
    type: 'progress',
    phase: 'normalizing',
    percent: 45,
    ratio: 0.5,
  });
});

test('evaluateMobileWasmGuardrails detects >250 MB media and mobile 1080p', () => {
  assert.equal(isMobileUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'), true);
  assert.equal(isMobileUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'), false);

  const desktopSafe = evaluateMobileWasmGuardrails(makeProject(), false);
  assert.equal(desktopSafe.shouldWarn, false);
  assert.deepEqual(desktopSafe.reasons, []);

  const mobile1080p = evaluateMobileWasmGuardrails(makeProject({ resolution: '1080p' }), true);
  assert.equal(mobile1080p.shouldWarn, true);
  assert.deepEqual(mobile1080p.reasons, ['mobile-1080p']);

  const oversized = evaluateMobileWasmGuardrails(
    makeProject({
      resolution: '720p',
      clips: [makeClip({ fileSizeBytes: 260 * 1024 * 1024 })],
    }),
    false
  );
  assert.equal(oversized.shouldWarn, true);
  assert.deepEqual(oversized.reasons, ['size-exceeds-250mb']);
});

test('exportProjectWithFfmpegWorker rejects immediately when AbortSignal is already aborted', async () => {
  const controller = new AbortController();
  controller.abort();

  await assert.rejects(
    () =>
      exportProjectWithFfmpegWorker({
        project: makeProject(),
        signal: controller.signal,
      }),
    (err) => isAbortError(err)
  );
});
