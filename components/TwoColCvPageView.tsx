import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import CvPrintActions from '@/components/CvPrintActions';
import CvPrintEmail from '@/components/CvPrintEmail';
import CvBenchmarkNav from '@/components/CvBenchmarkNav';
import { getTwoColCvDocument } from '@/lib/cv';
import {
  getHomeHref,
  getTutorialHref,
  getTwoColCvHref,
  type Locale,
} from '@/lib/i18n';
import { buildCanonicalUrl } from '@/lib/site';

interface TwoColCvPageViewProps {
  locale: Locale;
}

export default function TwoColCvPageView({ locale }: TwoColCvPageViewProps) {
  const cv = getTwoColCvDocument(locale);
  const homeHref = getHomeHref(locale);
  const twoColPath = getTwoColCvHref(locale);
  const canonicalUrl = buildCanonicalUrl(twoColPath);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        name: `${cv.name} — ${cv.headline}`,
        description: cv.summary,
        url: canonicalUrl,
        inLanguage: locale,
        mainEntity: {
          '@type': 'Person',
          name: cv.name,
          jobTitle: cv.headline,
          url: cv.websiteUrl,
          sameAs: [cv.linkedinUrl, cv.githubUrl],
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
            name: locale === 'fr' ? 'CV 1 Page · 2 Colonnes' : '1-Page · 2-Column CV',
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col print:block print:min-h-0 print:bg-white">
      <LocaleHtmlLang locale={locale} />
      <Navbar locale={locale} />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 py-10 sm:py-14 focus:outline-none print:py-0"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <div className="mx-auto max-w-5xl px-6 print:max-w-none print:px-0">
          <div className="mb-8 space-y-5 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={homeHref}
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 whitespace-nowrap transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {cv.backToPortfolioLabel}
                </Link>

                <CvBenchmarkNav locale={locale} activeEdition="compact-2col" />
              </div>

              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {cv.eyebrow}
              </p>
            </div>

            <CvPrintActions
              locale={locale}
              printFilenameTitle={cv.printFilenameTitle}
              printPdfButtonLabel={cv.printPdfButtonLabel}
              atsTipsToggleLabel={cv.atsTipsToggleLabel}
              atsTipsHeading={cv.atsTipsHeading}
              atsTipsIntro={cv.atsTipsIntro}
              atsTips={cv.atsTips}
              guideHref={getTutorialHref('html-cv-to-pdf', locale)}
              guideLinkLabel={
                locale === 'fr'
                  ? 'Lire le guide complet : Exporter un CV HTML en PDF compatible ATS'
                  : 'Read the full guide: Exporting an HTML CV to an ATS-Compatible PDF'
              }
            />
          </div>

          <article
            id="cv-2col-printable"
            aria-label={`2-Column 1-Page Curriculum Vitae — ${cv.name}`}
            className="cv-ats-sheet cv-2col-sheet overflow-hidden rounded-xl border border-zinc-200 border-t-4 border-t-blue-600 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:border-t-cyan-400 dark:bg-[#111114] print:rounded-none print:border-t-[3px] print:border-t-blue-700"
          >
            {/* Full-width Executive Header */}
            <header className="border-b border-zinc-200 pb-4 dark:border-zinc-800 print:border-zinc-300 print:pb-2.5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h1 className="font-display text-2xl font-bold uppercase tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50 print:text-[18pt] print:leading-tight print:text-zinc-950">
                  {cv.name}
                </h1>
                <span className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-[8.6pt] print:text-zinc-700">
                  {cv.locationLine}
                </span>
              </div>

              <p className="mt-1 text-sm font-semibold text-blue-700 sm:text-base dark:text-cyan-400 print:mt-0.5 print:text-[10.2pt] print:leading-snug print:text-blue-800">
                {cv.headline}
              </p>

              <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-700 dark:text-zinc-300 print:mt-1.5 print:gap-x-3 print:gap-y-0.5 print:text-[8.5pt] print:text-zinc-800">
                <CvPrintEmail label={locale === 'fr' ? 'E-mail' : 'Email'} />
                <span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                    {locale === 'fr' ? 'Site :' : 'Web:'}{' '}
                  </span>
                  <a
                    href={cv.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                  >
                    {cv.websiteUrl}
                  </a>
                </span>
                <span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                    {locale === 'fr' ? 'LinkedIn :' : 'LinkedIn:'}{' '}
                  </span>
                  <a
                    href={cv.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                  >
                    {cv.linkedinUrl}
                  </a>
                </span>
                <span>
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                    {locale === 'fr' ? 'GitHub :' : 'GitHub:'}{' '}
                  </span>
                  <a
                    href={cv.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                  >
                    {cv.githubUrl}
                  </a>
                </span>
              </dl>
            </header>

            {/* 2-Column Human-First Body */}
            <div className="cv-2col-grid mt-5 grid grid-cols-1 gap-6 md:grid-cols-[33%_1fr] print:mt-3">
              {/* Left Sidebar Rail */}
              <aside
                aria-label={locale === 'fr' ? 'Synthèse et compétences' : 'Key metrics and skills'}
                className="cv-2col-rail space-y-4 rounded-lg border border-zinc-200/80 bg-zinc-50/90 p-4 dark:border-zinc-800 dark:bg-zinc-900/60 print:space-y-2.5 print:rounded-md print:border-zinc-200 print:bg-slate-50 print:p-2.5"
              >
                {/* Key Proof 2x2 */}
                <section>
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 print:text-[8.6pt] print:text-zinc-950">
                    {cv.railHeadings.metrics}
                  </h2>
                  <div className="mt-2 grid grid-cols-2 gap-2 print:mt-1.5 print:gap-1.5">
                    {cv.keyFigures.map((item) => (
                      <div
                        key={item.value}
                        className="rounded-md border border-zinc-200/80 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950/60 print:border-zinc-200 print:bg-white print:px-1.5 print:py-1"
                      >
                        <div className="font-display text-sm font-bold text-blue-700 dark:text-cyan-400 print:text-[9.5pt] print:text-blue-800">
                          {item.value}
                        </div>
                        <div className="text-[11px] leading-tight text-zinc-600 dark:text-zinc-400 print:text-[7.3pt] print:text-zinc-700">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Tech Stack */}
                <section className="border-t border-zinc-200/80 pt-3 dark:border-zinc-800 print:border-zinc-200 print:pt-2">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 print:text-[8.6pt] print:text-zinc-950">
                    {cv.railHeadings.skills}
                  </h2>
                  <div className="mt-2 space-y-2 text-xs leading-snug text-zinc-700 dark:text-zinc-300 print:mt-1 print:space-y-1.5 print:text-[8pt] print:leading-[1.28] print:text-zinc-800">
                    {cv.skillLines.map((skill) => (
                      <div key={skill.category}>
                        <div className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                          {skill.category}
                        </div>
                        {skill.keywords && (
                          <div className="text-zinc-600 dark:text-zinc-400 print:text-zinc-700">
                            {skill.keywords}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* Education */}
                <section className="border-t border-zinc-200/80 pt-3 dark:border-zinc-800 print:border-zinc-200 print:pt-2">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 print:text-[8.6pt] print:text-zinc-950">
                    {cv.railHeadings.education}
                  </h2>
                  <div className="mt-1.5 text-xs leading-snug text-zinc-700 dark:text-zinc-300 print:mt-1 print:text-[8pt] print:leading-[1.28] print:text-zinc-800">
                    <p className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                      {cv.educationShort.degree}
                    </p>
                    <p className="font-medium text-blue-700 dark:text-cyan-400 print:text-blue-800">
                      {cv.educationShort.school}
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-400 print:text-zinc-700">
                      {cv.educationShort.focus}
                    </p>
                  </div>
                </section>

                {/* Key Clients */}
                <section className="border-t border-zinc-200/80 pt-3 dark:border-zinc-800 print:border-zinc-200 print:pt-2">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 print:text-[8.6pt] print:text-zinc-950">
                    {cv.railHeadings.clients}
                  </h2>
                  <ul className="mt-1.5 space-y-1 text-xs text-zinc-700 dark:text-zinc-300 print:mt-1 print:space-y-0.5 print:text-[7.9pt] print:leading-[1.26] print:text-zinc-800">
                    {cv.keyClientBadges.map((client) => (
                      <li key={client} className="font-medium">
                        • {client}
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Languages & Practical Info */}
                <section className="border-t border-zinc-200/80 pt-3 dark:border-zinc-800 print:border-zinc-200 print:pt-2">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 print:text-[8.6pt] print:text-zinc-950">
                    {cv.railHeadings.languagesAndDetails}
                  </h2>
                  <div className="mt-1.5 space-y-1 text-xs leading-snug text-zinc-700 dark:text-zinc-300 print:mt-1 print:space-y-0.5 print:text-[7.9pt] print:leading-[1.26] print:text-zinc-800">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                      {cv.languagesList.join(' · ')}
                    </p>
                    <p>{cv.leadershipSummary}</p>
                    <p className="text-zinc-600 dark:text-zinc-400 print:text-zinc-700">
                      {cv.practicalSummary}
                    </p>
                  </div>
                </section>
              </aside>

              {/* Right Main Experience Column (~65-72 char optimal measure) */}
              <div className="space-y-5 print:space-y-3">
                {/* Summary */}
                <section className="border-b border-zinc-200 pb-3.5 dark:border-zinc-800 print:border-zinc-200 print:pb-2.5">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wide text-zinc-950 dark:text-zinc-50 print:text-[9.5pt] print:text-zinc-950">
                    {cv.headings.summary}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-1 print:text-[8.9pt] print:leading-[1.34] print:text-zinc-800">
                    {cv.summary}
                  </p>
                </section>

                {/* Experience */}
                <section className="border-b border-zinc-200 pb-3.5 dark:border-zinc-800 print:border-zinc-200 print:pb-2.5">
                  <h2 className="font-display text-sm font-bold uppercase tracking-wide text-zinc-950 dark:text-zinc-50 print:text-[9.5pt] print:text-zinc-950">
                    {cv.headings.experience}
                  </h2>

                  <div className="mt-3 space-y-4 print:mt-2 print:space-y-2.5">
                    {cv.experience.map((role) => (
                      <div
                        key={role.period}
                        className="border-l-2 border-blue-600/30 pl-3.5 dark:border-cyan-400/30 print:border-blue-700/40 print:pl-2.5"
                      >
                        <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                          <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50 print:text-[9.4pt] print:font-bold print:leading-tight print:text-zinc-950">
                            {role.title}
                          </h3>
                          <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums whitespace-nowrap dark:text-cyan-400 print:text-[8.4pt] print:text-blue-800">
                            {role.duration ? `${role.period} · ${role.duration}` : role.period}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-[8.3pt] print:leading-tight print:text-zinc-700">
                          {role.organization}
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:mt-1 print:space-y-0.5 print:pl-3.5 print:text-[8.7pt] print:leading-[1.31] print:text-zinc-800 print:marker:text-zinc-700">
                          {role.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Active Ecosystem Platforms Strip */}
                <section>
                  <h2 className="font-display text-sm font-bold uppercase tracking-wide text-zinc-950 dark:text-zinc-50 print:text-[9.5pt] print:text-zinc-950">
                    {cv.platformsHeading}
                  </h2>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 print:mt-1.5 print:grid-cols-3 print:gap-2">
                    {cv.flagshipPlatforms.map((platform) => (
                      <a
                        key={platform.name}
                        href={platform.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-md border border-zinc-200 bg-zinc-50/70 px-2.5 py-2 transition-colors hover:border-blue-300 hover:bg-blue-50/40 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-cyan-500/40 print:border-zinc-200 print:bg-white print:px-2 print:py-1.5"
                      >
                        <div className="flex items-center justify-between gap-1 text-xs font-semibold text-zinc-950 dark:text-zinc-100 print:text-[8.3pt] print:text-zinc-950">
                          <span>{platform.name}</span>
                          <ExternalLink
                            className="h-3 w-3 shrink-0 text-zinc-400 group-hover:text-blue-600 print:hidden"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="text-[11px] text-zinc-600 dark:text-zinc-400 print:text-[7.6pt] print:text-zinc-700">
                          {platform.role}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] font-medium text-blue-700 dark:text-cyan-400 print:text-[7.5pt] print:text-blue-800">
                          {platform.url.replace('https://', '')}
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </article>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
