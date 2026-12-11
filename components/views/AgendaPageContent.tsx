import Link from 'next/link';
import { ArrowLeft, BookOpen } from 'lucide-react';
import AgendaWorkspace from '@/components/agenda/AgendaWorkspace';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import Navbar from '@/components/Navbar';
import { getAgendaCopy } from '@/lib/agenda-copy';
import {
  getAgendaHref,
  getAiStudioHref,
  getHomeHref,
  getTutorialHref,
  type Locale,
} from '@/lib/i18n';
import { buildCanonicalUrl } from '@/lib/site';

interface AgendaPageContentProps {
  locale: Locale;
}

export default function AgendaPageContent({ locale }: AgendaPageContentProps) {
  const copy = getAgendaCopy(locale);
  const homeHref = getHomeHref(locale);
  const studioHref = getAiStudioHref(locale);
  const agendaHref = getAgendaHref(locale);
  const alternateHref = getAgendaHref(locale === 'fr' ? 'en' : 'fr');
  const tutorialSlug =
    locale === 'fr'
      ? 'agenda-webapp-ai-studio'
      : 'ai-studio-agenda-webapp';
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
        name: 'Agenda',
        item: buildCanonicalUrl(agendaHref),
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
        className="flex-1 py-10 sm:py-12 focus:outline-none"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={studioHref}
                className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {copy.backHome}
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
                  Agenda
                </span>
              </nav>
            </div>

            <Link
              href={tutorialHref}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {copy.readTutorialCta}
            </Link>
          </div>

          <header className="mt-6 mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {copy.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 [text-wrap:balance]">
              {copy.title}
            </h1>
            <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {copy.subtitle}
            </p>
          </header>

          <AgendaWorkspace locale={locale} />
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
