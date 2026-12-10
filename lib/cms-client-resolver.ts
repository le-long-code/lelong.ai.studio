import { checkBilingualParity, inferLocaleFromPath } from './cms-bundle';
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
import type { Locale } from './i18n';
import {
  getProjectCategories,
  getProjects,
  type ProjectItem,
} from './portfolio';

export interface CmsLoadResult {
  files: Record<string, string>;
  documents: ParsedCmsDocument[];
  errors: string[];
  parityIssues: string[];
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

export function parseCmsDocumentsFromFiles(
  files: Record<string, string>
): CmsLoadResult {
  const cleanFiles: Record<string, string> = {};
  const documents: ParsedCmsDocument[] = [];
  const errors: string[] = [];

  const sortedPaths = Object.keys(files).sort();

  for (const cmsPath of sortedPaths) {
    if (!isValidCmsPath(cmsPath)) {
      errors.push(`Invalid CMS file path: "${cmsPath}".`);
      continue;
    }

    const templateType = inferTemplateTypeFromPath(cmsPath);
    if (!templateType) {
      errors.push(`Unsupported CMS content directory for "${cmsPath}".`);
      continue;
    }

    const raw = files[cmsPath];
    cleanFiles[cmsPath] = raw;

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
    files: cleanFiles,
    documents,
    errors,
    parityIssues,
  };
}

export function resolveMarkdownTutorialsFromDocuments(
  documents: ParsedCmsDocument[],
  locale: Locale
): ParsedCmsDocument<CmsTutorialFrontmatter>[] {
  return documents
    .filter(
      (doc): doc is ParsedCmsDocument<CmsTutorialFrontmatter> =>
        doc.templateType === 'tutorial' &&
        doc.frontmatter.locale === locale &&
        (doc.frontmatter as CmsTutorialFrontmatter).published
    )
    .sort((a, b) => a.frontmatter.slug.localeCompare(b.frontmatter.slug));
}

export function resolveMarkdownTutorialBySlugFromDocuments(
  documents: ParsedCmsDocument[],
  slug: string,
  locale: Locale
): ParsedCmsDocument<CmsTutorialFrontmatter> | undefined {
  return resolveMarkdownTutorialsFromDocuments(documents, locale).find(
    (doc) => doc.frontmatter.slug === slug
  );
}

export function resolveMarkdownLegalDocumentFromDocuments(
  documents: ParsedCmsDocument[],
  id: 'legal-notice' | 'privacy',
  locale: Locale
): ParsedCmsDocument<CmsLegalFrontmatter> | undefined {
  return documents.find(
    (doc): doc is ParsedCmsDocument<CmsLegalFrontmatter> =>
      doc.templateType === 'legal' &&
      doc.frontmatter.id === id &&
      doc.frontmatter.locale === locale &&
      (doc.frontmatter as CmsLegalFrontmatter).published
  );
}

export function mapCmsProjectToMergedProject(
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

export function resolveMergedProjectsFromDocuments(
  documents: ParsedCmsDocument[],
  locale: Locale
): MergedProjectItem[] {
  const baselineList = getProjects(locale);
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

export function resolveMergedProjectBySlugFromDocuments(
  documents: ParsedCmsDocument[],
  slug: string,
  locale: Locale
): MergedProjectItem | undefined {
  return resolveMergedProjectsFromDocuments(documents, locale).find(
    (project) => project.slug === slug
  );
}

export function resolveAdjacentMergedProjectsFromDocuments(
  documents: ParsedCmsDocument[],
  slug: string,
  locale: Locale
): {
  prev: MergedProjectItem | null;
  next: MergedProjectItem | null;
} {
  const list = resolveMergedProjectsFromDocuments(documents, locale);
  const idx = list.findIndex((project) => project.slug === slug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx < list.length - 1 ? list[idx + 1] : null,
  };
}

export function resolveHomeSectionOverridesFromDocuments(
  documents: ParsedCmsDocument[],
  locale: Locale
): HomeSectionOverrides {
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
