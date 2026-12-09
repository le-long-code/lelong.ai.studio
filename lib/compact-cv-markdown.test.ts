import test from 'node:test';
import assert from 'node:assert/strict';
import { getCompactCvDocument } from './cv';
import {
  parseCompactCvFromMarkdown,
  serializeCompactCvToMarkdown,
} from './compact-cv-markdown';

test('serializeCompactCvToMarkdown and parseCompactCvFromMarkdown round-trip cleanly for EN and FR', () => {
  for (const locale of ['en', 'fr'] as const) {
    const original = getCompactCvDocument(locale);
    const md = serializeCompactCvToMarkdown(original);
    const parsed = parseCompactCvFromMarkdown(md, original);

    assert.equal(parsed.name, original.name);
    assert.equal(parsed.headline, original.headline);
    assert.equal(parsed.locationLine, original.locationLine);
    assert.equal(parsed.focusLine, original.focusLine);
    assert.equal(parsed.websiteUrl, original.websiteUrl);
    assert.equal(parsed.linkedinUrl, original.linkedinUrl);
    assert.equal(parsed.githubUrl, original.githubUrl);
    assert.deepEqual(parsed.headings, original.headings);
    assert.equal(parsed.summary, original.summary);
    assert.deepEqual(parsed.skillLines, original.skillLines);
    assert.deepEqual(parsed.experience, original.experience);
    assert.deepEqual(parsed.infoItems, original.infoItems);
  }
});

test('parseCompactCvFromMarkdown applies multi-section edits accurately', () => {
  const original = getCompactCvDocument('en');
  const editedMarkdown = `# LE Long

**Headline:** Staff AI Systems Architect
**Location:** Paris · Remote
**Focus:** LLM Agents · Evaluation · TypeScript
**Web:** https://lelong.ai.studio
**LinkedIn:** https://www.linkedin.com/in/lelong
**GitHub:** https://github.com/lelong

## Executive Summary
Updated 1-page summary focused on production AI agent reliability.

## Core Skills
- **AI Systems:** Gemini API, RAG, Evals
- **Engineering:** TypeScript, Next.js, Python

## Experience
### Principal AI Engineer | Acme Studio | 2024 — 2026 (2 yrs)
- Built evaluation pipelines reducing regression errors.
- Shipped bilingual Next.js platforms.

## Education & Details
- **Degree:** M.Eng. Computer Science — ENSIMAG
`;

  const parsed = parseCompactCvFromMarkdown(editedMarkdown, original);
  assert.equal(parsed.headline, 'Staff AI Systems Architect');
  assert.equal(parsed.locationLine, 'Paris · Remote');
  assert.equal(parsed.headings.summary, 'Executive Summary');
  assert.equal(
    parsed.summary,
    'Updated 1-page summary focused on production AI agent reliability.'
  );
  assert.equal(parsed.skillLines.length, 2);
  assert.equal(parsed.skillLines[0].category, 'AI Systems');
  assert.equal(parsed.experience.length, 1);
  assert.equal(parsed.experience[0].title, 'Principal AI Engineer');
  assert.equal(parsed.experience[0].organization, 'Acme Studio');
  assert.equal(parsed.experience[0].period, '2024 — 2026');
  assert.equal(parsed.experience[0].duration, '2 yrs');
  assert.equal(parsed.experience[0].bullets.length, 2);
  assert.equal(parsed.infoItems.length, 1);
  assert.equal(parsed.infoItems[0].label, 'Degree');
});

test('parseCompactCvFromMarkdown preserves bold-only skill lines, omitted locationLine, and bulletless roles', () => {
  const baseFr = getCompactCvDocument('fr');
  const fixture = {
    ...baseFr,
    locationLine: '',
    experience: [
      { ...baseFr.experience[0], bullets: [] },
      ...baseFr.experience.slice(1),
    ],
  };
  const md = serializeCompactCvToMarkdown(fixture);
  assert.equal(md.includes('**Localisation'), false);
  assert.equal(md.includes('**Axes'), false);
  assert.ok(md.includes('- **Design Patterns, POO, Microservices, Product Ownership Agile**'));

  const parsed = parseCompactCvFromMarkdown(md, baseFr);
  assert.equal(parsed.locationLine, '');
  assert.equal(parsed.focusLine, '');
  assert.equal(parsed.skillLines[1].category, 'Design Patterns, POO, Microservices, Product Ownership Agile');
  assert.equal(parsed.skillLines[1].keywords, '');
  assert.equal(parsed.experience[0].period, '2026');
  assert.equal(parsed.experience[0].duration, '');
  assert.deepEqual(parsed.experience[0].bullets, []);
});
