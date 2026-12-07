import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, Github } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  PROJECTS,
  getAdjacentProjects,
  getProjectBySlug,
} from '@/lib/portfolio';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Project Not Found',
      description: 'The requested engineering case study could not be found.',
    };
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} — LE Long Case Study`,
      description: project.summary,
      type: 'article',
      url: `/projects/${project.slug}`,
      images: [
        {
          url: project.thumbnail,
          width: 1200,
          height: 900,
          alt: project.thumbnailAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — LE Long`,
      description: project.summary,
      images: [project.thumbnail],
    },
  };
}

export default async function ProjectCaseStudyPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { prev, next } = getAdjacentProjects(project.slug);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: project.title,
    description: project.summary,
    author: {
      '@type': 'Person',
      name: 'LE Long',
    },
    keywords: project.stack.join(', '),
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />

        <article className="mx-auto max-w-5xl px-6">
          <div>
            <Link
              href="/#projects"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Projects
            </Link>
          </div>

          <header className="mt-8 border-b border-zinc-200 pb-8 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {project.categoryLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
              <span aria-hidden="true">·</span>
              <span>{project.role}</span>
              <span aria-hidden="true">·</span>
              <span>{project.clientOrContext}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl dark:text-zinc-50 [text-wrap:balance]">
              {project.title}
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              {project.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Live Architecture Demo
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  View on GitHub
                </a>
              )}
            </div>
          </header>

          <div className="mt-10 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src={project.thumbnail}
                alt={project.thumbnailAlt}
                fill
                priority
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover"
              />
            </div>
          </div>

          <section
            aria-label="Results and metrics"
            className="mt-10 grid grid-cols-2 gap-4 rounded-xl border border-zinc-200 bg-white p-6 sm:grid-cols-4 dark:border-zinc-800 dark:bg-[#111114]"
          >
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {metric.label}
                </p>
              </div>
            ))}
          </section>

          <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-8">
              <section>
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  01. Overview
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {project.overview}
                </p>
              </section>

              <section className="border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  02. The Problem
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {project.problem}
                </p>
              </section>

              <section
                id="architecture-overview"
                className="scroll-mt-24 border-t border-zinc-200 pt-10 dark:border-zinc-800"
              >
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  03. Architecture &amp; My Role
                </h2>
                <ul className="mt-5 space-y-3 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {project.architecture.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  04. Key Decisions
                </h2>
                <div className="mt-5 space-y-6">
                  {project.decisions.map((decision) => (
                    <div
                      key={decision.title}
                      className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111114]"
                    >
                      <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                        {decision.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {decision.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="border-t border-zinc-200 pt-10 dark:border-zinc-800">
                <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  05. Results &amp; Metrics
                </h2>
                <div className="mt-5 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111114]">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="flex items-center justify-between gap-4 px-5 py-3.5"
                    >
                      <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                        {metric.label}
                      </span>
                      <span className="font-mono text-sm font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
                        {metric.value}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#111114]">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Role
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {project.role}
                  </p>
                </div>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Context
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {project.clientOrContext}
                  </p>
                </div>

                <div className="border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Technology Stack
                  </h3>
                  <ul className="mt-2 divide-y divide-zinc-100 dark:divide-zinc-800/70">
                    {project.stack.map((tech) => (
                      <li
                        key={tech}
                        className="py-2 font-mono text-xs font-medium text-zinc-800 dark:text-zinc-200"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>

          <nav
            aria-label="Adjacent case studies"
            className="mt-16 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-10 sm:grid-cols-2 dark:border-zinc-800"
          >
            {prev ? (
              <Link
                href={`/projects/${prev.slug}`}
                className="group rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-zinc-700"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous Case Study
                </span>
                <p className="mt-1.5 font-display text-base font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                  {prev.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {next ? (
              <Link
                href={`/projects/${next.slug}`}
                className="group rounded-xl border border-zinc-200 bg-white p-5 text-right transition-colors hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-zinc-700"
              >
                <span className="inline-flex items-center justify-end gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Next Case Study
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="mt-1.5 font-display text-base font-semibold text-zinc-950 transition-colors group-hover:text-blue-600 dark:text-zinc-50 dark:group-hover:text-blue-400">
                  {next.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </article>
      </main>

      <Footer />
    </div>
  );
}
