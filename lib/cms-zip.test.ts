import test from 'node:test';
import assert from 'node:assert/strict';
import { strFromU8, unzipSync } from 'fflate';
import { buildCmsZipArchive, formatCmsDownloadFilename } from './cms-zip';

test('buildCmsZipArchive creates a valid deterministic ZIP archive that round-trips cleanly', () => {
  const inputFiles = {
    'content/tutorials/hello/en.md': '# Hello\n\nEnglish guide.\n',
    'content/tutorials/hello/fr.md': '# Bonjour\n\nGuide en français.\n',
    'content/pages/home/en/01-hero.md': '---\npage: home\n---\nHero body\n',
  };

  const archiveBytes = buildCmsZipArchive(inputFiles);
  assert.ok(archiveBytes instanceof Uint8Array);
  assert.ok(archiveBytes.length > 0);
  // ZIP magic bytes: PK\x03\x04
  assert.equal(archiveBytes[0], 0x50);
  assert.equal(archiveBytes[1], 0x4b);

  const unzipped = unzipSync(archiveBytes);
  const paths = Object.keys(unzipped).sort();
  assert.deepEqual(paths, Object.keys(inputFiles).sort());

  for (const filePath of paths) {
    assert.equal(
      strFromU8(unzipped[filePath]),
      inputFiles[filePath as keyof typeof inputFiles]
    );
  }
});

test('buildCmsZipArchive rejects unsafe paths outside content/', () => {
  assert.throws(
    () =>
      buildCmsZipArchive({
        'content/../../etc/passwd': 'bad',
      }),
    /Refusing to archive invalid CMS path/
  );
});

test('formatCmsDownloadFilename formats deterministic dated filenames', () => {
  const fixedDate = new Date('2026-12-10T15:30:00.000Z');
  assert.equal(
    formatCmsDownloadFilename('lelong-content-backup', 'zip', fixedDate),
    'lelong-content-backup-2026-12-10.zip'
  );
  assert.equal(
    formatCmsDownloadFilename('CMS Bundle!!', '.json', fixedDate),
    'cms-bundle---2026-12-10.json'
  );
});
