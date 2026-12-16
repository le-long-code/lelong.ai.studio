import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  GitBranch,
  MessageSquare,
} from 'lucide-react';
import CaseStudyMediaViewer from '@/components/CaseStudyMediaViewer';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import AnimatedProjectDiagram from '@/components/AnimatedProjectDiagram';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import type { MergedProjectItem } from '@/lib/cms-client-resolver';
import { extractMarkdownHeadings } from '@/lib/cms-schema';
import { getAdjacentProjects } from '@/lib/portfolio';
import {
  getDictionary,
  getHomeHref,
  getProjectHref,
  type Locale,
} from '@/lib/i18n';
import { buildCanonicalUrl } from '@/lib/site';
import { getProjectAccent } from '@/lib/theme-accents';

interface ProjectCaseStudyContentProps {
  project: MergedProjectItem;
  locale: Locale;
  prev?: MergedProjectItem | null;
  next?: MergedProjectItem | null;
  alternateHref?: string;
}

export default function ProjectCaseStudyContent({
  project,
  locale,
  prev: prevProp,
  next: nextProp,
  alternateHref,
}: ProjectCaseStudyContentProps) {
  const dict = getDictionary(locale);
  const homeHref = getHomeHref(locale);
  const fallbackAdjacent =
    prevProp === undefined && nextProp === undefined
      ? getAdjacentProjects(project.slug, locale)
      : { prev: prevProp ?? null, next: nextProp ?? null };
  const prev = fallbackAdjacent.prev;
  const next = fallbackAdjacent.next;
  const canonicalUrl = buildCanonicalUrl(getProjectHref(project.slug, locale));
  const homeCanonicalUrl = buildCanonicalUrl(homeHref);
  const accent = getProjectAccent(project.slug, project.category);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: project.title,
        description: project.summary,
        url: canonicalUrl,
        inLanguage: locale,
        author: {
          '@type': 'Person',
          name: 'LE Long',
          url: buildCanonicalUrl('/'),
        },
        publisher: {
          '@type': 'Person',
          name: 'LE Long',
          url: buildCanonicalUrl('/'),
        },
        image: buildCanonicalUrl(project.thumbnail),
        keywords: project.stack.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: locale === 'fr' ? 'Accueil' : 'Home',
            item: homeCanonicalUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: project.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  const narrativeHeadings = project.markdownBody
    ? extractMarkdownHeadings(project.markdownBody)
        .filter((heading) => heading.level === 2)
        .map((heading) => ({ id: heading.id, label: heading.text }))
    : [
        { id: 'overview', label: dict.projects.sections.overview },
        { id: 'problem', label: dict.projects.sections.problem },
      ];

  const sectionLinks = [
    ...narrativeHeadings,
    ...(project.architecture.length > 0 || project.diagramId
      ? [
          {
            id: 'architecture-overview',
            label: dict.projects.sections.architecture,
          },
        ]
      : []),
    ...(project.decisions.length > 0
      ? [{ id: 'decisions', label: dict.projects.sections.decisions }]
      : []),
    ...(project.metrics.length > 0
      ? [{ id: 'metrics', label: dict.projects.sections.metrics }]
      : []),
  ];

  const hasArchitectureSection =
    project.architecture.length > 0 || Boolean(project.diagramId);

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
          <div>
            <Link
              href={`${homeHref}#projects`}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {dict.projects.backToProjects}
            </Link>
          </div>

          <header className="mt-8 border-b border-zinc-200 pb-8 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className={`font-semibold ${accent.textClass}`}>
                {project.categoryLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{project.role}</span>
              <span aria-hidden="true">·</span>
              <span>{project.clientOrContext}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50 [text-wrap:balance]">
              {project.title}
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              {project.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.liveUrl &&
                (() => {
                  const isExternal =
                    project.liveUrl.startsWith('http://') ||
                    project.liveUrl.startsWith('https://');
                  let externalHost = '';
                  if (isExternal) {
                    try {
                      externalHost = new URL(project.liveUrl).hostname;
                    } catch {
                      externalHost = '';
                    }
                  }
                  return (
                    <a
                      href={project.liveUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      {isExternal
                        ? externalHost
                          ? `${dict.projects.visitLiveCta} (${externalHost})`
                          : dict.projects.visitLiveCta
                        : dict.projects.liveDemoCta}
                    </a>
                  );
                })()}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                >
                  <GitBranch className="h-4 w-4" aria-hidden="true" />
                  {dict.projects.githubCta}
                </a>
              )}
            </div>
          </header>

          <CaseStudyMediaViewer
            src={project.thumbnail}
            alt={project.thumbnailAlt}
            title={project.title}
            caption={project.mediaCaption}
            metaLine={`${project.categoryLabel} · ${project.year} · ${project.clientOrContext}`}
            topAccentGradientClass={accent.topAccentGradientClass}
            expandLabel={dict.projects.expandVisualLabel}
            closeLabel={dict.projects.closeLightboxLabel}
          />

          {project.metrics.length > 0 && (
            <section
              aria-label={dict.projects.resultsAria}
              className="mt-10 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]"
            >
              <div
                className={`h-[2px] w-full bg-gradient-to-r ${accent.topAccentGradientClass}`}
              />
              <div
                className={`grid grid-cols-2 gap-4 bg-gradient-to-br p-6 sm:grid-cols-4 ${accent.softWashClass}`}
              >
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-8">
              {project.markdownBody ? (
                <div id="overview" className="scroll-mt-24">
                  <MarkdownRenderer
                    content={project.markdownBody}
                    locale={locale}
                  />
                </div>
              ) : (
                <>
                  <section id="overview" className="scroll-mt-24">
                    <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {dict.projects.sections.overview}
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {project.overview}
                    </p>
                  </section>

                  <section
                    id="problem"
                    className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
                  >
                    <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {dict.projects.sections.problem}
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {project.problem}
                    </p>
                  </section>
                </>
              )}

              {hasArchitectureSection && (
                <section
                  id="architecture-overview"
                  className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
                >
                  <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {dict.projects.sections.architecture}
                  </h2>

                  <AnimatedProjectDiagram
                    slug={project.diagramId ?? project.slug}
                    locale={locale}
                  />

                  {project.architecture.length > 0 && (
                    <ul className="mt-5 space-y-3 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {project.architecture.map((point) => (
                        <li key={point} className="flex gap-3">
                          <span
                            className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${accent.bulletClass}`}
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}

              {project.decisions.length > 0 && (
                <section
                  id="decisions"
                  className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
                >
                  <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {dict.projects.sections.decisions}
                  </h2>
                  <div className="mt-5 space-y-6">
                    {project.decisions.map((decision) => (
                      <div
                        key={decision.title}
                        className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
                      >
                        <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                          {decision.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {decision.rationale}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {project.metrics.length > 0 && (
                <section
                  id="metrics"
                  className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
                >
                  <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {dict.projects.sections.metrics}
                  </h2>
                  <div className="mt-5 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="flex items-center justify-between gap-4 px-5 py-3.5"
                      >
                        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                          {metric.label}
                        </span>
                        <span className="font-mono text-sm font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
                          {metric.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111114]">
                <nav aria-label={dict.projects.onThisPage}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {dict.projects.onThisPage}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5">
                    {sectionLinks.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="block py-1 text-xs font-medium text-zinc-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
                        >
                          {section.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {dict.projects.sidebar.role}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {project.role}
                  </p>
                </div>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {dict.projects.sidebar.context}
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {project.clientOrContext}
                  </p>
                </div>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {dict.projects.sidebar.stack}
                  </h3>
                  <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    {project.stack.map((tech) => (
                      <li
                        key={tech}
                        className="py-2 font-mono text-xs font-medium text-zinc-800 dark:text-zinc-200"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <Link
                    href={`${homeHref}?topic=${encodeURIComponent(project.title)}#contact`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{dict.projects.discussSimilarCta}</span>
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          <nav
            aria-label={
              locale === 'fr' ? 'Études de cas adjacentes' : 'Adjacent case studies'
            }
            className="mt-16 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-10 sm:grid-cols-2 dark:border-zinc-800"
          >
            {prev ? (
              <Link
                href={getProjectHref(prev.slug, locale)}
                className="group rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-zinc-700"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {dict.projects.prevCaseStudy}
                </span>
                <p className="mt-1.5 font-display text-base font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                  {prev.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {next ? (
              <Link
                href={getProjectHref(next.slug, locale)}
                className="group rounded-xl border border-zinc-200 bg-white p-5 text-right transition-colors hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-zinc-700"
              >
                <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {dict.projects.nextCaseStudy}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="mt-1.5 font-display text-base font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                  {next.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </article>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
