import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  checkEnvExampleContent,
  collectSourceFiles,
  findForbiddenPublicSecretsInCode,
} from './invariants';
import { getTutorials } from './tutorials';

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
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'docs', 'HTML_CV_PDF_EXPORT.md')));
});

test('bilingual CV, legal routes and SEO sitemap/robots routes exist', () => {
  const requiredRoutes = [
    path.join(ROOT_DIR, 'app', 'sitemap.ts'),
    path.join(ROOT_DIR, 'app', 'robots.ts'),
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
});
