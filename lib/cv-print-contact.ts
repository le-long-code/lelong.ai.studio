export const CV_PREPARE_PRINT_EVENT = 'cv:prepare-print';
export const CANDIDATE_EMAIL_CHANGED_EVENT = 'candidate:email-changed';
export const CANDIDATE_CONTACT_EMAIL_STORAGE_KEY =
  'portfolio_candidate_contact_email_v1';

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeStoredEmail(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return BASIC_EMAIL_REGEX.test(trimmed) ? trimmed : '';
}

export function readStoredPrintContactEmail(
  storage?: Pick<Storage, 'getItem'> | null
): string {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!targetStorage) return '';
  try {
    const raw = targetStorage.getItem(CANDIDATE_CONTACT_EMAIL_STORAGE_KEY);
    return raw ? sanitizeStoredEmail(raw) : '';
  } catch {
    return '';
  }
}

export function writeStoredPrintContactEmail(
  rawEmail: string,
  storage?: Pick<Storage, 'setItem' | 'removeItem'> | null
): string {
  const clean = sanitizeStoredEmail(rawEmail);
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (targetStorage) {
    try {
      if (clean) {
        targetStorage.setItem(CANDIDATE_CONTACT_EMAIL_STORAGE_KEY, clean);
      } else {
        targetStorage.removeItem(CANDIDATE_CONTACT_EMAIL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CANDIDATE_EMAIL_CHANGED_EVENT));
  }

  return clean;
}
