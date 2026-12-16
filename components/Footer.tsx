import Link from 'next/link';
import { BookOpen, Briefcase, ExternalLink, FileText, GitBranch, LayoutGrid, Mail, MessageSquare, Scale, ShieldCheck } from 'lucide-react';
import { getProfile } from '@/lib/portfolio';
import { getDictionary, getHomeHref, type Locale } from '@/lib/i18n';

interface FooterProps {
  locale?: Locale;
}

export default function Footer({ locale = 'en' }: FooterProps) {
  const profile = getProfile(locale);
  const dict = getDictionary(locale);
  const homeHref = getHomeHref(locale);

  return (
    <footer className="border-t border-zinc-200 bg-white py-10 print:hidden dark:border-zinc-800/80 dark:bg-[#09090B]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-base font-semibold uppercase tracking-wide text-zinc-950 dark:text-zinc-50">
              {profile.name}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              © {new Date().getFullYear()} <span className="uppercase">{profile.name}</span> · {dict.hero.locationTag}
            </p>
          </div>

          <nav
            aria-label={locale === 'fr' ? 'Liens et contact' : 'Social and contact links'}
            className="flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              GitHub
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              LinkedIn
            </a>
            <a
              href={profile.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              {dict.footer.portfolioLabel}
            </a>
            <Link
              href={dict.footer.cvHref}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {dict.footer.cvLabel}
            </Link>
            <Link
              href={dict.footer.coverLetterHref}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {dict.footer.coverLetterLabel}
            </Link>
            <Link
              href={`${homeHref}#contact`}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              {dict.footer.contactLabel}
            </Link>
            <Link
              href={dict.footer.aiStudioHref}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              {dict.footer.aiStudioLabel}
            </Link>
            <Link
              href={dict.footer.tutorialsHref}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {dict.footer.tutorialsLabel}
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-zinc-200/70 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center dark:border-zinc-800/70 dark:text-zinc-400">
          <p>{dict.footer.cookielessNote}</p>

          <nav
            aria-label={locale === 'fr' ? 'Informations légales' : 'Legal information'}
            className="flex flex-wrap items-center gap-5"
          >
            <Link
              href={dict.footer.legalNoticeHref}
              className="inline-flex items-center gap-1.5 font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              {dict.footer.legalNoticeLabel}
            </Link>
            <Link
              href={dict.footer.privacyHref}
              className="inline-flex items-center gap-1.5 font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {dict.footer.privacyLabel}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
