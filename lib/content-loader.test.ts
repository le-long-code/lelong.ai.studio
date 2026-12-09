import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serializeCmsDocument } from './cms-schema';
import {
  createCmsSnapshot,
  getMarkdownLegalDocument,
  getMarkdownTutorialBySlug,
  getMarkdownTutorials,
  loadCmsDocumentsFromDir,
} from './content-loader';

function withTempContentDir(fn: (dir: string) => void) {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'cms-loader-test-'));
  try {
    fn(tempRoot);
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

test('loadCmsDocumentsFromDir handles missing content directory gracefully', () => {
  const missingDir = path.join(os.tmpdir(), `non-existent-cms-${Date.now()}`);
  const result = loadCmsDocumentsFromDir(missingDir);
  assert.deepEqual(result.files, {});
  assert.deepEqual(result.documents, []);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.parityIssues, []);
});

test('createCmsSnapshot loads valid EN/FR documents and produces deterministic SHA-256 hash', () => {
  withTempContentDir((contentDir) => {
    const tutDir = path.join(contentDir, 'tutorials', 'nextjs-cms');
    fs.mkdirSync(tutDir, { recursive: true });

    fs.writeFileSync(
      path.join(tutDir, 'en.md'),
      serializeCmsDocument(
        {
          id: 'nextjs-cms',
          locale: 'en',
          slug: 'nextjs-cms',
          alternateSlug: 'cms-nextjs',
          title: 'Next.js Markdown CMS',
          description: 'How the browser-first CMS works.',
          category: 'Architecture',
          readTime: '6 min',
        },
        '## Architecture\n\nBrowser-first drafts.'
      ),
      'utf8'
    );

    fs.writeFileSync(
      path.join(tutDir, 'fr.md'),
      serializeCmsDocument(
        {
          id: 'nextjs-cms',
          locale: 'fr',
          slug: 'cms-nextjs',
          alternateSlug: 'nextjs-cms',
          title: 'CMS Markdown Next.js',
          description: 'Fonctionnement du CMS navigateur.',
          category: 'Architecture',
          readTime: '6 min',
        },
        '## Architecture\n\nBrouillons côté navigateur.'
      ),
      'utf8'
    );

    const snap1 = createCmsSnapshot(contentDir);
    const snap2 = createCmsSnapshot(contentDir);

    assert.equal(snap1.errors.length, 0);
    assert.equal(snap1.parityIssues.length, 0);
    assert.equal(snap1.documents.length, 2);
    assert.equal(snap1.baseSnapshotHash.length, 64);
    assert.equal(snap1.baseSnapshotHash, snap2.baseSnapshotHash);
  });
});

test('loadCmsDocumentsFromDir flags mismatched alternateSlug and missing translations', () => {
  withTempContentDir((contentDir) => {
    const legalDir = path.join(contentDir, 'legal', 'privacy');
    fs.mkdirSync(legalDir, { recursive: true });

    fs.writeFileSync(
      path.join(legalDir, 'en.md'),
      serializeCmsDocument(
        {
          id: 'privacy',
          locale: 'en',
          slug: 'privacy',
          alternateSlug: 'wrong-fr-slug',
          title: 'Privacy Policy',
          description: 'Privacy details.',
        },
        'Privacy body.'
      ),
      'utf8'
    );

    fs.writeFileSync(
      path.join(legalDir, 'fr.md'),
      serializeCmsDocument(
        {
          id: 'privacy',
          locale: 'fr',
          slug: 'confidentialite',
          alternateSlug: 'privacy',
          title: 'Confidentialité',
          description: 'Détails confidentialité.',
        },
        'Texte confidentialité.'
      ),
      'utf8'
    );

    const homeEnDir = path.join(contentDir, 'pages', 'home', 'en');
    fs.mkdirSync(homeEnDir, { recursive: true });
    fs.writeFileSync(
      path.join(homeEnDir, '01-hero.md'),
      serializeCmsDocument(
        {
          id: 'home-hero',
          page: 'home',
          section: 'hero',
          locale: 'en',
          order: 1,
          title: 'Hero Title',
        },
        'Hero summary.'
      ),
      'utf8'
    );

    const loaded = loadCmsDocumentsFromDir(contentDir);
    assert.equal(loaded.errors.length, 0);
    assert.ok(
      loaded.parityIssues.some((issue) => issue.includes('Alternate slug mismatch'))
    );
    assert.ok(
      loaded.parityIssues.some((issue) =>
        issue.includes('Missing "fr" translation for page-section "home:hero"')
      )
    );
  });
});

test('repository content/ directory passes schema validation and EN/FR bilingual parity', () => {
  const snapshot = createCmsSnapshot();
  assert.deepEqual(snapshot.errors, []);
  assert.deepEqual(snapshot.parityIssues, []);
  assert.ok(snapshot.documents.length >= 6);

  const enTutorials = getMarkdownTutorials('en');
  const frTutorials = getMarkdownTutorials('fr');
  assert.equal(enTutorials.length, frTutorials.length);
  assert.ok(enTutorials.some((doc) => doc.frontmatter.slug === 'nextjs-markdown-cms'));

  const enTutorial = getMarkdownTutorialBySlug('nextjs-markdown-cms', 'en');
  const frTutorial = getMarkdownTutorialBySlug('cms-markdown-nextjs', 'fr');
  assert.ok(enTutorial);
  assert.ok(frTutorial);
  assert.equal(enTutorial?.frontmatter.alternateSlug, 'cms-markdown-nextjs');
  assert.equal(frTutorial?.frontmatter.alternateSlug, 'nextjs-markdown-cms');

  assert.ok(getMarkdownLegalDocument('legal-notice', 'en'));
  assert.ok(getMarkdownLegalDocument('legal-notice', 'fr'));
  assert.ok(getMarkdownLegalDocument('privacy', 'en'));
  assert.ok(getMarkdownLegalDocument('privacy', 'fr'));
});
