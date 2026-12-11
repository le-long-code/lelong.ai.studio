# Building a Browser-Backed Agenda App with Google AI Studio (Best Practices & Agile Guide)

This engineering reference documents the architecture, prompt strategy, data interchange format, and agile verification loop used to build the **Browser-Backed Agenda Web Application** (`/ai-studio/agenda` and `/fr/ai-studio/agenda`) inside **Google AI Studio**.

---

## 1. Architectural Blueprint: Why "Browser-as-Backend" Works

For personal productivity tools, schedule viewers, and privacy-first web apps, storing data locally in the browser eliminates account friction, server database hosting costs, and GDPR data-controller exposure—provided you separate the storage adapter from pure domain logic.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Layer 1: Pure TypeScript Domain Engine               │
│  lib/agenda.ts                                                          │
│  • Event validation & normalization                                     │
│  • Date grid math (Month 42-cell, Week 7-day, Day timeline)             │
│  • On-the-fly recurrence expansion (daily, weekly, monthly, yearly)     │
│  • RFC 5545 iCalendar (.ics) serializer & parser                        │
│  • Versioned JSON backup validator + Merge/Replace deduplication        │
└───────────────────────────────▲─────────────────────────────────────────┘
                                │ tested in milliseconds via node:test
┌───────────────────────────────┴─────────────────────────────────────────┐
│                    Layer 2: Resilient Browser Storage                   │
│  lib/agenda-store.ts                                                    │
│  • Primary: IndexedDB ("lelong-agenda-db", stores: events, meta)        │
│  • Fallback 1: localStorage (when IndexedDB is blocked/unavailable)     │
│  • Fallback 2: In-memory Map (SSR / strictest private contexts)         │
└───────────────────────────────▲─────────────────────────────────────────┘
                                │ clean async CRUD snapshots
┌───────────────────────────────┴─────────────────────────────────────────┐
│                    Layer 3: Next.js App Router UI                       │
│  app/ai-studio/agenda/page.tsx & app/fr/ai-studio/agenda/page.tsx       │
│  • Server Component shells with SEO alternates & bilingual copy         │
│  • Client Workspace: Toolbar, Sidebar, Month/Week/Day Views, Modals     │
└─────────────────────────────────────────────────────────────────────────┘
```

### Key AI Studio Best Practices Applied

1. **Decouple pure math from React state**: Never embed `.ics` string parsing, `RRULE` expansion, or date-clamping math inside `useEffect` or JSX click handlers. Keeping all pure logic in `lib/agenda.ts` lets Google AI Studio generate deterministic `node:test` assertions (`lib/agenda.test.ts`) that catch edge-case regressions in under 1 second.
2. **Design storage behind an adapter with explicit fallbacks**: In headless test runners, strict incognito sessions, or SSR pre-renders, `indexedDB` can throw or be `undefined`. Wrapping `loadAgendaWorkspace()` and `persistAgendaWorkspace()` with automatic `localStorage` and memory fallbacks prevents uncaught runtime crashes.
3. **Distinguish "never seeded" from "user cleared all events"**: Track an explicit `seeded` flag in metadata (`meta` store or `localStorage`). On first launch (`seeded === null && events.length === 0`), populate deterministic demo events; once the user clicks **Clear all**, keep `seeded = true` so reloading respects their empty calendar.
4. **Prevent timezone drift on local calendar dates**: Storing timed events as floating local ISO strings (`YYYY-MM-DDTHH:mm`) and all-day events as `YYYY-MM-DD` avoids off-by-one-day shifts when users travel across timezones or export all-day events to `.ics`.

---

## 2. RFC 5545 iCalendar (`.ics`) & JSON Interchange Strategy

Supporting both **`.ics`** and **`.json`** gives users universal calendar interoperability without locking them into a proprietary format:

| Capability | iCalendar (`.ics`, RFC 5545) | Versioned JSON Bundle (`schemaVersion: 1`) |
| :--- | :--- | :--- |
| **Interoperability** | Google Calendar, Apple Calendar, Outlook, Thunderbird | Lossless round-trip across this web app |
| **All-day convention** | `DTSTART;VALUE=DATE:YYYYMMDD` and **exclusive** `DTEND` (`+1 day`) | Inclusive `YYYY-MM-DD` with `allDay: true` |
| **Line folding** | Fold lines > 75 chars with `\r\n ` on export; unfold `/\r?\n[ \t]/g` on import | Standard pretty-printed UTF-8 JSON |
| **Text escaping** | Escape `\\`, `\n`, `\;`, `\,` in `SUMMARY`, `DESCRIPTION`, `LOCATION` | Native JSON string escaping |
| **Recurrence** | `RRULE:FREQ=...;INTERVAL=...;UNTIL=...` | Typed `{ freq, interval, until? }` |
| **Reminders** | `BEGIN:VALARM` / `TRIGGER:-PT15M` | `reminderMinutes: 15 \| null` |

### Safe Import UX Pattern
Never mutate browser storage blindly when a user uploads a file. Always run a two-step **Parse Preview → Confirm Mode** flow:
1. Parse the `.ics` or `.json` file into an `ImportPreviewResult` (`validEvents`, `duplicateIds`, `skippedCount`, `warnings`).
2. Let the user verify the parsed event counts and explicitly choose **Merge with existing** (upserts matching `id`/`UID`, keeps existing events) or **Replace entire agenda**.

---

## 3. Google AI Studio Agile Prompting Playbook for This App

Building a full interactive application in a single vague prompt often creates tangled state, missing error handlers, or broken mobile layouts. Instead, anchor the repository invariants once and ship **5 vertical agile sprints**:

### Sprint Cadence

1. **Sprint 1 — Domain Engine & Interchange + Unit Tests**: Define types, validation, recurrence expansion, `.ics` serializer/parser, JSON backup parser, and deterministic seed generator. Verify with `tsx --test lib/agenda.test.ts`.
2. **Sprint 2 — Browser Storage Adapter & Bilingual Routing**: Build the IndexedDB + `localStorage` fallback adapter, register `/ai-studio/agenda` ↔ `/fr/ai-studio/agenda` in `lib/i18n.ts` and `app/sitemap.ts`, and test route symmetry.
3. **Sprint 3 — Calendar Views & Event Editor**: Build Month, Week, and Day views plus the accessible Event Editor modal with inline validation and dark/light theme parity.
4. **Sprint 4 — Import/Export Workflows & Browser Reminders**: Wire `.ics`/`.json` downloads, drag-and-drop file preview, merge/replace import execution, and opt-in browser notifications with in-page banner fallback.
5. **Sprint 5 — Documentation, Invariants & Live Browser Verification**: Publish EN/FR documentation, run `npm run verify` (`test`, `typecheck`, `lint`, `build`), and inspect desktop (`1440x900`) and mobile (`390x844`) views in headless Chromium.

### Copyable AI Studio Sprint Prompt Template

```markdown
### Sprint Goal
[One vertical increment, e.g., "Implement RFC 5545 .ics import preview and merge/replace execution in ImportExportModal."]

### Expert Verification Checklists (Execute Directly)
- Architect: Keep parsing and deduplication pure inside lib/agenda.ts; keep UI state inside components/agenda/.
- Frontend & A11y: Use native <button> and <label> controls, tabular-nums for counters, dark/light contrast, and zero horizontal overflow on 390px mobile.
- Storage & Security: Handle malformed files gracefully with inline alerts; never execute untrusted input or expose secrets.
- QA: Add node:test assertions in lib/agenda.test.ts, then run npm run verify and test in a live browser.

### Acceptance Criteria
1. Selecting a .ics or .json file displays valid count, duplicate count, and skipped count before mutating storage.
2. Confirming Merge or Replace persists to IndexedDB (or localStorage fallback) and survives page reload.
3. `npm run verify` passes with zero errors.
```

---

## 4. Accessibility, Visual Restraint & Testing Checklist

- **Native semantics**: Use `<button>`, `<input>` with `<label>`, `<select>`, and `role="dialog" aria-modal="true"` with `Escape` close support. Never attach click handlers to plain `<div>` elements.
- **Mobile Month ergonomics**: On narrow viewports (`< 640px`), render compact colored event dots inside day cells paired with a **Selected Day Agenda** list immediately below the grid so events remain tappable without overflowing the screen.
- **Zero-pill & tabular discipline**: Render counts, time slots (`09:30–10:30`), and metadata in `JetBrains Mono` with `tabular-nums`, avoiding cluttered pill clusters.
- **Exit Gate**: Always verify `npm test && npm run typecheck && npm run lint && npm run build` (`npm run verify`) plus live console/DOM checks before shipping.
