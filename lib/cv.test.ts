import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAtsBestPractices,
  getCvDocument,
  getCvPrintFilenameTitle,
} from './cv';

test('getCvDocument returns complete, aligned EN and FR CV documents', () => {
  const enCv = getCvDocument('en');
  const frCv = getCvDocument('fr');

  assert.equal(enCv.locale, 'en');
  assert.equal(frCv.locale, 'fr');
  assert.equal(enCv.name, frCv.name);
  assert.equal(enCv.skillCategories.length, frCv.skillCategories.length);
  assert.equal(enCv.experience.length, frCv.experience.length);
  assert.equal(enCv.selectedProjects.length, frCv.selectedProjects.length);
  assert.equal(enCv.education.length, frCv.education.length);
  assert.ok(enCv.skillCategories.every((c) => c.items.length >= 3));
  assert.ok(frCv.skillCategories.every((c) => c.items.length >= 3));
  assert.ok(enCv.summary.length > 50);
  assert.ok(frCv.summary.length > 50);
});

test('ATS best practices exist in both English and French with non-empty guidance', () => {
  const enTips = getAtsBestPractices('en');
  const frTips = getAtsBestPractices('fr');

  assert.equal(enTips.length, frTips.length);
  assert.ok(enTips.length >= 4);
  for (const tip of [...enTips, ...frTips]) {
    assert.ok(tip.title.trim().length > 5);
    assert.ok(tip.detail.trim().length > 20);
  }
});

test('CV print filename titles are clean, ASCII-safe, and locale-specific', () => {
  const enTitle = getCvPrintFilenameTitle('en');
  const frTitle = getCvPrintFilenameTitle('fr');

  assert.match(enTitle, /^[A-Za-z0-9-]+$/);
  assert.match(frTitle, /^[A-Za-z0-9-]+$/);
  assert.notEqual(enTitle, frTitle);
  assert.ok(enTitle.includes('EN'));
  assert.ok(frTitle.includes('FR'));
});

test('CV document exposes explicit contact URLs without leaking raw email', () => {
  for (const locale of ['en', 'fr'] as const) {
    const cv = getCvDocument(locale);
    assert.ok(cv.contactBar.websiteUrl.startsWith('https://'));
    assert.ok(cv.contactBar.linkedinUrl.startsWith('https://'));
    assert.ok(cv.contactBar.githubUrl.startsWith('https://'));
    assert.equal('email' in cv.contactBar, false);
  }
});
