import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectReferencedTutoBlobIds,
  deleteTutoProject,
  estimateTutoStorageQuota,
  findOrphanTutoBlobIds,
  listTutoMediaBlobMeta,
  listTutoProjects,
  loadTutoMediaBlob,
  loadTutoProject,
  loadTutoProjectsFromKeyValue,
  loadTutoVideoWorkspace,
  ObjectUrlRegistry,
  persistTutoVideoWorkspace,
  purgeUnusedTutoBlobs,
  resetTutoMemoryStoreForTests,
  saveTutoMediaBlob,
  saveTutoProject,
  saveTutoProjectsToKeyValue,
  type KeyValueLike,
} from './tuto-video-store';
import {
  buildSeedTutoVideoProject,
  createBlankTutoSlide,
  type TutoVideoProject,
} from './tuto-video';

function createMemoryKv(): KeyValueLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}

test('ObjectUrlRegistry manages create, reuse, replace, reconcile, and revokeAll', () => {
  let seq = 0;
  const revoked: string[] = [];
  const registry = new ObjectUrlRegistry({
    createObjectURL: () => `blob:tuto-${++seq}`,
    revokeObjectURL: (url) => {
      revoked.push(url);
    },
  });

  const blobA = new Blob(['video-a'], { type: 'video/mp4' });
  const blobB = new Blob(['audio-b'], { type: 'audio/mpeg' });
  const blobC = new Blob(['video-c'], { type: 'video/webm' });

  const urlA1 = registry.getOrCreate('vid-a', blobA);
  const urlA2 = registry.getOrCreate('vid-a', blobA);
  assert.equal(urlA1, 'blob:tuto-1');
  assert.equal(urlA2, urlA1);
  assert.equal(registry.size(), 1);

  registry.getOrCreate('vo-b', blobB);
  assert.equal(registry.has('vo-b'), true);

  const urlA3 = registry.replace('vid-a', blobC);
  assert.equal(urlA3, 'blob:tuto-3');
  assert.deepEqual(revoked, ['blob:tuto-1']);

  const reconciled = registry.reconcile(['vid-a']);
  assert.deepEqual(reconciled, ['vo-b']);
  assert.deepEqual(revoked, ['blob:tuto-1', 'blob:tuto-2']);
  assert.deepEqual(registry.keys(), ['vid-a']);

  const clearedCount = registry.revokeAll();
  assert.equal(clearedCount, 1);
  assert.equal(registry.size(), 0);
  assert.deepEqual(revoked, ['blob:tuto-1', 'blob:tuto-2', 'blob:tuto-3']);
  assert.equal(registry.revoke('missing'), false);
});

test('KeyValue workspace fallback seeds once, respects clearing all projects, and restores saved projects', async () => {
  resetTutoMemoryStoreForTests();
  const kv = createMemoryKv();

  const initial = loadTutoProjectsFromKeyValue(kv, 'localstorage', 'en');
  assert.equal(initial.seeded, true);
  assert.equal(initial.projects.length, 1);
  assert.equal(initial.activeProjectId, initial.projects[0].id);

  // User clears all projects
  saveTutoProjectsToKeyValue(kv, [], '', true);
  const afterClear = loadTutoProjectsFromKeyValue(kv, 'localstorage', 'en');
  assert.equal(afterClear.seeded, true);
  assert.equal(afterClear.projects.length, 0);
  assert.equal(afterClear.activeProjectId, '');

  // Async workspace wrapper falls back seamlessly in Node
  const ws = await loadTutoVideoWorkspace('fr');
  assert.equal(ws.backend, 'memory');
  assert.equal(ws.projects.length, 1);
  assert.equal(ws.projects[0].id, 'seed-tuto-video-fr');

  const customProj = buildSeedTutoVideoProject('en', '2026-12-16T11:00:00.000Z');
  customProj.id = 'custom-ws-1';
  const backend = await persistTutoVideoWorkspace([customProj], customProj.id, true);
  assert.equal(backend, 'memory');

  const reloaded = await loadTutoVideoWorkspace('en');
  assert.equal(reloaded.projects.length, 1);
  assert.equal(reloaded.activeProjectId, 'custom-ws-1');
});

test('TutoVideo CRUD, embedded video/voiceover/bg blob tracking, and orphan purge work end-to-end', async () => {
  resetTutoMemoryStoreForTests();

  const videoSlide = {
    ...createBlankTutoSlide('visual', 'en'),
    id: 'scene-vid',
    media: {
      kind: 'video' as const,
      blobId: 'blob-slide-video',
      label: 'Demo.mp4',
      sourceDurationSec: 10,
      trimStartSec: 1,
      trimEndSec: 8,
      syncMode: 'match-video' as const,
      fit: 'contain' as const,
      volume: 1,
      muted: false,
      loop: false,
    },
    voiceover: {
      blobId: 'blob-slide-vo',
      label: 'Voiceover 1',
      durationSec: 6,
      volume: 1,
      fileExtension: 'mp3' as const,
    },
  };

  const project: TutoVideoProject = {
    ...buildSeedTutoVideoProject('en', '2026-12-16T10:00:00.000Z'),
    id: 'tuto-proj-1',
    title: 'Mixed Tutorial',
    slides: [videoSlide],
    backgroundAudio: {
      blobId: 'blob-bg-music',
      label: 'Ambient Loop',
      durationSec: 30,
      volume: 0.25,
      duckedVolume: 0.1,
      fadeOutSec: 1.5,
      loop: true,
      fileExtension: 'mp3',
    },
  };

  const saved = await saveTutoProject(project, 'en');
  assert.equal(saved.id, 'tuto-proj-1');
  assert.equal((await loadTutoProject('tuto-proj-1'))?.title, 'Mixed Tutorial');
  assert.equal((await listTutoProjects()).length, 1);

  await saveTutoMediaBlob('blob-slide-video', new Blob(['12345'], { type: 'video/mp4' }), 'demo.mp4');
  await saveTutoMediaBlob('blob-slide-vo', new Blob(['123'], { type: 'audio/mpeg' }), 'vo.mp3');
  await saveTutoMediaBlob('blob-bg-music', new Blob(['1234'], { type: 'audio/mpeg' }), 'bg.mp3');
  await saveTutoMediaBlob('blob-orphan', new Blob(['12345678'], { type: 'video/mp4' }), 'orphan.mp4');
  await saveTutoMediaBlob('blob-draft-keep', new Blob(['12'], { type: 'audio/wav' }), 'draft.wav');

  const refs = collectReferencedTutoBlobIds([project], ['blob-draft-keep']);
  assert.deepEqual(
    Array.from(refs).sort(),
    ['blob-bg-music', 'blob-draft-keep', 'blob-slide-video', 'blob-slide-vo']
  );

  assert.deepEqual(
    findOrphanTutoBlobIds(['blob-slide-video', 'blob-orphan'], [project]),
    ['blob-orphan']
  );

  const purgeRes = await purgeUnusedTutoBlobs(['blob-draft-keep']);
  assert.deepEqual(purgeRes.removedBlobIds, ['blob-orphan']);
  assert.equal(purgeRes.retainedCount, 4);
  assert.equal(purgeRes.freedBytes, 8);
  assert.equal(await loadTutoMediaBlob('blob-orphan'), null);
  assert.ok(await loadTutoMediaBlob('blob-slide-video'));
  assert.ok(await loadTutoMediaBlob('blob-slide-vo'));
  assert.ok(await loadTutoMediaBlob('blob-bg-music'));

  const quota = await estimateTutoStorageQuota();
  assert.equal(quota.mediaBlobCount, 4);
  assert.equal(quota.mediaBytes, 14);
  assert.equal((await listTutoMediaBlobMeta()).length, 4);

  await deleteTutoProject('tuto-proj-1');
  assert.equal(await loadTutoProject('tuto-proj-1'), null);

  const secondPurge = await purgeUnusedTutoBlobs();
  assert.deepEqual(
    secondPurge.removedBlobIds.sort(),
    ['blob-bg-music', 'blob-draft-keep', 'blob-slide-video', 'blob-slide-vo']
  );
  assert.equal(secondPurge.retainedCount, 0);
});
