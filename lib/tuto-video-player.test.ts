import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSeedTutoVideoProject,
  createBlankTutoSlide,
  type TutoBackgroundAudioTrack,
  type TutoVideoMediaLayer,
  type TutoVideoProject,
} from './tuto-video';
import {
  buildTutoSceneSpans,
  computeTutoBackgroundAudioGain,
  detectVideoFileExtension,
  isSlideSpeechActive,
  mapHybridPlayerKeyAction,
  resolveTutoPlaybackAtTime,
  resolveVideoLayerTargetTime,
} from './tuto-video-player';

function makeTwoSlideProject(): TutoVideoProject {
  const base = buildSeedTutoVideoProject('en', '2026-12-17T08:00:00.000Z');
  const videoMedia: TutoVideoMediaLayer = {
    kind: 'video',
    blobId: 'vid-1',
    label: 'demo.mp4',
    sourceDurationSec: 10,
    trimStartSec: 2,
    trimEndSec: 7,
    syncMode: 'match-video',
    fit: 'contain',
    volume: 0.9,
    muted: false,
    loop: false,
    hasAudio: true,
  };
  return {
    ...base,
    slides: [
      {
        ...createBlankTutoSlide('cover', 'en'),
        id: 's1',
        durationSec: 4,
        transition: 'none',
        transitionDurationSec: 0,
      },
      {
        ...createBlankTutoSlide('visual', 'en'),
        id: 's2',
        durationSec: 8,
        transition: 'none',
        transitionDurationSec: 0,
        media: videoMedia,
      },
    ],
  };
}

test('buildTutoSceneSpans and resolveTutoPlaybackAtTime resolve slide index, local time, next preload, and video time', () => {
  const project = makeTwoSlideProject();
  const spans = buildTutoSceneSpans(project);
  assert.equal(spans.length, 2);
  assert.equal(spans[0].startSec, 0);
  assert.equal(spans[0].endSec, 4);
  assert.equal(spans[1].startSec, 4);
  // Second slide uses match-video trimmed duration (7 - 2 = 5s)
  assert.equal(spans[1].effectiveDurationSec, 5);
  assert.equal(spans[1].endSec, 9);

  const atIntro = resolveTutoPlaybackAtTime(project, 1.5);
  assert.ok(atIntro);
  assert.equal(atIntro.slideIndex, 0);
  assert.equal(atIntro.localSlideTimeSec, 1.5);
  assert.equal(atIntro.nextSlideIndex, 1);
  assert.equal(atIntro.videoTargetTimeSec, null);

  const atVideo = resolveTutoPlaybackAtTime(project, 6.5);
  assert.ok(atVideo);
  assert.equal(atVideo.slideIndex, 1);
  assert.equal(atVideo.localSlideTimeSec, 2.5);
  assert.equal(atVideo.nextSlideIndex, null);
  // trimStartSec (2) + localSlideTimeSec (2.5) = 4.5s
  assert.equal(atVideo.videoTargetTimeSec, 4.5);
});

test('resolveVideoLayerTargetTime handles looping background-loop and non-looping clip-to-slide', () => {
  const loopingVideo: TutoVideoMediaLayer = {
    kind: 'video',
    blobId: 'v-loop',
    label: 'bg.mp4',
    sourceDurationSec: 10,
    trimStartSec: 1,
    trimEndSec: 4,
    syncMode: 'background-loop',
    fit: 'cover',
    volume: 0,
    muted: true,
    loop: true,
  };
  assert.equal(resolveVideoLayerTargetTime(loopingVideo, 0), 1);
  assert.equal(resolveVideoLayerTargetTime(loopingVideo, 3.5), 1.5);

  const clampedVideo: TutoVideoMediaLayer = {
    ...loopingVideo,
    syncMode: 'clip-to-slide',
    loop: false,
  };
  assert.equal(resolveVideoLayerTargetTime(clampedVideo, 1.5), 2.5);
  assert.equal(resolveVideoLayerTargetTime(clampedVideo, 8), 4);
});

test('computeTutoBackgroundAudioGain ducks during speech and fades out cleanly', () => {
  const bg: TutoBackgroundAudioTrack = {
    blobId: 'bg-1',
    label: 'ambient.mp3',
    durationSec: 30,
    volume: 0.4,
    duckedVolume: 0.12,
    fadeOutSec: 2,
    loop: true,
  };

  assert.equal(computeTutoBackgroundAudioGain(bg, false, 3, 20), 0.4);
  assert.equal(computeTutoBackgroundAudioGain(bg, true, 3, 20), 0.12);
  assert.equal(computeTutoBackgroundAudioGain(bg, false, 19, 20), 0.2);
  assert.equal(computeTutoBackgroundAudioGain(bg, false, 20, 20), 0);
  assert.equal(computeTutoBackgroundAudioGain(null, false, 2, 20), 0);
});

test('isSlideSpeechActive, detectVideoFileExtension, and mapHybridPlayerKeyAction behave deterministically', () => {
  const project = makeTwoSlideProject();
  assert.equal(isSlideSpeechActive(project.slides[0]), false);
  assert.equal(isSlideSpeechActive(project.slides[1]), true);

  assert.equal(detectVideoFileExtension({ name: 'clip.WEBM' }), 'webm');
  assert.equal(detectVideoFileExtension({ name: 'screen.mov' }), 'mov');
  assert.equal(detectVideoFileExtension({ type: 'video/quicktime' }), 'mov');
  assert.equal(detectVideoFileExtension({ name: 'demo.mp4' }), 'mp4');

  assert.deepEqual(
    mapHybridPlayerKeyAction('h', { mode: 'window', controlsHidden: false }),
    { type: 'toggle-hud' }
  );
  assert.deepEqual(
    mapHybridPlayerKeyAction('Escape', { mode: 'window', controlsHidden: true }),
    { type: 'toggle-hud' }
  );
  assert.deepEqual(
    mapHybridPlayerKeyAction('Escape', { mode: 'window', controlsHidden: false }),
    { type: 'exit' }
  );
  assert.deepEqual(
    mapHybridPlayerKeyAction(' ', { mode: 'closed', controlsHidden: false }),
    { type: 'none' }
  );
});
