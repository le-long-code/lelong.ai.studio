import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CANDIDATE_CONTACT_EMAIL_STORAGE_KEY,
  readStoredPrintContactEmail,
  sanitizeStoredEmail,
  writeStoredPrintContactEmail,
} from './cv-print-contact';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('sanitizeStoredEmail validates email format and rejects invalid values', () => {
  assert.equal(sanitizeStoredEmail('  alex.martin@example.com  '), 'alex.martin@example.com');
  assert.equal(sanitizeStoredEmail('not-an-email'), '');
  assert.equal(sanitizeStoredEmail('   '), '');
});

test('readStoredPrintContactEmail and writeStoredPrintContactEmail persist in browser storage', () => {
  const storage = createMemoryStorage();
  assert.equal(readStoredPrintContactEmail(storage), '');

  const saved = writeStoredPrintContactEmail('candidate@example.org', storage);
  assert.equal(saved, 'candidate@example.org');
  assert.equal(
    storage.getItem(CANDIDATE_CONTACT_EMAIL_STORAGE_KEY),
    'candidate@example.org'
  );
  assert.equal(readStoredPrintContactEmail(storage), 'candidate@example.org');

  const cleared = writeStoredPrintContactEmail('', storage);
  assert.equal(cleared, '');
  assert.equal(storage.getItem(CANDIDATE_CONTACT_EMAIL_STORAGE_KEY), null);
  assert.equal(readStoredPrintContactEmail(storage), '');
});

test('repository source files contain no hardcoded personal email literals', () => {
  const filesToCheck = [
    path.join(process.cwd(), 'lib', 'cv-print-contact.ts'),
    path.join(process.cwd(), 'lib', 'cv.ts'),
    path.join(process.cwd(), 'lib', 'cover-letter.ts'),
    path.join(process.cwd(), 'components', 'CvPageView.tsx'),
    path.join(process.cwd(), 'components', 'CompactCvPageView.tsx'),
    path.join(process.cwd(), 'components', 'TwoColCvPageView.tsx'),
    path.join(process.cwd(), 'components', 'CoverLetterPageView.tsx'),
  ];

  for (const filePath of filesToCheck) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(
      content.includes('ENCODED_PRINT_EMAIL_CODES'),
      false,
      `Expected no encoded email constant in ${path.basename(filePath)}`
    );
    assert.equal(
      /[a-zA-Z0-9._%+-]+@(?:laposte\.net|gmail\.com)/.test(content),
      false,
      `Expected no personal email literal in ${path.basename(filePath)}`
    );
  }
});
