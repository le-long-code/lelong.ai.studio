import test from 'node:test';
import assert from 'node:assert/strict';
import { buildArchitectureSeedDeck } from './linkedin-slides';
import {
  buildSeedTutoVideoProject,
  clampSlideDurationSec,
  clampTransitionDurationSec,
  clampVideoLayerTrims,
  clampVolume,
  computeTutoVideoSlotRect,
  createBlankTutoSlide,
  duplicateTutoSlideAt,
  formatTutoYouTubeMetadataText,
  generateTutoYouTubeChapters,
  getEffectiveSlideDurationSec,
  getEffectiveSlideTransitionSec,
  getTutoProjectTotalDurationSec,
  getTutoVideoTargetDimensions,
  importLinkedInDeckToTutoVideo,
  parseTutoProjectImportJson,
  reorderTutoSlides,
  sanitizeTutoVideoProject,
  serializeTutoProjectToJson,
  type TutoSlideScene,
  type TutoVideoProject,
} from './tuto-video';

function makeSlide(overrides: Partial<TutoSlideScene> = {}): TutoSlideScene {
  return {
    ...createBlankTutoSlide('points', 'en'),
    id: 'slide-1',
    headline: 'Intro Slide',
    durationSec: 6,
    transition: 'none',
    transitionDurationSec: 0,
    ...overrides,
  };
}

function makeProject(overrides: Partial<TutoVideoProject> = {}): TutoVideoProject {
  return {
    ...buildSeedTutoVideoProject('en', '2026-12-16T10:00:00.000Z'),
    ...overrides,
  };
}

test('getTutoVideoTargetDimensions returns exact 16:9 and 9:16 pixel presets', () => {
  assert.deepEqual(getTutoVideoTargetDimensions('16:9', '720p'), { width: 1280, height: 720 });
  assert.deepEqual(getTutoVideoTargetDimensions('16:9', '1080p'), { width: 1920, height: 1080 });
  assert.deepEqual(getTutoVideoTargetDimensions('9:16', '720p'), { width: 720, height: 1280 });
  assert.deepEqual(getTutoVideoTargetDimensions('9:16', '1080p'), { width: 1080, height: 1920 });
});

test('duration, transition, volume, and video trim clamping enforce safe bounds', () => {
  assert.equal(clampSlideDurationSec(0.1), 1);
  assert.equal(clampSlideDurationSec(500), 300);
  assert.equal(clampSlideDurationSec(Number.NaN), 6);

  assert.equal(clampTransitionDurationSec(-1), 0);
  assert.equal(clampTransitionDurationSec(4), 1.5);
  assert.equal(clampTransitionDurationSec(0.5), 0.5);

  assert.equal(clampVolume(-0.2), 0);
  assert.equal(clampVolume(1.8), 1);
  assert.equal(clampVolume(Number.NaN, 0.35), 0.35);

  assert.deepEqual(
    clampVideoLayerTrims({ sourceDurationSec: 10, trimStartSec: -2, trimEndSec: 14 }),
    { trimStartSec: 0, trimEndSec: 10, trimmedDurationSec: 10 }
  );
  assert.deepEqual(
    clampVideoLayerTrims({ sourceDurationSec: 10, trimStartSec: 7.5, trimEndSec: 2.5 }),
    { trimStartSec: 2.5, trimEndSec: 7.5, trimmedDurationSec: 5 }
  );
  assert.deepEqual(
    clampVideoLayerTrims({ sourceDurationSec: 10, trimStartSec: 9.95, trimEndSec: 10 }),
    { trimStartSec: 9.8, trimEndSec: 10, trimmedDurationSec: 0.2 }
  );
  assert.deepEqual(
    clampVideoLayerTrims({ sourceDurationSec: 0, trimStartSec: 1, trimEndSec: 5 }),
    { trimStartSec: 0, trimEndSec: 0, trimmedDurationSec: 0 }
  );
});

test('effective slide duration respects match-video vs clip-to-slide vs background-loop sync modes', () => {
  const matchVideoSlide = makeSlide({
    durationSec: 6,
    media: {
      kind: 'video',
      blobId: 'v1',
      label: 'Clip 1',
      sourceDurationSec: 12,
      trimStartSec: 2,
      trimEndSec: 10.5,
      syncMode: 'match-video',
      fit: 'contain',
      volume: 1,
      muted: false,
      loop: false,
    },
  });
  assert.equal(getEffectiveSlideDurationSec(matchVideoSlide), 8.5);

  // match-video still enforces minimum 1s slide duration for tiny trims
  const tinyMatchSlide = makeSlide({
    durationSec: 6,
    media: {
      kind: 'video',
      blobId: 'v1b',
      label: 'Tiny',
      sourceDurationSec: 10,
      trimStartSec: 0,
      trimEndSec: 0.4,
      syncMode: 'match-video',
      fit: 'contain',
      volume: 1,
      muted: false,
      loop: false,
    },
  });
  assert.equal(getEffectiveSlideDurationSec(tinyMatchSlide), 1);

  const clipToSlide = makeSlide({
    durationSec: 12,
    media: {
      kind: 'video',
      blobId: 'v2',
      label: 'Clip 2',
      sourceDurationSec: 10,
      trimStartSec: 1,
      trimEndSec: 6,
      syncMode: 'clip-to-slide',
      fit: 'cover',
      volume: 0.8,
      muted: true,
      loop: false,
    },
  });
  assert.equal(getEffectiveSlideDurationSec(clipToSlide), 12);

  const bgLoopSlide = makeSlide({
    durationSec: 9,
    media: {
      kind: 'video',
      blobId: 'v3',
      label: 'BG Loop',
      sourceDurationSec: 4,
      trimStartSec: 0,
      trimEndSec: 4,
      syncMode: 'background-loop',
      fit: 'cover',
      volume: 0,
      muted: true,
      loop: true,
    },
  });
  assert.equal(getEffectiveSlideDurationSec(bgLoopSlide), 9);
});

test('transition duration capping, total project duration, and YouTube 00:00 chapters calculate accurately', () => {
  const slides: TutoSlideScene[] = [
    makeSlide({
      id: 's1',
      chapterTitle: 'Introduction',
      durationSec: 5,
      transition: 'fade',
      transitionDurationSec: 0.5,
    }),
    makeSlide({
      id: 's2',
      chapterTitle: 'Live Terminal Demo',
      durationSec: 4, // ignored because match-video = 10.5s
      transition: 'wipeleft',
      transitionDurationSec: 1.5,
      media: {
        kind: 'video',
        blobId: 'vid-demo',
        label: 'Demo',
        sourceDurationSec: 15,
        trimStartSec: 2,
        trimEndSec: 12.5,
        syncMode: 'match-video',
        fit: 'contain',
        volume: 1,
        muted: false,
        loop: false,
      },
    }),
    makeSlide({
      id: 's3',
      headline: 'Wrap-Up',
      chapterTitle: '',
      durationSec: 3,
      transition: 'none',
      transitionDurationSec: 0,
    }),
  ];

  // s1 -> s2 overlap: min(0.5, 0.4 * min(5, 10.5)) = 0.5
  assert.equal(getEffectiveSlideTransitionSec(slides[0], slides[1]), 0.5);
  // s2 -> s3 overlap: min(1.5, 0.4 * min(10.5, 3)) = 1.2
  assert.equal(getEffectiveSlideTransitionSec(slides[1], slides[2]), 1.2);

  const project = makeProject({ slides, aspectRatio: '9:16', tags: ['DevTools'] });
  // Total = 5 + 10.5 + 3 - (0.5 + 1.2) = 16.8s
  assert.equal(getTutoProjectTotalDurationSec(project), 16.8);
  assert.equal(getTutoProjectTotalDurationSec(makeProject({ slides: [] })), 0);

  const chapters = generateTutoYouTubeChapters(project);
  assert.deepEqual(
    chapters.map((c) => ({ timestamp: c.timestamp, seconds: c.seconds, label: c.label })),
    [
      { timestamp: '00:00', seconds: 0, label: 'Introduction' },
      { timestamp: '00:04', seconds: 4.5, label: 'Live Terminal Demo' },
      { timestamp: '00:13', seconds: 13.8, label: 'Wrap-Up' },
    ]
  );

  const meta = formatTutoYouTubeMetadataText(project);
  assert.ok(meta.includes('00:00 Introduction'));
  assert.ok(meta.includes('00:04 Live Terminal Demo'));
  assert.ok(meta.includes('#Shorts'));
});

test('computeTutoVideoSlotRect returns even pixel rectangles within canvas bounds', () => {
  const fullBg = computeTutoVideoSlotRect({
    width: 1920,
    height: 1080,
    layout: 'cover',
    syncMode: 'background-loop',
  });
  assert.deepEqual(fullBg, { x: 0, y: 0, width: 1920, height: 1080, borderRadius: 0 });

  const landscapeVisual = computeTutoVideoSlotRect({
    width: 1920,
    height: 1080,
    layout: 'visual',
    syncMode: 'match-video',
  });
  assert.equal(landscapeVisual.x % 2, 0);
  assert.equal(landscapeVisual.y % 2, 0);
  assert.equal(landscapeVisual.width % 2, 0);
  assert.equal(landscapeVisual.height % 2, 0);
  assert.ok(landscapeVisual.x + landscapeVisual.width <= 1920);
  assert.ok(landscapeVisual.y + landscapeVisual.height <= 1080);

  const portraitShorts = computeTutoVideoSlotRect({
    width: 1080,
    height: 1920,
    layout: 'points',
    syncMode: 'clip-to-slide',
  });
  assert.equal(portraitShorts.width % 2, 0);
  assert.equal(portraitShorts.height % 2, 0);
  assert.ok(portraitShorts.x + portraitShorts.width <= 1080);
  assert.ok(portraitShorts.y + portraitShorts.height <= 1920);
});

test('reorderTutoSlides and duplicateTutoSlideAt clone cleanly and preserve immutability', () => {
  const s1 = makeSlide({ id: 'a', items: ['one'] });
  const s2 = makeSlide({ id: 'b', items: ['two'] });
  const s3 = makeSlide({ id: 'c', items: ['three'] });
  const list = [s1, s2, s3];

  const reordered = reorderTutoSlides(list, 0, 2);
  assert.deepEqual(reordered.map((s) => s.id), ['b', 'c', 'a']);
  assert.deepEqual(list.map((s) => s.id), ['a', 'b', 'c']);

  const { slides: duplicated, insertedIndex } = duplicateTutoSlideAt(list, 1);
  assert.equal(insertedIndex, 2);
  assert.equal(duplicated.length, 4);
  assert.notEqual(duplicated[2].id, duplicated[1].id);
  assert.deepEqual(duplicated[2].items, ['two']);
  duplicated[2].items.push('mutated');
  assert.deepEqual(s2.items, ['two']);
});

test('JSON bundle serialization, validation, and sanitization protect bounds and block unsafe external URLs', () => {
  const seed = makeProject();
  const json = serializeTutoProjectToJson(seed);
  const parsed = parseTutoProjectImportJson(json, 'en');
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.project.title, seed.title);
    assert.equal(parsed.project.slides.length, seed.slides.length);
    assert.notEqual(parsed.project.id, seed.id);
  }

  // Malicious/invalid fields get sanitized or rejected
  const unsafeBundle = JSON.stringify({
    schemaVersion: 1,
    project: {
      title: '  Custom Video  ',
      aspectRatio: '4:5', // invalid for TutoVideo -> fallback 16:9
      resolution: '4k', // invalid -> fallback 1080p
      themeId: 'non-existent',
      slides: [
        {
          layout: 'visual',
          headline: 'External image stripped',
          durationSec: 9999,
          transition: 'fade',
          transitionDurationSec: 12,
          media: {
            kind: 'image',
            src: 'https://evil.example.com/taint.png',
            alt: 'Evil',
            fit: 'cover',
          },
        },
        {
          layout: 'visual',
          headline: 'Video normalized',
          durationSec: -5,
          media: {
            kind: 'video',
            blobId: 'clip-xyz',
            sourceDurationSec: 8,
            trimStartSec: 6,
            trimEndSec: 2,
            syncMode: 'background-loop',
            volume: 4,
            muted: false,
            loop: false,
          },
        },
      ],
    },
  });

  const imported = parseTutoProjectImportJson(unsafeBundle, 'fr');
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.project.aspectRatio, '16:9');
    assert.equal(imported.project.resolution, '1080p');
    assert.equal(imported.project.themeId, 'midnight-slate');
    assert.equal(imported.project.slides[0].durationSec, 300);
    assert.equal(imported.project.slides[0].transitionDurationSec, 1.5);
    assert.deepEqual(imported.project.slides[0].media, { kind: 'none' });
    assert.equal(imported.project.slides[1].durationSec, 1);
    assert.equal(imported.project.slides[1].media?.kind, 'video');
    if (imported.project.slides[1].media?.kind === 'video') {
      assert.equal(imported.project.slides[1].media.trimStartSec, 2);
      assert.equal(imported.project.slides[1].media.trimEndSec, 6);
      assert.equal(imported.project.slides[1].media.volume, 1);
      assert.equal(imported.project.slides[1].media.loop, true);
    }
  }

  assert.equal(parseTutoProjectImportJson('{bad json').ok, false);
  assert.equal(parseTutoProjectImportJson('[]').ok, false);
  assert.equal(parseTutoProjectImportJson('{"schemaVersion":2,"project":{}}').ok, false);
  assert.equal(parseTutoProjectImportJson('{"schemaVersion":1,"project":{"slides":[]}}').ok, false);

  const fallbackProj = sanitizeTutoVideoProject(null, 'fr');
  assert.equal(fallbackProj.id, 'seed-tuto-video-fr');
});

test('importLinkedInDeckToTutoVideo converts deck slides, themes, visuals, chapters, and strips unsafe URLs', () => {
  const seedDeck = buildArchitectureSeedDeck('en', '2026-12-16T09:00:00.000Z');
  seedDeck.themeId = 'executive-navy';
  seedDeck.postCaption = `${seedDeck.postCaption}\n\n#NextJS #TypeScript #nextjs`;
  seedDeck.slides[1].visual = {
    kind: 'image',
    src: '/images/projects/servant-ai-studio-live.png',
    alt: 'Studio preview',
    fit: 'contain',
    caption: 'Local asset',
  };
  seedDeck.slides[2].visual = {
    kind: 'qr',
    url: 'https://lelong.ai.studio/ai-studio/linkedin-slides',
    label: 'Try builder',
  };
  seedDeck.slides[3].visual = {
    kind: 'image',
    src: 'https://external.example.com/tainted-canvas.jpg',
    alt: 'Unsafe external',
    fit: 'cover',
  };

  const imported = importLinkedInDeckToTutoVideo(seedDeck, {
    locale: 'en',
    aspectRatio: '9:16',
    resolution: '720p',
    defaultSlideDurationSec: 8,
    defaultTransition: 'wipeleft',
    defaultTransitionDurationSec: 0.5,
    nowIso: '2026-12-16T12:00:00.000Z',
  });

  assert.ok(imported.id.startsWith('imported-deck-'));
  assert.equal(imported.title, seedDeck.title);
  assert.equal(imported.themeId, 'executive-navy');
  assert.equal(imported.aspectRatio, '9:16');
  assert.equal(imported.resolution, '720p');
  assert.equal(imported.authorName, seedDeck.authorName);
  assert.equal(imported.slides.length, seedDeck.slides.length);
  assert.deepEqual(imported.tags, ['NextJS', 'TypeScript']);
  assert.equal(imported.slides[0].durationSec, 8);
  assert.equal(imported.slides[0].transition, 'wipeleft');
  assert.equal(imported.slides[0].transitionDurationSec, 0.5);
  assert.equal(imported.slides[0].chapterTitle, seedDeck.slides[0].headline);

  // Safe local image preserved
  assert.deepEqual(imported.slides[1].media, {
    kind: 'image',
    src: '/images/projects/servant-ai-studio-live.png',
    alt: 'Studio preview',
    fit: 'contain',
    caption: 'Local asset',
  });
  // QR preserved
  assert.deepEqual(imported.slides[2].media, {
    kind: 'qr',
    url: 'https://lelong.ai.studio/ai-studio/linkedin-slides',
    label: 'Try builder',
  });
  // External HTTP image stripped to none to prevent canvas tainting
  assert.deepEqual(imported.slides[3].media, { kind: 'none' });

  // Mutating imported arrays does not mutate source LinkedIn deck
  imported.slides[0].items.push('mutated');
  assert.equal(seedDeck.slides[0].items.length, 0);

  // Chapters start at 00:00 and cover every slide
  const chapters = generateTutoYouTubeChapters(imported);
  assert.equal(chapters.length, seedDeck.slides.length);
  assert.equal(chapters[0].timestamp, '00:00');
});

test('importLinkedInDeckToTutoVideo defaults to 16:9 1080p and handles empty slides safely in FR', () => {
  const frDeck = buildArchitectureSeedDeck('fr', '2026-12-16T09:00:00.000Z');
  frDeck.slides = [];
  const imported = importLinkedInDeckToTutoVideo(frDeck, {
    locale: 'fr',
    defaultTransition: 'none',
  });
  assert.equal(imported.aspectRatio, '16:9');
  assert.equal(imported.resolution, '1080p');
  assert.equal(imported.defaultTransition, 'none');
  assert.equal(imported.defaultTransitionDurationSec, 0);
  assert.ok(imported.slides.length > 0);
});
