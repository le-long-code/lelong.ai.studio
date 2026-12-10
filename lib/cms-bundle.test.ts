import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAiStudioCommitPrompt,
  buildCmsBundle,
  CMS_BUNDLE_SCHEMA_VERSION,
  parseAndValidateCmsBundle,
  summarizeCmsBundle,
} from './cms-bundle';
import { serializeCmsDocument } from './cms-schema';

function makeTutorial(
  locale: 'en' | 'fr',
  slug: string,
  alternateSlug: string,
  title: string
): string {
  return serializeCmsDocument(
    {
      id: 'sample-guide',
      locale,
      slug,
      alternateSlug,
      title,
      description: 'Guide description.',
      category: 'Engineering',
      readTime: '4 min',
    },
    `## ${title}\n\nSample body content.`
  );
}

test('buildCmsBundle emits only modified/created/deleted paths and round-trips cleanly', () => {
  const baselineEn = makeTutorial('en', 'sample-guide', 'guide-exemple', 'Sample Guide');
  const baselineFr = makeTutorial('fr', 'guide-exemple', 'sample-guide', 'Guide Exemple');
  const baselineOld = makeTutorial('en', 'old-guide', 'ancien-guide', 'Old Guide');

  const baselineFiles: Record<string, string> = {
    'content/tutorials/sample-guide/en.md': baselineEn,
    'content/tutorials/sample-guide/fr.md': baselineFr,
    'content/tutorials/old-guide/en.md': baselineOld,
  };

  const modifiedEn = makeTutorial('en', 'sample-guide', 'guide-exemple', 'Updated Sample Guide');
  const newLegalEn = serializeCmsDocument(
    {
      id: 'cookies',
      locale: 'en',
      slug: 'cookies',
      alternateSlug: 'cookies-fr',
      title: 'Cookies',
      description: 'Cookie policy.',
    },
    'No tracking cookies.'
  );
  const newLegalFr = serializeCmsDocument(
    {
      id: 'cookies',
      locale: 'fr',
      slug: 'cookies-fr',
      alternateSlug: 'cookies',
      title: 'Cookies FR',
      description: 'Politique cookies.',
    },
    'Aucun cookie traceur.'
  );

  const bundle = buildCmsBundle({
    baseSnapshotHash: 'abc123',
    baselineFiles,
    exportedAt: '2026-12-09T20:00:00.000Z',
    draftFiles: {
      'content/tutorials/sample-guide/en.md': { content: modifiedEn },
      'content/tutorials/sample-guide/fr.md': { content: baselineFr }, // unchanged -> omitted
      'content/tutorials/old-guide/en.md': { content: '', deleted: true },
      'content/legal/cookies/en.md': { content: newLegalEn },
      'content/legal/cookies/fr.md': { content: newLegalFr },
    },
  });

  assert.equal(bundle.schemaVersion, CMS_BUNDLE_SCHEMA_VERSION);
  assert.equal(bundle.changes.length, 4);

  const parsed = parseAndValidateCmsBundle(JSON.stringify(bundle), baselineFiles);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.deepEqual(parsed.summary.created, [
      'content/legal/cookies/en.md',
      'content/legal/cookies/fr.md',
    ]);
    assert.deepEqual(parsed.summary.modified, ['content/tutorials/sample-guide/en.md']);
    assert.deepEqual(parsed.summary.deleted, ['content/tutorials/old-guide/en.md']);
    assert.deepEqual(parsed.summary.warnings, []);
  }
});

test('parseAndValidateCmsBundle detects EN/FR parity warnings when one locale is missing', () => {
  const enOnly = makeTutorial('en', 'solo-guide', 'guide-solo', 'Solo Guide');

  const rawBundle = JSON.stringify({
    schemaVersion: 1,
    exportedAt: '2026-12-09T20:00:00.000Z',
    baseSnapshotHash: 'hash-1',
    changes: [
      {
        action: 'upsert',
        path: 'content/tutorials/solo-guide/en.md',
        content: enOnly,
      },
    ],
  });

  const parsed = parseAndValidateCmsBundle(rawBundle, {});
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.ok(
      parsed.summary.warnings.some((w) => w.includes('Missing "fr" translation'))
    );
  }
});

test('parseAndValidateCmsBundle rejects path traversal, duplicate paths, and unsupported schemaVersion', () => {
  const enDoc = makeTutorial('en', 'ok', 'ok-fr', 'OK');

  const badPathBundle = JSON.stringify({
    schemaVersion: 2,
    exportedAt: 'not-a-date',
    baseSnapshotHash: '',
    changes: [
      {
        action: 'upsert',
        path: 'content/tutorials/../../app/page.tsx',
        content: enDoc,
      },
      {
        action: 'upsert',
        path: 'content/tutorials/ok/en.md',
        content: enDoc,
      },
      {
        action: 'upsert',
        path: 'content/tutorials/ok/en.md',
        content: enDoc,
      },
    ],
  });

  const result = parseAndValidateCmsBundle(badPathBundle);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.some((e) => e.includes('Unsupported schemaVersion')));
    assert.ok(result.errors.some((e) => e.includes('exportedAt')));
    assert.ok(result.errors.some((e) => e.includes('not an allowed content/*.md path')));
    assert.ok(result.errors.some((e) => e.includes('Duplicate path')));
  }
});

test('buildCmsBundle includeUnchanged emits untouched baseline files and builds AI Studio commit prompt', () => {
  const baselineEn = makeTutorial('en', 'sample-guide', 'guide-exemple', 'Sample Guide');
  const baselineFr = makeTutorial('fr', 'guide-exemple', 'sample-guide', 'Guide Exemple');

  const baselineFiles = {
    'content/tutorials/sample-guide/en.md': baselineEn,
    'content/tutorials/sample-guide/fr.md': baselineFr,
  };

  const editedEn = makeTutorial('en', 'sample-guide', 'guide-exemple', 'Edited Sample Guide');

  const bundle = buildCmsBundle({
    baseSnapshotHash: 'snap-1234',
    baselineFiles,
    draftFiles: {
      'content/tutorials/sample-guide/en.md': { content: editedEn },
    },
    includeUnchanged: true,
    exportedAt: '2026-12-10T02:00:00.000Z',
  });

  assert.equal(bundle.changes.length, 2);
  const paths = bundle.changes.map((c) => c.path).sort();
  assert.deepEqual(paths, [
    'content/tutorials/sample-guide/en.md',
    'content/tutorials/sample-guide/fr.md',
  ]);

  const summary = summarizeCmsBundle(bundle, baselineFiles);
  const prompt = buildAiStudioCommitPrompt(bundle, summary);
  assert.match(prompt, /snap-1234/);
  assert.match(prompt, /npm run verify/);
});

