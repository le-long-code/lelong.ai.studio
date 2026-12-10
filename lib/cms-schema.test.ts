import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractMarkdownHeadings,
  inferTemplateTypeFromPath,
  isSafeAssetOrExternalUrl,
  isValidCmsPath,
  isValidSlug,
  parseAndValidateCmsDocument,
  sanitizeMarkdownHref,
  serializeCmsDocument,
  slugifyHeading,
} from './cms-schema';

test('isValidSlug accepts lowercase kebab-case and rejects invalid slugs', () => {
  assert.equal(isValidSlug('edge-caching-nextjs'), true);
  assert.equal(isValidSlug('01-hero'), true);
  assert.equal(isValidSlug('en'), true);

  assert.equal(isValidSlug(''), false);
  assert.equal(isValidSlug('Edge-Caching'), false);
  assert.equal(isValidSlug('edge_caching'), false);
  assert.equal(isValidSlug('../secret'), false);
  assert.equal(isValidSlug('edge--caching'), false);
});

test('isValidCmsPath enforces content/ allowlist and rejects path traversal', () => {
  assert.equal(isValidCmsPath('content/tutorials/edge-caching/en.md'), true);
  assert.equal(isValidCmsPath('content/projects/vision-qa/fr.md'), true);
  assert.equal(isValidCmsPath('content/legal/privacy-policy/en.md'), true);
  assert.equal(isValidCmsPath('content/pages/home/en/01-hero.md'), true);

  assert.equal(isValidCmsPath('content/tutorials/../secrets/en.md'), false);
  assert.equal(isValidCmsPath('/content/tutorials/a/en.md'), false);
  assert.equal(isValidCmsPath('app/page.tsx'), false);
  assert.equal(isValidCmsPath('content/unknown/a/en.md'), false);
  assert.equal(isValidCmsPath('content/tutorials/en.md'), false);
  assert.equal(isValidCmsPath('content/tutorials/a/en.mdx'), false);
  assert.equal(isValidCmsPath('content\\tutorials\\a\\en.md'), false);
  assert.equal(isValidCmsPath('content/tutorials/Upper/en.md'), false);
});

test('inferTemplateTypeFromPath maps directories to template types', () => {
  assert.equal(inferTemplateTypeFromPath('content/tutorials/a/en.md'), 'tutorial');
  assert.equal(inferTemplateTypeFromPath('content/projects/a/fr.md'), 'project');
  assert.equal(inferTemplateTypeFromPath('content/legal/a/en.md'), 'legal');
  assert.equal(inferTemplateTypeFromPath('content/pages/home/en/01-hero.md'), 'page-section');
  assert.equal(inferTemplateTypeFromPath('etc/passwd'), null);
});

test('isSafeAssetOrExternalUrl allows safe relative and https URLs only', () => {
  assert.equal(isSafeAssetOrExternalUrl('/images/hero.jpg'), true);
  assert.equal(isSafeAssetOrExternalUrl('/fr/projets/demo'), true);
  assert.equal(isSafeAssetOrExternalUrl('https://github.com/example/repo'), true);

  assert.equal(isSafeAssetOrExternalUrl('//evil.example.com/x.js'), false);
  assert.equal(isSafeAssetOrExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeAssetOrExternalUrl('data:text/html,<script>'), false);
  assert.equal(isSafeAssetOrExternalUrl('http://insecure.example.com'), false);
  assert.equal(isSafeAssetOrExternalUrl(''), false);
});

test('parseAndValidateCmsDocument disables executable JS frontmatter engines', () => {
  const malicious = `---js
{ title: (() => { throw new Error('should not execute'); })() }
---
Hello`;

  const result = parseAndValidateCmsDocument(malicious, 'tutorial');
  assert.equal(result.ok, false);
});

test('parseAndValidateCmsDocument validates tutorial, legal, project, and page-section round trips', () => {
  const tutorialRaw = serializeCmsDocument(
    {
      id: 'edge-caching',
      locale: 'en',
      slug: 'edge-caching',
      alternateSlug: 'cache-edge',
      title: 'Edge Caching',
      description: 'Guide on Next.js caching.',
      category: 'Architecture',
      readTime: '5 min read',
      tags: ['Next.js', 'Cache'],
    },
    '## Overview\n\nUse immutable static assets.'
  );

  const tutorialResult = parseAndValidateCmsDocument(tutorialRaw, 'tutorial', {
    path: 'content/tutorials/edge-caching/en.md',
    expectedLocale: 'en',
  });
  assert.equal(tutorialResult.ok, true);
  if (tutorialResult.ok) {
    assert.equal(tutorialResult.document.frontmatter.title, 'Edge Caching');
    assert.match(tutorialResult.document.body, /Overview/);
  }

  const projectRaw = serializeCmsDocument(
    {
      id: 'vision-qa',
      locale: 'fr',
      slug: 'inspecteur-vision',
      alternateSlug: 'vision-inspector',
      title: 'Inspecteur Vision',
      subtitle: 'Pipeline temps réel',
      category: 'ai-vision',
      categoryLabel: 'IA & Vision',
      year: '2026',
      role: 'Lead AI',
      clientOrContext: 'Industrie',
      thumbnail: '/images/projects/vision.jpg',
      thumbnailAlt: 'Poste inspection caméra',
      sceneSetting: 'indoor',
      diagramId: 'vision-qa',
      summary: 'Contrôle qualité automatisé.',
      stack: ['Next.js', 'ONNX'],
      architecture: ['Service FastAPI Edge', 'Validation de schéma JSON strict'],
      metrics: [{ label: 'Latence', value: '< 45 ms' }],
      decisions: [{ title: 'ONNX local', rationale: 'Zéro latence cloud.' }],
      liveUrl: 'https://example.com/demo',
    },
    '## Contexte\n\nDétection de défauts.'
  );

  const projectResult = parseAndValidateCmsDocument(projectRaw, 'project', {
    path: 'content/projects/vision-qa/fr.md',
    expectedLocale: 'fr',
  });
  assert.equal(projectResult.ok, true);
  if (projectResult.ok && 'categoryLabel' in projectResult.document.frontmatter) {
    assert.equal(projectResult.document.frontmatter.categoryLabel, 'IA & Vision');
    assert.deepEqual(projectResult.document.frontmatter.architecture, [
      'Service FastAPI Edge',
      'Validation de schéma JSON strict',
    ]);
  }

  const sectionRaw = serializeCmsDocument(
    {
      id: 'home-hero',
      page: 'home',
      section: 'hero',
      locale: 'en',
      order: 1,
      title: 'AI & Full-Stack Engineer',
      ctaLabel: 'Explore Projects',
      ctaHref: '#projects',
      secondaryCtaLabel: 'Contact',
      secondaryCtaHref: '/#contact',
    },
    'Building deterministic web and AI systems.'
  );

  const sectionResult = parseAndValidateCmsDocument(sectionRaw, 'page-section', {
    path: 'content/pages/home/en/01-hero.md',
    expectedLocale: 'en',
  });
  assert.equal(sectionResult.ok, true);
});

test('parseAndValidateCmsDocument rejects unsafe project URLs and locale mismatch', () => {
  const badProject = serializeCmsDocument(
    {
      id: 'bad-project',
      locale: 'fr',
      slug: 'bad-project',
      alternateSlug: 'bad-project',
      title: 'Bad Project',
      subtitle: 'Sub',
      category: 'ai-studio',
      year: '2026',
      role: 'Dev',
      clientOrContext: 'Test',
      thumbnail: 'javascript:alert(1)',
      thumbnailAlt: 'Alt',
      sceneSetting: 'outdoor',
      summary: 'Summary',
      stack: ['TS'],
    },
    'Body'
  );

  const result = parseAndValidateCmsDocument(badProject, 'project', {
    expectedLocale: 'en',
  });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.some((e) => e.includes('thumbnail')));
    assert.ok(result.errors.some((e) => e.includes('expected locale')));
  }
});

test('extractMarkdownHeadings ignores fenced code blocks and deduplicates accent-safe anchors', () => {
  const md = `## Éditeur & Données
Text
\`\`\`bash
## Not a heading
\`\`\`
### Détails techniques
## Éditeur & Données`;

  const headings = extractMarkdownHeadings(md);
  assert.deepEqual(headings, [
    { id: 'editeur-donnees', text: 'Éditeur & Données', level: 2 },
    { id: 'details-techniques', text: 'Détails techniques', level: 3 },
    { id: 'editeur-donnees-2', text: 'Éditeur & Données', level: 2 },
  ]);
  assert.equal(slugifyHeading('01. Éditeur du site'), '01-editeur-du-site');
});

test('sanitizeMarkdownHref allows anchors, relative paths, https, mailto and blocks dangerous URIs', () => {
  assert.equal(sanitizeMarkdownHref('#publisher'), '#publisher');
  assert.equal(sanitizeMarkdownHref('/#contact'), '/#contact');
  assert.equal(sanitizeMarkdownHref('https://www.cnil.fr'), 'https://www.cnil.fr');
  assert.equal(sanitizeMarkdownHref('mailto:test@example.com'), 'mailto:test@example.com');

  assert.equal(sanitizeMarkdownHref('javascript:alert(1)'), '');
  assert.equal(sanitizeMarkdownHref('data:text/html,<script>'), '');
  assert.equal(sanitizeMarkdownHref('//evil.example.com'), '');
});
