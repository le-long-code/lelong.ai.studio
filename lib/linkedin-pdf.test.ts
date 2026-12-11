import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assembleMultiPageJpegPdf,
  escapePdfText,
  toAsciiSearchableText,
} from './linkedin-pdf';

const TEXT_DECODER = new TextDecoder('latin1');

test('toAsciiSearchableText and escapePdfText sanitize accented and special PDF characters', () => {
  assert.equal(
    toAsciiSearchableText('Écosystème IA — Bonne pratique (v1) \\ test'),
    'Ecosysteme IA Bonne pratique (v1) \\ test'
  );
  assert.equal(escapePdfText('a(b)c\\d'), 'a\\(b\\)c\\\\d');
});

test('assembleMultiPageJpegPdf produces valid PDF 1.4 binary with exact page count, MediaBox, and xref offsets', () => {
  const fakeJpegSlide1 = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
  const fakeJpegSlide2 = new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x12, 0xff, 0xd9]);

  const pdfBytes = assembleMultiPageJpegPdf([
    {
      widthPx: 1080,
      heightPx: 1350,
      widthPt: 540,
      heightPt: 675,
      jpegBytes: fakeJpegSlide1,
      searchableText: 'Slide 1 — LinkedIn Hook (4:5)',
    },
    {
      widthPx: 1080,
      heightPx: 1350,
      widthPt: 540,
      heightPt: 675,
      jpegBytes: fakeJpegSlide2,
      searchableText: 'Slide 2 — Architecture Breakdown',
    },
  ]);

  const pdfText = TEXT_DECODER.decode(pdfBytes);

  assert.ok(pdfText.startsWith('%PDF-1.4\n'));
  assert.ok(pdfText.includes('/Type /Catalog /Pages 2 0 R'));
  assert.ok(pdfText.includes('/Type /Pages /Kids [ 6 0 R 9 0 R ] /Count 2'));
  assert.ok(pdfText.includes('/MediaBox [0 0 540 675]'));
  assert.ok(pdfText.includes('/Filter /DCTDecode /Length 8'));
  assert.ok(pdfText.includes('Slide 1 LinkedIn Hook \\(4:5\\)'));
  assert.ok(pdfText.endsWith('%%EOF\n'));

  // Verify xref table points accurately to object headers
  const startxrefMatch = pdfText.match(/startxref\n(\d+)\n%%EOF/);
  assert.ok(startxrefMatch, 'Expected startxref byte offset');
  const startxrefOffset = Number(startxrefMatch[1]);
  assert.equal(pdfText.slice(startxrefOffset, startxrefOffset + 5), 'xref\n');

  const objOffsetMatches = [...pdfText.matchAll(/^(\d{10}) 00000 n $/gm)];
  // 3 shared objects + 2 pages * 3 objects = 9 objects
  assert.equal(objOffsetMatches.length, 9);
  objOffsetMatches.forEach((match, index) => {
    const offset = Number(match[1]);
    const expectedPrefix = `${index + 1} 0 obj\n`;
    assert.equal(
      pdfText.slice(offset, offset + expectedPrefix.length),
      expectedPrefix,
      `Object ${index + 1} xref offset mismatch`
    );
  });
});

test('assembleMultiPageJpegPdf throws on empty pages or invalid dimensions', () => {
  assert.throws(() => assembleMultiPageJpegPdf([]), /zero slides/i);
  assert.throws(
    () =>
      assembleMultiPageJpegPdf([
        {
          widthPx: 0,
          heightPx: 1080,
          widthPt: 540,
          heightPt: 540,
          jpegBytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]),
        },
      ]),
    /positive numbers/i
  );
});
