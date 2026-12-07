import { FileText } from 'lucide-react';
import { getExperienceTimeline, getProfile } from '@/lib/portfolio';
import { getDictionary, type Locale } from '@/lib/i18n';

interface ExperienceSectionProps {
  locale?: Locale;
}

export default function ExperienceSection({ locale = 'en' }: ExperienceSectionProps) {
  const profile = getProfile(locale);
  const timeline = getExperienceTimeline(locale);
  const dict = getDictionary(locale);

  return (
    <section id="experience" className="scroll-mt-20 border-t border-zinc-200 py-20 dark:border-zinc-800/80">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {dict.experience.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 [text-wrap:balance]">
              {dict.experience.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {profile.education} — {dict.experience.descriptionPrefix}
            </p>
          </div>

          <a
            href={profile.cvPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-zinc-300 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:text-white md:self-auto"
          >
            <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            {dict.experience.cvCta}
          </a>
        </div>

        <div className="mt-12 space-y-8">
          {timeline.map((role) => (
            <article
              key={role.period}
              className="grid grid-cols-1 gap-6 rounded-xl border border-zinc-200 bg-white p-6 md:grid-cols-12 md:p-8 dark:border-zinc-800 dark:bg-[#111114]"
            >
              <div className="md:col-span-4">
                <p className="font-mono text-sm font-medium text-blue-600 tabular-nums dark:text-blue-400">
                  {role.period}
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {role.duration} · {role.location}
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
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-500" aria-hidden="true" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                {role.missions && role.missions.length > 0 && (
                  <div className="mt-6 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      {dict.experience.keyClientsHeading}
                    </h4>
                    <div className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800/70">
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
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
