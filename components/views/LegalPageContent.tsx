import Link from 'next/link';
import { ArrowLeft, ArrowRight, Mail, Scale, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import {
  extractMarkdownHeadings,
  type CmsLegalFrontmatter,
  type ParsedCmsDocument,
} from '@/lib/cms-schema';
import {
  getDictionary,
  getHomeHref,
  getLegalNoticeHref,
  getPrivacyHref,
  type Locale,
} from '@/lib/i18n';
import type { LegalDocument } from '@/lib/legal';
import { buildCanonicalUrl } from '@/lib/site';

interface LegalPageContentProps {
  document: LegalDocument;
  locale: Locale;
  markdownDocument?: ParsedCmsDocument<CmsLegalFrontmatter>;
}

export default function LegalPageContent({
  document,
  locale,
  markdownDocument,
}: LegalPageContentProps) {
  const dict = getDictionary(locale);
  const homeHref = getHomeHref(locale);
  const pagePath =
    document.kind === 'legal-notice'
      ? getLegalNoticeHref(locale)
      : getPrivacyHref(locale);
  const canonicalUrl = buildCanonicalUrl(pagePath);

  const displayTitle = markdownDocument?.frontmatter.title ?? document.title;
  const displayLead =
    markdownDocument?.frontmatter.description ?? document.lead;
  const displayEyebrow =
    markdownDocument?.frontmatter.eyebrow ?? document.eyebrow;
  const displayUpdated =
    markdownDocument?.frontmatter.updatedAt ?? document.lastUpdatedValue;

  const tocItems = markdownDocument
    ? extractMarkdownHeadings(markdownDocument.body)
        .filter((h) => h.level === 2)
        .map((h) => ({ id: h.id, heading: h.text }))
    : document.sections.map((s) => ({ id: s.id, heading: s.heading }));

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: displayTitle,
        description: displayLead,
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
            name: displayTitle,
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
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {displayEyebrow}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {document.lastUpdatedLabel}: {displayUpdated}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50 [text-wrap:balance]">
              {displayTitle}
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              {displayLead}
            </p>
          </header>

          <section
            aria-label={displayTitle}
            className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {document.summaryCards.map((card, index) => {
              const Icon =
                index === 0 && document.kind === 'legal-notice'
                  ? Scale
                  : ShieldCheck;
              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
                >
                  <Icon
                    className="h-5 w-5 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <h2 className="mt-3 font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {card.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </section>

          <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {markdownDocument ? (
                <MarkdownRenderer
                  content={markdownDocument.body}
                  locale={locale}
                />
              ) : (
                <div className="space-y-10">
                  {document.sections.map((section, idx) => (
                    <section
                      key={section.id}
                      id={section.id}
                      className={`scroll-mt-24 ${idx > 0 ? 'border-t border-zinc-200 pt-10 dark:border-zinc-800' : ''}`}
                    >
                      <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                        {section.heading}
                      </h2>

                      <div className="mt-4 space-y-3 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                        {section.paragraphs.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>

                      {section.bullets && section.bullets.length > 0 && (
                        <dl className="mt-5 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
                          {section.bullets.map((item) => (
                            <div key={item.label} className="px-5 py-4">
                              <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                {item.label}
                              </dt>
                              <dd className="mt-1 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                                {item.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111114]">
                <nav aria-label={document.tocTitle}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {document.tocTitle}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5">
                    {tocItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block py-1 text-xs font-medium text-zinc-600 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-blue-400"
                        >
                          {item.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="space-y-3 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <Link
                    href={document.crossLinkHref}
                    className="inline-flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700"
                  >
                    <span>{document.crossLinkLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>

                  <Link
                    href={`${homeHref}#contact`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {document.contactCtaLabel}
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
