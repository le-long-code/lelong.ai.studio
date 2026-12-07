# Google AI Studio Best Practices & Agile Build Playbook

This document captures practical engineering patterns for building, extending, and maintaining this Next.js 15+ bilingual portfolio and documentation platform with **Google AI Studio**.

---

## 1. Core Principles for Building This Project in Google AI Studio

### Keep Architecture & State Modular
- **Pure logic in `lib/`**: Keep data models, validation, i18n routing helpers, and business rules in TypeScript modules (`lib/i18n.ts`, `lib/portfolio.ts`, `lib/smtp.ts`, `lib/tutorials.ts`) rather than burying them inside React components.
- **Server Components by default**: Keep App Router pages (`app/**/page.tsx`) and layout views (`components/*View.tsx`) as Server Components unless browser interactivity (`'use client'`) is strictly required (such as `ContactForm.tsx`, `CopyCodeBlock.tsx`, `ThemeToggle.tsx`, `MobileMenu.tsx`).
- **Bilingual parity (`en` / `fr`)**: Every new page, tutorial, or project case study must be mirrored across English (`/projects/*`, `/tutorials/*`) and French (`/fr/projets/*`, `/tutoriels/*`), including `alternates.languages` metadata and `getAlternateLocalePath()` mappings.

### Protect Secrets & Server Boundaries
- **Server-only credentials**: Store sensitive keys (`GEMINI_API_KEY`, `GMAIL_SMTP_USER`, `GMAIL_SMTP_APP_PASSWORD`) in environment secrets and access them strictly inside `app/api/*` Route Handlers or Server Actions. Never prefix secrets with `NEXT_PUBLIC_`.
- **Update `.env.example`**: Whenever a prompt introduces a new environment variable, keep `.env.example` synchronized with placeholder keys (never real secrets).
- **Sanitize external inputs**: Validate request payloads on the server, strip CR/LF characters from email headers, and escape HTML before rendering user input into emails or views.

### Verification Discipline Every Turn
1. **Logic tests first**: Maintain deterministic `node:test` suites (`lib/*.test.ts`) and run them with `npx --yes tsx --test`.
2. **Build + Lint together**: Run `next build` and `eslint` after changes to catch type errors, broken App Router metadata, and missing imports.
3. **Browser check on UI changes**: Inspect rendered desktop (`1440x900`) and mobile (`390x844`) layouts, verify dark/light mode contrast, test interactive controls, and check for console errors.

---

## 2. Should You Define a Team of Experts with Detailed Roles & Tasks for Agile Steps?

### Short Verdict: **Yes—as Lightweight Verification Lenses & Sprint Ownership, Not Roleplay Theatre**

Defining specialized expert roles with explicit tasks **helps significantly** when building in agile increments with Google AI Studio, **provided you structure them as concrete engineering checklists and scoped sprint tasks rather than verbose persona roleplay**.

### When Expert Roles & Detailed Tasks Help
1. **Prevents silent regressions across domains**: In a full-stack bilingual app, a feature prompt focused only on UI can accidentally break French route parity, strip server validation, or introduce client-side secret leaks. Assigning explicit domain lenses (e.g., *Architecture & i18n*, *Security & API*, *UI/Accessibility*, *QA & Test*) ensures every agile increment checks all boundaries.
2. **Produces crisp, testable Definition of Done (DoD)**: Mapping each role to concrete deliverables (e.g., *"Security Engineer: validate inputs in `lib/smtp.ts` and add injection unit tests"*) turns vague requests into deterministic tasks that Google AI Studio can execute and verify in one pass.
3. **Keeps agile sprints small and reversible**: Breaking work into vertical slices (Data Contract → Unit Test → UI Component → Route + Metadata → Verification) avoids massive multi-concern rewrites that exceed context budgets or break working pages.

### Pitfalls to Avoid (When Role Prompts Hurt)
1. **Conversational roleplay overhead**: Asking the model to "hold a standup meeting" or generate dialogue between five personas wastes tokens, adds latency, and produces fluff instead of code.
2. **Conflicting constraints**: Giving two roles contradictory instructions (e.g., *"UI Designer: keep zero extra files"* vs. *"Architect: split every subcomponent into its own module"*) causes oscillation. Keep a **single Technical Lead priority rule** to resolve trade-offs.
3. **Horizontal-only slicing**: Letting one turn build *only* backend stubs and another build *only* disconnected UI leads to dead clicks. Every agile step should deliver a **working, verifiable vertical slice**.

---

## 3. Recommended Agile Expert-Role Matrix for This Project

Instead of theatrical personas, define **4 compact functional roles** with clear ownership and exit criteria:

| Role Lens | Primary Ownership in This Repo | Required Agile Exit Check |
| :--- | :--- | :--- |
| **1. Product & Tech Architect** | Scope slicing, Next.js App Router structure, `lib/` pure functions, EN/FR route parity (`lib/i18n.ts`). | New feature fits existing conventions; zero duplicate business logic; bilingual slugs aligned. |
| **2. Frontend & Accessibility Engineer** | Tailwind v4 UI in `components/`, responsive grids, dark/light contrast, `lucide-react` icons, semantic HTML (`<nav>`, `<main>`, `<button>`). | Accessible labels, keyboard focus rings, zero horizontal overflow on mobile (`390px`), `motion/react` used cleanly. |
| **3. Security & Backend Engineer** | Route handlers (`app/api/*`), input validation, secret isolation (`process.env`), `.env.example` updates. | No `NEXT_PUBLIC_` secrets; strict server validation; sanitized error messages without leaking stack traces. |
| **4. QA & Verification Engineer** | `node:test` unit tests (`lib/*.test.ts`), `next build`, `eslint`, and headless browser inspection of key user journeys. | Unit tests pass, build + lint pass cleanly, live UI and console verified without regressions. |

---

## 4. Recommended Agile Sprint Workflow in Google AI Studio

### Step 0 — Context Anchoring (First Prompt or Major Epic)
Give Google AI Studio the **project invariants** upfront before asking for code:
- Target stack: Next.js 15+ App Router, TypeScript, Tailwind CSS v4, `lucide-react`, `motion/react`.
- Bilingual routing rule: Every English route has a French counterpart (`/tutorials/*` ↔ `/tutoriels/*`, `/projects/*` ↔ `/fr/projets/*`).
- Test & verification rule: Pure logic lives in `lib/` with `node:test` tests.

### Step 1 — Plan & Slice (1 Feature = 1 Vertical Sprint)
Define **one concrete sprint goal** per prompt (e.g., *"Add a bilingual tutorial page for X"* or *"Add project filtering by category"*). Specify:
- **Exact user journey** (what the user clicks, submits, or sees).
- **Role checklists to satisfy** (Architecture, UI/A11y, Security, QA).
- **Explicit non-goals** (what must *not* be changed in this sprint).

### Step 2 — Implement Logic & Tests Before or Alongside UI
Ask the model to keep transformations, validation, and content helpers in `lib/` and cover them with `node:test` assertions (`npx --yes tsx --test lib/*.test.ts`). This catches broken i18n mappings or validation regressions in milliseconds.

### Step 3 — Review & Verify Incrementally
Before moving to the next sprint:
1. Run `npm test` (which executes `tsx --test lib/*.test.ts`, including `lib/invariants.test.ts`).
2. Run `npm run verify` (`test`, `typecheck`, `lint`, and `build`).
3. Test the live rendered route in desktop and mobile viewports, toggling light/dark theme and EN/FR language switching.

---

## 5. Copy-Paste Agile Sprint Prompt Template

Use this structured template when starting a new feature sprint in Google AI Studio:

```markdown
### Sprint Goal
[Describe one vertical user-facing increment, e.g., "Add a bilingual tutorial guide for X at /tutorials/x and /tutoriels/x."]

### Team Roles & Responsibilities for This Sprint
- **Architect**: Keep pure data/helpers in `lib/`, preserve EN/FR route parity in `lib/i18n.ts`, and match `AGENTS.md`.
- **Frontend / A11y**: Reuse existing layout patterns, Tailwind v4 tokens, `lucide-react` icons, semantic HTML, and light/dark parity.
- **Security**: Keep all secrets server-side (`process.env`), validate/sanitize inputs, and never expose internal errors to the UI.
- **QA**: Add or update `node:test` assertions in `lib/*.test.ts`, then run `npm run verify` and inspect live browser rendering.

### Acceptance Criteria (Definition of Done)
1. [Visible behavior 1 — e.g., card appears on /tutorials and /tutoriels]
2. [Visible behavior 2 — e.g., EN/FR language switcher maps between both routes]
3. [Technical gate — `npm run verify` passes with zero errors]

### Constraints
- Do not modify unrelated sections or refactor working components outside this sprint scope.
```

---

## 6. Installed Project Setup & Quickstart

This repository ships with the best-practices guardrails pre-installed:

| File / Command | Purpose |
| :--- | :--- |
| `AGENTS.md` | Root engineering contract defining architecture, bilingual parity, secret boundaries, and agile role checklists. |
| `docs/DESIGN_SYSTEM_AND_ASSETS.md` | Full visual token spec, domain color palette, animated SVG architecture, and photorealistic asset rebuild prompts. |
| `lib/invariants.ts` & `lib/invariants.test.ts` | Automated `node:test` assertions verifying `.env.example` keys, zero `NEXT_PUBLIC_` secret leaks, and EN/FR tutorial route parity. |
| `lib/theme-accents.ts` & `lib/theme-accents.test.ts` | Domain-coded accent tokens and gradient mappings across AI, aviation, web/mobile, and DevOps pillars. |
| `npm test` | Runs all `lib/*.test.ts` unit and invariant suites via `tsx --test`. |
| `npm run typecheck` | Runs strict TypeScript checking (`tsc --noEmit`). |
| `npm run verify` | Full agile Definition of Done gate: runs `test`, `typecheck`, `lint`, and `next build` sequentially. |

### Local & Cloud Setup Steps
1. **Install dependencies**: `npm install` (includes `tsx` devDependency for fast `node:test` execution).
2. **Configure environment secrets**: Copy `.env.example` to `.env.local` for local development (or set `GEMINI_API_KEY`, `GMAIL_SMTP_USER`, `GMAIL_SMTP_APP_PASSWORD`, and optional `CONTACT_RECIPIENT_EMAIL` in Google AI Studio **Secrets**).
3. **Verify baseline health**: Run `npm run verify` before starting your first agile sprint, then `npm run dev` on port `3000`.

