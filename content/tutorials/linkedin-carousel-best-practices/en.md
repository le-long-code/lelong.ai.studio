---
id: linkedin-carousel-best-practices
locale: en
slug: linkedin-carousel-best-practices
alternateSlug: bonnes-pratiques-carrousel-linkedin
title: LinkedIn PDF Carousel Best Practices & Publishing Playbook
description: >-
  Complete guide to publishing regular LinkedIn PDF carousels: slide dimensions
  (4:5 vs 1:1), swipe retention, 210-character hook copywriting, weekly content
  cadence, and using the AI Studio LinkedIn Slides PDF Builder.
category: Content & Publishing
readTime: 10 min read
updatedAt: December 2026
published: true
tags:
  - LinkedIn Carousels
  - PDF Slides
  - Publishing Cadence
  - AI Studio
---

## Why PDF Carousels Are Ideal for Regular LinkedIn Publishing

Document posts (multi-page PDFs rendered inline as swipeable carousels) consistently outperform external link posts on LinkedIn for three structural reasons:

- **Native feed dwell time**: Every swipe across slides keeps the reader inside the LinkedIn feed rather than bouncing them to an external browser tab.
- **High save & share intent**: Step-by-step frameworks, checklists, comparisons, and short code snippets give readers a tangible artifact worth bookmarking (`Save`) or sending to teammates.
- **Repeatable production**: Unlike bespoke illustrations or multi-hour video editing, a clean **5–10 slide PDF template** lets you turn weekly engineering notes, project decisions, or lessons learned into a finished post in 30–45 minutes.

You can build and export ready-to-upload carousels directly in your browser using the [LinkedIn Slides PDF Builder](/ai-studio/linkedin-slides) (or its French version at [/fr/ai-studio/linkedin-slides](/fr/ai-studio/linkedin-slides)).

---

## 1. Slide Dimensions, Aspect Ratios & PDF Specs

Choosing the right page geometry determines how much vertical real estate your post commands on mobile—where more than 60% of LinkedIn feed browsing happens.

| Format | Pixel / Point Size | Best Use Case | Feed Presence |
| :--- | :--- | :--- | :--- |
| **4:5 Portrait** (Recommended) | `1080 × 1350 px` (`540 × 675 pt`) | Weekly frameworks, lists, lessons, comparisons | Tallest mobile card without clipping |
| **1:1 Square** | `1080 × 1080 px` (`540 × 540 pt`) | Compact checklists and balanced two-column grids | Medium height, clean on desktop & mobile |
| **16:9 Landscape** | `1920 × 1080 px` (`720 × 405 pt`) | Wide architecture schematics or longer code blocks | Shortest vertical footprint in feed |

### Technical Export Rules LinkedIn Expects

1. **File format & limits**: Export a standard multi-page **PDF** (`application/pdf`), keeping total file size well below LinkedIn’s **100 MB** limit and slide count far below the **300-page** ceiling (sweet spot: **5–12 slides**).
2. **Consistent page size**: Every page in the PDF must share the exact same `/MediaBox` dimensions (`540 × 675 pt` for `4:5`) so slides never jump or zoom erratically while swiping.
3. **Searchable text & SEO document title**: LinkedIn indexes the document title you enter on upload as well as readable text inside the PDF. The AI Studio builder embeds an invisible searchable text layer (`3 Tr`) on every exported page while keeping crisp layout rendering.
4. **Safe margins**: Leave generous outer padding around all four edges (`~7–8%` of width) so LinkedIn’s overlay arrows and page counter pill never cover your text.

---

## 2. Anatomy of a High-Retention Carousel (6–10 Slides)

Treat every carousel as a single focused story rather than a dumped blog article:

1. **Slide 1 — The Cover Hook (≤ 10 words)**
   - Promise one concrete outcome or answer one specific pain point.
   - Pair a bold headline with a short 1-line subtitle and an explicit `Swipe →` visual cue.
   - Avoid vague titles like *"Thoughts on AI"*; use specific framing like *"How to Ship Weekly LinkedIn PDF Carousels in 45 Minutes"*.
2. **Slide 2 — Context or Tension**
   - State why the old approach breaks or wastes time (`Metric` or `Comparison` layout works well here).
3. **Slides 3 to N-1 — One Idea Per Slide (30–50 words max)**
   - Alternate layouts (`Numbered Steps`, `Key Takeaways`, `Code / Pattern`, `Metric Proof`) so every swipe feels fresh.
   - Limit lists to **3–4 bullets** per slide; if an explanation needs 80 words, split it across two slides.
   - Use high WCAG contrast (dark ink on warm off-white or crisp white on deep slate) so text remains legible on dimmed smartphone screens.
4. **Final Slide — Summary & Discussion Prompt**
   - Summarize the core takeaway in 3 short points.
   - End with **one specific question** that invites peers to share their own workflow in the comments.
   - Include your name and LinkedIn handle cleanly in the footer so screenshots or reposts stay attributed.

---

## 3. Writing the Companion LinkedIn Post (The 210-Character Fold)

Even the best PDF carousel underperforms if the text post above it fails to earn the click or swipe.

### Master the `...see more` Fold

On desktop and mobile, LinkedIn truncates document post captions after roughly **210 characters** (about 2–3 short lines) behind a `...see more` toggle:

```text
[Line 1: Concrete claim, tension, or number — ~70 chars]
[Blank line]
[Line 2: Who this carousel helps + what is inside — ~110 chars]
...see more
```

- **Do not waste Line 1 on greetings** (*"Happy Monday everyone! I'm excited to share..."*). Start immediately with the problem or insight.
- **Keep outbound links out of the main post body**: Posts with `https://` links in the primary caption tend to lose organic distribution because platforms prefer keeping users on-feed. Place reference URLs in the **first comment** or invite readers to check your profile featured link.
- **Use scannable whitespace**: Keep paragraphs to 1–2 lines, use numbered takeaways in the expanded caption, and finish with **3–5 relevant hashtags** (`#SoftwareEngineering`, `#AIArchitecture`, `#NextJS`) rather than 15 noisy tags.

---

## 4. Building a Sustainable Weekly Publishing Rhythm

Publishing regularly beats publishing viral once a quarter. Use a repeatable 4-pillar rotation so you never stare at a blank screen:

| Week Pillar | Carousel Structure | Example Topic |
| :--- | :--- | :--- |
| **Week 1 · Architecture Breakdown** | Cover → Problem → 3-Step Flow → Code/Pattern → CTA | Separating pure TypeScript logic from browser storage |
| **Week 2 · Lessons From Production** | Cover → 5 Numbered Lessons → Closing Question | What broke during headless Chromium verification |
| **Week 3 · Myth vs. Reality** | Cover → 2 Comparisons → Metric Proof → CTA | Why external links hurt reach vs. PDF carousels |
| **Week 4 · Micro-Case Study** | Cover → Metric → Before/After → Takeaway CTA | Shipping a bilingual feature in 4 vertical sprints |

### A 45-Minute Weekly Production Loop

1. **Capture during the week (5 min)**: Whenever you solve a tricky bug, write an ADR, or coach a workshop team, drop 4 bullet points into a draft deck inside the builder.
2. **Draft & lint (20 min)**: Pick a starter template in [LinkedIn Slides PDF Builder](/ai-studio/linkedin-slides), fill 5–8 slides, and check the built-in **LinkedIn Readability Check** to trim any slide exceeding 55 words or 12-word headlines.
3. **Rehearse or record in Player Mode (5 min)**: Open **Window Player**, **Floating** preview (to keep editing while watching live), or **Full Screen** with the **2s / 3s / 5s / 8s auto-play timer** and **Clean mode (`H`)** to verify reading rhythm or record a clean carousel teaser video.
4. **Hook & companion post (10 min)**: Open the **Post & Hook** tab, test your opening 210 characters in the live fold preview, and prepare your first-comment resource link.
5. **Export, verify & publish (5 min)**: Click **Download LinkedIn PDF**, inspect the generated pages in your PDF viewer, upload via LinkedIn’s **Add a document (`+`)** button, give it an explicit document title, publish, and immediately post your first comment.

---

## 5. Pre-Publish Quality Checklist

- [ ] **4:5 portrait ratio** selected for maximum mobile feed footprint (`1080 × 1350`).
- [ ] **Slide 1 cover headline** is ≤ 10 words and communicates a clear benefit.
- [ ] **Every body slide** stays under ~45–55 words with clean visual margins.
- [ ] **High contrast** maintained across backgrounds, cards, and code blocks.
- [ ] **210-character hook** creates curiosity before `...see more`.
- [ ] **Zero external URLs** inside the main post caption (moved to first comment).
- [ ] **Clear closing question** on the final slide and at the end of the post caption.

---

## Useful Links

Official LinkedIn publishing documentation, PDF specifications, and tools referenced in this guide:

| Category | Resource | Link |
| :--- | :--- | :--- |
| Live Application | LinkedIn Slides PDF Builder (this site) | [/ai-studio/linkedin-slides](/ai-studio/linkedin-slides) |
| Official Documentation | LinkedIn Help — Share Documents on LinkedIn | [linkedin.com/help — Document Posts](https://www.linkedin.com/help/linkedin/answer/a564134) |
| Official Documentation | LinkedIn Marketing — Document Ads & Carousel Specs | [business.linkedin.com — Document Specs](https://business.linkedin.com/marketing-solutions/ads/linkedin-document-ads) |
| Official Website | LinkedIn Official Platform | [linkedin.com](https://www.linkedin.com/) |
| Official Specification | PDF 1.4 / ISO 32000-1 Portable Document Format | [pdfa.org — PDF Standard Reference](https://pdfa.org/resource/iso-32000-1/) |
| Official Documentation | MDN Web Docs — Canvas API | [developer.mozilla.org — Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) |
| GitHub Repository | Next.js (`vercel/next.js`) | [github.com/vercel/next.js](https://github.com/vercel/next.js) |
| GitHub Profile | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |
