import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import CvBenchmarkNav from '@/components/CvBenchmarkNav';
import CvEditorSheet from '@/components/CvEditorSheet';
import { getCvDocument } from '@/lib/cv';
import { getCvHref, getHomeHref, getTutorialHref, type Locale } from '@/lib/i18n';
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

  const topMetaRow = (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={homeHref}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 whitespace-nowrap transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          {cv.backToPortfolioLabel}
        </Link>

        <CvBenchmarkNav locale={locale} activeEdition="standard" />
      </div>

      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {cv.eyebrow}
      </p>
    </div>
  );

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
          <div className="mb-5 print:hidden">{topMetaRow}</div>
          <CvEditorSheet
            initialCv={cv}
            guideHref={getTutorialHref('html-cv-to-pdf', locale)}
            guideLinkLabel={
              locale === 'fr'
                ? 'Lire le guide complet : Exporter un CV HTML en PDF compatible ATS'
                : 'Read the full guide: Exporting an HTML CV to an ATS-Compatible PDF'
            }
          />
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
