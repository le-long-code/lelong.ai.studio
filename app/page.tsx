import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import MotionReveal from '@/components/MotionReveal';
import ProjectsGrid from '@/components/ProjectsGrid';
import SkillsSection from '@/components/SkillsSection';
import ExperienceSection from '@/components/ExperienceSection';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import { PROFILE, PROJECTS } from '@/lib/portfolio';

export const metadata: Metadata = {
  title: 'LE Long — Full-Stack AI Software Engineer & Technical Trainer',
  description:
    'Portfolio of LE Long, ENSIMAG Software Engineer with 25+ years building applied AI pipelines, full-stack web & mobile apps, and 24x7 distributed systems.',
  openGraph: {
    title: 'LE Long — Full-Stack AI Software Engineer & Technical Trainer',
    description:
      'ENSIMAG Software Engineer with 25+ years building applied AI pipelines, full-stack web & mobile apps, and 24x7 distributed systems.',
    type: 'website',
    url: '/',
    images: [
      {
        url: '/images/projects/ai-vision-agent.svg',
        width: 1200,
        height: 900,
        alt: 'LE Long Portfolio Showcase',
      },
    ],
  },
};

export default function HomePage() {
  const spotlightProject = PROJECTS[0];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-between lg:col-span-7">
                <MotionReveal>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    {PROFILE.education} · France &amp; Remote
                  </p>

                  <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-zinc-50 [text-wrap:balance]">
                    {PROFILE.name} — {PROFILE.headline}
                  </h1>

                  <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
                    {PROFILE.bio}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href="#projects"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                      View Work
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <Link
                      href="#contact"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                    >
                      Contact
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </MotionReveal>
              </div>

              <div className="lg:col-span-5">
                <MotionReveal delay={0.08} className="h-full">
                  <Link
                    href={`/projects/${spotlightProject.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-zinc-700"
                  >
                    <div className="relative min-h-[260px] flex-1 overflow-hidden bg-zinc-900">
                      <Image
                        src={spotlightProject.thumbnail}
                        alt={spotlightProject.thumbnailAlt}
                        fill
                        priority
                        referrerPolicy="no-referrer"
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                          Featured Case Study
                        </p>
                        <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {spotlightProject.title}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-zinc-400 dark:group-hover:text-blue-400"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </MotionReveal>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-4 border-t border-zinc-200 pt-8 sm:grid-cols-4 dark:border-zinc-800">
              {PROFILE.keyMetrics.map((metric) => (
                <div key={metric.label}>
                  <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums sm:text-3xl dark:text-zinc-50">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ProjectsGrid />
        <SkillsSection />
        <ExperienceSection />
        <ContactForm />
      </main>

      <Footer />
    </div>
  );
}
