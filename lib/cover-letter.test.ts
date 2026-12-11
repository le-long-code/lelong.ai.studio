import test from 'node:test';
import assert from 'node:assert/strict';
import { getCoverLetterDocument } from './cover-letter';
import {
  parseCoverLetterFromMarkdown,
  serializeCoverLetterToMarkdown,
  serializeCoverLetterToPlainText,
  stripMarkdownFormatting,
} from './cover-letter-markdown';
import {
  applyQuickFillToCoverLetter,
  COVER_LETTER_DRAFTS_STORAGE_KEY,
  deleteSavedCoverLetterDraft,
  getCoverLetterPresetById,
  getCoverLetterRolePresets,
  readSavedCoverLetterDrafts,
  saveCoverLetterDraft,
} from './cover-letter-presets';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('serializeCoverLetterToMarkdown and parseCoverLetterFromMarkdown round-trip cleanly in EN and FR', () => {
  for (const locale of ['en', 'fr'] as const) {
    const original = getCoverLetterDocument(locale);
    const markdown = serializeCoverLetterToMarkdown(original);
    const parsed = parseCoverLetterFromMarkdown(markdown, original);

    assert.deepEqual(parsed.sender, original.sender);
    assert.deepEqual(parsed.recipient, original.recipient);
    assert.equal(parsed.subject, original.subject);
    assert.equal(parsed.salutation, original.salutation);
    assert.deepEqual(parsed.bodyBlocks, original.bodyBlocks);
    assert.equal(parsed.closing, original.closing);
    assert.equal(parsed.signatureName, original.signatureName);
    assert.equal(parsed.signatureTitle, original.signatureTitle);
  }
});

test('parseCoverLetterFromMarkdown applies edits to details, salutation, paragraphs, bullets, and signature', () => {
  const original = getCoverLetterDocument('en');
  const editedMarkdown = `# LE Long

**Headline:** Staff AI Systems Architect
**Location:** Paris · Remote
**Website:** https://lelong.ai.studio
**LinkedIn:** https://www.linkedin.com/in/lelong
**GitHub:** https://github.com/lelong

## Application Details
- **Date:** January 2027
- **Company:** Anthropic Partner Lab
- **Recipient:** Engineering Hiring Committee
- **Role:** Principal Agent Architect
- **Location:** Remote (Europe)
- **Subject:** Application for Principal Agent Architect

## Letter
Hello Engineering Team,

I am applying for the **Principal Agent Architect** role at Anthropic Partner Lab.

- Shipped multimodal RAG systems with Gemini API.
- Led 24x7 mission-critical aviation platforms.

Looking forward to speaking with you.

Best regards,

LE Long
ENSIMAG 1998 · Principal AI Architect
`;

  const parsed = parseCoverLetterFromMarkdown(editedMarkdown, original);
  assert.equal(parsed.sender.headline, 'Staff AI Systems Architect');
  assert.equal(parsed.sender.locationValue, 'Paris · Remote');
  assert.equal(parsed.recipient.dateValue, 'January 2027');
  assert.equal(parsed.recipient.companyValue, 'Anthropic Partner Lab');
  assert.equal(parsed.recipient.recipientValue, 'Engineering Hiring Committee');
  assert.equal(parsed.recipient.roleValue, 'Principal Agent Architect');
  assert.equal(parsed.recipient.locationValue, 'Remote (Europe)');
  assert.equal(parsed.subject, 'Application for Principal Agent Architect');
  assert.equal(parsed.salutation, 'Hello Engineering Team,');
  assert.equal(parsed.bodyBlocks.length, 3);
  assert.deepEqual(parsed.bodyBlocks[0], {
    type: 'paragraph',
    text: 'I am applying for the **Principal Agent Architect** role at Anthropic Partner Lab.',
  });
  assert.deepEqual(parsed.bodyBlocks[1], {
    type: 'list',
    items: [
      'Shipped multimodal RAG systems with Gemini API.',
      'Led 24x7 mission-critical aviation platforms.',
    ],
  });
  assert.deepEqual(parsed.bodyBlocks[2], {
    type: 'paragraph',
    text: 'Looking forward to speaking with you.',
  });
  assert.equal(parsed.closing, 'Best regards,');
  assert.equal(parsed.signatureName, 'LE Long');
  assert.equal(parsed.signatureTitle, 'ENSIMAG 1998 · Principal AI Architect');
});

test('stripMarkdownFormatting removes Markdown and HTML syntax cleanly', () => {
  const input =
    '## **Lead _Engineer_** at [Acme Corp](https://acme.example) using `Next.js` and <strong>TypeScript</strong>.';
  const output = stripMarkdownFormatting(input);
  assert.equal(
    output,
    'Lead Engineer at Acme Corp (https://acme.example) using Next.js and TypeScript.'
  );
});

test('serializeCoverLetterToPlainText produces uncoded plain text in full and body-only modes', () => {
  for (const locale of ['en', 'fr'] as const) {
    const doc = getCoverLetterDocument(locale);
    const fullText = serializeCoverLetterToPlainText(doc, {
      mode: 'full',
      email: 'candidate@example.com',
    });
    const bodyOnlyText = serializeCoverLetterToPlainText(doc, {
      mode: 'body-only',
    });

    for (const text of [fullText, bodyOnlyText]) {
      assert.equal(/\*\*|__|##|`|<\w+>/.test(text), false);
      assert.equal(/\[[^\]]+\]\([^)]+\)/.test(text), false);
      assert.ok(text.includes(doc.salutation));
      assert.ok(text.includes(doc.closing));
      assert.ok(text.includes(doc.signatureName));
      assert.ok(text.includes('• '));
    }

    assert.ok(fullText.includes(doc.subject));
    assert.ok(fullText.includes('candidate@example.com'));
    assert.equal(bodyOnlyText.includes(doc.subject), false);
    assert.equal(bodyOnlyText.startsWith(doc.salutation), true);
  }
});

test('role presets exist in both EN and FR with distinct tailored content', () => {
  for (const locale of ['en', 'fr'] as const) {
    const presets = getCoverLetterRolePresets(locale);
    assert.equal(presets.length, 4);
    assert.deepEqual(
      presets.map((p) => p.id),
      ['standard', 'ai-architect', 'fullstack-engineer', 'tech-coach']
    );

    for (const preset of presets) {
      const md = serializeCoverLetterToMarkdown(preset.document);
      const reparsed = parseCoverLetterFromMarkdown(md, preset.document);
      assert.equal(reparsed.subject, preset.document.subject);
      assert.ok(reparsed.bodyBlocks.length >= 3);
    }
  }
});

test('applyQuickFillToCoverLetter updates role & company cleanly without corrupting prose on short inputs', () => {
  const enStandard = getCoverLetterPresetById('en', 'standard');
  const filled = applyQuickFillToCoverLetter(enStandard.document, {
    company: 'A',
    role: 'Staff Gemini Engineer',
    presetDefaultRoleTitle: enStandard.defaultRoleTitle,
  });

  assert.equal(filled.recipient.companyValue, 'A');
  assert.equal(filled.recipient.roleValue, 'Staff Gemini Engineer');
  assert.ok(filled.subject.includes('Staff Gemini Engineer'));
  assert.equal(filled.subject.includes('[Target Role]'), false);

  const plainBody = serializeCoverLetterToPlainText(filled, {
    mode: 'body-only',
  });
  // Ensure short company name "A" only replaced [Company Name], never everyday letters "a"
  assert.ok(plainBody.includes('position at A.'));
  assert.ok(plainBody.includes('Joining A would allow me'));
  assert.equal(plainBody.includes('[Company Name]'), false);
  assert.equal(plainBody.includes('[Target Role]'), false);

  // Also test overriding a specialized preset role title in FR
  const frAiPreset = getCoverLetterPresetById('fr', 'ai-architect');
  const frFilled = applyQuickFillToCoverLetter(frAiPreset.document, {
    company: 'Mistral AI',
    role: 'Architecte Agents LLM',
    presetDefaultRoleTitle: frAiPreset.defaultRoleTitle,
  });
  assert.equal(frFilled.recipient.companyValue, 'Mistral AI');
  assert.equal(frFilled.recipient.roleValue, 'Architecte Agents LLM');
  assert.ok(frFilled.subject.includes('Architecte Agents LLM'));
  assert.equal(
    frFilled.subject.includes(frAiPreset.defaultRoleTitle),
    false
  );
});

test('saved cover letter drafts CRUD persists per-locale in browser storage safely', () => {
  const storage = createMemoryStorage();
  assert.deepEqual(readSavedCoverLetterDrafts('en', storage), []);

  const first = saveCoverLetterDraft(
    {
      name: 'Mistral — AI Architect',
      locale: 'en',
      presetId: 'ai-architect',
      quickCompany: 'Mistral AI',
      quickRole: 'Principal AI Architect',
      markdown: '# LE Long\n\n## Letter\nDear Team,\n\nDraft one.\n\nSincerely,\n\nLE Long',
      nowIso: '2026-12-11T10:00:00.000Z',
    },
    storage
  );
  assert.equal(first.drafts.length, 1);
  assert.ok(storage.getItem(COVER_LETTER_DRAFTS_STORAGE_KEY));

  // Saving an FR draft must not erase the EN draft
  const frSaved = saveCoverLetterDraft(
    {
      name: 'Doctolib — Lead Full-Stack',
      locale: 'fr',
      presetId: 'fullstack-engineer',
      quickCompany: 'Doctolib',
      quickRole: 'Ingénieur Full-Stack Staff',
      markdown: '# LE Long\n\n## Contenu de la lettre\nMadame, Monsieur,\n\nBrouillon.\n\nCordialement,\n\nLE Long',
      nowIso: '2026-12-11T11:00:00.000Z',
    },
    storage
  );
  assert.equal(frSaved.drafts.length, 1);
  assert.equal(readSavedCoverLetterDrafts('en', storage).length, 1);
  assert.equal(readSavedCoverLetterDrafts(undefined, storage).length, 2);

  // Update existing EN draft by id
  const updated = saveCoverLetterDraft(
    {
      id: first.savedDraft.id,
      name: 'Mistral AI — Updated',
      locale: 'en',
      presetId: 'ai-architect',
      quickCompany: 'Mistral AI',
      quickRole: 'Staff Agent Architect',
      markdown: '# LE Long\n\n## Letter\nDear Team,\n\nUpdated.\n\nSincerely,\n\nLE Long',
      nowIso: '2026-12-11T12:00:00.000Z',
    },
    storage
  );
  assert.equal(updated.drafts.length, 1);
  assert.equal(updated.drafts[0].name, 'Mistral AI — Updated');
  assert.equal(updated.drafts[0].quickRole, 'Staff Agent Architect');

  // Delete EN draft keeps FR draft intact
  const afterDeleteEn = deleteSavedCoverLetterDraft(
    first.savedDraft.id,
    'en',
    storage
  );
  assert.equal(afterDeleteEn.length, 0);
  assert.equal(readSavedCoverLetterDrafts('fr', storage).length, 1);
});

