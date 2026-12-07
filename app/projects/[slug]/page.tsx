import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectCaseStudyView from '@/components/ProjectCaseStudyView';
import { PROJECTS, getProjectBySlug } from '@/lib/portfolio';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug, 'en');

  if (!project) {
    return {
      title: 'Project Not Found',
      description: 'The requested engineering case study could not be found.',
    };
  }

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
      languages: {
        en: `/projects/${project.slug}`,
        fr: `/fr/projets/${project.slug}`,
      },
    },
    openGraph: {
      title: `${project.title} — LE Long Case Study`,
      description: project.summary,
      type: 'article',
      locale: 'en_US',
      url: `/projects/${project.slug}`,
      images: [
        {
          url: project.thumbnail,
          width: 1200,
          height: 900,
          alt: project.thumbnailAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — LE Long`,
      description: project.summary,
      images: [project.thumbnail],
    },
  };
}

export default async function ProjectCaseStudyPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug, 'en');

  if (!project) {
    notFound();
  }

  return <ProjectCaseStudyView project={project} locale="en" />;
}
