import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CmsDraftOnlySlugPage } from '@/components/cms/CmsLiveOverlays';
import ProjectCaseStudyView from '@/components/ProjectCaseStudyView';
import { isCmsEnabled } from '@/lib/cms-schema';
import {
  getAdjacentMergedProjects,
  getMergedProjectBySlug,
  getMergedProjects,
} from '@/lib/content-loader';
import { getProjectHref } from '@/lib/i18n';

interface FrenchProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getMergedProjects('fr').map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: FrenchProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getMergedProjectBySlug(slug, 'fr');

  if (!project) {
    return {
      title: 'Aperçu projet',
      description: "L'étude de cas demandée est introuvable.",
      robots: { index: false, follow: false },
    };
  }

  const enSlug = project.alternateSlug ?? project.slug;

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/fr/projets/${project.slug}`,
      languages: {
        en: `/projects/${enSlug}`,
        fr: `/fr/projets/${project.slug}`,
        'x-default': `/projects/${enSlug}`,
      },
    },
    openGraph: {
      title: `${project.title} — Étude de cas LE Long`,
      description: project.summary,
      type: 'article',
      locale: 'fr_FR',
      alternateLocale: ['en_US'],
      url: `/fr/projets/${project.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — LE Long`,
      description: project.summary,
    },
  };
}

export default async function FrenchProjectCaseStudyPage({ params }: FrenchProjectPageProps) {
  const { slug } = await params;
  const project = getMergedProjectBySlug(slug, 'fr');

  if (!project) {
    if (isCmsEnabled()) {
      return <CmsDraftOnlySlugPage kind="project" locale="fr" slug={slug} />;
    }
    notFound();
  }

  const { prev, next } = getAdjacentMergedProjects(project.slug, 'fr');
  const alternateHref = getProjectHref(project.alternateSlug ?? project.slug, 'en');

  return (
    <ProjectCaseStudyView
      project={project}
      locale="fr"
      prev={prev}
      next={next}
      alternateHref={alternateHref}
    />
  );
}
