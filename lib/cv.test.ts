import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAtsBestPractices,
  getCompactCvDocument,
  getCompactCvPrintFilenameTitle,
  getCvDocument,
  getCvPrintFilenameTitle,
  getTwoColCvDocument,
  getTwoColCvPrintFilenameTitle,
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

test('getCompactCvDocument returns aligned, compact EN and FR 1-page CV documents', () => {
  const enCompact = getCompactCvDocument('en');
  const frCompact = getCompactCvDocument('fr');

  assert.equal(enCompact.locale, 'en');
  assert.equal(frCompact.locale, 'fr');
  assert.equal(enCompact.name, frCompact.name);
  assert.equal(enCompact.skillLines.length, 5);
  assert.equal(frCompact.skillLines.length, 5);
  assert.equal(enCompact.experience.length, frCompact.experience.length);
  assert.equal(enCompact.experience.length, 3);
  assert.equal(enCompact.experience[0].period, '2026');
  assert.equal(frCompact.experience[0].period, '2026');
  assert.equal(enCompact.experience[1].period, '2007 — 2025');
  assert.equal(frCompact.experience[1].period, '2007 — 2025');
  assert.equal(enCompact.experience[2].period, '1998 — 2006');
  assert.equal(frCompact.experience[2].period, '1998 — 2006');
  assert.ok(
    enCompact.skillLines.every(
      (s) => `${s.category}${s.keywords}`.trim().length > 20
    )
  );
  assert.ok(
    frCompact.skillLines.every(
      (s) => `${s.category}${s.keywords}`.trim().length > 20
    )
  );
  assert.ok(
    enCompact.summary.includes('ENSIMAG') &&
      enCompact.infoItems.some((item) => item.text.includes('ENSIMAG 1998'))
  );
  assert.ok(
    frCompact.summary.includes('ENSIMAG') &&
      frCompact.infoItems.some((item) => item.text.includes('ENSIMAG 1998'))
  );
  assert.ok(enCompact.summary.length > 50);
  assert.ok(frCompact.summary.length > 50);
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

test('getTwoColCvDocument returns aligned 1-page 2-column EN and FR documents', () => {
  const enTwoCol = getTwoColCvDocument('en');
  const frTwoCol = getTwoColCvDocument('fr');

  assert.equal(enTwoCol.locale, 'en');
  assert.equal(frTwoCol.locale, 'fr');
  assert.equal(enTwoCol.keyFigures.length, frTwoCol.keyFigures.length);
  assert.equal(enTwoCol.keyClientBadges.length, frTwoCol.keyClientBadges.length);
  assert.equal(enTwoCol.flagshipPlatforms.length, frTwoCol.flagshipPlatforms.length);
  assert.ok(enTwoCol.flagshipPlatforms.some((p) => p.url === 'https://servant.ai.studio'));
  assert.ok(frTwoCol.flagshipPlatforms.some((p) => p.url === 'https://servant.ai.studio'));
  assert.ok(enTwoCol.educationShort.school.includes('ENSIMAG'));
  assert.ok(frTwoCol.educationShort.school.includes('ENSIMAG'));
});

test('CV print filename titles are clean, ASCII-safe, and locale-specific', () => {
  const enTitle = getCvPrintFilenameTitle('en');
  const frTitle = getCvPrintFilenameTitle('fr');
  const enCompactTitle = getCompactCvPrintFilenameTitle('en');
  const frCompactTitle = getCompactCvPrintFilenameTitle('fr');
  const enTwoColTitle = getTwoColCvPrintFilenameTitle('en');
  const frTwoColTitle = getTwoColCvPrintFilenameTitle('fr');

  for (const title of [
    enTitle,
    frTitle,
    enCompactTitle,
    frCompactTitle,
    enTwoColTitle,
    frTwoColTitle,
  ]) {
    assert.match(title, /^[A-Za-z0-9-]+$/);
  }
  assert.notEqual(enTitle, frTitle);
  assert.notEqual(enCompactTitle, frCompactTitle);
  assert.notEqual(enTwoColTitle, frTwoColTitle);
  assert.ok(enTitle.includes('EN'));
  assert.ok(frTitle.includes('FR'));
  assert.ok(enCompactTitle.includes('1Page'));
  assert.ok(frCompactTitle.includes('1Page'));
  assert.ok(enTwoColTitle.includes('2Col'));
  assert.ok(frTwoColTitle.includes('2Col'));
});

test('CV document exposes explicit contact URLs without leaking raw email', () => {
  for (const locale of ['en', 'fr'] as const) {
    const cv = getCvDocument(locale);
    assert.ok(cv.contactBar.websiteUrl.startsWith('https://'));
    assert.ok(cv.contactBar.linkedinUrl.startsWith('https://'));
    assert.ok(cv.contactBar.githubUrl.startsWith('https://'));
    assert.equal('email' in cv.contactBar, false);

    const compact = getCompactCvDocument(locale);
    assert.ok(compact.websiteUrl.startsWith('https://'));
    assert.ok(compact.linkedinUrl.startsWith('https://'));
    assert.ok(compact.githubUrl.startsWith('https://'));
    assert.equal('email' in compact, false);

    const twoCol = getTwoColCvDocument(locale);
    assert.ok(twoCol.websiteUrl.startsWith('https://'));
    assert.ok(twoCol.linkedinUrl.startsWith('https://'));
    assert.ok(twoCol.githubUrl.startsWith('https://'));
    assert.equal('email' in twoCol, false);
  }
});

