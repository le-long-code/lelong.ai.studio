---
id: nextjs-markdown-cms
locale: en
slug: nextjs-markdown-cms
alternateSlug: cms-markdown-nextjs
title: Ephemeral-Safe Markdown CMS in Next.js 15
description: >-
  How to run a bilingual Markdown CMS on free-tier serverless containers using
  IndexedDB drafts, live client preview overlays, and single-file JSON patch
  exports.
category: Architecture & CMS
readTime: 6 min read
updatedAt: December 2026
published: true
tags:
  - Next.js 15
  - Markdown CMS
  - IndexedDB
---

## Why Browser-First Drafts Beat Server Sessions

Free-tier serverless platforms and Cloud Run preview containers can scale to zero or recycle between requests. Storing unsaved editorial changes in server memory or `/tmp` risks silent data loss during a cold restart.

By persisting active edits in **IndexedDB** inside the browser while keeping committed files as **Git-tracked Markdown (`content/**/*.md`)**, you get:

- **Zero server reset risk:** Drafts survive container restarts, deployments, and page reloads.
- **Read-only server security:** Public visitors never interact with write endpoints or server session state.
- **Deterministic commits:** Export a single `cms-bundle.json` patch containing only modified, created, or deleted files.

## Content Directory Structure

Each bilingual page lives in a paired folder under `content/` with strict YAML frontmatter validation:

```text
content/
  tutorials/
    nextjs-markdown-cms/
      en.md
      fr.md
  legal/
    privacy/
      en.md
      fr.md
```

## Frontmatter & Bilingual Parity Contract

Every localized document declares `id`, `locale`, `slug`, and `alternateSlug` so the language switcher and `<link rel="alternate" hreflang="...">` stay synchronized even when URL slugs are translated across languages:

```yaml
---
id: nextjs-markdown-cms
locale: en
slug: nextjs-markdown-cms
alternateSlug: cms-markdown-nextjs
title: Ephemeral-Safe Markdown CMS in Next.js 15
category: Architecture & CMS
readTime: 6 min read
published: true
---
```

## Export & Preview Import Workflow

| Step | Action | Storage Layer |
| :--- | :--- | :--- |
| 1. Draft | Edit frontmatter and Markdown locally | Browser `IndexedDB` |
| 2. Preview | Toggle Draft Preview Mode on live routes | Client overlay over SSR baseline |
| 3. Export | Download `cms-bundle.json` (or `.zip` backup) | Client-side serialization |
| 4. Commit | Upload `cms-bundle.json` to apply diffs to `content/` | Git / repository files |

Safe rendering is enforced with `react-markdown` and `remark-gfm`—never raw HTML injection—and executable frontmatter engines (`---js`) are disabled at parse time.
