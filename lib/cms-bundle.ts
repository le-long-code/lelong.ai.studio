import type { Locale } from './i18n';
import {
  inferTemplateTypeFromPath,
  isValidCmsPath,
  parseAndValidateCmsDocument,
  type CmsBaseFrontmatter,
  type CmsPageSectionFrontmatter,
  type ParsedCmsDocument,
} from './cms-schema';

export const CMS_BUNDLE_SCHEMA_VERSION = 1 as const;
export const MAX_CMS_BUNDLE_BYTES = 10 * 1024 * 1024; // 10 MB safety cap

export type CmsBundleChange =
  | {
      action: 'upsert';
      path: string;
      content: string;
    }
  | {
      action: 'delete';
      path: string;
    };

export interface CmsBundleV1 {
  schemaVersion: typeof CMS_BUNDLE_SCHEMA_VERSION;
  exportedAt: string;
  baseSnapshotHash: string;
  changes: CmsBundleChange[];
}

export interface CmsDraftEntry {
  content: string;
  deleted?: boolean;
  updatedAt?: string;
}

export interface CmsBundleDiffSummary {
  created: string[];
  modified: string[];
  deleted: string[];
  warnings: string[];
}

export function inferLocaleFromPath(filePath: string): Locale | undefined {
  const normalized = filePath.toLowerCase();
  if (normalized.endsWith('/en.md') || normalized.includes('/en/')) {
    return 'en';
  }
  if (normalized.endsWith('/fr.md') || normalized.includes('/fr/')) {
    return 'fr';
  }
  return undefined;
}

export function checkBilingualParity(documents: ParsedCmsDocument[]): string[] {
  const issues: string[] = [];

  const slugRegistry = new Map<string, string>();
  const docGroups = new Map<
    string,
    { en?: ParsedCmsDocument; fr?: ParsedCmsDocument }
  >();
  const sectionGroups = new Map<
    string,
    { en?: ParsedCmsDocument; fr?: ParsedCmsDocument }
  >();

  for (const doc of documents) {
    if (doc.templateType === 'page-section') {
      const fm = doc.frontmatter as CmsPageSectionFrontmatter;
      const key = `${fm.page}:${fm.section}`;
      const existing = sectionGroups.get(key) ?? {};
      if (existing[fm.locale]) {
        issues.push(
          `Duplicate page-section for "${key}" in locale "${fm.locale}".`
        );
      } else {
        existing[fm.locale] = doc;
        sectionGroups.set(key, existing);
      }
      continue;
    }

    const fm = doc.frontmatter as CmsBaseFrontmatter;
    const slugKey = `${doc.templateType}:${fm.locale}:${fm.slug}`;
    const existingSlugOwner = slugRegistry.get(slugKey);
    if (existingSlugOwner && existingSlugOwner !== fm.id) {
      issues.push(
        `Slug collision for ${doc.templateType} (${fm.locale}): "${fm.slug}" is used by both "${existingSlugOwner}" and "${fm.id}".`
      );
    } else {
      slugRegistry.set(slugKey, fm.id);
    }

    const groupKey = `${doc.templateType}:${fm.id}`;
    const group = docGroups.get(groupKey) ?? {};
    if (group[fm.locale]) {
      issues.push(
        `Duplicate ${doc.templateType} document for id "${fm.id}" in locale "${fm.locale}".`
      );
    } else {
      group[fm.locale] = doc;
      docGroups.set(groupKey, group);
    }
  }

  for (const [groupKey, group] of docGroups.entries()) {
    if (!group.en || !group.fr) {
      const missingLocale = !group.en ? 'en' : 'fr';
      issues.push(
        `Missing "${missingLocale}" translation for ${groupKey}.`
      );
      continue;
    }

    const enFm = group.en.frontmatter as CmsBaseFrontmatter;
    const frFm = group.fr.frontmatter as CmsBaseFrontmatter;

    if (enFm.alternateSlug !== frFm.slug) {
      issues.push(
        `Alternate slug mismatch on ${groupKey} (en): expected "${frFm.slug}", got "${enFm.alternateSlug}".`
      );
    }
    if (frFm.alternateSlug !== enFm.slug) {
      issues.push(
        `Alternate slug mismatch on ${groupKey} (fr): expected "${enFm.slug}", got "${frFm.alternateSlug}".`
      );
    }
  }

  for (const [sectionKey, group] of sectionGroups.entries()) {
    if (!group.en || !group.fr) {
      const missingLocale = !group.en ? 'en' : 'fr';
      issues.push(
        `Missing "${missingLocale}" translation for page-section "${sectionKey}".`
      );
    }
  }

  return issues.sort();
}

export function buildCmsBundle(params: {
  baseSnapshotHash: string;
  baselineFiles: Record<string, string>;
  draftFiles: Record<string, CmsDraftEntry>;
  includeUnchanged?: boolean;
  exportedAt?: string;
}): CmsBundleV1 {
  const {
    baseSnapshotHash,
    baselineFiles,
    draftFiles,
    includeUnchanged = false,
    exportedAt = new Date().toISOString(),
  } = params;

  if (!baseSnapshotHash || typeof baseSnapshotHash !== 'string') {
    throw new Error('baseSnapshotHash must be a non-empty string.');
  }

  const changes: CmsBundleChange[] = [];
  const allPaths = includeUnchanged
    ? Array.from(
        new Set([...Object.keys(baselineFiles), ...Object.keys(draftFiles)])
      ).sort()
    : Object.keys(draftFiles).sort();

  for (const filePath of allPaths) {
    if (!isValidCmsPath(filePath)) {
      throw new Error(`Refusing to export invalid CMS path: "${filePath}".`);
    }

    const draft = draftFiles[filePath];
    const baselineContent = baselineFiles[filePath];

    if (!draft) {
      if (includeUnchanged && baselineContent !== undefined) {
        changes.push({
          action: 'upsert',
          path: filePath,
          content: baselineContent,
        });
      }
      continue;
    }

    if (draft.deleted) {
      if (baselineContent !== undefined) {
        changes.push({ action: 'delete', path: filePath });
      }
      continue;
    }

    if (includeUnchanged || baselineContent !== draft.content) {
      changes.push({
        action: 'upsert',
        path: filePath,
        content: draft.content,
      });
    }
  }

  return {
    schemaVersion: CMS_BUNDLE_SCHEMA_VERSION,
    exportedAt,
    baseSnapshotHash,
    changes,
  };
}

export function buildAiStudioCommitPrompt(
  bundle: CmsBundleV1,
  summary: CmsBundleDiffSummary
): string {
  const totalChanges =
    summary.created.length + summary.modified.length + summary.deleted.length;

  const lines: string[] = [
    'Apply the attached cms-bundle.json updates to the repository under content/:',
    `- Base snapshot hash: ${bundle.baseSnapshotHash}`,
    `- Exported at: ${bundle.exportedAt}`,
    `- Diff summary: ${summary.created.length} created, ${summary.modified.length} modified, ${summary.deleted.length} deleted (${totalChanges} net changes, ${bundle.changes.length} bundle entries).`,
  ];

  const changedPaths = [
    ...summary.created.map((p) => `  + [create] ${p}`),
    ...summary.modified.map((p) => `  ~ [modify] ${p}`),
    ...summary.deleted.map((p) => `  - [delete] ${p}`),
  ];

  if (changedPaths.length > 0) {
    lines.push('- Target files:');
    lines.push(...changedPaths.slice(0, 25));
    if (changedPaths.length > 25) {
      lines.push(`  ...and ${changedPaths.length - 25} more files.`);
    }
  }

  lines.push(
    'Please apply every upsert/delete under content/ exactly as specified in cms-bundle.json, preserve EN/FR parity, and run `npm run verify` before finishing.'
  );

  return lines.join('\n');
}

export function applyBundleToFiles(
  baselineFiles: Record<string, string>,
  bundle: CmsBundleV1
): Record<string, string> {
  const nextFiles: Record<string, string> = { ...baselineFiles };

  for (const change of bundle.changes) {
    if (change.action === 'delete') {
      delete nextFiles[change.path];
    } else {
      nextFiles[change.path] = change.content;
    }
  }

  return nextFiles;
}

export function summarizeCmsBundle(
  bundle: CmsBundleV1,
  baselineFiles: Record<string, string> = {}
): CmsBundleDiffSummary {
  const created: string[] = [];
  const modified: string[] = [];
  const deleted: string[] = [];

  for (const change of bundle.changes) {
    const existsInBaseline = baselineFiles[change.path] !== undefined;
    if (change.action === 'delete') {
      if (existsInBaseline) {
        deleted.push(change.path);
      }
    } else if (existsInBaseline) {
      modified.push(change.path);
    } else {
      created.push(change.path);
    }
  }

  const mergedFiles = applyBundleToFiles(baselineFiles, bundle);
  const parsedDocs: ParsedCmsDocument[] = [];
  const warnings: string[] = [];

  for (const [filePath, raw] of Object.entries(mergedFiles)) {
    const templateType = inferTemplateTypeFromPath(filePath);
    if (!templateType) continue;
    const expectedLocale = inferLocaleFromPath(filePath);
    const parsed = parseAndValidateCmsDocument(raw, templateType, {
      path: filePath,
      expectedLocale,
    });
    if (parsed.ok) {
      parsedDocs.push(parsed.document);
    } else {
      warnings.push(`${filePath}: ${parsed.errors.join(' ')}`);
    }
  }

  warnings.push(...checkBilingualParity(parsedDocs));

  return {
    created: created.sort(),
    modified: modified.sort(),
    deleted: deleted.sort(),
    warnings,
  };
}

export function parseAndValidateCmsBundle(
  rawJson: string,
  baselineFiles: Record<string, string> = {}
):
  | { ok: true; bundle: CmsBundleV1; summary: CmsBundleDiffSummary }
  | { ok: false; errors: string[] } {
  if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
    return { ok: false, errors: ['Bundle JSON input cannot be empty.'] };
  }

  if (rawJson.length > MAX_CMS_BUNDLE_BYTES) {
    return {
      ok: false,
      errors: [`Bundle exceeds maximum allowed size (${MAX_CMS_BUNDLE_BYTES} bytes).`],
    };
  }

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(rawJson);
  } catch {
    return { ok: false, errors: ['Invalid JSON syntax in CMS bundle.'] };
  }

  if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
    return { ok: false, errors: ['CMS bundle root must be a JSON object.'] };
  }

  const record = parsedRaw as Record<string, unknown>;
  const errors: string[] = [];

  if (record.schemaVersion !== CMS_BUNDLE_SCHEMA_VERSION) {
    errors.push(
      `Unsupported schemaVersion "${String(record.schemaVersion)}". Expected ${CMS_BUNDLE_SCHEMA_VERSION}.`
    );
  }

  if (
    typeof record.exportedAt !== 'string' ||
    Number.isNaN(Date.parse(record.exportedAt))
  ) {
    errors.push('Field "exportedAt" must be a valid ISO-8601 timestamp string.');
  }

  if (
    typeof record.baseSnapshotHash !== 'string' ||
    record.baseSnapshotHash.trim().length === 0
  ) {
    errors.push('Field "baseSnapshotHash" must be a non-empty string.');
  }

  if (!Array.isArray(record.changes)) {
    errors.push('Field "changes" must be an array.');
    return { ok: false, errors };
  }

  const seenPaths = new Set<string>();
  const validatedChanges: CmsBundleChange[] = [];

  record.changes.forEach((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      errors.push(`changes[${index}] must be an object.`);
      return;
    }

    const change = item as Record<string, unknown>;
    const action = change.action;
    const filePath = change.path;

    if (action !== 'upsert' && action !== 'delete') {
      errors.push(`changes[${index}].action must be "upsert" or "delete".`);
      return;
    }

    if (typeof filePath !== 'string' || !isValidCmsPath(filePath)) {
      errors.push(
        `changes[${index}].path "${String(filePath)}" is not an allowed content/*.md path.`
      );
      return;
    }

    if (seenPaths.has(filePath)) {
      errors.push(`Duplicate path "${filePath}" in bundle changes.`);
      return;
    }
    seenPaths.add(filePath);

    if (action === 'delete') {
      if (change.content !== undefined) {
        errors.push(`changes[${index}] delete action must not include "content".`);
        return;
      }
      validatedChanges.push({ action: 'delete', path: filePath });
      return;
    }

    if (typeof change.content !== 'string') {
      errors.push(`changes[${index}].content must be a Markdown string for upsert.`);
      return;
    }

    const templateType = inferTemplateTypeFromPath(filePath);
    if (!templateType) {
      errors.push(`Could not infer template type for "${filePath}".`);
      return;
    }

    const docResult = parseAndValidateCmsDocument(change.content, templateType, {
      path: filePath,
      expectedLocale: inferLocaleFromPath(filePath),
    });
    if (!docResult.ok) {
      errors.push(
        `changes[${index}] (${filePath}) invalid Markdown/frontmatter: ${docResult.errors.join(' ')}`
      );
      return;
    }

    validatedChanges.push({
      action: 'upsert',
      path: filePath,
      content: change.content,
    });
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const bundle: CmsBundleV1 = {
    schemaVersion: CMS_BUNDLE_SCHEMA_VERSION,
    exportedAt: record.exportedAt as string,
    baseSnapshotHash: (record.baseSnapshotHash as string).trim(),
    changes: validatedChanges,
  };

  return {
    ok: true,
    bundle,
    summary: summarizeCmsBundle(bundle, baselineFiles),
  };
}
