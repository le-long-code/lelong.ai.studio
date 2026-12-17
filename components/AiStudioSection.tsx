import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clapperboard,
  FileText,
  Film,
  Presentation,
} from 'lucide-react';
import MotionReveal from '@/components/MotionReveal';
import { getAiStudioCopy, getStudioApps } from '@/lib/ai-studio-apps';
import { getAiStudioHref, type Locale } from '@/lib/i18n';
import { getStudioAccent } from '@/lib/theme-accents';

interface AiStudioSectionProps {
  locale?: Locale;
}

export default function AiStudioSection({ locale = 'en' }: AiStudioSectionProps) {
  const copy = getAiStudioCopy(locale);
  const apps = getStudioApps(locale);
  const liveApps = apps.filter((item) => item.status === 'live');
  const proposedApps = apps.filter((item) => item.status === 'proposed');
  const studioHref = getAiStudioHref(locale);

  return (
    <section
      id="ai-studio"
      className="scroll-mt-20 border-t border-zinc-200 py-20 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600 dark:text-cyan-400">
              {copy.homeSection.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 [text-wrap:balance]">
              {copy.homeSection.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {copy.homeSection.description}
            </p>
          </div>

          <Link
            href={studioHref}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:self-auto dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {copy.homeSection.exploreCta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {liveApps.map((app, idx) => {
            const accent = getStudioAccent(app.accentKey);
            const Icon =
              app.id === 'agenda'
                ? Calendar
                : app.id === 'linkedin-slides'
                  ? Presentation
                  : app.id === 'video-builder-assembler'
                    ? Film
                    : app.id === 'tuto-video'
                      ? Clapperboard
                      : FileText;

            return (
              <MotionReveal key={app.id} inView delay={idx * 0.05}>
                <article
                  className={`group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 dark:border-zinc-800 dark:bg-[#111114] ${accent.borderHoverClass}`}
                >
                  <div
                    className={`h-[3px] w-full bg-gradient-to-r ${accent.topAccentGradientClass}`}
                  />
                  <div
                    className={`flex flex-1 flex-col justify-between bg-gradient-to-br p-6 ${accent.softWashClass}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="font-mono tabular-nums font-semibold">
                            {app.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${accent.textClass}`}>
                            {app.statusLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{app.categoryLabel}</span>
                        </div>
                        <Icon
                          className={`h-5 w-5 shrink-0 ${accent.textClass}`}
                          aria-hidden="true"
                        />
                      </div>

                      <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                        {app.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {app.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/70 pt-4 dark:border-zinc-800/80">
                      <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {app.storageBadge}
                      </p>

                      {app.href && (
                        <Link
                          href={app.href}
                          className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${accent.textClass}`}
                        >
                          {copy.cards.openAppCta}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              </MotionReveal>
            );
          })}
        </div>

        {/* Proposed Roadmap Summary Row */}
        <div className="mt-8 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {copy.homeSection.proposedLabel}{' '}
              <span className="ml-1 font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                ({proposedApps.length})
              </span>
            </p>
            <Link
              href={studioHref}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-cyan-400 dark:hover:text-cyan-300"
            >
              {copy.cards.inspectBlueprintCta}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-zinc-200/70 pt-3 sm:grid-cols-2 lg:grid-cols-3 dark:border-zinc-800">
            {proposedApps.map((app) => (
              <Link
                key={app.id}
                href={studioHref}
                className="flex items-baseline gap-2 py-1 text-xs text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <span className="font-mono tabular-nums text-zinc-400 dark:text-zinc-500">
                  {app.index}
                </span>
                <span className="truncate font-medium">{app.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
