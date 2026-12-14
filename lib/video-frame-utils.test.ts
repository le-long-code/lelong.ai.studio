import test from 'node:test';
import assert from 'node:assert/strict';
import { buildClipFrameExtractionPlan, type VideoClipItem } from './video-builder';
import {
  captureVideoThumbnail,
  clampSeekTimestamp,
  computeContainFitRect,
  computeDefaultThumbnailTimestamp,
  DEFAULT_THUMBNAIL_HEIGHT,
  DEFAULT_THUMBNAIL_WIDTH,
  detectVideoElementHasAudio,
  extractFirstFramePng,
  isSupportedVideoFile,
  probeVideoMetadata,
} from './video-frame-utils';

const sampleClip: VideoClipItem = {
  id: 'clip-1',
  duration: 10,
  trimStart: 1.2,
  trimEnd: 8.6,
  muted: false,
  label: 'Épisode 01 — Intro!',
  blobId: 'blob-clip-1',
  thumbnailDataUrl: '',
  width: 1080,
  height: 1920,
  hasAudio: true,
};

test('isSupportedVideoFile accepts mp4, webm, mov by extension or MIME type', () => {
  assert.equal(isSupportedVideoFile({ name: 'flow-shot-01.MP4', type: '' }), true);
  assert.equal(isSupportedVideoFile({ name: 'clip.webm', type: 'video/webm' }), true);
  assert.equal(isSupportedVideoFile({ name: 'take.mov', type: 'video/quicktime' }), true);
  assert.equal(isSupportedVideoFile({ name: 'untitled', type: 'video/mp4' }), true);
  assert.equal(isSupportedVideoFile({ name: 'audio.mp3', type: 'audio/mpeg' }), false);
  assert.equal(isSupportedVideoFile({ name: 'legacy.avi', type: 'video/x-msvideo' }), false);
});

test('detectVideoElementHasAudio inspects browser track properties safely', () => {
  assert.equal(detectVideoElementHasAudio({ mozHasAudio: false }), false);
  assert.equal(detectVideoElementHasAudio({ mozHasAudio: true }), true);
  assert.equal(detectVideoElementHasAudio({ audioTracks: { length: 0 } }), false);
  assert.equal(detectVideoElementHasAudio({ audioTracks: { length: 1 } }), true);
  assert.equal(detectVideoElementHasAudio({ webkitAudioDecodedByteCount: 1024 }), true);
  assert.equal(detectVideoElementHasAudio({}), true);
});

test('clampSeekTimestamp and computeDefaultThumbnailTimestamp bound timestamps inside clip duration', () => {
  assert.equal(clampSeekTimestamp(0, 2), 0);
  assert.equal(clampSeekTimestamp(10, -1), 0);
  assert.equal(clampSeekTimestamp(10, 10), 9.96);
  assert.equal(clampSeekTimestamp(10, 4.25), 4.25);
  assert.equal(computeDefaultThumbnailTimestamp(10), 0.5);
  assert.equal(computeDefaultThumbnailTimestamp(2), 0.2);
  assert.equal(computeDefaultThumbnailTimestamp(0), 0);
});

test('computeContainFitRect fits 16:9 and pillarboxes 9:16 inside 320x180 thumbnail canvas', () => {
  assert.deepEqual(
    computeContainFitRect(1920, 1080, DEFAULT_THUMBNAIL_WIDTH, DEFAULT_THUMBNAIL_HEIGHT),
    { dx: 0, dy: 0, drawWidth: 320, drawHeight: 180, canvasWidth: 320, canvasHeight: 180 }
  );

  assert.deepEqual(
    computeContainFitRect(1080, 1920, DEFAULT_THUMBNAIL_WIDTH, DEFAULT_THUMBNAIL_HEIGHT),
    { dx: 109, dy: 0, drawWidth: 101, drawHeight: 180, canvasWidth: 320, canvasHeight: 180 }
  );

  assert.deepEqual(computeContainFitRect(0, 0, 320, 180), {
    dx: 0,
    dy: 0,
    drawWidth: 320,
    drawHeight: 180,
    canvasWidth: 320,
    canvasHeight: 180,
  });
});

test('frame extraction plans align trimmed and raw bounds for Flow continuity filenames', () => {
  const firstTrimmed = buildClipFrameExtractionPlan(sampleClip, 'first', true);
  const lastTrimmed = buildClipFrameExtractionPlan(sampleClip, 'last', true);
  const lastRaw = buildClipFrameExtractionPlan(sampleClip, 'last', false);

  assert.equal(firstTrimmed.timestampSec, 1.2);
  assert.equal(firstTrimmed.suggestedFilename, 'episode-01-intro-first-frame.png');
  assert.equal(lastTrimmed.timestampSec, 8.56);
  assert.equal(lastTrimmed.suggestedFilename, 'episode-01-intro-last-frame.png');
  assert.equal(lastRaw.timestampSec, 9.96);
});

test('DOM video utilities fail gracefully with explicit error outside browser DOM', async () => {
  const dummyBlob = new Blob(['video'], { type: 'video/mp4' });
  await assert.rejects(() => probeVideoMetadata(dummyBlob), /unavailable outside a DOM environment/);
  await assert.rejects(() => captureVideoThumbnail(dummyBlob), /unavailable outside a DOM environment/);
  await assert.rejects(() => extractFirstFramePng(sampleClip, dummyBlob), /unavailable outside a DOM environment/);
});
