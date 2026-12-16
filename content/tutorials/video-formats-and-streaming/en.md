---
id: video-formats-and-streaming
locale: en
slug: video-formats-and-streaming
alternateSlug: formats-video-et-streaming
title: Complete Guide to Video Formats, Codecs & Shared-Hosting Streaming
description: >-
  Technical reference comparing MP4 (H.264 Faststart), HLS (.m3u8 + .ts), WebM
  (VP9), H.265, and AV1—including 1080p bitrate math, FFmpeg WASM trade-offs,
  and Apache/Nginx shared-hosting streaming configs.
category: Media & Streaming
readTime: 9 min read
updatedAt: December 2026
published: true
tags:
  - MP4
  - HLS
  - WebM
  - FFmpeg
  - Shared Hosting
---

## Containers vs. Video & Audio Codecs

When choosing an export format in a web video builder, it helps to separate the **container** (the wrapper file or playlist) from the **codecs** (the compression algorithms inside):

- **Container / Delivery Format:** Defines how video frames, audio samples, and seeking metadata are packaged—for example `.mp4` (ISO Base Media File Format), `.webm` (Matroska subset), or `.m3u8` + `.ts`/`.m4s` (HTTP Live Streaming).
- **Video Codec:** Compresses the image stream across time and space—for example **H.264 (AVC)**, **VP9**, **H.265 (HEVC)**, or **AV1**.
- **Audio Codec:** Compresses voiceover and music tracks—typically **AAC-LC** (inside MP4 and HLS) or **Opus** (inside WebM).

Because browsers and shared web servers negotiate playback on *both* container MIME types and codec support, picking the right pair determines startup latency, bandwidth cost, and mobile compatibility.

## Understanding Bitrate & File Size (Why 1080p Runs ~1 MB/sec)

Seeing **~1 MB per second** (~60 MB per minute) on a 1920×1080 AI-generated or motion-rich MP4 export is completely normal—in fact, it aligns directly with industry streaming masters:

```text
1 MB/sec = 1,048,576 bytes/s × 8 bits ≈ 8.39 Mbps (60 MB/min)
```

For reference, YouTube's official upload recommendation for standard 1080p (30 fps) video is **8 Mbps** (~1 MB/sec), and 1080p 60 fps is **12 Mbps** (~1.5 MB/sec). Three technical factors explain why browser-exported 1080p AI clips land right around **1 MB/sec**:

- **AI clip frame complexity:** AI-generated scenes (camera pans, lighting gradients, synthetic textures, fine film grain) change substantially from frame to frame, so **Constant Rate Factor (`CRF`)** encoding (`libx264 -crf 23`) allocates **5–10 Mbps** (~0.6–1.25 MB/sec) to preserve crisp detail. Static slide recordings sit far lower (**0.3–1 Mbps**), while fast-cut action can peak higher.
- **`ultrafast` WASM speed vs. density:** Single-threaded FFmpeg WASM defaults to `-preset ultrafast` so browser exports finish quickly. Because `ultrafast` skips B-frames and CABAC entropy optimization, output files are roughly **25–50% larger** than `-preset veryfast` or `medium` at the exact same visual quality.
- **Audio stream budget:** A `128 kbps` stereo AAC audio track adds only `~0.96 MB/min` (~16 KB/sec), so >98% of a 1 MB/sec file comes from the 1080p video stream.

> **Key takeaway:** At **~1 MB/sec (~8.4 Mbps)**, a 3-minute 1080p MP4 weighs **~180 MB**. On shared hosting, that bitrate requires **>10 Mbps** sustained mobile/broadband throughput to stream smoothly without stalls—which is exactly why enabling `+faststart`, switching to **HLS (`.m3u8` + 6s `.ts` chunks)**, or tightening encoding (`Veryfast`, `CRF 28`, or **WebM VP9**) makes a measurable difference.

## Video Format Comparison Matrix

| Format & Codecs | Browser & Hosting Support | Size & Browser WASM Speed | Best Use Case |
| --- | --- | --- | --- |
| **MP4 (H.264 + AAC + Faststart)** | Universal (100% desktop, iOS, Android); HTTP `Range` (`206`) | Baseline (1.0×); fast WASM (`ultrafast` / `stream-copy`) | Default web `<video>`, YouTube, LinkedIn, client delivery |
| **HLS (`.m3u8` + `.ts` H.264/AAC)** | Safari/iOS native; Chrome/Firefox via `hls.js`; static HTTP chunks | ~1.05× (+5% TS mux); fast WASM (`libx264` + GOP keyframes) | Long videos on shared hosting, instant seek, lower bandwidth |
| **WebM (VP9 + Opus)** | Chrome, Firefox, Edge, Safari 17+; HTTP `Range` (`206`) | ~25–40% smaller; slower single-thread WASM (`libvpx-vp9`) | Open-web progressive embeds where file size beats export speed |
| **MP4 (H.265 / HEVC)** | Apple/Safari native; uneven on Linux/older browsers; HTTP `Range` | ~30–45% smaller; very slow WASM (`libx265`) | Apple-only distribution or compact archival copies |
| **MP4 / WebM (AV1)** | Modern desktop + iPhone 15 Pro+ / Safari 17+; HTTP `Range` | ~40–50% smaller; impractical in browser WASM (`libaom` excluded) | Server-side or cloud batch transcoding pipelines |

## Progressive MP4 Streaming vs. Static HLS on Shared Hosting

Shared hosting plans (Apache, LiteSpeed, or Nginx) do **not** run dedicated RTMP/WebRTC media servers—yet they support both progressive and adaptive HTTP streaming natively because both rely purely on standard static file serving.

### Option A: Progressive MP4 with `-movflags +faststart`

By default, FFmpeg writes an MP4's index table (the `moov` atom) at the **end** of the file after encoding finishes. Without `+faststart`, a browser `<video>` must download the entire file—or make extra round-trips to the end of the file—before showing the first frame.

Enabling `-movflags +faststart` relocates the `moov` atom to byte `0`:

```html
<video controls playsinline preload="metadata" poster="poster.jpg">
  <source src="/media/demo-1080p.mp4" type="video/mp4" />
</video>
```

1. The browser fetches the first few kilobytes (`moov` atom) and immediately learns duration, dimensions, and keyframe offsets.
2. As the user plays or scrubs, the browser sends HTTP `Range: bytes=...` requests, and the shared host replies with `206 Partial Content`.
3. For short clips under 30–60 seconds (or lower-bitrate ~2–4 Mbps encodes), progressive faststart MP4 is simple and dependency-free—whereas at ~8 Mbps (1 MB/sec) over multi-minute videos, static HLS prevents excessive pre-buffering waste.

### Option B: Static HLS Bundle (`.m3u8` + `.ts` Segments)

**HTTP Live Streaming (HLS)** splits the video into short, self-contained chunks (typically **4s, 6s, or 10s** MPEG-TS `.ts` files) indexed by a plain-text `playlist.m3u8` manifest:

```m3u8
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXT-X-PLAYLIST-TYPE:VOD
#EXTINF:6.000000,
seg_000.ts
#EXTINF:6.000000,
seg_001.ts
#EXT-X-ENDLIST
```

Why HLS shines on shared hosting:

- **Zero media server required:** Upload `playlist.m3u8` and `seg_*.ts` into a regular folder via FTP, SFTP, or file manager.
- **Bandwidth protection:** At ~1 MB/sec, if a visitor watches 12 seconds of a 5-minute (~300 MB) video and closes the tab, the server only transfers two 6-second chunks (~12 MB total) instead of buffering dozens of megabytes ahead.
- **Predictable seeking:** Because each segment starts on an **IDR keyframe** (`-g 60 -keyint_min 60 -sc_threshold 0 -hls_flags independent_segments`), jumping to any timestamp downloads only the target segment.

To play HLS across all desktop and mobile browsers, use native playback on Safari and `hls.js` everywhere else:

```html
<video id="stream-player" controls playsinline preload="metadata"></video>
<script src="https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js"></script>
<script>
  const video = document.getElementById('stream-player');
  const src = '/media/demo/playlist.m3u8';
  if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = src;
  } else if (window.Hls && window.Hls.isSupported()) {
    const hls = new window.Hls();
    hls.loadSource(src);
    hls.attachMedia(video);
  }
</script>
```

## Shared Hosting Server Configuration (Apache & Nginx)

Most shared hosts already serve `.mp4` properly, but older Apache setups sometimes miss HLS MIME types or accidentally enable `gzip` on binary media—which breaks HTTP `Range` seeking.

### Apache (`.htaccess`)

Place these rules in the folder hosting your videos or your site root `.htaccess`:

```apache
# Video & HLS MIME types
AddType video/mp4 .mp4
AddType video/webm .webm
AddType application/vnd.apple.mpegurl .m3u8
AddType video/mp2t .ts

# Never gzip already-compressed video or playlists (preserves byte-range requests)
<IfModule mod_env.c>
  SetEnvIfNoCase Request_URI "\.(mp4|webm|ts|m4s)$" no-gzip dont-vary
</IfModule>

# Cache immutable segments aggressively; keep playlists revalidated
<IfModule mod_headers.c>
  <FilesMatch "\.(mp4|webm|ts)$">
    Header set Cache-Control "public, max-age=2592000, immutable"
  </FilesMatch>
  <FilesMatch "\.m3u8$">
    Header set Cache-Control "public, max-age=60"
  </FilesMatch>
</IfModule>
```

### Nginx (`nginx.conf` / Site Block)

```nginx
location ~* \.(mp4|webm)$ {
  add_header Cache-Control "public, max-age=2592000, immutable";
  gzip off;
}

location ~* \.ts$ {
  types { video/mp2t ts; }
  add_header Cache-Control "public, max-age=2592000, immutable";
  gzip off;
}

location ~* \.m3u8$ {
  types { application/vnd.apple.mpegurl m3u8; }
  add_header Cache-Control "public, max-age=60";
}
```

## Choosing Options in the AI Studio Video Builder

Inside the [Video Builder](/ai-studio/video-builder), the **Advanced export options** toggle keeps the interface clean by default while letting you tailor each export:

1. **Default (`MP4 · H.264`, `Ultrafast`, `CRF 23`, `128k`, `Faststart ON`):** Best for YouTube, LinkedIn, and fast progressive playback on shared hosting. When clips are untrimmed matching MP4s without crossfades or audio overlays, it uses zero-loss **stream-copy** in seconds.
2. **Static Shared-Hosting Stream (`HLS · .zip`, `6s` segments, `Superfast`):** Outputs a ready-to-upload ZIP containing `playlist.m3u8`, `seg_000.ts...`, and a standalone `index.html` player using `hls.js`.
3. **High-Density WebM (`WebM · VP9`, `CRF 23` → VP9 `32`):** Produces smaller progressive files via `libvpx-vp9` + `libopus` when browser compatibility and bandwidth savings outweigh slower single-threaded WASM encoding.
4. **Tighter MP4 Compression (`Veryfast` + `Force re-encode`):** Use when you want smaller MP4 files or higher visual fidelity (`CRF 20`) even if your source clips would otherwise trigger stream-copy.

## Useful Links

- [FFmpeg Official Website](https://ffmpeg.org/) — Official home of the FFmpeg multimedia framework powering client and server transcoding.
- [FFmpeg Muxers & Codecs Documentation](https://ffmpeg.org/ffmpeg-formats.html) — Official reference for `-movflags +faststart`, `-f hls`, `hls_time`, and `libx264` / `libvpx-vp9` options.
- [MDN Web Docs — Web Video Codec Guide](https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Video_codecs) — Official browser compatibility matrix for H.264, VP9, HEVC, AV1, and container formats.
- [Apple HTTP Live Streaming (HLS) Authoring Specification](https://developer.apple.com/documentation/http-live-streaming) — Official specification for `.m3u8` VOD playlists, keyframe alignment, and segment durations.
- [hls.js on GitHub (video-dev/hls.js)](https://github.com/video-dev/hls.js) — Open-source JavaScript HLS client for Chrome, Firefox, and Edge using Media Source Extensions.
- [ffmpeg.wasm on GitHub (ffmpegwasm/ffmpeg.wasm)](https://github.com/ffmpegwasm/ffmpeg.wasm) — WebAssembly port of FFmpeg used by the browser-based Video Builder.
- [libvpx on GitHub (webmproject/libvpx)](https://github.com/webmproject/libvpx) — Official WebM VP8/VP9 video codec library repository.
