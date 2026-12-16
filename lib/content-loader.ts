import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Locale } from './i18n';
import {
  parseCmsDocumentsFromFiles,
  resolveAdjacentMergedProjectsFromDocuments,
  resolveHomeSectionOverridesFromDocuments,
  resolveMarkdownLegalDocumentFromDocuments,
  resolveMarkdownTutorialBySlugFromDocuments,
  resolveMarkdownTutorialsFromDocuments,
  resolveMergedProjectBySlugFromDocuments,
  resolveMergedProjectsFromDocuments,
  type CmsLoadResult,
  type HomeSectionCopy,
  type HomeSectionOverrides,
  type MergedProjectItem,
} from './cms-client-resolver';
import type {
  CmsLegalFrontmatter,
  CmsProjectFrontmatter,
  CmsTutorialFrontmatter,
  ParsedCmsDocument,
} from './cms-schema';

export type {
  CmsLoadResult,
  HomeSectionCopy,
  HomeSectionOverrides,
  MergedProjectItem,
};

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
  const rawFiles: Record<string, string> = {};

  if (!fs.existsSync(/*turbopackIgnore: true*/ contentRoot)) {
    return parseCmsDocumentsFromFiles(rawFiles);
  }

  const discoveredPaths: string[] = [];

  function walk(currentDir: string) {
    const entries = fs.readdirSync(/*turbopackIgnore: true*/ currentDir, {
      withFileTypes: true,
    });
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(/*turbopackIgnore: true*/ currentDir, entry.name);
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
    const relativeInsideContent = cmsPath.slice('content/'.length);
    const fullPath = path.join(
      /*turbopackIgnore: true*/ contentRoot,
      ...relativeInsideContent.split('/')
    );
    if (fs.existsSync(/*turbopackIgnore: true*/ fullPath)) {
      rawFiles[cmsPath] = fs.readFileSync(
        /*turbopackIgnore: true*/ fullPath,
        'utf8'
      );
    }
  }

  return parseCmsDocumentsFromFiles(rawFiles);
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
  return resolveMarkdownTutorialsFromDocuments(documents, locale);
}

export function getMarkdownTutorialBySlug(
  slug: string,
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): ParsedCmsDocument<CmsTutorialFrontmatter> | undefined {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return resolveMarkdownTutorialBySlugFromDocuments(documents, slug, locale);
}

export function getMarkdownLegalDocument(
  id: 'legal-notice' | 'privacy',
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): ParsedCmsDocument<CmsLegalFrontmatter> | undefined {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return resolveMarkdownLegalDocumentFromDocuments(documents, id, locale);
}

export function getMarkdownProjects(
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): ParsedCmsDocument<CmsProjectFrontmatter>[] {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return documents
    .filter(
      (doc): doc is ParsedCmsDocument<CmsProjectFrontmatter> =>
        doc.templateType === 'project' &&
        doc.frontmatter.locale === locale &&
        (doc.frontmatter as CmsProjectFrontmatter).published
    )
    .sort((a, b) => a.frontmatter.slug.localeCompare(b.frontmatter.slug));
}

export function getMergedProjects(
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): MergedProjectItem[] {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return resolveMergedProjectsFromDocuments(documents, locale);
}

export function getMergedProjectBySlug(
  slug: string,
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): MergedProjectItem | undefined {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return resolveMergedProjectBySlugFromDocuments(documents, slug, locale);
}

export function getAdjacentMergedProjects(
  slug: string,
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): {
  prev: MergedProjectItem | null;
  next: MergedProjectItem | null;
} {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return resolveAdjacentMergedProjectsFromDocuments(documents, slug, locale);
}

export function getHomeSectionOverrides(
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): HomeSectionOverrides {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  return resolveHomeSectionOverridesFromDocuments(documents, locale);
}

export function getMergedProjectSitemapPairs(
  contentRoot: string = getDefaultContentRoot()
): { enSlug: string; frSlug: string }[] {
  const enProjects = getMergedProjects('en', contentRoot);
  const frProjects = getMergedProjects('fr', contentRoot);
  const frBySlug = new Set(frProjects.map((project) => project.slug));

  return enProjects.map((project) => {
    const candidateFr = project.alternateSlug ?? project.slug;
    const frSlug = frBySlug.has(candidateFr) ? candidateFr : project.slug;
    return {
      enSlug: project.slug,
      frSlug,
    };
  });
}
