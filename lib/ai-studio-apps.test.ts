import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterStudioApps,
  getAiStudioCopy,
  getStudioApps,
  getStudioCategories,
} from './ai-studio-apps';

test('AI Studio catalog keeps EN and FR apps aligned in IDs, order, and live routes', () => {
  const enApps = getStudioApps('en');
  const frApps = getStudioApps('fr');

  assert.equal(enApps.length, frApps.length);
  assert.ok(enApps.length >= 6);
  assert.deepEqual(
    enApps.map((a) => a.id),
    frApps.map((a) => a.id)
  );
  assert.deepEqual(
    enApps.map((a) => a.status),
    frApps.map((a) => a.status)
  );

  const enAgenda = enApps.find((a) => a.id === 'agenda');
  const frAgenda = frApps.find((a) => a.id === 'agenda');
  assert.ok(enAgenda);
  assert.ok(frAgenda);
  assert.equal(enAgenda.status, 'live');
  assert.equal(enAgenda.href, '/ai-studio/agenda');
  assert.equal(frAgenda.href, '/fr/ai-studio/agenda');

  const enSlides = enApps.find((a) => a.id === 'linkedin-slides');
  const frSlides = frApps.find((a) => a.id === 'linkedin-slides');
  assert.ok(enSlides);
  assert.ok(frSlides);
  assert.equal(enSlides.status, 'live');
  assert.equal(enSlides.href, '/ai-studio/linkedin-slides');
  assert.equal(frSlides.href, '/fr/ai-studio/linkedin-slides');

  const enVideo = enApps.find((a) => a.id === 'video-builder-assembler');
  const frVideo = frApps.find((a) => a.id === 'video-builder-assembler');
  assert.ok(enVideo);
  assert.ok(frVideo);
  assert.equal(enVideo.status, 'live');
  assert.equal(enVideo.href, '/ai-studio/video-builder');
  assert.equal(frVideo.href, '/fr/ai-studio/video-builder');

  const enTuto = enApps.find((a) => a.id === 'tuto-video');
  const frTuto = frApps.find((a) => a.id === 'tuto-video');
  assert.ok(enTuto);
  assert.ok(frTuto);
  assert.equal(enTuto.status, 'live');
  assert.equal(enTuto.href, '/ai-studio/tuto-video');
  assert.equal(frTuto.href, '/fr/ai-studio/tuto-video');
  assert.equal(enTuto.tutorialHref, '/tutorials/tutovideo-hybrid-tutorials');
  assert.equal(frTuto.tutorialHref, '/tutoriels/tutovideo-tutoriels-hybrides');
  assert.ok(enTuto.tutorialLabel && frTuto.tutorialLabel);

  for (const app of [...enApps, ...frApps]) {
    if (app.status === 'live') {
      assert.ok(app.href?.startsWith('/'), `Live app "${app.id}" must have internal href`);
    }
    assert.ok(app.blueprint.capabilities.length >= 3);
  }
});

test('filterStudioApps filters deterministically by status, category, and search query', () => {
  const apps = getStudioApps('en');

  const liveOnly = filterStudioApps(apps, 'live', 'all', '');
  assert.equal(liveOnly.length, 5);
  assert.ok(liveOnly.every((a) => a.status === 'live'));

  const proposedOnly = filterStudioApps(apps, 'proposed', 'all', '');
  assert.equal(proposedOnly.length, apps.length - 5);
  assert.ok(proposedOnly.every((a) => a.status === 'proposed'));

  const productivity = filterStudioApps(apps, 'all', 'productivity', '');
  assert.ok(productivity.some((a) => a.id === 'agenda'));
  assert.ok(productivity.some((a) => a.id === 'meeting-notes-to-ics'));

  const searchIcs = filterStudioApps(apps, 'all', 'all', '.ics');
  assert.ok(searchIcs.some((a) => a.id === 'agenda'));
  assert.ok(searchIcs.some((a) => a.id === 'meeting-notes-to-ics'));

  const empty = filterStudioApps(apps, 'all', 'all', 'nonexistent-xyz-999');
  assert.equal(empty.length, 0);
});

test('AI Studio categories and UI copy are populated for both locales', () => {
  for (const locale of ['en', 'fr'] as const) {
    const categories = getStudioCategories(locale);
    const copy = getAiStudioCopy(locale);
    assert.equal(categories.length, 5);
    assert.ok(copy.title.length > 0);
    assert.ok(copy.sections.liveHeading.length > 0);
    assert.ok(copy.sections.proposedHeading.length > 0);
  }
});
