'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAlternateLocalePath, type Locale } from '@/lib/i18n';

interface LanguageSwitcherProps {
  locale: Locale;
  alternateHref?: string;
}

export default function LanguageSwitcher({
  locale,
  alternateHref,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || (locale === 'fr' ? '/fr' : '/');
  const enHref =
    locale === 'fr' && alternateHref
      ? alternateHref
      : getAlternateLocalePath(pathname, 'en');
  const frHref =
    locale === 'en' && alternateHref
      ? alternateHref
      : getAlternateLocalePath(pathname, 'fr');

  return (
    <div
      role="group"
      aria-label={locale === 'fr' ? 'Choix de la langue' : 'Language selector'}
      className="inline-flex h-10 items-center rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <Link
        href={enHref}
        hrefLang="en"
        aria-current={locale === 'en' ? 'page' : undefined}
        aria-label="English"
        className={`inline-flex h-8 items-center justify-center rounded-md px-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          locale === 'en'
            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
            : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
        }`}
      >
        EN
      </Link>
      <Link
        href={frHref}
        hrefLang="fr"
        aria-current={locale === 'fr' ? 'page' : undefined}
        aria-label="Français"
        className={`inline-flex h-8 items-center justify-center rounded-md px-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          locale === 'fr'
            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
            : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
        }`}
      >
        FR
      </Link>
    </div>
  );
}
