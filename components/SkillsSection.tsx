import MotionReveal from '@/components/MotionReveal';
import { getProfile, getSkillGroups } from '@/lib/portfolio';
import { getDictionary, type Locale } from '@/lib/i18n';
import { getSkillGroupAccent } from '@/lib/theme-accents';

interface SkillsSectionProps {
  locale?: Locale;
  introOverride?: {
    eyebrow?: string;
    title?: string;
    description?: string;
  };
}

export default function SkillsSection({
  locale = 'en',
  introOverride,
}: SkillsSectionProps) {
  const profile = getProfile(locale);
  const skillGroups = getSkillGroups(locale);
  const dict = getDictionary(locale);

  const softSkillsAccent = getSkillGroupAccent('05');
  const detailsAccent = getSkillGroupAccent('06');

  return (
    <section id="skills" className="scroll-mt-20 border-t border-zinc-200 py-20 dark:border-zinc-800/80">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {introOverride?.eyebrow ?? dict.skills.eyebrow}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50 [text-wrap:balance]">
            {introOverride?.title ?? dict.skills.heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            {introOverride?.description ?? dict.skills.description}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {skillGroups.map((group, idx) => {
            const accent = getSkillGroupAccent(group.index);
            return (
              <MotionReveal key={group.index} inView delay={idx * 0.04}>
                <div
                  className={`h-full overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 dark:border-zinc-800 dark:bg-[#111114] ${accent.borderHoverClass}`}
                >
                  <div className={`h-[2px] w-full bg-gradient-to-r ${accent.topAccentGradientClass}`} />
                  <div className={`bg-gradient-to-br p-6 ${accent.softWashClass}`}>
                    <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200/70 pb-4 dark:border-zinc-800/80">
                      <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                        <span className={`mr-2 font-mono text-sm font-semibold tabular-nums ${accent.textClass}`}>
                          {group.index}.
                        </span>
                        {group.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                      {group.summary}
                    </p>
                    <ul className="mt-4 divide-y divide-zinc-200/60 dark:divide-zinc-800/70">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </MotionReveal>
            );
          })}

          <MotionReveal inView delay={0.16}>
            <div
              className={`h-full overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 dark:border-zinc-800 dark:bg-[#111114] ${softSkillsAccent.borderHoverClass}`}
            >
              <div className={`h-[2px] w-full bg-gradient-to-r ${softSkillsAccent.topAccentGradientClass}`} />
              <div className={`bg-gradient-to-br p-6 ${softSkillsAccent.softWashClass}`}>
                <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200/70 pb-4 dark:border-zinc-800/80">
                  <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                    <span className={`mr-2 font-mono text-sm font-semibold tabular-nums ${softSkillsAccent.textClass}`}>
                      05.
                    </span>
                    {dict.skills.softSkillsTitle}
                  </h3>
                </div>
                <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                  {dict.skills.softSkillsSummary}
                </p>
                <ul className="mt-4 divide-y divide-zinc-200/60 dark:divide-zinc-800/70">
                  {profile.softSkills.map((item) => (
                    <li
                      key={item}
                      className="py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </MotionReveal>

          <MotionReveal inView delay={0.2}>
            <div
              className={`h-full overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors duration-150 dark:border-zinc-800 dark:bg-[#111114] ${detailsAccent.borderHoverClass}`}
            >
              <div className={`h-[2px] w-full bg-gradient-to-r ${detailsAccent.topAccentGradientClass}`} />
              <div className={`bg-gradient-to-br p-6 ${detailsAccent.softWashClass}`}>
                <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200/70 pb-4 dark:border-zinc-800/80">
                  <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                    <span className={`mr-2 font-mono text-sm font-semibold tabular-nums ${detailsAccent.textClass}`}>
                      06.
                    </span>
                    {dict.skills.detailsTitle}
                  </h3>
                </div>
                <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                  {dict.skills.detailsSummary}
                </p>
                <ul className="mt-4 divide-y divide-zinc-200/60 dark:divide-zinc-800/70">
                  <li className="py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    {locale === 'fr' ? 'Formation' : 'Education'}: {profile.education}
                  </li>
                  <li className="py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    {dict.skills.languagesLabel}: {profile.languages.join(' · ')}
                  </li>
                  <li className="py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    {dict.skills.interestsLabel}: {profile.interests.join(' · ')}
                  </li>
                  <li className="py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    {dict.skills.detailsLabel}: {profile.practicalDetails.join(' · ')}
                  </li>
                </ul>
              </div>
            </div>
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
