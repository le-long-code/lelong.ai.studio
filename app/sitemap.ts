import type { MetadataRoute } from 'next';
import {
  getMarkdownTutorials,
  getMergedProjectSitemapPairs,
} from '@/lib/content-loader';
import { getTutorials } from '@/lib/tutorials';
import { buildCanonicalUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-12T00:00:00.000Z');
  const tutorials = getTutorials('en');
  const bespokeSlugs = new Set(tutorials.map((t) => t.slug));
  const markdownTutorials = getMarkdownTutorials('en').filter(
    (doc) => !bespokeSlugs.has(doc.frontmatter.slug)
  );
  const projectPairs = getMergedProjectSitemapPairs();

  const staticPairs: {
    en: string;
    fr: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
  }[] = [
    { en: '/', fr: '/fr', changeFrequency: 'weekly', priority: 1.0 },
    { en: '/ai-studio', fr: '/fr/ai-studio', changeFrequency: 'weekly', priority: 0.9 },
    { en: '/ai-studio/agenda', fr: '/fr/ai-studio/agenda', changeFrequency: 'monthly', priority: 0.85 },
    { en: '/ai-studio/linkedin-slides', fr: '/fr/ai-studio/linkedin-slides', changeFrequency: 'monthly', priority: 0.85 },
    { en: '/ai-studio/video-builder', fr: '/fr/ai-studio/video-builder', changeFrequency: 'monthly', priority: 0.85 },
    { en: '/ai-studio/tuto-video', fr: '/fr/ai-studio/tuto-video', changeFrequency: 'monthly', priority: 0.85 },
    { en: '/cv', fr: '/fr/cv', changeFrequency: 'monthly', priority: 0.9 },
    { en: '/cv-1page', fr: '/fr/cv-1page', changeFrequency: 'monthly', priority: 0.7 },
    { en: '/cv-1p2c', fr: '/fr/cv-1p2c', changeFrequency: 'monthly', priority: 0.7 },
    { en: '/cover-letter', fr: '/fr/lettre-de-motivation', changeFrequency: 'monthly', priority: 0.8 },
    { en: '/tutorials', fr: '/tutoriels', changeFrequency: 'monthly', priority: 0.8 },
    { en: '/legal-notice', fr: '/mentions-legales', changeFrequency: 'yearly', priority: 0.3 },
    { en: '/privacy', fr: '/confidentialite', changeFrequency: 'yearly', priority: 0.3 },
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const pair of staticPairs) {
    const enUrl = buildCanonicalUrl(pair.en);
    const frUrl = buildCanonicalUrl(pair.fr);

    entries.push({
      url: enUrl,
      lastModified,
      changeFrequency: pair.changeFrequency,
      priority: pair.priority,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });

    entries.push({
      url: frUrl,
      lastModified,
      changeFrequency: pair.changeFrequency,
      priority: pair.priority,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });
  }

  for (const pair of projectPairs) {
    const enUrl = buildCanonicalUrl(`/projects/${pair.enSlug}`);
    const frUrl = buildCanonicalUrl(`/fr/projets/${pair.frSlug}`);

    entries.push({
      url: enUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });

    entries.push({
      url: frUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });
  }

  for (const tutorial of tutorials) {
    const enUrl = buildCanonicalUrl(`/tutorials/${tutorial.slug}`);
    const frUrl = buildCanonicalUrl(`/tutoriels/${tutorial.slug}`);

    entries.push({
      url: enUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });

    entries.push({
      url: frUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });
  }

  for (const doc of markdownTutorials) {
    const enUrl = buildCanonicalUrl(`/tutorials/${doc.frontmatter.slug}`);
    const frUrl = buildCanonicalUrl(`/tutoriels/${doc.frontmatter.alternateSlug}`);

    entries.push({
      url: enUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });

    entries.push({
      url: frUrl,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          en: enUrl,
          fr: frUrl,
          'x-default': enUrl,
        },
      },
    });
  }

  return entries;
}
