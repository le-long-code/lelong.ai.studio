import Link from 'next/link';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import ResilientImage from '@/components/ResilientImage';
import Navbar from '@/components/Navbar';
import MotionReveal from '@/components/MotionReveal';
import { HeroTopologyBackdrop } from '@/components/AnimatedProjectDiagram';
import ProjectsGrid from '@/components/ProjectsGrid';
import SkillsSection from '@/components/SkillsSection';
import ExperienceSection from '@/components/ExperienceSection';
import AiStudioSection from '@/components/AiStudioSection';
import ContactForm from '@/components/ContactForm';
import Footer from '@/components/Footer';
import LocaleHtmlLang from '@/components/LocaleHtmlLang';
import TopicIntentLinks from '@/components/TopicIntentLinks';
import type {
  HomeSectionOverrides,
  MergedProjectItem,
} from '@/lib/cms-client-resolver';
import { getProfile, HERO_WORKSPACE_IMAGE } from '@/lib/portfolio';
import { getDictionary, type Locale } from '@/lib/i18n';

interface HomePageContentProps {
  locale: Locale;
  projects: MergedProjectItem[];
  sectionOverrides: HomeSectionOverrides;
}

const METRIC_GRADIENTS = [
  'from-indigo-600 via-blue-500 to-cyan-400',
  'from-emerald-600 via-teal-500 to-cyan-400',
  'from-blue-600 via-sky-500 to-indigo-400',
  'from-amber-500 via-orange-500 to-sky-500',
];

export default function HomePageContent({
  locale,
  projects,
  sectionOverrides,
}: HomePageContentProps) {
  const profile = getProfile(locale);
  const dict = getDictionary(locale);

  const hero = sectionOverrides.hero;
  const projectsIntro = sectionOverrides.projectsIntro
    ? {
        eyebrow: sectionOverrides.projectsIntro.eyebrow,
        title: sectionOverrides.projectsIntro.title,
        description:
          sectionOverrides.projectsIntro.body ??
          sectionOverrides.projectsIntro.subtitle,
      }
    : undefined;
  const skillsIntro = sectionOverrides.skillsIntro
    ? {
        eyebrow: sectionOverrides.skillsIntro.eyebrow,
        title: sectionOverrides.skillsIntro.title,
        description:
          sectionOverrides.skillsIntro.body ??
          sectionOverrides.skillsIntro.subtitle,
      }
    : undefined;
  const experienceIntro = sectionOverrides.experienceIntro
    ? {
        eyebrow: sectionOverrides.experienceIntro.eyebrow,
        title: sectionOverrides.experienceIntro.title,
        description:
          sectionOverrides.experienceIntro.body ??
          sectionOverrides.experienceIntro.subtitle,
        ctaLabel: sectionOverrides.experienceIntro.ctaLabel,
        ctaHref: sectionOverrides.experienceIntro.ctaHref,
      }
    : undefined;
  const contactIntro = sectionOverrides.contactIntro
    ? {
        eyebrow: sectionOverrides.contactIntro.eyebrow,
        title: sectionOverrides.contactIntro.title,
        description:
          sectionOverrides.contactIntro.body ??
          sectionOverrides.contactIntro.subtitle,
      }
    : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <LocaleHtmlLang locale={locale} />
      <Navbar locale={locale} />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="hero-atmospheric-glow relative overflow-hidden py-16 sm:py-20 lg:py-24">
          <HeroTopologyBackdrop />

          <div className="relative z-10 mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-between lg:col-span-7">
                <MotionReveal>
                  <p className="text-sm font-medium text-indigo-600 dark:text-cyan-400">
                    {hero?.eyebrow ?? dict.hero.locationTag}
                  </p>

                  <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-zinc-50 [text-wrap:balance]">
                    <span className="uppercase tracking-[0.02em]">
                      {profile.name}
                    </span>{' '}
                    — {hero?.title ?? profile.headline}
                  </h1>

                  <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
                    {hero?.body ?? profile.bio}
                  </p>

                  <p className="mt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    {hero?.subtitle ?? dict.hero.availabilityLine}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <Link
                      href={hero?.ctaHref ?? '#projects'}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                      {hero?.ctaLabel ?? dict.hero.viewWorkCta}
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <Link
                      href={hero?.secondaryCtaHref ?? '#contact'}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-300 bg-white/90 px-5 py-2.5 text-sm font-semibold text-zinc-900 whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-150 hover:border-zinc-400 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
                    >
                      {hero?.secondaryCtaLabel ?? dict.hero.contactCta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>

                  <TopicIntentLinks
                    heading={dict.hero.engagementLabel}
                    paths={dict.hero.engagementPaths}
                  />
                </MotionReveal>
              </div>

              <div className="lg:col-span-5">
                <MotionReveal delay={0.08} className="h-full">
                  <Link
                    href="#experience"
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 hover:border-indigo-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-[#111114] dark:hover:border-cyan-500/40"
                  >
                    <div className="h-[3px] w-full bg-gradient-to-r from-indigo-600 via-cyan-500 to-emerald-500" />
                    <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden bg-zinc-900 lg:aspect-auto lg:min-h-[300px]">
                      <ResilientImage
                        src={HERO_WORKSPACE_IMAGE}
                        alt={dict.hero.workspaceAlt}
                        fallbackTitle={dict.hero.workspaceTitle}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-indigo-600 dark:text-cyan-400">
                          {dict.hero.workspaceEyebrow}
                        </p>
                        <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {dict.hero.workspaceTitle}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:text-zinc-400 dark:group-hover:text-cyan-400"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </MotionReveal>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-zinc-200 pt-8 sm:grid-cols-4 dark:border-zinc-800">
              {profile.keyMetrics.map((metric, idx) => (
                <div key={metric.label} className="space-y-2">
                  <div
                    aria-hidden="true"
                    className={`h-0.5 w-10 rounded-full bg-gradient-to-r ${METRIC_GRADIENTS[idx % METRIC_GRADIENTS.length]}`}
                  />
                  <p className="font-mono text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums sm:text-3xl dark:text-zinc-50">
                    {metric.value}
                  </p>
                  <p className="text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ProjectsGrid
          locale={locale}
          projects={projects}
          introOverride={projectsIntro}
        />
        <SkillsSection locale={locale} introOverride={skillsIntro} />
        <ExperienceSection locale={locale} introOverride={experienceIntro} />
        <AiStudioSection locale={locale} />
        <ContactForm locale={locale} introOverride={contactIntro} />
      </main>

      <Footer locale={locale} />
    </div>
  );
}
