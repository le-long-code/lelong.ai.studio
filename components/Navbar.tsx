import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import MobileMenu from './MobileMenu';
import LanguageSwitcher from './LanguageSwitcher';
import { getDictionary, type Locale } from '@/lib/i18n';

interface NavbarProps {
  locale?: Locale;
  alternateHref?: string;
}

export default function Navbar({ locale = 'en', alternateHref }: NavbarProps) {
  const dict = getDictionary(locale);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#FAFAFA]/90 backdrop-blur-md print:hidden dark:border-zinc-800/80 dark:bg-[#09090B]/90">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none"
      >
        {dict.nav.skipToContent}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6 lg:gap-8">
        <Link
          href={dict.nav.brandHref}
          className="font-display text-lg font-bold uppercase tracking-wide text-zinc-950 whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-50 dark:hover:text-blue-400"
        >
          LE Long
        </Link>

        <nav
          aria-label={locale === 'fr' ? 'Navigation principale' : 'Primary navigation'}
          className="hidden md:flex items-center gap-6 lg:gap-7"
        >
          {dict.nav.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-zinc-600 whitespace-nowrap shrink-0 underline-offset-4 transition-colors duration-150 hover:text-zinc-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcher locale={locale} alternateHref={alternateHref} />
          <ThemeToggle
            lightLabel={dict.nav.lightModeAria}
            darkLabel={dict.nav.darkModeAria}
          />
          <MobileMenu
            links={dict.nav.links}
            openLabel={dict.nav.openMenuAria}
            closeLabel={dict.nav.closeMenuAria}
          />
        </div>
      </div>
    </header>
  );
}
