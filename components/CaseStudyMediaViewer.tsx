'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import ResilientImage from '@/components/ResilientImage';

interface CaseStudyMediaViewerProps {
  src: string;
  alt: string;
  title: string;
  caption: string;
  metaLine: string;
  topAccentGradientClass: string;
  expandLabel: string;
  closeLabel: string;
}

export default function CaseStudyMediaViewer({
  src,
  alt,
  title,
  caption,
  metaLine,
  topAccentGradientClass,
  expandLabel,
  closeLabel,
}: CaseStudyMediaViewerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const triggerNode = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      triggerNode?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <figure className="mt-10 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111114]">
        <div className={`h-[3px] w-full bg-gradient-to-r ${topAccentGradientClass}`} />
        <div className="relative aspect-[4/3] w-full bg-zinc-100 dark:bg-zinc-900">
          <ResilientImage
            src={src}
            alt={alt}
            fallbackTitle={title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
          />
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label={`${expandLabel}: ${title}`}
            className="absolute bottom-4 right-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/25 bg-zinc-950/75 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-zinc-950/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{expandLabel}</span>
          </button>
        </div>
        <figcaption className="border-t border-zinc-200 px-5 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {caption}
        </figcaption>
      </figure>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 p-4 backdrop-blur-sm sm:p-8"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              onClick={(event) => event.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-zinc-800 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-50">{title}</p>
                  <p className="truncate text-xs text-zinc-400">{metaLine}</p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={closeLabel}
                  className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-200 shrink-0 transition-colors duration-150 hover:border-zinc-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center justify-center bg-zinc-950 p-2 sm:p-4">
                <div className="relative aspect-[4/3] w-full max-w-[min(100%,calc(72vh*4/3))] overflow-hidden rounded-lg bg-zinc-900">
                  <ResilientImage
                    src={src}
                    alt={alt}
                    fallbackTitle={title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 92vw, 960px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="border-t border-zinc-800 px-5 py-3 text-xs text-zinc-400">
                {caption}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
