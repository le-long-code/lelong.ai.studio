'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Eye, PenSquare, X } from 'lucide-react';
import { useCmsPreview } from '@/components/cms/CmsPreviewProvider';

export default function CmsPreviewBanner() {
  const pathname = usePathname();
  const { active, dirtyCount, exitPreview } = useCmsPreview();

  if (!active || pathname === '/cms' || pathname.startsWith('/cms/')) {
    return null;
  }

  return (
    <aside
      aria-label="Draft preview controls"
      className="fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-blue-200 bg-white/95 px-3.5 py-2 text-xs text-zinc-900 shadow-lg backdrop-blur-md dark:border-blue-800/70 dark:bg-[#111114]/95 dark:text-zinc-100 print:hidden"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Eye
          className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
          aria-hidden="true"
        />
        <span className="truncate font-semibold">
          <span className="hidden sm:inline">Draft </span>Preview
        </span>
        <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
          ·
        </span>
        <span className="whitespace-nowrap font-mono tabular-nums text-zinc-600 dark:text-zinc-400">
          {dirtyCount}{' '}
          <span className="hidden sm:inline">
            {dirtyCount === 1 ? 'change' : 'changes'}
          </span>
          <span className="sm:hidden">diff</span>
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 border-l border-zinc-200 pl-2.5 dark:border-zinc-800">
        <Link
          href="/cms"
          className="inline-flex h-7 whitespace-nowrap items-center gap-1 rounded-md px-2 font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
        >
          <PenSquare className="h-3 w-3" aria-hidden="true" />
          <span>CMS</span>
        </Link>

        <button
          type="button"
          aria-label="Exit Preview"
          onClick={() => void exitPreview()}
          className="inline-flex h-7 whitespace-nowrap items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600"
        >
          <X className="h-3 w-3" aria-hidden="true" />
          <span>
            Exit<span className="hidden sm:inline"> Preview</span>
          </span>
        </button>
      </div>
    </aside>
  );
}
