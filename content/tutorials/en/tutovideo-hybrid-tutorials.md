---
id: tutovideo-hybrid-tutorials
locale: en
slug: tutovideo-hybrid-tutorials
alternateSlug: tutovideo-tutoriels-hybrides
title: TutoVideo Builder — Hybrid Slides, Mic Voiceover, Captions & Local MP4 Export
description: >-
  Complete field guide to producing technical tutorials 100% locally in your
  browser: combining structured slides with trimmed demo clips, recording
  per-slide microphone voiceovers with MediaRecorder, generating SRT/WebVTT
  captions, and exporting YouTube-ready 16:9 or 9:16 MP4s via FFmpeg WASM.
category: Video & Content Engineering
readTime: 10 min read
updatedAt: December 2026
published: true
tags:
  - TutoVideo Builder
  - FFmpeg WASM
  - MediaRecorder
  - SRT Captions
  - YouTube Tutorials
---

## Why Hybrid Slides + Embedded Video Tutorials Work Better

Pure screen recordings often bury architecture context under fast cursor jumps, while static slide decks lack live execution proof. **TutoVideo Builder** combines both into a single timeline running **100% client-side** inside your browser—powered by HTML5 Canvas, `MediaRecorder`, `IndexedDB` (`lelong-tuto-video-db`), and single-threaded FFmpeg WASM.

Launch the workbench at [/ai-studio/tuto-video](/ai-studio/tuto-video) (or switch to French at [/fr/ai-studio/tuto-video](/fr/ai-studio/tuto-video)).

---

## 1. Preparing Hybrid Scenes (16:9 YouTube vs. 9:16 Shorts)

Every project targets either **16:9 widescreen** (`1280×720` / `1920×1080`) for YouTube long-form tutorials or **9:16 vertical** (`720×1280` / `1080×1920`) for YouTube Shorts:

- **Reuse existing LinkedIn carousels**: Click **Import LinkedIn Deck** inside TutoVideo Builder (or click **Export as YouTube Video in TutoVideo** from [/ai-studio/linkedin-slides](/ai-studio/linkedin-slides)) to turn any 8-layout deck into an editable video storyboard with preserved themes, local images, QR codes, and `#tags`.
- **Chain 10s AI clips cleanly**: Stitch multiple 10s Gemini or Google Flow clips first in [10s Clip Video Builder](/ai-studio/video-builder), then wrap trimmed segments inside `Visual`, `Points`, or `Code` tutorial scenes.

### Choosing the Right Video-to-Slide Sync Mode

Each slide can embed a local `.mp4`, `.webm`, or `.mov` video Blob with **Trim In / Trim Out** handles and three deterministic sync strategies:

| Sync Mode | Timing Behavior | Visual Placement | Best Use Case |
| :--- | :--- | :--- | :--- |
| **`match-video`** | Slide duration automatically locks to `trimEnd - trimStart` | Framed layout cutout (`Contain` or `Cover`) | Terminal walkthroughs or live UI demos narrated end-to-end |
| **`clip-to-slide`** | Slide keeps its explicit `durationSec`; short clips clone last frame or loop | Framed layout cutout | Short repeating feature highlights beside bullet points |
| **`background-loop`** | Full-bleed looping clip behind a readability scrim | Full `16:9` / `9:16` canvas | Ambient motion openers, intro title cards, or atmospheric CTAs |

During MP4 encoding, TutoVideo rasterizes each slide onto HTML5 Canvas with a transparent `clearRect()` alpha cutout over the video slot (`videoCutoutMode: 'transparent'`), scales and crops your trimmed video underneath, and composites the crisp slide UI on top via FFmpeg `overlay=0:0:shortest=1`.

---

## 2. Recording Per-Slide Microphone Voiceovers (`MediaRecorder`)

Instead of recording one fragile 10-minute continuous voice track—where a single slip forces you to start over—record **scene by scene** directly inside the **Per-Slide Voiceover** card:

1. **Draft talking points first**: Fill in **Speaker notes** on the active slide so you have an on-screen script during recording (and a ready source for `.srt` / `.vtt` captions later).
2. **Record live in the browser**: Click **Record mic** to grant microphone access. A live Web Audio `AnalyserNode` waveform and `mm:ss.d` timer track input levels locally as the browser captures `audio/webm;codecs=opus` (`.webm`) or `audio/ogg;codecs=opus` (`.ogg`).
3. **Preview & Retake**: Click **Stop & save** to persist the `Blob` immediately in `IndexedDB` (`lelong-tuto-video-db`). Use the inline **Play take** preview button to audit pacing and volume, or click **Retake mic**—canceling a retake keeps your previous take intact.
4. **Mix with ducked background music**: Add an ambient bed track under **Audio & Chapters** (`volume ~0.25`, `duckedVolume ~0.10`, `fadeOutSec ~1.5`). Both `HybridSlidePlayer` and FFmpeg export (`amix`) automatically duck background music whenever a scene has a voiceover or an unmuted video clip.

---

## 3. Rehearsing With the Hybrid Slide Player & Clean HUD (`H`)

Before exporting, click **Play Hybrid Preview** or **Fullscreen** to inspect transitions, video sync, and narration across the whole timeline:

- **`Space` / `K`**: Play or pause synchronized slides, embedded clips, voiceovers, and ducked music
- **`←` / `→`**: Jump cleanly between scenes
- **`H` (Clean HUD)**: Hide all player chrome for distraction-free rehearsal or external screen capture
- **`F`**: Toggle fullscreen presentation mode
- **Speaker Notes drawer**: View your per-slide script privately while rehearsing

---

## 4. Generating Timed `.srt` / `.vtt` Captions & Exporting to YouTube

Open the **YouTube MP4 Export & Metadata Kit** panel at the bottom of the workspace to produce every deliverable locally:

1. **Timed Subtitles (`.srt` & `.vtt`)**:
   - Captions are derived deterministically from each slide's **Speaker notes** and exact scene window—accounting for `match-video` trims and `xfade` transition overlaps so cues stay monotonic and never collide.
   - Long paragraphs are automatically split across sub-cues proportional to character weight (up to 2 lines of ~42 characters per cue), with any `-->` sequences neutralized.
   - Toggle **"Use slide headline & body when speaker notes are empty"** if you want quick draft captions on slides without scripts, preview the output, then click **Download .srt** (for YouTube Studio) or **Download .vtt** (for HTML5 `<track>`).
2. **MP4 Render + Slide 1 Thumbnail**:
   - Click **Render & Download MP4** to encode a fast-start `libx264` + `aac` `.mp4` locally via static single-threaded `/ffmpeg/worker.js` (no server upload, no `SharedArrayBuffer` COOP/COEP headers required).
   - Use **Download Slide 1 PNG** to grab a clean cover thumbnail (where video slots render with a crisp placeholder preview instead of a transparent cutout).
3. **Copy-Ready YouTube Kit**:
   - Copy **Title**, **Description**, auto-calculated **`00:00` Chapters**, and **Tags** (`#Shorts` auto-prepended on `9:16` projects) in one click.

---

## 5. Privacy, Storage Hygiene & Verification Checklist

- **Zero Server Uploads**: Slide decks, trimmed videos, microphone `.webm`/`.ogg` recordings, `.srt`/`.vtt` tracks, and exported `.mp4` files stay strictly on your device.
- **Reclaim Browser Storage**: Open **Project & Theme → Local Browser Media Store** and click **Purge Unused Blobs** after deleting scenes or old takes to clean orphaned entries from `lelong-tuto-video-db`.
- **Pre-Publish Checklist**:
  - [ ] Every video-bearing slide has `Contain` / `Cover` framing and audio mute/volume checked.
  - [ ] Speaker notes are filled on narrated slides and `.srt` cues match transition settings.
  - [ ] Slide 1 has a clear title/hook and an explicit **YouTube chapter label** starting at `00:00`.

---

## Useful Links

Official Web media specifications, FFmpeg WASM tooling, and source repositories referenced in this guide:

| Category | Resource | Link |
| :--- | :--- | :--- |
| Live Application | TutoVideo Builder (this site) | [/ai-studio/tuto-video](/ai-studio/tuto-video) |
| Architecture Spec | TutoVideo Builder Best Practices (`docs/`) | [/tutorials/tutovideo-hybrid-tutorials](/tutorials/tutovideo-hybrid-tutorials) |
| Official Documentation | MDN Web Docs — MediaStream Recording API (`MediaRecorder`) | [developer.mozilla.org — MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder) |
| Official Documentation | MDN Web Docs — WebVTT & Subtitles API | [developer.mozilla.org — WebVTT](https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API) |
| Official Documentation | YouTube Help — Supported Subtitle & Caption Files (`.srt` / `.vtt`) | [support.google.com — Captions](https://support.google.com/youtube/answer/2734698) |
| Official Website | FFmpeg Official Project | [ffmpeg.org](https://ffmpeg.org/) |
| GitHub Repository | FFmpeg.wasm (`ffmpegwasm/ffmpeg.wasm`) | [github.com/ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) |
| GitHub Profile | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |
