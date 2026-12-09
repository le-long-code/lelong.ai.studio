import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import MarkdownTutorialView from '@/components/MarkdownTutorialView';
import {
  getMarkdownTutorialBySlug,
  getMarkdownTutorials,
} from '@/lib/content-loader';
import { getTutorialHref } from '@/lib/i18n';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getMarkdownTutorials('en').map((doc) => ({
    slug: doc.frontmatter.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getMarkdownTutorialBySlug(slug, 'en');
  if (!doc) {
    return { title: 'Tutorial Not Found' };
  }

  const enPath = getTutorialHref(doc.frontmatter.slug, 'en');
  const frPath = getTutorialHref(doc.frontmatter.alternateSlug, 'fr');

  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
    alternates: {
      canonical: enPath,
      languages: {
        en: enPath,
        fr: frPath,
        'x-default': enPath,
      },
    },
  };
}

export default async function MarkdownTutorialEnPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = getMarkdownTutorialBySlug(slug, 'en');
  if (!doc) {
    notFound();
  }

  return <MarkdownTutorialView document={doc} locale="en" />;
}
