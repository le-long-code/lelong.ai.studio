# AI Video Builder (Local-First 10s Clip Assembler) — Architecture, Performance & Agile Plan

This document specifies the **architecture, cost model, code volume budget, UX performance rules, and Google AI Studio agile sprint plan** for adding the **AI Video Builder** WebApp (`/ai-studio/video-builder` and `/fr/ai-studio/video-builder`) to the AI Studio suite.

---

## 1. Product Concept & Hybrid Workflow

Instead of burning paid developer API credits on multi-minute raw video generation for every visitor, the Video Builder adopts a **100% Local-First Assembler** architecture paired with a **hybrid creation loop**:

1. **Generate 10s clips externally (or optionally via API later):**
   * Use the **Gemini Android app** or **Google Flow** under a **Google AI Pro** subscription (~$19.99/mo) to generate 6–10 ten-second clips at **$0 marginal API cost**.
   * Use the WebApp's **"Extract First / Last Frame PNG"** tools on Clip *N*—feeding the last frame into Gemini / Flow as the starting frame for Clip *N+1*, or pairing Last Frame (*N*) + First Frame (*N+2*) for 2-frame keyframe interpolation.
2. **Assemble & polish locally in the browser (`IndexedDB` + Web Worker WASM):**
   * Import 10s `.mp4` clips via drag-and-drop or file picker in **16:9** (YouTube) or **9:16** (YouTube Shorts) projects.
   * Reorder, trim dead start/end frames, toggle clip audio (mute/duck), add optional crossfades, and overlay a continuous voiceover or music `.mp3`/`.wav` track.
   * Preview seamlessly in-browser without waiting for re-encoding.
3. **Export for YouTube:**
   * **Phase 1 (MVP):** Export the stitched **1080p / 720p MP4** (`16:9` or `9:16`) alongside a **YouTube Export Kit** (extracted first/last-frame thumbnail `.png`, auto-calculated `00:00` / `00:10` chapter timestamps, title, description, and tags).
   * **Phase 2 (Optional):** Client-side Google OAuth (`youtube.upload`) resumable upload (subject to YouTube Data API's 1,600 units/upload quota and private-until-verified OAuth audit restriction).

---

## 2. Cost Comparison: Developer API vs. Hybrid Pro Plan

| Approach | 60s Video (6 × 10s) | Realistic Total (~1.5× Retries) | Public Multi-User Risk |
| :--- | :--- | :--- | :--- |
| **Gemini / Veo API — Lite (720p)** | ~$1.80 – $3.00 | **$2.70 – $4.50** | High if unauthenticated |
| **Gemini / Veo API — Fast (720p–1080p)** | ~$6.00 – $7.20 | **$9.00 – $10.80** | High if unauthenticated |
| **Gemini / Veo API — Standard (1080p)** | ~$12.00 – $24.00 | **$18.00 – $36.00** | Very high |
| **Gemini / Veo API — Standard (4K)** | ~$36.00 | **$54.00** | Extreme |
| **Hybrid Local-First Assembler (Gemini App / Flow Pro)** | **$0 marginal API cost** | **$0 marginal API cost** (covered by ~$19.99/mo Pro plan) | **Zero API spend** (runs 100% in user browser) |

*Note:* If optional server-side AI helpers (storyboard JSON planning via `gemini-4-hydrogen`, TTS narration via `gemini-3.8-flash-lite-tts`, or soundtrack via `lyria-3-pro-preview`) are added in a later sprint, they cost pennies per video (~$0.05–$0.25) compared to video generation, and must remain behind rate-limited `/api/studio/video/*` routes using `process.env.GEMINI_API_KEY`.

---

## 3. Code Volume Budget & Module Boundaries

Keeping the codebase small, modular, and strictly typed prevents context overflow during Google AI Studio conversations and keeps bundles fast:

| Module | Responsibility | Target Size (LoC) |
| :--- | :--- | :--- |
| `lib/video-builder.ts` | Pure types (`16:9` / `9:16` presets), project/clip validation, duration & chapter timestamp math (`00:00`), FFmpeg filter-graph string builder, YouTube metadata formatter | ~220–300 LoC |
| `lib/video-builder.test.ts` | `node:test` unit suite for timeline ordering, trim clamping, chapter timestamps, aspect-ratio scaling/padding, and FFmpeg command generation | ~120–180 LoC |
| `lib/video-builder-store.ts` | IndexedDB persistence (`lelong-video-builder-db`: `projects` + `mediaBlobs` object stores) with `URL.createObjectURL` lifecycle helpers | ~180–240 LoC |
| `lib/video-ffmpeg-worker.ts` | Lazy-loaded single-threaded `@ffmpeg/core` wrapper running inside a Web Worker with progress %, abort controller, and fast-copy vs. normalize modes | ~160–220 LoC |
| `components/video-builder/VideoTimelineWorkbench.tsx` | Top-level `'use client'` workspace orchestrating project switcher, `16:9`/`9:16` aspect toggle, clip list, sequential preview player, and export drawer | ~250–320 LoC |
| `components/video-builder/ClipCard.tsx` | Clip thumbnail, trim sliders (`in`/`out`), mute toggle, reorder controls, and **"Extract First / Last Frame PNG"** actions | ~150–200 LoC |
| `components/video-builder/AudioTrackPanel.tsx` | Optional continuous voiceover / background music `.mp3`/`.wav` loader, volume balance, and fade controls | ~120–160 LoC |
| `components/video-builder/YouTubeExportModal.tsx` | Resolution & `16:9`/`9:16` selector, progress bar, MP4 download, thumbnail `.png` export, and copy-ready YouTube chapters/tags | ~160–220 LoC |
| `app/ai-studio/video-builder/page.tsx` & `app/fr/ai-studio/video-builder/page.tsx` | Thin Server Component pages with SEO `alternates.languages` metadata | ~35–45 LoC each |

**Total estimated footprint:** ~1,400–1,850 LoC across cleanly decoupled modules—small enough to build in **4–5 focused Google AI Studio sprints** (~250–400 LoC per sprint).

---

## 4. Performance & UX Considerations

Handling 6–12 HD MP4 clips (50–200 MB total) in a browser requires deliberate engineering to avoid frozen tabs, out-of-memory crashes, and sluggish timelines:

### A. Bundle Size & Lazy Loading
* **Never bundle FFmpeg WASM in the main app chunk:** Dynamically import `@ffmpeg/ffmpeg` and load `@ffmpeg/core` **only** when the user enters `/ai-studio/video-builder` and triggers **Export MP4** (or clicks "Initialize Renderer"). Keep initial portfolio/AI Studio route JS unaffected.
* **Keep `Dockerfile` minimal:** Browser-side WASM avoids installing native `ffmpeg` inside the `node:22-alpine` runtime image and requires zero server CPU/temp-disk cleanup.

### B. Storage & Memory Management (Preventing OOM Crashes)
* **IndexedDB Blobs, never `localStorage` or Base64:** A single 10s 1080p clip (8–25 MB) immediately exceeds `localStorage` limits. Store raw `File` / `Blob` objects in a dedicated `mediaBlobs` IndexedDB store, keyed by `blobId`, separate from lightweight JSON project metadata (`projects` store) so timeline edits don't rewrite multi-megabyte blobs on every trim slider drag.
* **Revoke Object URLs deterministically:** Track created `blob:` URLs in a `Map<string, string>` and call `URL.revokeObjectURL(url)` whenever a clip is removed, a project is switched, or the component unmounts.
* **Extract 1–3 lightweight JPEG thumbnails on import:** Capture a small `320×180` JPEG preview thumbnail (and optional last-frame PNG) via an offscreen `<video>` + `<canvas>` upon import, so rendering 10 clip cards in the DOM never instantiates 10 simultaneous active `<video>` decoders.
* **Storage budget indicator & clear-cache button:** Query `navigator.storage?.estimate()` to display local quota usage and provide a 1-click **"Purge Unused Blobs"** cleanup action.

### C. Instant 60fps-Feel Preview vs. Heavy Export
* **Gapless Sequential HTML5 Preview (Zero Render Wait):** Instead of re-encoding the timeline on every edit, build a **virtual timeline player** using 1–2 `<video>` elements (preloading Clip *N+1* while Clip *N* plays, honoring per-clip `trimStart`/`trimEnd` and `muted` state) plus an `<audio>` element synced to timeline time for the background music/voiceover track. Users get **instant scrub & preview** after every edit.
* **Fast-Path Stream Copy vs. Normalized Re-encode:**
  * *Fast Mode (`-c copy`)*: When clips share identical dimensions/FPS/codecs and no trims/crossfades/external audio mix are active, concatenate in **~1–3 seconds**.
  * *Studio Render Mode (Normalized Re-encode)*: When trims, `0.3s` `xfade` transitions, muted clip tracks, or unified `.mp3` audio muxing are enabled, normalize to `yuv420p` / `aac` inside a **Web Worker** so the UI never freezes.
* **Granular Progress & Cancellation:** Expose phase indicators (`Loading clips → Normalizing → Muxing audio → Finalizing MP4`), percentage bar, and an **Abort** button that terminates and respawns the worker cleanly.

### D. Single-Threaded WASM (Locked Architecture Decision) & Mobile Guardrails
* **Single-threaded `@ffmpeg/core` (Locked Choice):** Multi-threaded `@ffmpeg/core-mt` requires `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (`SharedArrayBuffer`), which breaks embedded iframes such as Google AI Studio preview. Using **single-threaded `@ffmpeg/core`** inside a Web Worker guarantees universal iframe and cross-browser compatibility with zero custom HTTP security header conflicts.
* **Mobile Safari / Android RAM guardrails:** Mobile browsers cap WASM heap (~512 MB–1 GB). Warn users if combined clip size exceeds **250 MB** or target resolution is **1080p+ on mobile**, suggesting 720p export or desktop assembly.

---

## 5. Agile Sprint Plan (Optimized for Google AI Studio Conversations)

Execute one **vertical sprint per Google AI Studio conversation** so each turn stays within context limits, ships working code, and passes `npm run verify`:

* **Sprint 1 — Pure Domain Engine & Unit Tests (`lib/video-builder.ts`, `lib/video-builder.test.ts`)**
  * Project/clip data model (`16:9` YouTube & `9:16` Shorts presets), trim validation, total duration math, auto-chapter generator (`00:00`, `00:10`, ...), YouTube metadata formatter, and deterministic FFmpeg filter-graph/command builder + `node:test` coverage.
* **Sprint 2 — IndexedDB Blob Store & First/Last Frame Extractor (`lib/video-builder-store.ts`, `lib/video-frame-utils.ts`)**
  * IndexedDB adapter (`projects` + `mediaBlobs` stores), `Blob` lifecycle management, offscreen `<video>` metadata probe (duration/width/height), thumbnail capture, and **Extract First Frame PNG** + **Extract Last Frame PNG** utilities (honoring clip `trimStart` / `trimEnd` or raw clip bounds) for Gemini App / Flow continuity and thumbnails.
* **Sprint 3 — Bilingual Studio Shell & Timeline Preview UI (`app/ai-studio/video-builder`, `app/fr/ai-studio/video-builder`, `components/video-builder/*`)**
  * Register live route in `lib/ai-studio-apps.ts` and `lib/i18n.ts`, `16:9`/`9:16` aspect toggle, drag-and-drop clip importer, clip cards with trim/mute/reorder and first/last-frame PNG downloads, sequential HTML5 virtual preview player, and audio track overlay.
* **Sprint 4 — Web Worker Single-Threaded FFmpeg WASM Export & YouTube Export Kit (`lib/video-ffmpeg-worker.ts`, `YouTubeExportModal.tsx`)**
  * Lazy-loaded single-threaded `@ffmpeg/core` Web Worker stitching (fast-copy + normalized `16:9`/`9:16` audio-mux mode), progress/cancel UI, thumbnail PNG generator, and copy-ready YouTube title/chapters/description export.
* **Sprint 5 (Optional) — Gemini AI Storyboard & Voiceover Assistant + YouTube OAuth**
  * Optional server routes (`/api/studio/video/storyboard`, `/api/studio/video/voiceover`) using `gemini-4-hydrogen` + `gemini-3.8-flash-lite-tts` with `lib/rate-limit.ts`, plus optional client-side YouTube OAuth upload.
