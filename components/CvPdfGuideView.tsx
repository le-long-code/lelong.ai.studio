import Link from 'next/link';
import {
  ArrowLeft,
  Columns3,
  FileText,
  Mail,
  Printer,
  Type,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CopyCodeBlock from '@/components/CopyCodeBlock';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import TutorialUsefulLinks from '@/components/TutorialUsefulLinks';
import {
  getCvHref,
  getDictionary,
  getHomeHref,
  getTutorialHref,
  type Locale,
} from '@/lib/i18n';
import { getCvPdfGuide } from '@/lib/cv-pdf-guide';
import { getTutorialUsefulLinks } from '@/lib/tutorials';
import { buildCanonicalUrl } from '@/lib/site';

interface CvPdfGuideViewProps {
  locale: Locale;
}

export default function CvPdfGuideView({ locale }: CvPdfGuideViewProps) {
  const dict = getDictionary(locale);
  const guide = getCvPdfGuide(locale);
  const usefulLinks = getTutorialUsefulLinks('html-cv-to-pdf', locale);
  const homeHref = getHomeHref(locale);
  const cvHref = getCvHref(locale);
  const canonicalUrl = buildCanonicalUrl(
    getTutorialHref('html-cv-to-pdf', locale)
  );

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: guide.title,
        description: guide.lead,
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
            name: guide.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  const sectionAnchors = [
    { id: 'why-html', label: guide.sections.whyHtml.heading },
    { id: 'print-css', label: guide.sections.printCss.heading },
    { id: 'print-trigger', label: guide.sections.printTrigger.heading },
    { id: 'ats-checklist', label: guide.sections.atsChecklist.heading },
    { id: 'troubleshooting', label: guide.sections.troubleshooting.heading },
    { id: 'useful-links', label: usefulLinks.heading },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <LocaleHtmlLang locale={locale} />
      <Navbar locale={locale} />

      <main id="main-content" tabIndex={-1} className="flex-1 py-12 sm:py-16 focus:outline-none">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <article className="mx-auto max-w-5xl px-6">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href={dict.tutorials.indexPath}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {dict.tutorials.backToTutorials}
            </Link>
          </div>

          <header className="mt-8 border-b border-zinc-200 pb-8 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {guide.eyebrow}
              </span>
              {guide.tags.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-2">
                  <span aria-hidden="true">·</span>
                  <span>{tag}</span>
                </span>
              ))}
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50 [text-wrap:balance]">
              {guide.title}
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              {guide.lead}
            </p>
          </header>

          <section
            aria-label={locale === 'fr' ? 'Principes clés' : 'Key export principles'}
            className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {guide.highlights.map((card) => {
              const Icon =
                card.id === 'linear'
                  ? Columns3
                  : card.id === 'selectable'
                  ? Type
                  : Printer;

              return (
                <div
                  key={card.id}
                  className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
                >
                  <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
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
            <div className="space-y-12 lg:col-span-8">
              <section id="why-html" className="scroll-mt-24">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.whyHtml.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.whyHtml.intro}
                </p>

                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {guide.sections.whyHtml.points.map((item) => (
                    <li key={item.title} className="flex gap-3">
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
                          {item.title}
                        </strong>{' '}
                        {item.body}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section id="print-css" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.printCss.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.printCss.intro}
                </p>

                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {guide.sections.printCss.rules.map((rule) => (
                    <li key={rule.title} className="flex gap-3">
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
                          {rule.title}
                        </strong>{' '}
                        {rule.body}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  <CopyCodeBlock
                    title={guide.sections.printCss.cssTitle}
                    code={guide.sections.printCss.cssCode}
                    copyLabel={locale === 'fr' ? 'Copier' : 'Copy'}
                    copiedLabel={locale === 'fr' ? 'Copié' : 'Copied'}
                  />
                </div>
              </section>

              <section id="print-trigger" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.printTrigger.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.printTrigger.intro}
                </p>

                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {guide.sections.printTrigger.bullets.map((bullet) => (
                    <li key={bullet.title} className="flex gap-3">
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
                          {bullet.title}
                        </strong>{' '}
                        {bullet.body}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6">
                  <CopyCodeBlock
                    title={guide.sections.printTrigger.tsTitle}
                    code={guide.sections.printTrigger.tsCode}
                    copyLabel={locale === 'fr' ? 'Copier' : 'Copy'}
                    copiedLabel={locale === 'fr' ? 'Copié' : 'Copied'}
                  />
                </div>
              </section>

              <section id="ats-checklist" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.atsChecklist.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.atsChecklist.intro}
                </p>

                <ol className="mt-5 space-y-4">
                  {guide.sections.atsChecklist.steps.map((step) => (
                    <li
                      key={step.num}
                      className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
                    >
                      <span className="pt-0.5 font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                        {step.num}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {step.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section id="troubleshooting" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.troubleshooting.heading}
                </h2>

                <div className="mt-6 space-y-4">
                  {guide.sections.troubleshooting.items.map((item) => (
                    <div
                      key={item.issue}
                      className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
                    >
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {item.issue}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        <strong className="font-medium text-zinc-900 dark:text-zinc-200">
                          {guide.sections.troubleshooting.causeLabel}
                        </strong>{' '}
                        {item.cause}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        <strong className="font-medium text-blue-700 dark:text-blue-400">
                          {guide.sections.troubleshooting.fixLabel}
                        </strong>{' '}
                        {item.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <TutorialUsefulLinks section={usefulLinks} locale={locale} />
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111114]">
                <nav aria-label={dict.projects.onThisPage}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {dict.projects.onThisPage}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5">
                    {sectionAnchors.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="block py-1 text-xs font-medium text-zinc-600 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-blue-400"
                        >
                          {section.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {guide.sidebar.title}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {guide.sidebar.subtitle}
                  </p>
                </div>

                <dl className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-800/80 dark:border-zinc-800/80">
                  {guide.sidebar.specs.map((spec) => (
                    <div key={spec.parameter} className="py-3">
                      <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {spec.parameter}
                      </dt>
                      <dd className="mt-1 font-mono text-xs font-medium text-zinc-900 break-words dark:text-zinc-100">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="space-y-2.5 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <Link
                    href={cvHref}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    {guide.sidebar.cvCta}
                  </Link>
                  <Link
                    href={`${homeHref}#contact`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {guide.sidebar.contactCta}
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
