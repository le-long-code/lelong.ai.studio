import Link from 'next/link';
import { Columns2, FileText, LayoutPanelLeft, Mail } from 'lucide-react';
import {
  getCompactCvHref,
  getCoverLetterHref,
  getCvHref,
  getTwoColCvHref,
  type Locale,
} from '@/lib/i18n';

export type CvEdition = 'standard' | 'compact-1col' | 'compact-2col' | 'cover-letter';

interface CvBenchmarkNavProps {
  locale: Locale;
  activeEdition: CvEdition;
}

export default function CvBenchmarkNav({
  locale,
  activeEdition,
}: CvBenchmarkNavProps) {
  const items: {
    id: CvEdition;
    href: string;
    label: string;
    icon: typeof FileText;
  }[] = [
    {
      id: 'standard',
      href: getCvHref(locale),
      label: locale === 'fr' ? 'Standard ATS (2 p.)' : 'Standard ATS (2p)',
      icon: Columns2,
    },
    {
      id: 'compact-1col',
      href: getCompactCvHref(locale),
      label: locale === 'fr' ? '1 Page · 1 Col. (ATS)' : '1-Page · 1-Col (ATS)',
      icon: FileText,
    },
    {
      id: 'compact-2col',
      href: getTwoColCvHref(locale),
      label: locale === 'fr' ? '1 Page · 2 Col. (Humain)' : '1-Page · 2-Col (Human)',
      icon: LayoutPanelLeft,
    },
    {
      id: 'cover-letter',
      href: getCoverLetterHref(locale),
      label: locale === 'fr' ? 'Lettre de motivation' : 'Cover Letter',
      icon: Mail,
    },
  ];

  return (
    <nav
      aria-label={locale === 'fr' ? 'Documents de candidature' : 'Application documents'}
      className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/90"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = item.id === activeEdition;

        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              isActive
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
