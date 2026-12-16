# LE Long — Full-Stack AI Engineer Portfolio

Bilingual (**English / French**) portfolio, engineering case studies, and technical documentation platform built with **Next.js 15+ App Router**, **TypeScript**, and **Tailwind CSS v4**.

---

## Features

- **Bilingual Experience (`EN` / `FR`)**: Dedicated localized routes with synchronized SEO metadata (`alternates.languages`), language switching (`getAlternateLocalePath`), and aligned content collections.
- **AI Studio Interactive WebApps**: Browser-native tools under `/ai-studio` and `/fr/ai-studio`, including the **Agenda & Sprint Planner** (`/ai-studio/agenda`), **ATS CV & Cover Letter Studio** (`/cv`), and **LinkedIn Slides PDF Builder** (`/ai-studio/linkedin-slides`) with multi-deck IndexedDB storage, 8 carousel layouts, unified Image (upload, `Ctrl+V` paste, local presets) & QR code visual picker, 5 themes, 3-mode Deck Player (Window, Floating, Full-Screen), 210-char hook preview, and zero-dependency multi-page PDF 1.4 / PNG export.
- **Engineering Case Studies & Animated SVGs**: Filterable project showcase with photorealistic domain photography (`public/images/`), theme-aware animated SVG architecture diagrams (`components/AnimatedProjectDiagram.tsx`), key technical decisions, and metrics.
- **Multi-Domain Color & Gradient System**: 60-30-10 neutral canvas paired with domain-coded accent hues and subtle gradient hairlines (`lib/theme-accents.ts`) across AI & Vision, Distributed Architecture, Web & Mobile, and 24x7 Aviation eras.
- **Documentation & Tutorials Hub**: Built-in bilingual guides covering [Google AI Studio Best Practices & Agile Workflow](docs/GOOGLE_AI_STUDIO_BEST_PRACTICES.md), [LinkedIn Slides PDF Builder & Best Practices](docs/LINKEDIN_SLIDES_PDF_BUILDER_AND_BEST_PRACTICES.md), [AI Video Builder Assembler & Performance Guide](docs/VIDEO_BUILDER_ASSEMBLER_AND_BEST_PRACTICES.md), [AI Studio Agenda App Guide](docs/AI_STUDIO_AGENDA_APP_GUIDE.md), [HTML CV PDF Export](docs/HTML_CV_PDF_EXPORT.md), [Design System & Rebuild Spec](docs/DESIGN_SYSTEM_AND_ASSETS.md), and [Gmail SMTP & App Password Setup](docs/GMAIL_SMTP_SETUP.md).
- **Server-Side Contact Delivery**: Validated contact form routed through `/api/contact` using `nodemailer` over Gmail SMTP (`smtp.gmail.com`), with CRLF header injection protection and HTML escaping.
- **Theme Support**: Light and dark mode toggle with persisted preference and no-flash initialization.
- **Automated Engineering Guardrails**: Built-in `node:test` suites (`lib/*.test.ts`) enforcing i18n parity, domain accent tokens, SMTP security, `.env.example` coverage, and zero `NEXT_PUBLIC_` secret exposure.

---

## Tech Stack

- **Framework**: Next.js 15+ (App Router, Server Components, Route Handlers)
- **Language**: TypeScript 5 (`strict: true`)
- **Styling**: Tailwind CSS v4, `@tailwindcss/typography`
- **Icons & Motion**: `lucide-react`, `motion`
- **Email Transport**: `nodemailer` (server-side Gmail SMTP)
- **Testing & QA**: Node.js built-in `node:test` + `tsx`, ESLint, `tsc --noEmit`

---

## Routes Overview

| Area | English Route | French Route |
| :--- | :--- | :--- |
| Home / Portfolio | `/` | `/fr` |
| AI Studio Hub | `/ai-studio` | `/fr/ai-studio` |
| LinkedIn Slides PDF Builder | `/ai-studio/linkedin-slides` | `/fr/ai-studio/linkedin-slides` |
| Agenda & Sprint Planner | `/ai-studio/agenda` | `/fr/ai-studio/agenda` |
| Case Studies | `/projects/[slug]` | `/fr/projets/[slug]` |
| Tutorials Index | `/tutorials` | `/tutoriels` |
| LinkedIn Carousel Playbook | `/tutorials/linkedin-carousel-best-practices` | `/tutoriels/bonnes-pratiques-carrousel-linkedin` |
| Google AI Studio Playbook | `/tutorials/google-ai-studio-best-practices` | `/tutoriels/google-ai-studio-best-practices` |
| Gmail SMTP Guide | `/tutorials/gmail-smtp` | `/tutoriels/gmail-smtp` |
| Contact API | `/api/contact` | `/api/contact` |

---

## Project Structure

```text
├── AGENTS.md                         # Engineering contract & agile role checklists
├── app/                              # Next.js App Router pages, metadata & API routes
│   ├── ai-studio/                    # AI Studio WebApps (/agenda, /linkedin-slides)
│   ├── api/contact/                  # Server-side contact form endpoint
│   ├── docs/                         # Legacy redirects to /tutorials/*
│   ├── fr/                           # French portfolio, AI Studio & project case studies
│   ├── projects/[slug]/              # English project case studies
│   ├── tutorials/                    # English tutorials & guides
│   └── tutoriels/                    # French tutorials & guides
├── components/                       # Modular UI views & client leaf components
│   ├── AnimatedProjectDiagram.tsx    # Theme-aware animated SVG topology & case-study diagrams
│   ├── linkedin-slides/              # Slide builder workspace, Canvas/PDF exporter & Deck Player
│   └── ...
├── docs/                             # Repository markdown documentation
│   ├── AI_STUDIO_AGENDA_APP_GUIDE.md
│   ├── BUILD_TYPECHECK_LINT_PERFORMANCE.md
│   ├── CMS_ENVIRONMENT_AND_DEPLOYMENT_SETUP.md
│   ├── DESIGN_SYSTEM_AND_ASSETS.md   # Visual tokens, image prompts & Google AI Studio rebuild blueprint
│   ├── GMAIL_SMTP_SETUP.md
│   ├── GOOGLE_AI_STUDIO_BEST_PRACTICES.md
│   ├── HTML_CV_PDF_EXPORT.md
│   ├── LINKEDIN_SLIDES_PDF_BUILDER_AND_BEST_PRACTICES.md
│   ├── MARKDOWN_CMS_ARCHITECTURE_AND_PLAN.md
│   ├── STACK_CHOICE_AND_MDX_EVALUATION.md
│   └── VIDEO_BUILDER_ASSEMBLER_AND_BEST_PRACTICES.md
├── hooks/                            # Reusable React hooks
├── lib/                              # Pure data, i18n, validation, SMTP & test suites
│   ├── ai-studio-guide.ts
│   ├── i18n.ts / i18n.test.ts
│   ├── invariants.ts / invariants.test.ts
│   ├── mailer.ts
│   ├── portfolio.ts / portfolio.test.ts
│   ├── smtp.ts / smtp.test.ts
│   ├── theme-accents.ts / theme-accents.test.ts
│   └── tutorials.ts
└── public/                           # Static assets, photorealistic covers & project diagrams
    └── images/
        ├── hero-engineering-workspace.jpg
        └── projects/*.jpg
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` for local development (or configure secrets in your hosting / Google AI Studio **Secrets** panel):

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Optional (AI features) | Server-only Gemini API key. Never prefix with `NEXT_PUBLIC_`. |
| `APP_URL` | Optional | Canonical base URL used for metadata and self-referential links. |
| `GMAIL_SMTP_USER` | For contact form | Gmail or Google Workspace address authenticating with `smtp.gmail.com`. |
| `GMAIL_SMTP_APP_PASSWORD` | For contact form | 16-character Google App Password (requires 2-Step Verification). |
| `CONTACT_RECIPIENT_EMAIL` | Optional | Destination inbox for contact messages (defaults to `GMAIL_SMTP_USER`). |
| `GMAIL_SMTP_PORT` | Optional | Defaults to `465` (SSL/TLS); set `587` for STARTTLS. |

See [docs/GMAIL_SMTP_SETUP.md](docs/GMAIL_SMTP_SETUP.md) for detailed Gmail App Password instructions.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Verification & Quality Gates

This repository includes automated checks for unit logic, security invariants, TypeScript types, linting, and production builds:

```bash
# Run all unit and invariant tests (lib/*.test.ts)
npm test

# Run strict TypeScript type-checking
npm run typecheck

# Run ESLint
npm run lint

# Build production bundle
npm run build

# Run full exit gate (test + typecheck + lint + build)
npm run verify
```

---

## Docker & Coolify Deployment

Run locally in a production-like container with Docker Compose:

```bash
cp .env.example .env
docker compose up -d --build
```

For VPS deployments using **Coolify** (Docker Compose build pack), point Coolify to `/docker-compose.coolify.yml`. Full instructions (local setup, Coolify environment variables, buildtime `CANONICAL_SITE_URL`, and post-deploy verification) are in [docs/DOCKER_AND_COOLIFY_DEPLOYMENT.md](docs/DOCKER_AND_COOLIFY_DEPLOYMENT.md).

---

## Agile Workflow & AI-Assisted Development

Engineering standards, bilingual routing rules, and the lean 4-role agile sprint checklist (`Architect`, `Frontend & A11y`, `Security & Backend`, `QA & Verification`) are documented in:

- [AGENTS.md](AGENTS.md)
- [docs/BUILD_TYPECHECK_LINT_PERFORMANCE.md](docs/BUILD_TYPECHECK_LINT_PERFORMANCE.md)
- [docs/DOCKER_AND_COOLIFY_DEPLOYMENT.md](docs/DOCKER_AND_COOLIFY_DEPLOYMENT.md)
- [docs/STACK_CHOICE_AND_MDX_EVALUATION.md](docs/STACK_CHOICE_AND_MDX_EVALUATION.md)
- [docs/MARKDOWN_CMS_ARCHITECTURE_AND_PLAN.md](docs/MARKDOWN_CMS_ARCHITECTURE_AND_PLAN.md)
- [docs/CMS_ENVIRONMENT_AND_DEPLOYMENT_SETUP.md](docs/CMS_ENVIRONMENT_AND_DEPLOYMENT_SETUP.md)
- [docs/DESIGN_SYSTEM_AND_ASSETS.md](docs/DESIGN_SYSTEM_AND_ASSETS.md)
- [docs/GOOGLE_AI_STUDIO_BEST_PRACTICES.md](docs/GOOGLE_AI_STUDIO_BEST_PRACTICES.md)

