# Design System, Visual Assets & Google AI Studio Rebuild Blueprint

This document provides the exact visual architecture, domain color system, animated SVG patterns, and photorealistic asset specifications needed to reproduce or extend this portfolio cleanly inside **Google AI Studio**.

---

## 1. Visual Architecture Overview

- **60–30–10 Neutral + Domain Accent System**:
  - **60% Neutral Canvas**: `#FAFAFA` (Light) / `#09090B` (Dark)
  - **30% Structural Surfaces**: `#FFFFFF` / `#111114` cards with `1px` hairline borders (`zinc-200` / `zinc-800`)
  - **10% Accent Budget**: One primary action color (`blue-600` / `blue-500`) for interactive CTAs and focus rings, paired with domain-coded accent hues in `lib/theme-accents.ts`:
    - **AI & Computer Vision** (`ai-vision`): Indigo → Cyan (`#4F46E5` → `#06B6D4`)
    - **Community & Distributed Platforms** (`community-platform`): Cobalt → Sky (`#2563EB` → `#0EA5E9`)
    - **Web, Mobile & 1,000h Training** (`web-mobile`): Emerald → Teal (`#059669` → `#14B8A6`)
    - **24x7 Aviation & Critical Systems** (`aviation-critical`): Warm Amber → Sapphire (`#D97706` → `#0284C7`)
    - **DevOps, CI/CD & Security** (`devops-security`): Amber → Orange (`#D97706` → `#F97316`)
    - **Leadership & Pedagogy** (`leadership`): Sky → Indigo (`#0284C7` → `#4F46E5`)

- **Typography (`app/layout.tsx` & `app/globals.css`)**:
  - Display headings: `Bricolage Grotesque` (`--font-display`)
  - Body prose: `Plus Jakarta Sans` (`--font-sans`)
  - Metrics, stacks, and timelines: `JetBrains Mono` (`--font-mono`, `tabular-nums`)

- **Atmospheric Gradients & Restraint**:
  - Hero ambient mesh glow via `.hero-atmospheric-glow` (`app/globals.css`), calibrated separately for light and dark themes.
  - Cards use `2px`–`3px` top gradient accent bars (`topAccentGradientClass`) and subtle radial washes (`softWashClass`).
  - Zero static pill enclosures on metadata; categories, years, and stacks render as unboxed typography separated by `·`.

---

## 2. Animated SVG Architecture (`components/AnimatedProjectDiagram.tsx`)

All dynamic SVG diagrams are inline React components powered by `motion/react` and the `.animate-svg-flow` keyframe (`app/globals.css`), automatically honoring `useReducedMotion()` and `@media (prefers-reduced-motion: reduce)`:

1. **`HeroTopologyBackdrop`**: Ambient dual-arc network topology behind the hero section with subtle pulsing signal nodes.
2. **`AnimatedProjectDiagram`**: Case-study specific animated schematics rendered inside `ProjectCaseStudyView.tsx` (`#architecture-overview`), supporting both `en` and `fr` labels and light/dark CSS fills:
   - `ai-vision-agent-pipeline`: OpenCV ROI bounding-box pulse → RAG Context → Typed Agent Schema → Playwright E2E gate.
   - `hackathon-community-platform`: WordPress/React + LeafletJS → Symfony & Go API → PostgreSQL + Docker Compose.
   - `fullstack-lms-mobile-suite`: Moodle + Git Markdown → Laravel/PostgreSQL → React/Vue & Flutter iOS/Android.
   - `aviation-core-distribution`: Rotating 24x7 radar sweep → C++/Java OOP Core → Oracle SQL & global carrier hubs.

---

## 3. Photorealistic Asset Inventory & Rebuild Prompts

All photographic assets are self-hosted in `public/images/` and rendered via `components/ResilientImage.tsx` (wrapping Next.js `<Image>` with `referrerPolicy="no-referrer"`, `contentDispositionType: 'inline'` in `next.config.ts`, and an automatic direct-asset fallback if `/_next/image` optimization is blocked by a proxy) along with protective gradient scrims:

| Target Path | Aspect | Role | Rebuild Prompt Summary |
| :--- | :--- | :--- | :--- |
| `public/images/hero-engineering-workspace.jpg` | `4:3` | Hero visual (`HomePageView.tsx`) | Documentary editorial photo of senior software architect at walnut desk by sunlit window, display with clean topology lines, Leica 35mm aesthetic. |
| `public/images/projects/ai-vision-lab.jpg` | `4:3` | `ai-vision-agent-pipeline` | Studio macro photo of optical computer vision lens above calibrated geometric target plate, cool indigo/cyan rim lighting. |
| `public/images/projects/community-hackathon.jpg` | `4:3` | `hackathon-community-platform` | Documentary photo of engineers sketching microservices on glass whiteboard during European tech hackathon in bright brick loft. |
| `public/images/projects/lms-mobile-suite.jpg` | `4:3` | `fullstack-lms-mobile-suite` | Minimalist studio photo of smartphone and slim laptop on limestone & dark oak desk in soft morning window light. |
| `public/images/projects/aviation-operations.jpg` | `4:3` | `aviation-core-distribution` | Atmospheric editorial photo of European air traffic & airline operations center at twilight with warm amber and deep sapphire radar displays. |

---

## 4. One-Prompt Google AI Studio Rebuild Checklist

To rebuild or fork this exact architecture from scratch in **Google AI Studio**:
1. **Scaffold Next.js 15+ App Router** with TypeScript, Tailwind CSS v4 (`@custom-variant dark (&:where(.dark, .dark *));`), `lucide-react`, `motion`, and `nodemailer`.
2. **Establish `lib/` Modules First**: Create `lib/i18n.ts`, `lib/portfolio.ts`, `lib/theme-accents.ts`, `lib/smtp.ts`, `lib/rate-limit.ts`, `lib/site.ts`, `lib/legal.ts`, `lib/tutorials.ts`, and `lib/invariants.ts` along with their `*.test.ts` suites.
3. **Generate Visual Assets in One Parallel Batch**: Invoke image generation (`4:3` aspect ratio) for the hero workspace and 4 project domains, then place them under `public/images/`.
4. **Build Server Views & Client Leaves**: Keep `HomePageView.tsx`, `ProjectCaseStudyView.tsx`, `SkillsSection.tsx`, `ExperienceSection.tsx`, `Navbar.tsx`, and `Footer.tsx` as Server Components, delegating animations/interactivity to `MotionReveal.tsx`, `AnimatedProjectDiagram.tsx`, `ProjectsGrid.tsx`, `ContactForm.tsx`, `ThemeToggle.tsx`, and `MobileMenu.tsx`.
5. **Configure Secrets & Verify**: Populate `.env.local` or Google AI Studio Secrets (`GEMINI_API_KEY`, `GMAIL_SMTP_USER`, `GMAIL_SMTP_APP_PASSWORD`, `APP_URL`), then run `npm run verify` (`test` + `typecheck` + `lint` + `build`).
