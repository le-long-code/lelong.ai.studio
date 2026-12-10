import Link from 'next/link';
import { FileText } from 'lucide-react';
import MotionReveal from '@/components/MotionReveal';
import { getExperienceTimeline, getProfile } from '@/lib/portfolio';
import { getCvHref, getDictionary, type Locale } from '@/lib/i18n';
import { getExperienceEraAccent } from '@/lib/theme-accents';

interface ExperienceSectionProps {
  locale?: Locale;
  introOverride?: {
    eyebrow?: string;
    title?: string;
    description?: string;
    ctaLabel?: string;
    ctaHref?: string;
  };
}

export default function ExperienceSection({
  locale = 'en',
  introOverride,
}: ExperienceSectionProps) {
  const profile = getProfile(locale);
  const timeline = getExperienceTimeline(locale);
  const dict = getDictionary(locale);

  return (
    <section id="experience" className="scroll-mt-20 border-t border-zinc-200 py-20 dark:border-zinc-800/80">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
              {introOverride?.eyebrow ?? dict.experience.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 [text-wrap:balance]">
              {introOverride?.title ?? dict.experience.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {introOverride?.description ??
                `${profile.education} — ${dict.experience.descriptionPrefix}`}
            </p>
          </div>

          <Link
            href={introOverride?.ctaHref ?? getCvHref(locale)}
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:text-white md:self-auto"
          >
            <FileText className="h-4 w-4 text-blue-600 dark:text-cyan-400" aria-hidden="true" />
            {introOverride?.ctaLabel ?? dict.experience.cvCta}
          </Link>
        </div>

        <div className="relative mt-12 space-y-8 md:pl-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-[11px] top-6 hidden w-px bg-gradient-to-b from-indigo-500/60 via-cyan-500/40 to-amber-500/60 md:block"
          />

          {timeline.map((role, idx) => {
            const accent = getExperienceEraAccent(role.period);

            return (
              <MotionReveal key={role.period} inView delay={idx * 0.06}>
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className={`absolute -left-8 top-8 hidden h-3.5 w-3.5 rounded-full ring-4 ring-[#FAFAFA] md:block dark:ring-[#09090B] ${accent.timelineDotClass}`}
                  />

                  <article
                    className={`overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 dark:border-zinc-800 dark:bg-[#111114] ${accent.borderHoverClass}`}
                  >
                    <div className={`h-[2px] w-full bg-gradient-to-r ${accent.topAccentGradientClass}`} />
                    <div className={`grid grid-cols-1 gap-6 bg-gradient-to-br p-6 md:grid-cols-12 md:p-8 ${accent.softWashClass}`}>
                      <div className="md:col-span-4">
                        <p className={`font-mono text-sm font-semibold tabular-nums ${accent.textClass}`}>
                          {role.period}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                          {role.duration ? `${role.duration} · ${role.location}` : role.location}
                        </p>
                        <h3 className="mt-3 font-display text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                          {role.title}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          {role.organization}
                        </p>
                      </div>

                      <div className="md:col-span-8">
                        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {role.summary}
                        </p>

                        <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                          {role.highlights.map((highlight) => (
                            <li key={highlight} className="flex gap-3">
                              <span
                                className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${accent.bulletClass}`}
                                aria-hidden="true"
                              />
                              <span>{highlight}</span>
                            </li>
                          ))}
                        </ul>

                        {role.missions && role.missions.length > 0 && (
                          <div className="mt-6 border-t border-zinc-200/70 pt-5 dark:border-zinc-800/80">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                              {dict.experience.keyClientsHeading}
                            </h4>
                            <div className="mt-3 divide-y divide-zinc-200/60 dark:divide-zinc-800/70">
                              {role.missions.map((mission) => (
                                <div
                                  key={mission.client}
                                  className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <div>
                                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                      {mission.client}
                                    </span>
                                    {mission.note && (
                                      <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                                        · {mission.note}
                                      </span>
                                    )}
                                    <p className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                                      {mission.period} · {mission.team}
                                    </p>
                                  </div>
                                  <p className="font-mono text-xs text-zinc-600 dark:text-zinc-300">
                                    {mission.stack}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                </div>
              </MotionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
