export type PlayerMode = 'closed' | 'theater' | 'floating' | 'fullscreen';

export type PlayerIntervalSeconds = 2 | 3 | 5 | 8;

export const PLAYER_INTERVAL_OPTIONS: readonly PlayerIntervalSeconds[] = [
  2, 3, 5, 8,
];

export type FloatingWindowSize = 'compact' | 'large';

export interface FloatingWindowPosition {
  x: number;
  y: number;
}

export interface ViewportBounds {
  width: number;
  height: number;
}

export interface PlayerKeyboardOptions {
  mode: PlayerMode;
  controlsHidden: boolean;
}

export type PlayerKeyboardAction =
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'first' }
  | { type: 'last' }
  | { type: 'toggle-play' }
  | { type: 'toggle-hud' }
  | { type: 'toggle-fullscreen' }
  | { type: 'exit' }
  | { type: 'none' };

export function resolveNextPlayerSlideIndex(
  currentIndex: number,
  totalSlides: number,
  loop: boolean
): number | null {
  if (totalSlides <= 0) return null;
  if (currentIndex < 0) return 0;
  if (currentIndex + 1 < totalSlides) {
    return currentIndex + 1;
  }
  return loop ? 0 : null;
}

export function resolvePrevPlayerSlideIndex(
  currentIndex: number,
  totalSlides: number,
  loop: boolean
): number {
  if (totalSlides <= 0) return 0;
  if (currentIndex > 0) {
    return currentIndex - 1;
  }
  return loop ? totalSlides - 1 : 0;
}

export function computeAutoPlayProgressPercent(
  elapsedMs: number,
  intervalSeconds: PlayerIntervalSeconds
): number {
  const durationMs = intervalSeconds * 1000;
  if (durationMs <= 0 || elapsedMs <= 0) return 0;
  if (elapsedMs >= durationMs) return 100;
  return Math.round((elapsedMs / durationMs) * 1000) / 10;
}

export function getFloatingWindowDimensions(
  size: FloatingWindowSize,
  viewport: ViewportBounds
): { width: number; heightEstimate: number } {
  const maxAllowedWidth = Math.max(260, viewport.width - 24);
  const desiredWidth = size === 'large' ? 380 : 304;
  const width = Math.min(desiredWidth, maxAllowedWidth);
  // Portrait 4:5 slide (width * 1.25) + header/footer/padding (~120px)
  const heightEstimate = Math.min(
    viewport.height - 24,
    Math.round(width * 1.25 + 124)
  );
  return { width, heightEstimate };
}

export function getDefaultFloatingPosition(
  size: FloatingWindowSize,
  viewport: ViewportBounds
): FloatingWindowPosition {
  const { width, heightEstimate } = getFloatingWindowDimensions(size, viewport);
  const margin = 16;
  return {
    x: Math.max(margin, viewport.width - width - margin),
    y: Math.max(margin, viewport.height - heightEstimate - margin),
  };
}

export function clampFloatingPosition(
  pos: FloatingWindowPosition,
  size: FloatingWindowSize,
  viewport: ViewportBounds
): FloatingWindowPosition {
  const { width, heightEstimate } = getFloatingWindowDimensions(size, viewport);
  const margin = 12;
  const maxX = Math.max(margin, viewport.width - width - margin);
  const maxY = Math.max(margin, viewport.height - heightEstimate - margin);

  return {
    x: Math.min(maxX, Math.max(margin, Math.round(pos.x))),
    y: Math.min(maxY, Math.max(margin, Math.round(pos.y))),
  };
}

export function mapPlayerKeyboardAction(
  key: string,
  opts: PlayerKeyboardOptions
): PlayerKeyboardAction {
  if (opts.mode === 'closed') {
    return { type: 'none' };
  }

  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
    case 'PageDown':
      return { type: 'next' };
    case 'ArrowLeft':
    case 'ArrowUp':
    case 'PageUp':
      return { type: 'prev' };
    case 'Home':
      return { type: 'first' };
    case 'End':
      return { type: 'last' };
    case ' ':
    case 'Spacebar':
    case 'k':
    case 'K':
      return { type: 'toggle-play' };
    case 'h':
    case 'H':
      return { type: 'toggle-hud' };
    case 'f':
    case 'F':
      return { type: 'toggle-fullscreen' };
    case 'Escape':
      if (opts.controlsHidden && opts.mode !== 'floating') {
        return { type: 'toggle-hud' };
      }
      return { type: 'exit' };
    default:
      return { type: 'none' };
  }
}
