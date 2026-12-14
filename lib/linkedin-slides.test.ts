import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditLinkedInDeck,
  buildArchitectureSeedDeck,
  buildLinkedInPdfFilename,
  createBlankSlide,
  duplicateSlideAt,
  extractFirstUrlFromText,
  getDeckTemplates,
  isExternalHttpUrl,
  isSafeSlideImageSrc,
  isValidQrUrl,
  moveSlide,
  parseDeckImportJson,
  sanitizeSlide,
  sanitizeSlideVisual,
  serializeDeckToJson,
  SLIDE_ASPECT_SPECS,
  SLIDE_THEMES,
  splitLinkedInPostHook,
} from './linkedin-slides';
import {
  BUILT_IN_SLIDE_PRESETS,
  buildQrMatrix,
} from './linkedin-slide-visuals';
import fs from 'node:fs';
import path from 'node:path';

test('seed decks and templates stay aligned across EN and FR locales', () => {
  const enDeck = buildArchitectureSeedDeck('en', '2026-12-11T10:00:00.000Z');
  const frDeck = buildArchitectureSeedDeck('fr', '2026-12-11T10:00:00.000Z');

  assert.equal(enDeck.slides.length, 6);
  assert.equal(frDeck.slides.length, 6);
  assert.equal(enDeck.aspectRatio, '4:5');
  assert.equal(frDeck.aspectRatio, '4:5');
  assert.ok(SLIDE_ASPECT_SPECS[enDeck.aspectRatio].widthPx === 1080);
  assert.ok(SLIDE_ASPECT_SPECS[enDeck.aspectRatio].heightPx === 1350);
  assert.ok(SLIDE_THEMES[enDeck.themeId]);

  const enTemplates = getDeckTemplates('en');
  const frTemplates = getDeckTemplates('fr');
  assert.equal(enTemplates.length, frTemplates.length);
  assert.deepEqual(
    enTemplates.map((t) => t.id),
    frTemplates.map((t) => t.id)
  );
  for (const tpl of [...enTemplates, ...frTemplates]) {
    const built = tpl.build('en', '2026-12-11T10:00:00.000Z');
    assert.equal(built.slides.length, tpl.slideCount);
  }
});

test('splitLinkedInPostHook computes 210-char fold and 3000-char limit accurately', () => {
  const shortPost = 'Short LinkedIn hook with clear question.';
  const shortRes = splitLinkedInPostHook(shortPost);
  assert.equal(shortRes.isTruncated, false);
  assert.equal(shortRes.beforeFold, shortPost);
  assert.equal(shortRes.afterFold, '');
  assert.equal(shortRes.totalChars, shortPost.length);

  const longPost = `${'A'.repeat(210)} rest of post after fold`;
  const longRes = splitLinkedInPostHook(longPost);
  assert.equal(longRes.isTruncated, true);
  assert.equal(longRes.beforeFold.length, 210);
  assert.equal(longRes.afterFold, ' rest of post after fold');
  assert.equal(longRes.remainingChars, 3000 - longPost.length);
});

test('auditLinkedInDeck flags links in main caption, short decks, and long headlines', () => {
  const deck = buildArchitectureSeedDeck('en', '2026-12-11T10:00:00.000Z');
  const cleanReport = auditLinkedInDeck(deck, 'en');
  assert.equal(cleanReport.hasLinkInMainCaption, false);
  assert.ok(cleanReport.findings.some((f) => f.id === 'aspect-4-5' && f.severity === 'ok'));
  assert.ok(cleanReport.findings.some((f) => f.id === 'caption-clean' && f.severity === 'ok'));

  const riskyDeck = {
    ...deck,
    aspectRatio: '16:9' as const,
    postCaption: 'Read my blog at https://example.com/post',
    slides: [
      {
        ...createBlankSlide('cover', 'en'),
        headline:
          'This headline intentionally contains far more than fourteen words so that the mobile readability linter flags it clearly',
      },
    ],
  };

  const warnReport = auditLinkedInDeck(riskyDeck, 'en');
  assert.equal(warnReport.hasLinkInMainCaption, true);
  assert.ok(warnReport.findings.some((f) => f.id === 'slide-count-low' && f.severity === 'warn'));
  assert.ok(warnReport.findings.some((f) => f.id === 'link-in-caption' && f.severity === 'warn'));
  assert.ok(warnReport.findings.some((f) => f.id === 'aspect-non-portrait' && f.severity === 'warn'));
  assert.ok(warnReport.findings.some((f) => f.id.startsWith('headline-long-') && f.severity === 'warn'));
});

test('slide move, duplicate, filename sanitization, and JSON round-trip work deterministically', () => {
  const deck = buildArchitectureSeedDeck('fr', '2026-12-11T10:00:00.000Z');
  const moved = moveSlide(deck.slides, 0, 2);
  assert.equal(moved[2].id, deck.slides[0].id);

  const dup = duplicateSlideAt(moved, 1);
  assert.equal(dup.slides.length, deck.slides.length + 1);
  assert.equal(dup.insertedIndex, 2);
  assert.notEqual(dup.slides[1].id, dup.slides[2].id);
  assert.equal(dup.slides[1].headline, dup.slides[2].headline);

  assert.equal(
    buildLinkedInPdfFilename('Écosystème RAG & Agents IA (2026)', '4:5'),
    'ecosysteme-rag-agents-ia-2026-4x5.pdf'
  );

  const jsonText = serializeDeckToJson(deck);
  const parsed = parseDeckImportJson(jsonText, 'fr');
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.deck.slides.length, deck.slides.length);
    assert.equal(parsed.deck.title, deck.title);
    assert.equal(parsed.deck.aspectRatio, '4:5');
  }

  const badJson = parseDeckImportJson('{not valid json', 'en');
  assert.equal(badJson.ok, false);
});

test('visual schema strips external CORS image URLs, validates QR URLs, and builds QR matrices', () => {
  assert.equal(isExternalHttpUrl('https://cdn.example.com/photo.png'), true);
  assert.equal(isExternalHttpUrl('/images/projects/servant-ai-studio-live.png'), false);

  assert.equal(isSafeSlideImageSrc('https://cdn.example.com/photo.png'), false);
  assert.equal(isSafeSlideImageSrc('javascript:alert(1)'), false);
  assert.equal(isSafeSlideImageSrc('/images/../secret.png'), false);
  assert.equal(isSafeSlideImageSrc('/images/projects/servant-ai-studio-live.png'), true);
  assert.equal(isSafeSlideImageSrc('data:image/webp;base64,UklGRh4AAABXRUJQ'), true);

  // External image URL is stripped during sanitization
  const stripped = sanitizeSlideVisual({
    kind: 'image',
    src: 'https://remote.example.com/cors-blocked.jpg',
    alt: 'Remote photo',
    fit: 'cover',
  });
  assert.equal(stripped, undefined);

  // Built-in presets exist on disk
  for (const preset of BUILT_IN_SLIDE_PRESETS) {
    const filePath = path.join(process.cwd(), 'public', preset.src);
    assert.ok(fs.existsSync(filePath), `Missing preset image asset: ${preset.src}`);
  }

  // QR matrix + first comment URL extraction
  assert.equal(
    extractFirstUrlFromText('Read the full guide at https://lelong.ai.studio/ai-studio/linkedin-slides.'),
    'https://lelong.ai.studio/ai-studio/linkedin-slides'
  );
  assert.equal(isValidQrUrl('https://lelong.ai.studio'), true);
  assert.equal(isValidQrUrl('not-a-url'), false);

  const matrix = buildQrMatrix('https://lelong.ai.studio/ai-studio/linkedin-slides');
  assert.ok(matrix && matrix.size >= 21);
  assert.equal(matrix?.modules.length, (matrix?.size ?? 0) * (matrix?.size ?? 0));

  // Visual layout & QR round-trip + audit warnings
  const visualSlide = createBlankSlide('visual', 'en');
  assert.equal(visualSlide.layout, 'visual');
  assert.equal(visualSlide.visual?.kind, 'image');

  const qrSlide = sanitizeSlide({
    layout: 'cta',
    headline: 'Try it live',
    visual: {
      kind: 'qr',
      url: 'https://example.com/' + 'a'.repeat(130),
      label: 'Scan now',
    },
  });
  assert.equal(qrSlide.visual?.kind, 'qr');

  const deck = {
    ...buildArchitectureSeedDeck('en'),
    slides: [
      { ...visualSlide, visual: undefined },
      qrSlide,
      sanitizeSlide({
        layout: 'points',
        headline: 'Missing alt check',
        visual: {
          kind: 'image',
          src: '/images/hero-remote-team-terrace.jpg',
          alt: '',
          fit: 'cover',
        },
      }),
    ],
  };

  const report = auditLinkedInDeck(deck, 'en');
  assert.ok(report.findings.some((f) => f.id.startsWith('visual-empty-')));
  assert.ok(report.findings.some((f) => f.id.startsWith('qr-long-')));
  assert.ok(report.findings.some((f) => f.id.startsWith('visual-alt-missing-')));
});
