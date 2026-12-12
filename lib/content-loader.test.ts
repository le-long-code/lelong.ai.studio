import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serializeCmsDocument } from './cms-schema';
import {
  createCmsSnapshot,
  getAdjacentMergedProjects,
  getHomeSectionOverrides,
  getMarkdownLegalDocument,
  getMarkdownProjects,
  getMarkdownTutorialBySlug,
  getMarkdownTutorials,
  getMergedProjectBySlug,
  getMergedProjectSitemapPairs,
  getMergedProjects,
  loadCmsDocumentsFromDir,
} from './content-loader';
import { PROJECTS } from './portfolio';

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

test('getMergedProjects appends new Markdown projects and overlays baseline projects', () => {
  withTempContentDir((contentDir) => {
    const projDir = path.join(contentDir, 'projects', 'vision-edge');
    fs.mkdirSync(projDir, { recursive: true });

    fs.writeFileSync(
      path.join(projDir, 'en.md'),
      serializeCmsDocument(
        {
          id: 'vision-edge',
          locale: 'en',
          slug: 'vision-edge-en',
          alternateSlug: 'vision-edge-fr',
          title: 'Vision Edge Telemetry',
          subtitle: 'Edge inference showcase',
          category: 'ai-vision',
          year: '2027',
          role: 'Lead Architect',
          clientOrContext: 'Industrial Edge',
          thumbnail: '/images/projects/ai-vision-team.jpg',
          thumbnailAlt: 'Vision Edge team',
          sceneSetting: 'indoor',
          diagramId: 'ai-vision-agent-pipeline',
          summary: 'Real-time defect detection.',
          stack: ['Next.js', 'ONNX'],
          metrics: [{ label: 'Latency', value: '< 25 ms' }],
          decisions: [{ title: 'ONNX Edge', rationale: 'Zero cloud RTT.' }],
        },
        '## 01. Overview\n\nCustom edge pipeline.'
      ),
      'utf8'
    );

    fs.writeFileSync(
      path.join(projDir, 'fr.md'),
      serializeCmsDocument(
        {
          id: 'vision-edge',
          locale: 'fr',
          slug: 'vision-edge-fr',
          alternateSlug: 'vision-edge-en',
          title: 'Télémétrie Vision Edge',
          subtitle: 'Démonstration inférence Edge',
          category: 'ai-vision',
          year: '2027',
          role: 'Architecte Principal',
          clientOrContext: 'Industrie Edge',
          thumbnail: '/images/projects/ai-vision-team.jpg',
          thumbnailAlt: 'Équipe Vision Edge',
          sceneSetting: 'indoor',
          diagramId: 'ai-vision-agent-pipeline',
          summary: 'Détection de défauts temps réel.',
          stack: ['Next.js', 'ONNX'],
          metrics: [{ label: 'Latence', value: '< 25 ms' }],
          decisions: [{ title: 'ONNX Edge', rationale: 'Zéro latence cloud.' }],
        },
        '## 01. Vue d’ensemble\n\nPipeline edge dédié.'
      ),
      'utf8'
    );

    const enProjects = getMergedProjects('en', contentDir);
    assert.equal(enProjects.length, PROJECTS.length + 1);
    const added = getMergedProjectBySlug('vision-edge-en', 'en', contentDir);
    assert.ok(added);
    assert.equal(added?.diagramId, 'ai-vision-agent-pipeline');
    assert.equal(added?.alternateSlug, 'vision-edge-fr');
    assert.match(added?.markdownBody ?? '', /Custom edge pipeline/);

    const pairs = getMergedProjectSitemapPairs(contentDir);
    assert.ok(
      pairs.some(
        (pair) =>
          pair.enSlug === 'vision-edge-en' && pair.frSlug === 'vision-edge-fr'
      )
    );
  });
});

test('repository content/ directory passes schema validation and EN/FR bilingual parity', () => {
  const snapshot = createCmsSnapshot();
  assert.deepEqual(snapshot.errors, []);
  assert.deepEqual(snapshot.parityIssues, []);
  assert.ok(snapshot.documents.length >= 20);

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

  const enMarkdownProjects = getMarkdownProjects('en');
  const frMarkdownProjects = getMarkdownProjects('fr');
  assert.equal(enMarkdownProjects.length, frMarkdownProjects.length);
  assert.ok(enMarkdownProjects.length >= 3);

  const enMerged = getMergedProjects('en');
  const frMerged = getMergedProjects('fr');
  assert.equal(enMerged.length, PROJECTS.length);
  assert.equal(frMerged.length, PROJECTS.length);

  const fraiseEn = getMergedProjectBySlug('fraise-ai-studio', 'en');
  const fraiseFr = getMergedProjectBySlug('fraise-ai-studio', 'fr');
  assert.ok(fraiseEn?.markdownBody);
  assert.ok(fraiseFr?.markdownBody);
  assert.equal(fraiseEn?.diagramId, 'fraise-ai-studio');

  const servantEn = getMergedProjectBySlug('servant-ai-studio', 'en');
  const servantFr = getMergedProjectBySlug('servant-ai-studio', 'fr');
  assert.ok(servantEn?.markdownBody);
  assert.ok(servantFr?.markdownBody);
  assert.equal(servantEn?.diagramId, 'servant-ai-studio');
  assert.equal(servantFr?.diagramId, 'servant-ai-studio');
  assert.equal(servantEn?.liveUrl, 'https://servant.ai.studio');
  assert.equal(servantFr?.githubUrl, 'https://github.com/le-long-code/servant');

  const adjacent = getAdjacentMergedProjects('formations-ai-studio', 'en');
  assert.equal(adjacent.prev?.slug, 'fraise-ai-studio');
  assert.equal(adjacent.next?.slug, 'servant-ai-studio');

  const servantAdjacent = getAdjacentMergedProjects('servant-ai-studio', 'en');
  assert.equal(servantAdjacent.prev?.slug, 'formations-ai-studio');
  assert.equal(servantAdjacent.next?.slug, 'ai-vision-agent-pipeline');

  const homeEn = getHomeSectionOverrides('en');
  const homeFr = getHomeSectionOverrides('fr');
  assert.ok(homeEn.hero?.title);
  assert.ok(homeEn.projectsIntro?.title);
  assert.ok(homeEn.skillsIntro?.title);
  assert.ok(homeEn.experienceIntro?.title);
  assert.ok(homeEn.contactIntro?.title);
  assert.ok(homeFr.hero?.title);
  assert.ok(homeFr.projectsIntro?.title);
  assert.ok(homeFr.skillsIntro?.title);
  assert.ok(homeFr.experienceIntro?.title);
  assert.ok(homeFr.contactIntro?.title);
});
