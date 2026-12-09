import type {
  CompactCvDocument,
  CompactCvExperienceItem,
  CompactCvInfoItem,
  CompactCvSkillLine,
} from './cv';

export function serializeCompactCvToMarkdown(cv: CompactCvDocument): string {
  const isFr = cv.locale === 'fr';

  const labels = isFr
    ? {
        headline: 'Titre',
        location: 'Localisation',
        focus: 'Axes',
        web: 'Site',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      }
    : {
        headline: 'Headline',
        location: 'Location',
        focus: 'Focus',
        web: 'Web',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      };

  const colon = isFr ? ' :' : ':';

  const lines: string[] = [
    `# ${cv.name}`,
    '',
    `**${labels.headline}${colon}** ${cv.headline}`,
    ...(cv.locationLine
      ? [`**${labels.location}${colon}** ${cv.locationLine}`]
      : []),
    ...(cv.focusLine ? [`**${labels.focus}${colon}** ${cv.focusLine}`] : []),
    `**${labels.web}${colon}** ${cv.websiteUrl}`,
    `**${labels.linkedin}${colon}** ${cv.linkedinUrl}`,
    `**${labels.github}${colon}** ${cv.githubUrl}`,
    '',
    `## ${cv.headings.summary}`,
    cv.summary,
    '',
    `## ${cv.headings.skills}`,
    ...cv.skillLines.map((skill) =>
      skill.keywords
        ? `- **${skill.category}${colon}** ${skill.keywords}`
        : `- **${skill.category}**`
    ),
    '',
    `## ${cv.headings.experience}`,
  ];

  cv.experience.forEach((role, idx) => {
    const durationPart = role.duration ? ` (${role.duration})` : '';
    lines.push(
      `### ${role.title} | ${role.organization} | ${role.period}${durationPart}`
    );
    role.bullets.forEach((bullet) => {
      lines.push(`- ${bullet}`);
    });
    if (idx < cv.experience.length - 1) {
      lines.push('');
    }
  });

  lines.push('');
  lines.push(`## ${cv.headings.educationAndInfo}`);
  cv.infoItems.forEach((item) => {
    lines.push(`- **${item.label}${colon}** ${item.text}`);
  });

  return lines.join('\n');
}

function normalizeKey(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function parseLabeledLine(line: string): { label: string; value: string } | null {
  const cleaned = line.replace(/^[-*]\s+/, '').trim();
  const boldMatch = cleaned.match(/^\*\*(.+?)\*\*\s*(.*)$/);
  if (boldMatch) {
    const rawBold = boldMatch[1].trim();
    const rest = boldMatch[2].trim();
    const hasTrailingColon = rawBold.endsWith(':');
    const hasLeadingColonInRest = rest.startsWith(':');
    const cleanLabel = rawBold.replace(/\s*:\s*$/, '').trim();
    const cleanValue = rest.replace(/^:\s*/, '').trim();

    if (!hasTrailingColon && !hasLeadingColonInRest && !cleanValue) {
      // Bold-only line without colon separator (e.g. "- **Design Patterns POO...**")
      return { label: cleanLabel, value: '' };
    }

    return { label: cleanLabel, value: cleanValue };
  }

  const colonIdx = cleaned.indexOf(':');
  if (colonIdx > 0) {
    return {
      label: cleaned.slice(0, colonIdx).trim(),
      value: cleaned.slice(colonIdx + 1).trim(),
    };
  }

  return null;
}

function parseRoleHeader(rawHeader: string): Omit<CompactCvExperienceItem, 'bullets'> {
  const parts = rawHeader.split('|').map((part) => part.trim());
  const title = parts[0] || '';
  const organization = parts[1] || '';
  const periodRaw = parts.slice(2).join(' | ').trim();

  const durationMatch = periodRaw.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (durationMatch) {
    return {
      title,
      organization,
      period: durationMatch[1].trim(),
      duration: durationMatch[2].trim(),
    };
  }

  return {
    title,
    organization,
    period: periodRaw,
    duration: '',
  };
}

interface RawSection {
  heading: string;
  lines: string[];
}

function classifySection(
  heading: string,
  index: number
): 'summary' | 'skills' | 'experience' | 'educationAndInfo' {
  const norm = normalizeKey(heading);
  if (norm.includes('profil') || norm.includes('summary') || norm.includes('resume')) {
    return 'summary';
  }
  if (norm.includes('skill') || norm.includes('competence')) {
    return 'skills';
  }
  if (norm.includes('experience') || norm.includes('parcours')) {
    return 'experience';
  }
  if (
    norm.includes('education') ||
    norm.includes('formation') ||
    norm.includes('langue') ||
    norm.includes('detail') ||
    norm.includes('info')
  ) {
    return 'educationAndInfo';
  }

  const order: Array<'summary' | 'skills' | 'experience' | 'educationAndInfo'> = [
    'summary',
    'skills',
    'experience',
    'educationAndInfo',
  ];
  return order[index] ?? 'educationAndInfo';
}

export function parseCompactCvFromMarkdown(
  markdown: string,
  fallback: CompactCvDocument
): CompactCvDocument {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');

  let name = fallback.name;
  let headline = fallback.headline;
  let locationLine = fallback.locationLine;
  let sawLocationField = false;
  let sawFocusField = false;
  let sawHeaderField = false;
  let focusLine = fallback.focusLine;
  let websiteUrl = fallback.websiteUrl;
  let linkedinUrl = fallback.linkedinUrl;
  let githubUrl = fallback.githubUrl;

  const sections: RawSection[] = [];
  let currentSection: RawSection | null = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('# ') && !trimmed.startsWith('## ')) {
      const parsedName = trimmed.slice(2).trim();
      if (parsedName) {
        name = parsedName;
      }
      continue;
    }

    if (trimmed.startsWith('## ') && !trimmed.startsWith('### ')) {
      currentSection = {
        heading: trimmed.slice(3).trim(),
        lines: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (!currentSection) {
      if (!trimmed) continue;
      const kv = parseLabeledLine(trimmed);
      if (kv) {
        const key = normalizeKey(kv.label);
        if (key === 'headline' || key === 'titre') {
          headline = kv.value;
          sawHeaderField = true;
        } else if (
          key === 'location' ||
          key === 'localisation' ||
          key === 'mobilite'
        ) {
          locationLine = kv.value;
          sawLocationField = true;
          sawHeaderField = true;
        } else if (key === 'focus' || key === 'axes') {
          focusLine = kv.value;
          sawFocusField = true;
          sawHeaderField = true;
        } else if (key === 'web' || key === 'site' || key === 'website') {
          websiteUrl = kv.value;
          sawHeaderField = true;
        } else if (key === 'linkedin') {
          linkedinUrl = kv.value;
          sawHeaderField = true;
        } else if (key === 'github') {
          githubUrl = kv.value;
          sawHeaderField = true;
        }
      }
      continue;
    }

    currentSection.lines.push(rawLine);
  }

  if (sawHeaderField && !sawLocationField) {
    locationLine = '';
  }
  if (sawHeaderField && !sawFocusField) {
    focusLine = '';
  }

  const headings = { ...fallback.headings };
  let summary = fallback.summary;
  let skillLines: CompactCvSkillLine[] = fallback.skillLines;
  let experience: CompactCvExperienceItem[] = fallback.experience;
  let infoItems: CompactCvInfoItem[] = fallback.infoItems;

  sections.forEach((section, index) => {
    const kind = classifySection(section.heading, index);

    if (kind === 'summary') {
      if (section.heading) headings.summary = section.heading;
      const body = section.lines
        .map((l) => l.trim())
        .filter(Boolean)
        .join(' ');
      summary = body;
      return;
    }

    if (kind === 'skills') {
      if (section.heading) headings.skills = section.heading;
      const parsedSkills: CompactCvSkillLine[] = [];
      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;
        const parsed = parseLabeledLine(trimmed);
        if (parsed) {
          parsedSkills.push({
            category: parsed.label,
            keywords: parsed.value,
          });
        } else {
          parsedSkills.push({
            category: '',
            keywords: trimmed.replace(/^[-*]\s+/, ''),
          });
        }
      }
      skillLines = parsedSkills;
      return;
    }

    if (kind === 'experience') {
      if (section.heading) headings.experience = section.heading;
      const parsedRoles: CompactCvExperienceItem[] = [];
      let activeRole: CompactCvExperienceItem | null = null;

      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('### ')) {
          const roleMeta = parseRoleHeader(trimmed.slice(4).trim());
          activeRole = {
            ...roleMeta,
            bullets: [],
          };
          parsedRoles.push(activeRole);
          continue;
        }

        if (activeRole) {
          const bulletText = trimmed.replace(/^[-*]\s+/, '').trim();
          if (bulletText) {
            activeRole.bullets.push(bulletText);
          }
        }
      }
      experience = parsedRoles;
      return;
    }

    if (kind === 'educationAndInfo') {
      if (section.heading) headings.educationAndInfo = section.heading;
      const parsedInfo: CompactCvInfoItem[] = [];
      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;
        const parsed = parseLabeledLine(trimmed);
        if (parsed) {
          parsedInfo.push({
            label: parsed.label,
            text: parsed.value,
          });
        } else {
          parsedInfo.push({
            label: fallback.locale === 'fr' ? 'Info' : 'Info',
            text: trimmed.replace(/^[-*]\s+/, ''),
          });
        }
      }
      infoItems = parsedInfo;
    }
  });

  return {
    ...fallback,
    name,
    headline,
    locationLine,
    focusLine,
    websiteUrl,
    linkedinUrl,
    githubUrl,
    headings,
    summary,
    skillLines,
    experience,
    infoItems,
  };
}
