import type { ProjectCategory } from './portfolio';

export type AccentDomain =
  | 'ai-studio-network'
  | 'ai-studio-coaching'
  | 'ai-vision'
  | 'community-platform'
  | 'web-mobile'
  | 'aviation-critical'
  | 'servant-infra'
  | 'devops-security'
  | 'leadership';

export interface DomainAccentTokens {
  domain: AccentDomain;
  textClass: string;
  hoverTextClass: string;
  bulletClass: string;
  borderHoverClass: string;
  topAccentGradientClass: string;
  softWashClass: string;
  timelineDotClass: string;
  svgPrimaryHex: string;
  svgSecondaryHex: string;
}

const DOMAIN_ACCENTS: Record<AccentDomain, DomainAccentTokens> = {
  'ai-studio-network': {
    domain: 'ai-studio-network',
    textClass: 'text-rose-700 dark:text-rose-400',
    hoverTextClass: 'group-hover:text-rose-700 dark:group-hover:text-rose-400',
    bulletClass: 'bg-rose-600 dark:bg-rose-400',
    borderHoverClass: 'hover:border-rose-300 dark:hover:border-rose-500/40',
    topAccentGradientClass: 'from-rose-600 via-indigo-500 to-sky-500',
    softWashClass:
      'from-rose-500/[0.06] via-indigo-500/[0.04] to-transparent dark:from-rose-500/[0.11] dark:via-indigo-500/[0.06] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-rose-500 to-indigo-500',
    svgPrimaryHex: '#E11D48',
    svgSecondaryHex: '#6366F1',
  },
  'ai-studio-coaching': {
    domain: 'ai-studio-coaching',
    textClass: 'text-teal-700 dark:text-teal-400',
    hoverTextClass: 'group-hover:text-teal-700 dark:group-hover:text-teal-400',
    bulletClass: 'bg-teal-600 dark:bg-teal-400',
    borderHoverClass: 'hover:border-teal-300 dark:hover:border-teal-500/40',
    topAccentGradientClass: 'from-teal-600 via-cyan-500 to-blue-500',
    softWashClass:
      'from-teal-500/[0.06] via-cyan-500/[0.04] to-transparent dark:from-teal-500/[0.11] dark:via-cyan-500/[0.06] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-teal-500 to-blue-500',
    svgPrimaryHex: '#0D9488',
    svgSecondaryHex: '#0EA5E9',
  },
  'ai-vision': {
    domain: 'ai-vision',
    textClass: 'text-indigo-600 dark:text-cyan-400',
    hoverTextClass: 'group-hover:text-indigo-600 dark:group-hover:text-cyan-400',
    bulletClass: 'bg-indigo-600 dark:bg-cyan-400',
    borderHoverClass: 'hover:border-indigo-300 dark:hover:border-cyan-500/40',
    topAccentGradientClass: 'from-indigo-600 via-blue-500 to-cyan-400',
    softWashClass:
      'from-indigo-500/[0.07] via-cyan-500/[0.04] to-transparent dark:from-indigo-500/[0.12] dark:via-cyan-500/[0.06] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-indigo-500 to-cyan-400',
    svgPrimaryHex: '#4F46E5',
    svgSecondaryHex: '#06B6D4',
  },
  'community-platform': {
    domain: 'community-platform',
    textClass: 'text-blue-600 dark:text-sky-400',
    hoverTextClass: 'group-hover:text-blue-600 dark:group-hover:text-sky-400',
    bulletClass: 'bg-blue-600 dark:bg-sky-400',
    borderHoverClass: 'hover:border-blue-300 dark:hover:border-sky-500/40',
    topAccentGradientClass: 'from-blue-600 via-sky-500 to-teal-400',
    softWashClass:
      'from-blue-500/[0.07] via-sky-500/[0.04] to-transparent dark:from-blue-500/[0.12] dark:via-sky-500/[0.06] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-blue-600 to-sky-400',
    svgPrimaryHex: '#2563EB',
    svgSecondaryHex: '#0EA5E9',
  },
  'web-mobile': {
    domain: 'web-mobile',
    textClass: 'text-emerald-700 dark:text-emerald-400',
    hoverTextClass: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-400',
    bulletClass: 'bg-emerald-600 dark:bg-emerald-400',
    borderHoverClass: 'hover:border-emerald-300 dark:hover:border-emerald-500/40',
    topAccentGradientClass: 'from-emerald-600 via-teal-500 to-cyan-400',
    softWashClass:
      'from-emerald-500/[0.07] via-teal-500/[0.04] to-transparent dark:from-emerald-500/[0.12] dark:via-teal-500/[0.06] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-emerald-500 to-teal-400',
    svgPrimaryHex: '#059669',
    svgSecondaryHex: '#14B8A6',
  },
  'aviation-critical': {
    domain: 'aviation-critical',
    textClass: 'text-amber-700 dark:text-amber-400',
    hoverTextClass: 'group-hover:text-amber-700 dark:group-hover:text-amber-400',
    bulletClass: 'bg-amber-600 dark:bg-amber-400',
    borderHoverClass: 'hover:border-amber-300 dark:hover:border-amber-500/40',
    topAccentGradientClass: 'from-amber-600 via-orange-500 to-sky-500',
    softWashClass:
      'from-amber-500/[0.07] via-sky-500/[0.04] to-transparent dark:from-amber-500/[0.12] dark:via-sky-500/[0.05] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-amber-500 to-sky-500',
    svgPrimaryHex: '#D97706',
    svgSecondaryHex: '#0284C7',
  },
  'servant-infra': {
    domain: 'servant-infra',
    textClass: 'text-sky-700 dark:text-cyan-400',
    hoverTextClass: 'group-hover:text-sky-700 dark:group-hover:text-cyan-400',
    bulletClass: 'bg-sky-600 dark:bg-cyan-400',
    borderHoverClass: 'hover:border-sky-300 dark:hover:border-cyan-500/40',
    topAccentGradientClass: 'from-sky-600 via-teal-500 to-indigo-500',
    softWashClass:
      'from-sky-500/[0.07] via-teal-500/[0.04] to-transparent dark:from-sky-500/[0.12] dark:via-teal-500/[0.06] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-sky-500 to-teal-400',
    svgPrimaryHex: '#0284C7',
    svgSecondaryHex: '#14B8A6',
  },
  'devops-security': {
    domain: 'devops-security',
    textClass: 'text-amber-700 dark:text-amber-400',
    hoverTextClass: 'group-hover:text-amber-700 dark:group-hover:text-amber-400',
    bulletClass: 'bg-amber-600 dark:bg-amber-400',
    borderHoverClass: 'hover:border-amber-300 dark:hover:border-amber-500/40',
    topAccentGradientClass: 'from-amber-500 via-orange-500 to-rose-500',
    softWashClass:
      'from-amber-500/[0.06] via-orange-500/[0.03] to-transparent dark:from-amber-500/[0.1] dark:via-orange-500/[0.05] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-amber-500 to-rose-500',
    svgPrimaryHex: '#D97706',
    svgSecondaryHex: '#F97316',
  },
  leadership: {
    domain: 'leadership',
    textClass: 'text-sky-700 dark:text-sky-400',
    hoverTextClass: 'group-hover:text-sky-700 dark:group-hover:text-sky-400',
    bulletClass: 'bg-sky-600 dark:bg-sky-400',
    borderHoverClass: 'hover:border-sky-300 dark:hover:border-sky-500/40',
    topAccentGradientClass: 'from-sky-600 via-indigo-500 to-emerald-500',
    softWashClass:
      'from-sky-500/[0.06] via-indigo-500/[0.03] to-transparent dark:from-sky-500/[0.1] dark:via-indigo-500/[0.05] dark:to-transparent',
    timelineDotClass: 'bg-gradient-to-br from-sky-500 to-indigo-500',
    svgPrimaryHex: '#0284C7',
    svgSecondaryHex: '#4F46E5',
  },
};

export function getProjectAccent(slug: string, category?: ProjectCategory): DomainAccentTokens {
  switch (slug) {
    case 'fraise-ai-studio':
      return DOMAIN_ACCENTS['ai-studio-network'];
    case 'formations-ai-studio':
      return DOMAIN_ACCENTS['ai-studio-coaching'];
    case 'servant-ai-studio':
      return DOMAIN_ACCENTS['servant-infra'];
    case 'ai-vision-agent-pipeline':
      return DOMAIN_ACCENTS['ai-vision'];
    case 'hackathon-community-platform':
      return DOMAIN_ACCENTS['community-platform'];
    case 'fullstack-lms-mobile-suite':
      return DOMAIN_ACCENTS['web-mobile'];
    case 'aviation-core-distribution':
      return DOMAIN_ACCENTS['aviation-critical'];
    default:
      if (category === 'ai-studio') return DOMAIN_ACCENTS['ai-studio-network'];
      if (category === 'ai-vision') return DOMAIN_ACCENTS['ai-vision'];
      if (category === 'web-mobile') return DOMAIN_ACCENTS['web-mobile'];
      return DOMAIN_ACCENTS['community-platform'];
  }
}

export function getSkillGroupAccent(index: string): DomainAccentTokens {
  switch (index) {
    case '01':
      return DOMAIN_ACCENTS['ai-vision'];
    case '02':
      return DOMAIN_ACCENTS['web-mobile'];
    case '03':
      return DOMAIN_ACCENTS['community-platform'];
    case '04':
      return DOMAIN_ACCENTS['devops-security'];
    case '05':
      return DOMAIN_ACCENTS['leadership'];
    case '06':
    default:
      return DOMAIN_ACCENTS['aviation-critical'];
  }
}

export function getExperienceEraAccent(period: string): DomainAccentTokens {
  if (period.startsWith('1998')) {
    return DOMAIN_ACCENTS['aviation-critical'];
  }
  if (period.startsWith('2007')) {
    return DOMAIN_ACCENTS['web-mobile'];
  }
  return DOMAIN_ACCENTS['ai-vision'];
}

export function getStudioAccent(domain: AccentDomain): DomainAccentTokens {
  return DOMAIN_ACCENTS[domain] ?? DOMAIN_ACCENTS['ai-vision'];
}

