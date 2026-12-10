import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Locale } from './i18n';
import {
  getProjectCategories,
  getProjects,
  type ProjectItem,
} from './portfolio';
import {
  checkBilingualParity,
  inferLocaleFromPath,
} from './cms-bundle';
import {
  inferTemplateTypeFromPath,
  isValidCmsPath,
  parseAndValidateCmsDocument,
  type CmsLegalFrontmatter,
  type CmsPageSectionFrontmatter,
  type CmsProjectFrontmatter,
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

export interface MergedProjectItem extends ProjectItem {
  id?: string;
  alternateSlug?: string;
  diagramId?: string;
  markdownBody?: string;
}

export interface HomeSectionCopy {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export interface HomeSectionOverrides {
  hero?: HomeSectionCopy;
  projectsIntro?: HomeSectionCopy;
  skillsIntro?: HomeSectionCopy;
  experienceIntro?: HomeSectionCopy;
  contactIntro?: HomeSectionCopy;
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

function mapCmsProjectToMergedProject(
  doc: ParsedCmsDocument<CmsProjectFrontmatter>,
  baseline: ProjectItem | undefined,
  locale: Locale
): MergedProjectItem {
  const fm = doc.frontmatter;
  const fallbackCategoryLabel =
    getProjectCategories(locale).find((cat) => cat.id === fm.category)?.label ??
    baseline?.categoryLabel ??
    fm.category;

  return {
    id: fm.id,
    slug: fm.slug,
    alternateSlug: fm.alternateSlug,
    title: fm.title,
    subtitle: fm.subtitle,
    category: fm.category,
    categoryLabel: fm.categoryLabel ?? fallbackCategoryLabel,
    year: fm.year,
    role: fm.role,
    clientOrContext: fm.clientOrContext,
    thumbnail: fm.thumbnail,
    thumbnailAlt: fm.thumbnailAlt,
    sceneSetting: fm.sceneSetting,
    mediaCaption: fm.mediaCaption ?? baseline?.mediaCaption ?? fm.title,
    diagramId: fm.diagramId ?? baseline?.slug ?? fm.id,
    stack: fm.stack,
    summary: fm.summary,
    overview: baseline?.overview ?? fm.summary,
    problem: baseline?.problem ?? '',
    architecture:
      fm.architecture && fm.architecture.length > 0
        ? fm.architecture
        : (baseline?.architecture ?? []),
    decisions:
      fm.decisions.length > 0 ? fm.decisions : (baseline?.decisions ?? []),
    metrics: fm.metrics.length > 0 ? fm.metrics : (baseline?.metrics ?? []),
    liveUrl: fm.liveUrl ?? baseline?.liveUrl,
    githubUrl: fm.githubUrl ?? baseline?.githubUrl,
    markdownBody: doc.body || undefined,
  };
}

export function getMergedProjects(
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): MergedProjectItem[] {
  const baselineList = getProjects(locale);
  const { documents } = loadCmsDocumentsFromDir(contentRoot);

  const localeProjectDocs = documents.filter(
    (doc): doc is ParsedCmsDocument<CmsProjectFrontmatter> =>
      doc.templateType === 'project' && doc.frontmatter.locale === locale
  );

  const byKey = new Map<string, ParsedCmsDocument<CmsProjectFrontmatter>>();
  for (const doc of localeProjectDocs) {
    byKey.set(doc.frontmatter.id, doc);
    byKey.set(doc.frontmatter.slug, doc);
  }

  const consumedDocIds = new Set<string>();
  const merged: MergedProjectItem[] = [];

  for (const base of baselineList) {
    const override = byKey.get(base.slug);
    if (override) {
      consumedDocIds.add(override.frontmatter.id);
      if (override.frontmatter.published) {
        merged.push(mapCmsProjectToMergedProject(override, base, locale));
      }
      continue;
    }

    merged.push({
      ...base,
      id: base.slug,
      alternateSlug: base.slug,
      diagramId: base.slug,
    });
  }

  const additionalDocs = localeProjectDocs
    .filter(
      (doc) =>
        doc.frontmatter.published && !consumedDocIds.has(doc.frontmatter.id)
    )
    .sort((a, b) => {
      const yearCompare = b.frontmatter.year.localeCompare(a.frontmatter.year);
      if (yearCompare !== 0) return yearCompare;
      return a.frontmatter.slug.localeCompare(b.frontmatter.slug);
    });

  for (const doc of additionalDocs) {
    merged.push(mapCmsProjectToMergedProject(doc, undefined, locale));
  }

  return merged;
}

export function getMergedProjectBySlug(
  slug: string,
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): MergedProjectItem | undefined {
  return getMergedProjects(locale, contentRoot).find(
    (project) => project.slug === slug
  );
}

export function getAdjacentMergedProjects(
  slug: string,
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): {
  prev: MergedProjectItem | null;
  next: MergedProjectItem | null;
} {
  const list = getMergedProjects(locale, contentRoot);
  const idx = list.findIndex((project) => project.slug === slug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx < list.length - 1 ? list[idx + 1] : null,
  };
}

export function getHomeSectionOverrides(
  locale: Locale,
  contentRoot: string = getDefaultContentRoot()
): HomeSectionOverrides {
  const { documents } = loadCmsDocumentsFromDir(contentRoot);
  const sections = documents
    .filter(
      (doc): doc is ParsedCmsDocument<CmsPageSectionFrontmatter> =>
        doc.templateType === 'page-section' &&
        (doc.frontmatter as CmsPageSectionFrontmatter).page === 'home' &&
        doc.frontmatter.locale === locale
    )
    .sort((a, b) => a.frontmatter.order - b.frontmatter.order);

  const overrides: HomeSectionOverrides = {};

  for (const doc of sections) {
    const fm = doc.frontmatter;
    const entry: HomeSectionCopy = {
      ...(fm.eyebrow ? { eyebrow: fm.eyebrow } : {}),
      ...(fm.title ? { title: fm.title } : {}),
      ...(fm.subtitle ? { subtitle: fm.subtitle } : {}),
      ...(doc.body ? { body: doc.body } : {}),
      ...(fm.ctaLabel ? { ctaLabel: fm.ctaLabel } : {}),
      ...(fm.ctaHref ? { ctaHref: fm.ctaHref } : {}),
      ...(fm.secondaryCtaLabel
        ? { secondaryCtaLabel: fm.secondaryCtaLabel }
        : {}),
      ...(fm.secondaryCtaHref
        ? { secondaryCtaHref: fm.secondaryCtaHref }
        : {}),
    };

    switch (fm.section) {
      case 'hero':
        overrides.hero = entry;
        break;
      case 'projects-intro':
        overrides.projectsIntro = entry;
        break;
      case 'skills-intro':
        overrides.skillsIntro = entry;
        break;
      case 'experience-intro':
        overrides.experienceIntro = entry;
        break;
      case 'contact-intro':
        overrides.contactIntro = entry;
        break;
      default:
        break;
    }
  }

  return overrides;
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
