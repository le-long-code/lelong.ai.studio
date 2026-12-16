import test from 'node:test';
import assert from 'node:assert/strict';
import type { VideoClipItem, VideoProject } from './video-builder';
import {
  buildExportVideoFilename,
  buildFfmpegExportPlan,
  canUseStreamCopy,
  detectVideoBlobExtension,
  exportProjectToMp4,
} from './video-ffmpeg-export';

function makeClip(overrides: Partial<VideoClipItem> = {}): VideoClipItem {
  return {
    id: 'clip-1',
    duration: 10,
    trimStart: 0,
    trimEnd: 10,
    muted: false,
    label: 'Intro Shot',
    blobId: 'blob-1',
    thumbnailDataUrl: 'data:image/jpeg;base64,thumb',
    width: 1920,
    height: 1080,
    hasAudio: true,
    fps: 30,
    ...overrides,
  };
}

function makeProject(overrides: Partial<VideoProject> = {}): VideoProject {
  return {
    id: 'proj-1',
    title: '60s AI Agent Demo',
    description: 'Demo sequence',
    tags: ['AI'],
    aspectRatio: '16:9',
    resolution: '1080p',
    crossfadeEnabled: false,
    crossfadeDurationSec: 0.3,
    clips: [
      makeClip({ id: 'c1', blobId: 'b1' }),
      makeClip({ id: 'c2', blobId: 'b2' }),
    ],
    audioTrack: null,
    updatedAt: '2026-12-16T10:00:00.000Z',
    ...overrides,
  };
}

test('buildExportVideoFilename slugifies title and appends target resolution', () => {
  assert.equal(
    buildExportVideoFilename({ title: 'Démo Architecture IA 2026!', resolution: '1080p' }),
    'demo-architecture-ia-2026-1080p.mp4'
  );
  assert.equal(
    buildExportVideoFilename({ title: '   ', resolution: '720p' }),
    'ai-studio-video-720p.mp4'
  );
});

test('detectVideoBlobExtension resolves mp4, webm, and mov MIME types safely', () => {
  assert.equal(detectVideoBlobExtension('video/webm;codecs=vp9'), 'webm');
  assert.equal(detectVideoBlobExtension('video/quicktime'), 'mov');
  assert.equal(detectVideoBlobExtension('video/mp4'), 'mp4');
  assert.equal(detectVideoBlobExtension(undefined), 'mp4');
});

test('buildFfmpegExportPlan selects fast stream-copy concat for untrimmed matching MP4 clips', () => {
  const project = makeProject();
  assert.equal(canUseStreamCopy(project, ['mp4', 'mp4']), true);

  const plan = buildFfmpegExportPlan(project, { clipExtensions: ['mp4', 'mp4'] });
  assert.equal(plan.mode, 'stream-copy');
  assert.equal(plan.outputFilename, '60s-ai-agent-demo-1080p.mp4');
  assert.equal(plan.concatListText, "file 'clip_0.mp4'\nfile 'clip_1.mp4'");
  assert.ok(plan.args.includes('concat'));
  assert.ok(plan.args.includes('copy'));
});

test('buildFfmpegExportPlan switches to transcode filtergraph for trims, muted/silent clips, crossfades, and audio overlay', () => {
  const project = makeProject({
    aspectRatio: '9:16',
    resolution: '720p',
    crossfadeEnabled: true,
    clips: [
      makeClip({ id: 'c1', blobId: 'b1', trimStart: 1, trimEnd: 9, width: 1080, height: 1920 }),
      makeClip({ id: 'c2', blobId: 'b2', muted: true, hasAudio: false, width: 1080, height: 1920 }),
    ],
    audioTrack: {
      blobId: 'audio-1',
      label: 'voiceover.mp3',
      duration: 25,
      volume: 0.75,
      clipVolume: 0.4,
      fadeOutSec: 2,
      loop: true,
      fileExtension: 'mp3',
    },
  });

  assert.equal(canUseStreamCopy(project, ['mp4', 'mp4']), false);

  const plan = buildFfmpegExportPlan(project, { clipExtensions: ['mp4', 'webm'] });
  assert.equal(plan.mode, 'transcode');
  assert.equal(plan.outputFilename, '60s-ai-agent-demo-720p.mp4');
  assert.equal(plan.audioInputFilename, 'overlay.mp3');
  assert.ok(plan.args.includes('-stream_loop'));
  const fcIndex = plan.args.indexOf('-filter_complex');
  assert.ok(fcIndex >= 0);
  const fc = plan.args[fcIndex + 1];
  assert.match(fc, /scale=720:1280/);
  assert.match(fc, /anullsrc=channel_layout=stereo/);
  assert.match(fc, /xfade=transition=fade/);
  assert.match(fc, /acrossfade=/);
  assert.match(fc, /amix=inputs=2:duration=first:dropout_transition=0:normalize=0/);
  assert.match(fc, /afade=t=out:/);
});

test('buildFfmpegExportPlan supports forceTranscode override for mixed-codec stream-copy fallback', () => {
  const project = makeProject();
  const plan = buildFfmpegExportPlan(project, {
    clipExtensions: ['mp4', 'mp4'],
    forceTranscode: true,
  });
  assert.equal(plan.mode, 'transcode');
  assert.ok(plan.args.includes('libx264'));
  const fcIndex = plan.args.indexOf('-filter_complex');
  assert.ok(fcIndex >= 0);
  assert.ok(plan.args[fcIndex + 1].includes('concat=n=2:v=1:a=1[vcat][acat]'));
});

test('buildFfmpegExportPlan generates anullsrc instead of [0:a] for video-only webm clips', () => {
  const project = makeProject({
    clips: [makeClip({ id: 'c1', blobId: 'b1', hasAudio: false, muted: false })],
  });
  const plan = buildFfmpegExportPlan(project, { clipExtensions: ['webm'] });
  assert.equal(plan.mode, 'transcode');
  const fcIndex = plan.args.indexOf('-filter_complex');
  assert.ok(fcIndex >= 0);
  const fc = plan.args[fcIndex + 1];
  assert.doesNotMatch(fc, /\[0:a\]/);
  assert.match(fc, /anullsrc=channel_layout=stereo/);
});

test('buildFfmpegExportPlan and exportProjectToMp4 fail cleanly on empty projects or non-browser environments', async () => {
  assert.throws(
    () => buildFfmpegExportPlan(makeProject({ clips: [] })),
    /at least one clip/i
  );

  await assert.rejects(
    () =>
      exportProjectToMp4({
        project: makeProject(),
        loadBlob: async () => null,
      }),
    /Web Worker support/i
  );
});
