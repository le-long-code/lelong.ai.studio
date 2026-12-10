import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import type { Locale } from './i18n';

export type CmsTemplateType = 'tutorial' | 'legal' | 'project' | 'page-section';
export type CmsProjectCategory =
  | 'ai-studio'
  | 'ai-vision'
  | 'architecture'
  | 'web-mobile';
export type CmsSceneSetting = 'indoor' | 'outdoor';

export interface CmsBaseFrontmatter {
  id: string;
  locale: Locale;
  slug: string;
  alternateSlug: string;
  title: string;
  published: boolean;
  updatedAt?: string;
}

export interface CmsTutorialFrontmatter extends CmsBaseFrontmatter {
  description: string;
  category: string;
  readTime: string;
  tags: string[];
}

export interface CmsLegalFrontmatter extends CmsBaseFrontmatter {
  description: string;
  eyebrow?: string;
}

export interface CmsProjectMetric {
  label: string;
  value: string;
}

export interface CmsProjectDecision {
  title: string;
  rationale: string;
}

export interface CmsProjectFrontmatter extends CmsBaseFrontmatter {
  subtitle: string;
  category: CmsProjectCategory;
  categoryLabel?: string;
  year: string;
  role: string;
  clientOrContext: string;
  thumbnail: string;
  thumbnailAlt: string;
  sceneSetting: CmsSceneSetting;
  diagramId?: string;
  mediaCaption?: string;
  summary: string;
  stack: string[];
  architecture?: string[];
  metrics: CmsProjectMetric[];
  decisions: CmsProjectDecision[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface CmsPageSectionFrontmatter {
  id: string;
  page: string;
  section: string;
  locale: Locale;
  order: number;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export type CmsFrontmatter =
  | CmsTutorialFrontmatter
  | CmsLegalFrontmatter
  | CmsProjectFrontmatter
  | CmsPageSectionFrontmatter;

export interface ParsedCmsDocument<T extends CmsFrontmatter = CmsFrontmatter> {
  path?: string;
  templateType: CmsTemplateType;
  frontmatter: T;
  body: string;
  raw: string;
}

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_TOP_DIRS = new Set(['tutorials', 'projects', 'legal', 'pages']);
const ALLOWED_PROJECT_CATEGORIES = new Set<CmsProjectCategory>([
  'ai-studio',
  'ai-vision',
  'architecture',
  'web-mobile',
]);
const ALLOWED_SCENE_SETTINGS = new Set<CmsSceneSetting>(['indoor', 'outdoor']);
const MAX_CMS_PATH_LENGTH = 240;

export function isValidSlug(slug: string): boolean {
  return typeof slug === 'string' && slug.length > 0 && slug.length <= 100 && SLUG_REGEX.test(slug);
}

export function isValidLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'fr';
}

export function isValidCmsPath(filePath: string): boolean {
  if (
    typeof filePath !== 'string' ||
    filePath.length === 0 ||
    filePath.length > MAX_CMS_PATH_LENGTH
  ) {
    return false;
  }

  if (
    filePath.includes('\\') ||
    filePath.includes('..') ||
    filePath.includes('//') ||
    /\s/.test(filePath)
  ) {
    return false;
  }

  if (!filePath.startsWith('content/') || !filePath.endsWith('.md')) {
    return false;
  }

  const withoutPrefix = filePath.slice('content/'.length, -'.md'.length);
  const segments = withoutPrefix.split('/');

  // Require at least: <topDir>/<slug-or-page>/<filename>.md
  if (segments.length < 3) {
    return false;
  }

  const [topDir, ...rest] = segments;
  if (!ALLOWED_TOP_DIRS.has(topDir)) {
    return false;
  }

  return rest.every((seg) => SLUG_REGEX.test(seg));
}

export function inferTemplateTypeFromPath(filePath: string): CmsTemplateType | null {
  if (!isValidCmsPath(filePath)) {
    return null;
  }
  const topDir = filePath.slice('content/'.length).split('/')[0];
  switch (topDir) {
    case 'tutorials':
      return 'tutorial';
    case 'projects':
      return 'project';
    case 'legal':
      return 'legal';
    case 'pages':
      return 'page-section';
    default:
      return null;
  }
}

export function isSafeAssetOrExternalUrl(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || /[\s\r\n\0]/.test(trimmed)) {
    return false;
  }

  // Relative app path (must not be protocol-relative '//...')
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isCmsEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  const flag = env.ENABLE_CMS?.trim().toLowerCase();
  if (flag === 'false' || flag === '0' || flag === 'off' || flag === 'no') {
    return false;
  }
  return true;
}

export function parseMarkdownSafe(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---')) {
    return { data: {}, content: raw };
  }

  const emptyMatch = normalized.match(/^---([^\n]*)\n---(?:\n([\s\S]*))?$/);
  const blockMatch = normalized.match(
    /^---([^\n]*)\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/
  );
  const match = emptyMatch ?? blockMatch;

  if (!match) {
    throw new Error('Unclosed YAML frontmatter delimiter (---).');
  }

  const langTag = match[1].trim().toLowerCase();
  if (langTag === 'js' || langTag === 'javascript' || langTag === 'coffee') {
    throw new Error('Executable frontmatter engines are disabled for security.');
  }
  if (langTag && langTag !== 'yaml' && langTag !== 'json') {
    throw new Error(`Unsupported frontmatter language "${langTag}". Use YAML.`);
  }

  const matterText = emptyMatch ? '' : (match[2] ?? '');
  const body = (emptyMatch ? match[2] : match[3]) ?? '';

  if (!matterText.trim()) {
    return { data: {}, content: body };
  }

  const parsedData =
    langTag === 'json' ? JSON.parse(matterText) : parseYaml(matterText);

  if (
    !parsedData ||
    typeof parsedData !== 'object' ||
    Array.isArray(parsedData)
  ) {
    throw new Error('Frontmatter must be a YAML key-value object.');
  }

  return {
    data: parsedData as Record<string, unknown>,
    content: body,
  };
}

function readRequiredNonEmptyString(
  data: Record<string, unknown>,
  field: string,
  errors: string[]
): string {
  const value = data[field];
  if (typeof value !== 'string' || value.trim().length === 0) {
    errors.push(`Field "${field}" must be a non-empty string.`);
    return '';
  }
  return value.trim();
}

function readOptionalString(
  data: Record<string, unknown>,
  field: string,
  errors: string[]
): string | undefined {
  const value = data[field];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    errors.push(`Field "${field}" must be a string when provided.`);
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readStringArray(
  data: Record<string, unknown>,
  field: string,
  required: boolean,
  errors: string[]
): string[] {
  const value = data[field];
  if (value === undefined) {
    if (required) {
      errors.push(`Field "${field}" must be an array of strings.`);
    }
    return [];
  }
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || item.trim() === '')) {
    errors.push(`Field "${field}" must be an array of non-empty strings.`);
    return [];
  }
  return value.map((item) => item.trim());
}

function validateBaseFields(
  data: Record<string, unknown>,
  errors: string[],
  expectedLocale?: Locale
): CmsBaseFrontmatter {
  const id = readRequiredNonEmptyString(data, 'id', errors);
  if (id && !isValidSlug(id)) {
    errors.push(`Field "id" must be lowercase kebab-case (got "${id}").`);
  }

  const localeRaw = data.locale;
  if (!isValidLocale(localeRaw)) {
    errors.push('Field "locale" must be "en" or "fr".');
  } else if (expectedLocale && localeRaw !== expectedLocale) {
    errors.push(`Field "locale" ("${localeRaw}") does not match expected locale "${expectedLocale}".`);
  }

  const slug = readRequiredNonEmptyString(data, 'slug', errors);
  if (slug && !isValidSlug(slug)) {
    errors.push(`Field "slug" must be lowercase kebab-case (got "${slug}").`);
  }

  const alternateSlug = readRequiredNonEmptyString(data, 'alternateSlug', errors);
  if (alternateSlug && !isValidSlug(alternateSlug)) {
    errors.push(`Field "alternateSlug" must be lowercase kebab-case (got "${alternateSlug}").`);
  }

  const title = readRequiredNonEmptyString(data, 'title', errors);
  const updatedAt = readOptionalString(data, 'updatedAt', errors);

  let published = true;
  if (data.published !== undefined) {
    if (typeof data.published !== 'boolean') {
      errors.push('Field "published" must be a boolean when provided.');
    } else {
      published = data.published;
    }
  }

  return {
    id,
    locale: isValidLocale(localeRaw) ? localeRaw : 'en',
    slug,
    alternateSlug,
    title,
    published,
    ...(updatedAt ? { updatedAt } : {}),
  };
}

export function validateFrontmatter(
  templateType: CmsTemplateType,
  data: Record<string, unknown>,
  options?: { expectedLocale?: Locale }
): { ok: true; frontmatter: CmsFrontmatter } | { ok: false; errors: string[] } {
  const errors: string[] = [];

  if (templateType === 'page-section') {
    const id = readRequiredNonEmptyString(data, 'id', errors);
    if (id && !isValidSlug(id)) {
      errors.push(`Field "id" must be lowercase kebab-case (got "${id}").`);
    }

    const page = readRequiredNonEmptyString(data, 'page', errors);
    if (page && !isValidSlug(page)) {
      errors.push(`Field "page" must be lowercase kebab-case (got "${page}").`);
    }

    const section = readRequiredNonEmptyString(data, 'section', errors);
    if (section && !isValidSlug(section)) {
      errors.push(`Field "section" must be lowercase kebab-case (got "${section}").`);
    }

    const localeRaw = data.locale;
    if (!isValidLocale(localeRaw)) {
      errors.push('Field "locale" must be "en" or "fr".');
    } else if (options?.expectedLocale && localeRaw !== options.expectedLocale) {
      errors.push(
        `Field "locale" ("${localeRaw}") does not match expected locale "${options.expectedLocale}".`
      );
    }

    const order = data.order;
    if (typeof order !== 'number' || !Number.isInteger(order) || order < 0) {
      errors.push('Field "order" must be a non-negative integer.');
    }

    const eyebrow = readOptionalString(data, 'eyebrow', errors);
    const title = readOptionalString(data, 'title', errors);
    const subtitle = readOptionalString(data, 'subtitle', errors);
    const ctaLabel = readOptionalString(data, 'ctaLabel', errors);
    const ctaHref = readOptionalString(data, 'ctaHref', errors);
    const secondaryCtaLabel = readOptionalString(data, 'secondaryCtaLabel', errors);
    const secondaryCtaHref = readOptionalString(data, 'secondaryCtaHref', errors);

    const isSafeCtaHref = (href: string): boolean =>
      isSafeAssetOrExternalUrl(href) || /^#[a-zA-Z0-9_-]+$/.test(href);

    if (ctaHref && !isSafeCtaHref(ctaHref)) {
      errors.push(`Field "ctaHref" must be a safe relative path, hash anchor, or https URL.`);
    }
    if (secondaryCtaHref && !isSafeCtaHref(secondaryCtaHref)) {
      errors.push(`Field "secondaryCtaHref" must be a safe relative path, hash anchor, or https URL.`);
    }

    if (errors.length > 0) {
      return { ok: false, errors };
    }

    return {
      ok: true,
      frontmatter: {
        id,
        page,
        section,
        locale: localeRaw as Locale,
        order: order as number,
        ...(eyebrow ? { eyebrow } : {}),
        ...(title ? { title } : {}),
        ...(subtitle ? { subtitle } : {}),
        ...(ctaLabel ? { ctaLabel } : {}),
        ...(ctaHref ? { ctaHref } : {}),
        ...(secondaryCtaLabel ? { secondaryCtaLabel } : {}),
        ...(secondaryCtaHref ? { secondaryCtaHref } : {}),
      },
    };
  }

  const base = validateBaseFields(data, errors, options?.expectedLocale);

  if (templateType === 'tutorial') {
    const description = readRequiredNonEmptyString(data, 'description', errors);
    const category = readRequiredNonEmptyString(data, 'category', errors);
    const readTime = readRequiredNonEmptyString(data, 'readTime', errors);
    const tags = readStringArray(data, 'tags', false, errors);

    if (errors.length > 0) {
      return { ok: false, errors };
    }

    return {
      ok: true,
      frontmatter: {
        ...base,
        description,
        category,
        readTime,
        tags,
      },
    };
  }

  if (templateType === 'legal') {
    const description = readRequiredNonEmptyString(data, 'description', errors);
    const eyebrow = readOptionalString(data, 'eyebrow', errors);

    if (errors.length > 0) {
      return { ok: false, errors };
    }

    return {
      ok: true,
      frontmatter: {
        ...base,
        description,
        ...(eyebrow ? { eyebrow } : {}),
      },
    };
  }

  // templateType === 'project'
  const subtitle = readRequiredNonEmptyString(data, 'subtitle', errors);
  const categoryRaw = readRequiredNonEmptyString(data, 'category', errors);
  if (categoryRaw && !ALLOWED_PROJECT_CATEGORIES.has(categoryRaw as CmsProjectCategory)) {
    errors.push(
      `Field "category" must be one of: ${Array.from(ALLOWED_PROJECT_CATEGORIES).join(', ')}.`
    );
  }

  const categoryLabel = readOptionalString(data, 'categoryLabel', errors);
  const year = readRequiredNonEmptyString(data, 'year', errors);
  const role = readRequiredNonEmptyString(data, 'role', errors);
  const clientOrContext = readRequiredNonEmptyString(data, 'clientOrContext', errors);
  const thumbnail = readRequiredNonEmptyString(data, 'thumbnail', errors);
  if (thumbnail && !isSafeAssetOrExternalUrl(thumbnail)) {
    errors.push('Field "thumbnail" must be a safe relative path or https URL.');
  }
  const thumbnailAlt = readRequiredNonEmptyString(data, 'thumbnailAlt', errors);

  const sceneSettingRaw = readRequiredNonEmptyString(data, 'sceneSetting', errors);
  if (sceneSettingRaw && !ALLOWED_SCENE_SETTINGS.has(sceneSettingRaw as CmsSceneSetting)) {
    errors.push('Field "sceneSetting" must be "indoor" or "outdoor".');
  }

  const diagramId = readOptionalString(data, 'diagramId', errors);
  if (diagramId && !isValidSlug(diagramId)) {
    errors.push(`Field "diagramId" must be lowercase kebab-case (got "${diagramId}").`);
  }
  const mediaCaption = readOptionalString(data, 'mediaCaption', errors);
  const summary = readRequiredNonEmptyString(data, 'summary', errors);
  const stack = readStringArray(data, 'stack', true, errors);
  const architecture =
    data.architecture !== undefined
      ? readStringArray(data, 'architecture', false, errors)
      : undefined;

  const metrics: CmsProjectMetric[] = [];
  if (data.metrics !== undefined) {
    if (!Array.isArray(data.metrics)) {
      errors.push('Field "metrics" must be an array of { label, value }.');
    } else {
      data.metrics.forEach((entry, index) => {
        if (!entry || typeof entry !== 'object') {
          errors.push(`metrics[${index}] must be an object.`);
          return;
        }
        const rec = entry as Record<string, unknown>;
        if (
          typeof rec.label !== 'string' ||
          rec.label.trim() === '' ||
          typeof rec.value !== 'string' ||
          rec.value.trim() === ''
        ) {
          errors.push(`metrics[${index}] must have non-empty "label" and "value" strings.`);
          return;
        }
        metrics.push({ label: rec.label.trim(), value: rec.value.trim() });
      });
    }
  }

  const decisions: CmsProjectDecision[] = [];
  if (data.decisions !== undefined) {
    if (!Array.isArray(data.decisions)) {
      errors.push('Field "decisions" must be an array of { title, rationale }.');
    } else {
      data.decisions.forEach((entry, index) => {
        if (!entry || typeof entry !== 'object') {
          errors.push(`decisions[${index}] must be an object.`);
          return;
        }
        const rec = entry as Record<string, unknown>;
        if (
          typeof rec.title !== 'string' ||
          rec.title.trim() === '' ||
          typeof rec.rationale !== 'string' ||
          rec.rationale.trim() === ''
        ) {
          errors.push(`decisions[${index}] must have non-empty "title" and "rationale" strings.`);
          return;
        }
        decisions.push({ title: rec.title.trim(), rationale: rec.rationale.trim() });
      });
    }
  }

  const liveUrl = readOptionalString(data, 'liveUrl', errors);
  if (liveUrl && !isSafeAssetOrExternalUrl(liveUrl)) {
    errors.push('Field "liveUrl" must be a safe relative path or https URL.');
  }

  const githubUrl = readOptionalString(data, 'githubUrl', errors);
  if (githubUrl && !isSafeAssetOrExternalUrl(githubUrl)) {
    errors.push('Field "githubUrl" must be a safe relative path or https URL.');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    frontmatter: {
      ...base,
      subtitle,
      category: categoryRaw as CmsProjectCategory,
      ...(categoryLabel ? { categoryLabel } : {}),
      year,
      role,
      clientOrContext,
      thumbnail,
      thumbnailAlt,
      sceneSetting: sceneSettingRaw as CmsSceneSetting,
      ...(diagramId ? { diagramId } : {}),
      ...(mediaCaption ? { mediaCaption } : {}),
      summary,
      stack,
      ...(architecture && architecture.length > 0 ? { architecture } : {}),
      metrics,
      decisions,
      ...(liveUrl ? { liveUrl } : {}),
      ...(githubUrl ? { githubUrl } : {}),
    },
  };
}

export function parseAndValidateCmsDocument(
  raw: string,
  templateType: CmsTemplateType,
  options?: { path?: string; expectedLocale?: Locale }
): { ok: true; document: ParsedCmsDocument } | { ok: false; errors: string[] } {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { ok: false, errors: ['Markdown document content cannot be empty.'] };
  }

  if (options?.path && !isValidCmsPath(options.path)) {
    return { ok: false, errors: [`Invalid CMS path: "${options.path}".`] };
  }

  let parsed: { data: Record<string, unknown>; content: string };
  try {
    parsed = parseMarkdownSafe(raw);
  } catch (error) {
    return {
      ok: false,
      errors: [error instanceof Error ? error.message : 'Failed to parse frontmatter.'],
    };
  }

  const validated = validateFrontmatter(templateType, parsed.data, {
    expectedLocale: options?.expectedLocale,
  });
  if (!validated.ok) {
    return validated;
  }

  return {
    ok: true,
    document: {
      ...(options?.path ? { path: options.path } : {}),
      templateType,
      frontmatter: validated.frontmatter,
      body: parsed.content.trim(),
      raw,
    },
  };
}

export function serializeCmsDocument(
  frontmatter: Record<string, unknown>,
  body: string
): string {
  const cleanedEntries = Object.entries(frontmatter).filter(
    ([, value]) => value !== undefined
  );
  const cleanedObject = Object.fromEntries(cleanedEntries);
  const yamlBlock = stringifyYaml(cleanedObject, { lineWidth: 80 }).trimEnd();
  const normalizedBody = body.trim() ? `${body.trim()}\n` : '';
  return normalizedBody
    ? `---\n${yamlBlock}\n---\n\n${normalizedBody}`
    : `---\n${yamlBlock}\n---\n`;
}

export interface MarkdownHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(input: string): string {
  const normalized = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || 'section';
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .trim();
}

export function extractMarkdownHeadings(body: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  const usedIds = new Map<string, number>();
  let inFence = false;
  let fenceChar = '';

  for (const rawLine of body.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    const fenceMatch = trimmed.match(/^(```+|~~~+)/);
    if (fenceMatch) {
      const markerChar = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = markerChar;
      } else if (markerChar === fenceChar) {
        inFence = false;
        fenceChar = '';
      }
      continue;
    }

    if (inFence) continue;

    const match = trimmed.match(/^(#{2,3})\s+(.+?)\s*#*$/);
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const text = stripInlineMarkdown(match[2]);
    if (!text) continue;

    const baseId = slugifyHeading(text);
    const seenCount = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, seenCount + 1);
    const id = seenCount === 0 ? baseId : `${baseId}-${seenCount + 1}`;

    headings.push({ id, text, level });
  }

  return headings;
}

export function sanitizeMarkdownHref(href: string): string {
  if (typeof href !== 'string') return '';
  const trimmed = href.trim();
  if (!trimmed || /[\r\n\0]/.test(trimmed)) {
    return '';
  }

  if (trimmed.startsWith('#')) {
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? '' : trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}
