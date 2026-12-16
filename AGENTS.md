# Project Engineering Contract & Agile Sprint Guide (`AGENTS.md`)

This repository is a bilingual (**English / French**) Next.js 15+ App Router portfolio and engineering documentation site. Follow these invariants on every sprint or AI-assisted change.

## 1. Architecture & File Boundaries
- **Pure logic in `lib/`**: Keep data collections, validation, i18n routing helpers, theme accents, and formatting in `lib/*.ts` (`lib/i18n.ts`, `lib/portfolio.ts`, `lib/theme-accents.ts`, `lib/smtp.ts`, `lib/tutorials.ts`, `lib/ai-studio-guide.ts`, `lib/invariants.ts`).
- **Server Components by default**: Keep `app/**/page.tsx` and `components/*View.tsx` as Server Components. Add `'use client'` only on leaf interactive or animated components (`ContactForm.tsx`, `CopyCodeBlock.tsx`, `ThemeToggle.tsx`, `MobileMenu.tsx`, `MotionReveal.tsx`, `AnimatedProjectDiagram.tsx`, `ResilientImage.tsx`).
- **Visual System & Assets**:
  - Domain-coded accent tokens and subtle gradient hairlines live in `lib/theme-accents.ts` (static Tailwind literal classes, tested in `lib/theme-accents.test.ts`).
  - Photorealistic hero & project imagery lives in `public/images/` and `public/images/projects/*.jpg` (never use fragile external stock URLs).
  - Case study animated SVG schematics live in `components/AnimatedProjectDiagram.tsx` (`motion/react` + CSS `.animate-svg-flow`, honoring `prefers-reduced-motion`).
- **Bilingual parity (`en` / `fr`)**:
  - English routes: `/`, `/projects/[slug]`, `/tutorials`, `/tutorials/[slug]`
  - French routes: `/fr`, `/fr/projets/[slug]`, `/tutoriels`, `/tutoriels/[slug]`
  - Every localized route must define `alternates.languages` metadata and map cleanly in `getAlternateLocalePath()` (`lib/i18n.ts`).

## 2. Security & Environment Secrets
- Keep `GEMINI_API_KEY`, `GMAIL_SMTP_USER`, and `GMAIL_SMTP_APP_PASSWORD` strictly server-side (`process.env` inside `app/api/*` or Server Components).
- Never prefix private credentials with `NEXT_PUBLIC_`.
- Always document new environment variables with placeholder values in `.env.example` (never commit real secrets).

## 3. Lean Expert-Role Checklists (Sprint Execution)
Use these four verification lenses instead of conversational roleplay:
1. **Architect**: Vertical sprint slice, pure logic in `lib/`, EN/FR slug & metadata parity.
2. **Frontend & A11y**: Tailwind v4 tokens, `lucide-react` icons, `motion/react` animations, semantic HTML (`<nav>`, `<main>`, `<button>`), dark/light contrast, zero horizontal overflow on `390px` mobile.
3. **Security & Backend**: Server-only secrets, validated inputs, sanitized headers/HTML, safe user-facing errors.
4. **QA & Verification**: `node:test` assertions in `lib/*.test.ts`, `npm run verify` green, browser inspection on UI changes.

## 4. Verification Commands
- Unit & invariant tests: `npm test`
- TypeScript check: `npm run typecheck`
- ESLint check: `npm run lint`
- Production build: `npm run build`
- Full agile exit gate: `npm run verify`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
