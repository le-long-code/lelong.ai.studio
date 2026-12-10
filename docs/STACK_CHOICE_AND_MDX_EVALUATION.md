# Stack Architecture & Content Engine Decision Record (Markdown vs. MDX)

This document captures the full technology stack rationale for this bilingual (**English / French**) portfolio, technical documentation hub, and browser-first CMS—including the formal **Architecture Decision Record (ADR)** explaining why the project uses **validated YAML frontmatter + pure Markdown (`react-markdown`)** instead of **MDX**.

---

## 1. System Context & Architectural Constraints

This application is designed to run smoothly both in local development and on **ephemeral, free-tier serverless containers** (Google Cloud Run and Google AI Studio preview environments). Four core constraints shape every dependency and rendering decision:

1. **Zero Database & Zero Container State Cost**
   - Committed content lives directly in Git under `content/**/*.md` and typed TypeScript modules in `lib/`.
   - Active editorial drafts live strictly in the author's browser (`IndexedDB`) rather than server memory, `/tmp`, or a paid database—preventing silent data loss when serverless containers scale to zero or recycle.
2. **Read-Only Public Surface**
   - The server exposes no unauthenticated content-write endpoints (`GET /api/cms/snapshot` is strictly read-only and can be disabled entirely via `ENABLE_CMS=false`).
   - Editorial changes are exported as deterministic `cms-bundle.json` diff files or `.zip` archives and committed to Git.
3. **Bilingual Parity (`en` / `fr`) & SEO Hygiene**
   - Every content route maintains synchronized English/French URLs, translated slugs (`alternateSlug`), `hreflang` metadata, canonical URLs, and XML sitemap entries.
4. **Strict Security & Verification Gates**
   - All parsing, schema validation, URL sanitization, and bundle diffing live in pure `lib/*.ts` modules covered by `node:test` suites (`npm test`) and verified end-to-end by `npm run verify`.

---

## 2. Full Stack Inventory & Rationale

| Layer | Chosen Technology | Role in This Codebase | Why This Choice Fits the Scope |
| :--- | :--- | :--- | :--- |
| **Framework & Routing** | **Next.js 15+ (App Router)**, **React 19** | Server Components (`app/**/page.tsx`, `components/views/*`), Route Handlers (`/api/contact`, `/api/cms/snapshot`), `sitemap.ts`, `robots.ts` | Server Components keep normal visitor page loads fast with zero client Markdown/CMS overhead; dynamic preview overlays mount only as leaf `'use client'` boundaries when active. |
| **Language** | **TypeScript 5 (`strict: true`)** | End-to-end typed frontmatter, i18n dictionaries, portfolio models, and API contracts | Catches bilingual slug mismatches, missing fields, and invalid route params at compile time (`tsc --noEmit`). |
| **Styling & Typography** | **Tailwind CSS v4**, `@tailwindcss/typography` | Utility styling, dark/light tokens, domain accent hairlines (`lib/theme-accents.ts`), editorial prose spacing | Zero runtime CSS-in-JS cost; predictable print CSS (`@media print`) for CV routes; clean responsive behavior down to `390px` mobile viewports. |
| **Motion & Icons** | **`motion` (`motion/react`)**, **`lucide-react`** | Subtle scroll/section reveals (`MotionReveal.tsx`), animated SVG architecture diagrams (`AnimatedProjectDiagram.tsx`), UI iconography | Standardized icon tree-shaking (no ad-hoc inline SVGs for UI icons) and reduced-motion-aware SVG topology animations. |
| **Markdown Parsing & Validation** | **`yaml`**, **`gray-matter`**, **`lib/cms-schema.ts`** | Safe frontmatter parsing (`parseMarkdownSafe`), strict schema validation (`validateFrontmatter`), deterministic serialization (`serializeCmsDocument`), heading extraction (`extractMarkdownHeadings`) | Rejects executable frontmatter engines (`---js`, `---javascript`, `---coffee`), enforces kebab-case slugs, validates URLs (`https://`, `/...`, `mailto:`), and keeps client/server parsing identical. |
| **Markdown Rendering** | **`react-markdown`**, **`remark-gfm`** | `components/MarkdownRenderer.tsx` (used in both SSR pages and `/cms` live preview) | Pure React AST rendering without `dangerouslySetInnerHTML`, safe URL transformation (`sanitizeMarkdownHref`), GFM tables/lists, and custom React overrides (`pre` → `CopyCodeBlock`). |
| **Browser Draft Store & Packaging** | **Browser `IndexedDB`**, **`fflate`** | `lib/cms-draft-store.ts`, `lib/cms-bundle.ts`, `lib/cms-zip.ts`, `/cms` workspace | `IndexedDB` handles large multi-file drafts cleanly without `localStorage`'s ~5 MB synchronous limit; `fflate` creates lightweight client-side `.zip` backups. |
| **Transactional Email** | **`nodemailer`** | `lib/smtp.ts`, `lib/mailer.ts`, `/api/contact` | Server-only Gmail SMTP transport with CRLF header injection guards, HTML escaping, and rate limiting (`lib/rate-limit.ts`). |
| **Testing & QA** | **`node:test` + `tsx`**, **ESLint** | `lib/*.test.ts`, `npm run verify` | Zero heavy test-runner boilerplate; fast invariant checks for i18n parity, env secrets, path traversal safety, and bundle round-trips. |

---

## 3. Content Architecture: The 4-Tier Template Taxonomy

Rather than forcing every page into one uniform format, the codebase separates content into four intentional tiers (see also `docs/MARKDOWN_CMS_ARCHITECTURE_AND_PLAN.md`):

1. **Pure Markdown Documents (`content/tutorials/`, `content/legal/`)**
   - Linear technical guides and legal notices (`MarkdownTutorialView`, `LegalPageView`).
   - Rendered directly via `MarkdownRenderer` with automatic table-of-contents extraction (`extractMarkdownHeadings`) and interactive `CopyCodeBlock` code fences.
2. **Hybrid Case Studies (`content/projects/`)**
   - Structured YAML frontmatter holds typed UI data (`metrics`, `decisions`, `stack`, `architecture`, `category`, `diagramId`, `thumbnail`, `sceneSetting`), while the Markdown body holds long-form engineering narrative.
   - Preserves rich React components (`AnimatedProjectDiagram`, `CaseStudyMediaViewer`, `theme-accents.ts` hues) without embedding JSX tags inside prose.
3. **Editorial Section Copy Overrides (`content/pages/home/`)**
   - Lightweight `page-section` Markdown files allow editing Home headlines, intros, and CTA copy while keeping interactive widgets (`ProjectsGrid`, `SkillsSection`, `ExperienceSection`, `ContactForm`) firmly in TypeScript/React.
4. **Schema-Driven Specialist Views (`lib/cv.ts`, `lib/ai-studio-guide.ts`)**
   - ATS/Print CVs (`/cv`, `/cv-1page`, `/cv-1p2c`) and bespoke multi-widget playbooks remain code-driven because strict A4 pagination, multi-column grids, and sticky sidebars are fragile in free-form prose.

---

## 4. Architecture Decision Record (ADR): Pure Markdown vs. MDX

- **Status:** Accepted
- **Decision:** Use **standard Markdown (`.md`) + strict YAML frontmatter + `react-markdown` component overrides**, and **do not adopt MDX** for the current CMS scope.

### Comparison Matrix

| Criterion | Pure Markdown (`react-markdown` + YAML) — **Chosen** | Compile-Time MDX (`@next/mdx`) | Runtime MDX (`@mdx-js/mdx` / `next-mdx-remote`) |
| :--- | :--- | :--- | :--- |
| **In-browser `/cms` split-pane preview** | Instantaneous, lightweight, zero compilation step | **Incompatible** (cannot compile `IndexedDB` drafts at runtime) | Heavy client compiler bundle; keystroke syntax errors break JSX evaluation |
| **Live site draft overlay (`CmsLiveOverlays`)** | Seamless: swaps SSR body with `IndexedDB` string via `MarkdownRenderer` | **Impossible** without server rebuilds | Requires evaluating compiled JS strings in browser |
| **Bundle import security (`cms-bundle.json`)** | Pure data only; `sanitizeMarkdownHref` + no raw HTML | N/A (repo-only) | High risk: imported bundles become executable JS/JSX expressions unless heavily sandboxed |
| **Interactive components in articles** | Handled via `react-markdown` overrides (`CopyCodeBlock`) + structured frontmatter (`diagramId`, `metrics`) | Arbitrary inline JSX | Arbitrary inline JSX |
| **Bilingual parity & static analysis** | Deterministic regex/line parsing (`extractMarkdownHeadings`) works cleanly on raw `.md` | Harder to parse reliably when headings live inside JSX components | Harder to parse reliably when headings live inside JSX expressions |
| **Content portability** | 100% standard CommonMark + GFM `.md` files | Coupled to React JSX imports/components | Coupled to project-specific JSX component scope |

### Detailed Rationale Against MDX in This Scope

#### 1. Browser-First Drafts & Live Overlay Compatibility
The defining feature of this project's CMS (`components/cms/CmsWorkspace.tsx` and `components/cms/CmsLiveOverlays.tsx`) is that drafts are edited in the browser, saved to `IndexedDB`, and immediately previewed across live routes (`/`, `/projects/[slug]`, `/tutorials/[slug]`) **without touching disk or triggering a Next.js rebuild**.
- **Build-time MDX (`@next/mdx`)** treats content files as build-time ES modules. It cannot render drafts stored in `IndexedDB` or uploaded via `cms-bundle.json` Preview Import.
- **Runtime MDX** would force the browser to ship an MDX-to-JS compiler/evaluator and re-compile JSX on every editor keystroke. An unclosed tag like `<Diagram` while typing would throw a compilation error in the preview pane unless wrapped in complex error boundaries and debounced compilers.

#### 2. Security Boundary & Non-Executable Content Model
`lib/cms-schema.ts` intentionally enforces a strict **data-only** content boundary:
- `parseMarkdownSafe()` explicitly blocks executable frontmatter languages (`---js`, `---javascript`, `---coffee`).
- `MarkdownRenderer.tsx` avoids `dangerouslySetInnerHTML` and routes every link through `sanitizeMarkdownHref()` (`https://`, `/...`, `#...`, `mailto:` only).
- `lib/cms-bundle.ts` allows importing `cms-bundle.json` patches from disk or external sources into Preview Mode.

Introducing MDX transforms content files from **passive text** into **executable JavaScript/JSX** (typically evaluated via `new Function(...)` in runtime MDX pipelines). That expands the XSS / code-injection surface if an untrusted `.md`/`.mdx` bundle is imported into Preview Mode, and conflicts with the repository's defense-in-depth posture.

#### 3. No Unmet UI Need for Inline JSX
Every rich visual or interactive element currently needed by the site is already solved cleanly without MDX:
- **Interactive code snippets** → `MarkdownRenderer.tsx` intercepts `<pre>` blocks and renders `CopyCodeBlock.tsx` with language labels and copy-to-clipboard state.
- **Animated SVG architecture schematics** → Case study frontmatter specifies `diagramId`, and `ProjectCaseStudyContent.tsx` renders `AnimatedProjectDiagram.tsx`.
- **KPI grids, architecture bullets, and decision logs** → Defined as validated arrays (`metrics`, `architecture`, `decisions`) in `CmsProjectFrontmatter` and edited via structured inputs in `CmsFrontmatterForm.tsx`.

#### 4. Clean Bilingual Tooling & TOC Extraction
`MarkdownTutorialContent.tsx` builds the sticky *"On this page"* navigation via `extractMarkdownHeadings(body)` in `lib/cms-schema.ts`, generating deterministic slug IDs (`slugifyHeading`) that match `MarkdownRenderer.tsx`. Because documents are pure Markdown (with fenced-code awareness), heading extraction runs in microseconds in both Node (`lib/*.test.ts`) and browser components without spinning up a full JSX/MDX AST pipeline.

---

## 5. Extension Strategy: Adding Rich Embeds Without MDX

If future tutorials or case studies need richer inline blocks (such as custom warning callouts, multi-tab code blocks, or inline architecture diagrams), extend the existing `react-markdown` pipeline rather than jumping to MDX:

1. **Tier 1 — Extend Frontmatter + Page Template (Best for page-level widgets)**
   - Add an optional validated field to `lib/cms-schema.ts` and render the component in `ProjectCaseStudyContent.tsx` or `MarkdownTutorialContent.tsx`.
2. **Tier 2 — Fenced Block Conventions or `remark-directive` (Best for mid-prose embeds)**
   - Map a specific fenced block language (for example, ```` ```diagram ```` or ```` ```callout ````) inside `MarkdownRenderer.tsx`'s `pre` / `code` component override—or add `remark-directive` (`:::callout{type="tip"}`)—and dispatch to a **strictly allowlisted** React component.
   - **Advantage over MDX:** Keeps `content/**/*.md` 100% non-executable, preserves instant `IndexedDB` live previews in `/cms`, and fails gracefully as normal text/code if a user makes a typo while typing.

### Revisit Criteria (When MDX *Would* Make Sense)
Re-evaluate adopting MDX only if all of the following become true:
- You want **developer-authored, Git-only** interactive tutorials (e.g., embedded live code sandboxes, interactive math/canvas playgrounds, or stateful quizzes placed arbitrarily between paragraphs).
- You are willing to **exclude those MDX routes from `/cms` runtime editing** (or restrict `/cms` to `.md` documents while MDX articles are edited exclusively in an IDE and compiled at build time via `@next/mdx`).

---

## 6. Related Documentation

- `docs/MARKDOWN_CMS_ARCHITECTURE_AND_PLAN.md` — CMS data contracts, `IndexedDB` draft store, and `cms-bundle.json` workflow.
- `docs/CMS_ENVIRONMENT_AND_DEPLOYMENT_SETUP.md` — `ENABLE_CMS` toggles, Cloud Run environment scoping, and secret hygiene.
- `docs/DESIGN_SYSTEM_AND_ASSETS.md` — Visual tokens, `theme-accents.ts`, and asset conventions.
- `AGENTS.md` — Repository invariants, bilingual parity rules, and the `npm run verify` quality gate.
