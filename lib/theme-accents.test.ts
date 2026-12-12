import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getExperienceEraAccent,
  getProjectAccent,
  getSkillGroupAccent,
} from './theme-accents';

test('getProjectAccent maps each case study to a distinct domain visual signature', () => {
  const fraise = getProjectAccent('fraise-ai-studio', 'ai-studio');
  const formations = getProjectAccent('formations-ai-studio', 'ai-studio');
  const servant = getProjectAccent('servant-ai-studio', 'ai-studio');
  const ai = getProjectAccent('ai-vision-agent-pipeline', 'ai-vision');
  const community = getProjectAccent('hackathon-community-platform', 'architecture');
  const lms = getProjectAccent('fullstack-lms-mobile-suite', 'web-mobile');
  const aviation = getProjectAccent('aviation-core-distribution', 'architecture');

  const domains = new Set([
    fraise.domain,
    formations.domain,
    servant.domain,
    ai.domain,
    community.domain,
    lms.domain,
    aviation.domain,
  ]);
  assert.equal(domains.size, 7);
  assert.equal(servant.domain, 'servant-infra');
  assert.ok(ai.topAccentGradientClass.includes('from-'));
  assert.ok(aviation.svgPrimaryHex.startsWith('#'));
});

test('getSkillGroupAccent returns deterministic theme-aware accents for groups 01..06', () => {
  const accents = ['01', '02', '03', '04', '05', '06'].map(getSkillGroupAccent);
  for (const accent of accents) {
    assert.ok(accent.textClass.includes('dark:text-'));
    assert.ok(accent.topAccentGradientClass.includes('to-'));
  }
});

test('getExperienceEraAccent distinguishes 2026 AI era, 2007-2025 agency/training era, and 1998-2006 aviation era', () => {
  const aiEra = getExperienceEraAccent('2026');
  const trainingEra = getExperienceEraAccent('2007 — 2025');
  const aviation = getExperienceEraAccent('1998 — 2006');
  assert.equal(new Set([aiEra.domain, trainingEra.domain, aviation.domain]).size, 3);
  assert.equal(aiEra.domain, 'ai-vision');
  assert.equal(trainingEra.domain, 'web-mobile');
  assert.equal(aviation.domain, 'aviation-critical');
});
