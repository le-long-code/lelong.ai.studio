import test from 'node:test';
import assert from 'node:assert/strict';
import { getCvDocument } from './cv';
import {
  parseCvFromMarkdown,
  serializeCvToMarkdown,
} from './cv-markdown';

test('serializeCvToMarkdown and parseCvFromMarkdown round-trip cleanly for EN and FR', () => {
  for (const locale of ['en', 'fr'] as const) {
    const original = getCvDocument(locale);
    const md = serializeCvToMarkdown(original);
    const parsed = parseCvFromMarkdown(md, original);

    assert.equal(parsed.name, original.name);
    assert.equal(parsed.headline, original.headline);
    assert.deepEqual(parsed.contactBar, original.contactBar);
    assert.deepEqual(parsed.headings, original.headings);
    assert.equal(parsed.summary, original.summary);
    assert.deepEqual(parsed.skillCategories, original.skillCategories);
    assert.deepEqual(parsed.experience, original.experience);
    assert.deepEqual(parsed.selectedProjects, original.selectedProjects);
    assert.deepEqual(parsed.education, original.education);
    assert.equal(parsed.languagesLabel, original.languagesLabel);
    assert.deepEqual(parsed.languages, original.languages);
    assert.equal(parsed.softSkillsLabel, original.softSkillsLabel);
    assert.deepEqual(parsed.softSkills, original.softSkills);
    assert.equal(parsed.detailsLabel, original.detailsLabel);
    assert.equal(parsed.details.join(' · '), original.details.join(' · '));
    assert.equal(parsed.interestsLabel, original.interestsLabel);
    assert.deepEqual(parsed.interests, original.interests);
  }
});

test('parseCvFromMarkdown applies multi-section edits accurately', () => {
  const original = getCvDocument('en');
  const editedMarkdown = `# LE Long

**Headline:** Staff AI Systems Architect
**Location:** Paris · Remote
**Focus:** LLM Agents · Evaluation · TypeScript
**Website:** https://lelong.ai.studio
**LinkedIn:** https://www.linkedin.com/in/lelong
**GitHub:** https://github.com/lelong

## Executive Summary
Updated summary focused on production AI agent reliability and observability.

## Technical Skills
### AI Systems
- Gemini API, RAG, Evals
- Tool Calling & Structured Outputs

## Experience
### Principal AI Engineer | Acme Studio | Paris · Remote | 2024 — 2026 (2 yrs)
Leading agentic architecture and evaluation systems.
- Built evaluation pipelines reducing regression errors.
- Shipped bilingual Next.js platforms.
#### Key Clients
- **Acme Corp** | 2025 | 8 engineers | Next.js, Gemini API | Core platform

## Selected Projects
### Eval Bench | Lead Architect | 2026 | https://eval.example.com
Automated benchmark suite for multi-step AI agents.
- **Stack:** TypeScript, Playwright, Gemini API

## Education
### M.Eng. Computer Science | ENSIMAG — Grenoble INP
Distributed systems and software engineering.

## Languages, Leadership & Additional Information
- **Languages:** French (Native), English (Fluent)
- **Leadership & Management:** Product Delivery · Technical Mentoring
- **Practical Details:** Driver’s License B
- **Interests:** Photography, Cinema
`;

  const parsed = parseCvFromMarkdown(editedMarkdown, original);
  assert.equal(parsed.headline, 'Staff AI Systems Architect');
  assert.equal(parsed.contactBar.locationValue, 'Paris · Remote');
  assert.equal(parsed.contactBar.availabilityValue, 'LLM Agents · Evaluation · TypeScript');
  assert.equal(parsed.headings.summary, 'Executive Summary');
  assert.equal(
    parsed.summary,
    'Updated summary focused on production AI agent reliability and observability.'
  );

  assert.equal(parsed.skillCategories.length, 1);
  assert.equal(parsed.skillCategories[0].category, 'AI Systems');
  assert.deepEqual(parsed.skillCategories[0].items, [
    'Gemini API, RAG, Evals',
    'Tool Calling & Structured Outputs',
  ]);

  assert.equal(parsed.experience.length, 1);
  assert.equal(parsed.experience[0].title, 'Principal AI Engineer');
  assert.equal(parsed.experience[0].organization, 'Acme Studio');
  assert.equal(parsed.experience[0].location, 'Paris · Remote');
  assert.equal(parsed.experience[0].period, '2024 — 2026');
  assert.equal(parsed.experience[0].duration, '2 yrs');
  assert.equal(
    parsed.experience[0].summary,
    'Leading agentic architecture and evaluation systems.'
  );
  assert.equal(parsed.experience[0].highlights.length, 2);
  assert.equal(parsed.headings.keyClients, 'Key Clients');
  assert.deepEqual(parsed.experience[0].missions, [
    {
      client: 'Acme Corp',
      period: '2025',
      team: '8 engineers',
      stack: 'Next.js, Gemini API',
      note: 'Core platform',
    },
  ]);

  assert.equal(parsed.selectedProjects.length, 1);
  assert.equal(parsed.selectedProjects[0].title, 'Eval Bench');
  assert.equal(parsed.selectedProjects[0].url, 'https://eval.example.com');
  assert.equal(parsed.selectedProjects[0].stack, 'TypeScript, Playwright, Gemini API');

  assert.equal(parsed.education.length, 1);
  assert.equal(parsed.education[0].degree, 'M.Eng. Computer Science');
  assert.equal(parsed.education[0].institution, 'ENSIMAG — Grenoble INP');

  assert.deepEqual(parsed.languages, ['French (Native)', 'English (Fluent)']);
  assert.deepEqual(parsed.softSkills, ['Product Delivery', 'Technical Mentoring']);
  assert.deepEqual(parsed.details, ['Driver’s License B']);
  assert.deepEqual(parsed.interests, ['Photography', 'Cinema']);
});

test('parseCvFromMarkdown handles omitted optional contact fields and removed detail bullets', () => {
  const baseFr = getCvDocument('fr');
  const fixture = {
    ...baseFr,
    contactBar: {
      ...baseFr.contactBar,
      locationValue: '',
      availabilityValue: '',
    },
    interests: [],
  };
  const md = serializeCvToMarkdown(fixture);
  assert.equal(md.includes('**Mobilité'), false);
  assert.equal(md.includes('**Disponibilité'), false);
  assert.equal(md.includes('**Centres d’intérêt'), false);

  const parsed = parseCvFromMarkdown(md, baseFr);
  assert.equal(parsed.contactBar.locationValue, '');
  assert.equal(parsed.contactBar.availabilityValue, '');
  assert.deepEqual(parsed.interests, []);
  assert.equal(parsed.experience[0].period, '2026');
  assert.equal(parsed.experience[0].duration, 'En cours');
});
