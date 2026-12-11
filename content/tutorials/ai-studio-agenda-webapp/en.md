---
id: ai-studio-agenda-webapp
locale: en
slug: ai-studio-agenda-webapp
alternateSlug: agenda-webapp-ai-studio
title: Building a Browser-Backed Agenda App with Google AI Studio Best Practices
description: >-
  Complete tutorial and agile playbook for building a privacy-first Next.js
  agenda app using IndexedDB/localStorage as a browser backend, RFC 5545 (.ics)
  and JSON import/export, unit testing, and Google AI Studio best practices.
category: AI Engineering & Agile
readTime: 9 min read
updatedAt: December 2026
published: true
tags:
  - Google AI Studio
  - IndexedDB
  - iCalendar (.ics)
  - Agile Sprints
---

## What You Will Build (and Live Demo)

You can try the finished application directly at [Open the Browser-Backed Agenda](/ai-studio/agenda) (and its French counterpart at [/fr/ai-studio/agenda](/fr/ai-studio/agenda)). It provides:

- **Zero-server persistence**: Events, category filters, and view preferences are stored locally in **IndexedDB** with automatic fallback to **`localStorage`** and session memory.
- **Month, Week, and Day views**: Switch timelines smoothly, jump via the mini-calendar, search across titles/locations/notes, and filter by category.
- **Recurring events & reminders**: Repeat events daily, weekly, monthly, or yearly (with optional `until` date) and enable opt-in browser notifications with in-page reminder banners.
- **Interoperable Import & Export**: Export all or filtered events to **standard iCalendar (`.ics`, RFC 5545)** or **versioned JSON backups**, and import files with a pre-commit preview (`Merge` vs. `Replace`).

> **Core AI Studio Principle:** Never ask an LLM to generate a 1,500-line monolithic calendar component in one prompt. Split the build into a **pure TypeScript domain engine**, a **resilient storage adapter**, and **vertical agile UI sprints** backed by `node:test`.

## 1. Architecture Blueprint: Browser as Backend

Separating pure calendar math from browser storage APIs and React components makes your codebase deterministic, fast to test, and easy for Google AI Studio to evolve safely across iterations:

```text
Pure Logic (lib/agenda.ts)        ──► Validation, recurrence expansion, .ics & JSON engines
        ▲
Browser Adapter (lib/agenda-store.ts) ──► IndexedDB primary + localStorage/memory fallback
        ▲
App Router UI (components/agenda/*)   ──► Month/Week/Day grids, Event Editor, Import/Export
```

### Why IndexedDB + `localStorage` Fallback?

| Storage Option | Capacity & Performance | Resilience Strategy |
| :--- | :--- | :--- |
| **IndexedDB** (Primary) | Asynchronous, structured object stores (`events`, `meta`), handles thousands of events without blocking UI | Open `lelong-agenda-db` on client mount; close handles cleanly after transactions |
| **`localStorage`** (Fallback) | Synchronous JSON key-value (~5 MB), works when IndexedDB is disabled in restricted environments | Automatic catch fallback if `indexedDB.open()` rejects or throws `SecurityError` |
| **In-Memory Map** (Safety Net) | Zero-crash fallback when cookies/storage are completely blocked | Ensures the UI never crashes during SSR or hardened private browsing |

### Avoid the "Re-Seeding Deleted Data" Trap

When shipping deterministic demo seed data, store an explicit `seeded` flag alongside your events. Seed sample sprint events **only** when `seeded === null && events.length === 0`. If a user clicks **Clear all**, keep `seeded = true` so reloading preserves their empty calendar instead of resurrecting deleted demo events.

## 2. Pure-Logic `.ics` (RFC 5545) & JSON Interchange

Keeping the iCalendar parser and serializer as pure functions in `lib/agenda.ts` lets you verify tricky calendar edge cases in milliseconds using `node:test`:

```ts
// RFC 5545 all-day DTEND is exclusive (+1 day), while UI forms show inclusive dates.
if (event.allDay) {
  const exclusiveEnd = addDaysToDateKey(event.end.slice(0, 10), 1);
  lines.push(`DTSTART;VALUE=DATE:${formatIcsDateOnly(event.start.slice(0, 10))}`);
  lines.push(`DTEND;VALUE=DATE:${formatIcsDateOnly(exclusiveEnd)}`);
}
```

### Four RFC 5545 Details That Prevent Silent Calendar Bugs

1. **Line unfolding before parsing**: RFC 5545 wraps lines longer than 75 octets using `\r\n ` (CRLF + space or tab). Unfold with `icsContent.replace(/\r?\n[ \t]/g, '')` before splitting lines so long event titles never truncate.
2. **Text escaping**: Escape `\`, `;`, `,`, and newlines (`\n`) inside `SUMMARY`, `DESCRIPTION`, and `LOCATION` on export, and unescape them in reverse order on import.
3. **Floating local timestamps vs. UTC**: Storing timed events as `YYYY-MM-DDTHH:mm` preserves wall-clock hours across timezone changes, while the parser converts imported `...Z` UTC timestamps cleanly into local time.
4. **Preview before committing imports**: Parse uploaded `.ics` or `.json` files into a read-only `ImportPreviewResult` (`validEvents`, `duplicateIds`, `skippedCount`) first so users can inspect counts and pick **Merge** or **Replace** before touching IndexedDB.

## 3. Google AI Studio Best Practices for Building This App

When building multi-view interactive apps in Google AI Studio, follow these five guardrails:

1. **Anchor project invariants in Sprint 0**: Tell AI Studio your framework (`Next.js 15+ App Router`), styling rules (`Tailwind v4`, dark/light parity, `lucide-react`), and bilingual routing (`EN /ai-studio/agenda` ↔ `FR /fr/ai-studio/agenda`) before requesting feature code.
2. **Write `node:test` unit tests alongside pure modules**: Test recurrence clamping (e.g., January 31 monthly recurrence clamping to February 28), `.ics` round-trip escaping, and merge/replace deduplication via `npx --yes tsx --test`.
3. **Enforce accessible native HTML**: Always use `<button>`, `<input>` with `<label>`, `<select>`, and `role="dialog"` modals with `Escape` support. Never make clickable `<div>` elements—automated accessibility tools and keyboard users rely on real semantic roles.
4. **Design for both `1440px` desktop and `390px` mobile**: On mobile Month view, render compact event indicators inside day cells and place a **Selected Day** event list directly below the grid so every event stays readable and tappable without horizontal overflow.
5. **Run the full verification loop before shipping**: Execute `npm run verify` (`test`, `typecheck`, `lint`, `build`) and inspect rendered pages in a real headless browser across desktop and mobile viewports.

## 4. Agile Implementation Plan (5 Vertical Sprints)

Instead of horizontal layers ("all backend first, all UI last"), ship **vertical slices** where each sprint ends with a runnable, tested increment:

| Sprint | Vertical Goal | Expert Role Checks | Exit Gate |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | Pure domain types, recurrence expansion, `.ics` & JSON engines | **Architect** (pure `lib/` modules) + **QA** (`node:test`) | `tsx --test lib/agenda.test.ts` green |
| **Sprint 2** | IndexedDB + `localStorage` adapter, EN/FR routing & sitemap | **Storage** (fallback safety) + **Architect** (`lib/i18n.ts`) | `lib/agenda-store.test.ts` & `lib/i18n.test.ts` green |
| **Sprint 3** | Month/Week/Day views, mini-calendar, search, Event Editor modal | **Frontend & A11y** (light/dark, `tabular-nums`, `390px` mobile) | Full CRUD + reload persistence works |
| **Sprint 4** | `.ics`/`.json` export, drag-and-drop preview import, reminders | **Security** (safe file parsing) + **Frontend** (error/empty states) | Round-trip export → clear → import verified |
| **Sprint 5** | Bilingual tutorial, documentation, full verify & Playwright audit | **QA** (`npm run verify` + Chromium desktop/mobile screenshots) | Zero console, lint, or build errors |

### Copy-Paste AI Studio Prompt for Any Agenda Sprint

```markdown
### Sprint Goal
[Describe one vertical slice, e.g., "Add .ics and JSON import preview with Merge and Replace modes."]

### Expert Verification Lenses (Execute Directly — No Roleplay)
- Architect: Keep parsing and merge deduplication pure in lib/agenda.ts; preserve /ai-studio/agenda <-> /fr/ai-studio/agenda parity.
- Frontend & A11y: Use native buttons/labels, tabular-nums counters, dark/light Tailwind v4 classes, and 390px mobile responsiveness.
- Storage & Security: Validate uploaded files safely with inline error alerts; keep IndexedDB -> localStorage fallback intact.
- QA: Add node:test assertions in lib/agenda.test.ts, run npm run verify, and check live browser rendering.

### Acceptance Criteria
1. Uploading a valid .ics or .json file previews valid, duplicate, and skipped event counts.
2. Confirming Merge or Replace updates browser storage and survives reload.
3. All unit tests, TypeScript checks, ESLint, and production build pass.
```

## 5. Testing & Verification Workflow

Run the repository's deterministic exit gate after every sprint:

```bash
# Run pure-logic unit tests and repository invariants
npm test

# Run full agile verification gate (test + typecheck + lint + next build)
npm run verify
```

Then verify the live rendered application at `/ai-studio/agenda` and `/fr/ai-studio/agenda` in both desktop (`1440x900`) and mobile (`390x844`) viewports:
1. Confirm seeded events render in **Month**, **Week**, and **Day** views.
2. Create a recurring event, reload the page, and confirm it persists in browser storage.
3. Export `.ics` and `.json`, clear all events, re-import the exported file, and verify all events return intact with zero console errors.

## Useful Links

Official specifications, browser API references, documentation, and GitHub repositories used in this architecture:

| Category | Resource | Link |
| :--- | :--- | :--- |
| Live Application | Browser-Backed Agenda (this site) | [/ai-studio/agenda](/ai-studio/agenda) |
| Official Website | Google AI Studio | [aistudio.google.com](https://aistudio.google.com/) |
| Official Documentation | MDN Web Docs — IndexedDB API | [developer.mozilla.org — IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) |
| Official Documentation | IETF RFC 5545 — iCalendar Specification | [datatracker.ietf.org — RFC 5545](https://datatracker.ietf.org/doc/html/rfc5545) |
| Official Documentation | Next.js App Router Documentation | [nextjs.org/docs](https://nextjs.org/docs) |
| Official Documentation | MDN Web Docs — Notifications API | [developer.mozilla.org — Notifications API](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API) |
| GitHub Repository | Next.js (`vercel/next.js`) | [github.com/vercel/next.js](https://github.com/vercel/next.js) |
| GitHub Repository | Google GenAI JS/TS SDK (`googleapis/js-genai`) | [github.com/googleapis/js-genai](https://github.com/googleapis/js-genai) |
| GitHub Profile | LE Long (`le-long-code`) | [github.com/le-long-code](https://github.com/le-long-code) |
