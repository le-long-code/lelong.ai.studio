import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROJECTS,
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
  assert.equal(filterProjectsByCategory(PROJECTS, 'all').length, PROJECTS.length);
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
