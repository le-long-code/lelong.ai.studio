'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clapperboard,
  FileText,
  Film,
  Layers,
  Presentation,
  Search,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  filterStudioApps,
  getAiStudioCopy,
  getStudioApps,
  getStudioCategories,
  type StudioAppCategory,
  type StudioAppItem,
  type StudioAppStatus,
} from '@/lib/ai-studio-apps';
import { getHomeHref, type Locale } from '@/lib/i18n';
import { getStudioAccent } from '@/lib/theme-accents';

interface AiStudioWorkspaceProps {
  locale: Locale;
}

function getAppIcon(id: string) {
  switch (id) {
    case 'agenda':
      return Calendar;
    case 'cv-studio':
      return FileText;
    case 'linkedin-slides':
      return Presentation;
    case 'video-builder-assembler':
      return Film;
    case 'tuto-video':
      return Clapperboard;
    default:
      return Layers;
  }
}

export default function AiStudioWorkspace({ locale }: AiStudioWorkspaceProps) {
  const copy = getAiStudioCopy(locale);
  const apps = useMemo(() => getStudioApps(locale), [locale]);
  const categories = useMemo(() => getStudioCategories(locale), [locale]);
  const homeHref = getHomeHref(locale);

  const [statusFilter, setStatusFilter] = useState<'all' | StudioAppStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<StudioAppCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBlueprint, setSelectedBlueprint] = useState<StudioAppItem | null>(
    null
  );

  useEffect(() => {
    if (!selectedBlueprint) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedBlueprint(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBlueprint]);

  const filteredApps = useMemo(
    () => filterStudioApps(apps, statusFilter, categoryFilter, searchQuery),
    [apps, statusFilter, categoryFilter, searchQuery]
  );

  const liveApps = useMemo(
    () => filteredApps.filter((item) => item.status === 'live'),
    [filteredApps]
  );
  const proposedApps = useMemo(
    () => filteredApps.filter((item) => item.status === 'proposed'),
    [filteredApps]
  );

  const totalLiveCount = useMemo(
    () => apps.filter((item) => item.status === 'live').length,
    [apps]
  );
  const totalProposedCount = useMemo(
    () => apps.filter((item) => item.status === 'proposed').length,
    [apps]
  );

  function resetFilters() {
    setStatusFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  }

  return (
    <div className="space-y-10">
      {/* Studio Summary Strip */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="space-y-1">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {copy.stats.liveCountLabel}
          </p>
          <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
            {totalLiveCount}
          </p>
        </div>

        <div className="space-y-1 border-t border-zinc-200 pt-4 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0 dark:border-zinc-800">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {copy.stats.proposedCountLabel}
          </p>
          <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
            {totalProposedCount}
          </p>
        </div>

        <div className="space-y-1 border-t border-zinc-200 pt-4 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0 dark:border-zinc-800">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {copy.stats.storagePrincipleLabel}
          </p>
          <p className="font-mono text-base font-semibold text-blue-600 sm:text-lg dark:text-cyan-400">
            {copy.stats.storagePrincipleValue}
          </p>
        </div>
      </div>

      {/* Interactive Toolbar: Status Tabs + Domain Filter + Search */}
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#111114]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label={copy.filters.statusLabel}
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900"
          >
            {(
              [
                { id: 'all', label: copy.filters.statusAll, count: apps.length },
                {
                  id: 'live',
                  label: copy.filters.statusLive,
                  count: totalLiveCount,
                },
                {
                  id: 'proposed',
                  label: copy.filters.statusProposed,
                  count: totalProposedCount,
                },
              ] as const
            ).map((tab) => {
              const isActive = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  aria-pressed={isActive}
                  className={`min-h-9 rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="ml-1 font-mono text-[11px] tabular-nums opacity-75">
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-80">
            <label htmlFor="ai-studio-search" className="sr-only">
              {copy.filters.searchLabel}
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              id="ai-studio-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.filters.searchPlaceholder}
              className="min-h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-9 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={copy.filters.clearSearch}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div
          role="group"
          aria-label={copy.filters.categoryLabel}
          className="flex flex-wrap items-center gap-1.5 border-t border-zinc-200/70 pt-3 dark:border-zinc-800"
        >
          {categories.map((cat) => {
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                aria-pressed={isActive}
                className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filteredApps.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-[#111114]">
          <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            {copy.filters.emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {copy.filters.emptyBody}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {copy.filters.resetAll}
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Live Studio WebApps */}
          {liveApps.length > 0 && (
            <section aria-labelledby="live-webapps-heading">
              <div className="mb-6">
                <h2
                  id="live-webapps-heading"
                  className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
                >
                  {copy.sections.liveHeading}
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {copy.sections.liveDescription}
                </p>
              </div>

              <div
                data-testid="live-studio-apps-grid"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {liveApps.map((app) => {
                  const accent = getStudioAccent(app.accentKey);
                  const Icon = getAppIcon(app.id);

                  return (
                    <motion.article
                      key={app.id}
                      initial={{ opacity: 0.7, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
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
                          <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                            {app.subtitle}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {app.description}
                          </p>
                        </div>

                        <div className="mt-6 space-y-4 border-t border-zinc-200/70 pt-4 dark:border-zinc-800/80">
                          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            {app.storageBadge}
                          </p>

                          <div className="flex flex-wrap items-center gap-3">
                            {app.href && (
                              <Link
                                href={app.href}
                                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                              >
                                {copy.cards.openAppCta}
                                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                              </Link>
                            )}

                            {app.tutorialHref && (
                              <Link
                                href={app.tutorialHref}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                              >
                                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                {app.tutorialLabel ?? copy.cards.readPlaybookCta}
                              </Link>
                            )}

                            <button
                              type="button"
                              onClick={() => setSelectedBlueprint(app)}
                              className="inline-flex min-h-10 items-center gap-1.5 px-2 py-2 text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
                            >
                              {copy.cards.inspectBlueprintCta}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Proposed Studio WebApps */}
          {proposedApps.length > 0 && (
            <section aria-labelledby="proposed-webapps-heading">
              <div className="mb-6">
                <h2
                  id="proposed-webapps-heading"
                  className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
                >
                  {copy.sections.proposedHeading}
                </h2>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {copy.sections.proposedDescription}
                </p>
              </div>

              <div
                data-testid="proposed-studio-apps-grid"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {proposedApps.map((app) => {
                  const accent = getStudioAccent(app.accentKey);
                  return (
                    <article
                      key={app.id}
                      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 dark:border-zinc-800 dark:bg-[#111114] ${accent.borderHoverClass}`}
                    >
                      <div
                        className={`h-[3px] w-full bg-gradient-to-r ${accent.topAccentGradientClass}`}
                      />
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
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

                          <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                            {app.title}
                          </h3>
                          <p className="mt-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                            {app.subtitle}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {app.description}
                          </p>
                        </div>

                        <div className="mt-6 space-y-3 border-t border-zinc-200/70 pt-4 dark:border-zinc-800/80">
                          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            {app.storageBadge}
                          </p>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedBlueprint(app)}
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-300 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                            >
                              {copy.cards.inspectBlueprintCta}
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>

                            <Link
                              href={`${homeHref}?topic=${encodeURIComponent(
                                app.blueprint.contactTopic
                              )}#contact`}
                              className={`inline-flex min-h-10 items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${accent.textClass}`}
                            >
                              {copy.cards.requestBuildCta}
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Architecture Blueprint Modal */}
      {selectedBlueprint && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedBlueprint(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="studio-blueprint-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-[#111114]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono tabular-nums">
                    {selectedBlueprint.index}
                  </span>{' '}
                  · {selectedBlueprint.statusLabel} · {selectedBlueprint.categoryLabel}
                </p>
                <h2
                  id="studio-blueprint-title"
                  className="mt-1 font-display text-2xl font-bold text-zinc-950 dark:text-zinc-50"
                >
                  {selectedBlueprint.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBlueprint(null)}
                aria-label={copy.modal.closeAria}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              <div>
                <h3 className="font-semibold text-zinc-950 dark:text-zinc-50">
                  {copy.modal.problemHeading}
                </h3>
                <p className="mt-1.5 leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {selectedBlueprint.blueprint.problem}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-zinc-950 dark:text-zinc-50">
                  {copy.modal.capabilitiesHeading}
                </h3>
                <ul className="mt-2 space-y-2 text-zinc-600 dark:text-zinc-400">
                  {selectedBlueprint.blueprint.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-cyan-400"
                      />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
                <div>
                  <h3 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                    {copy.modal.architectureHeading}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {selectedBlueprint.blueprint.architecture}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                    {copy.modal.storageHeading}
                  </h3>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-blue-700 dark:text-cyan-400">
                    {selectedBlueprint.blueprint.storageOrModel}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setSelectedBlueprint(null)}
                className="inline-flex min-h-10 items-center rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copy.modal.closeBtn}
              </button>

              <div className="flex flex-wrap items-center gap-3">
                {selectedBlueprint.href ? (
                  <Link
                    href={selectedBlueprint.href}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    {copy.cards.openAppCta}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <Link
                    href={`${homeHref}?topic=${encodeURIComponent(
                      selectedBlueprint.blueprint.contactTopic
                    )}#contact`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    {copy.modal.requestCta}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
