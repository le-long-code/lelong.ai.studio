# HTML CV to ATS-Compatible PDF Export — Architecture & Guide

This document explains how the bilingual Curriculum Vitae routes (`/cv` and `/fr/cv`) convert semantic HTML directly into an ATS-compatible PDF using native browser printing (`window.print()`) and CSS `@media print` rules—without server-side headless browsers, PDF binary generators, or visual layout drift.

## 1. Module & File Map

| Layer | File | Responsibility |
| :--- | :--- | :--- |
| **Pure CV Data & ATS Tips** | `lib/cv.ts` | Builds bilingual EN/FR CV models, ASCII-safe PDF filenames, and ATS export checklists. |
| **Unit Tests** | `lib/cv.test.ts`, `lib/cv-pdf-guide.test.ts` | Verifies EN/FR data parity, print filename safety, and guide completeness. |
| **Printable CV View** | `components/CvPageView.tsx` | Server Component rendering semantic HTML (`h1`–`h4`, `dl`, `ul`, visible URLs). |
| **Print Trigger & Tips UI** | `components/CvPrintActions.tsx` | Client leaf button calling `window.print()` with temporary `document.title` filename swap. |
| **Print Stylesheet** | `app/globals.css` | `@page` A4 sizing, light-mode reset, ligature suppression, and page-break controls. |
| **Localized Routes** | `app/cv/page.tsx`, `app/fr/cv/page.tsx` | English and French CV pages with `alternates.languages` SEO metadata. |

## 2. How ATS-Safe Print CSS Works

1. **Zero UI Chrome Leakage**: `Navbar`, `Footer`, and the CV action bar all use `print:hidden` so navigation links, language toggles, and buttons never appear in the exported PDF.
2. **Dark Mode Reset**: Even if a visitor enables Dark Mode on screen, `@media print` forces `background: #ffffff !important` and `color: #111827 !important` on `html`, `body`, and `.cv-ats-sheet`.
3. **Font & Ligature Safety**: Inside `.cv-ats-sheet` during print, typography switches to universal sans-serif (`Arial, Helvetica, ui-sans-serif, system-ui, sans-serif`) with `font-variant-ligatures: none`. Disabling ligatures prevents `fi` or `fl` glyph encoding glitches in PDF text extractors (`pdftotext`, `pdfminer`).
4. **Immediate DOM Availability**: Printable CV sections never use scroll-triggered `opacity: 0` reveal animations (`MotionReveal inView`), ensuring a visitor who prints immediately after opening the page never gets blank sections. Moreover, `@media print` enforces `opacity: 1 !important; transform: none !important;`.
5. **Natural Page Breaks**: Headings use `break-after: avoid` (`page-break-after: avoid`) and individual items/bullets use `cv-print-avoid-break` (`break-inside: avoid`), keeping headings attached to their entries without leaving huge empty gaps.

## 3. Clean Default PDF Filename (`document.title` Swap)

Browsers derive the suggested "Save as PDF" filename from `document.title`. Before invoking `window.print()`, `CvPrintActions` temporarily sets `document.title` to an ASCII-safe locale identifier (`CV-LE-Long-EN-AI-Software-Engineer` or `CV-LE-Long-FR-Ingenieur-IA-Fullstack`) and restores the original title in the `afterprint` event (with a fallback timeout).

## 4. Browser Print Dialog Settings for Job Applications

When clicking **Print / Save as PDF** (`Imprimer / Enregistrer en PDF` in French):

- **Destination**: `Save as PDF` / `Enregistrer au format PDF`
- **Paper Size**: `A4` (Europe/International) or `Letter` (North America)
- **Margins**: `Default`
- **Headers and footers**: **Unchecked** (prevents browser timestamps and page URLs from polluting ATS text parsing)
- **Background graphics**: Unchecked (not required; all content is crisp black text on white)

## 5. Verifying ATS Compatibility Locally

1. **Copy-Paste Sanity Check**: Open the saved PDF, press `Ctrl+A` / `Cmd+A`, copy, and paste into a plain text editor. Verify that:
   - Your name, headline, and contact URLs appear first.
   - Section headings (`Professional Summary`, `Technical Skills`, `Professional Experience`, `Education`) appear in exact reading order.
   - No words are merged together or replaced with missing-character boxes.
2. **Playwright Automated Print Verification**:
   - Emulate print media with `await page.emulateMedia({ media: 'print' })` and inspect screenshots to confirm dark mode resets cleanly and navigation chrome disappears.
   - Export via `await page.pdf({ format: 'A4', printBackground: true })` to verify pagination and file generation.
