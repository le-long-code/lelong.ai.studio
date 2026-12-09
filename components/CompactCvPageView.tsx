import Link from 'next/link';
import { ArrowLeft, Columns2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import CvPrintActions from '@/components/CvPrintActions';
import CvPrintEmail from '@/components/CvPrintEmail';
import { getCompactCvDocument } from '@/lib/cv';
import {
  getCompactCvHref,
  getCvHref,
  getHomeHref,
  getTutorialHref,
  type Locale,
} from '@/lib/i18n';
import { buildCanonicalUrl } from '@/lib/site';

interface CompactCvPageViewProps {
  locale: Locale;
}

export default function CompactCvPageView({ locale }: CompactCvPageViewProps) {
  const cv = getCompactCvDocument(locale);
  const homeHref = getHomeHref(locale);
  const standardCvHref = getCvHref(locale);
  const compactCvPath = getCompactCvHref(locale);
  const canonicalUrl = buildCanonicalUrl(compactCvPath);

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
            name: locale === 'fr' ? 'CV 1 Page' : '1-Page CV',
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

        <div className="mx-auto max-w-3xl px-6 print:max-w-none print:px-0">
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

                <Link
                  href={standardCvHref}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:border-zinc-300 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
                >
                  <Columns2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {cv.switchToStandardLabel}
                </Link>
              </div>

              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {cv.eyebrow}
              </p>
            </div>

            <CvPrintActions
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
            id="cv-compact-printable"
            aria-label={`1-Page Curriculum Vitae — ${cv.name}`}
            className="cv-ats-sheet cv-compact-sheet rounded-xl border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10 dark:border-zinc-800 dark:bg-[#111114]"
          >
            {/* Compact ATS-safe single-column header */}
            <header className="border-b border-zinc-200 pb-4 dark:border-zinc-800 print:border-zinc-300 print:pb-2.5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h1 className="font-display text-2xl font-bold uppercase tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50 print:text-[18pt] print:leading-tight print:text-zinc-950">
                  {cv.name}
                </h1>
                <span className="font-mono text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-[9pt] print:text-zinc-700">
                  {cv.locationLine}
                </span>
              </div>

              <p className="mt-1 text-sm font-semibold text-blue-700 sm:text-base dark:text-cyan-400 print:mt-0.5 print:text-[10.5pt] print:leading-snug print:text-zinc-900">
                {cv.headline}
              </p>

              <dl className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-700 dark:text-zinc-300 print:mt-2 print:gap-x-3 print:gap-y-0.5 print:text-[9pt] print:text-zinc-800">
                <div className="flex flex-wrap gap-x-1">
                  <dt className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                    {locale === 'fr' ? 'Axes :' : 'Focus:'}
                  </dt>
                  <dd>{cv.focusLine}</dd>
                </div>
                <CvPrintEmail label={locale === 'fr' ? 'E-mail' : 'Email'} />
                <div className="flex flex-wrap gap-x-3">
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
                </div>
              </dl>
            </header>

            {/* Compact Summary */}
            <section className="mt-4 border-b border-zinc-200 pb-3.5 dark:border-zinc-800 print:mt-2.5 print:border-zinc-300 print:pb-2.5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wide text-zinc-950 dark:text-zinc-50 print:text-[10pt] print:text-zinc-950">
                {cv.headings.summary}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-1 print:text-[9.3pt] print:leading-[1.35] print:text-zinc-800">
                {cv.summary}
              </p>
            </section>

            {/* Compact Inline Skills */}
            <section className="mt-4 border-b border-zinc-200 pb-3.5 dark:border-zinc-800 print:mt-2.5 print:border-zinc-300 print:pb-2.5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wide text-zinc-950 dark:text-zinc-50 print:text-[10pt] print:text-zinc-950">
                {cv.headings.skills}
              </h2>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-1 print:space-y-1 print:text-[9.1pt] print:leading-[1.33] print:text-zinc-800">
                {cv.skillLines.map((skill) => (
                  <li key={skill.category}>
                    <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                      {skill.category}
                      {locale === 'fr' ? ' :' : ':'}{' '}
                    </span>
                    {skill.keywords}
                  </li>
                ))}
              </ul>
            </section>

            {/* Compact Chronological Experience */}
            <section className="mt-4 border-b border-zinc-200 pb-3.5 dark:border-zinc-800 print:mt-2.5 print:border-zinc-300 print:pb-2.5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wide text-zinc-950 dark:text-zinc-50 print:text-[10pt] print:text-zinc-950">
                {cv.headings.experience}
              </h2>

              <div className="mt-2.5 space-y-3.5 print:mt-1.5 print:space-y-2.5">
                {cv.experience.map((role) => (
                  <div key={role.period} className="space-y-1 print:space-y-0.5">
                    <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                      <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50 print:text-[9.7pt] print:font-bold print:leading-tight print:text-zinc-950">
                        {role.title}
                      </h3>
                      <p className="font-mono text-xs font-semibold text-zinc-700 tabular-nums dark:text-zinc-300 print:text-[8.8pt] print:text-zinc-900">
                        {role.period} ({role.duration})
                      </p>
                    </div>
                    <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-[8.9pt] print:leading-tight print:text-zinc-700">
                      {role.organization}
                    </p>
                    <ul className="list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:space-y-0.5 print:pl-3.5 print:text-[9.1pt] print:leading-[1.33] print:text-zinc-800 print:marker:text-zinc-700">
                      {role.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Compact Education & Details */}
            <section className="mt-4 print:mt-2.5">
              <h2 className="font-display text-sm font-bold uppercase tracking-wide text-zinc-950 dark:text-zinc-50 print:text-[10pt] print:text-zinc-950">
                {cv.headings.educationAndInfo}
              </h2>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-1 print:space-y-0.5 print:text-[9pt] print:leading-[1.32] print:text-zinc-800">
                {cv.infoItems.map((item) => (
                  <li key={item.label}>
                    <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                      {item.label}
                      {locale === 'fr' ? ' :' : ':'}{' '}
                    </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
