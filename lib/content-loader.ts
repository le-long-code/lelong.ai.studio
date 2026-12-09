import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Locale } from './i18n';
import {
  checkBilingualParity,
  inferLocaleFromPath,
} from './cms-bundle';
import {
  inferTemplateTypeFromPath,
  isValidCmsPath,
  parseAndValidateCmsDocument,
  type CmsLegalFrontmatter,
  type CmsTutorialFrontmatter,
  type ParsedCmsDocument,
} from './cms-schema';

export interface CmsLoadResult {
  files: Record<string, string>;
  documents: ParsedCmsDocument[];
  errors: string[];
  parityIssues: string[];
}

export interface CmsSnapshot extends CmsLoadResult {
  baseSnapshotHash: string;
}

export function getDefaultContentRoot(): string {
  return path.join(process.cwd(), 'content');
}

export function computeSnapshotHash(files: Record<string, string>): string {
  const hash = crypto.createHash('sha256');
  const sortedPaths = Object.keys(files).sort();

  for (const filePath of sortedPaths) {
    hash.update(filePath);
    hash.update('\0');
    hash.update(files[filePath]);
    hash.update('\n');
  }

  return hash.digest('hex');
}

export function loadCmsDocumentsFromDir(
  contentRoot: string = getDefaultContentRoot()
): CmsLoadResult {
  const files: Record<string, string> = {};
  const documents: ParsedCmsDocument[] = [];
  const errors: string[] = [];

  if (!fs.existsSync(contentRoot)) {
    return { files, documents, errors, parityIssues: [] };
  }

  const discoveredPaths: string[] = [];

  function walk(currentDir: string) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        const relativeFromContent = path
          .relative(contentRoot, fullPath)
          .split(path.sep)
          .join('/');
        discoveredPaths.push(`content/${relativeFromContent}`);
      }
    }
  }

  walk(contentRoot);
  discoveredPaths.sort();

  for (const cmsPath of discoveredPaths) {
    if (!isValidCmsPath(cmsPath)) {
      errors.push(`Invalid CMS file path: "${cmsPath}".`);
      continue;
    }

    const templateType = inferTemplateTypeFromPath(cmsPath);
    if (!templateType) {
      errors.push(`Unsupported CMS content directory for "${cmsPath}".`);
      continue;
    }

    const relativeInsideContent = cmsPath.slice('content/'.length);
    const fullPath = path.join(contentRoot, ...relativeInsideContent.split('/'));
    const raw = fs.readFileSync(fullPath, 'utf8');
    files[cmsPath] = raw;

    const parsed = parseAndValidateCmsDocument(raw, templateType, {
      path: cmsPath,
      expectedLocale: inferLocaleFromPath(cmsPath),
    });

    if (!parsed.ok) {
      errors.push(`${cmsPath}: ${parsed.errors.join(' ')}`);
      continue;
    }

    documents.push(parsed.document);
  }

  const parityIssues = checkBilingualParity(documents);

  return {
    files,
    documents,
    errors,
    parityIssues,
  };
}

export function createCmsSnapshot(
  contentRoot: string = getDefaultContentRoot()
): CmsSnapshot {
  const loaded = loadCmsDocumentsFromDir(contentRoot);
  return {
    ...loaded,
    baseSnapshotHash: computeSnapshotHash(loaded.files),
  };
}

export function getMarkdownTutorials(
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): ParsedCmsDocument<CmsTutorialFrontmatter>[] {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return documents
    .filter(
      (doc): doc is ParsedCmsDocument<CmsTutorialFrontmatter> =>
        doc.templateType === 'tutorial' &&
        doc.frontmatter.locale === locale &&
        (doc.frontmatter as CmsTutorialFrontmatter).published
    )
    .sort((a, b) => a.frontmatter.slug.localeCompare(b.frontmatter.slug));
}

export function getMarkdownTutorialBySlug(
  slug: string,
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): ParsedCmsDocument<CmsTutorialFrontmatter> | undefined {
  return getMarkdownTutorials(locale, contentRoot).find(
    (doc) => doc.frontmatter.slug === slug
  );
}

export function getMarkdownLegalDocument(
  id: 'legal-notice' | 'privacy',
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): ParsedCmsDocument<CmsLegalFrontmatter> | undefined {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return documents.find(
    (doc): doc is ParsedCmsDocument<CmsLegalFrontmatter> =>
      doc.templateType === 'legal' &&
      doc.frontmatter.id === id &&
      doc.frontmatter.locale === locale &&
      (doc.frontmatter as CmsLegalFrontmatter).published
  );
}
