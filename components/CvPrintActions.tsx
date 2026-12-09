'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ChevronDown, Printer } from 'lucide-react';
import type { AtsBestPracticeItem } from '@/lib/cv';
import { CV_PREPARE_PRINT_EVENT } from '@/lib/cv-print-contact';

interface CvPrintActionsProps {
  printFilenameTitle: string;
  printPdfButtonLabel: string;
  atsTipsToggleLabel: string;
  atsTipsHeading: string;
  atsTipsIntro: string;
  atsTips: AtsBestPracticeItem[];
  guideHref: string;
  guideLinkLabel: string;
  extraActions?: React.ReactNode;
}

export default function CvPrintActions({
  printFilenameTitle,
  printPdfButtonLabel,
  atsTipsToggleLabel,
  atsTipsHeading,
  atsTipsIntro,
  atsTips,
  guideHref,
  guideLinkLabel,
  extraActions,
}: CvPrintActionsProps) {
  const [tipsOpen, setTipsOpen] = useState(false);

  const handlePrint = () => {
    window.dispatchEvent(new CustomEvent(CV_PREPARE_PRINT_EVENT));

    const previousTitle = document.title;
    document.title = printFilenameTitle;

    let restored = false;
    const restoreTitle = () => {
      if (restored) return;
      restored = true;
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();
    window.setTimeout(restoreTitle, 2000);
  };

  return (
    <div className="print:hidden">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
        >
          <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
          {printPdfButtonLabel}
        </button>

        <button
          type="button"
          aria-expanded={tipsOpen}
          aria-controls="ats-export-tips"
          onClick={() => setTipsOpen((prev) => !prev)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>{atsTipsToggleLabel}</span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform duration-150 ${tipsOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {extraActions}
      </div>

      {tipsOpen && (
        <section
          id="ats-export-tips"
          aria-label={atsTipsHeading}
          className="mt-5 rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#111114]"
        >
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
            {atsTipsHeading}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {atsTipsIntro}
          </p>
          <ul className="mt-4 space-y-3 border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
            {atsTips.map((tip) => (
              <li key={tip.title} className="text-sm leading-relaxed">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {tip.title}:{' '}
                </span>
                <span className="text-zinc-600 dark:text-zinc-400">{tip.detail}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-zinc-200/80 pt-3 dark:border-zinc-800">
            <Link
              href={guideHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-cyan-400 dark:hover:text-cyan-300"
            >
              <span>{guideLinkLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
