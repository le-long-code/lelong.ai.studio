'use client';

import Link from 'next/link';
import { ArrowLeft, PenSquare } from 'lucide-react';
import { useCmsPreview } from '@/components/cms/CmsPreviewProvider';
import HomePageContent from '@/components/views/HomePageContent';
import LegalPageContent from '@/components/views/LegalPageContent';
import MarkdownTutorialContent from '@/components/views/MarkdownTutorialContent';
import ProjectCaseStudyContent from '@/components/views/ProjectCaseStudyContent';
import TutorialsIndexContent from '@/components/views/TutorialsIndexContent';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import {
  resolveAdjacentMergedProjectsFromDocuments,
  resolveHomeSectionOverridesFromDocuments,
  resolveMarkdownLegalDocumentFromDocuments,
  resolveMarkdownTutorialBySlugFromDocuments,
  resolveMarkdownTutorialsFromDocuments,
  resolveMergedProjectBySlugFromDocuments,
  resolveMergedProjectsFromDocuments,
} from '@/lib/cms-client-resolver';
import { getProjectHref, getTutorialHref, type Locale } from '@/lib/i18n';
import type { LegalDocument } from '@/lib/legal';
import { getTutorials, type TutorialSummary } from '@/lib/tutorials';

export function HomeDraftRenderer({ locale }: { locale: Locale }) {
  const { documents } = useCmsPreview();
  if (!documents) return null;

  const projects = resolveMergedProjectsFromDocuments(documents, locale);
  const sectionOverrides = resolveHomeSectionOverridesFromDocuments(
    documents,
    locale
  );

  return (
    <HomePageContent
      locale={locale}
      projects={projects}
      sectionOverrides={sectionOverrides}
    />
  );
}

export function ProjectDraftRenderer({
  locale,
  slug,
  fallback,
}: {
  locale: Locale;
  slug: string;
  fallback: React.ReactNode;
}) {
  const { documents } = useCmsPreview();
  if (!documents) return <>{fallback}</>;

  const project = resolveMergedProjectBySlugFromDocuments(
    documents,
    slug,
    locale
  );
  if (!project) return <>{fallback}</>;

  const { prev, next } = resolveAdjacentMergedProjectsFromDocuments(
    documents,
    project.slug,
    locale
  );
  const alternateLocale: Locale = locale === 'fr' ? 'en' : 'fr';
  const alternateHref = getProjectHref(
    project.alternateSlug ?? project.slug,
    alternateLocale
  );

  return (
    <ProjectCaseStudyContent
      project={project}
      locale={locale}
      prev={prev}
      next={next}
      alternateHref={alternateHref}
    />
  );
}

export function TutorialDraftRenderer({
  locale,
  slug,
  fallback,
}: {
  locale: Locale;
  slug: string;
  fallback: React.ReactNode;
}) {
  const { documents } = useCmsPreview();
  if (!documents) return <>{fallback}</>;

  const doc = resolveMarkdownTutorialBySlugFromDocuments(
    documents,
    slug,
    locale
  );
  if (!doc) return <>{fallback}</>;

  return <MarkdownTutorialContent document={doc} locale={locale} />;
}

export function LegalDraftRenderer({
  locale,
  document,
}: {
  locale: Locale;
  document: LegalDocument;
}) {
  const { documents } = useCmsPreview();
  if (!documents) return null;

  const markdownDocument = resolveMarkdownLegalDocumentFromDocuments(
    documents,
    document.kind,
    locale
  );

  return (
    <LegalPageContent
      document={document}
      locale={locale}
      markdownDocument={markdownDocument}
    />
  );
}

export function TutorialsIndexDraftRenderer({ locale }: { locale: Locale }) {
  const { documents } = useCmsPreview();
  if (!documents) return null;

  const bespokeTutorials = getTutorials(locale);
  const existingSlugs = new Set(bespokeTutorials.map((item) => item.slug));
  const markdownTutorials: TutorialSummary[] =
    resolveMarkdownTutorialsFromDocuments(documents, locale)
      .filter((doc) => !existingSlugs.has(doc.frontmatter.slug))
      .map((doc) => ({
        slug: doc.frontmatter.slug,
        category: doc.frontmatter.category,
        readTime: doc.frontmatter.readTime,
        title: doc.frontmatter.title,
        description: doc.frontmatter.description,
        updatedAt: doc.frontmatter.updatedAt ?? '',
      }));

  return (
    <TutorialsIndexContent
      locale={locale}
      tutorials={[...bespokeTutorials, ...markdownTutorials]}
    />
  );
}

export function CmsDraftOnlySlugResolver({
  kind,
  locale,
  slug,
}: {
  kind: 'tutorial' | 'project';
  locale: Locale;
  slug: string;
}) {
  const { active, documents } = useCmsPreview();

  if (active && documents) {
    if (kind === 'tutorial') {
      const doc = resolveMarkdownTutorialBySlugFromDocuments(
        documents,
        slug,
        locale
      );
      if (doc) {
        return <MarkdownTutorialContent document={doc} locale={locale} />;
      }
    } else {
      const project = resolveMergedProjectBySlugFromDocuments(
        documents,
        slug,
        locale
      );
      if (project) {
        const { prev, next } = resolveAdjacentMergedProjectsFromDocuments(
          documents,
          project.slug,
          locale
        );
        const alternateLocale: Locale = locale === 'fr' ? 'en' : 'fr';
        return (
          <ProjectCaseStudyContent
            project={project}
            locale={locale}
            prev={prev}
            next={next}
            alternateHref={getProjectHref(
              project.alternateSlug ?? project.slug,
              alternateLocale
            )}
          />
        );
      }
    }
  }

  const backHref =
    kind === 'tutorial'
      ? getTutorialHref('', locale).replace(/\/$/, '')
      : locale === 'fr'
        ? '/fr#projects'
        : '/#projects';

  return (
    <div className="flex min-h-screen flex-col">
      <LocaleHtmlLang locale={locale} />
      <Navbar locale={locale} />
      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="max-w-md rounded-xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-[#111114]">
          <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            {locale === 'fr' ? 'Contenu introuvable' : 'Content Not Found'}
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {locale === 'fr'
              ? 'Ce slug n’existe pas dans le dépôt. Si vous prévisualisez un nouveau brouillon, activez le mode Aperçu dans /cms.'
              : 'This slug does not exist in committed files. If previewing a new browser draft, enable Preview Mode in /cms.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {locale === 'fr' ? 'Retour' : 'Go Back'}
            </Link>
            <Link
              href="/cms"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <PenSquare className="h-3.5 w-3.5" aria-hidden="true" />
              Open CMS
            </Link>
          </div>
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
