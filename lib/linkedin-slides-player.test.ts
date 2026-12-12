import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampFloatingPosition,
  computeAutoPlayProgressPercent,
  getDefaultFloatingPosition,
  mapPlayerKeyboardAction,
  PLAYER_INTERVAL_OPTIONS,
  resolveNextPlayerSlideIndex,
  resolvePrevPlayerSlideIndex,
} from './linkedin-slides-player';

test('PLAYER_INTERVAL_OPTIONS provides expected timer presets', () => {
  assert.deepEqual(PLAYER_INTERVAL_OPTIONS, [2, 3, 5, 8]);
});

test('resolveNextPlayerSlideIndex handles stepping, looping, and stopping cleanly', () => {
  assert.equal(resolveNextPlayerSlideIndex(0, 6, false), 1);
  assert.equal(resolveNextPlayerSlideIndex(4, 6, false), 5);
  assert.equal(resolveNextPlayerSlideIndex(5, 6, false), null);
  assert.equal(resolveNextPlayerSlideIndex(5, 6, true), 0);
  assert.equal(resolveNextPlayerSlideIndex(0, 0, true), null);
});

test('resolvePrevPlayerSlideIndex steps backward with optional wrap-around', () => {
  assert.equal(resolvePrevPlayerSlideIndex(2, 6, false), 1);
  assert.equal(resolvePrevPlayerSlideIndex(0, 6, false), 0);
  assert.equal(resolvePrevPlayerSlideIndex(0, 6, true), 5);
});

test('computeAutoPlayProgressPercent clamps between 0 and 100', () => {
  assert.equal(computeAutoPlayProgressPercent(-50, 3), 0);
  assert.equal(computeAutoPlayProgressPercent(1500, 3), 50);
  assert.equal(computeAutoPlayProgressPercent(4000, 3), 100);
});

test('floating window positioning stays within viewport bounds', () => {
  const viewport = { width: 1440, height: 900 };
  const initial = getDefaultFloatingPosition('compact', viewport);
  assert.equal(initial.x > 900, true);
  assert.equal(initial.y > 300, true);

  const clampedNegative = clampFloatingPosition(
    { x: -120, y: -40 },
    'large',
    viewport
  );
  assert.equal(clampedNegative.x, 12);
  assert.equal(clampedNegative.y, 12);

  const clampedOverflow = clampFloatingPosition(
    { x: 2400, y: 2000 },
    'large',
    { width: 390, height: 844 }
  );
  assert.equal(clampedOverflow.x, 12);
  assert.equal(clampedOverflow.y >= 12 && clampedOverflow.y < 300, true);
});

test('mapPlayerKeyboardAction maps navigation, play/pause, clean HUD, fullscreen, and escape', () => {
  assert.deepEqual(
    mapPlayerKeyboardAction('ArrowRight', {
      mode: 'closed',
      controlsHidden: false,
    }),
    { type: 'none' }
  );

  assert.deepEqual(
    mapPlayerKeyboardAction(' ', {
      mode: 'theater',
      controlsHidden: false,
    }),
    { type: 'toggle-play' }
  );

  assert.deepEqual(
    mapPlayerKeyboardAction('h', {
      mode: 'fullscreen',
      controlsHidden: false,
    }),
    { type: 'toggle-hud' }
  );

  assert.deepEqual(
    mapPlayerKeyboardAction('Escape', {
      mode: 'theater',
      controlsHidden: true,
    }),
    { type: 'toggle-hud' }
  );

  assert.deepEqual(
    mapPlayerKeyboardAction('Escape', {
      mode: 'theater',
      controlsHidden: false,
    }),
    { type: 'exit' }
  );

  assert.deepEqual(
    mapPlayerKeyboardAction('f', {
      mode: 'theater',
      controlsHidden: false,
    }),
    { type: 'toggle-fullscreen' }
  );
});
