import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTimelineSpans,
  calculateProjectMediaBytes,
  computeOverlayAudioGain,
  detectAudioExtension,
  formatStorageBytes,
  formatTimelineClock,
  isSupportedAudioFile,
  resolveTimelinePlaybackPosition,
} from './video-builder-timeline';
import type { AudioOverlayTrack, VideoClipItem, VideoProject } from './video-builder';

function makeClip(overrides: Partial<VideoClipItem> = {}): VideoClipItem {
  return {
    id: 'clip-1',
    duration: 10,
    trimStart: 0,
    trimEnd: 10,
    muted: false,
    label: 'Scene 1',
    blobId: 'blob-1',
    thumbnailDataUrl: '',
    width: 1920,
    height: 1080,
    hasAudio: true,
    fileSizeBytes: 8_000_000,
    ...overrides,
  };
}

function makeProject(overrides: Partial<VideoProject> = {}): VideoProject {
  return {
    id: 'proj-1',
    title: 'Timeline Test',
    description: '',
    tags: [],
    aspectRatio: '16:9',
    resolution: '1080p',
    crossfadeEnabled: false,
    crossfadeDurationSec: 0.3,
    clips: [
      makeClip({ id: 'c1', trimStart: 1, trimEnd: 9 }), // 8s
      makeClip({ id: 'c2', trimStart: 0, trimEnd: 10 }), // 10s
      makeClip({ id: 'c3', trimStart: 2, trimEnd: 7 }), // 5s
    ],
    audioTrack: null,
    updatedAt: '2026-12-14T10:00:00.000Z',
    ...overrides,
  };
}

test('buildTimelineSpans and resolveTimelinePlaybackPosition honor trims and crossfade offsets', () => {
  const project = makeProject();
  const spans = buildTimelineSpans(project);
  assert.equal(spans.length, 3);
  assert.equal(spans[0].timelineStartSec, 0);
  assert.equal(spans[0].timelineEndSec, 8);
  assert.equal(spans[1].timelineStartSec, 8);
  assert.equal(spans[1].timelineEndSec, 18);
  assert.equal(spans[2].timelineStartSec, 18);
  assert.equal(spans[2].timelineEndSec, 23);

  const atStart = resolveTimelinePlaybackPosition(project, 0);
  assert.equal(atStart?.clipIndex, 0);
  assert.equal(atStart?.clipLocalTimeSec, 1);
  assert.equal(atStart?.nextClipIndex, 1);

  const inSecond = resolveTimelinePlaybackPosition(project, 10.5);
  assert.equal(inSecond?.clipIndex, 1);
  assert.equal(inSecond?.clipLocalTimeSec, 2.5);
  assert.equal(inSecond?.nextClipIndex, 2);

  const inThird = resolveTimelinePlaybackPosition(project, 20);
  assert.equal(inThird?.clipIndex, 2);
  assert.equal(inThird?.clipLocalTimeSec, 4);
  assert.equal(inThird?.nextClipIndex, null);

  const crossfadeProject = makeProject({ crossfadeEnabled: true, crossfadeDurationSec: 0.3 });
  const cfSpans = buildTimelineSpans(crossfadeProject);
  assert.equal(cfSpans[1].timelineStartSec, 7.7);
  assert.equal(cfSpans[2].timelineStartSec, 17.4);
  const atHandoff = resolveTimelinePlaybackPosition(crossfadeProject, 7.8);
  assert.equal(atHandoff?.clipIndex, 1);
  assert.equal(atHandoff?.clipLocalTimeSec, 0.1);

  assert.equal(resolveTimelinePlaybackPosition(makeProject({ clips: [] }), 0), null);
});

test('computeOverlayAudioGain applies fade-out envelope near timeline end', () => {
  const track: AudioOverlayTrack = {
    blobId: 'a1',
    label: 'Music.mp3',
    duration: 30,
    volume: 0.8,
    clipVolume: 0.4,
    fadeOutSec: 2,
    loop: true,
    fileExtension: 'mp3',
  };

  assert.equal(computeOverlayAudioGain(track, 5, 20), 0.8);
  assert.equal(computeOverlayAudioGain(track, 18, 20), 0.8);
  assert.equal(computeOverlayAudioGain(track, 19, 20), 0.4);
  assert.equal(computeOverlayAudioGain(track, 20, 20), 0);
  assert.equal(computeOverlayAudioGain(null, 5, 20), 0);
});

test('formatting and audio file helpers handle edge cases cleanly', () => {
  assert.equal(formatTimelineClock(0), '00:00.0');
  assert.equal(formatTimelineClock(65.4), '01:05.4');
  assert.equal(formatTimelineClock(12, false), '00:12');

  assert.equal(formatStorageBytes(512), '512 B');
  assert.equal(formatStorageBytes(1536), '1.5 KB');
  assert.equal(formatStorageBytes(12 * 1024 * 1024), '12.0 MB');

  assert.equal(isSupportedAudioFile({ name: 'voiceover.mp3', type: 'audio/mpeg' }), true);
  assert.equal(isSupportedAudioFile({ name: 'bed.wav', type: '' }), true);
  assert.equal(isSupportedAudioFile({ name: 'mic-take.webm', type: 'audio/webm;codecs=opus' }), true);
  assert.equal(isSupportedAudioFile({ name: 'mic-take.ogg', type: 'audio/ogg;codecs=opus' }), true);
  assert.equal(isSupportedAudioFile({ name: 'recording', type: 'audio/opus' }), true);
  assert.equal(isSupportedAudioFile({ name: 'notes.txt', type: 'text/plain' }), false);

  assert.equal(detectAudioExtension({ name: 'track.wav', type: '' }), 'wav');
  assert.equal(detectAudioExtension({ name: 'voice.m4a', type: 'audio/mp4' }), 'm4a');
  assert.equal(detectAudioExtension({ name: 'loop.ogg', type: '' }), 'ogg');
  assert.equal(detectAudioExtension({ name: 'mic-take.webm', type: 'audio/webm;codecs=opus' }), 'webm');
  assert.equal(detectAudioExtension({ name: 'mic-blob', type: 'audio/webm;codecs=opus' }), 'webm');
  assert.equal(detectAudioExtension({ name: 'mic-blob', type: 'audio/ogg;codecs=opus' }), 'ogg');
  assert.equal(detectAudioExtension({ name: 'bgm.mp3', type: 'audio/mpeg' }), 'mp3');

  assert.equal(calculateProjectMediaBytes(makeProject()), 24_000_000);
});
