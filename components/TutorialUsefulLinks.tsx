import { ArrowUpRight, BookOpen, Code2, Globe } from 'lucide-react';
import type { Locale } from '@/lib/i18n';
import {
  getUsefulLinkCategoryLabel,
  type TutorialUsefulLinksSection,
  type UsefulLinkCategory,
} from '@/lib/tutorials';

interface TutorialUsefulLinksProps {
  section: TutorialUsefulLinksSection;
  locale: Locale;
}

function getCategoryIcon(category: UsefulLinkCategory) {
  switch (category) {
    case 'official-website':
      return Globe;
    case 'official-docs':
      return BookOpen;
    case 'github-repo':
      return Code2;
  }
}

function formatLinkDisplayHost(url: string): string {
  try {
    const parsed = new URL(url);
    const cleanPath = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '');
    return `${parsed.hostname}${cleanPath}`;
  } catch {
    return url;
  }
}

export default function TutorialUsefulLinks({
  section,
  locale,
}: TutorialUsefulLinksProps) {
  return (
    <section
      id="useful-links"
      className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
    >
      <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
        {section.heading}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
        {section.intro}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {section.links.map((item) => {
          const Icon = getCategoryIcon(item.category);
          const categoryLabel = getUsefulLinkCategoryLabel(item.category, locale);

          return (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-blue-300 hover:bg-zinc-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-blue-700/70 dark:hover:bg-zinc-900/70"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400">
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{categoryLabel}</span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:text-zinc-500 dark:group-hover:text-blue-400"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-2.5 font-display text-base font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                  {item.label}
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </div>

              <p className="mt-4 truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {formatLinkDisplayHost(item.url)}
              </p>
            </a>
          );
        })}
      </div>
    </section>
  );
}
