import {
  SLIDE_ASPECT_SPECS,
  SLIDE_THEMES,
  type LinkedInDeck,
  type LinkedInSlide,
} from '@/lib/linkedin-slides';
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

export function renderSlideToCanvas(
  deck: LinkedInDeck,
  slide: LinkedInSlide,
  slideIndex: number
): HTMLCanvasElement {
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

  // Subtle architectural grid dots/hairline frame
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

  // Layout-specific rendering
  const footerTop = H - padBottom - 54;

  if (slide.layout === 'cover') {
    y += isWide ? 28 : 70;
    const headSize = isWide ? 64 : 62;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(0, 5);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.18;
    }

    if (slide.body.trim()) {
      y += 24;
      const bodySize = isWide ? 32 : 34;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(0, 4);
      for (const line of bodyLines) {
        ctx.fillText(line, padX, y);
        y += bodySize * 1.42;
      }
    }

    if (slide.ctaLabel.trim()) {
      const pillY = Math.min(footerTop - 96, y + 42);
      ctx.font = `600 28px ${sansFamily}`;
      const labelW = ctx.measureText(slide.ctaLabel.trim()).width;
      const boxW = Math.min(contentW, labelW + 56);
      ctx.fillStyle = theme.accentHex;
      drawRoundedRect(ctx, padX, pillY, boxW, 64, 14);
      ctx.fill();
      ctx.fillStyle = theme.accentContrastHex;
      ctx.fillText(slide.ctaLabel.trim(), padX + 28, pillY + 18);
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

    y += 28;
    const cardH = isWide ? 240 : 280;
    ctx.fillStyle = theme.surfaceHex;
    ctx.strokeStyle = theme.borderHex;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, padX, y, contentW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.font = `700 ${isWide ? 104 : 118}px ${monoFamily}`;
    ctx.fillStyle = theme.accentHex;
    ctx.fillText(slide.metricValue.trim() || '100%', padX + 42, y + 36);

    if (slide.metricLabel.trim()) {
      ctx.font = `500 28px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const lblLines = wrapCanvasLines(
        ctx,
        slide.metricLabel.trim(),
        contentW - 84
      ).slice(0, 2);
      let ly = y + (isWide ? 160 : 182);
      for (const line of lblLines) {
        ctx.fillText(line, padX + 42, ly);
        ly += 38;
      }
    }

    y += cardH + 34;
    if (slide.body.trim()) {
      const bodySize = 31;
      ctx.font = `400 ${bodySize}px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(0, 4);
      for (const line of bodyLines) {
        if (y > footerTop - 44) break;
        ctx.fillText(line, padX, y);
        y += bodySize * 1.44;
      }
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
    y += 28;

    const gap = 28;
    const colW = (contentW - gap) / 2;
    const colH = Math.max(260, footerTop - y - 28);

    // Left column
    ctx.fillStyle = theme.surfaceHex;
    ctx.strokeStyle = theme.borderHex;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, padX, y, colW, colH, 18);
    ctx.fill();
    ctx.stroke();

    // Right column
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
      let cy = y + 32;
      ctx.font = `700 30px ${sansFamily}`;
      ctx.fillStyle = accentColor;
      ctx.fillText(title, x + 28, cy);
      cy += 58;

      ctx.font = `500 26px ${sansFamily}`;
      ctx.fillStyle = theme.textHex;
      for (const item of items.slice(0, 4)) {
        const wrapped = wrapCanvasLines(ctx, `• ${item}`, colW - 56).slice(0, 3);
        for (const line of wrapped) {
          if (cy > y + colH - 42) break;
          ctx.fillText(line, x + 28, cy);
          cy += 36;
        }
        cy += 16;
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
      ctx.font = `400 29px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(0, 2);
      for (const line of bodyLines) {
        ctx.fillText(line, padX, y);
        y += 40;
      }
    }

    y += 24;
    const codeLines = slide.codeSnippet.replace(/\r\n/g, '\n').split('\n').slice(0, 10);
    const boxH = Math.min(footerTop - y - 90, Math.max(220, codeLines.length * 38 + 64));
    ctx.fillStyle = theme.codeBgHex;
    drawRoundedRect(ctx, padX, y, contentW, boxH, 18);
    ctx.fill();

    ctx.font = `500 ${isWide ? 24 : 25}px ${monoFamily}`;
    ctx.fillStyle = theme.codeTextHex;
    let cy = y + 34;
    for (const codeLine of codeLines) {
      if (cy > y + boxH - 36) break;
      ctx.fillText(codeLine.slice(0, 56), padX + 32, cy);
      cy += 38;
    }

    y += boxH + 24;
    if (slide.codeCaption.trim() && y < footerTop - 36) {
      ctx.font = `500 26px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const capLines = wrapCanvasLines(ctx, slide.codeCaption, contentW).slice(0, 2);
      for (const line of capLines) {
        ctx.fillText(line, padX, y);
        y += 36;
      }
    }
  } else {
    // 'points', 'steps', 'cta'
    const headSize = isWide ? 46 : 48;
    ctx.font = `700 ${headSize}px ${sansFamily}`;
    ctx.fillStyle = theme.textHex;
    const headLines = wrapCanvasLines(ctx, slide.headline, contentW).slice(0, 3);
    for (const line of headLines) {
      ctx.fillText(line, padX, y);
      y += headSize * 1.2;
    }

    if (slide.body.trim()) {
      y += 16;
      ctx.font = `400 30px ${sansFamily}`;
      ctx.fillStyle = theme.mutedTextHex;
      const bodyLines = wrapCanvasLines(ctx, slide.body, contentW).slice(0, 3);
      for (const line of bodyLines) {
        ctx.fillText(line, padX, y);
        y += 42;
      }
    }

    y += 28;
    const listItems = slide.items.slice(0, 4);
    listItems.forEach((item, idx) => {
      if (y > footerTop - 90) return;
      const cardPad = 24;
      ctx.font = `500 29px ${sansFamily}`;
      const textMaxW = contentW - (slide.layout === 'steps' ? 110 : 84);
      const wrapped = wrapCanvasLines(ctx, item, textMaxW).slice(0, 3);
      const itemH = Math.max(82, wrapped.length * 40 + cardPad * 2 - 12);

      ctx.fillStyle = theme.surfaceHex;
      ctx.strokeStyle = theme.borderHex;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, padX, y, contentW, itemH, 16);
      ctx.fill();
      ctx.stroke();

      if (slide.layout === 'steps') {
        ctx.font = `700 26px ${monoFamily}`;
        ctx.fillStyle = theme.accentHex;
        ctx.fillText(`0${idx + 1}`, padX + 26, y + cardPad + 2);
      } else {
        ctx.fillStyle = theme.accentHex;
        ctx.beginPath();
        ctx.arc(padX + 34, y + cardPad + 16, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.font = `500 29px ${sansFamily}`;
      ctx.fillStyle = theme.textHex;
      let iy = y + cardPad;
      const textX = padX + (slide.layout === 'steps' ? 86 : 62);
      for (const line of wrapped) {
        ctx.fillText(line, textX, iy);
        iy += 40;
      }

      y += itemH + 18;
    });

    if (slide.layout === 'cta' && slide.ctaLabel.trim() && y < footerTop - 68) {
      const boxY = Math.min(footerTop - 78, y + 12);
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
  ]
    .filter((part) => part.trim().length > 0)
    .join(' | ');
}

export async function buildDeckPdfBlob(deck: LinkedInDeck): Promise<Blob> {
  const aspect = SLIDE_ASPECT_SPECS[deck.aspectRatio];
  const pages: PdfImagePageInput[] = [];

  for (let i = 0; i < deck.slides.length; i += 1) {
    const slide = deck.slides[i];
    const canvas = renderSlideToCanvas(deck, slide, i);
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
  const canvas = renderSlideToCanvas(deck, slide, slideIndex);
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
