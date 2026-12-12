# LinkedIn Slides PDF Builder & Publishing Best Practices — Documentation

This document serves as both the **engineering reference** for the AI Studio **LinkedIn Slides PDF Builder** (`/ai-studio/linkedin-slides` and `/fr/ai-studio/linkedin-slides`) and a complete **LinkedIn document carousel playbook** for consistent weekly publishing.

---

## 1. LinkedIn Document Carousel Best Practices

### Why PDF Carousels Work for Regular Publishing
1. **Dwell time & active swipes**: Swiping through a native PDF carousel keeps readers engaged inside LinkedIn instead of sending them away to an external URL.
2. **Bookmark & share velocity**: Focused 5–10 slide playbooks, comparisons, and code patterns earn saves and internal team shares.
3. **Repeatable production**: Using structured slide archetypes (`Cover`, `Key Takeaways`, `Numbered Steps`, `Metric Proof`, `Before vs. After`, `Code / Pattern`, `CTA`) turns weekly engineering notes into a finished deck in under 45 minutes.

### Recommended Dimensions & Export Specs
- **4:5 Portrait (`1080 × 1350 px` / `540 × 675 pt`) — Default & Recommended**: Maximizes vertical feed footprint on mobile without clipping.
- **1:1 Square (`1080 × 1080 px` / `540 × 540 pt`)**: Balanced format for dense side-by-side comparison slides.
- **16:9 Landscape (`1920 × 1080 px` / `720 × 405 pt`)**: Best for wide architecture diagrams or longer code snippets.
- **LinkedIn Upload Limits**: Up to 100 MB and 300 pages (recommended optimal range: **5–12 slides**).

### Slide Copy & Design Discipline
- **Slide 1 (Cover Hook)**: Keep headlines ≤ 10 words, promise one concrete outcome, include a short subtitle, and add a `Swipe →` visual cue.
- **Body Slides**: Stick to **one idea per slide** (≤ 45–55 words total, ≤ 4 bullet items). Keep headlines punchy so text stays large on smartphone screens.
- **Final Slide (CTA)**: Summarize the key takeaway and close with a specific discussion question plus author attribution (`name · handle`).

### Companion Post & 210-Character Fold Strategy
- LinkedIn truncates post copy around **210 characters** behind `...see more`. Put your core tension, claim, or metric in Lines 1–2 with zero fluff.
- **Avoid outbound URLs in the main caption**; place reference links in the **First Comment** instead.
- Use the **Post & Hook** tab inside the builder to preview the exact 210-character cut, copy the post text and first comment, and verify zero outbound link warnings.

---

## 2. Studio App Technical Architecture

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
│  • Live WYSIWYG slide preview + 2x high-DPI Canvas JPEG/PNG exporter    │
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
