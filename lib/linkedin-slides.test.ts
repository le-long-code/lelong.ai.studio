import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditLinkedInDeck,
  buildArchitectureSeedDeck,
  buildLinkedInPdfFilename,
  createBlankSlide,
  duplicateSlideAt,
  getDeckTemplates,
  moveSlide,
  parseDeckImportJson,
  serializeDeckToJson,
  SLIDE_ASPECT_SPECS,
  SLIDE_THEMES,
  splitLinkedInPostHook,
} from './linkedin-slides';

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
