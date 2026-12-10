'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  CmsFrontmatter,
  CmsLegalFrontmatter,
  CmsPageSectionFrontmatter,
  CmsProjectCategory,
  CmsProjectDecision,
  CmsProjectFrontmatter,
  CmsProjectMetric,
  CmsSceneSetting,
  CmsTemplateType,
  CmsTutorialFrontmatter,
} from '@/lib/cms-schema';

interface CmsFrontmatterFormProps {
  templateType: CmsTemplateType;
  frontmatter: CmsFrontmatter;
  onChange: (nextFrontmatter: CmsFrontmatter) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

const LABEL_CLASS =
  'block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5';

function splitCommaList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export default function CmsFrontmatterForm({
  templateType,
  frontmatter,
  onChange,
}: CmsFrontmatterFormProps) {
  const initialArrayText =
    templateType === 'tutorial'
      ? ((frontmatter as CmsTutorialFrontmatter).tags ?? []).join(', ')
      : templateType === 'project'
        ? ((frontmatter as CmsProjectFrontmatter).stack ?? []).join(', ')
        : '';

  const [commaInputText, setCommaInputText] = useState(initialArrayText);

  if (templateType === 'page-section') {
    const fm = frontmatter as CmsPageSectionFrontmatter;
    const updateField = <K extends keyof CmsPageSectionFrontmatter>(
      key: K,
      value: CmsPageSectionFrontmatter[K]
    ) => {
      onChange({
        ...fm,
        [key]: value || undefined,
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-zinc-200 pb-3 font-mono text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span>ID: {fm.id}</span>
          <span>·</span>
          <span>Page: {fm.page}</span>
          <span>·</span>
          <span>Section: {fm.section}</span>
          <span>·</span>
          <span className="tabular-nums">Order: {fm.order}</span>
          <span>·</span>
          <span className="uppercase">{fm.locale}</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cms-fm-eyebrow" className={LABEL_CLASS}>
              Eyebrow
            </label>
            <input
              id="cms-fm-eyebrow"
              type="text"
              value={fm.eyebrow ?? ''}
              onChange={(e) => updateField('eyebrow', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-title" className={LABEL_CLASS}>
              Heading Title
            </label>
            <input
              id="cms-fm-title"
              type="text"
              value={fm.title ?? ''}
              onChange={(e) => updateField('title', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cms-fm-subtitle" className={LABEL_CLASS}>
            Subtitle
          </label>
          <textarea
            id="cms-fm-subtitle"
            rows={2}
            value={fm.subtitle ?? ''}
            onChange={(e) => updateField('subtitle', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cms-fm-cta-label" className={LABEL_CLASS}>
              Primary CTA Label
            </label>
            <input
              id="cms-fm-cta-label"
              type="text"
              value={fm.ctaLabel ?? ''}
              onChange={(e) => updateField('ctaLabel', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-cta-href" className={LABEL_CLASS}>
              Primary CTA Href
            </label>
            <input
              id="cms-fm-cta-href"
              type="text"
              value={fm.ctaHref ?? ''}
              onChange={(e) => updateField('ctaHref', e.target.value)}
              placeholder="#projects or /tutorials"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-sec-cta-label" className={LABEL_CLASS}>
              Secondary CTA Label
            </label>
            <input
              id="cms-fm-sec-cta-label"
              type="text"
              value={fm.secondaryCtaLabel ?? ''}
              onChange={(e) => updateField('secondaryCtaLabel', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-sec-cta-href" className={LABEL_CLASS}>
              Secondary CTA Href
            </label>
            <input
              id="cms-fm-sec-cta-href"
              type="text"
              value={fm.secondaryCtaHref ?? ''}
              onChange={(e) => updateField('secondaryCtaHref', e.target.value)}
              placeholder="#contact"
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
        </div>
      </div>
    );
  }

  if (templateType === 'tutorial') {
    const fm = frontmatter as CmsTutorialFrontmatter;
    const updateField = <K extends keyof CmsTutorialFrontmatter>(
      key: K,
      value: CmsTutorialFrontmatter[K]
    ) => {
      onChange({
        ...fm,
        [key]: value,
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            ID: {fm.id} · Locale: <span className="uppercase">{fm.locale}</span>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={fm.published}
              onChange={(e) => updateField('published', e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-700"
            />
            Published
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="cms-fm-title" className={LABEL_CLASS}>
              Title
            </label>
            <input
              id="cms-fm-title"
              type="text"
              value={fm.title}
              onChange={(e) => updateField('title', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-slug" className={LABEL_CLASS}>
              Slug
            </label>
            <input
              id="cms-fm-slug"
              type="text"
              value={fm.slug}
              onChange={(e) => updateField('slug', e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-alt-slug" className={LABEL_CLASS}>
              Alternate Locale Slug
            </label>
            <input
              id="cms-fm-alt-slug"
              type="text"
              value={fm.alternateSlug}
              onChange={(e) => updateField('alternateSlug', e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-category" className={LABEL_CLASS}>
              Category
            </label>
            <input
              id="cms-fm-category"
              type="text"
              value={fm.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-readtime" className={LABEL_CLASS}>
              Read Time
            </label>
            <input
              id="cms-fm-readtime"
              type="text"
              value={fm.readTime}
              onChange={(e) => updateField('readTime', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-updated" className={LABEL_CLASS}>
              Updated At
            </label>
            <input
              id="cms-fm-updated"
              type="text"
              value={fm.updatedAt ?? ''}
              onChange={(e) => updateField('updatedAt', e.target.value || undefined)}
              placeholder="2026-12"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-tags" className={LABEL_CLASS}>
              Tags (comma-separated)
            </label>
            <input
              id="cms-fm-tags"
              type="text"
              value={commaInputText}
              onChange={(e) => {
                const rawVal = e.target.value;
                setCommaInputText(rawVal);
                updateField('tags', splitCommaList(rawVal));
              }}
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cms-fm-description" className={LABEL_CLASS}>
              Description
            </label>
            <textarea
              id="cms-fm-description"
              rows={2}
              value={fm.description}
              onChange={(e) => updateField('description', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  if (templateType === 'legal') {
    const fm = frontmatter as CmsLegalFrontmatter;
    const updateField = <K extends keyof CmsLegalFrontmatter>(
      key: K,
      value: CmsLegalFrontmatter[K]
    ) => {
      onChange({
        ...fm,
        [key]: value,
      });
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            ID: {fm.id} · Locale: <span className="uppercase">{fm.locale}</span>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={fm.published}
              onChange={(e) => updateField('published', e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-700"
            />
            Published
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cms-fm-title" className={LABEL_CLASS}>
              Title
            </label>
            <input
              id="cms-fm-title"
              type="text"
              value={fm.title}
              onChange={(e) => updateField('title', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-eyebrow" className={LABEL_CLASS}>
              Eyebrow
            </label>
            <input
              id="cms-fm-eyebrow"
              type="text"
              value={fm.eyebrow ?? ''}
              onChange={(e) => updateField('eyebrow', e.target.value || undefined)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-slug" className={LABEL_CLASS}>
              Slug
            </label>
            <input
              id="cms-fm-slug"
              type="text"
              value={fm.slug}
              onChange={(e) => updateField('slug', e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-alt-slug" className={LABEL_CLASS}>
              Alternate Locale Slug
            </label>
            <input
              id="cms-fm-alt-slug"
              type="text"
              value={fm.alternateSlug}
              onChange={(e) => updateField('alternateSlug', e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="cms-fm-updated" className={LABEL_CLASS}>
              Updated At
            </label>
            <input
              id="cms-fm-updated"
              type="text"
              value={fm.updatedAt ?? ''}
              onChange={(e) => updateField('updatedAt', e.target.value || undefined)}
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cms-fm-description" className={LABEL_CLASS}>
              Description
            </label>
            <textarea
              id="cms-fm-description"
              rows={2}
              value={fm.description}
              onChange={(e) => updateField('description', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  // templateType === 'project'
  const fm = frontmatter as CmsProjectFrontmatter;
  const updateField = <K extends keyof CmsProjectFrontmatter>(
    key: K,
    value: CmsProjectFrontmatter[K]
  ) => {
    onChange({
      ...fm,
      [key]: value,
    });
  };

  const architectureList = fm.architecture ?? [];
  const metricsList: CmsProjectMetric[] = fm.metrics ?? [];
  const decisionsList: CmsProjectDecision[] = fm.decisions ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
          ID: {fm.id} · Locale: <span className="uppercase">{fm.locale}</span>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={fm.published}
            onChange={(e) => updateField('published', e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-700"
          />
          Published
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="cms-fm-title" className={LABEL_CLASS}>
            Title
          </label>
          <input
            id="cms-fm-title"
            type="text"
            value={fm.title}
            onChange={(e) => updateField('title', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="cms-fm-subtitle" className={LABEL_CLASS}>
            Subtitle
          </label>
          <input
            id="cms-fm-subtitle"
            type="text"
            value={fm.subtitle}
            onChange={(e) => updateField('subtitle', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-slug" className={LABEL_CLASS}>
            Slug
          </label>
          <input
            id="cms-fm-slug"
            type="text"
            value={fm.slug}
            onChange={(e) => updateField('slug', e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-alt-slug" className={LABEL_CLASS}>
            Alternate Locale Slug
          </label>
          <input
            id="cms-fm-alt-slug"
            type="text"
            value={fm.alternateSlug}
            onChange={(e) => updateField('alternateSlug', e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-category" className={LABEL_CLASS}>
            Category
          </label>
          <select
            id="cms-fm-category"
            value={fm.category}
            onChange={(e) =>
              updateField('category', e.target.value as CmsProjectCategory)
            }
            className={INPUT_CLASS}
          >
            <option value="ai-studio">ai-studio</option>
            <option value="ai-vision">ai-vision</option>
            <option value="architecture">architecture</option>
            <option value="web-mobile">web-mobile</option>
          </select>
        </div>
        <div>
          <label htmlFor="cms-fm-category-label" className={LABEL_CLASS}>
            Category Display Label
          </label>
          <input
            id="cms-fm-category-label"
            type="text"
            value={fm.categoryLabel ?? ''}
            onChange={(e) =>
              updateField('categoryLabel', e.target.value || undefined)
            }
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-year" className={LABEL_CLASS}>
            Year
          </label>
          <input
            id="cms-fm-year"
            type="text"
            value={fm.year}
            onChange={(e) => updateField('year', e.target.value)}
            className={`${INPUT_CLASS} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-role" className={LABEL_CLASS}>
            Role
          </label>
          <input
            id="cms-fm-role"
            type="text"
            value={fm.role}
            onChange={(e) => updateField('role', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-client" className={LABEL_CLASS}>
            Client or Context
          </label>
          <input
            id="cms-fm-client"
            type="text"
            value={fm.clientOrContext}
            onChange={(e) => updateField('clientOrContext', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-scene" className={LABEL_CLASS}>
            Scene Setting
          </label>
          <select
            id="cms-fm-scene"
            value={fm.sceneSetting}
            onChange={(e) =>
              updateField('sceneSetting', e.target.value as CmsSceneSetting)
            }
            className={INPUT_CLASS}
          >
            <option value="indoor">indoor</option>
            <option value="outdoor">outdoor</option>
          </select>
        </div>
        <div>
          <label htmlFor="cms-fm-thumbnail" className={LABEL_CLASS}>
            Thumbnail Path / HTTPS URL
          </label>
          <input
            id="cms-fm-thumbnail"
            type="text"
            value={fm.thumbnail}
            onChange={(e) => updateField('thumbnail', e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-thumbnail-alt" className={LABEL_CLASS}>
            Thumbnail Alt Text
          </label>
          <input
            id="cms-fm-thumbnail-alt"
            type="text"
            value={fm.thumbnailAlt}
            onChange={(e) => updateField('thumbnailAlt', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-diagram-id" className={LABEL_CLASS}>
            Diagram ID (optional)
          </label>
          <input
            id="cms-fm-diagram-id"
            type="text"
            value={fm.diagramId ?? ''}
            onChange={(e) => updateField('diagramId', e.target.value || undefined)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-media-caption" className={LABEL_CLASS}>
            Media Caption (optional)
          </label>
          <input
            id="cms-fm-media-caption"
            type="text"
            value={fm.mediaCaption ?? ''}
            onChange={(e) =>
              updateField('mediaCaption', e.target.value || undefined)
            }
            className={INPUT_CLASS}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="cms-fm-summary" className={LABEL_CLASS}>
            Summary
          </label>
          <textarea
            id="cms-fm-summary"
            rows={2}
            value={fm.summary}
            onChange={(e) => updateField('summary', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="cms-fm-stack" className={LABEL_CLASS}>
            Tech Stack (comma-separated)
          </label>
          <input
            id="cms-fm-stack"
            type="text"
            value={commaInputText}
            onChange={(e) => {
              const rawVal = e.target.value;
              setCommaInputText(rawVal);
              updateField('stack', splitCommaList(rawVal));
            }}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-live-url" className={LABEL_CLASS}>
            Live URL (optional)
          </label>
          <input
            id="cms-fm-live-url"
            type="text"
            value={fm.liveUrl ?? ''}
            onChange={(e) => updateField('liveUrl', e.target.value || undefined)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
        <div>
          <label htmlFor="cms-fm-github-url" className={LABEL_CLASS}>
            GitHub URL (optional)
          </label>
          <input
            id="cms-fm-github-url"
            type="text"
            value={fm.githubUrl ?? ''}
            onChange={(e) => updateField('githubUrl', e.target.value || undefined)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
      </div>

      {/* Metrics array editor */}
      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Key Metrics
          </span>
          <button
            type="button"
            onClick={() =>
              updateField('metrics', [
                ...metricsList,
                { label: 'Metric', value: 'Value' },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add metric
          </button>
        </div>
        <div className="space-y-2">
          {metricsList.map((metric, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input
                type="text"
                aria-label={`Metric ${idx + 1} label`}
                value={metric.label}
                onChange={(e) => {
                  const next = [...metricsList];
                  next[idx] = { ...metric, label: e.target.value };
                  updateField('metrics', next);
                }}
                placeholder="Label"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                aria-label={`Metric ${idx + 1} value`}
                value={metric.value}
                onChange={(e) => {
                  const next = [...metricsList];
                  next[idx] = { ...metric, value: e.target.value };
                  updateField('metrics', next);
                }}
                placeholder="Value"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                aria-label={`Remove metric ${idx + 1}`}
                onClick={() =>
                  updateField(
                    'metrics',
                    metricsList.filter((_, itemIndex) => itemIndex !== idx)
                  )
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture bullets editor */}
      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Architecture Points
          </span>
          <button
            type="button"
            onClick={() =>
              updateField('architecture', [
                ...architectureList,
                'Architecture module description',
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add point
          </button>
        </div>
        <div className="space-y-2">
          {architectureList.map((point, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_auto] gap-2">
              <input
                type="text"
                aria-label={`Architecture point ${idx + 1}`}
                value={point}
                onChange={(e) => {
                  const next = [...architectureList];
                  next[idx] = e.target.value;
                  updateField('architecture', next);
                }}
                className={INPUT_CLASS}
              />
              <button
                type="button"
                aria-label={`Remove architecture point ${idx + 1}`}
                onClick={() =>
                  updateField(
                    'architecture',
                    architectureList.filter((_, itemIndex) => itemIndex !== idx)
                  )
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Architectural decisions editor */}
      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Engineering Decisions
          </span>
          <button
            type="button"
            onClick={() =>
              updateField('decisions', [
                ...decisionsList,
                { title: 'Decision title', rationale: 'Decision rationale' },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add decision
          </button>
        </div>
        <div className="space-y-3">
          {decisionsList.map((decision, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <input
                  type="text"
                  aria-label={`Decision ${idx + 1} title`}
                  value={decision.title}
                  onChange={(e) => {
                    const next = [...decisionsList];
                    next[idx] = { ...decision, title: e.target.value };
                    updateField('decisions', next);
                  }}
                  placeholder="Decision title"
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  aria-label={`Remove decision ${idx + 1}`}
                  onClick={() =>
                    updateField(
                      'decisions',
                      decisionsList.filter((_, itemIndex) => itemIndex !== idx)
                    )
                  }
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:border-red-300 hover:text-red-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-red-800 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <textarea
                rows={2}
                aria-label={`Decision ${idx + 1} rationale`}
                value={decision.rationale}
                onChange={(e) => {
                  const next = [...decisionsList];
                  next[idx] = { ...decision, rationale: e.target.value };
                  updateField('decisions', next);
                }}
                placeholder="Rationale"
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
