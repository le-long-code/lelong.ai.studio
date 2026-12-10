import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBilingualParity } from './cms-bundle';
import {
  inferTemplateTypeFromPath,
  isCmsEnabled,
  parseAndValidateCmsDocument,
} from './cms-schema';
import { buildCmsBundle } from './cms-bundle';
import {
  applyDraftChange,
  computeDraftStatuses,
  countDirtyDrafts,
  createEmptyDraftState,
  createNewBilingualPairFiles,
  getLiveHrefForCmsPath,
  importBundleIntoDraftState,
  markDraftDeleted,
  mergeBaselineWithDrafts,
  revertDraftPath,
} from './cms-draft-store';

test('applyDraftChange tracks modified files and clears entry when reverted to baseline', () => {
  const baseline = {
    'content/tutorials/a/en.md': 'original-en',
    'content/tutorials/a/fr.md': 'original-fr',
  };

  let state = createEmptyDraftState('hash-1');
  state = applyDraftChange(state, 'content/tutorials/a/en.md', 'edited-en', baseline);
  state = applyDraftChange(
    state,
    'content/tutorials/b/en.md',
    'new-en',
    baseline
  );

  assert.deepEqual(countDirtyDrafts(baseline, state.drafts), {
    total: 2,
    created: 1,
    modified: 1,
    deleted: 0,
  });

  const merged = mergeBaselineWithDrafts(baseline, state.drafts);
  assert.equal(merged['content/tutorials/a/en.md'], 'edited-en');
  assert.equal(merged['content/tutorials/b/en.md'], 'new-en');

  // Setting back to identical baseline content automatically cleans the dirty flag
  state = applyDraftChange(
    state,
    'content/tutorials/a/en.md',
    'original-en',
    baseline
  );
  assert.equal(state.drafts['content/tutorials/a/en.md'], undefined);
  assert.deepEqual(countDirtyDrafts(baseline, state.drafts), {
    total: 1,
    created: 1,
    modified: 0,
    deleted: 0,
  });
});

test('markDraftDeleted and revertDraftPath manage baseline deletions cleanly', () => {
  const baseline = {
    'content/legal/privacy/en.md': 'en-legal',
  };

  let state = createEmptyDraftState('hash-1');
  state = markDraftDeleted(state, 'content/legal/privacy/en.md', baseline);
  assert.equal(
    computeDraftStatuses(baseline, state.drafts)['content/legal/privacy/en.md'],
    'deleted'
  );
  assert.equal(
    mergeBaselineWithDrafts(baseline, state.drafts)['content/legal/privacy/en.md'],
    undefined
  );

  state = revertDraftPath(state, 'content/legal/privacy/en.md');
  assert.equal(
    computeDraftStatuses(baseline, state.drafts)['content/legal/privacy/en.md'],
    'clean'
  );
  assert.equal(
    mergeBaselineWithDrafts(baseline, state.drafts)['content/legal/privacy/en.md'],
    'en-legal'
  );
});

test('createNewBilingualPairFiles generates valid EN/FR pairs with zero parity issues', () => {
  for (const templateType of ['tutorial', 'project'] as const) {
    const pair = createNewBilingualPairFiles({
      templateType,
      id: `sample-${templateType}`,
      enSlug: `sample-${templateType}-en`,
      frSlug: `sample-${templateType}-fr`,
    });

    const enType = inferTemplateTypeFromPath(pair.enPath);
    const frType = inferTemplateTypeFromPath(pair.frPath);
    assert.equal(enType, templateType);
    assert.equal(frType, templateType);

    const enParsed = parseAndValidateCmsDocument(pair.enContent, templateType, {
      path: pair.enPath,
      expectedLocale: 'en',
    });
    const frParsed = parseAndValidateCmsDocument(pair.frContent, templateType, {
      path: pair.frPath,
      expectedLocale: 'fr',
    });

    assert.equal(enParsed.ok, true);
    assert.equal(frParsed.ok, true);

    if (enParsed.ok && frParsed.ok) {
      assert.deepEqual(
        checkBilingualParity([enParsed.document, frParsed.document]),
        []
      );
    }
  }
});

test('getLiveHrefForCmsPath resolves localized public routes across all template types', () => {
  const tutorialPair = createNewBilingualPairFiles({
    templateType: 'tutorial',
    id: 'cache-guide',
    enSlug: 'cache-guide',
    frSlug: 'guide-cache',
  });
  assert.equal(
    getLiveHrefForCmsPath(tutorialPair.enPath, tutorialPair.enContent),
    '/tutorials/cache-guide'
  );
  assert.equal(
    getLiveHrefForCmsPath(tutorialPair.frPath, tutorialPair.frContent),
    '/tutoriels/guide-cache'
  );

  const projectPair = createNewBilingualPairFiles({
    templateType: 'project',
    id: 'vision-demo',
    enSlug: 'vision-demo',
    frSlug: 'demo-vision',
  });
  assert.equal(
    getLiveHrefForCmsPath(projectPair.enPath, projectPair.enContent),
    '/projects/vision-demo'
  );
  assert.equal(
    getLiveHrefForCmsPath(projectPair.frPath, projectPair.frContent),
    '/fr/projets/demo-vision'
  );
});

test('isCmsEnabled honors ENABLE_CMS environment overrides', () => {
  assert.equal(isCmsEnabled({}), true);
  assert.equal(isCmsEnabled({ ENABLE_CMS: 'true' }), true);
  assert.equal(isCmsEnabled({ ENABLE_CMS: 'false' }), false);
  assert.equal(isCmsEnabled({ ENABLE_CMS: '0' }), false);
  assert.equal(isCmsEnabled({ ENABLE_CMS: 'off' }), false);
});

test('importBundleIntoDraftState loads upserts and deletes, skips clean baseline entries, and enables preview', () => {
  const baseline = {
    'content/tutorials/a/en.md': 'baseline-a-en',
    'content/tutorials/a/fr.md': 'baseline-a-fr',
    'content/tutorials/old/en.md': 'baseline-old-en',
  };

  const bundle = buildCmsBundle({
    baseSnapshotHash: 'hash-baseline',
    baselineFiles: baseline,
    exportedAt: '2026-12-10T01:00:00.000Z',
    includeUnchanged: true,
    draftFiles: {
      'content/tutorials/a/en.md': { content: 'updated-a-en' },
      'content/tutorials/old/en.md': { content: '', deleted: true },
      'content/tutorials/new/en.md': { content: 'new-en' },
    },
  });

  const current = createEmptyDraftState('hash-baseline');
  const imported = importBundleIntoDraftState(
    current,
    bundle,
    baseline,
    '2026-12-10T02:00:00.000Z'
  );

  assert.equal(imported.previewEnabled, true);
  assert.equal(imported.drafts['content/tutorials/a/fr.md'], undefined);
  assert.deepEqual(countDirtyDrafts(baseline, imported.drafts), {
    total: 3,
    created: 1,
    modified: 1,
    deleted: 1,
  });
});
