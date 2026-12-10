import type {
  CoverLetterBodyBlock,
  CoverLetterDocument,
} from './cover-letter';

export type PlainTextExportMode = 'full' | 'body-only';

export function serializeCoverLetterToMarkdown(
  doc: CoverLetterDocument
): string {
  const isFr = doc.locale === 'fr';
  const colon = isFr ? ' :' : ':';
  const headlineLabel = isFr ? 'Titre' : 'Headline';

  const lines: string[] = [
    `# ${doc.sender.name}`,
    '',
    `**${headlineLabel}${colon}** ${doc.sender.headline}`,
    ...(doc.sender.locationValue
      ? [`**${doc.sender.locationLabel}${colon}** ${doc.sender.locationValue}`]
      : []),
    ...(doc.sender.websiteUrl
      ? [`**${doc.sender.websiteLabel}${colon}** ${doc.sender.websiteUrl}`]
      : []),
    ...(doc.sender.linkedinUrl
      ? [`**${doc.sender.linkedinLabel}${colon}** ${doc.sender.linkedinUrl}`]
      : []),
    ...(doc.sender.githubUrl
      ? [`**${doc.sender.githubLabel}${colon}** ${doc.sender.githubUrl}`]
      : []),
    '',
    `## ${doc.sectionHeadings.applicationDetails}`,
    `- **${doc.recipient.dateLabel}${colon}** ${doc.recipient.dateValue}`,
    `- **${doc.recipient.companyLabel}${colon}** ${doc.recipient.companyValue}`,
    `- **${doc.recipient.recipientLabel}${colon}** ${doc.recipient.recipientValue}`,
    `- **${doc.recipient.roleLabel}${colon}** ${doc.recipient.roleValue}`,
    ...(doc.recipient.locationValue
      ? [
          `- **${doc.recipient.locationLabel}${colon}** ${doc.recipient.locationValue}`,
        ]
      : []),
    `- **${doc.subjectLabel}${colon}** ${doc.subject}`,
    '',
    `## ${doc.sectionHeadings.letterBody}`,
    doc.salutation,
    '',
  ];

  doc.bodyBlocks.forEach((block) => {
    if (block.type === 'paragraph') {
      lines.push(block.text);
      lines.push('');
    } else if (block.type === 'list') {
      block.items.forEach((item) => {
        lines.push(`- ${item}`);
      });
      lines.push('');
    }
  });

  lines.push(doc.closing);
  lines.push('');
  lines.push(doc.signatureName);
  if (doc.signatureTitle) {
    lines.push(doc.signatureTitle);
  }

  return lines.join('\n').trimEnd();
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

interface RawSection {
  heading: string;
  lines: string[];
}

function classifyLetterSection(
  heading: string,
  index: number
): 'details' | 'letter' {
  const norm = normalizeKey(heading);
  if (
    norm.includes('detail') ||
    norm.includes('candidature') ||
    norm.includes('application') ||
    norm.includes('recipient') ||
    norm.includes('destinataire')
  ) {
    return 'details';
  }
  if (
    norm.includes('letter') ||
    norm.includes('lettre') ||
    norm.includes('body') ||
    norm.includes('contenu') ||
    norm.includes('message')
  ) {
    return 'letter';
  }
  return index === 0 ? 'details' : 'letter';
}

function parseLetterBodySection(
  rawLines: string[],
  fallback: CoverLetterDocument
): {
  salutation: string;
  bodyBlocks: CoverLetterBodyBlock[];
  closing: string;
  signatureName: string;
  signatureTitle: string;
} {
  // Split into non-empty chunks separated by blank lines, keeping consecutive list items grouped.
  const blocks: CoverLetterBodyBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        text: paragraphLines.join(' ').trim(),
      });
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({
        type: 'list',
        items: [...listItems],
      });
      listItems = [];
    }
  };

  // Also track raw paragraph groups (preserving multi-line signature block at the end)
  const rawParagraphGroups: string[][] = [];
  let currentRawGroup: string[] = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (currentRawGroup.length > 0) {
        rawParagraphGroups.push(currentRawGroup);
        currentRawGroup = [];
      }
      flushParagraph();
      flushList();
      continue;
    }

    currentRawGroup.push(trimmed);

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      flushParagraph();
      const itemText = trimmed.slice(2).trim();
      if (itemText) {
        listItems.push(itemText);
      }
    } else {
      flushList();
      paragraphLines.push(trimmed);
    }
  }

  if (currentRawGroup.length > 0) {
    rawParagraphGroups.push(currentRawGroup);
  }
  flushParagraph();
  flushList();

  if (blocks.length === 0) {
    return {
      salutation: fallback.salutation,
      bodyBlocks: [],
      closing: '',
      signatureName: '',
      signatureTitle: '',
    };
  }

  let salutation = fallback.salutation;
  let startIndex = 0;
  if (blocks[0]?.type === 'paragraph') {
    salutation = blocks[0].text;
    startIndex = 1;
  }

  const remaining = blocks.slice(startIndex);

  if (remaining.length === 0) {
    return {
      salutation,
      bodyBlocks: [],
      closing: '',
      signatureName: '',
      signatureTitle: '',
    };
  }

  // Detect trailing signature block (last group of raw lines if it is a paragraph)
  let closing = '';
  let signatureName = '';
  let signatureTitle = '';
  let bodyEndIndex = remaining.length;

  const lastBlock = remaining[remaining.length - 1];
  const lastRawGroup = rawParagraphGroups[rawParagraphGroups.length - 1] ?? [];
  const isSingleParagraphOnly = remaining.length === 1;

  if (lastBlock?.type === 'paragraph' && !isSingleParagraphOnly) {
    // Check if the last paragraph is the signature (1-2 lines, or 2nd-to-last is closing)
    const prevBlock =
      remaining.length >= 2 ? remaining[remaining.length - 2] : null;
    if (prevBlock?.type === 'paragraph' && remaining.length >= 3) {
      closing = prevBlock.text;
      signatureName = lastRawGroup[0] ?? lastBlock.text;
      signatureTitle =
        lastRawGroup.length > 1 ? lastRawGroup.slice(1).join(' · ') : '';
      bodyEndIndex = remaining.length - 2;
    } else {
      closing = '';
      signatureName = lastRawGroup[0] ?? lastBlock.text;
      signatureTitle =
        lastRawGroup.length > 1 ? lastRawGroup.slice(1).join(' · ') : '';
      bodyEndIndex = remaining.length - 1;
    }
  }

  return {
    salutation,
    bodyBlocks: remaining.slice(0, bodyEndIndex),
    closing,
    signatureName,
    signatureTitle,
  };
}

export function parseCoverLetterFromMarkdown(
  markdown: string,
  fallback: CoverLetterDocument
): CoverLetterDocument {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');

  const sender = { ...fallback.sender };
  const recipient = { ...fallback.recipient };
  const sectionHeadings = { ...fallback.sectionHeadings };
  let subject = fallback.subject;
  let subjectLabel = fallback.subjectLabel;

  let sawHeaderField = false;
  let sawLocationField = false;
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
        sender.name = parsedName;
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
          sender.headline = kv.value;
          sawHeaderField = true;
        } else if (
          key === 'location' ||
          key === 'localisation' ||
          key === 'mobilite'
        ) {
          sender.locationLabel = kv.label;
          sender.locationValue = kv.value;
          sawLocationField = true;
          sawHeaderField = true;
        } else if (
          key === 'web' ||
          key === 'site' ||
          key === 'site web' ||
          key === 'website'
        ) {
          sender.websiteLabel = kv.label;
          sender.websiteUrl = kv.value;
          sawWebsiteField = true;
          sawHeaderField = true;
        } else if (key === 'linkedin') {
          sender.linkedinLabel = kv.label;
          sender.linkedinUrl = kv.value;
          sawLinkedinField = true;
          sawHeaderField = true;
        } else if (key === 'github') {
          sender.githubLabel = kv.label;
          sender.githubUrl = kv.value;
          sawGithubField = true;
          sawHeaderField = true;
        }
      }
      continue;
    }

    currentSection.lines.push(rawLine);
  }

  if (sawHeaderField && !sawLocationField) sender.locationValue = '';
  if (sawHeaderField && !sawWebsiteField) sender.websiteUrl = '';
  if (sawHeaderField && !sawLinkedinField) sender.linkedinUrl = '';
  if (sawHeaderField && !sawGithubField) sender.githubUrl = '';

  let salutation = fallback.salutation;
  let bodyBlocks = fallback.bodyBlocks;
  let closing = fallback.closing;
  let signatureName = fallback.signatureName;
  let signatureTitle = fallback.signatureTitle;

  sections.forEach((section, index) => {
    const kind = classifyLetterSection(section.heading, index);

    if (kind === 'details') {
      if (section.heading) {
        sectionHeadings.applicationDetails = section.heading;
      }
      let sawRecipientLocation = false;
      for (const rawLine of section.lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) continue;
        const parsed = parseLabeledLine(trimmed);
        if (!parsed) continue;
        const key = normalizeKey(parsed.label);

        if (key === 'date') {
          recipient.dateLabel = parsed.label;
          recipient.dateValue = parsed.value;
        } else if (key === 'company' || key === 'entreprise') {
          recipient.companyLabel = parsed.label;
          recipient.companyValue = parsed.value;
        } else if (key === 'recipient' || key === 'destinataire') {
          recipient.recipientLabel = parsed.label;
          recipient.recipientValue = parsed.value;
        } else if (
          key === 'role' ||
          key === 'target role' ||
          key === 'poste' ||
          key === 'poste vise'
        ) {
          recipient.roleLabel = parsed.label;
          recipient.roleValue = parsed.value;
        } else if (
          key === 'location' ||
          key === 'lieu' ||
          key === 'localisation'
        ) {
          recipient.locationLabel = parsed.label;
          recipient.locationValue = parsed.value;
          sawRecipientLocation = true;
        } else if (key === 'subject' || key === 'objet') {
          subjectLabel = parsed.label;
          subject = parsed.value;
        }
      }
      if (!sawRecipientLocation) {
        recipient.locationValue = '';
      }
      return;
    }

    if (kind === 'letter') {
      if (section.heading) {
        sectionHeadings.letterBody = section.heading;
      }
      const parsedBody = parseLetterBodySection(section.lines, fallback);
      salutation = parsedBody.salutation;
      bodyBlocks = parsedBody.bodyBlocks;
      closing = parsedBody.closing;
      signatureName = parsedBody.signatureName;
      signatureTitle = parsedBody.signatureTitle;
    }
  });

  return {
    ...fallback,
    sectionHeadings,
    sender,
    recipient,
    subjectLabel,
    subject,
    salutation,
    bodyBlocks,
    closing,
    signatureName,
    signatureTitle,
  };
}

/**
 * Strips Markdown and HTML formatting so pasted text has zero coded syntax.
 */
export function stripMarkdownFormatting(input: string): string {
  return (
    input
      // Convert Markdown links [label](url) -> label (url) or url if identical
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
        const cleanLabel = label.trim();
        const cleanUrl = url.trim();
        if (!cleanLabel || cleanLabel === cleanUrl) return cleanUrl;
        return `${cleanLabel} (${cleanUrl})`;
      })
      // Remove HTML tags if any
      .replace(/<\/?[a-zA-Z][^>]*>/g, '')
      // Remove bold/italic markers (***, **, __, *, _)
      .replace(/\*\*\*([\s\S]+?)\*\*\*/g, '$1')
      .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
      .replace(/__([\s\S]+?)__/g, '$1')
      .replace(/(^|[^\w*])\*([^*\n]+?)\*(?!\w)/g, '$1$2')
      .replace(/(^|[^\w_])_([^_\n]+?)_(?!\w)/g, '$1$2')
      // Remove strikethrough and inline code backticks
      .replace(/~~([\s\S]+?)~~/g, '$1')
      .replace(/`([^`\n]+?)`/g, '$1')
      // Strip leading ATX headings or blockquotes if present on a line
      .replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/^\s{0,3}>\s?/gm, '')
      // Normalize extra horizontal whitespace
      .replace(/[ \t]{2,}/g, ' ')
      .trim()
  );
}

export interface PlainTextExportOptions {
  mode?: PlainTextExportMode;
  email?: string;
}

/**
 * Exports a clean, uncoded plain-text version suitable for pasting into web application textareas.
 */
export function serializeCoverLetterToPlainText(
  doc: CoverLetterDocument,
  options: PlainTextExportOptions = {}
): string {
  const mode = options.mode ?? 'full';
  const isFr = doc.locale === 'fr';
  const colon = isFr ? ' :' : ':';

  const sections: string[] = [];

  if (mode === 'full') {
    const senderLines = [
      stripMarkdownFormatting(doc.sender.name),
      stripMarkdownFormatting(doc.sender.headline),
      doc.sender.locationValue
        ? stripMarkdownFormatting(doc.sender.locationValue)
        : '',
      options.email ? `${isFr ? 'E-mail' : 'Email'}${colon} ${options.email}` : '',
      doc.sender.websiteUrl
        ? `${doc.sender.websiteLabel}${colon} ${doc.sender.websiteUrl}`
        : '',
      doc.sender.linkedinUrl
        ? `${doc.sender.linkedinLabel}${colon} ${doc.sender.linkedinUrl}`
        : '',
      doc.sender.githubUrl
        ? `${doc.sender.githubLabel}${colon} ${doc.sender.githubUrl}`
        : '',
    ].filter(Boolean);

    if (senderLines.length > 0) {
      sections.push(senderLines.join('\n'));
    }

    const recipientLines = [
      doc.recipient.dateValue
        ? stripMarkdownFormatting(doc.recipient.dateValue)
        : '',
      doc.recipient.companyValue
        ? stripMarkdownFormatting(doc.recipient.companyValue)
        : '',
      doc.recipient.recipientValue
        ? stripMarkdownFormatting(doc.recipient.recipientValue)
        : '',
      doc.recipient.roleValue
        ? `${doc.recipient.roleLabel}${colon} ${stripMarkdownFormatting(doc.recipient.roleValue)}`
        : '',
      doc.recipient.locationValue
        ? stripMarkdownFormatting(doc.recipient.locationValue)
        : '',
    ].filter(Boolean);

    if (recipientLines.length > 0) {
      sections.push(recipientLines.join('\n'));
    }

    if (doc.subject) {
      sections.push(
        `${doc.subjectLabel}${colon} ${stripMarkdownFormatting(doc.subject)}`
      );
    }
  }

  if (doc.salutation) {
    sections.push(stripMarkdownFormatting(doc.salutation));
  }

  for (const block of doc.bodyBlocks) {
    if (block.type === 'paragraph') {
      const clean = stripMarkdownFormatting(block.text);
      if (clean) {
        sections.push(clean);
      }
    } else if (block.type === 'list') {
      const cleanItems = block.items
        .map((item) => stripMarkdownFormatting(item))
        .filter(Boolean)
        .map((item) => `• ${item}`);
      if (cleanItems.length > 0) {
        sections.push(cleanItems.join('\n'));
      }
    }
  }

  if (doc.closing) {
    sections.push(stripMarkdownFormatting(doc.closing));
  }

  const signatureLines = [
    doc.signatureName ? stripMarkdownFormatting(doc.signatureName) : '',
    doc.signatureTitle ? stripMarkdownFormatting(doc.signatureTitle) : '',
  ].filter(Boolean);

  if (signatureLines.length > 0) {
    sections.push(signatureLines.join('\n'));
  }

  return sections.join('\n\n');
}
