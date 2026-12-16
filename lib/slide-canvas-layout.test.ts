import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSlideSafeRegionWithVideoSlot,
  computeVideoSlotRect,
  hexToRgba,
  isFullCanvasVideoSlot,
  SLIDE_CANVAS_ASPECT_SPECS,
} from './slide-canvas-layout';

test('SLIDE_CANVAS_ASPECT_SPECS includes 16:9 (1920x1080) and 9:16 (1080x1920) alongside LinkedIn presets', () => {
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['4:5'].widthPx, 1080);
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['4:5'].heightPx, 1350);
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['1:1'].widthPx, 1080);
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['1:1'].heightPx, 1080);
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['16:9'].widthPx, 1920);
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['16:9'].heightPx, 1080);
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['9:16'].widthPx, 1080);
  assert.equal(SLIDE_CANVAS_ASPECT_SPECS['9:16'].heightPx, 1920);
});

test('computeVideoSlotRect supports aspectRatio+resolution presets and raw pixel dimensions', () => {
  const hd = computeVideoSlotRect({
    aspectRatio: '16:9',
    resolution: '720p',
    layout: 'visual',
    syncMode: 'match-video',
  });
  assert.equal(hd.x % 2, 0);
  assert.equal(hd.y % 2, 0);
  assert.ok(hd.x + hd.width <= 1280);
  assert.ok(hd.y + hd.height <= 720);

  const shorts = computeVideoSlotRect({
    aspectRatio: '9:16',
    resolution: '1080p',
    layout: 'points',
    syncMode: 'clip-to-slide',
  });
  assert.ok(shorts.x + shorts.width <= 1080);
  assert.ok(shorts.y + shorts.height <= 1920);

  const fullBg = computeVideoSlotRect({
    aspectRatio: '16:9',
    resolution: '1080p',
    layout: 'cover',
    syncMode: 'background-loop',
  });
  assert.equal(isFullCanvasVideoSlot(fullBg, 1920, 1080), true);
});

test('computeSlideSafeRegionWithVideoSlot prevents text overlap with framed video cutouts', () => {
  // 16:9 visual layout places video on the right -> text constrained to left column
  const landscapeVisualSlot = computeVideoSlotRect({
    width: 1920,
    height: 1080,
    layout: 'visual',
    syncMode: 'match-video',
  });
  const leftRegion = computeSlideSafeRegionWithVideoSlot({
    width: 1920,
    height: 1080,
    padX: 112,
    headerBottomY: 142,
    footerTop: 962,
    videoSlotRect: landscapeVisualSlot,
  });
  assert.equal(leftRegion.mode, 'left-column');
  assert.ok(leftRegion.contentX + leftRegion.contentW < landscapeVisualSlot.x);

  // 16:9 cover layout places lower theater frame -> text constrained to top band
  const landscapeCoverSlot = computeVideoSlotRect({
    width: 1920,
    height: 1080,
    layout: 'cover',
    syncMode: 'clip-to-slide',
  });
  const topRegion = computeSlideSafeRegionWithVideoSlot({
    width: 1920,
    height: 1080,
    padX: 112,
    headerBottomY: 142,
    footerTop: 962,
    videoSlotRect: landscapeCoverSlot,
  });
  assert.equal(topRegion.mode, 'top-band');
  assert.ok(topRegion.contentMaxY < landscapeCoverSlot.y);

  // 9:16 Shorts places video in lower half -> text constrained to top band
  const shortsSlot = computeVideoSlotRect({
    width: 1080,
    height: 1920,
    layout: 'points',
    syncMode: 'match-video',
  });
  const shortsRegion = computeSlideSafeRegionWithVideoSlot({
    width: 1080,
    height: 1920,
    padX: 84,
    headerBottomY: 180,
    footerTop: 1770,
    videoSlotRect: shortsSlot,
  });
  assert.equal(shortsRegion.mode, 'top-band');
  assert.ok(shortsRegion.contentMaxY < shortsSlot.y);

  // background-loop returns full-scrim
  const bgSlot = computeVideoSlotRect({
    width: 1920,
    height: 1080,
    layout: 'cover',
    syncMode: 'background-loop',
  });
  const scrimRegion = computeSlideSafeRegionWithVideoSlot({
    width: 1920,
    height: 1080,
    padX: 112,
    headerBottomY: 142,
    footerTop: 962,
    videoSlotRect: bgSlot,
  });
  assert.equal(scrimRegion.mode, 'full-scrim');
});

test('hexToRgba converts 6-digit hex colors and clamps alpha safely', () => {
  assert.equal(hexToRgba('#09090B', 0.78), 'rgba(9, 9, 11, 0.78)');
  assert.equal(hexToRgba('#FAF9F6', 2), 'rgba(250, 249, 246, 1)');
  assert.equal(hexToRgba('invalid', 0.5), 'rgba(9, 9, 11, 0.5)');
});
