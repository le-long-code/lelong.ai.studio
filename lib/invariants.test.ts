import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  checkEnvExampleContent,
  collectSourceFiles,
  findForbiddenPublicSecretsInCode,
} from './invariants';
import {
  getTutorials,
  getTutorialUsefulLinks,
  type BespokeTutorialSlug,
} from './tutorials';
import { getMarkdownTutorials, loadCmsDocumentsFromDir } from './content-loader';

const ROOT_DIR = process.cwd();

test('.env.example documents required server secrets without NEXT_PUBLIC_ exposure', () => {
  const envExamplePath = path.join(ROOT_DIR, '.env.example');
  assert.ok(fs.existsSync(envExamplePath), '.env.example must exist');
  const content = fs.readFileSync(envExamplePath, 'utf8');
  const result = checkEnvExampleContent(content);
  assert.deepEqual(result.missingKeys, []);
  assert.deepEqual(result.forbiddenKeys, []);
  assert.equal(result.valid, true);
});

test('source files never reference forbidden NEXT_PUBLIC_ secret variables', () => {
  const files = collectSourceFiles(ROOT_DIR);
  assert.ok(files.length > 0, 'Expected source files in app/, components/, lib/');
  const violations = findForbiddenPublicSecretsInCode(files);
  assert.deepEqual(violations, []);
});

test('every tutorial slug has matching English, French, and legacy docs routes', () => {
  const enTutorials = getTutorials('en');
  const frTutorials = getTutorials('fr');
  assert.deepEqual(
    enTutorials.map((t) => t.slug),
    frTutorials.map((t) => t.slug)
  );

  for (const tutorial of enTutorials) {
    const enRoute = path.join(ROOT_DIR, 'app', 'tutorials', tutorial.slug, 'page.tsx');
    const frRoute = path.join(ROOT_DIR, 'app', 'tutoriels', tutorial.slug, 'page.tsx');
    const docsRedirect = path.join(ROOT_DIR, 'app', 'docs', tutorial.slug, 'page.tsx');

    assert.ok(fs.existsSync(enRoute), `Missing English route: ${enRoute}`);
    assert.ok(fs.existsSync(frRoute), `Missing French route: ${frRoute}`);
    assert.ok(fs.existsSync(docsRedirect), `Missing legacy docs redirect: ${docsRedirect}`);
  }
});

test('repository engineering contract and best-practices docs exist', () => {
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'AGENTS.md')));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'docs', 'GOOGLE_AI_STUDIO_BEST_PRACTICES.md')));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'docs', 'AI_STUDIO_AGENDA_APP_GUIDE.md')));
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'docs', 'HTML_CV_PDF_EXPORT.md')));
  assert.ok(
    fs.existsSync(
      path.join(ROOT_DIR, 'docs', 'LINKEDIN_SLIDES_PDF_BUILDER_AND_BEST_PRACTICES.md')
    )
  );
  assert.ok(
    fs.existsSync(
      path.join(ROOT_DIR, 'docs', 'TUTOVIDEO_BUILDER_BEST_PRACTICES.md')
    )
  );
});

test('bilingual CV, agenda, legal routes and SEO sitemap/robots routes exist', () => {
  const requiredRoutes = [
    path.join(ROOT_DIR, 'app', 'sitemap.ts'),
    path.join(ROOT_DIR, 'app', 'robots.ts'),
    path.join(ROOT_DIR, 'app', 'ai-studio', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'ai-studio', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'ai-studio', 'agenda', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'ai-studio', 'agenda', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'ai-studio', 'linkedin-slides', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'ai-studio', 'linkedin-slides', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'ai-studio', 'video-builder', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'ai-studio', 'video-builder', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'ai-studio', 'tuto-video', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'ai-studio', 'tuto-video', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'cv', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'cv', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'cv-1page', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'cv-1page', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'cv-1p2c', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'cv-1p2c', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'cover-letter', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'fr', 'lettre-de-motivation', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'legal-notice', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'mentions-legales', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'privacy', 'page.tsx'),
    path.join(ROOT_DIR, 'app', 'confidentialite', 'page.tsx'),
  ];

  for (const routeFile of requiredRoutes) {
    assert.ok(fs.existsSync(routeFile), `Missing required route: ${routeFile}`);
  }

  assert.equal(
    fs.existsSync(path.join(ROOT_DIR, 'app', 'agenda', 'page.tsx')),
    false,
    'Legacy /agenda route should remain removed'
  );
  assert.equal(
    fs.existsSync(path.join(ROOT_DIR, 'app', 'fr', 'agenda', 'page.tsx')),
    false,
    'Legacy /fr/agenda route should remain removed'
  );
});

test('Docker local and Coolify deployment configurations and health route exist without secret leaks', () => {
  const requiredDeploymentFiles = [
    path.join(ROOT_DIR, 'Dockerfile'),
    path.join(ROOT_DIR, '.dockerignore'),
    path.join(ROOT_DIR, 'docker-compose.yml'),
    path.join(ROOT_DIR, 'docker-compose.coolify.yml'),
    path.join(ROOT_DIR, 'docs', 'DOCKER_AND_COOLIFY_DEPLOYMENT.md'),
    path.join(ROOT_DIR, 'app', 'api', 'health', 'route.ts'),
  ];

  for (const filePath of requiredDeploymentFiles) {
    assert.ok(fs.existsSync(filePath), `Missing deployment file: ${filePath}`);
  }

  const dockerfile = fs.readFileSync(path.join(ROOT_DIR, 'Dockerfile'), 'utf8');
  assert.ok(dockerfile.includes('/app/content ./content'), 'Dockerfile must copy content/ for runtime CMS loader');
  assert.ok(dockerfile.includes('/app/public ./public'), 'Dockerfile must copy public/ static assets');
  assert.ok(dockerfile.includes('/api/health'), 'Dockerfile must configure /api/health HEALTHCHECK');

  const localCompose = fs.readFileSync(path.join(ROOT_DIR, 'docker-compose.yml'), 'utf8');
  assert.ok(localCompose.includes('3000:3000') || localCompose.includes(':3000'), 'Local compose must publish port 3000');

  const coolifyCompose = fs.readFileSync(path.join(ROOT_DIR, 'docker-compose.coolify.yml'), 'utf8');
  assert.ok(!/^\s*ports:/m.test(coolifyCompose), 'Coolify compose should use expose instead of host ports binding');
  assert.ok(coolifyCompose.includes('expose:'), 'Coolify compose must expose internal port 3000');
  assert.ok(coolifyCompose.includes('ENABLE_CMS: ${ENABLE_CMS:-false}'), 'Coolify compose must lock down CMS by default');
});

test('Markdown tutorials parse cleanly and include paired EN/FR Docker deployment tutorial', () => {
  const loaded = loadCmsDocumentsFromDir(path.join(ROOT_DIR, 'content'));
  assert.deepEqual(loaded.errors, []);

  const enMarkdownTutorials = getMarkdownTutorials('en');
  const frMarkdownTutorials = getMarkdownTutorials('fr');
  assert.equal(enMarkdownTutorials.length, frMarkdownTutorials.length);

  const enDocker = enMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'docker-container-deployment'
  );
  const frDocker = frMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'deploiement-conteneur-docker'
  );

  assert.ok(enDocker, 'Expected English Docker deployment tutorial');
  assert.ok(frDocker, 'Expected French Docker deployment tutorial');
  assert.equal(enDocker.frontmatter.alternateSlug, frDocker.frontmatter.slug);
  assert.equal(frDocker.frontmatter.alternateSlug, enDocker.frontmatter.slug);

  const enLinkedIn = enMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'linkedin-carousel-best-practices'
  );
  const frLinkedIn = frMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'bonnes-pratiques-carrousel-linkedin'
  );
  assert.ok(enLinkedIn, 'Expected English LinkedIn best-practices tutorial');
  assert.ok(frLinkedIn, 'Expected French LinkedIn best-practices tutorial');
  assert.equal(enLinkedIn.frontmatter.alternateSlug, frLinkedIn.frontmatter.slug);
  assert.equal(frLinkedIn.frontmatter.alternateSlug, enLinkedIn.frontmatter.slug);

  const enServant = enMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'agent-backend-servant-coolify'
  );
  const frServant = frMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'backend-agent-servant-coolify'
  );
  assert.ok(enServant, 'Expected English SERVANT & Coolify tutorial');
  assert.ok(frServant, 'Expected French SERVANT & Coolify tutorial');
  assert.equal(enServant.frontmatter.alternateSlug, frServant.frontmatter.slug);
  assert.equal(frServant.frontmatter.alternateSlug, enServant.frontmatter.slug);

  const enVideoFormats = enMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'video-formats-and-streaming'
  );
  const frVideoFormats = frMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'formats-video-et-streaming'
  );
  assert.ok(enVideoFormats, 'Expected English video formats & streaming tutorial');
  assert.ok(frVideoFormats, 'Expected French video formats & streaming tutorial');
  assert.equal(enVideoFormats.frontmatter.alternateSlug, frVideoFormats.frontmatter.slug);
  assert.equal(frVideoFormats.frontmatter.alternateSlug, enVideoFormats.frontmatter.slug);

  const enTutoHybrid = enMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'tutovideo-hybrid-tutorials'
  );
  const frTutoHybrid = frMarkdownTutorials.find(
    (doc) => doc.frontmatter.slug === 'tutovideo-tutoriels-hybrides'
  );
  assert.ok(enTutoHybrid, 'Expected English TutoVideo hybrid tutorials guide');
  assert.ok(frTutoHybrid, 'Expected French TutoVideo hybrid tutorials guide');
  assert.equal(enTutoHybrid.frontmatter.alternateSlug, frTutoHybrid.frontmatter.slug);
  assert.equal(frTutoHybrid.frontmatter.alternateSlug, enTutoHybrid.frontmatter.slug);
});

test('every bespoke and Markdown tutorial includes bilingual Useful Links with official websites, docs, and GitHub repos', () => {
  const bespokeSlugs: BespokeTutorialSlug[] = [
    'google-ai-studio-best-practices',
    'gmail-smtp',
    'html-cv-to-pdf',
  ];

  for (const slug of bespokeSlugs) {
    for (const locale of ['en', 'fr'] as const) {
      const section = getTutorialUsefulLinks(slug, locale);
      assert.ok(section.links.length >= 4, `Expected >=4 useful links for ${slug} (${locale})`);
      const categories = new Set(section.links.map((item) => item.category));
      assert.ok(categories.has('official-website'), `Missing official-website link in ${slug} (${locale})`);
      assert.ok(categories.has('official-docs'), `Missing official-docs link in ${slug} (${locale})`);
      assert.ok(categories.has('github-repo'), `Missing github-repo link in ${slug} (${locale})`);
      for (const link of section.links) {
        assert.ok(link.url.startsWith('https://'), `Non-https link in ${slug}: ${link.url}`);
      }
    }
  }

  for (const doc of getMarkdownTutorials('en')) {
    assert.ok(doc.body.includes('## Useful Links'), `Missing ## Useful Links in EN ${doc.frontmatter.slug}`);
    assert.ok(doc.body.includes('https://github.com/'), `Missing GitHub link in EN ${doc.frontmatter.slug}`);
  }

  for (const doc of getMarkdownTutorials('fr')) {
    assert.ok(doc.body.includes('## Liens utiles'), `Missing ## Liens utiles in FR ${doc.frontmatter.slug}`);
    assert.ok(doc.body.includes('https://github.com/'), `Missing GitHub link in FR ${doc.frontmatter.slug}`);
  }
});



