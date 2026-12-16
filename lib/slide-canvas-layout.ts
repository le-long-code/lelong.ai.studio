import type { SlideAspectRatio, SlideLayoutType } from './linkedin-slides';
import {
  computeTutoVideoSlotRect,
  getTutoVideoTargetDimensions,
  type TutoVideoAspectRatio,
  type TutoVideoResolution,
  type TutoVideoSlotRect,
  type TutoVideoSyncMode,
} from './tuto-video';

export type SlideCanvasAspectRatio = SlideAspectRatio | '9:16';

export interface SlideCanvasDimensionSpec {
  id: SlideCanvasAspectRatio;
  widthPx: number;
  heightPx: number;
  widthPt?: number;
  heightPt?: number;
}

export const SLIDE_CANVAS_ASPECT_SPECS: Record<
  SlideCanvasAspectRatio,
  SlideCanvasDimensionSpec
> = {
  '4:5': {
    id: '4:5',
    widthPx: 1080,
    heightPx: 1350,
    widthPt: 540,
    heightPt: 675,
  },
  '1:1': {
    id: '1:1',
    widthPx: 1080,
    heightPx: 1080,
    widthPt: 540,
    heightPt: 540,
  },
  '16:9': {
    id: '16:9',
    widthPx: 1920,
    heightPx: 1080,
    widthPt: 720,
    heightPt: 405,
  },
  '9:16': {
    id: '9:16',
    widthPx: 1080,
    heightPx: 1920,
  },
};

export type ComputeVideoSlotRectParams =
  | {
      width: number;
      height: number;
      layout: SlideLayoutType;
      syncMode: TutoVideoSyncMode;
    }
  | {
      aspectRatio: TutoVideoAspectRatio;
      resolution?: TutoVideoResolution;
      layout: SlideLayoutType;
      syncMode: TutoVideoSyncMode;
    };

export function computeVideoSlotRect(
  params: ComputeVideoSlotRectParams
): TutoVideoSlotRect {
  if ('aspectRatio' in params) {
    const dims = getTutoVideoTargetDimensions(
      params.aspectRatio,
      params.resolution ?? '1080p'
    );
    return computeTutoVideoSlotRect({
      width: dims.width,
      height: dims.height,
      layout: params.layout,
      syncMode: params.syncMode,
    });
  }
  return computeTutoVideoSlotRect(params);
}

export function isFullCanvasVideoSlot(
  slot: TutoVideoSlotRect | null | undefined,
  canvasWidth: number,
  canvasHeight: number
): boolean {
  if (!slot) return false;
  return (
    slot.x <= 0 &&
    slot.y <= 0 &&
    slot.width >= canvasWidth &&
    slot.height >= canvasHeight
  );
}

export interface SlideSafeRegion {
  mode: 'full' | 'full-scrim' | 'left-column' | 'top-band';
  contentX: number;
  contentW: number;
  contentMaxY: number;
}

export function computeSlideSafeRegionWithVideoSlot(params: {
  width: number;
  height: number;
  padX: number;
  headerBottomY: number;
  footerTop: number;
  videoSlotRect: TutoVideoSlotRect | null | undefined;
}): SlideSafeRegion {
  const { width, height, padX, headerBottomY, footerTop, videoSlotRect } = params;
  const fullW = Math.max(120, width - padX * 2);

  if (!videoSlotRect) {
    return {
      mode: 'full',
      contentX: padX,
      contentW: fullW,
      contentMaxY: footerTop,
    };
  }

  if (isFullCanvasVideoSlot(videoSlotRect, width, height)) {
    return {
      mode: 'full-scrim',
      contentX: padX,
      contentW: fullW,
      contentMaxY: footerTop,
    };
  }

  const isLandscape = width >= height;
  const leftColumnWidth = videoSlotRect.x - padX - 36;
  if (isLandscape && leftColumnWidth >= 340) {
    return {
      mode: 'left-column',
      contentX: padX,
      contentW: leftColumnWidth,
      contentMaxY: footerTop,
    };
  }

  return {
    mode: 'top-band',
    contentX: padX,
    contentW: fullW,
    contentMaxY: Math.max(headerBottomY + 80, videoSlotRect.y - 24),
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const safeAlpha = Number.isFinite(alpha)
    ? Math.min(1, Math.max(0, alpha))
    : 1;
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `rgba(9, 9, 11, ${safeAlpha})`;
  }
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
}
