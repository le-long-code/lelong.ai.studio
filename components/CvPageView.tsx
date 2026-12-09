import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import CvPrintActions from '@/components/CvPrintActions';
import CvPrintEmail from '@/components/CvPrintEmail';
import { getCvDocument } from '@/lib/cv';
import { getCompactCvHref, getCvHref, getHomeHref, getTutorialHref, type Locale } from '@/lib/i18n';
import { buildCanonicalUrl } from '@/lib/site';

interface CvPageViewProps {
  locale: Locale;
}

export default function CvPageView({ locale }: CvPageViewProps) {
  const cv = getCvDocument(locale);
  const homeHref = getHomeHref(locale);
  const cvPath = getCvHref(locale);
  const canonicalUrl = buildCanonicalUrl(cvPath);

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
          url: cv.contactBar.websiteUrl,
          sameAs: [cv.contactBar.linkedinUrl, cv.contactBar.githubUrl],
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
            name: 'CV',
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

        <div className="mx-auto max-w-4xl px-6 print:max-w-none print:px-0">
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
                  href={getCompactCvHref(locale)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap transition-colors hover:border-zinc-300 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {locale === 'fr' ? 'Tester la version compacte 1 page' : 'Try 1-Page Compact Edition'}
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
            id="cv-printable"
            aria-label={`Curriculum Vitae — ${cv.name}`}
            className="cv-ats-sheet rounded-xl border border-zinc-200 bg-white p-6 sm:p-10 lg:p-12 dark:border-zinc-800 dark:bg-[#111114]"
          >
            {/* ATS-safe single-column document header */}
            <header className="border-b border-zinc-200 pb-6 dark:border-zinc-800 print:border-zinc-300 print:pb-4">
              <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 print:text-2xl print:text-zinc-950">
                {cv.name}
              </h1>
              <p className="mt-2 text-base font-semibold text-blue-700 sm:text-lg dark:text-cyan-400 print:mt-1 print:text-sm print:text-zinc-900">
                {cv.headline}
              </p>

              <dl className="mt-4 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300 print:mt-3 print:space-y-1 print:text-xs print:text-zinc-800">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                    {cv.contactBar.locationLabel}:
                  </dt>
                  <dd>{cv.contactBar.locationValue}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                    {cv.contactBar.availabilityLabel}:
                  </dt>
                  <dd>{cv.contactBar.availabilityValue}</dd>
                </div>
                <CvPrintEmail label={locale === 'fr' ? 'E-mail' : 'Email'} />
                <div className="flex flex-col gap-y-1 pt-1 sm:flex-row sm:flex-wrap sm:gap-x-5">
                  <span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                      {cv.contactBar.websiteLabel}:{' '}
                    </span>
                    <a
                      href={cv.contactBar.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                    >
                      {cv.contactBar.websiteUrl}
                    </a>
                  </span>
                  <span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                      {cv.contactBar.linkedinLabel}:{' '}
                    </span>
                    <a
                      href={cv.contactBar.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                    >
                      {cv.contactBar.linkedinUrl}
                    </a>
                  </span>
                  <span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                      {cv.contactBar.githubLabel}:{' '}
                    </span>
                    <a
                      href={cv.contactBar.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                    >
                      {cv.contactBar.githubUrl}
                    </a>
                  </span>
                </div>
              </dl>
            </header>

            {/* Professional Summary */}
            <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
              <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
                {cv.headings.summary}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300 print:mt-1.5 print:text-xs print:leading-normal print:text-zinc-800">
                {cv.summary}
              </p>
            </section>

            {/* Technical Skills (plain text categories + keywords for ATS parsing) */}
            <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
              <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
                {cv.headings.skills}
              </h2>
              <div className="mt-3 space-y-3.5 print:mt-2 print:space-y-2">
                {cv.skillCategories.map((skill) => (
                  <div key={skill.category} className="cv-print-avoid-break">
                    <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100 print:text-xs print:font-bold print:text-zinc-950">
                      {skill.category}
                    </h3>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:mt-0.5 print:space-y-0.5 print:text-xs print:leading-normal print:text-zinc-800 print:marker:text-zinc-700">
                      {skill.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Professional Experience */}
            <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
              <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
                {cv.headings.experience}
              </h2>

              <div className="mt-4 space-y-7 print:mt-2.5 print:space-y-4">
                {cv.experience.map((role) => (
                  <div key={role.period} className="space-y-2.5 print:space-y-1.5">
                    <div className="cv-print-avoid-break">
                      <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                        <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 print:text-sm print:text-zinc-950">
                          {role.title}
                        </h3>
                        <p className="font-mono text-xs font-semibold text-zinc-700 tabular-nums dark:text-zinc-300 print:text-xs print:text-zinc-900">
                          {role.period} ({role.duration})
                        </p>
                      </div>
                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 print:text-xs print:text-zinc-800">
                        {role.organization} · {role.location}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 print:mt-1 print:text-xs print:leading-normal print:text-zinc-800">
                        {role.summary}
                      </p>
                    </div>

                    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:space-y-1 print:text-xs print:leading-normal print:text-zinc-800 print:marker:text-zinc-700">
                      {role.highlights.map((item) => (
                        <li key={item} className="cv-print-avoid-break">
                          {item}
                        </li>
                      ))}
                    </ul>

                    {role.missions && role.missions.length > 0 && (
                      <div className="pt-2 print:pt-1">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 print:text-zinc-900">
                          {cv.headings.keyClients}
                        </h4>
                        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 print:mt-1 print:text-xs print:text-zinc-800 print:marker:text-zinc-700">
                          {role.missions.map((mission) => (
                            <li key={mission.client} className="cv-print-avoid-break">
                              <span className="font-semibold text-zinc-900 dark:text-zinc-100 print:text-zinc-950">
                                {mission.client}
                              </span>{' '}
                              ({mission.period} · {mission.team}) — {mission.stack}
                              {mission.note ? ` · ${mission.note}` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Selected Projects & Initiatives */}
            <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
              <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
                {cv.headings.projects}
              </h2>

              <div className="mt-4 space-y-4 print:mt-2 print:space-y-2.5">
                {cv.selectedProjects.map((project) => (
                  <div key={project.slug} className="cv-print-avoid-break">
                    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 print:text-xs print:font-bold print:text-zinc-950">
                        {project.title}
                      </h3>
                      <span className="font-mono text-xs text-zinc-600 tabular-nums dark:text-zinc-400 print:text-zinc-800">
                        {project.year}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 print:text-zinc-800">
                      {project.role}
                      {project.url ? (
                        <>
                          {' '}
                          ·{' '}
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-700 underline-offset-2 hover:underline dark:text-cyan-400 print:text-blue-800"
                          >
                            {project.url}
                          </a>
                        </>
                      ) : null}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:text-xs print:leading-normal print:text-zinc-800">
                      {project.summary}
                    </p>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 print:text-zinc-800">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-200 print:text-zinc-950">
                        Stack:{' '}
                      </span>
                      {project.stack}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="mt-7 border-b border-zinc-200 pb-6 dark:border-zinc-800 print:mt-4 print:border-zinc-300 print:pb-4">
              <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
                {cv.headings.education}
              </h2>
              <div className="mt-3 space-y-3 print:mt-2">
                {cv.education.map((edu) => (
                  <div key={edu.degree} className="cv-print-avoid-break">
                    <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50 print:text-xs print:font-bold print:text-zinc-950">
                      {edu.degree}
                    </h3>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 print:text-xs print:text-zinc-800">
                      {edu.institution}
                    </p>
                    <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400 print:text-xs print:text-zinc-800">
                      {edu.details}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Languages, Leadership & Details */}
            <section className="cv-print-avoid-break mt-7 print:mt-4">
              <h2 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50 print:text-sm print:uppercase print:tracking-wide print:text-zinc-950">
                {cv.headings.languagesAndDetails}
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 print:mt-2 print:space-y-1 print:text-xs print:leading-normal print:text-zinc-800">
                <li>
                  <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                    {cv.languagesLabel}:{' '}
                  </span>
                  {cv.languages.join(', ')}
                </li>
                <li>
                  <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                    {cv.softSkillsLabel}:{' '}
                  </span>
                  {cv.softSkills.join(' · ')}
                </li>
                <li>
                  <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                    {cv.detailsLabel}:{' '}
                  </span>
                  {cv.details.join(' · ')}
                </li>
                <li>
                  <span className="font-semibold text-zinc-950 dark:text-zinc-100 print:text-zinc-950">
                    {cv.interestsLabel}:{' '}
                  </span>
                  {cv.interests.join(', ')}
                </li>
              </ul>
            </section>
          </article>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
