import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import {
  extractMarkdownHeadings,
  type CmsTutorialFrontmatter,
  type ParsedCmsDocument,
} from '@/lib/cms-schema';
import {
  getDictionary,
  getHomeHref,
  getTutorialHref,
  type Locale,
} from '@/lib/i18n';
import { buildCanonicalUrl } from '@/lib/site';

interface MarkdownTutorialContentProps {
  document: ParsedCmsDocument<CmsTutorialFrontmatter>;
  locale: Locale;
}

export default function MarkdownTutorialContent({
  document,
  locale,
}: MarkdownTutorialContentProps) {
  const dict = getDictionary(locale);
  const homeHref = getHomeHref(locale);
  const { frontmatter, body } = document;
  const canonicalUrl = buildCanonicalUrl(
    getTutorialHref(frontmatter.slug, locale)
  );
  const alternateLocale: Locale = locale === 'fr' ? 'en' : 'fr';
  const alternateHref = getTutorialHref(
    frontmatter.alternateSlug,
    alternateLocale
  );
  const headings = extractMarkdownHeadings(body).filter((h) => h.level === 2);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: frontmatter.title,
        description: frontmatter.description,
        url: canonicalUrl,
        inLanguage: locale,
        author: {
          '@type': 'Person',
          name: 'LE Long',
          url: buildCanonicalUrl('/'),
        },
      },
      {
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
            name: dict.tutorials.title,
            item: buildCanonicalUrl(dict.tutorials.indexPath),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: frontmatter.title,
            item: canonicalUrl,
          },
        ],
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
        className="flex-1 py-12 sm:py-16 focus:outline-none"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <article className="mx-auto max-w-5xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href={dict.tutorials.indexPath}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {dict.tutorials.backToTutorials}
            </Link>

            <Link
              href={`${homeHref}#contact`}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-blue-400 dark:hover:text-blue-300"
            >
              {dict.tutorials.backToContact}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <header className="mt-8 border-b border-zinc-200 pb-8 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {frontmatter.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{frontmatter.readTime}</span>
              {frontmatter.updatedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{frontmatter.updatedAt}</span>
                </>
              )}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50 [text-wrap:balance]">
              {frontmatter.title}
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              {frontmatter.description}
            </p>
          </header>

          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <MarkdownRenderer content={body} locale={locale} />
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111114]">
                {headings.length > 0 && (
                  <nav
                    aria-label={
                      locale === 'fr' ? 'Sur cette page' : 'On this page'
                    }
                  >
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {locale === 'fr' ? 'Sur cette page' : 'On this page'}
                    </h2>
                    <ul className="mt-2.5 space-y-1.5">
                      {headings.map((heading) => (
                        <li key={heading.id}>
                          <a
                            href={`#${heading.id}`}
                            className="block py-1 text-xs font-medium text-zinc-600 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-blue-400"
                          >
                            {heading.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}

                <div className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <BookOpen
                      className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <span>
                      {locale === 'fr' ? 'Fiche guide' : 'Guide Metadata'}
                    </span>
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-zinc-500 dark:text-zinc-400">
                        {locale === 'fr' ? 'Catégorie' : 'Category'}
                      </dt>
                      <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                        {frontmatter.category}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-zinc-500 dark:text-zinc-400">
                        {locale === 'fr' ? 'Lecture' : 'Read time'}
                      </dt>
                      <dd className="font-medium text-zinc-900 dark:text-zinc-100">
                        {frontmatter.readTime}
                      </dd>
                    </div>
                    {frontmatter.tags.length > 0 && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-zinc-500 dark:text-zinc-400">
                          {locale === 'fr' ? 'Sujets' : 'Topics'}
                        </dt>
                        <dd className="text-right font-mono text-zinc-800 dark:text-zinc-200">
                          {frontmatter.tags.join(' · ')}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <Link
                    href={dict.tutorials.indexPath}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {dict.tutorials.backToTutorials}
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </article>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
