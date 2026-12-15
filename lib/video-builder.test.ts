import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClipFrameExtractionPlan,
  clampClipTrims,
  formatChapterTimestamp,
  formatYouTubeMetadataText,
  generateYouTubeChapters,
  getEffectiveClipDuration,
  getProjectTotalDuration,
  getTargetDimensions,
  reorderClips,
  updateClipTrims,
  type VideoClipItem,
  type VideoProject,
} from './video-builder';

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
    title: '60s AI Demo',
    description: 'Assembled from six 10-second clips.',
    tags: ['AI', 'Demo'],
    aspectRatio: '16:9',
    resolution: '1080p',
    crossfadeEnabled: false,
    crossfadeDurationSec: 0.3,
    clips: [
      makeClip({ id: 'c1', label: 'Intro', blobId: 'b1' }),
      makeClip({ id: 'c2', label: 'Architecture', blobId: 'b2' }),
      makeClip({ id: 'c3', label: 'Live Run', blobId: 'b3' }),
    ],
    audioTrack: null,
    updatedAt: '2026-12-14T10:00:00.000Z',
    ...overrides,
  };
}

test('getTargetDimensions returns exact 16:9 and 9:16 pixel presets', () => {
  assert.deepEqual(getTargetDimensions('16:9', '720p'), { width: 1280, height: 720 });
  assert.deepEqual(getTargetDimensions('16:9', '1080p'), { width: 1920, height: 1080 });
  assert.deepEqual(getTargetDimensions('9:16', '720p'), { width: 720, height: 1280 });
  assert.deepEqual(getTargetDimensions('9:16', '1080p'), { width: 1080, height: 1920 });
});

test('clampClipTrims and updateClipTrims handle bounds, inversions, and minimum duration', () => {
  assert.deepEqual(clampClipTrims(10, -2, 14), { trimStart: 0, trimEnd: 10 });
  assert.deepEqual(clampClipTrims(10, 7, 3), { trimStart: 3, trimEnd: 7 });
  assert.deepEqual(clampClipTrims(10, 9.95, 10), { trimStart: 9.8, trimEnd: 10 });
  assert.deepEqual(clampClipTrims(0, 1, 2), { trimStart: 0, trimEnd: 0 });
  const updated = updateClipTrims(makeClip({ duration: 10 }), 1.25, 8.75);
  assert.equal(getEffectiveClipDuration(updated), 7.5);
});

test('reorderClips moves clips immutably and ignores invalid indices', () => {
  const clips = [makeClip({ id: 'a' }), makeClip({ id: 'b' }), makeClip({ id: 'c' })];
  const reordered = reorderClips(clips, 0, 2);
  assert.deepEqual(reordered.map((c) => c.id), ['b', 'c', 'a']);
  assert.deepEqual(clips.map((c) => c.id), ['a', 'b', 'c']);
  assert.deepEqual(reorderClips(clips, -1, 2).map((c) => c.id), ['a', 'b', 'c']);
});

test('project duration, chapter timestamps, and YouTube metadata formatting', () => {
  const sixClips = Array.from({ length: 6 }, (_, i) =>
    makeClip({ id: `c${i}`, label: i === 0 ? 'Intro' : `Scene ${i + 1}`, blobId: `b${i}` })
  );
  const project = makeProject({ clips: sixClips });
  assert.equal(getProjectTotalDuration(project), 60);

  const chapters = generateYouTubeChapters(project);
  assert.deepEqual(chapters.map((c) => c.timestamp), ['00:00', '00:10', '00:20', '00:30', '00:40', '00:50']);
  assert.equal(formatChapterTimestamp(3661), '1:01:01');

  const shortsMeta = formatYouTubeMetadataText(
    makeProject({ aspectRatio: '9:16', resolution: '720p', tags: ['Workflow'] })
  );
  assert.ok(shortsMeta.includes('00:00 Intro'));
  assert.ok(shortsMeta.includes('00:10 Architecture'));
  assert.ok(shortsMeta.includes('#Shorts'));
});

test('buildClipFrameExtractionPlan plans first and last frame PNG extraction', () => {
  const clip = makeClip({ label: 'Hook Scene 01', trimStart: 0.5, trimEnd: 9.5 });
  const firstPlan = buildClipFrameExtractionPlan(clip, 'first', true);
  const lastPlan = buildClipFrameExtractionPlan(clip, 'last', true);
  const rawLastPlan = buildClipFrameExtractionPlan(clip, 'last', false);
  assert.equal(firstPlan.timestampSec, 0.5);
  assert.equal(firstPlan.suggestedFilename, 'hook-scene-01-first-frame.png');
  assert.equal(lastPlan.timestampSec, 9.46);
  assert.equal(rawLastPlan.timestampSec, 9.96);
});
