import test from 'node:test';
import assert from 'node:assert/strict';
import { buildArchitectureSeedDeck } from './linkedin-slides';
import {
  buildSeedTutoVideoProject,
  buildTutoCaptionCues,
  buildTutoCaptionFilename,
  clampSlideDurationSec,
  clampTransitionDurationSec,
  clampVideoLayerTrims,
  clampVolume,
  computeTutoVideoSlotRect,
  createBlankTutoSlide,
  duplicateTutoSlideAt,
  formatSrtTimestamp,
  formatTutoYouTubeMetadataText,
  formatVttTimestamp,
  generateTutoSrt,
  generateTutoVtt,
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

test('formatSrtTimestamp and formatVttTimestamp format sub-second, rollover, >1h, and clamped timestamps', () => {
  assert.equal(formatSrtTimestamp(0), '00:00:00,000');
  assert.equal(formatVttTimestamp(0), '00:00:00.000');

  assert.equal(formatSrtTimestamp(5.9999), '00:00:06,000');
  assert.equal(formatVttTimestamp(5.9999), '00:00:06.000');

  assert.equal(formatSrtTimestamp(65.432), '00:01:05,432');
  assert.equal(formatVttTimestamp(65.432), '00:01:05.432');

  assert.equal(formatSrtTimestamp(3661.25), '01:01:01,250');
  assert.equal(formatVttTimestamp(3661.25), '01:01:01.250');

  assert.equal(formatSrtTimestamp(-3.5), '00:00:00,000');
  assert.equal(formatVttTimestamp(Number.NaN), '00:00:00.000');
});

test('buildTutoCaptionCues, generateTutoSrt, and generateTutoVtt align with transitions and match-video trims', () => {
  const slides: TutoSlideScene[] = [
    makeSlide({
      id: 'cap-1',
      durationSec: 5,
      transition: 'fade',
      transitionDurationSec: 0.5,
      speakerNotes: 'Welcome to TutoVideo Builder.',
    }),
    makeSlide({
      id: 'cap-2',
      durationSec: 4, // overridden by match-video (9.5 - 3 = 6.5s)
      transition: 'wipeleft',
      transitionDurationSec: 0.5,
      speakerNotes: 'Trimmed demo runs right inside the slide frame.',
      media: {
        kind: 'video',
        blobId: 'v-cap-2',
        label: 'Demo clip',
        sourceDurationSec: 12,
        trimStartSec: 3,
        trimEndSec: 9.5,
        syncMode: 'match-video',
        fit: 'contain',
        volume: 1,
        muted: false,
        loop: false,
      },
    }),
    makeSlide({
      id: 'cap-3',
      headline: 'Fallback Slide Headline',
      body: 'Fallback body text',
      durationSec: 4,
      transition: 'none',
      transitionDurationSec: 0,
      speakerNotes: '',
    }),
  ];

  const project = makeProject({ slides });

  // With transitionsEnabled = true (default):
  // Slide 0 window: [0, 5 - 0.5] = [0, 4.5]
  // Slide 1 window: [4.5, 4.5 + (6.5 - 0.5)] = [4.5, 10.5]
  // Slide 2 window: [10.5, 14.5] (skipped in 'speaker-notes' mode)
  const cuesWithTransitions = buildTutoCaptionCues(project, { transitionsEnabled: true });
  assert.equal(cuesWithTransitions.length, 2);
  assert.deepEqual(
    cuesWithTransitions.map((c) => ({
      index: c.index,
      startSec: c.startSec,
      endSec: c.endSec,
      startSrt: c.startTimestampSrt,
      endSrt: c.endTimestampSrt,
    })),
    [
      { index: 1, startSec: 0, endSec: 4.5, startSrt: '00:00:00,000', endSrt: '00:00:04,500' },
      { index: 2, startSec: 4.5, endSec: 10.5, startSrt: '00:00:04,500', endSrt: '00:00:10,500' },
    ]
  );

  // With transitionsEnabled = false and source = 'notes-or-slide':
  // Slide 0: [0, 5], Slide 1: [5, 11.5], Slide 2: [11.5, 15.5]
  const cuesWithFallback = buildTutoCaptionCues(project, {
    transitionsEnabled: false,
    source: 'notes-or-slide',
  });
  assert.equal(cuesWithFallback.length, 4); // Slide 2 splits 2 paragraphs ('Fallback Slide Headline' + 'Fallback body text')
  assert.equal(cuesWithFallback[0].endSec, 5);
  assert.equal(cuesWithFallback[1].startSec, 5);
  assert.equal(cuesWithFallback[1].endSec, 11.5);
  assert.equal(cuesWithFallback[2].startSec, 11.5);
  assert.equal(cuesWithFallback[3].endSec, 15.5);

  const srt = generateTutoSrt(project, { transitionsEnabled: true });
  assert.match(srt, /^1\n00:00:00,000 --> 00:00:04,500\nWelcome to TutoVideo Builder\./);
  assert.match(srt, /\n\n2\n00:00:04,500 --> 00:00:10,500\n/);

  const vtt = generateTutoVtt(project, { transitionsEnabled: true });
  assert.ok(vtt.startsWith('WEBVTT\n\n'));
  assert.match(vtt, /00:00:00\.000 --> 00:00:04\.500\nWelcome to TutoVideo Builder\./);
  assert.match(vtt, /00:00:04\.500 --> 00:00:10\.500\n/);
});

test('caption generator splits long scripts into bounded lines, escapes arrows, and formats empty/filenames cleanly', () => {
  const longProject = makeProject({
    title: 'Tutoriel Vidéo : Voix & Sous-titres!',
    slides: [
      makeSlide({
        id: 'long-1',
        durationSec: 12,
        transition: 'none',
        speakerNotes:
          'First sentence demonstrates arrow --> sanitization cleanly.\r\n\r\n' +
          'Second paragraph contains enough detailed words to wrap nicely across multiple subtitle cues without exceeding reading limits per screen.',
      }),
    ],
  });

  const cues = buildTutoCaptionCues(longProject, {
    maxCharsPerLine: 42,
    maxLinesPerCue: 2,
  });
  assert.ok(cues.length >= 3);
  assert.equal(cues[0].startSec, 0);
  assert.equal(cues[cues.length - 1].endSec, 12);

  for (let i = 0; i < cues.length; i += 1) {
    const cue = cues[i];
    assert.ok(cue.startSec < cue.endSec, 'Cue duration must be strictly positive');
    if (i > 0) {
      assert.ok(cue.startSec >= cues[i - 1].endSec, 'Cues must never overlap');
    }
    assert.equal(cue.text.includes('-->'), false, 'Embedded --> must be escaped');
    assert.ok(cue.text.split('\n').length <= 2, 'Cue must not exceed maxLinesPerCue');
  }

  const emptyProject = makeProject({
    slides: [makeSlide({ id: 'empty-1', speakerNotes: '   ' })],
  });
  assert.equal(generateTutoSrt(emptyProject), '');
  assert.equal(generateTutoVtt(emptyProject), 'WEBVTT\n');

  assert.equal(
    buildTutoCaptionFilename(longProject, 'srt', 'fr'),
    'tutoriel-video-voix-sous-titres.fr.srt'
  );
  assert.equal(buildTutoCaptionFilename({ title: '   ' }, 'vtt'), 'tuto-video.vtt');
});

test('sanitizeTutoVideoProject preserves webm voiceover and background audio extensions while dropping unsupported ones', () => {
  const sanitized = sanitizeTutoVideoProject(
    {
      slides: [
        {
          id: 'vo-slide',
          headline: 'Recorded Voiceover',
          durationSec: 6,
          voiceover: {
            blobId: 'vo-blob-webm',
            label: 'Mic take 1',
            durationSec: 4.35,
            volume: 0.9,
            fileExtension: 'webm',
          },
        },
        {
          id: 'vo-slide-bad',
          headline: 'Unknown audio ext',
          durationSec: 5,
          voiceover: {
            blobId: 'vo-blob-bad',
            label: 'Bad ext',
            durationSec: 2,
            volume: 1,
            fileExtension: 'flac',
          },
        },
      ],
      backgroundAudio: {
        blobId: 'bg-webm',
        label: 'Ambient loop',
        durationSec: 20,
        volume: 0.25,
        duckedVolume: 0.1,
        fadeOutSec: 1.5,
        loop: true,
        fileExtension: 'webm',
      },
    },
    'en'
  );

  assert.equal(sanitized.slides[0].voiceover?.fileExtension, 'webm');
  assert.equal(sanitized.slides[1].voiceover?.fileExtension, undefined);
  assert.equal(sanitized.backgroundAudio?.fileExtension, 'webm');
});
