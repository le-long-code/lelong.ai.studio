import {
  isSafeSlideImageSrc,
  isValidQrUrl,
  SLIDE_THEMES,
  type SlideImageFit,
  type SlideLayoutType,
  type SlideThemeId,
  type SlideThemeSpec,
  type SlideVisual,
} from '@/lib/linkedin-slides';
import { buildQrMatrix } from '@/lib/linkedin-slide-visuals';
import {
  computeSlideSafeRegionWithVideoSlot,
  computeVideoSlotRect,
  hexToRgba,
  isFullCanvasVideoSlot,
  SLIDE_CANVAS_ASPECT_SPECS,
  type SlideCanvasAspectRatio,
} from '@/lib/slide-canvas-layout';
import {
  getTutoVideoTargetDimensions,
  type TutoSlideScene,
  type TutoVideoProject,
  type TutoVideoResolution,
  type TutoVideoSlotRect,
} from '@/lib/tuto-video';

export {
  computeVideoSlotRect,
  SLIDE_CANVAS_ASPECT_SPECS,
  type SlideCanvasAspectRatio,
};

export interface SlideCanvasDeckInput {
  aspectRatio: SlideCanvasAspectRatio;
  themeId: SlideThemeId;
  authorName: string;
  authorHandle: string;
  authorRole: string;
  showSlideNumbers: boolean;
  showSwipeHint?: boolean;
  totalSlides: number;
}

export interface SlideCanvasSceneInput {
  layout: SlideLayoutType;
  eyebrow: string;
  headline: string;
  body: string;
  items: string[];
  metricValue: string;
  metricLabel: string;
  leftTitle: string;
  leftItems: string[];
  rightTitle: string;
  rightItems: string[];
  codeSnippet: string;
  codeCaption: string;
  ctaLabel: string;
  visual?: SlideVisual;
}

export interface RenderSlideCanvasOptions {
  aspectRatio?: SlideCanvasAspectRatio;
  widthPx?: number;
  heightPx?: number;
  videoSlotRect?: TutoVideoSlotRect | null;
  videoCutoutMode?: 'transparent' | 'placeholder';
  videoPlaceholderImageSrc?: string;
  videoFit?: SlideImageFit;
  backgroundScrimOpacity?: number;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!isSafeSlideImageSrc(src)) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function formatQrDisplayUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    const combined = `${parsed.hostname}${path}`;
    return combined.length > 44 ? `${combined.slice(0, 41)}...` : combined;
  } catch {
    return raw.slice(0, 44);
  }
}

function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: SlideImageFit,
  pad: number
) {
  const imgW = Math.max(1, img.naturalWidth || img.width || w);
  const imgH = Math.max(1, img.naturalHeight || img.height || h);
  const innerW = Math.max(1, w - pad * 2);
  const innerH = Math.max(1, h - pad * 2);

  if (fit === 'cover') {
    const scale = Math.max(innerW / imgW, innerH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = x + (w - drawW) / 2;
    const drawY = y + (h - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    const scale = Math.min(innerW / imgW, innerH / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const drawX = x + (w - drawW) / 2;
    const drawY = y + (h - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }
}

function drawImageBox(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: SlideImageFit,
  theme: SlideThemeSpec
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 18);
  ctx.fillStyle = theme.surfaceHex;
  ctx.fill();
  ctx.clip();
  drawImageFitted(ctx, img, x, y, w, h, fit, fit === 'contain' ? 12 : 0);
  ctx.restore();

  ctx.strokeStyle = theme.borderHex;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, 18);
  ctx.stroke();
}

function drawQrCard(
  ctx: CanvasRenderingContext2D,
  qrUrl: string,
  qrLabel: string | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: SlideThemeSpec,
  sansFamily: string,
  monoFamily: string,
  featured: boolean
) {
  if (!isValidQrUrl(qrUrl)) return;
  const matrix = buildQrMatrix(qrUrl);
  if (!matrix) return;

  ctx.fillStyle = theme.surfaceHex;
  ctx.strokeStyle = theme.borderHex;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();

  const cardPad = featured ? 28 : 18;
  const maxQrBox = Math.min(h - cardPad * 2, featured ? 280 : 156);
  const quietModules = 2;
  const totalModules = matrix.size + quietModules * 2;
  const modulePx = Math.max(2, Math.floor(maxQrBox / totalModules));
  const qrDrawSize = modulePx * totalModules;
  const qrX = x + cardPad;
  const qrY = y + Math.round((h - qrDrawSize) / 2);

  // Forced #FFFFFF quiet-zone card regardless of theme
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, qrX, qrY, qrDrawSize, qrDrawSize, 12);
  ctx.fill();

  ctx.fillStyle = '#111827';
  for (let i = 0; i < matrix.modules.length; i += 1) {
    if (!matrix.modules[i]) continue;
    const col = (i % matrix.size) + quietModules;
    const row = Math.floor(i / matrix.size) + quietModules;
    ctx.fillRect(
      qrX + col * modulePx,
      qrY + row * modulePx,
      modulePx,
      modulePx
    );
  }

  const textX = qrX + qrDrawSize + (featured ? 32 : 24);
  const textW = Math.max(120, x + w - cardPad - textX);
  let textY = y + Math.round(h / 2) - (qrLabel ? 30 : 12);

  if (qrLabel && qrLabel.trim()) {
    ctx.font = `700 ${featured ? 30 : 25}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const labelLines = wrapCanvasLines(ctx, qrLabel.trim(), textW).slice(0, 2);
    for (const line of labelLines) {
      ctx.fillText(line, textX, textY);
      textY += featured ? 38 : 32;
    }
    textY += 6;
  }

  ctx.font = `600 ${featured ? 22 : 20}px ${monoFamily}`;
  ctx.fillStyle = theme.accentHex;
  const shortUrl = formatQrDisplayUrl(qrUrl);
  ctx.fillText(shortUrl, textX, textY);
}

async function drawSlideVisualBlock(
  ctx: CanvasRenderingContext2D,
  visual: SlideVisual,
  x: number,
  y: number,
  w: number,
  maxH: number,
  theme: SlideThemeSpec,
  sansFamily: string,
  monoFamily: string,
  featured: boolean
): Promise<number> {
  if (maxH < 90) return 0;
  if (visual.kind === 'image') {
    const img = await loadHtmlImage(visual.src);
    if (!img) return 0;
    const hasCaption = Boolean(visual.caption && visual.caption.trim());
    const captionH = hasCaption ? 42 : 0;
    const boxH = Math.max(100, maxH - captionH);
    drawImageBox(ctx, img, x, y, w, boxH, visual.fit, theme);

    if (hasCaption && visual.caption) {
      ctx.font = `500 24px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const capLines = wrapCanvasLines(ctx, visual.caption, w).slice(0, 1);
      if (capLines[0]) {
        ctx.fillText(capLines[0], x, y + boxH + 14);
      }
    }
    return boxH + captionH;
  }

  const cardH = featured ? Math.min(340, maxH) : Math.min(180, maxH);
  drawQrCard(
    ctx,
    visual.url,
    visual.label,
    x,
    y,
    w,
    cardH,
    theme,
    sansFamily,
    monoFamily,
    featured
  );
  return cardH;
}

export async function renderSlideCanvas(
  deck: SlideCanvasDeckInput,
  slide: SlideCanvasSceneInput,
  slideIndex: number,
  options: RenderSlideCanvasOptions = {}
): Promise<HTMLCanvasElement> {
  const aspectRatio = options.aspectRatio ?? deck.aspectRatio;
  const aspect = SLIDE_CANVAS_ASPECT_SPECS[aspectRatio];
  const theme = SLIDE_THEMES[deck.themeId];

  const W = aspect.widthPx;
  const H = aspect.heightPx;
  const outW =
    typeof options.widthPx === 'number' && options.widthPx > 0
      ? Math.round(options.widthPx)
      : W;
  const outH =
    typeof options.heightPx === 'number' && options.heightPx > 0
      ? Math.round(options.heightPx)
      : H;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for slide export.');
  }

  const scaleX = outW / W;
  const scaleY = outH / H;
  if (scaleX !== 1 || scaleY !== 1) {
    ctx.scale(scaleX, scaleY);
  }

  const isWide = aspectRatio === '16:9';
  const isShorts = aspectRatio === '9:16';
  const padX = isWide ? 112 : 84;
  const padTop = isWide ? 72 : isShorts ? 104 : 84;
  const padBottom = isWide ? 64 : isShorts ? 96 : 78;
  const fullContentW = W - padX * 2;
  const footerTop = H - padBottom - 54;

  const cutoutMode = options.videoCutoutMode ?? 'transparent';
  const rawVideoSlot = options.videoSlotRect ?? null;
  const canonicalVideoSlot: TutoVideoSlotRect | null = rawVideoSlot
    ? {
        x: rawVideoSlot.x / scaleX,
        y: rawVideoSlot.y / scaleY,
        width: rawVideoSlot.width / scaleX,
        height: rawVideoSlot.height / scaleY,
        borderRadius: rawVideoSlot.borderRadius / Math.min(scaleX, scaleY),
      }
    : null;

  const isFullBgVideo = isFullCanvasVideoSlot(canonicalVideoSlot, W, H);
  const safeRegion = computeSlideSafeRegionWithVideoSlot({
    width: W,
    height: H,
    padX,
    headerBottomY: padTop + 16 + (isWide ? 54 : 64),
    footerTop,
    videoSlotRect: canonicalVideoSlot,
  });

  const hasFramedVideoSlot =
    Boolean(canonicalVideoSlot) && !isFullBgVideo;
  const contentX = safeRegion.contentX;
  const contentW = safeRegion.contentW;
  const bodyMaxY = hasFramedVideoSlot
    ? Math.min(footerTop, safeRegion.contentMaxY)
    : footerTop;

  const sansFamily =
    '"Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const monoFamily =
    '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

  // Background (or translucent readability scrim when full-canvas background-loop video is active)
  if (isFullBgVideo) {
    if (
      cutoutMode === 'placeholder' &&
      options.videoPlaceholderImageSrc &&
      isSafeSlideImageSrc(options.videoPlaceholderImageSrc)
    ) {
      const bgImg = await loadHtmlImage(options.videoPlaceholderImageSrc);
      if (bgImg) {
        drawImageFitted(ctx, bgImg, 0, 0, W, H, options.videoFit ?? 'cover', 0);
      }
    }
    ctx.fillStyle = hexToRgba(
      theme.backgroundHex,
      options.backgroundScrimOpacity ?? 0.78
    );
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = theme.backgroundHex;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle architectural hairline frame
  ctx.strokeStyle = theme.borderHex;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 20);
  ctx.stroke();

  // Top accent bar
  ctx.fillStyle = theme.accentHex;
  ctx.fillRect(28, 28, W - 56, 10);

  // Header row: Eyebrow + Slide Counter
  let y = padTop + 16;
  ctx.textBaseline = 'top';

  if (slide.eyebrow.trim()) {
    ctx.font = `600 ${isWide ? 24 : 26}px ${sansFamily}`;
    ctx.fillStyle = theme.accentHex;
    ctx.fillText(slide.eyebrow.trim(), padX, y);
  }

  if (deck.showSlideNumbers) {
    const counterText = `${String(slideIndex + 1).padStart(2, '0')} / ${String(
      deck.totalSlides
    ).padStart(2, '0')}`;
    ctx.font = `600 ${isWide ? 24 : 26}px ${monoFamily}`;
    ctx.fillStyle = theme.mutedTextHex;
    const m = ctx.measureText(counterText);
    ctx.fillText(counterText, W - padX - m.width, y);
  }

  y += isWide ? 54 : 64;

  const activeVisual = hasFramedVideoSlot ? undefined : slide.visual;
  const hasVisual = Boolean(activeVisual);
  const inlineVisualH = hasVisual
    ? activeVisual?.kind === 'qr'
      ? isWide
        ? 148
        : 176
      : isWide
        ? 190
        : 240
    : 0;

  if (slide.layout === 'cover') {
    y += isWide
      ? hasFramedVideoSlot
        ? 8
        : 20
      : hasVisual || hasFramedVideoSlot
        ? 24
        : 70;
    const headSize = isWide
      ? hasFramedVideoSlot
        ? 46
        : 58
      : hasVisual || hasFramedVideoSlot
        ? 52
        : 62;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(
      0,
      hasFramedVideoSlot ? 3 : hasVisual ? 4 : 5
    );
    for (const line of headLines) {
      if (y + headSize > bodyMaxY) break;
      ctx.fillText(line, contentX, y);
      y += headSize * 1.18;
    }

    if (slide.body.trim() && y + 40 < bodyMaxY) {
      y += hasFramedVideoSlot ? 14 : 20;
      const bodySize = isWide ? (hasFramedVideoSlot ? 26 : 30) : 32;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(
        0,
        hasFramedVideoSlot ? 2 : hasVisual ? 2 : 4
      );
      for (const line of bodyLines) {
        if (y + bodySize > bodyMaxY) break;
        ctx.fillText(line, contentX, y);
        y += bodySize * 1.4;
      }
    }

    if (activeVisual) {
      y += 22;
      const maxVisualH = Math.max(
        110,
        bodyMaxY - y - (slide.ctaLabel.trim() ? 94 : 24)
      );
      const drawnH = await drawSlideVisualBlock(
        ctx,
        activeVisual,
        contentX,
        y,
        contentW,
        Math.min(inlineVisualH + 40, maxVisualH),
        theme,
        sansFamily,
        monoFamily,
        false
      );
      y += drawnH + 18;
    }

    if (slide.ctaLabel.trim() && !hasFramedVideoSlot) {
      const pillY = Math.min(bodyMaxY - 84, y + 18);
      ctx.font = `600 28px ${sansFamily}`;
      const labelW = ctx.measureText(slide.ctaLabel.trim()).width;
      const boxW = Math.min(contentW, labelW + 56);
      ctx.fillStyle = theme.accentHex;
      drawRoundedRect(ctx, contentX, pillY, boxW, 64, 14);
      ctx.fill();
      ctx.fillStyle = theme.accentContrastHex;
      ctx.fillText(slide.ctaLabel.trim(), contentX + 28, pillY + 18);
    }
  } else if (slide.layout === 'visual') {
    const headSize = isWide ? 42 : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(
      0,
      hasFramedVideoSlot ? 4 : 3
    );
    for (const line of headLines) {
      if (y + headSize > bodyMaxY) break;
      ctx.fillText(line, contentX, y);
      y += headSize * 1.2;
    }

    if (slide.body.trim() && y + 36 < bodyMaxY) {
      y += 14;
      const bodySize = isWide ? 27 : 29;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(
        0,
        hasFramedVideoSlot ? 4 : 3
      );
      for (const line of bodyLines) {
        if (y + bodySize > bodyMaxY) break;
        ctx.fillText(line, contentX, y);
        y += bodySize * 1.38;
      }
    }

    if (activeVisual) {
      y += 24;
      const availH = Math.max(180, bodyMaxY - y - 24);
      await drawSlideVisualBlock(
        ctx,
        activeVisual,
        contentX,
        y,
        contentW,
        availH,
        theme,
        sansFamily,
        monoFamily,
        true
      );
    }
  } else if (slide.layout === 'metric') {
    const headSize = isWide ? (hasFramedVideoSlot ? 38 : 44) : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(
      0,
      hasFramedVideoSlot ? 2 : 3
    );
    for (const line of headLines) {
      if (y + headSize > bodyMaxY) break;
      ctx.fillText(line, contentX, y);
      y += headSize * 1.2;
    }

    if (!hasFramedVideoSlot || y + 140 < bodyMaxY) {
      y += hasFramedVideoSlot ? 14 : 24;
      const cardH = hasFramedVideoSlot
        ? Math.min(180, Math.max(120, bodyMaxY - y - 16))
        : isWide
          ? 220
          : hasVisual
            ? 235
            : 280;
      ctx.fillStyle = theme.surfaceHex;
      ctx.strokeStyle = theme.borderHex;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, contentX, y, contentW, cardH, 20);
      ctx.fill();
      ctx.stroke();

      const metricFontSize = hasFramedVideoSlot ? 68 : isWide ? 96 : 112;
      ctx.font = `700 ${metricFontSize}px ${monoFamily}`;
      ctx.fillStyle = theme.accentHex;
      ctx.fillText(slide.metricValue.trim() || '100%', contentX + 42, y + 24);

      if (slide.metricLabel.trim() && cardH >= 135) {
        ctx.font = `500 ${hasFramedVideoSlot ? 23 : 27}px ${sansFamily}`;
        ctx.fillStyle = theme.mutedTextHex;
        const lblLines = wrapCanvasLines(
          ctx,
          slide.metricLabel.trim(),
          contentW - 84
        ).slice(0, hasFramedVideoSlot ? 1 : 2);
        let ly = y + (hasFramedVideoSlot ? 106 : isWide ? 148 : 162);
        for (const line of lblLines) {
          ctx.fillText(line, contentX + 42, ly);
          ly += 36;
        }
      }

      y += cardH + 26;
    }

    if (!hasFramedVideoSlot && slide.body.trim()) {
      const bodySize = 29;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(
        0,
        hasVisual ? 2 : 4
      );
      for (const line of bodyLines) {
        if (y > bodyMaxY - inlineVisualH - 44) break;
        ctx.fillText(line, contentX, y);
        y += bodySize * 1.4;
      }
    }

    if (activeVisual) {
      y += 18;
      const maxH = Math.max(100, bodyMaxY - y - 20);
      await drawSlideVisualBlock(
        ctx,
        activeVisual,
        contentX,
        y,
        contentW,
        Math.min(inlineVisualH, maxH),
        theme,
        sansFamily,
        monoFamily,
        false
      );
    }
  } else if (slide.layout === 'comparison') {
    const headSize = isWide ? (hasFramedVideoSlot ? 36 : 42) : 44;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(
      0,
      hasFramedVideoSlot ? 2 : 3
    );
    for (const line of headLines) {
      if (y + headSize > bodyMaxY) break;
      ctx.fillText(line, contentX, y);
      y += headSize * 1.2;
    }
    y += hasFramedVideoSlot ? 14 : 24;

    const gap = 28;
    const colW = (contentW - gap) / 2;
    const reservedBottom = hasVisual ? inlineVisualH + 28 : 28;
    const rawColH = bodyMaxY - y - reservedBottom;
    const colH = hasFramedVideoSlot ? rawColH : Math.max(240, rawColH);

    if (colH >= 110) {
      ctx.fillStyle = theme.surfaceHex;
      ctx.strokeStyle = theme.borderHex;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, contentX, y, colW, colH, 18);
      ctx.fill();
      ctx.stroke();

      const rightX = contentX + colW + gap;
      ctx.fillStyle = theme.surfaceHex;
      ctx.strokeStyle = theme.accentHex;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, rightX, y, colW, colH, 18);
      ctx.fill();
      ctx.stroke();

      const drawColContent = (
        x: number,
        title: string,
        items: string[],
        accentColor: string
      ) => {
        let cy = y + 24;
        ctx.font = `700 ${hasFramedVideoSlot ? 25 : 29}px ${sansFamily}`;
        ctx.fillStyle = accentColor;
        ctx.fillText(title, x + 26, cy);
        cy += hasFramedVideoSlot ? 40 : 52;

        ctx.font = `500 ${hasFramedVideoSlot ? 22 : 25}px ${sansFamily}`;
        ctx.fillStyle = theme.textHex;
        for (const item of items.slice(0, hasVisual || hasFramedVideoSlot ? 3 : 4)) {
          const wrapped = wrapCanvasLines(ctx, `• ${item}`, colW - 52).slice(
            0,
            hasFramedVideoSlot ? 2 : 3
          );
          for (const line of wrapped) {
            if (cy > y + colH - 32) break;
            ctx.fillText(line, x + 26, cy);
            cy += hasFramedVideoSlot ? 28 : 34;
          }
          cy += 10;
        }
      };

      drawColContent(
        contentX,
        slide.leftTitle.trim() || 'Before',
        slide.leftItems,
        theme.mutedTextHex
      );
      drawColContent(
        rightX,
        slide.rightTitle.trim() || 'After',
        slide.rightItems,
        theme.accentHex
      );
    }

    if (activeVisual) {
      const vy = y + Math.max(240, colH) + 20;
      const maxH = Math.max(96, bodyMaxY - vy - 16);
      await drawSlideVisualBlock(
        ctx,
        activeVisual,
        contentX,
        vy,
        contentW,
        Math.min(inlineVisualH, maxH),
        theme,
        sansFamily,
        monoFamily,
        false
      );
    }
  } else if (slide.layout === 'code') {
    const headSize = isWide ? (hasFramedVideoSlot ? 36 : 42) : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(
      0,
      hasFramedVideoSlot ? 2 : 3
    );
    for (const line of headLines) {
      if (y + headSize > bodyMaxY) break;
      ctx.fillText(line, contentX, y);
      y += headSize * 1.2;
    }

    if (slide.body.trim() && !hasFramedVideoSlot) {
      y += 14;
      ctx.font = `400 28px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(0, 2);
      for (const line of bodyLines) {
        ctx.fillText(line, contentX, y);
        y += 38;
      }
    }

    y += hasFramedVideoSlot ? 12 : 22;
    const codeLines = slide.codeSnippet.replace(/\r\n/g, '\n').split('\n').slice(0, 10);
    const reservedBottom =
      (slide.codeCaption.trim() && !hasFramedVideoSlot ? 70 : 20) +
      (hasVisual ? inlineVisualH + 20 : 0);
    const availBoxH = bodyMaxY - y - reservedBottom;
    const boxH = hasFramedVideoSlot
      ? availBoxH
      : Math.min(availBoxH, Math.max(190, codeLines.length * 36 + 58));

    if (boxH >= 96) {
      ctx.fillStyle = theme.codeBgHex;
      drawRoundedRect(ctx, contentX, y, contentW, boxH, 18);
      ctx.fill();

      ctx.font = `500 ${isWide ? 24 : 25}px ${monoFamily}`;
      ctx.fillStyle = theme.codeTextHex;
      let cy = y + 26;
      for (const codeLine of codeLines) {
        if (cy > y + boxH - 32) break;
        ctx.fillText(codeLine.slice(0, 56), contentX + 32, cy);
        cy += 34;
      }
      y += boxH + 20;
    }

    if (
      !hasFramedVideoSlot &&
      slide.codeCaption.trim() &&
      y < bodyMaxY - (hasVisual ? inlineVisualH + 36 : 36)
    ) {
      ctx.font = `500 25px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const capLines = wrapCanvasLines(ctx, slide.codeCaption, contentW).slice(0, 2);
      for (const line of capLines) {
        ctx.fillText(line, contentX, y);
        y += 34;
      }
    }

    if (activeVisual) {
      y += 16;
      const maxH = Math.max(96, bodyMaxY - y - 16);
      await drawSlideVisualBlock(
        ctx,
        activeVisual,
        contentX,
        y,
        contentW,
        Math.min(inlineVisualH, maxH),
        theme,
        sansFamily,
        monoFamily,
        false
      );
    }
  } else {
    // 'points', 'steps', 'cta'
    const headSize = isWide ? (hasFramedVideoSlot ? 38 : 44) : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(
      0,
      hasFramedVideoSlot ? 3 : 3
    );
    for (const line of headLines) {
      if (y + headSize > bodyMaxY) break;
      ctx.fillText(line, contentX, y);
      y += headSize * 1.2;
    }

    if (slide.body.trim() && y + 36 < bodyMaxY) {
      y += 14;
      ctx.font = `400 ${hasFramedVideoSlot ? 25 : 29}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(
        0,
        hasVisual || hasFramedVideoSlot ? 2 : 3
      );
      for (const line of bodyLines) {
        if (y + 34 > bodyMaxY) break;
        ctx.fillText(line, contentX, y);
        y += hasFramedVideoSlot ? 34 : 40;
      }
    }

    y += hasFramedVideoSlot ? 16 : 22;
    const reservedForCta =
      slide.layout === 'cta' && slide.ctaLabel.trim() && !hasFramedVideoSlot
        ? 86
        : 16;
    const reservedForVisual = hasVisual ? inlineVisualH + 20 : 0;
    const listLimitY = bodyMaxY - reservedForCta - reservedForVisual;
    const listItems = slide.items.slice(0, hasVisual || hasFramedVideoSlot ? 3 : 4);

    listItems.forEach((item, idx) => {
      if (y > listLimitY - 68) return;
      const compactCard = hasVisual || hasFramedVideoSlot;
      const cardPad = compactCard ? 18 : 22;
      ctx.font = `500 ${compactCard ? 25 : 29}px ${sansFamily}`;
      const textMaxW = contentW - (slide.layout === 'steps' ? 110 : 84);
      const wrapped = wrapCanvasLines(ctx, item, textMaxW).slice(0, compactCard ? 2 : 3);
      const lineH = compactCard ? 32 : 40;
      const itemH = Math.max(compactCard ? 66 : 80, wrapped.length * lineH + cardPad * 2 - 10);

      ctx.fillStyle = theme.surfaceHex;
      ctx.strokeStyle = theme.borderHex;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, contentX, y, contentW, itemH, 16);
      ctx.fill();
      ctx.stroke();

      if (slide.layout === 'steps') {
        ctx.font = `700 25px ${monoFamily}`;
        ctx.fillStyle = theme.accentHex;
        ctx.fillText(`0${idx + 1}`, contentX + 26, y + cardPad + 2);
      } else {
        ctx.fillStyle = theme.accentHex;
        ctx.beginPath();
        ctx.arc(contentX + 34, y + cardPad + 14, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = `500 ${compactCard ? 25 : 29}px ${sansFamily}`;
      ctx.fillStyle = theme.textHex;
      let iy = y + cardPad;
      const textX = contentX + (slide.layout === 'steps' ? 86 : 62);
      for (const line of wrapped) {
        ctx.fillText(line, textX, iy);
        iy += lineH;
      }

      y += itemH + 14;
    });

    if (activeVisual) {
      y += 6;
      const maxH = Math.max(96, bodyMaxY - y - reservedForCta);
      const drawnH = await drawSlideVisualBlock(
        ctx,
        activeVisual,
        contentX,
        y,
        contentW,
        Math.min(inlineVisualH, maxH),
        theme,
        sansFamily,
        monoFamily,
        false
      );
      y += drawnH + 14;
    }

    if (
      slide.layout === 'cta' &&
      slide.ctaLabel.trim() &&
      !hasFramedVideoSlot &&
      y < bodyMaxY - 64
    ) {
      const boxY = Math.min(bodyMaxY - 76, y + 6);
      ctx.font = `600 28px ${sansFamily}`;
      const lw = ctx.measureText(slide.ctaLabel.trim()).width;
      const bw = Math.min(contentW, lw + 56);
      ctx.fillStyle = theme.accentHex;
      drawRoundedRect(ctx, contentX, boxY, bw, 60, 14);
      ctx.fill();
      ctx.fillStyle = theme.accentContrastHex;
      ctx.fillText(slide.ctaLabel.trim(), contentX + 28, boxY + 16);
    }
  }

  // Footer divider + author attribution
  ctx.strokeStyle = theme.borderHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, footerTop);
  ctx.lineTo(W - padX, footerTop);
  ctx.stroke();

  const footerTextY = footerTop + 20;
  const authorSummary = [deck.authorName.trim(), deck.authorHandle.trim()]
    .filter(Boolean)
    .join(' · ');
  if (authorSummary) {
    ctx.font = `600 23px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    ctx.fillText(authorSummary, padX, footerTextY);
  }

  if (deck.showSwipeHint && slideIndex < deck.totalSlides - 1) {
    const hint = 'Swipe →';
    ctx.font = `600 22px ${monoFamily}`;
    ctx.fillStyle = theme.accentHex;
    const hw = ctx.measureText(hint).width;
    ctx.fillText(hint, W - padX - hw, footerTextY);
  } else if (deck.authorRole.trim()) {
    ctx.font = `500 21px ${sansFamily}`;
    ctx.fillStyle = theme.mutedTextHex;
    const rw = ctx.measureText(deck.authorRole.trim()).width;
    ctx.fillText(deck.authorRole.trim(), W - padX - rw, footerTextY);
  }

  // Apply framed video cutout or placeholder in exact output pixel coordinates
  if (rawVideoSlot && !isFullCanvasVideoSlot(rawVideoSlot, outW, outH)) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (cutoutMode === 'transparent') {
      drawRoundedRect(
        ctx,
        rawVideoSlot.x,
        rawVideoSlot.y,
        rawVideoSlot.width,
        rawVideoSlot.height,
        rawVideoSlot.borderRadius
      );
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.restore();
    } else {
      drawRoundedRect(
        ctx,
        rawVideoSlot.x,
        rawVideoSlot.y,
        rawVideoSlot.width,
        rawVideoSlot.height,
        rawVideoSlot.borderRadius
      );
      ctx.fillStyle = theme.surfaceHex;
      ctx.fill();
      ctx.clip();
      if (
        options.videoPlaceholderImageSrc &&
        isSafeSlideImageSrc(options.videoPlaceholderImageSrc)
      ) {
        const thumbImg = await loadHtmlImage(options.videoPlaceholderImageSrc);
        if (thumbImg) {
          drawImageFitted(
            ctx,
            thumbImg,
            rawVideoSlot.x,
            rawVideoSlot.y,
            rawVideoSlot.width,
            rawVideoSlot.height,
            options.videoFit ?? 'contain',
            0
          );
        }
      }
      ctx.restore();
    }

    // Crisp frame border around video slot
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.strokeStyle = theme.accentHex;
    ctx.lineWidth = Math.max(2, Math.round(outW * 0.002));
    drawRoundedRect(
      ctx,
      rawVideoSlot.x,
      rawVideoSlot.y,
      rawVideoSlot.width,
      rawVideoSlot.height,
      rawVideoSlot.borderRadius
    );
    ctx.stroke();
    ctx.restore();
  }

  // Keep fullContentW referenced cleanly if needed for future layout hooks
  void fullContentW;
  return canvas;
}

function sceneMediaToVisual(scene: TutoSlideScene): SlideVisual | undefined {
  if (!scene.media || scene.media.kind === 'none' || scene.media.kind === 'video') {
    return undefined;
  }
  if (scene.media.kind === 'image') {
    return {
      kind: 'image',
      src: scene.media.src,
      alt: scene.media.alt,
      fit: scene.media.fit,
      ...(scene.media.caption ? { caption: scene.media.caption } : {}),
    };
  }
  return {
    kind: 'qr',
    url: scene.media.url,
    ...(scene.media.label ? { label: scene.media.label } : {}),
  };
}

export async function renderTutoSlideToCanvas(
  project: TutoVideoProject,
  scene: TutoSlideScene,
  slideIndex: number,
  options: {
    resolution?: TutoVideoResolution;
    videoCutoutMode?: 'transparent' | 'placeholder';
    backgroundScrimOpacity?: number;
  } = {}
): Promise<HTMLCanvasElement> {
  const dims = getTutoVideoTargetDimensions(
    project.aspectRatio,
    options.resolution ?? project.resolution
  );
  const videoMedia = scene.media?.kind === 'video' ? scene.media : null;
  const videoSlotRect = videoMedia
    ? computeVideoSlotRect({
        width: dims.width,
        height: dims.height,
        layout: scene.layout,
        syncMode: videoMedia.syncMode,
      })
    : null;

  return renderSlideCanvas(
    {
      aspectRatio: project.aspectRatio,
      themeId: project.themeId,
      authorName: project.authorName,
      authorHandle: project.authorHandle,
      authorRole: project.authorRole,
      showSlideNumbers: project.showSlideNumbers,
      showSwipeHint: false,
      totalSlides: project.slides.length,
    },
    {
      layout: scene.layout,
      eyebrow: scene.eyebrow,
      headline: scene.headline,
      body: scene.body,
      items: scene.items,
      metricValue: scene.metricValue,
      metricLabel: scene.metricLabel,
      leftTitle: scene.leftTitle,
      leftItems: scene.leftItems,
      rightTitle: scene.rightTitle,
      rightItems: scene.rightItems,
      codeSnippet: scene.codeSnippet,
      codeCaption: scene.codeCaption,
      ctaLabel: scene.ctaLabel,
      visual: sceneMediaToVisual(scene),
    },
    slideIndex,
    {
      aspectRatio: project.aspectRatio,
      widthPx: dims.width,
      heightPx: dims.height,
      videoSlotRect,
      videoCutoutMode: options.videoCutoutMode ?? 'transparent',
      videoPlaceholderImageSrc: videoMedia?.thumbnailDataUrl,
      videoFit: videoMedia?.fit,
      backgroundScrimOpacity: options.backgroundScrimOpacity,
    }
  );
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('PNG export failed.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

export async function buildTutoSlidePngBlob(
  project: TutoVideoProject,
  slideIndex: number,
  options: {
    resolution?: TutoVideoResolution;
    videoCutoutMode?: 'transparent' | 'placeholder';
    backgroundScrimOpacity?: number;
  } = {}
): Promise<Blob> {
  const scene = project.slides[slideIndex];
  if (!scene) {
    throw new Error('Slide index out of range.');
  }
  const canvas = await renderTutoSlideToCanvas(project, scene, slideIndex, options);
  return canvasToPngBlob(canvas);
}
