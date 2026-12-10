'use client';

import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useCmsPreview } from '@/components/cms/CmsPreviewProvider';
import type { Locale } from '@/lib/i18n';
import type { LegalDocument } from '@/lib/legal';

const HomeDraftRenderer = dynamic(
  () =>
    import('@/components/cms/CmsDraftRenderers').then(
      (mod) => mod.HomeDraftRenderer
    ),
  { ssr: false }
);

const ProjectDraftRenderer = dynamic(
  () =>
    import('@/components/cms/CmsDraftRenderers').then(
      (mod) => mod.ProjectDraftRenderer
    ),
  { ssr: false }
);

const TutorialDraftRenderer = dynamic(
  () =>
    import('@/components/cms/CmsDraftRenderers').then(
      (mod) => mod.TutorialDraftRenderer
    ),
  { ssr: false }
);

const LegalDraftRenderer = dynamic(
  () =>
    import('@/components/cms/CmsDraftRenderers').then(
      (mod) => mod.LegalDraftRenderer
    ),
  { ssr: false }
);

const TutorialsIndexDraftRenderer = dynamic(
  () =>
    import('@/components/cms/CmsDraftRenderers').then(
      (mod) => mod.TutorialsIndexDraftRenderer
    ),
  { ssr: false }
);

export const CmsDraftOnlySlugPage = dynamic(
  () =>
    import('@/components/cms/CmsDraftRenderers').then(
      (mod) => mod.CmsDraftOnlySlugResolver
    ),
  { ssr: false }
);

export function CmsHomePreviewOverlay({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const { active, documents } = useCmsPreview();
  if (!active || !documents) return <>{children}</>;
  return <HomeDraftRenderer locale={locale} />;
}

export function CmsProjectPreviewOverlay({
  locale,
  slug,
  children,
}: {
  locale: Locale;
  slug: string;
  children: ReactNode;
}) {
  const { active, documents } = useCmsPreview();
  if (!active || !documents) return <>{children}</>;
  return (
    <ProjectDraftRenderer locale={locale} slug={slug} fallback={children} />
  );
}

export function CmsTutorialPreviewOverlay({
  locale,
  slug,
  children,
}: {
  locale: Locale;
  slug: string;
  children: ReactNode;
}) {
  const { active, documents } = useCmsPreview();
  if (!active || !documents) return <>{children}</>;
  return (
    <TutorialDraftRenderer locale={locale} slug={slug} fallback={children} />
  );
}

export function CmsLegalPreviewOverlay({
  locale,
  document,
  children,
}: {
  locale: Locale;
  document: LegalDocument;
  children: ReactNode;
}) {
  const { active, documents } = useCmsPreview();
  if (!active || !documents) return <>{children}</>;
  return <LegalDraftRenderer locale={locale} document={document} />;
}

export function CmsTutorialsIndexOverlay({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const { active, documents } = useCmsPreview();
  if (!active || !documents) return <>{children}</>;
  return <TutorialsIndexDraftRenderer locale={locale} />;
}
