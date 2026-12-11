import Link from 'next/link';
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CopyCodeBlock from '@/components/CopyCodeBlock';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import TutorialUsefulLinks from '@/components/TutorialUsefulLinks';
import { getDictionary, getHomeHref, getTutorialHref, type Locale } from '@/lib/i18n';
import { getGmailSmtpGuide, getTutorialUsefulLinks } from '@/lib/tutorials';
import { buildCanonicalUrl } from '@/lib/site';

const ENV_SNIPPET = `GMAIL_SMTP_USER="your.email@gmail.com"
GMAIL_SMTP_APP_PASSWORD="abcd efgh ijkl mnop"
CONTACT_RECIPIENT_EMAIL="your.email@gmail.com"`;

function renderInlineMarkup(input: string) {
  const tokens = input.split(/(<code>.*?<\/code>|<strong>.*?<\/strong>)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('<code>') && token.endsWith('</code>')) {
      return (
        <code
          key={idx}
          className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
        >
          {token.slice(6, -7)}
        </code>
      );
    }
    if (token.startsWith('<strong>') && token.endsWith('</strong>')) {
      return (
        <strong key={idx} className="font-semibold text-zinc-950 dark:text-zinc-50">
          {token.slice(8, -9)}
        </strong>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

interface GmailSmtpTutorialViewProps {
  locale: Locale;
}

export default function GmailSmtpTutorialView({ locale }: GmailSmtpTutorialViewProps) {
  const dict = getDictionary(locale);
  const guide = getGmailSmtpGuide(locale);
  const usefulLinks = getTutorialUsefulLinks('gmail-smtp', locale);
  const homeHref = getHomeHref(locale);
  const canonicalUrl = buildCanonicalUrl(getTutorialHref('gmail-smtp', locale));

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
    { id: 'step-1', label: guide.steps.step1.heading },
    { id: 'step-2', label: guide.steps.step2.heading },
    { id: 'step-3', label: guide.steps.step3.heading },
    { id: 'step-4', label: guide.steps.step4.heading },
    { id: 'step-5', label: guide.steps.step5.heading },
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
            aria-label={locale === 'fr' ? 'Points essentiels' : 'Core requirements overview'}
            className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {guide.highlights.map((card) => {
              const Icon =
                card.id === 'twofa'
                  ? Lock
                  : card.id === 'apppass'
                  ? KeyRound
                  : ShieldCheck;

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
              <section id="step-1" className="scroll-mt-24">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.steps.step1.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.steps.step1.intro}
                </p>
                <ol className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {guide.steps.step1.items.map((item) => (
                    <li key={item.num} className="flex gap-3">
                      <span className="pt-1 font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                        {item.num}
                      </span>
                      <span>{renderInlineMarkup(item.html)}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section id="step-2" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.steps.step2.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.steps.step2.intro}
                </p>
                <ol className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {guide.steps.step2.items.map((item) => (
                    <li key={item.num} className="flex gap-3">
                      <span className="pt-1 font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                        {item.num}
                      </span>
                      <span>{renderInlineMarkup(item.html)}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section id="step-3" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.steps.step3.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.steps.step3.intro}
                </p>

                <div className="mt-5">
                  <CopyCodeBlock
                    title={guide.steps.step3.codeTitle}
                    code={ENV_SNIPPET}
                    copyLabel={locale === 'fr' ? 'Copier' : 'Copy'}
                    copiedLabel={locale === 'fr' ? 'Copié' : 'Copied'}
                  />
                </div>

                <div className="mt-6 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
                  {guide.steps.step3.vars.map((item) => (
                    <div key={item.name} className="p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <code className="font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {item.name}
                        </code>
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                          {item.required}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {guide.steps.step3.whereTitle}
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    <li>
                      <strong className="font-medium text-zinc-900 dark:text-zinc-100">
                        {guide.steps.step3.hostedLabel}
                      </strong>{' '}
                      {guide.steps.step3.hostedDesc}
                    </li>
                    <li>
                      <strong className="font-medium text-zinc-900 dark:text-zinc-100">
                        {guide.steps.step3.localLabel}
                      </strong>{' '}
                      {guide.steps.step3.localDesc}
                    </li>
                  </ul>
                </div>
              </section>

              <section id="step-4" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.steps.step4.heading}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {guide.steps.step4.intro}
                </p>

                <ul className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                  {guide.steps.step4.bullets.map((bullet) => (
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
              </section>

              <section id="step-5" className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {guide.steps.step5.heading}
                </h2>
                <div className="mt-5 space-y-4">
                  {guide.steps.step5.items.map((item) => (
                    <div
                      key={item.issue}
                      className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
                    >
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {item.issue}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        <strong className="font-medium text-zinc-900 dark:text-zinc-200">
                          {guide.steps.step5.causeLabel}
                        </strong>{' '}
                        {item.cause}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        <strong className="font-medium text-zinc-900 dark:text-zinc-200">
                          {guide.steps.step5.fixLabel}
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
                      <dd className="mt-1 font-mono text-xs font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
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
