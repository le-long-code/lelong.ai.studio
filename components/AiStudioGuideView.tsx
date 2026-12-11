import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  GitBranch,
  Layers,
  Mail,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CopyCodeBlock from '@/components/CopyCodeBlock';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import TutorialUsefulLinks from '@/components/TutorialUsefulLinks';
import { getDictionary, getHomeHref, getTutorialHref, type Locale } from '@/lib/i18n';
import { getAiStudioBestPracticesGuide } from '@/lib/ai-studio-guide';
import { getTutorialUsefulLinks } from '@/lib/tutorials';
import { buildCanonicalUrl } from '@/lib/site';

interface AiStudioGuideViewProps {
  locale: Locale;
}

export default function AiStudioGuideView({ locale }: AiStudioGuideViewProps) {
  const dict = getDictionary(locale);
  const guide = getAiStudioBestPracticesGuide(locale);
  const usefulLinks = getTutorialUsefulLinks('google-ai-studio-best-practices', locale);
  const homeHref = getHomeHref(locale);
  const canonicalUrl = buildCanonicalUrl(
    getTutorialHref('google-ai-studio-best-practices', locale)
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
    { id: 'architecture', label: guide.sections.architecture.heading },
    { id: 'advisory', label: guide.sections.advisory.heading },
    { id: 'team-matrix', label: guide.sections.teamMatrix.heading },
    { id: 'agile-steps', label: guide.sections.agileSteps.heading },
    { id: 'prompt-template', label: guide.sections.promptTemplate.heading },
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
            aria-label={locale === 'fr' ? 'Principes clés' : 'Key playbook pillars'}
            className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {guide.highlights.map((card) => {
              const Icon =
                card.id === 'modular'
                  ? Layers
                  : card.id === 'roles'
                  ? Users
                  : GitBranch;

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
              <section id="architecture" className="scroll-mt-24">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.architecture.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.architecture.intro}
                </p>

                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {guide.sections.architecture.practices.map((item) => (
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

              <section id="advisory" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.advisory.heading}
                </h2>

                <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/60 p-5 sm:p-6 dark:border-blue-900/60 dark:bg-blue-950/20">
                  <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase dark:text-blue-400">
                    {guide.sections.advisory.verdictBadge}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                    {guide.sections.advisory.verdictTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                    {guide.sections.advisory.verdictSummary}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {guide.sections.advisory.whenItHelpsTitle}
                      </h3>
                    </div>
                    <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {guide.sections.advisory.whenItHelps.map((point) => (
                        <li key={point.title}>
                          <strong className="font-medium text-zinc-950 dark:text-zinc-100">
                            {point.title}
                          </strong>{' '}
                          {point.body}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                        aria-hidden="true"
                      />
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {guide.sections.advisory.pitfallsTitle}
                      </h3>
                    </div>
                    <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {guide.sections.advisory.pitfalls.map((point) => (
                        <li key={point.title}>
                          <strong className="font-medium text-zinc-950 dark:text-zinc-100">
                            {point.title}
                          </strong>{' '}
                          {point.body}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              <section id="team-matrix" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.teamMatrix.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.teamMatrix.intro}
                </p>

                <div className="mt-5 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
                  {guide.sections.teamMatrix.roles.map((item) => (
                    <div key={item.role} className="p-5">
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {item.role}
                      </h3>
                      <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {guide.sections.teamMatrix.columns.ownership}
                          </dt>
                          <dd className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                            {item.ownership}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-blue-600 dark:text-blue-400">
                            {guide.sections.teamMatrix.columns.exitCheck}
                          </dt>
                          <dd className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                            {item.exitCheck}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </section>

              <section id="agile-steps" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.agileSteps.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.agileSteps.intro}
                </p>

                <ol className="mt-5 space-y-4">
                  {guide.sections.agileSteps.steps.map((step) => (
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

              <section id="prompt-template" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.sections.promptTemplate.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.sections.promptTemplate.intro}
                </p>

                <div className="mt-5">
                  <CopyCodeBlock
                    title={guide.sections.promptTemplate.codeTitle}
                    code={guide.sections.promptTemplate.code}
                    copyLabel={locale === 'fr' ? 'Copier' : 'Copy'}
                    copiedLabel={locale === 'fr' ? 'Copié' : 'Copied'}
                  />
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
                  <a
                    href="https://formations.ai.studio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    {locale === 'fr' ? 'Bootcamps sur formations.ai.studio' : 'Bootcamps at formations.ai.studio'}
                  </a>
                  <a
                    href="https://fraise.ai.studio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 whitespace-nowrap transition-colors hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                  >
                    {locale === 'fr' ? 'Réseau F.R.A.I.S.E (fraise.ai.studio)' : 'F.R.A.I.S.E Network (fraise.ai.studio)'}
                  </a>
                  <Link
                    href={`${homeHref}#contact`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    {guide.sidebar.cta}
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
