import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCmsDocumentsFromFiles,
  resolveAdjacentMergedProjectsFromDocuments,
  resolveHomeSectionOverridesFromDocuments,
  resolveMarkdownLegalDocumentFromDocuments,
  resolveMarkdownTutorialBySlugFromDocuments,
  resolveMarkdownTutorialsFromDocuments,
  resolveMergedProjectBySlugFromDocuments,
  resolveMergedProjectsFromDocuments,
} from './cms-client-resolver';
import { loadCmsDocumentsFromDir } from './content-loader';
import { serializeCmsDocument } from './cms-schema';

test('parseCmsDocumentsFromFiles matches server loadCmsDocumentsFromDir output on baseline files', () => {
  const serverLoaded = loadCmsDocumentsFromDir();
  const clientLoaded = parseCmsDocumentsFromFiles(serverLoaded.files);

  assert.deepEqual(clientLoaded.errors, serverLoaded.errors);
  assert.deepEqual(clientLoaded.parityIssues, serverLoaded.parityIssues);
  assert.equal(clientLoaded.documents.length, serverLoaded.documents.length);
});

test('client resolvers resolve draft edits and uncommitted tutorial/project slugs accurately', () => {
  const baseline = loadCmsDocumentsFromDir().files;

  const customHeroEn = serializeCmsDocument(
    {
      id: 'home-hero',
      page: 'home',
      section: 'hero',
      locale: 'en',
      order: 1,
      eyebrow: 'Draft Eyebrow',
      title: 'Live Draft Hero Headline',
      subtitle: 'Live subtitle from draft preview.',
      ctaLabel: 'Explore',
      ctaHref: '#projects',
      secondaryCtaLabel: 'Contact',
      secondaryCtaHref: '#contact',
    },
    'Updated hero draft body.'
  );

  const newTutorialEn = serializeCmsDocument(
    {
      id: 'draft-guide',
      locale: 'en',
      slug: 'draft-guide',
      alternateSlug: 'guide-brouillon',
      title: 'Uncommitted Draft Guide',
      description: 'Guide created purely in browser IndexedDB.',
      category: 'Architecture',
      readTime: '6 min read',
      published: true,
    },
    '## Draft Section\n\nVisible in live preview only.'
  );

  const newTutorialFr = serializeCmsDocument(
    {
      id: 'draft-guide',
      locale: 'fr',
      slug: 'guide-brouillon',
      alternateSlug: 'draft-guide',
      title: 'Guide Brouillon Non Commité',
      description: 'Guide créé uniquement dans IndexedDB.',
      category: 'Architecture',
      readTime: '6 min de lecture',
      published: true,
    },
    '## Section Brouillon\n\nVisible en prévisualisation.'
  );

  const mergedFiles = {
    ...baseline,
    'content/pages/home/en/01-hero.md': customHeroEn,
    'content/tutorials/draft-guide/en.md': newTutorialEn,
    'content/tutorials/draft-guide/fr.md': newTutorialFr,
  };

  const parsed = parseCmsDocumentsFromFiles(mergedFiles);
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.parityIssues, []);

  const homeEn = resolveHomeSectionOverridesFromDocuments(parsed.documents, 'en');
  assert.equal(homeEn.hero?.title, 'Live Draft Hero Headline');
  assert.equal(homeEn.hero?.eyebrow, 'Draft Eyebrow');

  const tutorialsEn = resolveMarkdownTutorialsFromDocuments(parsed.documents, 'en');
  assert.ok(tutorialsEn.some((t) => t.frontmatter.slug === 'draft-guide'));

  const resolvedTutorial = resolveMarkdownTutorialBySlugFromDocuments(
    parsed.documents,
    'guide-brouillon',
    'fr'
  );
  assert.equal(resolvedTutorial?.frontmatter.title, 'Guide Brouillon Non Commité');

  const privacyEn = resolveMarkdownLegalDocumentFromDocuments(
    parsed.documents,
    'privacy',
    'en'
  );
  assert.ok(privacyEn);

  const mergedProjects = resolveMergedProjectsFromDocuments(parsed.documents, 'en');
  assert.ok(mergedProjects.length > 0);
  const firstProject = resolveMergedProjectBySlugFromDocuments(
    parsed.documents,
    mergedProjects[0].slug,
    'en'
  );
  assert.equal(firstProject?.slug, mergedProjects[0].slug);

  const adjacent = resolveAdjacentMergedProjectsFromDocuments(
    parsed.documents,
    mergedProjects[0].slug,
    'en'
  );
  assert.equal(adjacent.prev, null);
  assert.equal(adjacent.next?.slug, mergedProjects[1]?.slug ?? null);
});
