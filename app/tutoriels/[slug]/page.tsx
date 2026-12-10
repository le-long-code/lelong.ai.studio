import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CmsDraftOnlySlugPage } from '@/components/cms/CmsLiveOverlays';
import MarkdownTutorialView from '@/components/MarkdownTutorialView';
import { isCmsEnabled } from '@/lib/cms-schema';
import {
  getMarkdownTutorialBySlug,
  getMarkdownTutorials,
} from '@/lib/content-loader';
import { getTutorialHref } from '@/lib/i18n';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getMarkdownTutorials('fr').map((doc) => ({
    slug: doc.frontmatter.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getMarkdownTutorialBySlug(slug, 'fr');
  if (!doc) {
    return {
      title: 'Aperçu tutoriel',
      robots: { index: false, follow: false },
    };
  }

  const enPath = getTutorialHref(doc.frontmatter.alternateSlug, 'en');
  const frPath = getTutorialHref(doc.frontmatter.slug, 'fr');

  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
    alternates: {
      canonical: frPath,
      languages: {
        en: enPath,
        fr: frPath,
        'x-default': enPath,
      },
    },
  };
}

export default async function MarkdownTutorialFrPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = getMarkdownTutorialBySlug(slug, 'fr');
  if (!doc) {
    if (isCmsEnabled()) {
      return <CmsDraftOnlySlugPage kind="tutorial" locale="fr" slug={slug} />;
    }
    notFound();
  }

  return <MarkdownTutorialView document={doc} locale="fr" />;
}
