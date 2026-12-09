export const CV_PREPARE_PRINT_EVENT = 'cv:prepare-print';

const EMAIL_CHAR_SHIFT = 7;

// Obfuscated character codes decoded only in the browser during print/PDF export.
const ENCODED_PRINT_EMAIL_CODES = [
  115, 108, 52, 115, 118, 117, 110, 71, 115, 104, 119, 118, 122, 123, 108, 53, 117, 108, 123,
] as const;

export function decodePrintContactEmail(): string {
  return String.fromCharCode(
    ...ENCODED_PRINT_EMAIL_CODES.map((code) => code - EMAIL_CHAR_SHIFT)
  );
}
