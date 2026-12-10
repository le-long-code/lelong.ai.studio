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

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getMergedProjects('en').map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getMergedProjectBySlug(slug, 'en');

  if (!project) {
    return {
      title: 'Project Preview',
      description: 'The requested engineering case study could not be found.',
      robots: { index: false, follow: false },
    };
  }

  const frSlug = project.alternateSlug ?? project.slug;

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
      languages: {
        en: `/projects/${project.slug}`,
        fr: `/fr/projets/${frSlug}`,
        'x-default': `/projects/${project.slug}`,
      },
    },
    openGraph: {
      title: `${project.title} — LE Long Case Study`,
      description: project.summary,
      type: 'article',
      locale: 'en_US',
      alternateLocale: ['fr_FR'],
      url: `/projects/${project.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — LE Long`,
      description: project.summary,
    },
  };
}

export default async function ProjectCaseStudyPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getMergedProjectBySlug(slug, 'en');

  if (!project) {
    if (isCmsEnabled()) {
      return <CmsDraftOnlySlugPage kind="project" locale="en" slug={slug} />;
    }
    notFound();
  }

  const { prev, next } = getAdjacentMergedProjects(project.slug, 'en');
  const alternateHref = getProjectHref(project.alternateSlug ?? project.slug, 'fr');

  return (
    <ProjectCaseStudyView
      project={project}
      locale="en"
      prev={prev}
      next={next}
      alternateHref={alternateHref}
    />
  );
}
