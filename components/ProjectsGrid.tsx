'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import ResilientImage from '@/components/ResilientImage';
import MotionReveal from '@/components/MotionReveal';
import {
  filterProjectsByCategory,
  getProjectCategories,
  getProjects,
  type ProjectCategory,
} from '@/lib/portfolio';
import { getDictionary, getProjectHref, type Locale } from '@/lib/i18n';
import { getProjectAccent } from '@/lib/theme-accents';

interface ProjectsGridProps {
  locale?: Locale;
  projects?: ReturnType<typeof getProjects>;
  introOverride?: {
    eyebrow?: string;
    title?: string;
    description?: string;
  };
}

export default function ProjectsGrid({
  locale = 'en',
  projects: projectsProp,
  introOverride,
}: ProjectsGridProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const dict = getDictionary(locale);
  const categories = getProjectCategories(locale);
  const projects = projectsProp ?? getProjects(locale);
  const visibleProjects = filterProjectsByCategory(projects, activeCategory);

  return (
    <section id="projects" className="scroll-mt-20 border-t border-zinc-200 py-20 dark:border-zinc-800/80">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-blue-600 dark:text-cyan-400">
              {introOverride?.eyebrow ?? dict.projects.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 [text-wrap:balance]">
              {introOverride?.title ?? dict.projects.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {introOverride?.description ?? dict.projects.description}
            </p>
          </div>

          <div
            role="group"
            aria-label={dict.projects.filterAria}
            className="inline-flex flex-wrap items-center gap-1 self-start rounded-lg border border-zinc-200 bg-zinc-100/80 p-1 lg:flex-nowrap lg:self-auto lg:shrink-0 dark:border-zinc-800 dark:bg-zinc-900/80"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category.id;
              const count = filterProjectsByCategory(projects, category.id).length;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  aria-pressed={isActive}
                  className={`min-h-9 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {category.label}{' '}
                  <span className="ml-1 font-mono text-[11px] tabular-nums opacity-75">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {dict.projects.showingCountLabel} {visibleProjects.length} / {projects.length}
        </p>

        {visibleProjects.length === 0 ? (
          <div className="mt-12 rounded-xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-[#111114]">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {dict.projects.emptyFilter}
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              {dict.projects.resetFilter}
            </button>
          </div>
        ) : (
          <div
            data-testid="projects-grid"
            className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2"
          >
            {visibleProjects.map((project, idx) => {
              const accent = getProjectAccent(project.slug, project.category);

              return (
                <MotionReveal key={project.slug} inView delay={idx * 0.05}>
                  <article
                    className={`group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 dark:border-zinc-800 dark:bg-[#111114] ${accent.borderHoverClass}`}
                  >
                    <Link
                      href={getProjectHref(project.slug, locale)}
                      className="flex h-full flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      <div className={`h-[3px] w-full bg-gradient-to-r ${accent.topAccentGradientClass}`} />
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                        <ResilientImage
                          src={project.thumbnail}
                          alt={project.thumbnailAlt}
                          fallbackTitle={project.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent"
                        />
                      </div>

                      <div className={`flex flex-1 flex-col justify-between bg-gradient-to-br p-6 ${accent.softWashClass}`}>
                        <div>
                          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                            <span className={`font-semibold ${accent.textClass}`}>
                              {project.categoryLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{project.year}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{project.role}</span>
                          </div>

                          <h3
                            className={`mt-2.5 font-display text-xl font-semibold tracking-tight text-zinc-950 transition-colors dark:text-zinc-50 ${accent.hoverTextClass}`}
                          >
                            {project.title}
                          </h3>

                          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {project.summary}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-4 border-t border-zinc-200/70 pt-4 dark:border-zinc-800/80">
                          <p className="truncate font-mono text-xs text-zinc-500 dark:text-zinc-400">
                            {project.stack.slice(0, 4).join(' · ')}
                          </p>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors dark:text-zinc-100 ${accent.hoverTextClass}`}
                          >
                            {dict.projects.caseStudyCta}
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </article>
                </MotionReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
