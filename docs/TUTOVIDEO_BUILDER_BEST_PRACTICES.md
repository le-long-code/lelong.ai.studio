# TutoVideo Builder — Architecture, Module Boundaries & Best Practices

This document specifies the **architecture, module boundaries, browser media workflows, and publishing best practices** for **TutoVideo Builder** (`/ai-studio/tuto-video` and `/fr/ai-studio/tuto-video`) in the AI Studio WebApps suite.

---

## 1. Product Overview & Core Workflows

TutoVideo Builder bridges **LinkedIn Slides PDF Builder** (`/ai-studio/linkedin-slides`) and **10s Clip Video Builder & YouTube Assembler** (`/ai-studio/video-builder`) into a single **100% client-side** (`IndexedDB` + HTML5 Canvas + FFmpeg WASM) tutorial studio supporting **16:9 (YouTube 720p/1080p)** and **9:16 (YouTube Shorts)**:

1. **Slideshow → YouTube Video:**
   - Author structured scenes (`cover`, `points`, `steps`, `metric`, `comparison`, `code`, `visual`, `cta`) across 5 high-contrast editorial themes (`SLIDE_THEMES`).
   - Configure per-slide duration, transitions (`none`, `fade`, `slideleft`, `wipeleft`), per-slide voiceover audio (`.mp3`, `.wav`, `.m4a`, `.ogg`), and continuous background music with automatic ducking.
   - Export a streaming-ready H.264 `.mp4`, a Slide 1 thumbnail `.png`, and copy-ready YouTube chapters (`00:00 ...`) + metadata kit.
2. **Video Inside a Slideshow:**
   - Embed trimmed `.mp4`, `.webm`, or `.mov` clips (e.g., screen recordings, terminal demos, or 10s Gemini / Google Flow clips) directly into any slide—with gapless preloaded playback in `HybridSlidePlayer` and frame-accurate FFmpeg WASM `overlay` compositing on export.

---

## 2. Module Boundaries & Responsibilities

Keeping pure deterministic domain logic separated from browser APIs (`IndexedDB`, `<canvas>`, `HTMLVideoElement`) and React UI keeps tests fast (`node:test`) and builds deterministic:

| Layer / Module | Responsibility |
| :--- | :--- |
| **`lib/tuto-video.ts`** | Pure domain types (`TutoVideoProject`, `TutoSlideScene`, `TutoVideoMediaLayer`, `TutoSlideVoiceover`, `TutoBackgroundAudioTrack`), duration/volume/trim clamping, `match-video` vs `clip-to-slide` vs `background-loop` duration math, `00:00` YouTube chapter calculation, JSON bundle validation (`schemaVersion: 1`), and `importLinkedInDeckToTutoVideo()`. |
| **`lib/tuto-video-export.ts`** | Pure FFmpeg filtergraph & CLI planner (`buildTutoVideoExportPlan()`): maps slide PNG inputs, embedded video trims/scales/overlays, `xfade` video transitions, per-slide voiceover + ducked background music (`amix`), `anullsrc` silent-scene fallback, and filename sanitization (`sanitizeFfmpegVirtualFilename()`). |
| **`lib/tuto-video-ffmpeg.ts`** | Browser FFmpeg execution runner (`exportTutoProjectToMp4()`) reusing the shared static `/ffmpeg/worker.js` client (`lib/video-ffmpeg-export.ts`): rasterizes slide PNGs (transparent cutouts for video slides), writes media blobs to WASM FS, executes the plan, cleans up virtual files, and returns the `.mp4` Blob, Slide 1 thumbnail PNG, and `TutoYouTubeMetadataKit`. |
| **`lib/tuto-video-store.ts`** | IndexedDB store (`lelong-tuto-video-db`: `projects`, `mediaBlobs`, `meta`) with `localStorage` / in-memory fallbacks, `ObjectUrlRegistry` lifecycle tracking, orphan blob detection (`findOrphanTutoBlobIds`), and storage quota diagnostics (`purgeUnusedTutoBlobs`, `estimateTutoStorageQuota`). |
| **`lib/tuto-video-player.ts`** | Pure timeline span builder (`buildTutoSceneSpans`), playback position resolver (`resolveTutoPlaybackAtTime`), trimmed video target-time mapper (`resolveVideoLayerTargetTime`), background audio ducking gain math, and keyboard shortcut mapping. |
| **`lib/tuto-video-copy.ts`** | Complete EN / FR UI copy dictionary (`getTutoVideoCopy`). |
| **`lib/slide-canvas-layout.ts` & `components/shared/slide-canvas-renderer.ts`** | Shared slide `<canvas>` rasterizer used by **both** LinkedIn Slides (`4:5`, `1:1`, `16:9`) and TutoVideo (`16:9`, `9:16`). Computes deterministic `computeVideoSlotRect()` coordinates and supports `videoCutoutMode: 'transparent' | 'placeholder'`. |
| **`components/tuto-video/*`** | Client workspace UI: `TutoVideoWorkbench.tsx`, `SlideSceneEditor.tsx`, `TutoSlideStage.tsx`, `TimelineTrackBar.tsx`, `HybridSlidePlayer.tsx`, and `ExportYouTubePanel.tsx`. |
| **`app/ai-studio/tuto-video/page.tsx` & `app/fr/ai-studio/tuto-video/page.tsx`** | Thin Server Component routes rendering `TutoVideoPageContent` with bilingual SEO `alternates.languages` metadata and breadcrumb JSON-LD. |

### Unit Test Suites
- `lib/tuto-video.test.ts` — domain validation, duration/trim math, chapter generation, LinkedIn deck importer
- `lib/tuto-video-export.test.ts` — FFmpeg filtergraph planning across static, video-overlay, voiceover, and silent-scene cases
- `lib/tuto-video-store.test.ts` — key-value fallback, `ObjectUrlRegistry`, orphan blob detection, blob CRUD
- `lib/tuto-video-player.test.ts` — timeline span resolution, looping/trimmed video seek math, keyboard shortcuts
- `lib/tuto-video-ffmpeg.test.ts` — mocked FFmpeg WASM execution, virtual FS cleanup, error handling, YouTube kit formatting
- `lib/slide-canvas-layout.test.ts` — shared canvas aspect ratios and video slot geometry

---

## 3. Video-in-Slide Sync Modes & Cutout Compositing

Each `TutoSlideScene` can attach a `TutoVideoMediaLayer` (`kind: 'video'`) with bounded `trimStartSec` / `trimEndSec` and one of three sync modes:

1. **`match-video`:** Slide duration automatically equals the trimmed video duration (`trimEndSec - trimStartSec`). Ideal for terminal demos or narrated walkthrough clips where the slide should advance right as the clip ends.
2. **`clip-to-slide`:** The slide keeps its explicit `durationSec`. The embedded video plays its trimmed segment inside the layout card slot (and loops if `loop: true`, or holds the last frame if shorter than the slide).
3. **`background-loop`:** Full-bleed looping video across the entire `16:9` or `9:16` canvas behind a readability scrim so foreground typography stays crisp.

### How Transparent Cutout Compositing Works
1. During HTML5 preview (`TutoSlideStage.tsx` & `HybridSlidePlayer.tsx`), the live `<video>` element is positioned inside the exact `computeVideoSlotRect()` coordinates (or full-bleed background) with the slide card chrome layered cleanly around it.
2. During MP4 export (`lib/tuto-video-ffmpeg.ts`), `buildTutoSlidePngBlob(..., { videoCutoutMode: 'transparent' })` renders the slide onto an HTML5 `<canvas>` with `ctx.clearRect()` over `videoSlotRect` so the exported PNG carries a transparent alpha window.
3. FFmpeg scales/crops (`contain` or `cover`) the trimmed input video onto the base frame and overlays the slide PNG (`overlay=0:0:shortest=1`), ensuring typography, code blocks, author footer, and rounded borders sit pixel-perfectly on top of the video.

---

## 4. Audio Mixing & YouTube Kit Best Practices

- **Keep narration clean:** Upload per-slide voiceover audio (`.mp3`, `.wav`, `.m4a`, `.ogg`) on key scenes rather than recording one fragile long take.
- **Automatic ducking:** When a `backgroundAudio` track is present, keep `volume` around `0.20–0.30` and `duckedVolume` around `0.08–0.12`. During export (`amix`) and live playback, background music automatically ducks whenever a scene has an active voiceover or an unmuted embedded video.
- **Silent scenes stay valid:** Scenes with no voiceover, muted video, and no background music automatically receive a synthesized `anullsrc` silence stream in `buildTutoVideoExportPlan()`, preventing YouTube/player A/V mux errors.
- **YouTube Chapters & Shorts:**
  - Give each slide a concise **YouTube chapter label** (defaults to `headline`) so generated `00:00` timestamps stay scannable.
  - Export **9:16** projects to automatically prepend `#Shorts` to the generated tag/hashtag kit.
  - Use **Download Slide 1 PNG** as a clean high-resolution YouTube thumbnail matching your deck typography.

---

## 5. Cross-App Handoff Workflows

1. **LinkedIn Slides → TutoVideo Builder:**
   - In `/ai-studio/linkedin-slides`, click **"Export as YouTube Video in TutoVideo"** (`Exporter en vidéo YouTube dans TutoVideo`).
   - `LinkedInSlidesWorkspace.tsx` saves the active deck to `lelong-linkedin-slides-db`, converts it via `importLinkedInDeckToTutoVideo()`, writes the new project as the active project in `lelong-tuto-video-db`, and routes directly to `/ai-studio/tuto-video`.
   - Alternatively, inside TutoVideo Builder, click **"Import LinkedIn Deck"** to pick any saved carousel from your browser library.
2. **Video Builder (10s Clips) → TutoVideo Builder:**
   - Use **10s Clip Video Builder** (`/ai-studio/video-builder`) when chaining sequential 10s Gemini/Flow clips with first/last-frame PNG extraction.
   - Follow the contextual **"Open TutoVideo Builder"** banner in `VideoTimelineWorkbench.tsx` whenever you want to wrap those clips in intro, code, metric, or comparison slides.

---

## 6. Security, Privacy & Performance Rules

- **100% Client-Side Media:** Video clips, voiceovers, and music are stored strictly as `Blob` objects in browser `IndexedDB` (`lelong-tuto-video-db`). Nothing is uploaded to any server, and `Base64` strings are never written to `localStorage`.
- **Single-Threaded FFmpeg WASM:** Reuses `/ffmpeg/worker.js` and `public/ffmpeg/*` with no `SharedArrayBuffer` / COOP-COEP requirement; virtual filenames are sanitized via `sanitizeFfmpegVirtualFilename()`, and virtual WASM FS files are deleted after export.
- **Canvas & XSS Safety:** External `http(s)://` image URLs are stripped before `<canvas>` rasterization to prevent tainted canvas `SecurityError` failures; QR codes are generated purely locally as crisp integer-aligned modules on a white quiet-zone card.
- **Object URL Hygiene:** `ObjectUrlRegistry` revokes unused or replaced `blob:` URLs on project switches and component unmount. Periodically click **Purge Unused Blobs** to reclaim browser origin storage after deleting scenes or projects.

---

## 7. Verification Commands

```bash
# Run TutoVideo & shared canvas unit tests
npx --yes tsx --test lib/tuto-video*.test.ts lib/slide-canvas-layout.test.ts

# Run full repository verification gate (unit tests + typecheck + lint + build)
npm run verify
```
