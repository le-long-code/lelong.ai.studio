import Link from 'next/link';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Footer from '@/components/Footer';
import LinkedInSlidesWorkspace from '@/components/linkedin-slides/LinkedInSlidesWorkspace';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import Navbar from '@/components/Navbar';
import {
  getAiStudioHref,
  getHomeHref,
  getLinkedInSlidesHref,
  getTutorialHref,
  type Locale,
} from '@/lib/i18n';
import { getLinkedInSlidesCopy } from '@/lib/linkedin-slides-copy';
import { buildCanonicalUrl } from '@/lib/site';

interface LinkedInSlidesPageContentProps {
  locale: Locale;
}

export default function LinkedInSlidesPageContent({
  locale,
}: LinkedInSlidesPageContentProps) {
  const copy = getLinkedInSlidesCopy(locale);
  const homeHref = getHomeHref(locale);
  const studioHref = getAiStudioHref(locale);
  const appHref = getLinkedInSlidesHref(locale);
  const alternateHref = getLinkedInSlidesHref(locale === 'fr' ? 'en' : 'fr');
  const tutorialSlug =
    locale === 'fr'
      ? 'bonnes-pratiques-carrousel-linkedin'
      : 'linkedin-carousel-best-practices';
  const tutorialHref = getTutorialHref(tutorialSlug, locale);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: locale === 'fr' ? 'Accueil' : 'Home',
        item: buildCanonicalUrl(homeHref),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'AI Studio',
        item: buildCanonicalUrl(studioHref),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: copy.title,
        item: buildCanonicalUrl(appHref),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <LocaleHtmlLang locale={locale} />
      <Navbar locale={locale} alternateHref={alternateHref} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 py-6 sm:py-8 focus:outline-none"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={studioHref}
                className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {copy.backToStudio}
              </Link>

              <nav
                aria-label={locale === 'fr' ? 'Fil d’Ariane' : 'Breadcrumb'}
                className="hidden sm:flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400"
              >
                <Link
                  href={homeHref}
                  className="hover:text-zinc-950 dark:hover:text-zinc-100"
                >
                  {locale === 'fr' ? 'Accueil' : 'Home'}
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  href={studioHref}
                  className="hover:text-zinc-950 dark:hover:text-zinc-100"
                >
                  AI Studio
                </Link>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {copy.title}
                </span>
              </nav>
            </div>

            <Link
              href={tutorialHref}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {copy.readBestPracticesCta}
            </Link>
          </div>

          <header className="mt-4 mb-5 border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400 sm:text-sm">
              {copy.eyebrow}
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50 [text-wrap:balance]">
              {copy.title}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              {copy.subtitle}
            </p>
          </header>

          <LinkedInSlidesWorkspace locale={locale} />
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
