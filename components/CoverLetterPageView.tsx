import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import CvBenchmarkNav from '@/components/CvBenchmarkNav';
import CoverLetterEditorSheet from '@/components/CoverLetterEditorSheet';
import { getCoverLetterDocument } from '@/lib/cover-letter';
import { getCoverLetterHref, getHomeHref, type Locale } from '@/lib/i18n';
import { buildCanonicalUrl } from '@/lib/site';

interface CoverLetterPageViewProps {
  locale: Locale;
}

export default function CoverLetterPageView({
  locale,
}: CoverLetterPageViewProps) {
  const letter = getCoverLetterDocument(locale);
  const homeHref = getHomeHref(locale);
  const letterPath = getCoverLetterHref(locale);
  const canonicalUrl = buildCanonicalUrl(letterPath);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name:
          locale === 'fr'
            ? `${letter.sender.name} — Lettre de motivation`
            : `${letter.sender.name} — Cover Letter`,
        description: letter.eyebrow,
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
            name: locale === 'fr' ? 'Lettre de motivation' : 'Cover Letter',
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
          {letter.backToPortfolioLabel}
        </Link>

        <CvBenchmarkNav locale={locale} activeEdition="cover-letter" />
      </div>

      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {letter.eyebrow}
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
          <CoverLetterEditorSheet initialLetter={letter} />
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
