import {
  isSafeSlideImageSrc,
  isValidQrUrl,
  SLIDE_ASPECT_SPECS,
  SLIDE_THEMES,
  type LinkedInDeck,
  type LinkedInSlide,
  type SlideImageFit,
  type SlideThemeSpec,
  type SlideVisual,
} from '@/lib/linkedin-slides';
import { buildQrMatrix } from '@/lib/linkedin-slide-visuals';
import {
  assembleMultiPageJpegPdf,
  type PdfImagePageInput,
} from '@/lib/linkedin-pdf';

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
  const radius = Math.min(r, w / 2, h / 2);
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

  const imgW = Math.max(1, img.naturalWidth || img.width || w);
  const imgH = Math.max(1, img.naturalHeight || img.height || h);
  const pad = fit === 'contain' ? 12 : 0;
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

export async function renderSlideToCanvas(
  deck: LinkedInDeck,
  slide: LinkedInSlide,
  slideIndex: number
): Promise<HTMLCanvasElement> {
  const aspect = SLIDE_ASPECT_SPECS[deck.aspectRatio];
  const theme = SLIDE_THEMES[deck.themeId];
  const canvas = document.createElement('canvas');
  canvas.width = aspect.widthPx;
  canvas.height = aspect.heightPx;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for slide export.');
  }

  const W = aspect.widthPx;
  const H = aspect.heightPx;
  const isWide = deck.aspectRatio === '16:9';
  const padX = isWide ? 112 : 84;
  const padTop = isWide ? 72 : 84;
  const padBottom = isWide ? 64 : 78;
  const contentW = W - padX * 2;

  const sansFamily =
    '"Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const monoFamily =
    '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

  // Background
  ctx.fillStyle = theme.backgroundHex;
  ctx.fillRect(0, 0, W, H);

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
      deck.slides.length
    ).padStart(2, '0')}`;
    ctx.font = `600 ${isWide ? 24 : 26}px ${monoFamily}`;
    ctx.fillStyle = theme.mutedTextHex;
    const m = ctx.measureText(counterText);
    ctx.fillText(counterText, W - padX - m.width, y);
  }

  y += isWide ? 54 : 64;

  const footerTop = H - padBottom - 54;
  const hasVisual = Boolean(slide.visual);
  const inlineVisualH = hasVisual
    ? slide.visual?.kind === 'qr'
      ? isWide
        ? 148
        : 176
      : isWide
        ? 190
        : 240
    : 0;

  if (slide.layout === 'cover') {
    y += isWide ? 20 : hasVisual ? 24 : 70;
    const headSize = isWide ? 58 : hasVisual ? 54 : 62;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(
      0,
      hasVisual ? 4 : 5
    );
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.18;
    }

    if (slide.body.trim()) {
      y += 20;
      const bodySize = isWide ? 30 : 32;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(
        0,
        hasVisual ? 2 : 4
      );
      for (const line of bodyLines) {
        ctx.fillText(line, padX, y);
        y += bodySize * 1.4;
      }
    }

    if (slide.visual) {
      y += 22;
      const maxVisualH = Math.max(
        110,
        footerTop - y - (slide.ctaLabel.trim() ? 94 : 24)
      );
      const drawnH = await drawSlideVisualBlock(
        ctx,
        slide.visual,
        padX,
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

    if (slide.ctaLabel.trim()) {
      const pillY = Math.min(footerTop - 84, y + 18);
      ctx.font = `600 28px ${sansFamily}`;
      const labelW = ctx.measureText(slide.ctaLabel.trim()).width;
      const boxW = Math.min(contentW, labelW + 56);
      ctx.fillStyle = theme.accentHex;
      drawRoundedRect(ctx, padX, pillY, boxW, 64, 14);
      ctx.fill();
      ctx.fillStyle = theme.accentContrastHex;
      ctx.fillText(slide.ctaLabel.trim(), padX + 28, pillY + 18);
    }
  } else if (slide.layout === 'visual') {
    const headSize = isWide ? 42 : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(0, 3);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.2;
    }

    if (slide.body.trim()) {
      y += 14;
      const bodySize = isWide ? 27 : 29;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(0, 3);
      for (const line of bodyLines) {
        ctx.fillText(line, padX, y);
        y += bodySize * 1.38;
      }
    }

    if (slide.visual) {
      y += 24;
      const availH = Math.max(180, footerTop - y - 24);
      await drawSlideVisualBlock(
        ctx,
        slide.visual,
        padX,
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
    const headSize = isWide ? 44 : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(0, 3);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.2;
    }

    y += 24;
    const cardH = isWide ? 220 : hasVisual ? 235 : 280;
    ctx.fillStyle = theme.surfaceHex;
    ctx.strokeStyle = theme.borderHex;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, padX, y, contentW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.font = `700 ${isWide ? 96 : 112}px ${monoFamily}`;
    ctx.fillStyle = theme.accentHex;
    ctx.fillText(slide.metricValue.trim() || '100%', padX + 42, y + 32);

    if (slide.metricLabel.trim()) {
      ctx.font = `500 27px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const lblLines = wrapCanvasLines(
        ctx,
        slide.metricLabel.trim(),
        contentW - 84
      ).slice(0, 2);
      let ly = y + (isWide ? 148 : 162);
      for (const line of lblLines) {
        ctx.fillText(line, padX + 42, ly);
        ly += 36;
      }
    }

    y += cardH + 26;
    if (slide.body.trim()) {
      const bodySize = 29;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(
        0,
        hasVisual ? 2 : 4
      );
      for (const line of bodyLines) {
        if (y > footerTop - inlineVisualH - 44) break;
        ctx.fillText(line, padX, y);
        y += bodySize * 1.4;
      }
    }

    if (slide.visual) {
      y += 18;
      const maxH = Math.max(100, footerTop - y - 20);
      await drawSlideVisualBlock(
        ctx,
        slide.visual,
        padX,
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
    const headSize = isWide ? 42 : 44;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(0, 3);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.2;
    }
    y += 24;

    const gap = 28;
    const colW = (contentW - gap) / 2;
    const reservedBottom = hasVisual ? inlineVisualH + 28 : 28;
    const colH = Math.max(240, footerTop - y - reservedBottom);

    ctx.fillStyle = theme.surfaceHex;
    ctx.strokeStyle = theme.borderHex;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, padX, y, colW, colH, 18);
    ctx.fill();
    ctx.stroke();

    const rightX = padX + colW + gap;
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
      let cy = y + 28;
      ctx.font = `700 29px ${sansFamily}`;
      ctx.fillStyle = accentColor;
      ctx.fillText(title, x + 26, cy);
      cy += 52;

      ctx.font = `500 25px ${sansFamily}`;
      ctx.fillStyle = theme.textHex;
      for (const item of items.slice(0, hasVisual ? 3 : 4)) {
        const wrapped = wrapCanvasLines(ctx, `• ${item}`, colW - 52).slice(0, 3);
        for (const line of wrapped) {
          if (cy > y + colH - 36) break;
          ctx.fillText(line, x + 26, cy);
          cy += 34;
        }
        cy += 14;
      }
    };

    drawColContent(
      padX,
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

    if (slide.visual) {
      const vy = y + colH + 20;
      const maxH = Math.max(96, footerTop - vy - 16);
      await drawSlideVisualBlock(
        ctx,
        slide.visual,
        padX,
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
    const headSize = isWide ? 42 : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(0, 3);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.2;
    }

    if (slide.body.trim()) {
      y += 14;
      ctx.font = `400 28px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(0, 2);
      for (const line of bodyLines) {
        ctx.fillText(line, padX, y);
        y += 38;
      }
    }

    y += 22;
    const codeLines = slide.codeSnippet.replace(/\r\n/g, '\n').split('\n').slice(0, 10);
    const reservedBottom = (slide.codeCaption.trim() ? 70 : 20) + (hasVisual ? inlineVisualH + 20 : 0);
    const boxH = Math.min(
      footerTop - y - reservedBottom,
      Math.max(190, codeLines.length * 36 + 58)
    );
    ctx.fillStyle = theme.codeBgHex;
    drawRoundedRect(ctx, padX, y, contentW, boxH, 18);
    ctx.fill();

    ctx.font = `500 ${isWide ? 24 : 25}px ${monoFamily}`;
    ctx.fillStyle = theme.codeTextHex;
    let cy = y + 32;
    for (const codeLine of codeLines) {
      if (cy > y + boxH - 34) break;
      ctx.fillText(codeLine.slice(0, 56), padX + 32, cy);
      cy += 36;
    }

    y += boxH + 20;
    if (slide.codeCaption.trim() && y < footerTop - (hasVisual ? inlineVisualH + 36 : 36)) {
      ctx.font = `500 25px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const capLines = wrapCanvasLines(ctx, slide.codeCaption, contentW).slice(0, 2);
      for (const line of capLines) {
        ctx.fillText(line, padX, y);
        y += 34;
      }
    }

    if (slide.visual) {
      y += 16;
      const maxH = Math.max(96, footerTop - y - 16);
      await drawSlideVisualBlock(
        ctx,
        slide.visual,
        padX,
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
    const headSize = isWide ? 44 : 46;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(0, 3);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.2;
    }

    if (slide.body.trim()) {
      y += 14;
      ctx.font = `400 29px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(
        0,
        hasVisual ? 2 : 3
      );
      for (const line of bodyLines) {
        ctx.fillText(line, padX, y);
        y += 40;
      }
    }

    y += 22;
    const reservedForCta = slide.layout === 'cta' && slide.ctaLabel.trim() ? 86 : 16;
    const reservedForVisual = hasVisual ? inlineVisualH + 20 : 0;
    const listLimitY = footerTop - reservedForCta - reservedForVisual;
    const listItems = slide.items.slice(0, hasVisual ? 3 : 4);

    listItems.forEach((item, idx) => {
      if (y > listLimitY - 68) return;
      const cardPad = hasVisual ? 18 : 22;
      ctx.font = `500 ${hasVisual ? 26 : 29}px ${sansFamily}`;
      const textMaxW = contentW - (slide.layout === 'steps' ? 110 : 84);
      const wrapped = wrapCanvasLines(ctx, item, textMaxW).slice(0, hasVisual ? 2 : 3);
      const lineH = hasVisual ? 34 : 40;
      const itemH = Math.max(hasVisual ? 68 : 80, wrapped.length * lineH + cardPad * 2 - 10);

      ctx.fillStyle = theme.surfaceHex;
      ctx.strokeStyle = theme.borderHex;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, padX, y, contentW, itemH, 16);
      ctx.fill();
      ctx.stroke();

      if (slide.layout === 'steps') {
        ctx.font = `700 25px ${monoFamily}`;
        ctx.fillStyle = theme.accentHex;
        ctx.fillText(`0${idx + 1}`, padX + 26, y + cardPad + 2);
      } else {
        ctx.fillStyle = theme.accentHex;
        ctx.beginPath();
        ctx.arc(padX + 34, y + cardPad + 14, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = `500 ${hasVisual ? 26 : 29}px ${sansFamily}`;
      ctx.fillStyle = theme.textHex;
      let iy = y + cardPad;
      const textX = padX + (slide.layout === 'steps' ? 86 : 62);
      for (const line of wrapped) {
        ctx.fillText(line, textX, iy);
        iy += lineH;
      }

      y += itemH + 14;
    });

    if (slide.visual) {
      y += 6;
      const maxH = Math.max(96, footerTop - y - reservedForCta);
      const drawnH = await drawSlideVisualBlock(
        ctx,
        slide.visual,
        padX,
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

    if (slide.layout === 'cta' && slide.ctaLabel.trim() && y < footerTop - 64) {
      const boxY = Math.min(footerTop - 76, y + 6);
      ctx.font = `600 28px ${sansFamily}`;
      const lw = ctx.measureText(slide.ctaLabel.trim()).width;
      const bw = Math.min(contentW, lw + 56);
      ctx.fillStyle = theme.accentHex;
      drawRoundedRect(ctx, padX, boxY, bw, 60, 14);
      ctx.fill();
      ctx.fillStyle = theme.accentContrastHex;
      ctx.fillText(slide.ctaLabel.trim(), padX + 28, boxY + 16);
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

  if (deck.showSwipeHint && slideIndex < deck.slides.length - 1) {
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

  return canvas;
}

function canvasToJpegBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Canvas JPEG export failed.'));
          return;
        }
        const buffer = await blob.arrayBuffer();
        resolve(new Uint8Array(buffer));
      },
      'image/jpeg',
      0.92
    );
  });
}

function buildSearchableTextForSlide(slide: LinkedInSlide): string {
  const visualParts =
    slide.visual?.kind === 'image'
      ? [slide.visual.caption ?? '', slide.visual.alt]
      : slide.visual?.kind === 'qr'
        ? [slide.visual.label ?? '', slide.visual.url]
        : [];
  return [
    slide.eyebrow,
    slide.headline,
    slide.body,
    ...slide.items,
    slide.metricValue,
    slide.metricLabel,
    slide.leftTitle,
    ...slide.leftItems,
    slide.rightTitle,
    ...slide.rightItems,
    slide.codeCaption,
    slide.ctaLabel,
    ...visualParts,
  ]
    .filter((part) => part.trim().length > 0)
    .join(' | ');
}

export async function buildDeckPdfBlob(deck: LinkedInDeck): Promise<Blob> {
  const aspect = SLIDE_ASPECT_SPECS[deck.aspectRatio];
  const pages: PdfImagePageInput[] = [];

  for (let i = 0; i < deck.slides.length; i += 1) {
    const slide = deck.slides[i];
    const canvas = await renderSlideToCanvas(deck, slide, i);
    const jpegBytes = await canvasToJpegBytes(canvas);
    pages.push({
      widthPx: aspect.widthPx,
      heightPx: aspect.heightPx,
      widthPt: aspect.widthPt,
      heightPt: aspect.heightPt,
      jpegBytes,
      searchableText: buildSearchableTextForSlide(slide),
    });
  }

  const pdfBytes = assembleMultiPageJpegPdf(pages);
  const copy = new Uint8Array(pdfBytes.byteLength);
  copy.set(pdfBytes);
  return new Blob([copy], { type: 'application/pdf' });
}

export async function buildSingleSlidePngBlob(
  deck: LinkedInDeck,
  slideIndex: number
): Promise<Blob> {
  const slide = deck.slides[slideIndex];
  if (!slide) {
    throw new Error('Slide index out of range.');
  }
  const canvas = await renderSlideToCanvas(deck, slide, slideIndex);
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
