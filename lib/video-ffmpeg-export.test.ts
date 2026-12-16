import test from 'node:test';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
import type { VideoClipItem, VideoProject } from './video-builder';
import {
  buildExportVideoFilename,
  buildFfmpegExportPlan,
  buildHlsPlayerHtml,
  buildHlsZipArchive,
  canUseStreamCopy,
  detectVideoBlobExtension,
  exportProjectToMp4,
  exportProjectVideo,
  mapVp9Crf,
  normalizeVideoExportOptions,
  parseHlsSegmentFilenames,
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

test('buildExportVideoFilename slugifies title and appends target resolution and format extension', () => {
  assert.equal(
    buildExportVideoFilename({ title: 'Démo Architecture IA 2026!', resolution: '1080p' }),
    'demo-architecture-ia-2026-1080p.mp4'
  );
  assert.equal(
    buildExportVideoFilename({ title: '   ', resolution: '720p' }),
    'ai-studio-video-720p.mp4'
  );
  assert.equal(
    buildExportVideoFilename({ title: 'Stream Test', resolution: '1080p' }, 'hls-zip'),
    'stream-test-1080p-hls.zip'
  );
  assert.equal(
    buildExportVideoFilename({ title: 'Stream Test', resolution: '1080p' }, 'webm-vp9'),
    'stream-test-1080p.webm'
  );
});

test('normalizeVideoExportOptions and mapVp9Crf enforce safe defaults and bounds', () => {
  const defaults = normalizeVideoExportOptions();
  assert.deepEqual(defaults, {
    format: 'mp4-h264',
    preset: 'ultrafast',
    crf: 23,
    audioBitrate: '128k',
    faststart: true,
    hlsSegmentSec: 6,
    forceTranscode: false,
  });

  assert.equal(mapVp9Crf(20), 28);
  assert.equal(mapVp9Crf(23), 32);
  assert.equal(mapVp9Crf(28), 38);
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
  assert.equal(plan.format, 'mp4-h264');
  assert.equal(plan.outputFilename, '60s-ai-agent-demo-1080p.mp4');
  assert.equal(plan.virtualOutputPath, 'output.mp4');
  assert.equal(plan.concatListText, "file 'clip_0.mp4'\nfile 'clip_1.mp4'");
  assert.ok(plan.args.includes('concat'));
  assert.ok(plan.args.includes('copy'));
  assert.ok(plan.args.includes('+faststart'));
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

test('buildFfmpegExportPlan applies custom MP4 preset, CRF, audio bitrate, faststart, and forceTranscode', () => {
  const project = makeProject();
  assert.equal(
    canUseStreamCopy(project, ['mp4', 'mp4'], { forceTranscode: true }),
    false
  );

  const plan = buildFfmpegExportPlan(project, {
    clipExtensions: ['mp4', 'mp4'],
    exportOptions: {
      format: 'mp4-h264',
      preset: 'veryfast',
      crf: 20,
      audioBitrate: '192k',
      faststart: false,
      forceTranscode: true,
    },
  });

  assert.equal(plan.mode, 'transcode');
  assert.equal(plan.args[plan.args.indexOf('-preset') + 1], 'veryfast');
  assert.equal(plan.args[plan.args.indexOf('-crf') + 1], '20');
  assert.equal(plan.args[plan.args.indexOf('-b:a') + 1], '192k');
  assert.equal(plan.args.includes('+faststart'), false);
});

test('buildFfmpegExportPlan builds static-hosting HLS VOD plan with segment duration and GOP alignment', () => {
  const project = makeProject();
  assert.equal(canUseStreamCopy(project, ['mp4', 'mp4'], { format: 'hls-zip' }), false);

  const plan = buildFfmpegExportPlan(project, {
    clipExtensions: ['mp4', 'mp4'],
    exportOptions: {
      format: 'hls-zip',
      preset: 'superfast',
      crf: 23,
      audioBitrate: '96k',
      hlsSegmentSec: 4,
    },
  });

  assert.equal(plan.mode, 'transcode');
  assert.equal(plan.format, 'hls-zip');
  assert.equal(plan.outputFilename, '60s-ai-agent-demo-1080p-hls.zip');
  assert.equal(plan.virtualOutputPath, 'playlist.m3u8');
  assert.equal(plan.args[plan.args.indexOf('-f') + 1], 'hls');
  assert.equal(plan.args[plan.args.indexOf('-hls_time') + 1], '4');
  assert.equal(plan.args[plan.args.indexOf('-hls_playlist_type') + 1], 'vod');
  assert.equal(plan.args[plan.args.indexOf('-hls_segment_filename') + 1], 'seg_%03d.ts');
  assert.equal(plan.args[plan.args.indexOf('-b:a') + 1], '96k');
});

test('buildFfmpegExportPlan builds WebM VP9 + Opus plan', () => {
  const project = makeProject();
  assert.equal(canUseStreamCopy(project, ['mp4', 'mp4'], { format: 'webm-vp9' }), false);

  const plan = buildFfmpegExportPlan(project, {
    clipExtensions: ['mp4', 'mp4'],
    exportOptions: {
      format: 'webm-vp9',
      crf: 28,
      audioBitrate: '128k',
    },
  });

  assert.equal(plan.mode, 'transcode');
  assert.equal(plan.format, 'webm-vp9');
  assert.equal(plan.outputFilename, '60s-ai-agent-demo-1080p.webm');
  assert.equal(plan.virtualOutputPath, 'output.webm');
  assert.equal(plan.args[plan.args.indexOf('-c:v') + 1], 'libvpx-vp9');
  assert.equal(plan.args[plan.args.indexOf('-crf') + 1], '38');
  assert.equal(plan.args[plan.args.indexOf('-c:a') + 1], 'libopus');
  assert.equal(plan.args[plan.args.indexOf('-deadline') + 1], 'realtime');
});

test('parseHlsSegmentFilenames and buildHlsZipArchive pack playlist, segments, and player HTML cleanly', () => {
  const playlist = [
    '#EXTM3U',
    '#EXT-X-VERSION:3',
    '#EXT-X-TARGETDURATION:6',
    '#EXTINF:6.000000,',
    'seg_000.ts',
    '#EXTINF:4.000000,',
    'seg_001.ts',
    '../evil.ts',
    '#EXT-X-ENDLIST',
  ].join('\n');

  const segments = parseHlsSegmentFilenames(playlist);
  assert.deepEqual(segments, ['seg_000.ts', 'seg_001.ts']);

  const zipBytes = buildHlsZipArchive({
    playlistText: playlist,
    segments: {
      'seg_000.ts': new Uint8Array([1, 2, 3]),
      'seg_001.ts': new Uint8Array([4, 5, 6]),
    },
    projectTitle: 'Shared Hosting Demo',
  });

  const unzipped = unzipSync(zipBytes);
  assert.equal(strFromU8(unzipped['playlist.m3u8']), playlist);
  assert.deepEqual(Array.from(unzipped['seg_000.ts']), [1, 2, 3]);
  assert.deepEqual(Array.from(unzipped['seg_001.ts']), [4, 5, 6]);
  const html = strFromU8(unzipped['index.html']);
  assert.match(html, /Shared Hosting Demo/);
  assert.match(html, /hls\.js/);
  assert.equal(buildHlsPlayerHtml('A < B').includes('A &lt; B'), true);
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

test('buildFfmpegExportPlan and export helpers fail cleanly on empty projects or non-browser environments', async () => {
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

  await assert.rejects(
    () =>
      exportProjectVideo({
        project: makeProject(),
        loadBlob: async () => null,
        exportOptions: { format: 'hls-zip' },
      }),
    /Web Worker support/i
  );
});
