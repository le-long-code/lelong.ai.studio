import {
  SLIDE_ASPECT_SPECS,
  type LinkedInDeck,
  type LinkedInSlide,
} from '@/lib/linkedin-slides';
import {
  assembleMultiPageJpegPdf,
  type PdfImagePageInput,
} from '@/lib/linkedin-pdf';
import {
  buildTutoSlidePngBlob,
  canvasToPngBlob,
  computeVideoSlotRect,
  renderSlideCanvas,
  renderTutoSlideToCanvas,
  SLIDE_CANVAS_ASPECT_SPECS,
  type RenderSlideCanvasOptions,
  type SlideCanvasAspectRatio,
} from '@/components/shared/slide-canvas-renderer';

export {
  buildTutoSlidePngBlob,
  computeVideoSlotRect,
  renderSlideCanvas,
  renderTutoSlideToCanvas,
  SLIDE_CANVAS_ASPECT_SPECS,
  type RenderSlideCanvasOptions,
  type SlideCanvasAspectRatio,
};

export async function renderSlideToCanvas(
  deck: LinkedInDeck,
  slide: LinkedInSlide,
  slideIndex: number,
  options?: RenderSlideCanvasOptions
): Promise<HTMLCanvasElement> {
  return renderSlideCanvas(
    {
      aspectRatio: deck.aspectRatio,
      themeId: deck.themeId,
      authorName: deck.authorName,
      authorHandle: deck.authorHandle,
      authorRole: deck.authorRole,
      showSlideNumbers: deck.showSlideNumbers,
      showSwipeHint: deck.showSwipeHint,
      totalSlides: deck.slides.length,
    },
    {
      layout: slide.layout,
      eyebrow: slide.eyebrow,
      headline: slide.headline,
      body: slide.body,
      items: slide.items,
      metricValue: slide.metricValue,
      metricLabel: slide.metricLabel,
      leftTitle: slide.leftTitle,
      leftItems: slide.leftItems,
      rightTitle: slide.rightTitle,
      rightItems: slide.rightItems,
      codeSnippet: slide.codeSnippet,
      codeCaption: slide.codeCaption,
      ctaLabel: slide.ctaLabel,
      visual: slide.visual,
    },
    slideIndex,
    options
  );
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
  return canvasToPngBlob(canvas);
}
