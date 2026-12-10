import test from 'node:test';
import assert from 'node:assert/strict';
import { getCoverLetterDocument } from './cover-letter';
import {
  parseCoverLetterFromMarkdown,
  serializeCoverLetterToMarkdown,
  serializeCoverLetterToPlainText,
  stripMarkdownFormatting,
} from './cover-letter-markdown';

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
