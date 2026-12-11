export interface PdfImagePageInput {
  widthPx: number;
  heightPx: number;
  widthPt: number;
  heightPt: number;
  jpegBytes: Uint8Array;
  searchableText?: string;
}

const ASCII_ENCODER = new TextEncoder();

export function toAsciiSearchableText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function escapePdfText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.length;
  }
  return output;
}

/**
 * Pure TypeScript PDF 1.4 multi-page builder.
 * Wraps each rendered JPEG slide into its own page sized exactly to widthPt x heightPt
 * (e.g., 540x675 pt for 4:5 portrait) plus an optional invisible searchable text layer (3 Tr).
 */
export function assembleMultiPageJpegPdf(pages: PdfImagePageInput[]): Uint8Array {
  if (pages.length === 0) {
    throw new Error('Cannot build a PDF with zero slides.');
  }

  for (const page of pages) {
    if (page.widthPx <= 0 || page.heightPx <= 0 || page.widthPt <= 0 || page.heightPt <= 0) {
      throw new Error('Slide dimensions must be positive numbers.');
    }
    if (!page.jpegBytes || page.jpegBytes.length === 0) {
      throw new Error('Slide JPEG payload cannot be empty.');
    }
  }

  // Object numbering:
  // 1: Catalog
  // 2: Pages
  // 3: Helvetica Font (/F1)
  // For page i (0-based):
  //   base = 4 + i * 3
  //   base + 0: Image XObject (/Im0)
  //   base + 1: Content Stream
  //   base + 2: Page Object
  const pageObjIds = pages.map((_, idx) => 4 + idx * 3 + 2);
  const totalObjects = 3 + pages.length * 3;
  const offsets: number[] = new Array(totalObjects + 1).fill(0);
  const chunks: Uint8Array[] = [];
  let cursor = 0;

  function pushBytes(bytes: Uint8Array) {
    chunks.push(bytes);
    cursor += bytes.length;
  }

  function pushAscii(text: string) {
    pushBytes(ASCII_ENCODER.encode(text));
  }

  // PDF 1.4 binary header
  pushBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  // 1: Catalog
  offsets[1] = cursor;
  pushAscii('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets[2] = cursor;
  const kidsRefs = pageObjIds.map((id) => `${id} 0 R`).join(' ');
  pushAscii(`2 0 obj\n<< /Type /Pages /Kids [ ${kidsRefs} ] /Count ${pages.length} >>\nendobj\n`);

  // 3: Helvetica Font
  offsets[3] = cursor;
  pushAscii('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');

  // Pages
  pages.forEach((page, idx) => {
    const imgObjId = 4 + idx * 3;
    const contentObjId = imgObjId + 1;
    const pageObjId = imgObjId + 2;

    // Image XObject
    offsets[imgObjId] = cursor;
    pushAscii(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${Math.round(
        page.widthPx
      )} /Height ${Math.round(
        page.heightPx
      )} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${
        page.jpegBytes.length
      } >>\nstream\n`
    );
    pushBytes(page.jpegBytes);
    pushAscii('\nendstream\nendobj\n');

    // Content stream (invisible searchable text + full-bleed slide image)
    const cleanText = page.searchableText
      ? escapePdfText(toAsciiSearchableText(page.searchableText)).slice(0, 1400)
      : '';
    const textLayer = cleanText
      ? `BT /F1 10 Tf 3 Tr 24 ${Math.max(24, page.heightPt - 36)} Td (${cleanText}) Tj ET\n`
      : '';
    const contentStream = `${textLayer}q ${page.widthPt} 0 0 ${page.heightPt} 0 0 cm /Im0 Do Q\n`;
    const contentBytes = ASCII_ENCODER.encode(contentStream);

    offsets[contentObjId] = cursor;
    pushAscii(
      `${contentObjId} 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`
    );
    pushBytes(contentBytes);
    pushAscii('endstream\nendobj\n');

    // Page object
    offsets[pageObjId] = cursor;
    pushAscii(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.widthPt} ${page.heightPt}] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
  });

  // Cross-reference table
  const startXref = cursor;
  pushAscii(`xref\n0 ${totalObjects + 1}\n`);
  pushAscii('0000000000 65535 f \n');
  for (let objId = 1; objId <= totalObjects; objId += 1) {
    const padded = String(offsets[objId]).padStart(10, '0');
    pushAscii(`${padded} 00000 n \n`);
  }

  pushAscii(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`
  );

  return concatUint8Arrays(chunks);
}
