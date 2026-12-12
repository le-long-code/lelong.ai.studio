import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_WORKSPACE_IMAGE,
  PROFILE,
  PROJECTS,
  PROJECTS_FR,
  SKILL_GROUPS,
  getProjectBySlug,
  getAdjacentProjects,
  filterProjectsByCategory,
  validateContactInput,
  resolveThemePreference,
} from './portfolio';

test('getProjectBySlug finds matching project and returns undefined for unknown slug', () => {
  const first = PROJECTS[0];
  assert.equal(getProjectBySlug(first.slug)?.title, first.title);
  assert.equal(getProjectBySlug('non-existent-slug'), undefined);
});

test('getAdjacentProjects returns proper previous and next case studies', () => {
  const firstAdj = getAdjacentProjects(PROJECTS[0].slug);
  assert.equal(firstAdj.prev, null);
  assert.equal(firstAdj.next?.slug, PROJECTS[1].slug);

  const lastIdx = PROJECTS.length - 1;
  const lastAdj = getAdjacentProjects(PROJECTS[lastIdx].slug);
  assert.equal(lastAdj.prev?.slug, PROJECTS[lastIdx - 1].slug);
  assert.equal(lastAdj.next, null);
});

test('filterProjectsByCategory returns all items or narrows by category', () => {
  assert.equal(filterProjectsByCategory(PROJECTS, 'all').length, 7);
  const aiStudioOnly = filterProjectsByCategory(PROJECTS, 'ai-studio');
  assert.equal(aiStudioOnly.length, 3);
  assert.equal(aiStudioOnly[0].liveUrl, 'https://fraise.ai.studio');
  assert.equal(aiStudioOnly[1].liveUrl, 'https://formations.ai.studio');
  assert.equal(aiStudioOnly[2].liveUrl, 'https://servant.ai.studio');
  assert.equal(aiStudioOnly[2].githubUrl, 'https://github.com/le-long-code/servant');

  const aiOnly = filterProjectsByCategory(PROJECTS, 'ai-vision');
  assert.equal(aiOnly.length, 1);
  assert.equal(aiOnly[0].category, 'ai-vision');
});

test('validateContactInput enforces required fields and email format', () => {
  const emptyResult = validateContactInput({ name: '', email: 'bad-email', message: 'hi' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const validResult = validateContactInput({
    name: 'Marie Curie',
    email: 'marie@example.com',
    message: 'Looking to collaborate on an AI architecture engagement.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('resolveThemePreference honors explicit storage over system preference', () => {
  assert.equal(resolveThemePreference('dark', false), 'dark');
  assert.equal(resolveThemePreference('light', true), 'light');
  assert.equal(resolveThemePreference(null, true), 'dark');
  assert.equal(resolveThemePreference(undefined, false), 'light');
});

test('PROFILE and SKILL_GROUPS reflect Google AI Studio focus without exposing direct email', () => {
  assert.equal('email' in PROFILE, false);
  assert.equal(PROFILE.linkedinUrl, 'https://www.linkedin.com/in/le-long-ai-engineer');
  assert.equal(PROFILE.githubUrl, 'https://github.com/le-long-code');
  assert.equal(PROFILE.portfolioUrl, 'https://lelong.ai.studio/');
  assert.equal(PROFILE.cvPdfUrl, '/assets/aistudio/CV-LE-Long-FR-Ingenieur-IA_3873ee03.pdf');
  assert.deepEqual(PROFILE.languages, ['French (Fluent)', 'English (Professional)']);
  assert.ok(PROFILE.education.includes('ENSIMAG 1998'));

  const allSkillsText = SKILL_GROUPS.flatMap((g) => g.items).join(' ');
  assert.ok(allSkillsText.includes('Google AI Studio'));
  assert.ok(allSkillsText.includes('F.R.A.I.S.E'));
  assert.ok(allSkillsText.includes('formations.ai.studio'));
  assert.ok(allSkillsText.includes('servant.ai.studio'));
  assert.ok(allSkillsText.includes('RAG'));
  assert.ok(allSkillsText.includes('Go'));
  assert.ok(allSkillsText.includes('NextJS'));
  assert.ok(allSkillsText.includes('ExpressJS'));
});

test('multimedia assets exist locally in public/, mix indoor and outdoor scenes, and stay aligned across locales', () => {
  const publicDir = path.join(process.cwd(), 'public');
  const heroAssetPath = path.join(publicDir, HERO_WORKSPACE_IMAGE.replace(/^\//, ''));
  assert.equal(fs.existsSync(heroAssetPath), true, `Missing hero image: ${heroAssetPath}`);

  const settings = new Set(PROJECTS.map((p) => p.sceneSetting));
  assert.equal(settings.has('indoor'), true);
  assert.equal(settings.has('outdoor'), true);

  PROJECTS.forEach((project, idx) => {
    const frProject = PROJECTS_FR[idx];
    assert.equal(project.slug, frProject.slug);
    assert.equal(project.thumbnail, frProject.thumbnail);
    assert.equal(project.sceneSetting, frProject.sceneSetting);
    assert.ok(project.thumbnailAlt.length > 20);
    assert.ok(frProject.thumbnailAlt.length > 20);
    assert.ok(project.mediaCaption.length > 10);
    assert.ok(frProject.mediaCaption.length > 10);

    const diskPath = path.join(publicDir, project.thumbnail.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing project image: ${diskPath}`);
  });
});
