import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectCaseStudyView from '@/components/ProjectCaseStudyView';
import { PROJECTS_FR, getProjectBySlug } from '@/lib/portfolio';

interface FrenchProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PROJECTS_FR.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: FrenchProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug, 'fr');

  if (!project) {
    return {
      title: 'Projet introuvable',
      description: "L'étude de cas demandée est introuvable.",
    };
  }

  return {
    title: project.title,
    description: project.summary,
    alternates: {
      canonical: `/fr/projets/${project.slug}`,
      languages: {
        en: `/projects/${project.slug}`,
        fr: `/fr/projets/${project.slug}`,
        'x-default': `/projects/${project.slug}`,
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
  const project = getProjectBySlug(slug, 'fr');

  if (!project) {
    notFound();
  }

  return <ProjectCaseStudyView project={project} locale="fr" />;
}
