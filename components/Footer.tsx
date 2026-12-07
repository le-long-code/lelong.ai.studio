import Link from 'next/link';
import { BookOpen, ExternalLink, Github, Linkedin, MessageSquare } from 'lucide-react';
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
    <footer className="border-t border-zinc-200 bg-white py-10 dark:border-zinc-800/80 dark:bg-[#09090B]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {profile.name}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            © {new Date().getFullYear()} {profile.name} · {profile.education}
          </p>
        </div>

        <nav
          aria-label={locale === 'fr' ? 'Liens et contact' : 'Social and contact links'}
          className="flex flex-wrap items-center gap-6"
        >
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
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
            href={`${homeHref}#contact`}
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            {dict.footer.contactLabel}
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
    </footer>
  );
}
