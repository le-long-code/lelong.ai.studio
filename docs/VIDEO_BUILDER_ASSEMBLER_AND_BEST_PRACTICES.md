# AI Video Builder (Local-First 10s Clip Assembler) — Architecture, Performance & Best Practices

This document specifies the **architecture, cost model, module boundaries, and UX performance rules** for the **AI Video Builder** WebApp (`/ai-studio/video-builder` and `/fr/ai-studio/video-builder`) in the AI Studio suite.

---

## 1. Product Concept & Hybrid Workflow

Instead of burning paid developer API credits on multi-minute raw video generation for every visitor, the Video Builder adopts a **100% Local-First HTML5 Timeline** architecture paired with a **hybrid creation loop**:

1. **Generate 10s clips externally:**
   * Use the **Gemini Android app** or **Google Flow** under a **Google AI Pro** subscription (~$19.99/mo) to generate 6–10 ten-second clips at **$0 marginal API cost**.
   * Use the WebApp's **"Extract First / Last Frame PNG"** tools on Clip *N*—feeding the last frame into Gemini / Flow as the starting frame for Clip *N+1*, or pairing Last Frame (*N*) + First Frame (*N+2*) for 2-frame keyframe interpolation.
2. **Assemble & preview locally in the browser (`IndexedDB` + HTML5 Media):**
   * Import 10s `.mp4`, `.webm`, or `.mov` clips via drag-and-drop or file picker in **16:9** (YouTube) or **9:16** (YouTube Shorts) projects.
   * Reorder, trim start/end bounds, toggle clip audio (mute), enable optional crossfades, and overlay a continuous voiceover or background `.mp3`/`.wav`/`.m4a`/`.ogg` track.
   * Preview seamlessly in-browser with gapless HTML5 preloading and instant scrubbing.
3. **Export MP4 Locally via Browser FFmpeg WASM (`@ffmpeg/ffmpeg` + `@ffmpeg/core`):**
   * **Fast Stream-Copy Concat (`-c copy`)** when untrimmed, unmuted `.mp4` clips match the target resolution with no crossfades or audio overlay.
   * **Filtergraph Transcode** (`libx264` + `aac`) whenever clips are trimmed, muted, crossfaded (`xfade` / `acrossfade`), scaled/padded to `16:9` or `9:16`, or mixed with a continuous audio overlay (`amix` + fade-out).
   * Single-threaded `@ffmpeg/core` runs inside a Web Worker using static assets under `/ffmpeg/`—no `SharedArrayBuffer` / COOP-COEP headers required and zero server video upload.
4. **Prepare YouTube Chapters & Metadata:**
   * Generate a **YouTube Kit** with extracted first/last-frame `.png` images, auto-calculated `00:00` / `00:10` chapter timestamps, title, description, and tags/hashtags.

---

## 2. Cost Comparison: Developer API vs. Hybrid Pro Plan

| Approach | 60s Video (6 × 10s) | Realistic Total (~1.5× Retries) | Public Multi-User Risk |
| :--- | :--- | :--- | :--- |
| **Gemini / Veo API — Lite (720p)** | ~$1.80 – $3.00 | **$2.70 – $4.50** | High if unauthenticated |
| **Gemini / Veo API — Fast (720p–1080p)** | ~$6.00 – $7.20 | **$9.00 – $10.80** | High if unauthenticated |
| **Gemini / Veo API — Standard (1080p)** | ~$12.00 – $24.00 | **$18.00 – $36.00** | Very high |
| **Gemini / Veo API — Standard (4K)** | ~$36.00 | **$54.00** | Extreme |
| **Hybrid Local-First Assembler (Gemini App / Flow Pro)** | **$0 marginal API cost** | **$0 marginal API cost** (covered by ~$19.99/mo Pro plan) | **Zero API spend** (runs 100% in user browser) |

---

## 3. Module Boundaries

| Module | Responsibility |
| :--- | :--- |
| `lib/video-builder.ts` | Pure types (`16:9` / `9:16` presets), project/clip validation, duration & chapter timestamp math (`00:00`), frame extraction planner, and YouTube metadata formatter |
| `lib/video-builder.test.ts` | `node:test` unit suite for timeline ordering, trim clamping, chapter timestamps, and frame extraction planning |
| `lib/video-builder-store.ts` | IndexedDB persistence (`lelong-video-builder-db`: `projects` + `mediaBlobs` object stores) with `ObjectUrlRegistry` lifecycle helpers and orphan blob purge |
| `lib/video-builder-timeline.ts` | Virtual timeline spans, playback position resolution, audio fade-out gain envelope, and formatting utilities |
| `lib/video-frame-utils.ts` | Offscreen `<video>` metadata probing, `320×180` JPEG thumbnail capture, and full-resolution First/Last Frame PNG extraction |
| `lib/video-ffmpeg-export.ts` | Pure FFmpeg command/filtergraph planner (`stream-copy` vs `transcode`) + typed `FfmpegWorkerClient` spawning static `/ffmpeg/worker.js` cleanly in Turbopack |
| `lib/video-ffmpeg-export.test.ts` | `node:test` unit suite for stream-copy eligibility, filtergraph generation, and error paths |
| `public/ffmpeg/*` & `app/api/ffmpeg/[asset]/route.ts` | Static single-threaded FFmpeg WASM & Web Worker assets (`ffmpeg-core.js`, `ffmpeg-core.wasm`, `worker.js`, `const.js`, `errors.js`) excluded from ESLint/TS |
| `components/video-builder/VideoTimelineWorkbench.tsx` | Top-level `'use client'` workspace orchestrating project switcher, `16:9`/`9:16` aspect toggle, clip list, sequential preview player, MP4 export progress/download, and YouTube metadata kit |
| `components/video-builder/ClipCard.tsx` | Clip thumbnail, trim sliders (`in`/`out`), mute toggle, reorder controls, and **"Extract First / Last Frame PNG"** actions |
| `components/video-builder/AudioTrackPanel.tsx` | Optional continuous voiceover / background music loader, volume balance, and fade controls |
| `app/ai-studio/video-builder/page.tsx` & `app/fr/ai-studio/video-builder/page.tsx` | Thin Server Component pages with SEO `alternates.languages` metadata |

---

## 4. Performance & UX Considerations

* **Zero native server binaries & non-blocking builds:** FFmpeg runs 100% client-side in WebAssembly. Static assets live in `public/ffmpeg/` (excluded from ESLint and `tsconfig.json`), `FfmpegWorkerClient` spawns `/ffmpeg/worker.js` directly without pulling `@ffmpeg/ffmpeg/dist/esm/classes.js` through Turbopack's static worker analyzer, and `app/api/ffmpeg/[asset]/route.ts` uses `/*turbopackIgnore: true*/` so `next build` never traces `node_modules/@ffmpeg` across `.next/standalone`.
* **IndexedDB Blobs, never `localStorage` or Base64:** Raw `File` / `Blob` objects live in the `mediaBlobs` IndexedDB store, keyed by `blobId`, separate from lightweight JSON project metadata (`projects` store).
* **Deterministic Object URL cleanup:** `ObjectUrlRegistry` tracks created `blob:` URLs and calls `URL.revokeObjectURL(url)` whenever clips are removed, projects change, or the workbench unmounts; exported MP4 object URLs are also revoked on replacement or unmount.
* **Lightweight thumbnails & WebM/silent-clip hardening:** Capturing `320×180` JPEG thumbnails upon import avoids simultaneous `<video>` decoders across all clip cards, `probeVideoMetadata` resolves `MediaRecorder` `.webm` `Infinity` durations cleanly, and `exportProjectToMp4` runs `ffprobe` in WASM FS so video-only clips safely fall back to `anullsrc`.
* **Gapless Sequential HTML5 Preview:** Preloads Clip *N+1* in a hidden `<video>` while Clip *N* plays, honoring per-clip `trimStart`/`trimEnd`, `muted` state, and synced `<audio>` overlay gain.
