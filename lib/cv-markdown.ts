import type {
  CvDocument,
  CvEducationItem,
  CvProjectHighlight,
  CvSkillCategory,
} from './cv';
import type { ExperienceRole } from './portfolio';

export function serializeCvToMarkdown(cv: CvDocument): string {
  const isFr = cv.locale === 'fr';
  const colon = isFr ? ' :' : ':';
  const headlineLabel = isFr ? 'Titre' : 'Headline';

  const lines: string[] = [
    `# ${cv.name}`,
    '',
    `**${headlineLabel}${colon}** ${cv.headline}`,
    ...(cv.contactBar.locationValue
      ? [
          `**${cv.contactBar.locationLabel}${colon}** ${cv.contactBar.locationValue}`,
        ]
      : []),
    ...(cv.contactBar.availabilityValue
      ? [
          `**${cv.contactBar.availabilityLabel}${colon}** ${cv.contactBar.availabilityValue}`,
        ]
      : []),
    ...(cv.contactBar.websiteUrl
      ? [
          `**${cv.contactBar.websiteLabel}${colon}** ${cv.contactBar.websiteUrl}`,
        ]
      : []),
    ...(cv.contactBar.linkedinUrl
      ? [
          `**${cv.contactBar.linkedinLabel}${colon}** ${cv.contactBar.linkedinUrl}`,
        ]
      : []),
    ...(cv.contactBar.githubUrl
      ? [
          `**${cv.contactBar.githubLabel}${colon}** ${cv.contactBar.githubUrl}`,
        ]
      : []),
    '',
    `## ${cv.headings.summary}`,
    cv.summary,
    '',
    `## ${cv.headings.skills}`,
  ];

  cv.skillCategories.forEach((skill, idx) => {
    lines.push(`### ${skill.category}`);
    skill.items.forEach((item) => {
      lines.push(`- ${item}`);
    });
    if (idx < cv.skillCategories.length - 1) {
      lines.push('');
    }
  });

  lines.push('');
  lines.push(`## ${cv.headings.experience}`);

  cv.experience.forEach((role, idx) => {
    const durationPart = role.duration ? ` (${role.duration})` : '';
    lines.push(
      `### ${role.title} | ${role.organization} | ${role.location} | ${role.period}${durationPart}`
    );
    if (role.summary) {
      lines.push(role.summary);
    }
    role.highlights.forEach((item) => {
      lines.push(`- ${item}`);
    });
    if (role.missions && role.missions.length > 0) {
      lines.push(`#### ${cv.headings.keyClients}`);
      role.missions.forEach((mission) => {
        const notePart = mission.note ? ` | ${mission.note}` : '';
        lines.push(
          `- **${mission.client}** | ${mission.period} | ${mission.team} | ${mission.stack}${notePart}`
        );
      });
    }
    if (idx < cv.experience.length - 1) {
      lines.push('');
    }
  });

  lines.push('');
  lines.push(`## ${cv.headings.projects}`);

  cv.selectedProjects.forEach((project, idx) => {
    const urlPart = project.url ? ` | ${project.url}` : '';
    lines.push(
      `### ${project.title} | ${project.role} | ${project.year}${urlPart}`
    );
    if (project.summary) {
      lines.push(project.summary);
    }
    if (project.stack) {
      lines.push(`- **Stack${colon}** ${project.stack}`);
    }
    if (idx < cv.selectedProjects.length - 1) {
      lines.push('');
    }
  });

  lines.push('');
  lines.push(`## ${cv.headings.education}`);

  cv.education.forEach((edu, idx) => {
    lines.push(`### ${edu.degree} | ${edu.institution}`);
    if (edu.details) {
      lines.push(edu.details);
    }
    if (idx < cv.education.length - 1) {
      lines.push('');
    }
  });

  lines.push('');
  lines.push(`## ${cv.headings.languagesAndDetails}`);
  if (cv.languages.length > 0) {
    lines.push(
      `- **${cv.languagesLabel}${colon}** ${cv.languages.join(', ')}`
    );
  }
  if (cv.softSkills.length > 0) {
    lines.push(
      `- **${cv.softSkillsLabel}${colon}** ${cv.softSkills.join(' · ')}`
    );
  }
  if (cv.details.length > 0) {
    lines.push(`- **${cv.detailsLabel}${colon}** ${cv.details.join(' · ')}`);
  }
  if (cv.interests.length > 0) {
    lines.push(
      `- **${cv.interestsLabel}${colon}** ${cv.interests.join(', ')}`
    );
  }

  return lines.join('\n');
}

function normalizeKey(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function parseLabeledLine(
  line: string
): { label: string; value: string } | null {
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

function splitPeriodAndDuration(periodRaw: string): {
  period: string;
  duration: string;
} {
  const durationMatch = periodRaw.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (durationMatch) {
    return {
      period: durationMatch[1].trim(),
      duration: durationMatch[2].trim(),
    };
  }

  return {
    period: periodRaw.trim(),
    duration: '',
  };
}

function parseRoleHeader(
  rawHeader: string
): Omit<ExperienceRole, 'summary' | 'highlights' | 'missions'> {
  const parts = rawHeader.split('|').map((part) => part.trim());

  if (parts.length >= 4) {
    const { period, duration } = splitPeriodAndDuration(
      parts.slice(3).join(' | ')
    );
    return {
      title: parts[0] || '',
      organization: parts[1] || '',
      location: parts[2] || '',
      period,
      duration,
    };
  }

  if (parts.length === 3) {
    const { period, duration } = splitPeriodAndDuration(parts[2]);
    return {
      title: parts[0] || '',
      organization: parts[1] || '',
      location: '',
      period,
      duration,
    };
  }

  return {
    title: parts[0] || '',
    organization: parts[1] || '',
    location: '',
    period: '',
    duration: '',
  };
}

function parseMissionLine(line: string): NonNullable<ExperienceRole['missions']>[number] {
  const cleaned = line.replace(/^[-*]\s+/, '').trim();
  const parts = cleaned.split('|').map((part) => part.trim());
  const client = (parts[0] || '').replace(/^\*\*(.+?)\*\*$/, '$1').trim();
  const period = parts[1] || '';
  const team = parts[2] || '';
  const stack = parts[3] || '';
  const note = parts.slice(4).join(' | ').trim() || undefined;

  return {
    client,
    period,
    team,
    stack,
    ...(note ? { note } : {}),
  };
}

interface RawSection {
  heading: string;
  lines: string[];
}

type CvSectionKind =
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'languagesAndDetails';

function classifySection(heading: string, index: number): CvSectionKind {
  const norm = normalizeKey(heading);
  if (
    norm.includes('profil') ||
    norm.includes('summary') ||
    norm.includes('resume')
  ) {
    return 'summary';
  }
  if (norm.includes('skill') || norm.includes('competence')) {
    return 'skills';
  }
  if (norm.includes('experience') || norm.includes('parcours')) {
    return 'experience';
  }
  if (
    norm.includes('project') ||
    norm.includes('projet') ||
    norm.includes('realisation')
  ) {
    return 'projects';
  }
  if (
    norm.includes('langue') ||
    norm.includes('language') ||
    norm.includes('leadership') ||
    norm.includes('detail') ||
    norm.includes('info') ||
    norm.includes('complement')
  ) {
    return 'languagesAndDetails';
  }
  if (norm.includes('education') || /\bformation\b/.test(norm)) {
    return 'education';
  }

  const order: CvSectionKind[] = [
    'summary',
    'skills',
    'experience',
    'projects',
    'education',
    'languagesAndDetails',
  ];
  return order[index] ?? 'languagesAndDetails';
}

export function parseCvFromMarkdown(
  markdown: string,
  fallback: CvDocument
): CvDocument {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');

  let name = fallback.name;
  let headline = fallback.headline;

  const contactBar = { ...fallback.contactBar };
  let sawHeaderField = false;
  let sawLocationField = false;
  let sawAvailabilityField = false;
  let sawWebsiteField = false;
  let sawLinkedinField = false;
  let sawGithubField = false;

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
          contactBar.locationLabel = kv.label;
          contactBar.locationValue = kv.value;
          sawLocationField = true;
          sawHeaderField = true;
        } else if (
          key === 'availability' ||
          key === 'disponibilite' ||
          key === 'focus' ||
          key === 'axes'
        ) {
          contactBar.availabilityLabel = kv.label;
          contactBar.availabilityValue = kv.value;
          sawAvailabilityField = true;
          sawHeaderField = true;
        } else if (
          key === 'web' ||
          key === 'site' ||
          key === 'site web' ||
          key === 'website'
        ) {
          contactBar.websiteLabel = kv.label;
          contactBar.websiteUrl = kv.value;
          sawWebsiteField = true;
          sawHeaderField = true;
        } else if (key === 'linkedin') {
          contactBar.linkedinLabel = kv.label;
          contactBar.linkedinUrl = kv.value;
          sawLinkedinField = true;
          sawHeaderField = true;
        } else if (key === 'github') {
          contactBar.githubLabel = kv.label;
          contactBar.githubUrl = kv.value;
          sawGithubField = true;
          sawHeaderField = true;
        }
      }
      continue;
    }

    currentSection.lines.push(rawLine);
  }

  if (sawHeaderField && !sawLocationField) {
    contactBar.locationValue = '';
  }
  if (sawHeaderField && !sawAvailabilityField) {
    contactBar.availabilityValue = '';
  }
  if (sawHeaderField && !sawWebsiteField) {
    contactBar.websiteUrl = '';
  }
  if (sawHeaderField && !sawLinkedinField) {
    contactBar.linkedinUrl = '';
  }
  if (sawHeaderField && !sawGithubField) {
    contactBar.githubUrl = '';
  }

  const headings = { ...fallback.headings };
  let summary = fallback.summary;
  let skillCategories: CvSkillCategory[] = fallback.skillCategories;
  let experience: ExperienceRole[] = fallback.experience;
  let selectedProjects: CvProjectHighlight[] = fallback.selectedProjects;
  let education: CvEducationItem[] = fallback.education;
  let languagesLabel = fallback.languagesLabel;
  let languages = fallback.languages;
  let softSkillsLabel = fallback.softSkillsLabel;
  let softSkills = fallback.softSkills;
  let detailsLabel = fallback.detailsLabel;
  let details = fallback.details;
  let interestsLabel = fallback.interestsLabel;
  let interests = fallback.interests;

  sections.forEach((section, index) => {
    const kind = classifySection(section.heading, index);

    if (kind === 'summary') {
      if (section.heading) headings.summary = section.heading;
      summary = section.lines
        .map((l) => l.trim())
        .filter(Boolean)
        .join(' ');
      return;
    }

    if (kind === 'skills') {
      if (section.heading) headings.skills = section.heading;
      const parsedSkills: CvSkillCategory[] = [];
      let activeCategory: CvSkillCategory | null = null;

      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('### ') && !trimmed.startsWith('#### ')) {
          activeCategory = {
            category: trimmed.slice(4).trim(),
            items: [],
            keywords: '',
          };
          parsedSkills.push(activeCategory);
          continue;
        }

        const itemText = trimmed.replace(/^[-*]\s+/, '').trim();
        if (!itemText) continue;

        if (!activeCategory) {
          activeCategory = {
            category: '',
            items: [],
            keywords: '',
          };
          parsedSkills.push(activeCategory);
        }

        activeCategory.items.push(itemText);
      }

      parsedSkills.forEach((cat) => {
        cat.keywords = cat.items.join(' · ');
      });
      skillCategories = parsedSkills;
      return;
    }

    if (kind === 'experience') {
      if (section.heading) headings.experience = section.heading;
      const parsedRoles: ExperienceRole[] = [];
      let activeRole: ExperienceRole | null = null;
      let summaryLines: string[] = [];
      let inMissions = false;

      const flushRoleSummary = () => {
        if (activeRole) {
          activeRole.summary = summaryLines.join(' ').trim();
        }
      };

      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('### ') && !trimmed.startsWith('#### ')) {
          flushRoleSummary();
          const roleMeta = parseRoleHeader(trimmed.slice(4).trim());
          activeRole = {
            ...roleMeta,
            summary: '',
            highlights: [],
          };
          parsedRoles.push(activeRole);
          summaryLines = [];
          inMissions = false;
          continue;
        }

        if (!activeRole) continue;

        if (trimmed.startsWith('#### ')) {
          const clientHeading = trimmed.slice(5).trim();
          if (clientHeading) {
            headings.keyClients = clientHeading;
          }
          inMissions = true;
          if (!activeRole.missions) {
            activeRole.missions = [];
          }
          continue;
        }

        if (inMissions) {
          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            activeRole.missions = activeRole.missions || [];
            activeRole.missions.push(parseMissionLine(trimmed));
          }
          continue;
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const highlight = trimmed.replace(/^[-*]\s+/, '').trim();
          if (highlight) {
            activeRole.highlights.push(highlight);
          }
        } else {
          summaryLines.push(trimmed);
        }
      }

      flushRoleSummary();
      experience = parsedRoles;
      return;
    }

    if (kind === 'projects') {
      if (section.heading) headings.projects = section.heading;
      const parsedProjects: CvProjectHighlight[] = [];
      let activeProject: CvProjectHighlight | null = null;
      let summaryLines: string[] = [];

      const flushProjectSummary = () => {
        if (activeProject) {
          activeProject.summary = summaryLines.join(' ').trim();
        }
      };

      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('### ') && !trimmed.startsWith('#### ')) {
          flushProjectSummary();
          const parts = trimmed
            .slice(4)
            .split('|')
            .map((p) => p.trim());
          const idx = parsedProjects.length;
          activeProject = {
            slug: fallback.selectedProjects[idx]?.slug || `project-${idx + 1}`,
            title: parts[0] || '',
            role: parts[1] || '',
            year: parts[2] || '',
            summary: '',
            stack: '',
            url: parts[3] || undefined,
          };
          parsedProjects.push(activeProject);
          summaryLines = [];
          continue;
        }

        if (!activeProject) continue;

        const labeled = parseLabeledLine(trimmed);
        if (labeled) {
          const key = normalizeKey(labeled.label);
          if (key === 'stack' || key.startsWith('tech')) {
            activeProject.stack = labeled.value;
            continue;
          }
        }

        summaryLines.push(trimmed.replace(/^[-*]\s+/, '').trim());
      }

      flushProjectSummary();
      selectedProjects = parsedProjects;
      return;
    }

    if (kind === 'education') {
      if (section.heading) headings.education = section.heading;
      const parsedEducation: CvEducationItem[] = [];
      let activeEdu: CvEducationItem | null = null;
      let detailLines: string[] = [];

      const flushEduDetails = () => {
        if (activeEdu) {
          activeEdu.details = detailLines.join(' ').trim();
        }
      };

      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('### ') && !trimmed.startsWith('#### ')) {
          flushEduDetails();
          const parts = trimmed
            .slice(4)
            .split('|')
            .map((p) => p.trim());
          activeEdu = {
            degree: parts[0] || '',
            institution: parts.slice(1).join(' | ').trim(),
            details: '',
          };
          parsedEducation.push(activeEdu);
          detailLines = [];
          continue;
        }

        if (!activeEdu) continue;

        detailLines.push(trimmed.replace(/^[-*]\s+/, '').trim());
      }

      flushEduDetails();
      education = parsedEducation;
      return;
    }

    if (kind === 'languagesAndDetails') {
      if (section.heading) headings.languagesAndDetails = section.heading;
      languages = [];
      softSkills = [];
      details = [];
      interests = [];

      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;

        const parsed = parseLabeledLine(trimmed);
        if (parsed) {
          const key = normalizeKey(parsed.label);
          if (key.includes('langue') || key.includes('language')) {
            languagesLabel = parsed.label;
            languages = parsed.value
              ? parsed.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
              : [];
          } else if (
            key.includes('leadership') ||
            key.includes('soft') ||
            key.includes('management')
          ) {
            softSkillsLabel = parsed.label;
            softSkills = parsed.value
              ? parsed.value
                  .split(/\s+·\s+/)
                  .map((s) => s.trim())
                  .filter(Boolean)
              : [];
          } else if (
            key.includes('interet') ||
            key.includes('interest') ||
            key.includes('centre') ||
            key.includes('hobbi') ||
            key.includes('loisir')
          ) {
            interestsLabel = parsed.label;
            interests = parsed.value
              ? parsed.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
              : [];
          } else if (
            key.includes('info') ||
            key.includes('detail') ||
            key.includes('pratique') ||
            key.includes('practical')
          ) {
            detailsLabel = parsed.label;
            if (parsed.value) {
              details.push(parsed.value);
            }
          } else if (parsed.value) {
            details.push(`${parsed.label}: ${parsed.value}`);
          }
        } else {
          const plain = trimmed.replace(/^[-*]\s+/, '').trim();
          if (plain) {
            details.push(plain);
          }
        }
      }
    }
  });

  return {
    ...fallback,
    name,
    headline,
    contactBar,
    headings,
    summary,
    skillCategories,
    experience,
    selectedProjects,
    education,
    languagesLabel,
    languages,
    softSkillsLabel,
    softSkills,
    detailsLabel,
    details,
    interestsLabel,
    interests,
  };
}
