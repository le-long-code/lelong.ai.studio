# TutoVideo Builder — Architecture & Agile Implementation Plan (Google AI Studio)

This document defines the **architecture, data model, reuse boundaries, and conversation-sized agile sprints** for adding **TutoVideo Builder** (`/ai-studio/tuto-video` and `/fr/ai-studio/tuto-video`) to the AI Studio WebApps suite.

TutoVideo Builder bridges two existing studio apps in this repository:
- **LinkedIn Slides PDF Builder** (`lib/linkedin-slides.ts`, `components/linkedin-slides/slide-canvas-renderer.ts`)
- **10s Clip Video Builder & YouTube Assembler** (`lib/video-builder.ts`, `lib/video-ffmpeg-export.ts`, `lib/video-frame-utils.ts`, `/ffmpeg/*`)

It enables two core tutorial-creation workflows **100% locally in the browser** (`IndexedDB` + HTML5 Canvas + FFmpeg WASM):
1. **Slideshow → YouTube Video:** Author tutorial decks (`cover`, `steps`, `code`, `comparison`, `metric`, `cta`), attach per-slide voiceover or continuous background audio, auto-generate YouTube chapters, and export **16:9 (1080p) / 9:16 (Shorts) MP4**.
2. **Video Inside a Slideshow:** Embed trimmed `.mp4` / `.webm` / `.mov` clips (e.g. screen recordings, terminal demos, or 10s Gemini / Flow clips) inside any slide—with interactive playback in the Deck Player **and** frame-accurate FFmpeg compositing during MP4 export.

---

## 1. Google AI Studio Conversation Rules

To prevent context drift, broken builds, or half-wired PRs across multi-turn builds:
1. **One Sprint = One Conversation:** Start a fresh Google AI Studio conversation per sprint (or follow the exact **Next Prompt + Mode** block at the end of the previous conversation).
2. **Use the Right Mode:**
   - **Plan / Architect Mode** (or Ask/Chat): Only when changing scope, reviewing trade-offs, or updating this plan.
   - **Build Mode:** For executing a single scoped sprint (`Sprint 1` → `Sprint 5`).
3. **End-of-Conversation Protocol:** Every sprint conversation must end by:
   - Running `npm run verify` (`npm test && npm run typecheck && npm run lint && npm run build`).
   - Outputting the **Next Conversation Prompt** and **Recommended Mode** verbatim so the next session starts with full context and zero wasted turns.
4. **Invariants (`AGENTS.md`):**
   - Pure logic & deterministic `node:test` suites live in `lib/`.
   - App Router `page.tsx` files remain Server Components; `'use client'` stays on leaf interactive workspaces.
   - Full bilingual parity (`en` / `fr`) across routes, UI copy, SEO metadata, and `lib/ai-studio-apps.ts`.
   - Zero server-side video upload or `NEXT_PUBLIC_` secret leaks.

---

## 2. Core Technical Decisions & Reuse Map

| Concern | Decision | Existing Code Reused |
| :--- | :--- | :--- |
| **Scene & Slide Model** | Each slide is a timed scene (`durationSec`, `transition`, optional `voiceoverBlobId`, and `media`: `none \| image \| qr \| video`) sharing `SlideLayoutType` & `SlideThemeId`. | `lib/linkedin-slides.ts` (`SLIDE_THEMES`, `SlideLayoutType`) |
| **Canvas Rasterization** | Extract shared `renderSlideToCanvas()` supporting `16:9` (`1920×1080`) and `9:16` (`1080×1920`), plus a **transparent cutout slot** mode when a slide embeds a live video layer so FFmpeg can composite the video cleanly underneath/inside the frame. | `components/linkedin-slides/slide-canvas-renderer.ts` |
| **Video-in-Slide Sync** | Embedded video layer stores `blobId`, `trimStartSec`, `trimEndSec`, `muted`, `volume`, `loop`, `fit` (`contain \| cover`), and `syncMode` (`match-video` \| `clip-to-slide` \| `background-loop`). | `lib/video-builder.ts` (`clampClipTrims`), `lib/video-frame-utils.ts` |
| **Browser Persistence** | Separate IndexedDB database `lelong-tuto-video-db` (`projects` + `mediaBlobs`) with `ObjectUrlRegistry` lifecycle cleanup and orphan blob purge. | Pattern from `lib/video-builder-store.ts` |
| **MP4 Export Engine** | Client-side single-threaded FFmpeg WASM worker (`/ffmpeg/worker.js`) using `-loop 1` PNG slide segments + trimmed/scaled embedded video segments (`overlay` / `xfade` / `amix` + `anullsrc` fallback). | `lib/video-ffmpeg-export.ts`, `public/ffmpeg/*` |
| **Deck → Video Bridge** | 1-click **"Import LinkedIn Deck"** converts any saved deck in `lelong-linkedin-slides-db` into a `TutoVideoProject` with default pacing and chapters. | `lib/linkedin-slides-store.ts` |

### Confirmed MVP Scope Guardrails
- **Audio / Voiceover (MVP):** Support **per-slide `.mp3`/`.wav`/`.m4a`/`.ogg` upload** plus a **continuous background audio track** with volume balance & ducking (in-browser `MediaRecorder` mic capture can be added post-MVP).
- **Video-in-Slide Placement (MVP):** Use **fixed layout slots** (`visual` / split card slot or full-bleed `background-loop` with readability scrim) rather than free-form drag-and-drop coordinates, keeping `16:9` / `9:16` responsive rendering and FFmpeg `overlay` math deterministic.
- **Directory Visibility:** Register `tuto-video` in `lib/ai-studio-apps.ts` in **Sprint 5** directly as a `'live'` WebApp (no premature `'proposed'` entry).

---

## 3. Agile Sprint Plan (5 Vertical Conversations)

### Sprint 1 — Pure Domain Model, Timeline Math & FFmpeg Export Planner (`lib/`)
- **Recommended AI Studio Mode:** **Build Mode**
- **Sprint Goal:** Build and unit-test the pure TypeScript engine for mixed slide+video timelines and deterministic FFmpeg export plans before writing any UI or IndexedDB code.
- **Team Role Checklists:**
  - **Architect:** Define `TutoVideoProject`, `TutoSlideScene`, `TutoVideoMediaLayer` (`video` with `trimStartSec`, `trimEndSec`, `syncMode`, `volume`, `muted`, `loop`, `fit`), `16:9` / `9:16` presets, and JSON import/export schema in `lib/tuto-video.ts`.
  - **Security:** Enforce safe image/QR validation, bounded numeric clamping (durations, trims, volumes), and strict filename sanitization in FFmpeg virtual FS paths.
  - **QA:** Write `lib/tuto-video.test.ts` and `lib/tuto-video-export.test.ts` covering:
    - `match-video` vs `clip-to-slide` vs `background-loop` effective slide duration math
    - YouTube `00:00` chapter timestamp generation across mixed static + video slides
    - Pure FFmpeg command/filtergraph planning (`buildTutoVideoExportPlan`) for: (a) pure-slide decks, (b) slides with embedded video (`overlay` + audio mix), (c) slides with per-slide voiceover + background music, and (d) silent scenes (`anullsrc` fallback).
- **Deliverables:**
  - `lib/tuto-video.ts` + `lib/tuto-video.test.ts`
  - `lib/tuto-video-export.ts` + `lib/tuto-video-export.test.ts`
- **Exit Gate:** `npm run verify` passes with zero errors; no UI components touched yet.

---

### Sprint 2 — IndexedDB Store, Shared Slide Canvas Renderer & LinkedIn Deck Importer
- **Recommended AI Studio Mode:** **Build Mode**
- **Sprint Goal:** Implement browser persistence (`IndexedDB`), generalize the slide `<canvas>` renderer for `16:9` / `9:16` + transparent video cutouts, and add 1-click LinkedIn Deck import.
- **Team Role Checklists:**
  - **Architect:**
    - Create `lib/tuto-video-store.ts` (`lelong-tuto-video-db`: `projects` + `mediaBlobs`, `ObjectUrlRegistry`, orphan blob purge, and `localStorage` fallback for metadata).
    - Refactor/extend `components/linkedin-slides/slide-canvas-renderer.ts` (or extract shared `lib/slide-canvas-core.ts` / `components/shared/slide-canvas-renderer.ts`) so both LinkedIn Slides and TutoVideo render identically—adding `9:16` dimensions and a `videoSlotRect` option that leaves a clean transparent cutout (or draws a crisp video border) when FFmpeg composites video underneath.
    - Add `importLinkedInDeckToTutoVideo(deck, options)` in `lib/tuto-video.ts` with tests.
  - **Security:** Keep all media blobs strictly local in IndexedDB; strip external `http(s)://` image URLs to prevent tainted `<canvas>` export errors.
  - **QA:** Add `lib/tuto-video-store.test.ts` (in-memory fallback + CRUD + orphan blob tracking) and verify LinkedIn Slides existing unit tests (`lib/linkedin-*.test.ts`) still pass unchanged.
- **Deliverables:**
  - `lib/tuto-video-store.ts` + `lib/tuto-video-store.test.ts`
  - Generalized slide canvas renderer supporting `16:9`, `9:16`, and video slot rect metadata (`computeVideoSlotRect`)
  - `importLinkedInDeckToTutoVideo()` + tests
- **Exit Gate:** `npm run verify` green; existing `/ai-studio/linkedin-slides` export remains 100% intact.

---

### Sprint 3 — TutoVideo Studio UI, Bilingual Routes & Hybrid Video-in-Slide Player
- **Recommended AI Studio Mode:** **Build Mode**
- **Sprint Goal:** Deliver the interactive TutoVideo Builder workspace at `/ai-studio/tuto-video` and `/fr/ai-studio/tuto-video` with live slide editing, embedded video trimming/sync controls, and gapless Hybrid Deck+Video Playback.
- **Team Role Checklists:**
  - **Architect:** Create thin Server Component routes (`app/ai-studio/tuto-video/page.tsx`, `app/fr/ai-studio/tuto-video/page.tsx`) with SEO `alternates.languages` and `lib/i18n.ts` locale mapping (`getAlternateLocalePath`). Keep all EN/FR UI copy in `lib/tuto-video-copy.ts`.
  - **Frontend & A11y:** Build modular client components under `components/tuto-video/`:
    - `TutoVideoWorkbench.tsx`: Project switcher, `16:9` / `9:16` toggle, **"Import from LinkedIn Slides"** modal, slide strip / timeline bar, and audio panel.
    - `SlideSceneEditor.tsx`: Layout & text editor + **Slide Media Picker** (`None | Image | QR | Video`) with clip upload, thumbnail preview, trim `in`/`out` sliders, `syncMode` selector, mute/volume controls, and per-slide duration / voiceover recorder/uploader.
    - `HybridSlidePlayer.tsx`: Interactive player (Window, Fullscreen, Clean HUD `H`) that preloads the next slide's `<video>` (`currentSlide + 1`), syncs `<video>` playback + trimmed loop bounds to slide transitions, and mixes per-slide voiceover + background music.
    - Enforce semantic HTML, `lucide-react` icons, dark/light theme parity, and zero horizontal overflow on `390px` mobile.
  - **QA:** Run `npm run verify` and inspect desktop (`1440×900`) + mobile (`390×844`) rendered routes in Playwright with zero console errors.
- **Deliverables:**
  - `app/ai-studio/tuto-video/page.tsx`, `app/fr/ai-studio/tuto-video/page.tsx`, `lib/i18n.ts` updates
  - `lib/tuto-video-copy.ts`
  - `components/tuto-video/{TutoVideoWorkbench,SlideSceneEditor,HybridSlidePlayer,TimelineTrackBar}.tsx`
- **Exit Gate:** `npm run verify` green + Playwright check on EN/FR desktop & mobile views.

---

### Sprint 4 — Browser FFmpeg WASM YouTube Export, Voiceover Mix & YouTube Kit
- **Recommended AI Studio Mode:** **Build Mode**
- **Sprint Goal:** Wire client-side FFmpeg WASM export to turn mixed slide+video projects into downloadable YouTube-ready `.mp4` files with auto-calculated YouTube chapters and thumbnail PNG.
- **Team Role Checklists:**
  - **Architect:** Reuse `FfmpegWorkerClient` (`/ffmpeg/worker.js` from `lib/video-ffmpeg-export.ts`) inside `lib/tuto-video-ffmpeg.ts`:
    1. Rasterize each slide's canvas PNG (leaving a transparent cutout where a `video` layer sits, or full opaque PNG for static slides).
    2. Write slide PNGs, embedded video clips, per-slide voiceovers, and background audio into FFmpeg WASM FS.
    3. Execute the generated `TutoVideoExportPlan` (`720p` / `1080p`, `ultrafast` / `superfast` / `veryfast`, `faststart`, `anullsrc` fallback for silent scenes, `amix` audio ducking, optional `xfade`).
    4. Clean up WASM virtual FS files and revoke temporary `blob:` URLs cleanly.
  - **Frontend & A11y:** Add `ExportYouTubeModal.tsx` (or panel) showing phase progress (`Rasterizing slides → Encoding clips → Finalizing MP4`), download `.mp4`, download Slide 1 Thumbnail `.png`, and copy-ready YouTube Chapters (`00:00 ...`) + title/description/tags.
  - **QA:** Unit-test edge cases (zero-audio decks, all-video slides, mixed slides + voiceover) and verify real browser MP4 generation end-to-end in Playwright.
- **Deliverables:**
  - `lib/tuto-video-ffmpeg.ts` + `lib/tuto-video-ffmpeg.test.ts`
  - `components/tuto-video/ExportYouTubePanel.tsx`
- **Exit Gate:** `npm run verify` green + verified playable MP4 export from a mixed slide + embedded-video deck in headless Chromium.

---

### Sprint 5 — AI Studio Hub Integration, Cross-App Handoffs & Documentation
- **Recommended AI Studio Mode:** **Build Mode**
- **Sprint Goal:** Publish TutoVideo Builder in the AI Studio directory, wire seamless cross-links from LinkedIn Slides and Video Builder, and add bilingual documentation + E2E verification.
- **Team Role Checklists:**
  - **Architect:**
    - Register `tuto-video` as a `'live'` WebApp in `lib/ai-studio-apps.ts` (EN & FR) and add routes to `app/sitemap.ts` and `lib/invariants.test.ts`.
    - Add contextual handoff links:
      - In LinkedIn Slides (`LinkedInSlidesWorkspace.tsx`): **"Open in TutoVideo (YouTube MP4)"** button saving/handoff via IndexedDB.
      - In Video Builder (`VideoTimelineWorkbench.tsx`): link/tip to **TutoVideo Builder** when users want intro/code/callout slides around 10s clips.
  - **Frontend & A11y:** Verify navigation, `/ai-studio` + `/fr/ai-studio` card filtering, and EN/FR language switcher parity.
  - **QA:** Update `lib/ai-studio-apps.test.ts` (`liveOnly` count), run full `npm run verify`, and verify all 3 studio builders (`linkedin-slides`, `video-builder`, `tuto-video`) in Playwright.
- **Deliverables:**
  - `lib/ai-studio-apps.ts`, `lib/ai-studio-apps.test.ts`, `app/sitemap.ts`, `lib/invariants.test.ts`
  - Cross-links in `LinkedInSlidesWorkspace.tsx` & `VideoTimelineWorkbench.tsx`
  - `docs/TUTOVIDEO_BUILDER_BEST_PRACTICES.md`
- **Exit Gate:** `npm run verify` green + Playwright verification on `/ai-studio`, `/ai-studio/tuto-video`, and `/fr/ai-studio/tuto-video`.

---

## 4. Conversation-by-Conversation Prompt Playbook (Copy-Paste)

Use these prompts sequentially in Google AI Studio. At the end of each conversation, remind the assistant to provide the next sprint's prompt and mode (or verify against this table).

### Conversation 1 → Sprint 1 (**Mode: Build Mode**)
```markdown
Implement Sprint 1 of `docs/TUTOVIDEO_BUILDER_IMPLEMENTATION_PLAN.md` (pure domain engine, timeline math, and FFmpeg export planner for TutoVideo Builder).

Scope & Deliverables:
1. Create `lib/tuto-video.ts` with types and pure helpers for `TutoVideoProject`, `TutoSlideScene` (reusing `SlideThemeId` & `SlideLayoutType` from `lib/linkedin-slides.ts`), embedded `video` media layers (`trimStartSec`, `trimEndSec`, `syncMode`: `match-video | clip-to-slide | background-loop`, `fit`, `volume`, `muted`, `loop`), duration clamping, YouTube `00:00` chapter calculation, and JSON bundle validation.
2. Create `lib/tuto-video-export.ts` with pure `buildTutoVideoExportPlan()` generating FFmpeg filtergraphs for pure-slide PNGs, video-in-slide overlays, per-slide voiceover + continuous background audio (`amix` / `anullsrc` fallback), and optional transitions (`xfade`).
3. Add comprehensive `node:test` suites in `lib/tuto-video.test.ts` and `lib/tuto-video-export.test.ts`.

Constraints:
- Do NOT create UI components, IndexedDB stores, or App Router pages in this sprint.
- Follow `AGENTS.md` and run `npm run verify`.
- At the end of your response, provide the exact Next Prompt and recommended Google AI Studio Mode for Sprint 2.
```

### Conversation 2 → Sprint 2 (**Mode: Build Mode**)
```markdown
Implement Sprint 2 of `docs/TUTOVIDEO_BUILDER_IMPLEMENTATION_PLAN.md` (IndexedDB store, generalized slide `<canvas>` renderer with video cutout support, and LinkedIn Deck importer).

Scope & Deliverables:
1. Create `lib/tuto-video-store.ts` (`lelong-tuto-video-db`: `projects` + `mediaBlobs`, `ObjectUrlRegistry`, orphan blob cleanup, and test-friendly fallback) + `lib/tuto-video-store.test.ts`.
2. Generalize `components/linkedin-slides/slide-canvas-renderer.ts` (or extract a shared canvas renderer) so it supports `16:9` (`1920x1080`), `9:16` (`1080x1920`), and an optional transparent video-slot cutout (`computeVideoSlotRect`) while keeping existing LinkedIn Slides PDF/PNG export 100% unchanged.
3. Add `importLinkedInDeckToTutoVideo()` in `lib/tuto-video.ts` with unit tests.

Constraints:
- Verify all `lib/linkedin-*.test.ts` and `lib/tuto-video*.test.ts` tests pass and run `npm run verify`.
- At the end of your response, provide the exact Next Prompt and recommended Google AI Studio Mode for Sprint 3.
```

### Conversation 3 → Sprint 3 (**Mode: Build Mode**)
```markdown
Implement Sprint 3 of `docs/TUTOVIDEO_BUILDER_IMPLEMENTATION_PLAN.md` (bilingual TutoVideo Studio UI, routes, and Hybrid Video-in-Slide Player).

Scope & Deliverables:
1. Add thin Server Component pages `app/ai-studio/tuto-video/page.tsx` and `app/fr/ai-studio/tuto-video/page.tsx` with SEO `alternates.languages` and update `lib/i18n.ts` (`getAlternateLocalePath`).
2. Create `lib/tuto-video-copy.ts` with full EN/FR copy.
3. Build `components/tuto-video/TutoVideoWorkbench.tsx`, `SlideSceneEditor.tsx` (including Video media picker with trim sliders, `syncMode`, mute/volume, and LinkedIn Deck import modal), and `HybridSlidePlayer.tsx` (window/fullscreen, clean HUD `H`, preloaded next-slide `<video>`, synced playback).

Constraints:
- Reuse `lucide-react` icons, Tailwind v4 tokens, dark/light contrast, and verify `1440x900` desktop + `390x844` mobile layouts with zero horizontal overflow or console errors.
- Run `npm run verify` and provide the Next Prompt and Mode for Sprint 4 at the end.
```

### Conversation 4 → Sprint 4 (**Mode: Build Mode**)
```markdown
Implement Sprint 4 of `docs/TUTOVIDEO_BUILDER_IMPLEMENTATION_PLAN.md` (client-side FFmpeg WASM YouTube MP4 export, per-slide voiceover mixing, and YouTube metadata kit).

Scope & Deliverables:
1. Create `lib/tuto-video-ffmpeg.ts` reusing the static `/ffmpeg/worker.js` client (`lib/video-ffmpeg-export.ts`) to rasterize slide PNGs (with transparent cutout for video-bearing slides), write media blobs to WASM FS, run `buildTutoVideoExportPlan()`, clean up virtual files, and return an `.mp4` Blob + Slide 1 thumbnail PNG.
2. Add `components/tuto-video/ExportYouTubePanel.tsx` with progress feedback, MP4 download, thumbnail download, and copyable YouTube chapters (`00:00 ...`), title, description, and tags.
3. Add `lib/tuto-video-ffmpeg.test.ts` and verify real browser MP4 export via Playwright on a mixed slide + embedded-video deck.

Constraints:
- Keep everything 100% client-side; zero server upload or native server FFmpeg binary.
- Run `npm run verify` and provide the Next Prompt and Mode for Sprint 5 at the end.
```

### Conversation 5 → Sprint 5 (**Mode: Build Mode**)
```markdown
Implement Sprint 5 of `docs/TUTOVIDEO_BUILDER_IMPLEMENTATION_PLAN.md` (AI Studio Hub integration, cross-app handoffs, and documentation).

Scope & Deliverables:
1. Register `tuto-video` as a `'live'` app in `lib/ai-studio-apps.ts` (EN & FR), update `lib/ai-studio-apps.test.ts`, `app/sitemap.ts`, and `lib/invariants.test.ts`.
2. Add cross-app handoff CTAs: "Export as YouTube Video in TutoVideo" in `LinkedInSlidesWorkspace.tsx` and a link from `VideoTimelineWorkbench.tsx` to TutoVideo Builder.
3. Add `docs/TUTOVIDEO_BUILDER_BEST_PRACTICES.md` documenting module boundaries and usage.

Constraints:
- Run full `npm run verify` and verify `/ai-studio`, `/ai-studio/tuto-video`, and `/fr/ai-studio/tuto-video` in Playwright.
- At the end of your response, provide a final completion summary and optional post-MVP backlog prompt + mode.
```
