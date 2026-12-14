# LinkedIn Slides PDF Builder & Publishing Best Practices — Documentation

This document serves as both the **full feature & engineering reference** for the AI Studio **LinkedIn Slides PDF Builder** (`/ai-studio/linkedin-slides` and `/fr/ai-studio/linkedin-slides`) and a complete **LinkedIn document carousel playbook** for consistent weekly publishing.

---

## 1. Complete Feature Reference (Live Studio)

### Deck Library, Templates & Persistence
- **Multi-Deck Workspace (`lib/linkedin-slides-store.ts`)**: Manage multiple carousels side-by-side from the workspace switcher. Primary persistence uses browser **IndexedDB** (`lelong-linkedin-slides-db`, stores: `decks`, `meta`) with automatic fallbacks to `localStorage` and an in-memory map.
- **4 Bilingual Weekly Starter Templates (`getDeckTemplates`)**:
  1. **Architecture Playbook (6 slides)**: Cover hook, metric proof, 3-step method, comparison split, code snippet, and CTA.
  2. **5 Production Lessons (7 slides)**: Recurring field-notes format (`Midnight Slate` theme).
  3. **Myth vs. Reality (5 slides)**: High-contrast misconception breakdown (`Executive Navy` theme).
  4. **Quick Micro-Carousel (3 slides)**: Fast 10-minute Hook → Core Insight → CTA loop (`Emerald Studio` theme).
- **Deck Actions & Versioned JSON Backup**: Duplicate or delete entire decks, or export/import validated `schemaVersion: 1` `.json` bundles (`serializeDeckToJson` / `parseDeckImportJson`) with automatic sanitization (`sanitizeDeck`, `sanitizeSlide`).

### Slide Formats, Themes & Layouts
- **3 Export Aspect Ratios (`SLIDE_ASPECT_SPECS`)**:
  - **4:5 Portrait (`1080 × 1350 px` / `540 × 675 pt`) — Default & Recommended**: Maximizes vertical mobile feed real estate without clipping.
  - **1:1 Square (`1080 × 1080 px` / `540 × 540 pt`)**: Balanced square canvas for dense two-column comparisons.
  - **16:9 Landscape (`1920 × 1080 px` / `720 × 405 pt`)**: Widescreen deck format suited to architecture notes, longer code blocks, and live presenting.
- **5 High-Contrast Editorial Themes (`SLIDE_THEMES`)**: `editorial-light`, `midnight-slate`, `executive-navy`, `emerald-studio`, and `warm-minimal` — each tuned for AA/AAA contrast across background, surface cards, borders, code blocks, and accent badges.
- **8 Slide Layout Archetypes (`SlideLayoutType`)**:
  - `cover` — Hook headline, subtitle, and pill prompt
  - `points` — Headline, optional lead copy, and up to 4 bullet cards
  - `steps` — Numbered `01`–`04` sequential framework cards
  - `metric` — Oversized monospace KPI card + explanation
  - `comparison` — Side-by-side 2-column contrast (`Avoid` vs. `Do This Instead`)
  - `code` — Dark syntax container + mobile-scannable caption
  - `visual` — Dedicated featured image / diagram / QR code showcase layout
  - `cta` — Closing takeaway list + highlighted call-to-action badge
  - *(Plus optional attached image or QR code on any of the 8 layouts.)*
- **Slide Operations (`SlideEditorPanel.tsx`)**: Add slide after current index, duplicate slide, move up/down, or delete slide (minimum 1 slide enforced).

### Branding, Companion Post & Readability Audit
- **Style & Attribution (`DeckBrandingPanel.tsx`)**: Configure deck title, aspect ratio, theme, author name, LinkedIn handle, role/tagline, slide counter (`01 / 06`), and `Swipe →` footer hint.
- **Post & Hook Companion (`LinkedInPostCompanion.tsx`)**:
  - Live **210-character fold preview** (`splitLinkedInPostHook`) showing exactly what appears before LinkedIn's `...see more` / `...voir plus` cut, plus a 3,000-character budget counter.
  - Dedicated **First Comment** editor for outbound resource URLs + 1-click copy buttons for both post caption and first comment.
- **LinkedIn Readability Check (`auditLinkedInDeck`)**: Real-time deterministic linter flagging:
  - Slide count outside the optimal 3–15 (recommended 5–12) range
  - Non-4:5 aspect ratio notice for mobile feed footprint
  - Headlines exceeding 14 words (target ≤ 12 words)
  - Slide copy exceeding 65 words (target ≤ 55 words)
  - Outbound `http(s)://` / `www.` URLs inside the main post caption

### Presentation Player & Export Engine
- **3-Mode Deck Player (`DeckPlayer.tsx`, `lib/linkedin-slides-player.ts`)**:
  - **Window (Theater)** modal for focused review
  - **Floating (PiP)** draggable preview (`S` / `L` size toggle) so you can watch slides update live while editing
  - **Full-Screen** presentation mode
  - **Playback & Recording Controls**: Auto-play timer (`2s`, `3s`, `5s`, `8s`), loop toggle, slide filmstrip jump, and **Clean Recording Mode (`H`)** that hides HUD chrome for clean screen recordings.
  - **Keyboard Shortcuts**: `←` / `→` navigate slides, `Space` play/pause, `F` toggle full-screen, `H` toggle clean HUD, `Esc` close.
- **Client-Side Export (`slide-canvas-renderer.ts`, `lib/linkedin-pdf.ts`)**:
  - **Multi-Page LinkedIn PDF**: Renders every slide to a high-DPI HTML5 `<canvas>` and assembles a zero-dependency **PDF 1.4 binary** (`assembleMultiPageJpegPdf`) with uniform `/MediaBox` page sizing, byte-accurate `xref` table, and an invisible searchable text layer (`3 Tr`).
  - **Single-Slide PNG**: Exports the active slide as a crisp lossless `.png` (`buildSingleSlidePngBlob`).

---

## 2. LinkedIn Document Carousel Best Practices

### Why PDF Carousels Work for Regular Publishing
1. **Dwell time & active swipes**: Swiping through a native PDF carousel keeps readers engaged inside LinkedIn instead of sending them away to an external URL.
2. **Bookmark & share velocity**: Focused 5–10 slide playbooks, comparisons, and code patterns earn saves and internal team shares.
3. **Repeatable production**: Structured slide archetypes turn weekly engineering notes into a finished deck in under 45 minutes.

### Copy, Contrast & Publishing Limits
- **LinkedIn Upload Limits**: Up to **100 MB** and **300 pages** (recommended optimal range: **5–12 slides**).
- **Slide 1 (Cover Hook)**: Keep headlines ≤ 10 words, promise one concrete outcome, include a short subtitle, and keep the `Swipe →` visual cue enabled.
- **Body Slides**: Stick to **one idea per slide** (≤ 45–55 words total, ≤ 4 bullet items). Keep headlines punchy so text stays large on smartphone screens.
- **Final Slide (CTA)**: Summarize the key takeaway and close with a specific discussion question plus author attribution (`name · handle`).
- **Companion Post**: Keep your hook inside the first **210 characters** and move reference URLs to the **First Comment**.

---

## 3. Unified Slide Visuals (Images & QR Codes) — Architecture & Implementation

> **Status:** Live in `SlideVisualPicker.tsx`, `SlideStageCard.tsx`, `slide-canvas-renderer.ts`, and `lib/linkedin-slide-visuals.ts`.

### Unified `SlideVisual` Data Model (`lib/linkedin-slides.ts`)
Unifying images and QR codes under a single optional discriminated union on `LinkedInSlide` prevents conflicting layout states and keeps JSON backups clean:

```ts
export type SlideVisual =
  | {
      kind: 'image';
      src: string;
      alt: string;
      fit: 'contain' | 'cover';
      caption?: string;
    }
  | {
      kind: 'qr';
      url: string;
      label?: string;
    };
```

- **Images** are stored as downscaled client-side `data:image/*` URLs (capped at `1200 px` longest edge, WebP/JPEG `0.86` quality via `compressImageFileToDataUrl`) or built-in local `/images/...` presets. External `http(s)://` image URLs are stripped by `sanitizeSlideVisual()` with an explicit CORS warning so HTML5 `<canvas>` PDF/PNG export never fails.
- **QR Codes** store **only** the target `url` string and short `label`—never a rasterized base64 image.

### Image & QR Selection Panel UX (`SlideEditorPanel.tsx`)
- Provide one compact **"Slide Visual"** control with a 3-way segmented selector: **None · Image · QR Code**.
- **Image mode**: File picker, drag-and-drop, and **`Ctrl/Cmd+V` clipboard paste** (ideal for screenshots and diagrams), plus `Contain` (no cropping for UI/diagrams) vs. `Cover` (rounded full-bleed photos), `alt` text, and optional caption.
- **QR Code mode**: Target URL input with a **1-click "Use First Comment URL"** shortcut (pulling from `deck.firstComment`) and an optional short scan caption (e.g. *"Scan for the live repo"*).

### Dual-Renderer & Scannability Rules
1. **Async Canvas Pipeline (`slide-canvas-renderer.ts`)**: Convert `renderSlideToCanvas()` to `async` (both `buildDeckPdfBlob` and `buildSingleSlidePngBlob` are already `async`) so images can be preloaded cleanly via `loadHtmlImage()` before `ctx.drawImage(...)`.
2. **Deterministic QR Matrix**: Generate the QR boolean matrix client-side (e.g., `QRCode.create(url, { errorCorrectionLevel: 'M' })`). Render as an inline `<svg>` in `SlideStageCard.tsx` and integer-aligned `ctx.fillRect()` modules in `slide-canvas-renderer.ts` so JPEG PDF compression never smears module edges.
3. **Forced Quiet Zone Across All Themes**: Always wrap the QR matrix in a solid `#FFFFFF` rounded card with padding ≥ 4 QR modules and `#111827` dark modules—even on dark themes (`midnight-slate`, `executive-navy`). Inverted QR codes fail on many phone cameras.
4. **Audit & Mobile Pairing (`auditLinkedInDeck`)**: Warn when an image lacks `alt` text or when a QR URL is malformed or > 120 characters (dense grids scan poorly from compressed feeds). Because mobile readers cannot scan their own phone screen, pair slide QR codes with the clickable link in `deck.firstComment`.

---

## 4. Studio App Technical Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Layer 1: Pure TypeScript Domain Engine               │
│  lib/linkedin-slides.ts                                                 │
│  • Aspect specs (4:5, 1:1, 16:9) & 5 high-contrast editorial themes     │
│  • 7 slide layout archetypes + 4 bilingual weekly starter templates     │
│  • Deterministic readiness linter (auditLinkedInDeck)                   │
│  • 210-char "...see more" hook splitter (splitLinkedInPostHook)          │
│  • Versioned JSON deck serializer & import validator                    │
├─────────────────────────────────────────────────────────────────────────┤
│                    Layer 2: Pure PDF 1.4 Binary Builder                 │
│  lib/linkedin-pdf.ts                                                    │
│  • assembleMultiPageJpegPdf(): zero-dependency PDF 1.4 binary writer    │
│  • Exact /MediaBox sizing per page + invisible searchable text (3 Tr)   │
│  • Byte-accurate xref cross-reference table                             │
├─────────────────────────────────────────────────────────────────────────┤
│                    Layer 3: Browser Multi-Deck Storage                  │
│  lib/linkedin-slides-store.ts                                           │
│  • Primary: IndexedDB ("lelong-linkedin-slides-db", stores: decks, meta)│
│  • Fallbacks: localStorage -> in-memory map (with explicit seeded flag) │
├─────────────────────────────────────────────────────────────────────────┤
│                    Layer 4: Next.js App Router, Player & Canvas Export    │
│  app/ai-studio/linkedin-slides/page.tsx & fr/ai-studio/linkedin-slides  │
│  components/linkedin-slides/*                                           │
│  • Live WYSIWYG slide preview + high-DPI Canvas JPEG/PNG exporter       │
│  • Window, Floating (draggable S/L), & Full-Screen presentation modes   │
│  • Auto-play timer (2s/3s/5s/8s), loop, clean recording HUD (`H`)       │
│  • Tabbed editor (Slide Content, Style & Format, Post & Hook)           │
└─────────────────────────────────────────────────────────────────────────┘
```

### Verification Commands

```bash
# Run LinkedIn Slides & PDF unit tests
npx --yes tsx --test lib/linkedin-*.test.ts

# Run full repository verification gate (unit tests + typecheck + lint + build)
npm run verify
```
