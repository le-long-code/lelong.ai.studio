import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import { getDictionary, getHomeHref, getTutorialHref, type Locale } from '@/lib/i18n';
import { getMarkdownTutorials } from '@/lib/content-loader';
import { getTutorials, type TutorialSummary } from '@/lib/tutorials';
import { buildCanonicalUrl } from '@/lib/site';

interface TutorialsIndexViewProps {
  locale: Locale;
}

export default function TutorialsIndexView({ locale }: TutorialsIndexViewProps) {
  const dict = getDictionary(locale);
  const homeHref = getHomeHref(locale);
  const bespokeTutorials = getTutorials(locale);
  const existingSlugs = new Set(bespokeTutorials.map((item) => item.slug));
  const markdownTutorials: TutorialSummary[] = getMarkdownTutorials(locale)
    .filter((doc) => !existingSlugs.has(doc.frontmatter.slug))
    .map((doc) => ({
      slug: doc.frontmatter.slug,
      category: doc.frontmatter.category,
      readTime: doc.frontmatter.readTime,
      title: doc.frontmatter.title,
      description: doc.frontmatter.description,
      updatedAt: doc.frontmatter.updatedAt ?? '',
    }));
  const tutorials = [...bespokeTutorials, ...markdownTutorials];
  const canonicalUrl = buildCanonicalUrl(dict.tutorials.indexPath);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: dict.tutorials.title,
        description: dict.tutorials.description,
        url: canonicalUrl,
        inLanguage: locale,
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
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <LocaleHtmlLang locale={locale} />
      <Navbar locale={locale} />

      <main id="main-content" tabIndex={-1} className="flex-1 py-12 sm:py-16 focus:outline-none">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <div className="mx-auto max-w-5xl px-6">
          <div>
            <Link
              href={homeHref}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {dict.tutorials.backHome}
            </Link>
          </div>

          <header className="mt-8 border-b border-zinc-200 pb-8 dark:border-zinc-800">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {dict.tutorials.eyebrow}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50 [text-wrap:balance]">
              {dict.tutorials.title}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              {dict.tutorials.description}
            </p>
          </header>

          <section aria-label={dict.tutorials.title} className="mt-10 grid grid-cols-1 gap-6">
            {tutorials.map((item) => (
              <article
                key={item.slug}
                className="group rounded-xl border border-zinc-200 bg-white transition-colors duration-150 hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-zinc-700"
              >
                <Link
                  href={getTutorialHref(item.slug, locale)}
                  className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-medium text-blue-600 dark:text-blue-400">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.readTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.updatedAt}</span>
                    </div>

                    <h2 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-blue-600 sm:text-2xl dark:text-zinc-50 dark:group-hover:text-blue-400">
                      {item.title}
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                      {item.description}
                    </p>
                  </div>

                  <span className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white sm:self-center dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:group-hover:border-blue-500 dark:group-hover:bg-blue-500">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    {dict.tutorials.readGuide}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </article>
            ))}
          </section>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
