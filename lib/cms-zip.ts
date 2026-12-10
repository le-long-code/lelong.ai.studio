import { strToU8, zipSync } from 'fflate';
import { isValidCmsPath } from './cms-schema';

export function buildCmsZipArchive(files: Record<string, string>): Uint8Array {
  const zipEntries: Record<string, Uint8Array> = {};
  const sortedPaths = Object.keys(files).sort();

  for (const filePath of sortedPaths) {
    if (!isValidCmsPath(filePath)) {
      throw new Error(`Refusing to archive invalid CMS path: "${filePath}".`);
    }
    zipEntries[filePath] = strToU8(files[filePath]);
  }

  return zipSync(zipEntries, { level: 6 });
}

export function formatCmsDownloadFilename(
  prefix: string,
  extension: string,
  date: Date = new Date()
): string {
  const isoDay = date.toISOString().slice(0, 10);
  const safePrefix = prefix.replace(/[^a-z0-9-_]/gi, '-').toLowerCase();
  const safeExt = extension.replace(/[^a-z0-9]/gi, '').toLowerCase();
  return `${safePrefix}-${isoDay}.${safeExt}`;
}
