import type { Locale } from './i18n';

export type ProjectCategory = 'all' | 'ai-studio' | 'ai-vision' | 'architecture' | 'web-mobile';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectDecision {
  title: string;
  rationale: string;
}

export type SceneSetting = 'indoor' | 'outdoor';

export const HERO_WORKSPACE_IMAGE = '/images/hero-remote-team-terrace.jpg';

export interface ProjectItem {
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  role: string;
  clientOrContext: string;
  thumbnail: string;
  thumbnailAlt: string;
  sceneSetting: SceneSetting;
  mediaCaption: string;
  stack: string[];
  summary: string;
  overview: string;
  problem: string;
  architecture: string[];
  decisions: ProjectDecision[];
  metrics: ProjectMetric[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface SkillGroup {
  index: string;
  title: string;
  summary: string;
  items: string[];
}

export interface ExperienceRole {
  period: string;
  duration: string;
  title: string;
  organization: string;
  location: string;
  summary: string;
  highlights: string[];
  missions?: {
    client: string;
    period: string;
    team: string;
    stack: string;
    note?: string;
  }[];
}

export interface ProfileData {
  name: string;
  headline: string;
  education: string;
  bio: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  cvPdfUrl: string;
  languages: string[];
  softSkills: string[];
  interests: string[];
  practicalDetails: string[];
  keyMetrics: { value: string; label: string }[];
}

export const PROFILE: ProfileData = {
  name: 'LE Long',
  headline: 'Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
  education: 'Software Engineering Degree (M.Eng. / Bac +5) — ENSIMAG 1998',
  bio: 'ENSIMAG Software Engineer (25+ years of experience, including 24x7 critical systems) uniting Google AI Studio architecture (F.R.A.I.S.E & SERVANT), AI Agents bootcamp coaching (formations.ai.studio), RAG, and Full-Stack delivery.',
  portfolioUrl: 'https://lelong.ai.studio/',
  linkedinUrl: 'https://www.linkedin.com/in/le-long-ai-engineer',
  githubUrl: 'https://github.com/le-long-code',
  cvPdfUrl: '/assets/aistudio/CV-LE-Long-FR-Ingenieur-IA_3873ee03.pdf',
  languages: ['French (Fluent)', 'English (Professional)'],
  softSkills: [
    'Agile Vertical Slicing & AI Product Delivery',
    'AI Engineering Coaching & Curriculum Design',
    'Teamwork, Leadership & Ecosystem Building',
    'Agency Business Development, Budgets & Resource Management',
    'Tech Events Organization (200+ Participants, €20K+ Budgets)',
  ],
  interests: ['Hiking', 'Swimming', 'Photography', 'Cinema'],
  practicalDetails: ['Driver’s License B', 'France · Remote / International'],
  keyMetrics: [
    { value: '25+ yrs', label: 'Software Engineering' },
    { value: 'AI Studio', label: 'F.R.A.I.S.E & Agent Coaching' },
    { value: '1,000 hrs', label: 'Bootcamps · 200+ Builders' },
    { value: '24x7', label: 'Critical Aviation Systems' },
  ],
};

export const PROFILE_FR: ProfileData = {
  ...PROFILE,
  headline: 'Architecte Google AI Studio · Ingénieur Agents IA FullStack · Formateur Bootcamps',
  education: 'Diplôme d’Ingénieur Logiciel (Bac +5) — ENSIMAG 1998',
  bio: 'Ingénieur Logiciel ENSIMAG (25+ ans d’expérience, dont systèmes critiques 24h/24) alliant architecture Google AI Studio (F.R.A.I.S.E & SERVANT), coaching bootcamps Agents IA (formations.ai.studio), RAG et livraison FullStack.',
  languages: ['Français (Courant)', 'Anglais (Professionnel)'],
  softSkills: [
    'Livraison Agile par tranches verticales & Produits IA',
    'Coaching technique IA & Conception pédagogique',
    'Travail d’équipe, leadership & animation d’écosystème',
    'Développement business d’agences, budgets & management d’équipes',
    'Organisation d’événements tech (200+ participants, budgets +20K€)',
  ],
  interests: ['Randonnée', 'Natation', 'Photographie', 'Cinéma'],
  practicalDetails: ['Permis B', 'France · Remote / International'],
  keyMetrics: [
    { value: '25+ ans', label: 'Ingénierie Logicielle' },
    { value: 'AI Studio', label: 'F.R.A.I.S.E & Coaching Agents' },
    { value: '1 000 h', label: 'Bootcamps · 200+ participants' },
    { value: '24h/24', label: 'Systèmes critiques aériens' },
  ],
};

export const PROJECT_CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'ai-studio', label: 'AI Studio' },
  { id: 'ai-vision', label: 'AI & Vision' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'web-mobile', label: 'Web & Mobile' },
];

export const PROJECT_CATEGORIES_FR: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'Tous les projets' },
  { id: 'ai-studio', label: 'AI Studio' },
  { id: 'ai-vision', label: 'IA & Vision' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'web-mobile', label: 'Web & Mobile' },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'fraise-ai-studio',
    title: 'F.R.A.I.S.E — Freelance AI Studio Engineers Network',
    subtitle: 'Specialized professional network uniting freelance engineers and builders across the Google AI Studio ecosystem',
    category: 'ai-studio',
    categoryLabel: 'AI Studio',
    year: '2026',
    role: 'Founder & Lead AI Ecosystem Architect',
    clientOrContext: 'fraise.ai.studio · Freelance AI Studio Engineers Network',
    thumbnail: '/images/projects/fraise-ai-network.svg',
    thumbnailAlt: 'Editorial interface preview of the F.R.A.I.S.E Freelance AI Studio Engineers network connecting vetted AI Studio leads, multimodal RAG architects, and full-stack delivery coaches',
    sceneSetting: 'indoor',
    mediaCaption: 'F.R.A.I.S.E ecosystem platform · Connecting freelance Google AI Studio engineers',
    stack: ['Google AI Studio', 'Gemini API', 'Next.js', 'TypeScript', 'Agent Workflows', 'PostgreSQL', 'Playwright', 'Docker'],
    summary:
      'Built fraise.ai.studio (FReelance AI Studio Engineers), a specialized professional network connecting independent AI Studio engineers, agent architects, and technical product teams around verified production standards.',
    overview:
      'As Google AI Studio and Gemini agent workflows accelerate from prototype to production, companies increasingly seek freelance engineers who know how to turn rapid AI Studio builds into secure, testable software. F.R.A.I.S.E (FReelance AI Studio Engineers) establishes a focused professional network dedicated to practitioners fluent in the AI Studio ecosystem, server-side secret governance, and real-world deployment.',
    problem:
      'Generalist freelance marketplaces mix traditional web contractors with superficial prompt-only profiles, making it difficult for technical founders to identify engineers who truly master agentic workflows, structured outputs, RAG grounding, and end-to-end verification—while independent AI builders lack a dedicated peer ecosystem.',
    architecture: [
      'Google AI Studio & Next.js App Router platform architecture pairing rapid feature iteration with strict TypeScript contracts and modular lib/ boundaries.',
      'Domain-verified practitioner graph highlighting specializations across Gemini multimodal APIs, agent orchestration, RAG pipelines, and Playwright E2E QA.',
      'Server-side API proxy layer keeping model credentials isolated from browser bundles alongside input validation and OWASP security hardening.',
      'Bilingual-ready technical showcase standards designed for direct collaboration between independent AI Studio engineers and European/international teams.',
    ],
    decisions: [
      {
        title: 'Specialize strictly around the AI Studio & AI agents ecosystem',
        rationale:
          'Focusing exclusively on FReelance AI Studio Engineers creates sharper signal for hiring teams and stronger peer benchmarking than broad generalist directories.',
      },
      {
        title: 'Require verifiable architecture & QA practices over buzzwords',
        rationale:
          'Highlighting real engineering gates—server-side API boundaries, typed schemas, and automated tests—separates production AI engineers from fragile demo builders.',
      },
      {
        title: 'Build on the same Google AI Studio production blueprint',
        rationale:
          'Dogfooding Next.js, TypeScript, and modular verification inside fraise.ai.studio turns the platform itself into a living reference implementation.',
      },
    ],
    metrics: [
      { label: 'Network Identity', value: 'F.R.A.I.S.E' },
      { label: 'Core Ecosystem', value: 'Google AI Studio' },
      { label: 'Engineering Gate', value: 'Server-Side + QA' },
      { label: 'Live Platform', value: 'fraise.ai.studio' },
    ],
    liveUrl: 'https://fraise.ai.studio',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'formations-ai-studio',
    title: 'Formations AI Studio — AI Agents Bootcamp Coaching',
    subtitle: 'Free and paid modular bootcamp tracks equipping human professionals with best practices for the fast-evolving AI agents ecosystem',
    category: 'ai-studio',
    categoryLabel: 'AI Studio',
    year: '2026',
    role: 'Lead AI Coach & Curriculum Architect',
    clientOrContext: 'formations.ai.studio · Free & Paid AI Agent Bootcamps',
    thumbnail: '/images/projects/formations-ai-bootcamp.jpg',
    thumbnailAlt: 'Experienced engineering coach mentoring a diverse group of developers outdoors on a sunlit terrace with laptops open to code editors and system architecture diagrams',
    sceneSetting: 'outdoor',
    mediaCaption: 'Outdoor coaching workshop · Hands-on AI agents and Google AI Studio bootcamp',
    stack: ['Google AI Studio', 'AI Agents', 'Antigravity', 'Next.js', 'TypeScript', 'RAG', 'Playwright', 'Markdown'],
    summary:
      'Designed and launched formations.ai.studio, a coaching and bootcamp platform offering free foundational modules and paid hands-on cohorts so engineers and teams master fast-moving AI agent best practices.',
    overview:
      'The AI agents ecosystem evolves every few weeks—new multimodal models, tool-calling patterns, evaluation loops, and Google AI Studio workflows quickly outdate static video courses. Combining my 1,000-hour full-stack bootcamp track record with live AI Studio production experience, formations.ai.studio delivers continuously updated free and paid training modules grounded in real engineering rigor.',
    problem:
      'Human professionals face an overwhelming gap between hype-driven AI demos and reliable production habits. Teams adopting AI agents struggle with prompt drift, verbose persona roleplay pitfalls, client-side key leaks, and unverified UI regressions because few curricula teach disciplined agile slicing and automated testing alongside AI Studio.',
    architecture: [
      'Dual-tier curriculum engine combining open-access free starter modules with structured paid bootcamp coaching tracks and live architecture reviews.',
      'Hands-on Google AI Studio & Antigravity labs teaching vertical agile slicing, modular lib/ contracts, and lightweight expert-role verification checklists.',
      'Automated quality gate workshops covering node:test unit invariants, TypeScript/ESLint hygiene, and real-browser Playwright inspection.',
      'Versioned Markdown & interactive playbook guides synchronized with production Next.js starter repositories and bilingual FR/EN developer resources.',
    ],
    decisions: [
      {
        title: 'Offer both free onboarding modules and paid coaching cohorts',
        rationale:
          'Free modules give developers immediate access to safe AI Studio habits, while paid bootcamps provide intensive code reviews, architecture clinics, and team upskilling.',
      },
      {
        title: 'Teach verification-first workflows instead of prompt tricks',
        rationale:
          'Models and SDKs upgrade rapidly, but modular separation, server-side secret isolation, and automated E2E tests stay durable across every model generation.',
      },
      {
        title: 'Cross-link open playbooks directly with real portfolio builds',
        rationale:
          'Connecting formations.ai.studio with live case studies and this site’s AI Studio Best Practices guide lets learners inspect real production code, not toy snippets.',
      },
    ],
    metrics: [
      { label: 'Curriculum Access', value: 'Free & Paid' },
      { label: 'Pedagogical DNA', value: '1,000h Bootcamps' },
      { label: 'Core Focus', value: 'AI Agents & QA' },
      { label: 'Live Platform', value: 'formations.ai.studio' },
    ],
    liveUrl: 'https://formations.ai.studio',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'servant-ai-studio',
    title: 'SERVANT — SERvers for Agent Native Teams',
    subtitle:
      'Multi-language server templates (Stdlib V1 & Production V1.1), Coolify docker-compose generator, and runtime benchmark studio for Node.js, Python, Go, and PHP',
    category: 'ai-studio',
    categoryLabel: 'AI Studio',
    year: '2026',
    role: 'Creator & Principal Systems Architect',
    clientOrContext: 'servant.ai.studio · Open-Source Agent-Native Infrastructure',
    thumbnail: '/images/projects/servant-ai-studio-live.png',
    thumbnailAlt:
      'Live interface capture of servant.ai.studio comparing Node.js 26, Python 3.15, Go 1.27, and PHP 8.6 Stdlib and Production templates alongside Benchmark Lab metrics and server.mjs code',
    sceneSetting: 'indoor',
    mediaCaption: 'Live capture of servant.ai.studio · Multi-runtime templates, Benchmark Lab delta & Coolify Compose',
    stack: ['Next.js', 'TypeScript', 'Node.js 26', 'Python 3.15', 'Go 1.27', 'PHP 8.6', 'Docker', 'Coolify'],
    summary:
      'Built servant.ai.studio (github.com/le-long-code/servant), an open-source workbench helping engineering teams and AI agents scaffold, benchmark, and deploy ultra-minimal JSON API servers across Coolify and serverless tiers.',
    overview:
      'Agent-native engineering teams frequently spin up lightweight microservices, webhook listeners, and tool backends across multiple languages—yet most starter kits pull in heavy frameworks by default without quantifying memory or VPS cost trade-offs. SERVANT (SERvers for Agent Native Teams) pairs 4 zero-dependency Stdlib LTS templates (V1) with 5 Production framework and SAPI variants (V1.1) behind one standardized JSON API contract, interactive Coolify Compose studio, and container benchmark lab.',
    problem:
      'Choosing between Node.js, Python, Go, and PHP—or between bare stdlib HTTP servers and production frameworks like Fastify, FastAPI, Fiber, FrankenPHP, and PHP-FPM + Nginx—often relies on guesswork rather than reproducible RSS memory, image size, latency, and Coolify VPS capacity metrics.',
    architecture: [
      'Four zero-dependency Stdlib LTS templates (Node.js 26 node:http, Python 3.15 ThreadingHTTPServer, Go 1.27 net/http on Alpine, PHP 8.6 CLI) alongside five Production variants (Fastify 5, FastAPI + Uvicorn, Go Fiber v2, FrankenPHP worker mode, PHP-FPM + Nginx sidecar).',
      'Standardized JSON API contract across all nine templates (GET / returning status, runtime, and ISO 8601 timestamp; GET /health for Coolify Traefik/Caddy probes).',
      'Hybrid host probe and calibrated benchmark studio inside the Next.js app paired with ./scripts/benchmark.sh for local Docker image footprint and load testing.',
      'Coolify v4+ Docker Compose stacks (docker-compose.coolify.yml & per-variant files) using expose: ["3000"] instead of host port bindings and strict deploy.resources.limits RAM caps (32M–256M) with monthly VPS cost modeling.',
    ],
    decisions: [
      {
        title: 'Compare V1 Stdlib baselines directly against V1.1 Production frameworks',
        rationale:
          'Putting zero-dependency stdlib servers side-by-side with Fastify, FastAPI, Fiber, and FrankenPHP lets teams measure exact RAM, cold-start, and throughput trade-offs before adding dependencies.',
      },
      {
        title: 'Use a Hybrid Host Probe + calibrated container reference in the web studio',
        rationale:
          'Cloud sandboxes and PaaS containers prohibit privileged Docker-in-Docker; executing real local runtime probes where available and pairing with scripts/benchmark.sh delivers authentic telemetry with $0 extra infra.',
      },
      {
        title: 'Enforce Coolify expose: ["3000"] and explicit RAM guardrails',
        rationale:
          'Avoiding host port collisions and capping containers (e.g., 32M for Go net/http, 128M for FrankenPHP) lets teams pack dozens of isolated agent APIs onto a single $4.50–$5/mo Coolify VPS safely.',
      },
    ],
    metrics: [
      { label: 'Server Templates', value: '9 Variants' },
      { label: 'Go Stdlib RSS · Image', value: '7.4 MB · 15.2 MB' },
      { label: 'Go Fiber Peak Rate', value: '78,000 req/s' },
      { label: 'Live Platform', value: 'servant.ai.studio' },
    ],
    liveUrl: 'https://servant.ai.studio',
    githubUrl: 'https://github.com/le-long-code/servant',
  },
  {
    slug: 'ai-vision-agent-pipeline',
    title: 'Autonomous Vision, RAG & LLM Agent Pipeline',
    subtitle: 'Real-time spatial inspection combining OpenCV, RAG, World Models, and structured AI agent workflows',
    category: 'ai-vision',
    categoryLabel: 'AI & Vision',
    year: '2026',
    role: 'Principal AI & Full-Stack Architect',
    clientOrContext: 'Multimodal Pipelines · Vision, RAG & LLM Agents',
    thumbnail: '/images/projects/ai-vision-team.jpg',
    thumbnailAlt: 'Inclusive team of three engineers collaborating indoors at a sunlit AI computer vision bench with a precision optical lens, calibration target, and live bounding-box telemetry',
    sceneSetting: 'indoor',
    mediaCaption: 'Indoor applied AI studio · Inclusive cross-functional engineering review',
    stack: ['Gemini API', 'FastAPI', 'Next.js', 'Docker', 'Playwright', 'RAG', 'OpenCV', 'TypeScript'],
    summary:
      'End-to-end multimodal inference pipeline routing visual frame telemetry and RAG context through OpenCV pre-processors into deterministic LLM agent workflows with automated Playwright verification.',
    overview:
      'Modern enterprise automation demands more than stateless chat completions: agents must perceive structured visual states, retrieve grounded domain knowledge via RAG, reason under strict schemas, and execute verifiable actions across web and API boundaries. This platform unifies computer vision feature extraction with multi-step agentic orchestration in Google AI Studio, Antigravity, Python, and TypeScript.',
    problem:
      'Pure vision-language prompting suffered from high latency, token waste on raw video frames, and non-deterministic JSON outputs when feeding downstream enterprise APIs. Teams also lacked automated regression testing to verify agent decisions against real browser DOM states.',
    architecture: [
      'Edge & API ingestion service built in FastAPI running OpenCV bounding-box, contour, and keypoint extraction before invoking multimodal LLMs.',
      'Retrieval-Augmented Generation (RAG) & deterministic agent orchestrator enforcing typed schema validation, retry bounds, and World Model state snapshots in SQL.',
      'Next.js operator console streaming structured inference timelines and visual overlays via Server-Sent Events.',
      'Automated end-to-end verification suite powered by Playwright and OWASP security checks integrated into Jenkins & Docker CI pipelines.',
    ],
    decisions: [
      {
        title: 'Pre-filter frames with OpenCV before LLM invocation',
        rationale:
          'Extracting geometric regions of interest and state deltas locally cut redundant multimodal API calls by over 60% and kept p95 pipeline latency predictable.',
      },
      {
        title: 'Separate Python inference workers from Next.js UI delivery',
        rationale:
          'Keeping heavy CV, RAG, and Jupyter notebook workloads isolated in FastAPI containers allowed independent CPU/GPU scaling while preserving sub-100ms web interactions.',
      },
      {
        title: 'Playwright regression harness for agentic UI actions',
        rationale:
          'Every prompt or schema change runs against deterministic headless Chromium scenarios to catch broken tool-call side effects before deployment.',
      },
    ],
    metrics: [
      { label: 'Inference Cost Reduction', value: '-62%' },
      { label: 'Schema Validation Pass Rate', value: '99.4%' },
      { label: 'E2E Regression Coverage', value: '100% Core Flows' },
      { label: 'Deployment Cadence', value: 'Containerized CI/CD' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'hackathon-community-platform',
    title: 'Meetup, WordCamp & Hackathon Core Platform',
    subtitle: 'High-concurrency Symfony, WordPress & Go microservices backbone built for 200+ event builders',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '2007 — 2025',
    role: 'Lead Tech Event Organizer & Software Architect',
    clientOrContext: 'Meetups · WordCamps · Hackathons (200+ Participants, €20K+ Budgets)',
    thumbnail: '/images/projects/community-hackathon-team.jpg',
    thumbnailAlt: 'Diverse team of four software builders including a wheelchair-using engineer collaborating indoors around a glass microservices diagram during a hackathon',
    sceneSetting: 'indoor',
    mediaCaption: 'Indoor community tech loft · Accessible, inclusive hackathon architecture session',
    stack: ['Symfony', 'WordPress', 'Go', 'PHP', 'PostgreSQL', 'Docker', 'React'],
    summary:
      'Led technical event organization (Meetups, WordCamps & Hackathons for 200+ participants with €20K+ budgets) and shipped modular web and API infrastructure.',
    overview:
      'Co-organizing large-scale developer Meetups, WordPress WordCamps, and 48-hour Hackathons for 200+ participants required reliable event portals, unified authentication, and containerized API services from hour one. As Co-Organizer and Lead Architect, I designed the modular backend and developer onboarding architecture.',
    problem:
      'Event datasets, participant schedules, and hackathon project feeds were fragmented across incompatible tools without unified APIs or developer onboarding. Without a rock-solid Dockerized backbone, teams lost valuable build hours on setup boilerplate instead of shipping working products.',
    architecture: [
      'Domain-driven Symfony and WordPress core paired with high-throughput Go and ExpressJS microservices exposing structured REST endpoints.',
      'Normalized SQL & PostgreSQL relational schema with geospatial indexing for LeafletJS interactive venue and community maps.',
      'Docker Compose developer environment allowing teams to spin up isolated local stacks in under three minutes.',
      'OWASP-hardened authentication and input validation across public contributor portals and organizer dashboards.',
    ],
    decisions: [
      {
        title: 'Combine WordPress editorial workflows with Symfony & Go services',
        rationale:
          'Allowed non-technical organizers to manage event content smoothly while backing live hackathon submissions with strongly typed services.',
      },
      {
        title: 'Standardize local onboarding via Docker',
        rationale:
          'Eliminated environment drift across macOS, Linux, and Windows contributors during tight 48-hour delivery sprints.',
      },
      {
        title: 'Design-pattern driven modular services',
        rationale:
          'Clean OOP separation between ingestion adapters and domain entities enabled rapid reuse across recurring community editions.',
      },
    ],
    metrics: [
      { label: 'Active Builders Supported', value: '200+' },
      { label: 'Local Stack Boot Time', value: '< 3 min' },
      { label: 'Security Baseline', value: 'OWASP Hardened' },
      { label: 'Uptime Across Events', value: '100%' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'fullstack-lms-mobile-suite',
    title: 'Cross-Platform LMS & Mobile Publishing Suite',
    subtitle: 'Unified 1,000-hour engineering training portal with Flutter Android & iOS companion apps',
    category: 'web-mobile',
    categoryLabel: 'Web & Mobile',
    year: '2019 — 2025',
    role: 'Lead Full-Stack & Mobile Engineer',
    clientOrContext: 'Remote / Digital Nomad Delivery & Training',
    thumbnail: '/images/projects/lms-nomad-garden.jpg',
    thumbnailAlt: 'Diverse remote engineering mentor and learners collaborating outdoors at a wooden garden table with laptops and mobile test devices in warm Mediterranean daylight',
    sceneSetting: 'outdoor',
    mediaCaption: 'Outdoor remote coliving garden · Full-remote curriculum and mobile review',
    stack: ['Flutter', 'Android', 'React', 'Vue', 'Laravel', 'PostgreSQL', 'Moodle'],
    summary:
      'Built and operated remote web and mobile applications published to Google Play and App Store, supporting 1,000-hour full-stack engineering curricula across five French cities.',
    overview:
      'Delivering intensive 1,000-hour full-stack curricula across Marseille, Paris, Lyon, Toulouse, and Nice—while shipping remote digital-nomad products—required synchronized web coursework, live-coding repositories, and offline-capable mobile companions on Google Play and the Apple App Store.',
    problem:
      'Off-the-shelf LMS installations created fragmented workflows between Moodle course tracks, versioned Markdown technical documentation, code assessments, and mobile notifications, slowing down both instructors and cohorts.',
    architecture: [
      'Unified Laravel & PostgreSQL API backend bridging Moodle enrollment states, Markdown knowledge bases, and project evaluations.',
      'Responsive React & Vue instructor dashboards for tracking cohort milestones, live-coding sessions, and sprint reviews.',
      'Cross-platform Flutter & Android mobile client compiled for Google Play and Apple App Store with offline module caching.',
      'Automated Linux VPS, dedicated server, and Docker deployment pipeline ensuring consistent availability for distributed remote teams.',
    ],
    decisions: [
      {
        title: 'Single Flutter codebase for Android and iOS',
        rationale:
          'Maintained native 60fps performance and single-team velocity across both Google Play and App Store without duplicating business logic.',
      },
      {
        title: 'Markdown-first curriculum storage',
        rationale:
          'Storing technical labs in versioned Markdown synced smoothly with Git workflows and eliminated vendor lock-in.',
      },
      {
        title: 'Incremental cohort telemetry over monolithic reports',
        rationale:
          'Surfacing per-module completion signals helped instructors intervene early during intensive 1,000-hour bootcamps.',
      },
    ],
    metrics: [
      { label: 'Curriculum Scale', value: '1,000 hrs' },
      { label: 'Cities Deployed', value: '5 Campuses' },
      { label: 'Mobile Distribution', value: 'Play + App Store' },
      { label: 'Stack Unification', value: 'Web + Mobile' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'aviation-core-distribution',
    title: '24x7 Airline & Air Traffic Critical Systems',
    subtitle: 'Mission-critical Java, C++, and Oracle SQL engineering for Amadeus, Air France, Qantas & Eurocontrol',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '1998 — 2006',
    role: 'Senior Software Engineer & Product Owner',
    clientOrContext: 'Amadeus · Qantas · British Airways · Air France · Eurocontrol',
    thumbnail: '/images/projects/aviation-ops-team.jpg',
    thumbnailAlt: 'Diverse team of senior systems engineers and product owners collaborating indoors at twilight radar and flight operations consoles overlooking an active runway',
    sceneSetting: 'indoor',
    mediaCaption: 'Indoor operations center · Diverse engineering and product leadership',
    stack: ['Java', 'C++', 'JavaScript', 'Oracle SQL', 'OOP', 'Design Patterns', 'QA'],
    summary:
      'Engineered and validated 24x7 production software for global airline distribution and European air traffic control across multi-year missions in Sydney, London, Maastricht, and Brussels.',
    overview:
      'Before focusing on technical training and AI systems, I spent over seven years on mission-critical aviation and defense engineering teams. Working on-site and internationally across Sydney, London, Maastricht, and Brussels, I contributed both hands-on C++/Java/Oracle SQL implementation and Product Ownership.',
    problem:
      'Airline reservation distribution and air-traffic control tooling tolerate zero unscheduled downtime. Multi-year international migrations required strict memory safety, deterministic SQL performance under high concurrency, and rigorous functional validation.',
    architecture: [
      'High-throughput C++ and Java core services applying strict Object-Oriented Design Patterns for maintainability across 12+ engineer teams.',
      'Tuned Oracle SQL transactional schemas backing flight inventory, pricing, and operational monitoring.',
      'End-to-end Product Owner specifications, acceptance test campaigns, and international stakeholder alignment across four European & APAC hubs.',
    ],
    decisions: [
      {
        title: 'Enforce strict Design Patterns and modular OOP boundaries',
        rationale:
          'Enabled parallel feature delivery across 6-to-12-person engineering teams without introducing brittle regressions into 24x7 production.',
      },
      {
        title: 'Couple engineering with formal QA validation campaigns',
        rationale:
          'Writing functional specifications alongside automated test matrices caught edge-case concurrency faults prior to global carrier rollouts.',
      },
    ],
    metrics: [
      { label: 'Production SLA', value: '24x7 Critical' },
      { label: 'Largest Engineering Team', value: '12+ Engineers' },
      { label: 'International Hubs', value: '4 Cities' },
      { label: 'Security Clearance', value: 'Confidential Defense' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
];

export const PROJECTS_FR: ProjectItem[] = [
  {
    slug: 'fraise-ai-studio',
    title: 'F.R.A.I.S.E — Réseau d’Ingénieurs Freelances AI Studio',
    subtitle: 'Réseau professionnel spécialisé fédérant les ingénieurs freelances et bâtisseurs de l’écosystème Google AI Studio',
    category: 'ai-studio',
    categoryLabel: 'AI Studio',
    year: '2026',
    role: 'Fondateur & Architecte Principal Écosystème IA',
    clientOrContext: 'fraise.ai.studio · Réseau FReelance AI Studio Engineers',
    thumbnail: '/images/projects/fraise-ai-network.svg',
    thumbnailAlt: 'Aperçu éditorial de la plateforme F.R.A.I.S.E reliant des ingénieurs freelances Google AI Studio, architectes RAG multimodaux et coachs de livraison full-stack',
    sceneSetting: 'indoor',
    mediaCaption: 'Plateforme écosystème F.R.A.I.S.E · Réseau d’ingénieurs freelances Google AI Studio',
    stack: ['Google AI Studio', 'Gemini API', 'Next.js', 'TypeScript', 'Agent Workflows', 'PostgreSQL', 'Playwright', 'Docker'],
    summary:
      'Création de fraise.ai.studio (FReelance AI Studio Engineers), un réseau professionnel spécialisé reliant ingénieurs IA freelances, architectes d’agents et équipes produit autour de standards de production vérifiés.',
    overview:
      'Alors que Google AI Studio et les workflows d’agents Gemini passent rapidement du prototype à la production, les entreprises recherchent des ingénieurs freelances capables de transformer des prototypes rapides en logiciels sûrs, testables et maintenables. F.R.A.I.S.E (FReelance AI Studio Engineers) structure un réseau professionnel dédié aux experts de l’écosystème AI Studio.',
    problem:
      'Les plateformes généralistes mélangent prestataires web classiques et profils centrés uniquement sur le prompt, rendant difficile l’identification d’ingénieurs maîtrisant réellement l’orchestration d’agents, les schémas typés, le RAG, l’isolation serveur des clés et la vérification automatisée.',
    architecture: [
      'Architecture Next.js App Router et Google AI Studio combinant vélocité de prototypage, contrats TypeScript stricts et séparation modulaire dans lib/.',
      'Graphe de compétences mettant en avant les spécialités vérifiées : API multimodales Gemini, agents, pipelines RAG et tests E2E Playwright.',
      'Couche proxy API côté serveur isolant les secrets du navigateur avec validation des entrées et durcissement OWASP.',
      'Standards techniques prêts pour le bilingue FR/EN afin de faciliter la collaboration entre ingénieurs IA indépendants et équipes produit.',
    ],
    decisions: [
      {
        title: 'Spécialiser le réseau sur l’écosystème Google AI Studio et les agents IA',
        rationale:
          'Se concentrer exclusivement sur les FReelance AI Studio Engineers offre un signal nettement plus fort aux décideurs techniques et une entraide entre pairs ciblée.',
      },
      {
        title: 'Valoriser l’architecture vérifiable et la QA plutôt que le battage médiatique',
        rationale:
          'Mettre en avant les garde-fous concrets — frontières API serveur, schémas typés et tests automatisés — distingue les ingénieurs de production des simples démonstrateurs.',
      },
      {
        title: 'Appliquer le même socle de production Google AI Studio sur la plateforme',
        rationale:
          'Utiliser Next.js, TypeScript et une vérification automatisée au cœur de fraise.ai.studio fait de la plateforme elle-même une architecture de référence.',
      },
    ],
    metrics: [
      { label: 'Identité du réseau', value: 'F.R.A.I.S.E' },
      { label: 'Écosystème cœur', value: 'Google AI Studio' },
      { label: 'Exigence technique', value: 'Serveur + QA' },
      { label: 'Plateforme en ligne', value: 'fraise.ai.studio' },
    ],
    liveUrl: 'https://fraise.ai.studio',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'formations-ai-studio',
    title: 'Formations AI Studio — Coaching & Bootcamps Agents IA',
    subtitle: 'Modules de formation gratuits et payants pour aider les professionnels à maîtriser les bonnes pratiques d’un écosystème d’agents IA en évolution rapide',
    category: 'ai-studio',
    categoryLabel: 'AI Studio',
    year: '2026',
    role: 'Coach Principal IA & Architecte Pédagogique',
    clientOrContext: 'formations.ai.studio · Bootcamps Agents IA Gratuits & Payants',
    thumbnail: '/images/projects/formations-ai-bootcamp.jpg',
    thumbnailAlt: 'Coach technique expérimenté accompagnant un groupe diversifié de développeurs en plein air sur une terrasse ensoleillée devant ordinateurs portables et schémas d’architecture',
    sceneSetting: 'outdoor',
    mediaCaption: 'Atelier de coaching en plein air · Bootcamp pratique Agents IA & Google AI Studio',
    stack: ['Google AI Studio', 'AI Agents', 'Antigravity', 'Next.js', 'TypeScript', 'RAG', 'Playwright', 'Markdown'],
    summary:
      'Conception de formations.ai.studio, une plateforme de coaching et de bootcamps combinant modules gratuits et parcours payants pour permettre aux professionnels de monter rapidement en compétence sur les agents IA.',
    overview:
      'L’écosystème des agents IA évolue à une vitesse fulgurante : nouveaux modèles multimodaux, appels d’outils, boucles d’évaluation et workflows Google AI Studio rendent vite caducs les cours figés. En unissant mon expérience de 1 000 heures de bootcamps à la pratique quotidienne d’AI Studio, formations.ai.studio propose des modules gratuits et payants axés sur la mise en production fiable.',
    problem:
      'Les professionnels font face à un écart grandissant entre les démos d’IA spectaculaires et les pratiques fiables en production : dérive des prompts, pièges du jeu de rôle dans les prompts, fuites de clés API ou régressions UI non testées.',
    architecture: [
      'Double parcours pédagogique associant modules d’initiation gratuits et cohortes de coaching payantes avec revues d’architecture en direct.',
      'Travaux pratiques Google AI Studio & Antigravity axés sur le découpage vertical agile, les modules lib/ testables et les checklists d’experts.',
      'Ateliers sur les portes qualité automatisées : invariants unitaires node:test, hygiène TypeScript/ESLint et inspection navigateur sous Playwright.',
      'Guides Markdown versionnés et playbooks interactifs synchronisés avec des dépôts Next.js de référence bilingues FR/EN.',
    ],
    decisions: [
      {
        title: 'Combiner modules gratuits en libre accès et bootcamps payants accompagnés',
        rationale:
          'Les modules gratuits diffusent immédiatement les bons réflexes AI Studio, tandis que les parcours payants offrent mentorat intensif, revues de code et montée en niveau d’équipe.',
      },
      {
        title: 'Enseigner la vérification avant tout plutôt que de simples astuces de prompt',
        rationale:
          'Les modèles changent vite, mais la séparation modulaire, la sécurité côté serveur et les tests E2E automatisés restent durables d’une génération à l’autre.',
      },
      {
        title: 'Relier les playbooks ouverts aux réalisations réelles du portfolio',
        rationale:
          'Connecter formations.ai.studio avec des études de cas réelles et le guide Bonnes Pratiques AI Studio de ce site permet d’étudier du code concret en production.',
      },
    ],
    metrics: [
      { label: 'Format des modules', value: 'Gratuit & Payant' },
      { label: 'ADN pédagogique', value: 'Bootcamps 1 000 h' },
      { label: 'Cœur du programme', value: 'Agents IA & QA' },
      { label: 'Plateforme en ligne', value: 'formations.ai.studio' },
    ],
    liveUrl: 'https://formations.ai.studio',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'servant-ai-studio',
    title: 'SERVANT — SERvers for Agent Native Teams',
    subtitle:
      'Modèles de serveurs multi-langages (Stdlib V1 & Production V1.1), générateur Coolify docker-compose et studio de benchmark pour Node.js, Python, Go et PHP',
    category: 'ai-studio',
    categoryLabel: 'AI Studio',
    year: '2026',
    role: 'Créateur & Architecte Systèmes Principal',
    clientOrContext: 'servant.ai.studio · Infrastructure Open Source Agent-Native',
    thumbnail: '/images/projects/servant-ai-studio-live.png',
    thumbnailAlt:
      'Capture en direct de servant.ai.studio comparant Node.js 26, Python 3.15, Go 1.27 et PHP 8.6 en variantes Stdlib et Production avec mesures du Benchmark Lab et code server.mjs',
    sceneSetting: 'indoor',
    mediaCaption: 'Capture en direct de servant.ai.studio · Modèles multi-runtimes, Benchmark Lab et Coolify Compose',
    stack: ['Next.js', 'TypeScript', 'Node.js 26', 'Python 3.15', 'Go 1.27', 'PHP 8.6', 'Docker', 'Coolify'],
    summary:
      'Création de servant.ai.studio (github.com/le-long-code/servant), un atelier open source permettant aux équipes et agents IA de générer, benchmarker et déployer des API JSON minimalistes sur Coolify et architectures serverless.',
    overview:
      'Les équipes travaillant avec des agents IA déploient fréquemment de petits microservices, récepteurs de webhooks et backends d’outils dans plusieurs langages — mais les kits de démarrage embarquent souvent des frameworks lourds sans mesurer l’empreinte mémoire ni le coût VPS. SERVANT (SERvers for Agent Native Teams) réunit 4 modèles Stdlib LTS sans dépendance (V1) et 5 variantes Production (V1.1) derrière un contrat API JSON unifié, un studio Coolify Compose et un laboratoire de benchmarks.',
    problem:
      'Choisir entre Node.js, Python, Go et PHP — ou entre bibliothèque standard et frameworks comme Fastify, FastAPI, Fiber, FrankenPHP et PHP-FPM + Nginx — repose souvent sur l’intuition faute de mesures reproductibles sur la RAM RSS, la taille d’image, la latence et la densité sur VPS Coolify.',
    architecture: [
      'Quatre modèles Stdlib LTS sans dépendance (Node.js 26 node:http, Python 3.15 ThreadingHTTPServer, Go 1.27 net/http sur Alpine, PHP 8.6 CLI) et cinq variantes Production (Fastify 5, FastAPI + Uvicorn, Go Fiber v2, FrankenPHP en mode worker, PHP-FPM + Nginx).',
      'Contrat API JSON standardisé sur les 9 variantes (GET / retournant statut, runtime et horodatage ISO 8601 ; GET /health pour les sondes Coolify Traefik/Caddy).',
      'Studio de benchmark hybride dans l’application Next.js (sondes locales sur l’hôte + références calibrées) couplé au script ./scripts/benchmark.sh pour les mesures Docker complètes.',
      'Stacks Docker Compose prêtes pour Coolify v4+ utilisant expose: ["3000"] sans collision de ports hôtes et garde-fous RAM explicites (32M à 256M) avec estimateur de coûts VPS.',
    ],
    decisions: [
      {
        title: 'Comparer directement les bases Stdlib V1 aux frameworks Production V1.1',
        rationale:
          'Mettre face à face des serveurs sans dépendance et Fastify, FastAPI, Fiber ou FrankenPHP permet de quantifier le coût réel en mémoire, taille d’image et débit avant d’ajouter des briques.',
      },
      {
        title: 'Adopter une architecture Sonde Hôte Hybride + référence conteneur calibrée',
        rationale:
          'Les environnements managés interdisent Docker-in-Docker privilégié ; exécuter de vraies mesures locales tout en fournissant scripts/benchmark.sh évite tout coût ou faille DinD.',
      },
      {
        title: 'Imposer expose: ["3000"] et des limites mémoire strictes pour Coolify',
        rationale:
          'Éviter les conflits de ports et borner chaque conteneur (32 Mo pour Go net/http, 128 Mo pour FrankenPHP) permet d’héberger sereinement des dizaines de micro-API sur un seul VPS à 4,50–5 €/mois.',
      },
    ],
    metrics: [
      { label: 'Modèles de serveurs', value: '9 variantes' },
      { label: 'Go Stdlib RSS · Image', value: '7,4 Mo · 15,2 Mo' },
      { label: 'Débit max Go Fiber', value: '78 000 req/s' },
      { label: 'Plateforme en ligne', value: 'servant.ai.studio' },
    ],
    liveUrl: 'https://servant.ai.studio',
    githubUrl: 'https://github.com/le-long-code/servant',
  },
  {
    slug: 'ai-vision-agent-pipeline',
    title: 'Pipeline Autonome Vision, RAG & Agents LLM',
    subtitle: 'Inspection spatiale en temps réel associant OpenCV, RAG, World Models et workflows agentiques structurés',
    category: 'ai-vision',
    categoryLabel: 'IA & Vision',
    year: '2026',
    role: 'Architecte Principal IA & Full-Stack',
    clientOrContext: 'Pipelines Multimodaux · Vision, RAG & Agents LLM',
    thumbnail: '/images/projects/ai-vision-team.jpg',
    thumbnailAlt: 'Équipe inclusive de trois ingénieurs collaborant en intérieur dans un studio de vision par ordinateur autour d’une mire optique calibrée et d’une télémétrie en direct',
    sceneSetting: 'indoor',
    mediaCaption: 'Studio IA intérieur · Revue technique collaborative et inclusive',
    stack: ['API Gemini', 'FastAPI', 'Next.js', 'Docker', 'Playwright', 'RAG', 'OpenCV', 'TypeScript'],
    summary:
      'Pipeline d’inférence multimodale de bout en bout reliant télémétrie visuelle OpenCV et contexte RAG vers des agents LLM déterministes vérifiés automatiquement par Playwright.',
    overview:
      'L’automatisation d’entreprise exige davantage que de simples appels conversationnels sans état : les agents doivent percevoir un état visuel structuré, retrouver des connaissances métier fiables via RAG, raisonner sous schéma strict et exécuter des actions vérifiables. Cette plateforme unifie extraction par vision par ordinateur et orchestration agentique sous Google AI Studio, Antigravity, Python et TypeScript.',
    problem:
      'L’envoi brut de flux vidéo aux modèles vision-langage entraînait une latence élevée, une surconsommation de jetons et des sorties JSON instables. Les équipes manquaient également de tests automatisés vérifiant les décisions des agents face au DOM réel du navigateur.',
    architecture: [
      'Service d’ingestion FastAPI exécutant détection de zones, contours et points clés OpenCV avant l’appel aux modèles multimodaux.',
      'Orchestrateur RAG et agent déterministe imposant validation de schémas typés, bornes de reprise et instantanés d’état World Model en base SQL.',
      'Console opérateur Next.js diffusant les journaux d’inférence structurés et annotations visuelles en temps réel.',
      'Suite de non-régression automatisée sous Playwright et contrôles de sécurité OWASP intégrés aux pipelines CI Jenkins et Docker.',
    ],
    decisions: [
      {
        title: 'Pré-filtrer les images via OpenCV avant l’appel LLM',
        rationale:
          'L’extraction locale des zones d’intérêt et des deltas d’état a réduit de plus de 60 % les appels multimodaux redondants tout en stabilisant la latence p95.',
      },
      {
        title: 'Isoler les workers d’inférence Python de l’interface Next.js',
        rationale:
          'Séparer les charges CV, RAG et notebooks Jupyter dans des conteneurs FastAPI dédiés permet une mise à l’échelle CPU/GPU indépendante et une interface fluide sous 100 ms.',
      },
      {
        title: 'Harnais de régression Playwright sur les actions agentiques',
        rationale:
          'Chaque évolution de prompt ou de schéma est validée automatiquement sur des scénarios Chromium headless avant mise en production.',
      },
    ],
    metrics: [
      { label: 'Réduction du coût d’inférence', value: '-62 %' },
      { label: 'Conformité des schémas', value: '99,4 %' },
      { label: 'Couverture E2E', value: '100 % flux clés' },
      { label: 'Déploiement', value: 'CI/CD conteneurisé' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'hackathon-community-platform',
    title: 'Plateforme Meetup, WordCamp & Hackathon',
    subtitle: 'Socle haute concurrence Symfony, WordPress et microservices Go conçu pour plus de 200 participants',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '2007 — 2025',
    role: 'Responsable Organisation Événements Tech & Architecte',
    clientOrContext: 'Meetups · WordCamps · Hackathons (200+ participants, budgets +20K€)',
    thumbnail: '/images/projects/community-hackathon-team.jpg',
    thumbnailAlt: 'Équipe diverse de quatre développeurs incluant un ingénieur en fauteuil roulant échangeant en intérieur devant un tableau en verre sur une architecture microservices',
    sceneSetting: 'indoor',
    mediaCaption: 'Loft communautaire intérieur · Session d’architecture hackathon inclusive et accessible',
    stack: ['Symfony', 'WordPress', 'Go', 'PHP', 'PostgreSQL', 'Docker', 'React'],
    summary:
      'Responsable de l’organisation d’événements tech (Meetups, WordCamps & Hackathons, 200+ participants, budgets +20K€) et déploiement d’une infrastructure web et API modulaire.',
    overview:
      'Co-organiser des Meetups techniques, WordCamps WordPress et Hackathons de 48 heures réunissant plus de 200 participants exigeait des portails événementiels fiables, une authentification unifiée et des services API conteneurisés opérationnels dès la première heure.',
    problem:
      'Les jeux de données, plannings et dépôts de projets étaient dispersés sur des outils incompatibles sans API unifiée ni environnement de démarrage rapide, faisant perdre un temps précieux aux équipes.',
    architecture: [
      'Cœur métier Symfony et WordPress associé à des microservices Go et ExpressJS à haut débit exposant des API REST structurées.',
      'Schéma relationnel PostgreSQL normalisé avec indexation géospatiale pour les cartes interactives LeafletJS.',
      'Environnement Docker Compose permettant à chaque équipe de lancer sa pile locale isolée en moins de trois minutes.',
      'Authentification et validation des entrées durcies selon les recommandations OWASP sur les portails publics et organisateurs.',
    ],
    decisions: [
      {
        title: 'Allier gestion éditoriale WordPress et services Symfony & Go',
        rationale:
          'Les organisateurs non techniques gèrent le contenu éditorial en toute autonomie tandis que les soumissions de hackathon reposent sur des services fortement typés.',
      },
      {
        title: 'Standardiser l’environnement local avec Docker',
        rationale:
          'Suppression des écarts d’environnement entre macOS, Linux et Windows lors des sprints intensifs de 48 heures.',
      },
      {
        title: 'Services modulaires guidés par les Design Patterns',
        rationale:
          'Une séparation objet nette entre adaptateurs et entités métier a facilité la réutilisation d’une édition à l’autre.',
      },
    ],
    metrics: [
      { label: 'Participants accompagnés', value: '200+' },
      { label: 'Démarrage environnement local', value: '< 3 min' },
      { label: 'Socle sécurité', value: 'Durci OWASP' },
      { label: 'Disponibilité événementielle', value: '100 %' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'fullstack-lms-mobile-suite',
    title: 'Suite LMS Multiplateforme & Apps Mobiles',
    subtitle: 'Portail de formation Full-Stack de 1 000 heures accompagné d’applications Flutter Android et iOS',
    category: 'web-mobile',
    categoryLabel: 'Web & Mobile',
    year: '2019 — 2025',
    role: 'Ingénieur Principal Full-Stack & Mobile',
    clientOrContext: 'Réalisation à distance / Digital Nomad & Formation',
    thumbnail: '/images/projects/lms-nomad-garden.jpg',
    thumbnailAlt: 'Mentor technique et développeuses collaborant en plein air autour d’une table en bois dans un jardin méditerranéen avec ordinateurs portables et smartphone de test',
    sceneSetting: 'outdoor',
    mediaCaption: 'Jardin coliving en plein air · Mentorat full-remote et tests mobiles',
    stack: ['Flutter', 'Android', 'React', 'Vue', 'Laravel', 'PostgreSQL', 'Moodle'],
    summary:
      'Développement et exploitation d’applications web et mobiles publiées sur Google Play et App Store pour accompagner des cursus Full-Stack de 1 000 heures dans cinq villes françaises.',
    overview:
      'Dispenser des cursus intensifs de 1 000 heures à Marseille, Paris, Lyon, Toulouse et Nice — tout en livrant des produits à distance — nécessitait une synchronisation fluide entre supports de cours, dépôts de live-coding et compagnons mobiles hors ligne sur Google Play et l’App Store.',
    problem:
      'Les plateformes LMS classiques créaient des ruptures entre parcours Moodle, documentation technique Markdown versionnée, évaluations de code et notifications mobiles, ralentissant formateurs et apprenants.',
    architecture: [
      'Backend unifié Laravel et PostgreSQL reliant inscriptions Moodle, bases de connaissances Markdown et suivis d’évaluation.',
      'Tableaux de bord formateurs React et Vue pour suivre jalons de promotion, sessions de live-coding et revues de sprint.',
      'Client mobile multiplateforme Flutter et Android compilé pour Google Play et Apple App Store avec cache hors ligne.',
      'Déploiement automatisé sur VPS Linux, serveurs dédiés et Docker garantissant une disponibilité continue pour les équipes distribuées.',
    ],
    decisions: [
      {
        title: 'Base de code unique Flutter pour Android et iOS',
        rationale:
          'Maintien d’une fluidité native à 60 ips et d’une vélocité unifiée sur Google Play et App Store sans dupliquer la logique métier.',
      },
      {
        title: 'Supports pédagogiques au format Markdown',
        rationale:
          'Le stockage des travaux pratiques en Markdown versionné s’intègre naturellement aux workflows Git sans enfermement propriétaire.',
      },
      {
        title: 'Suivi granulaire de progression par module',
        rationale:
          'La visibilité en temps réel par module permet aux formateurs d’intervenir rapidement durant les bootcamps intensifs.',
      },
    ],
    metrics: [
      { label: 'Volume pédagogique', value: '1 000 h' },
      { label: 'Villes déployées', value: '5 campus' },
      { label: 'Diffusion mobile', value: 'Play + App Store' },
      { label: 'Unification', value: 'Web + Mobile' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
  {
    slug: 'aviation-core-distribution',
    title: 'Systèmes Critiques Aériens & Trafic 24h/24',
    subtitle: 'Ingénierie Java, C++ et Oracle SQL haute disponibilité pour Amadeus, Air France, Qantas et Eurocontrol',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '1998 — 2006',
    role: 'Ingénieur Logiciel Senior & Product Owner',
    clientOrContext: 'Amadeus · Qantas · British Airways · Air France · Eurocontrol',
    thumbnail: '/images/projects/aviation-ops-team.jpg',
    thumbnailAlt: 'Équipe diverse d’ingénieurs systèmes et Product Owners collaborant en intérieur au crépuscule devant les consoles radar d’un centre d’opérations aériennes',
    sceneSetting: 'indoor',
    mediaCaption: 'Centre opérationnel intérieur · Pilotage technique et produit pluridisciplinaire',
    stack: ['Java', 'C++', 'JavaScript', 'Oracle SQL', 'OOP', 'Design Patterns', 'QA'],
    summary:
      'Conception et validation de logiciels en production critique 24h/24 pour la distribution aérienne mondiale et le contrôle aérien européen à Sydney, Londres, Maastricht et Bruxelles.',
    overview:
      'Avant de me consacrer à la formation technique et à l’IA appliquée, j’ai exercé plus de sept ans au sein d’équipes d’ingénierie aéronautique et défense en production critique 24h/24, à la fois sur le code C++/Java/Oracle SQL et en tant que Product Owner.',
    problem:
      'La distribution de réservations aériennes et les outils de contrôle du trafic ne tolèrent aucune interruption imprévue. Les migrations internationales exigeaient une maîtrise stricte de la mémoire, des performances SQL déterministes et des campagnes de validation rigoureuses.',
    architecture: [
      'Services centraux C++ et Java à haut débit structurés par Design Patterns orientés objet pour des équipes de plus de 12 ingénieurs.',
      'Schémas transactionnels Oracle SQL optimisés pour l’inventaire de vols, la tarification et la supervision opérationnelle.',
      'Spécifications fonctionnelles Product Owner, campagnes de tests de recette et coordination internationale sur quatre pôles.',
    ],
    decisions: [
      {
        title: 'Application stricte des Design Patterns et frontières objet',
        rationale:
          'Permettre à des équipes de 6 à 12 ingénieurs de livrer en parallèle sans introduire de régression en production 24h/24.',
      },
      {
        title: 'Coupler développement et campagnes formelles de validation QA',
        rationale:
          'L’écriture conjointe des spécifications fonctionnelles et matrices de tests détectait les anomalies de concurrence avant les déploiements internationaux.',
      },
    ],
    metrics: [
      { label: 'Disponibilité production', value: '24h/24 Critique' },
      { label: 'Plus grande équipe', value: '12+ ingénieurs' },
      { label: 'Pôles internationaux', value: '4 villes' },
      { label: 'Habilitation', value: 'Confidentiel Défense' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/le-long-code',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    title: 'AI Studio, AI Agents & Architecture',
    summary: 'Google AI Studio ecosystem, multimodal Gemini & RAG pipelines, OOP Design Patterns, and Agile Product Ownership.',
    items: [
      'AI Studio & AI Agents: Google AI Studio, F.R.A.I.S.E Network, SERVANT (servant.ai.studio), Antigravity, Gemini API, RAG',
      'Architecture & Methods: Design Patterns, OOP, Microservices, Agile Product Ownership',
      'Multimodal & Vision: OpenCV, Structured Outputs, Tool Calling, World Models, Jupyter',
      'Bootcamp Coaching: Free & Paid AI Agent Modules (formations.ai.studio) & Team Projects',
    ],
  },
  {
    index: '02',
    title: 'Web & Mobile Engineering',
    summary: 'Full-stack TypeScript & Python web applications, reactive interfaces, and mobile store publishing.',
    items: [
      'Languages: TypeScript, JavaScript, Python, Go, PHP, Markdown',
      'Web Frameworks: NextJS (App Router), React, Vue, Tailwind CSS',
      'Mobile Apps: Android & Cross-Platform Publishing (Google Play Store & Apple App Store)',
      'Learning Systems: Interactive Playbooks, Moodle & Git-Versioned Curricula',
    ],
  },
  {
    index: '03',
    title: 'Backend, APIs & Data',
    summary: 'High-availability APIs, server-side AI proxies, full-stack frameworks, and relational databases.',
    items: [
      'Backend & APIs: FastAPI, NextJS Route Handlers, ExpressJS, Symfony, Laravel',
      'Databases & State: PostgreSQL, Oracle SQL & Relational Schema Design',
      'Systems Engineering: 24x7 Production Reliability, C++, Java & Typed Contracts',
      'Product & Quality: Functional Specifications, Product Ownership & QA Validation',
    ],
  },
  {
    index: '04',
    title: 'DevOps, Security & QA',
    summary: 'Automated browser testing, containerized pipelines, Linux/VPS administration, and OWASP/GDPR defense.',
    items: [
      'Automated QA: Playwright End-to-End Suites & node:test Invariant Checks',
      'Containers & CI/CD: Docker, Coolify Compose, Git, Jenkins & Multi-Runtime Benchmarks',
      'Server Administration: Linux / VPS Admin, Dedicated Servers & International Cloud',
      'Security & Compliance: OWASP Security, GDPR (RGPD) / LCEN & Zero-Secret Client Boundaries',
    ],
  },
];

export const SKILL_GROUPS_FR: SkillGroup[] = [
  {
    index: '01',
    title: 'AI Studio, Agents IA & Architecture',
    summary: 'Écosystème Google AI Studio, API Gemini, RAG, Design Patterns POO, Microservices et Product Ownership Agile.',
    items: [
      'AI Studio & Agents IA : Google AI Studio, Réseau F.R.A.I.S.E, SERVANT (servant.ai.studio), Antigravity, API Gemini, RAG',
      'Architecture & Méthodes : Design Patterns, POO, Microservices, Product Ownership Agile',
      'Vision & Multimodal : OpenCV, sorties structurées, Tool Calling, World Models, Jupyter',
      'Coaching Bootcamps : Modules Agents IA gratuits & payants (formations.ai.studio)',
    ],
  },
  {
    index: '02',
    title: 'Web & Mobile',
    summary: 'Applications web full-stack TypeScript et Python, interfaces réactives et publication mobile.',
    items: [
      'Langages : TypeScript, JavaScript, Python, Go, PHP, Markdown',
      'Frameworks Web : NextJS (App Router), React, Vue, Tailwind CSS',
      'Mobile : Android & déploiement multiplateforme (Google Play Store & Apple App Store)',
      'Systèmes pédagogiques : Playbooks interactifs, Moodle & cursus Markdown sous Git',
    ],
  },
  {
    index: '03',
    title: 'Backend, API & Data',
    summary: 'API haute disponibilité, proxys IA côté serveur, frameworks full-stack et bases de données SQL.',
    items: [
      'Backend & API : FastAPI, NextJS Route Handlers, ExpressJS, Symfony, Laravel',
      'Bases de données : PostgreSQL, Oracle SQL & modélisation relationnelle',
      'Ingénierie systèmes : Production critique 24h/24, C++, Java & contrats typés',
      'Produit & Qualité : Spécifications fonctionnelles, Product Ownership & validation QA',
    ],
  },
  {
    index: '04',
    title: 'DevOps, Sécurité & QA',
    summary: 'Tests navigateur automatisés, conteneurs Docker, administration Linux/VPS, sécurité OWASP et conformité RGPD.',
    items: [
      'QA automatisée : Suites E2E Playwright & tests unitaires node:test',
      'Conteneurs & CI/CD : Docker, Coolify Compose, Git, Jenkins & benchmarks multi-runtimes',
      'Administration systèmes : Linux / admin VPS, serveurs dédiés & cloud international',
      'Sécurité & Conformité : Sécurité OWASP, RGPD / LCEN & isolation stricte des secrets',
    ],
  },
];

export const EXPERIENCE_TIMELINE: ExperienceRole[] = [
  {
    period: '2026',
    duration: 'Current',
    title: 'Founder, Google AI Studio Architect & AI Agent Coach',
    organization: 'F.R.A.I.S.E (fraise.ai.studio) · Formations AI Studio (formations.ai.studio) · SERVANT (servant.ai.studio)',
    location: 'France · Remote / International',
    summary:
      'Founder of the F.R.A.I.S.E freelance AI Studio engineers network, SERVANT multi-runtime server & Coolify benchmark studio, AI agent bootcamp coaching, and multimodal Vision/RAG/LLM architecture.',
    highlights: [
      'Founder of the F.R.A.I.S.E (FReelance AI Studio Engineers) professional network.',
      'Creator of SERVANT (servant.ai.studio): open-source multi-language server templates (Node.js, Python, Go, PHP), Coolify Docker Compose studio, and runtime benchmarks.',
      'Design and coaching of bootcamps: agile team projects built with AI agents (formations.ai.studio).',
      'Multimodal pipeline architecture: Vision, RAG & LLM Agents (Gemini API, FastAPI, Next.js, Docker containers, and Playwright E2E suites).',
    ],
  },
  {
    period: '2007 — 2025',
    duration: '18+ Years',
    title: 'Full-Stack & Mobile Engineer, Bootcamp Trainer · Freelance',
    organization: 'Epitech · WebForce3 · 3WAcademy · Simplon · IESA',
    location: 'France · Remote / International',
    summary:
      '1,000-hour intensive bootcamp training, regional agency opening & business development, large-scale tech event organization, Linux/VPS admin, and mobile publishing.',
    highlights: [
      'Trainer on intensive 1,000-hour bootcamps (Full-Stack WebApps, OOP, Design Patterns, Agile MVP) across Marseille, Paris, Lyon, Toulouse, and Nice.',
      'Agency opening and business development in France: prospecting, budgets, project delivery, and team management (WebForce3 Marseille/Aix, 3WAcademy Marseille).',
      'Lead organizer of tech events (Meetups, WordCamps & Hackathons, 200+ participants, €20K+ budgets).',
      'Linux/VPS server administration and production operations.',
      'Mobile application design and development published to Google Play Store & Apple App Store.',
    ],
  },
  {
    period: '1998 — 2006',
    duration: '7+ Years',
    title: 'Senior Software Engineer & Product Owner',
    organization: 'ESN / Enterprise Accounts',
    location: 'Sydney · London · Maastricht · Brussels',
    summary:
      'Full-Stack / WebApps / Java / C++ / Oracle SQL engineering, Product Ownership, functional specifications, QA validation, and 24x7 critical production apps on international cloud.',
    highlights: [
      'Full-Stack / WebApps / Java / C++ / Oracle SQL software development applying OOP and Design Patterns.',
      'Product Owner: functional specifications and QA validation for 24x7 critical production apps and international cloud deployments.',
    ],
    missions: [
      {
        client: 'Amadeus + Qantas + British Airways',
        period: '2004 · 2+ years',
        team: '12+ engineers',
        stack: 'Java, C++, Oracle SQL',
      },
      {
        client: 'Air France',
        period: '2001 · 2+ years',
        team: '6+ engineers',
        stack: 'JS, C++, Oracle SQL',
      },
      {
        client: 'Eurocontrol',
        period: '1999 · 2+ years',
        team: '3 engineers',
        stack: 'JS, Visual C++',
      },
      {
        client: 'Thomson CSF',
        period: '1998 · 3 months',
        team: '3 engineers',
        stack: 'Visual C++',
        note: 'Confidential Defense Clearance',
      },
    ],
  },
];

export const EXPERIENCE_TIMELINE_FR: ExperienceRole[] = [
  {
    period: '2026',
    duration: 'En cours',
    title: 'Fondateur, Architecte Google AI Studio & Coach Agents IA',
    organization: 'F.R.A.I.S.E (fraise.ai.studio) · Formations AI Studio (formations.ai.studio) · SERVANT (servant.ai.studio)',
    location: 'France · Remote / International',
    summary:
      'Fondateur du réseau pro F.R.A.I.S.E, créateur de SERVANT (modèles serveurs multi-langages & benchmarks Coolify), coaching de bootcamps Agents IA et architecture de pipelines Vision, RAG & Agents LLM.',
    highlights: [
      'Fondateur du réseau pro F.R.A.I.S.E (FReelance AI Studio Engineers).',
      'Créateur de SERVANT (servant.ai.studio) : modèles serveurs open source (Node.js, Python, Go, PHP), studio Coolify Docker Compose et benchmarks multi-runtimes.',
      'Conception et coaching de bootcamps : projets agiles en équipe avec agents IA (formations.ai.studio).',
      'Architecture de pipelines multimodaux : Vision, RAG & Agents LLM (API Gemini, FastAPI, Next.js, containers Docker et suites E2E Playwright).',
    ],
  },
  {
    period: '2007 — 2025',
    duration: '18+ ans',
    title: 'Ingénieur FullStack, Mobile & Formateur Bootcamps · Freelance',
    organization: 'Epitech · WebForce3 · 3WAcademy · Simplon · IESA',
    location: 'France · Remote / International',
    summary:
      'Formateur sur bootcamps intensifs 1 000 h, ouverture et développement business d’agences en France, organisation d’événements tech, admin Linux/VPS et apps mobiles.',
    highlights: [
      'Formateur sur bootcamps intensifs 1 000 h (WebApps Fullstack, POO, Design Patterns, MVP Agile) à Marseille, Paris, Lyon, Toulouse et Nice.',
      'Ouverture et développement business d’agences en France : prospection, budgets, réalisation de projets et management d’équipes (WebForce3 Marseille/Aix, 3WAcademy Marseille).',
      'Responsable organisation d’événements tech (Meetups, WordCamps & Hackathons, 200+ participants, budgets +20K€).',
      'Administration serveurs Linux/VPS.',
      'Conception et développement applications mobile (Play Store & App Store).',
    ],
  },
  {
    period: '1998 — 2006',
    duration: '7+ ans',
    title: 'Ingénieur Logiciel Senior & Product Owner',
    organization: 'ESN / Grands Comptes',
    location: 'Sydney · Londres · Maastricht · Bruxelles',
    summary:
      'Développement FullStack / WebApps / Java / C++ / Oracle SQL, Product Ownership, spécifications, validation QA et applications critiques 24h/24 sur cloud international.',
    highlights: [
      'Développement FullStack / WebApps / Java / C++ / Oracle SQL selon les principes POO et Design Patterns.',
      'Product Owner : spécifications et validation QA, apps critiques en production 24h/24, cloud international.',
    ],
    missions: [
      {
        client: 'Amadeus + Qantas + British Airways',
        period: '2004 · 2+ ans',
        team: '12+ ingénieurs',
        stack: 'Java, C++, Oracle SQL',
      },
      {
        client: 'Air France',
        period: '2001 · 2+ ans',
        team: '6+ ingénieurs',
        stack: 'JS, C++, Oracle SQL',
      },
      {
        client: 'Eurocontrol',
        period: '1999 · 2+ ans',
        team: '3 ingénieurs',
        stack: 'JS, Visual C++',
      },
      {
        client: 'Thomson CSF',
        period: '1998 · 3 mois',
        team: '3 ingénieurs',
        stack: 'Visual C++',
        note: 'Habilitation Confidentiel Défense',
      },
    ],
  },
];

export function getProfile(locale: Locale = 'en'): ProfileData {
  return locale === 'fr' ? PROFILE_FR : PROFILE;
}

export function getProjectCategories(
  locale: Locale = 'en'
): { id: ProjectCategory; label: string }[] {
  return locale === 'fr' ? PROJECT_CATEGORIES_FR : PROJECT_CATEGORIES;
}

export function getProjects(locale: Locale = 'en'): ProjectItem[] {
  return locale === 'fr' ? PROJECTS_FR : PROJECTS;
}

export function getSkillGroups(locale: Locale = 'en'): SkillGroup[] {
  return locale === 'fr' ? SKILL_GROUPS_FR : SKILL_GROUPS;
}

export function getExperienceTimeline(locale: Locale = 'en'): ExperienceRole[] {
  return locale === 'fr' ? EXPERIENCE_TIMELINE_FR : EXPERIENCE_TIMELINE;
}

export function getProjectBySlug(
  slug: string,
  locale: Locale = 'en'
): ProjectItem | undefined {
  return getProjects(locale).find((project) => project.slug === slug);
}

export function getAdjacentProjects(
  slug: string,
  locale: Locale = 'en'
): {
  prev: ProjectItem | null;
  next: ProjectItem | null;
} {
  const list = getProjects(locale);
  const idx = list.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? list[idx - 1] : null,
    next: idx < list.length - 1 ? list[idx + 1] : null,
  };
}

export function filterProjectsByCategory(
  projects: ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  if (category === 'all') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export interface ContactInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
  consentAccepted?: boolean;
}

export interface ContactValidationOptions {
  requireConsent?: boolean;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactInput, string>>;
}

export function validateContactInput(
  input: ContactInput,
  locale: Locale = 'en',
  options: ContactValidationOptions = {}
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactInput, string>> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = (input.subject ?? '').trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name =
      locale === 'fr'
        ? 'Merci d’indiquer votre nom (au moins 2 caractères).'
        : 'Please enter your name (at least 2 characters).';
  } else if (name.length > 120) {
    errors.name =
      locale === 'fr'
        ? 'Le nom ne doit pas dépasser 120 caractères.'
        : 'Please keep your name under 120 characters.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > 160) {
    errors.email =
      locale === 'fr'
        ? 'Merci de vérifier votre adresse e-mail, elle semble incomplète.'
        : 'Please check your email address — it does not look quite right.';
  }

  if (subject.length > 180) {
    errors.subject =
      locale === 'fr'
        ? 'Le sujet ne doit pas dépasser 180 caractères.'
        : 'Please keep the topic under 180 characters.';
  }

  if (message.length < 10) {
    errors.message =
      locale === 'fr'
        ? 'Merci d’écrire quelques mots sur votre demande (au moins 10 caractères).'
        : 'Please write a short message so I know how I can help (at least 10 characters).';
  } else if (message.length > 4000) {
    errors.message =
      locale === 'fr'
        ? 'Votre message est un peu long (4 000 caractères maximum).'
        : 'Please keep your message under 4,000 characters.';
  }

  if (options.requireConsent && input.consentAccepted !== true) {
    errors.consentAccepted =
      locale === 'fr'
        ? 'Merci de confirmer votre accord pour le traitement de votre demande.'
        : 'Please confirm that I may use these details to reply to your message.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function resolveThemePreference(
  storedTheme: string | null | undefined,
  prefersDark: boolean
): 'light' | 'dark' {
  if (storedTheme === 'dark' || storedTheme === 'light') {
    return storedTheme;
  }
  return prefersDark ? 'dark' : 'light';
}
