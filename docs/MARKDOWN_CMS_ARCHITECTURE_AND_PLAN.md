# Markdown CMS Architecture & Agile Implementation Plan

This document specifies the architecture, data contracts, security guardrails, browser-first draft workflow, export/import format, and agile sprint plan for introducing a **bilingual (EN/FR) Markdown CMS** into this Next.js 15+ App Router codebase—designed specifically for ephemeral free-tier hosting (Cloud Run / preview containers) and committing changes via **Google AI Studio**.

---

## 1. Architectural Overview & Core Decisions

### Why Browser-First Drafts + Git-Tracked Markdown?
- **Immune to free-tier server resets:** Cloud Run and free-tier preview containers can recycle, scale to zero, or balance across fresh instances at any time. Storing unsaved edits in server memory or `/tmp` risks silent data loss. Persisting drafts in **`IndexedDB`** (with `localStorage` metadata flags) guarantees edits survive server restarts, deployments, and browser refreshes.
- **Zero unauthenticated write surface:** The production/preview server stays strictly read-only (`GET` only for baseline content snapshots). No `POST /api/save` endpoints or server session auth are required just to draft edits.
- **Zero database cost:** Committed content lives directly in version-controlled `content/**/*.md` files inside the repository, preserving static/SSR performance, TypeScript validation, and `npm test` verification.
- **Single-file AI Studio commits + Preview Import:** Exporting a deterministic **`cms-bundle.json`** diff bundle lets you either:
  1. Upload one plain-text file directly to **Google AI Studio** to commit changes into `content/`, **or**
  2. Drop the same file into `/cms` (**Preview Import**) on any browser or preview URL to inspect changes live before committing.

---

## 2. Template Taxonomy (What Should & Should Not Be Markdown)

Not every page in this codebase is linear prose. Applying the right tier per template prevents fragile custom syntax hacks:

| Tier | Page / Component Scope | Content Model | Rationale |
| :--- | :--- | :--- | :--- |
| **1. Pure Markdown Pages** | Future tutorials, engineering articles, legal pages (`LegalPageView.tsx`) | YAML frontmatter + Markdown body | Maps 1:1 to headings, lists, tables, callouts, and `CopyCodeBlock` fenced code blocks. |
| **2. Hybrid Case Studies** | Project pages (`ProjectCaseStudyView.tsx`, `lib/portfolio.ts`) | Structured YAML frontmatter + Markdown narrative | Frontmatter holds `metrics`, `decisions`, `stack`, `category`, `diagramId`, and `thumbnail`; Markdown holds `overview` and `problem` narratives while preserving `AnimatedProjectDiagram` and `theme-accents.ts`. |
| **3. Section Copy Overrides** | Home editorial slots (`HomePageView.tsx` hero/about/experience intros) | Lightweight `page-section` `.md` snippets | Allows editing headlines, bios, and intro copy without trying to express interactive widgets (`ProjectsGrid`, `ContactForm`, `TopicIntentLinks`) in Markdown. |
| **4. Keep Schema / Code-Driven** | ATS & Print CVs (`CvPageView.tsx`, `CompactCvPageView.tsx`, `TwoColCvPageView.tsx`) and bespoke multi-widget playbooks (`AiStudioGuideView.tsx`, `GmailSmtpTutorialView.tsx`) | Dedicated TypeScript schemas (`lib/cv.ts`, `lib/ai-studio-guide.ts`) | Strict A4 print pagination, nested client-mission rows, 3-column matrices, and sticky spec sidebars break easily under free-form Markdown. |

---

## 3. Repository Content Layout & Bilingual Contracts

### Directory Structure

```text
content/
  tutorials/
    <slug>/
      en.md
      fr.md
  projects/
    <slug>/
      en.md
      fr.md
  legal/
    privacy-policy/
      en.md          # slug: privacy
      fr.md          # slug: confidentialite
    legal-notice/
      en.md          # slug: legal-notice
      fr.md          # slug: mentions-legales
  pages/
    home/
      en/
        01-hero.md
        02-skills-intro.md
        03-experience-intro.md
        04-contact-intro.md
      fr/
        01-hero.md
        02-skills-intro.md
        03-experience-intro.md
        04-contact-intro.md
```

### Frontmatter Schemas

#### Standard Tutorial / Article (`content/tutorials/<slug>/<locale>.md`)
```markdown
---
id: edge-caching-nextjs
locale: en
slug: edge-caching-nextjs
alternateSlug: cache-edge-nextjs
title: Edge Caching Patterns in Next.js 15
description: Practical cache headers, ISR revalidation, and stale-while-revalidate patterns.
category: Architecture
readTime: 6 min read
updatedAt: 2026-12
published: true
tags:
  - Next.js
  - Caching
---

## Why Edge Caching Matters
...
```

#### Hybrid Project Case Study (`content/projects/<slug>/<locale>.md`)
```markdown
---
id: vision-quality-inspector
locale: en
slug: vision-quality-inspector
alternateSlug: inspecteur-qualite-vision
title: Vision Quality Inspector
subtitle: Real-time defect detection pipeline
category: ai-vision
year: "2026"
role: Lead AI Engineer
clientOrContext: Industrial Manufacturing
thumbnail: /images/projects/vision-inspector.jpg
thumbnailAlt: Automated camera inspection workstation
sceneSetting: indoor
diagramId: vision-quality-inspector
stack:
  - Next.js
  - PyTorch
  - ONNX Runtime
metrics:
  - label: Inspection Latency
    value: "< 45 ms"
  - label: False Reject Rate
    value: "-62%"
decisions:
  - title: Quantized ONNX Edge Inference
    rationale: Avoided cloud round-trip latency on factory LANs.
---

## Overview
...

## Problem Statement
...
```

### Bilingual Parity Rules (`lib/i18n.ts` + `npm test`)
- Every document **must** define `id`, `locale` (`en` | `fr`), `slug`, and `alternateSlug`.
- Unit tests in `lib/content-loader.test.ts` enforce that:
  1. Every `en.md` has a matching `fr.md` under the same `id` folder.
  2. `en.alternateSlug === fr.slug` and `fr.alternateSlug === en.slug`.
  3. Slugs match `^[a-z0-9]+(?:-[a-z0-9]+)*$` (URL-safe, lowercase kebab-case).
  4. `app/sitemap.ts` and `getAlternateLocalePath()` automatically pick up published Markdown routes.

---

## 4. Storage, Draft Preview & Export/Import Architecture

### Layer 1: Read-Only Server Baseline
- **`lib/content-loader.ts`** (Server-only): Reads `content/**/*.md` via Node `fs`, parses YAML frontmatter + body with `gray-matter`, validates required fields, and returns typed objects to Server Components (`app/**/page.tsx`).
- **`GET /api/cms/snapshot`** (Read-only, gated when CMS is disabled): Returns a JSON map of all committed `content/**/*.md` files plus a deterministic `baseSnapshotHash` (SHA-256).

### Layer 2: Browser Draft Persistence (`IndexedDB`)
- Client store (`lib/cms-draft-store.ts`) persists:
  - `drafts`: Map of `path -> { content: string; deleted?: boolean; updatedAt: string }`
  - `baseSnapshotHash`: Hash of the committed baseline when editing started
  - `previewEnabled`: Boolean controlling live draft overlay on public routes
- **Why `IndexedDB` over `localStorage`:** Supports larger multi-page editing sessions cleanly without `localStorage`'s ~5 MB synchronous limit.

### Layer 3: Live Draft Preview Overlay
- Keep Server Components (`app/**/page.tsx`, `components/*View.tsx`) as the default rendering path for all normal visitors (zero client bundle overhead when `previewEnabled` is off).
- Wrap Markdown-backed views in a lightweight client leaf wrapper (`CmsMarkdownPreviewSlot`) that stays inert unless `previewEnabled === true` in browser storage—when active, it renders the browser draft from `IndexedDB` using `react-markdown` + `remark-gfm` so you can verify dark/light mode and `390px` mobile layout before exporting.

### Layer 4: Canonical Export Format (`cms-bundle.json`)
Primary download format for both **Google AI Studio commits** and **Preview Import**:

```json
{
  "schemaVersion": 1,
  "exportedAt": "2026-12-09T20:30:00.000Z",
  "baseSnapshotHash": "9f86d081884c7d65",
  "changes": [
    {
      "action": "upsert",
      "path": "content/tutorials/edge-caching-nextjs/en.md",
      "content": "---\nid: edge-caching-nextjs\n...\n---\n\n## Why Edge Caching Matters\n..."
    },
    {
      "action": "delete",
      "path": "content/tutorials/deprecated-note/fr.md"
    }
  ]
}
```

- **Secondary Backup Export (`.zip`):** Client-side ZIP archive generated via `fflate` containing the `content/` folder tree for local Git extraction or archival.
- **Image Assets Rule:** Store images under `public/images/` and reference them by path in frontmatter rather than embedding base64 binaries inside `cms-bundle.json`.

### Layer 5: Preview Import Workflow (`/cms`)
1. Drop or select a `cms-bundle.json` file (or `.md` file) in `/cms`.
2. Pure validator (`lib/cms-bundle.ts`) checks:
   - `schemaVersion === 1`
   - Every `path` matches `^content\/[a-z0-9/_-]+\.md$` (blocks `..`, absolute paths, or writes outside `content/`)
   - Frontmatter parses cleanly and flags missing EN/FR pairs
3. UI displays a diff summary (*"X modified, Y created, Z deleted"*).
4. Clicking **"Load for Preview"** writes changes into `IndexedDB` and activates Draft Preview Mode across the site.

---

## 5. Security, SEO & Invariant Guardrails

1. **Hide `/cms` from Search & Normal Visitors:**
   - Export `metadata = { robots: { index: false, follow: false } }` on `/cms` (and omit `/cms` from `app/sitemap.ts`).
   - Optionally gate `/cms` and `GET /api/cms/snapshot` behind `ENABLE_CMS=true` (documented in `.env.example`) so the editorial UI is disabled in public production unless explicitly enabled.
2. **Safe Markdown Rendering (XSS Prevention):**
   - Render Markdown strictly via `react-markdown` + `remark-gfm` with raw HTML disabled (never `dangerouslySetInnerHTML`).
   - Validate external links and image URLs in frontmatter (`https://` or relative `/images/...` only; reject `javascript:` URIs).
3. **Path Traversal Protection:**
   - Reject any bundle path containing `..`, backslashes, uppercase/special characters outside `[a-z0-9/_-]`, or non-`.md` extensions.
4. **Repository Invariants (`AGENTS.md`):**
   - Pure parsing, validation, and bundle diffing remain in `lib/*.ts` with `node:test` coverage (`lib/*.test.ts`).
   - Zero `NEXT_PUBLIC_` secrets; `.env.example` stays synchronized with any new env flag.

---

## 6. Agile Implementation Plan (Vertical Sprints)

Each sprint delivers one verifiable vertical slice matching `AGENTS.md` checklists (**Architect**, **Frontend & A11y**, **Security**, **QA**).

### Sprint 1 — Core Markdown Contracts, Loader & Bundle Validator (`lib/`)
- **Goal:** Establish pure-TypeScript content loading, frontmatter validation, and bundle export/import logic before touching UI routes.
- **Deliverables:**
  - Install `gray-matter`, `react-markdown`, `remark-gfm`, `fflate` (single batched install).
  - `lib/cms-schema.ts`: Frontmatter schemas for `tutorial`, `legal`, `project`, and `page-section`, plus slug & URL validators.
  - `lib/content-loader.ts`: Server-only reader for `content/**/*.md` with EN/FR parity checks.
  - `lib/cms-bundle.ts`: Pure serializer, diff builder, and strict validator for `cms-bundle.json` (path safety + schema checks).
  - Unit tests: `lib/cms-schema.test.ts`, `lib/cms-bundle.test.ts`, `lib/content-loader.test.ts`.
- **Exit Gate:** `npm test` and `npm run typecheck` green; path traversal and broken EN/FR slug tests pass.

### Sprint 2 — First Vertical Page Slice: Markdown Tutorials & Legal Pages
- **Goal:** Prove end-to-end rendering of `content/` Markdown pages on real bilingual routes without breaking existing bespoke playbooks.
- **Deliverables:**
  - Migrate legal pages (`/privacy` ↔ `/confidentialite`, `/legal-notice` ↔ `/mentions-legales`) and add a generic Markdown tutorial template (`components/MarkdownTutorialView.tsx`) alongside existing custom views (`AiStudioGuideView`, `GmailSmtpTutorialView`).
  - Wire `CopyCodeBlock` as the custom renderer for fenced code blocks inside `MarkdownRenderer.tsx`.
  - Integrate Markdown-backed tutorial slugs into `app/tutorials/page.tsx`, `app/tutoriels/page.tsx`, `app/sitemap.ts`, and `lib/i18n.ts`.
- **Exit Gate:** `npm run verify` green; EN/FR switching, dark/light theme, and `390px` mobile layout verified in browser.

### Sprint 3 — Hybrid Case Studies & Home Section Copy Overrides
- **Goal:** Enable Markdown editing for project narratives and Home editorial copy without losing interactive components.
- **Deliverables:**
  - Migrate project case studies (`content/projects/<slug>/{en,fr}.md`) using hybrid frontmatter (`metrics`, `decisions`, `stack`, `diagramId`, `category`) + Markdown body, preserving `AnimatedProjectDiagram` and `lib/theme-accents.ts`.
  - Add `content/pages/home/{en,fr}/*.md` section overrides for Hero, Skills intro, Experience intro, and Contact intro while keeping `ProjectsGrid` and `ContactForm` intact.
  - Verify `lib/portfolio.test.ts` and `lib/theme-accents.test.ts` remain green.
- **Exit Gate:** `npm run verify` green; all project case studies and home sections render identically to baseline.

### Sprint 4 — `/cms` Browser Editor & `IndexedDB` Draft Store
- **Goal:** Build the browser-persistent editorial workspace immune to server resets.
- **Deliverables:**
  - Read-only `GET /api/cms/snapshot` endpoint (returning committed files + `baseSnapshotHash`).
  - `lib/cms-draft-store.ts` (`IndexedDB` wrapper for drafts + preview toggle + dirty-file diffing).
  - `/cms` route (`robots: noindex, nofollow`, excluded from `sitemap.ts`) with:
    - Tree filter by template type (`Tutorials`, `Projects`, `Legal`, `Home Sections`) and locale (`EN` / `FR`)
    - Structured frontmatter form + split-pane Markdown editor + live preview pane
    - Unsaved-changes badge and per-file "Reset to committed baseline" action
- **Exit Gate:** Edits survive a full page reload and server restart (`restart_dev_server`); `npm run verify` green.

### Sprint 5 — Live Site Draft Overlay, `cms-bundle.json` Export, Preview Import & `.zip` Backup
- **Goal:** Close the loop from browser draft → live site preview → export → Google AI Studio commit (and Preview Import).
- **Deliverables:**
  - `CmsPreviewProvider` + `CmsPreviewBanner` (visible only when Draft Preview Mode is active, with one-click exit).
  - **"Export AI Studio Bundle (`cms-bundle.json`)"** button (diff-only or full snapshot).
  - **"Download Backup (`.zip`)"** button using `fflate` for local Git backup.
  - **"Import & Preview Bundle"** dropzone in `/cms` with validation report, diff summary, and one-click load into `IndexedDB`.
  - Document env flag (`ENABLE_CMS=false` default / `.env.example` update if gated) and add end-to-end Playwright verification.
- **Exit Gate:** Full `npm run verify` green; verified round-trip: edit in `/cms` → export `cms-bundle.json` → clear drafts → Preview Import `cms-bundle.json` → verify live EN/FR page reflects changes on desktop (`1440px`) and mobile (`390px`).

---

## 7. Google AI Studio Commit & Sprint Prompt Templates

### Template A — Applying an Exported `cms-bundle.json` in Google AI Studio
Attach your downloaded `cms-bundle.json` in Google AI Studio and paste:

```markdown
Apply the attached `cms-bundle.json` updates to `content/`:
1. Process every `upsert` and `delete` entry under `content/`.
2. Verify all paths stay inside `content/` and preserve EN/FR slug parity (`alternateSlug`).
3. Run `npm run verify` (`test`, `typecheck`, `lint`, `build`) to confirm zero regressions.
```

### Template B — Executing One Implementation Sprint (e.g., Sprint 1)
```markdown
### Sprint Goal
Implement Sprint 1 of `docs/MARKDOWN_CMS_ARCHITECTURE_AND_PLAN.md` (core CMS schema, `content/` loader, `cms-bundle.json` serializer/validator, and `node:test` suites).

### Team Role Checklists
- **Architect**: Keep all pure parsing, validation, and bundle diffing in `lib/` matching `AGENTS.md`.
- **Security**: Enforce strict `^content\/[a-z0-9/_-]+\.md$` path allowlisting and safe URL checks in `lib/cms-bundle.ts`.
- **QA**: Add comprehensive `node:test` suites (`lib/cms-schema.test.ts`, `lib/cms-bundle.test.ts`, `lib/content-loader.test.ts`) and run `npm run verify`.

### Non-Goals
Do not modify existing UI components or migrate routes yet—this sprint only establishes and tests the `lib/` foundation.
```
