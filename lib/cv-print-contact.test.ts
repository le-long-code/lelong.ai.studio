import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { decodePrintContactEmail } from './cv-print-contact';

test('decodePrintContactEmail returns the expected PDF contact email', () => {
  assert.equal(decodePrintContactEmail(), 'le-long@laposte.net');
});

test('raw contact email does not appear in runtime source files', () => {
  const sourcePath = path.join(process.cwd(), 'lib', 'cv-print-contact.ts');
  const cvPath = path.join(process.cwd(), 'lib', 'cv.ts');
  const cvViewPath = path.join(process.cwd(), 'components', 'CvPageView.tsx');
  const compactCvViewPath = path.join(process.cwd(), 'components', 'CompactCvPageView.tsx');
  const twoColCvViewPath = path.join(process.cwd(), 'components', 'TwoColCvPageView.tsx');

  for (const filePath of [sourcePath, cvPath, cvViewPath, compactCvViewPath, twoColCvViewPath]) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(
      content.includes('le-long@laposte.net'),
      false,
      `Expected no raw email literal in ${path.basename(filePath)}`
    );
  }
});
