import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectReferencedBlobIds,
  createEmptyVideoProject,
  deleteVideoProject,
  estimateStorageQuota,
  findOrphanBlobIds,
  listMediaBlobMeta,
  listVideoProjects,
  loadMediaBlob,
  loadVideoProject,
  ObjectUrlRegistry,
  purgeUnusedBlobs,
  resetMemoryStoreForTests,
  sanitizeAudioOverlayTrack,
  sanitizeVideoClip,
  sanitizeVideoProject,
  saveMediaBlob,
  saveVideoProject,
} from './video-builder-store';
import type { VideoClipItem, VideoProject } from './video-builder';

function makeClip(overrides: Partial<VideoClipItem> = {}): VideoClipItem {
  return {
    id: 'clip-1',
    duration: 10,
    trimStart: 0,
    trimEnd: 10,
    muted: false,
    label: 'Scene 01',
    blobId: 'blob-1',
    thumbnailDataUrl: 'data:image/jpeg;base64,thumb',
    width: 1920,
    height: 1080,
    hasAudio: true,
    ...overrides,
  };
}

test('ObjectUrlRegistry manages create, reuse, replace, reconcile, and revokeAll', () => {
  let seq = 0;
  const revoked: string[] = [];
  const registry = new ObjectUrlRegistry({
    createObjectURL: () => `blob:mock-${++seq}`,
    revokeObjectURL: (url) => {
      revoked.push(url);
    },
  });

  const blobA = new Blob(['a'], { type: 'video/mp4' });
  const blobB = new Blob(['b'], { type: 'video/mp4' });
  const blobC = new Blob(['c'], { type: 'video/mp4' });

  const urlA1 = registry.getOrCreate('clip-a', blobA);
  const urlA2 = registry.getOrCreate('clip-a', blobA);
  assert.equal(urlA1, 'blob:mock-1');
  assert.equal(urlA2, urlA1);
  assert.equal(registry.size(), 1);

  const urlB = registry.getOrCreate('clip-b', blobB);
  assert.equal(urlB, 'blob:mock-2');
  assert.equal(registry.has('clip-b'), true);

  const urlA3 = registry.replace('clip-a', blobC);
  assert.equal(urlA3, 'blob:mock-3');
  assert.deepEqual(revoked, ['blob:mock-1']);

  const reconciled = registry.reconcile(['clip-a']);
  assert.deepEqual(reconciled, ['clip-b']);
  assert.deepEqual(revoked, ['blob:mock-1', 'blob:mock-2']);
  assert.deepEqual(registry.keys(), ['clip-a']);

  const clearedCount = registry.revokeAll();
  assert.equal(clearedCount, 1);
  assert.equal(registry.size(), 0);
  assert.deepEqual(revoked, ['blob:mock-1', 'blob:mock-2', 'blob:mock-3']);
  assert.equal(registry.revoke('missing'), false);
});

test('sanitizeVideoClip, sanitizeAudioOverlayTrack, and sanitizeVideoProject enforce safe defaults', () => {
  assert.equal(sanitizeVideoClip(null), null);
  assert.equal(sanitizeVideoClip({ id: 'c1', blobId: 'b1', duration: 0 }), null);

  const cleanClip = sanitizeVideoClip({
    id: ' c1 ',
    blobId: ' b1 ',
    duration: 10,
    trimStart: 8,
    trimEnd: 2,
    muted: true,
    width: -5,
    height: 720,
    label: '  ',
  });
  assert.ok(cleanClip);
  assert.equal(cleanClip.id, 'c1');
  assert.equal(cleanClip.blobId, 'b1');
  assert.equal(cleanClip.trimStart, 2);
  assert.equal(cleanClip.trimEnd, 8);
  assert.equal(cleanClip.width, 1920);
  assert.equal(cleanClip.height, 720);
  assert.equal(cleanClip.label, 'Clip');

  assert.equal(sanitizeAudioOverlayTrack({ blobId: '  ' }), null);
  const track = sanitizeAudioOverlayTrack({
    blobId: 'bgm-1',
    volume: 5,
    clipVolume: -1,
    fadeOutSec: -2,
    loop: true,
    fileExtension: 'mp3',
  });
  assert.deepEqual(track, {
    blobId: 'bgm-1',
    label: 'Audio Track',
    duration: 0,
    volume: 2,
    clipVolume: 0,
    fadeOutSec: 0,
    loop: true,
    fileExtension: 'mp3',
  });

  const project = sanitizeVideoProject({
    id: 'p1',
    aspectRatio: '4:3',
    resolution: '4k',
    crossfadeEnabled: true,
    crossfadeDurationSec: 9,
    tags: ['  Shorts ', '', 42],
    clips: [cleanClip, { id: 'bad', blobId: '', duration: 5 }],
    audioTrack: track,
  });
  assert.equal(project.aspectRatio, '16:9');
  assert.equal(project.resolution, '1080p');
  assert.equal(project.crossfadeDurationSec, 1.5);
  assert.deepEqual(project.tags, ['Shorts']);
  assert.equal(project.clips.length, 1);
  assert.equal(project.audioTrack?.blobId, 'bgm-1');
});

test('orphan blob detection and purgeUnusedBlobs keep project and active blobs intact', async () => {
  resetMemoryStoreForTests();

  const p1: VideoProject = createEmptyVideoProject({
    id: 'proj-a',
    title: 'Demo A',
    clips: [makeClip({ id: 'c1', blobId: 'blob-keep-1' })],
    audioTrack: {
      blobId: 'blob-audio-1',
      label: 'BGM',
      duration: 15,
      volume: 0.7,
      clipVolume: 0.5,
      fadeOutSec: 1,
      loop: false,
      fileExtension: 'mp3',
    },
  });

  await saveVideoProject(p1);
  await saveMediaBlob('blob-keep-1', new Blob(['12345'], { type: 'video/mp4' }), 'clip1.mp4');
  await saveMediaBlob('blob-audio-1', new Blob(['123'], { type: 'audio/mpeg' }), 'bgm.mp3');
  await saveMediaBlob('blob-orphan-1', new Blob(['12345678'], { type: 'video/mp4' }), 'unused.mp4');
  await saveMediaBlob('blob-draft-active', new Blob(['1234'], { type: 'video/mp4' }), 'draft.mp4');

  const refs = collectReferencedBlobIds([p1], ['blob-draft-active']);
  assert.deepEqual(Array.from(refs).sort(), ['blob-audio-1', 'blob-draft-active', 'blob-keep-1']);
  assert.deepEqual(findOrphanBlobIds(['blob-keep-1', 'blob-orphan-1'], [p1]), ['blob-orphan-1']);

  const purgeRes = await purgeUnusedBlobs(['blob-draft-active']);
  assert.deepEqual(purgeRes.removedBlobIds, ['blob-orphan-1']);
  assert.equal(purgeRes.retainedCount, 3);
  assert.equal(purgeRes.freedBytes, 8);
  assert.equal(await loadMediaBlob('blob-orphan-1'), null);
  assert.ok(await loadMediaBlob('blob-keep-1'));

  const loaded = await loadVideoProject('proj-a');
  assert.equal(loaded?.title, 'Demo A');
  assert.equal((await listVideoProjects()).length, 1);
  assert.equal((await listMediaBlobMeta()).length, 3);

  const quota = await estimateStorageQuota();
  assert.equal(quota.mediaBlobCount, 3);
  assert.equal(quota.mediaBytes, 12);

  await deleteVideoProject('proj-a');
  const secondPurge = await purgeUnusedBlobs();
  assert.deepEqual(secondPurge.removedBlobIds.sort(), ['blob-audio-1', 'blob-draft-active', 'blob-keep-1']);
  assert.equal(secondPurge.retainedCount, 0);
});
