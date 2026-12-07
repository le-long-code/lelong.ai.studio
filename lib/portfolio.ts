export type ProjectCategory = 'all' | 'ai-vision' | 'architecture' | 'web-mobile';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectDecision {
  title: string;
  rationale: string;
}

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

export const PROFILE = {
  name: 'LE Long',
  headline: 'Full-Stack AI Software Engineer & Technical Trainer',
  education: 'Software Engineering Degree — ENSIMAG',
  bio: 'ENSIMAG-trained software engineer with 25+ years designing 24x7 critical systems, full-stack web & mobile products, and applied AI pipelines combining Computer Vision, LLMs, and agentic workflows—alongside 1,000-hour engineering bootcamps across France.',
  email: 'le-long@laposte.net',
  linkedinUrl: 'https://www.linkedin.com/in/applh',
  githubUrl: 'https://github.com/applh',
  cvPdfUrl: '/assets/aistudio/CV-LE-Long-2026_185ee32a.pdf',
  languages: ['French (Fluent)', 'English (Professional)', 'Spanish (Conversational)'],
  keyMetrics: [
    { value: '25+ yrs', label: 'Production Engineering' },
    { value: '1,000 hrs', label: 'Full-Stack Curriculum Scale' },
    { value: '200+', label: 'Hackathon & Meetup Builders' },
    { value: '24x7', label: 'Airline Systems Reliability' },
  ],
};

export const PROJECT_CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'ai-vision', label: 'AI & Vision' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'web-mobile', label: 'Web & Mobile' },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'ai-vision-agent-pipeline',
    title: 'Autonomous Vision & LLM Agent Pipeline',
    subtitle: 'Real-time spatial inspection combining OpenCV, World Models, and structured tool-calling agents',
    category: 'ai-vision',
    categoryLabel: 'AI & Vision',
    year: '2025 — 2026',
    role: 'Principal AI & Full-Stack Architect',
    clientOrContext: 'Applied AI R&D & Consulting',
    thumbnail: '/images/projects/ai-vision-agent.svg',
    thumbnailAlt: 'Computer vision bounding-box pipeline paired with multi-step LLM reasoning stack',
    stack: ['Python', 'FastAPI', 'OpenCV', 'LLMs', 'Next.js', 'TypeScript', 'Playwright'],
    summary:
      'End-to-end multimodal inference pipeline routing visual frame telemetry through OpenCV pre-processors into deterministic LLM agent workflows with automated Playwright verification.',
    overview:
      'Modern enterprise automation demands more than stateless chat completions: agents must perceive structured visual states, reason under strict schemas, and execute verifiable actions across web and API boundaries. This platform unifies computer vision feature extraction with multi-step agentic orchestration in a clean TypeScript and Python stack.',
    problem:
      'Pure vision-language prompting suffered from high latency, token waste on raw video frames, and non-deterministic JSON outputs when feeding downstream enterprise APIs. Teams also lacked automated regression testing to verify agent decisions against real browser DOM states.',
    architecture: [
      'Edge & API ingestion service built in FastAPI running OpenCV bounding-box, contour, and keypoint extraction before invoking multimodal LLMs.',
      'Deterministic agent orchestrator enforcing typed schema validation, retry bounds, and world-model state snapshots in PostgreSQL.',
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
          'Keeping heavy CV/Jupyter model workloads isolated in FastAPI containers allowed independent GPU/CPU scaling while preserving sub-100ms web interactions.',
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
    githubUrl: 'https://github.com/applh',
  },
  {
    slug: 'code4marseille-civic-platform',
    title: 'Code4Marseille Civic API & Hackathon Core',
    subtitle: 'High-concurrency Symfony & API Platform backbone built for 200+ civic builders',
    category: 'architecture',
    categoryLabel: 'Architecture',
    year: '2018 — 2024',
    role: 'Lead Software Architect',
    clientOrContext: 'Code4Marseille / 200+ Participants',
    thumbnail: '/images/projects/code4marseille-platform.svg',
    thumbnailAlt: 'API Platform and Symfony microservices topology connecting civic web clients to PostgreSQL and Docker',
    stack: ['Symfony', 'API Platform', 'PHP', 'PostgreSQL', 'Docker', 'OpenAPI', 'React'],
    summary:
      'Designed and shipped the core REST/JSON-LD data hub enabling 200+ developers, designers, and civic teams to build real-time public service applications during Code4Marseille.',
    overview:
      'During the Code4Marseille hackathon in 2018 and subsequent civic engineering sprints, dozens of multidisciplinary teams needed unified, reliable access to municipal datasets, authentication, and geospatial endpoints from hour one. As Lead Software Architect, I designed the modular API backbone and developer onboarding architecture.',
    problem:
      'Civic datasets were fragmented across incompatible formats with zero unified schema, rate protection, or developer documentation. Without a rock-solid API gateway, 200+ hackathon builders would lose half the weekend writing boilerplate ETL scripts instead of shipping working prototypes.',
    architecture: [
      'Domain-driven Symfony core paired with API Platform exposing self-documented OpenAPI / Swagger and JSON-LD endpoints.',
      'Normalized PostgreSQL relational schema with geospatial indexing for LeafletJS interactive civic map layers.',
      'Docker Compose developer environment allowing teams to spin up isolated local stacks in under three minutes.',
      'Role-based JWT authentication and OWASP-hardened input validation across public and organizer endpoints.',
    ],
    decisions: [
      {
        title: 'Adopt API Platform over custom hand-rolled controllers',
        rationale:
          'Automatic OpenAPI documentation, pagination, and serialization let 30+ frontend squads integrate endpoints immediately with zero hand-holding.',
      },
      {
        title: 'Standardize local onboarding via Docker',
        rationale:
          'Eliminated "works on my machine" friction across macOS, Linux, and Windows contributors during tight 48-hour delivery sprints.',
      },
      {
        title: 'Design-pattern driven modular services',
        rationale:
          'Clean separation between ingestion adapters and domain entities allowed rapid post-event handoff to long-term maintainers.',
      },
    ],
    metrics: [
      { label: 'Active Builders Supported', value: '200+' },
      { label: 'Local Stack Boot Time', value: '< 3 min' },
      { label: 'API Documentation Coverage', value: '100% OpenAPI' },
      { label: 'Uptime Across Event', value: '100%' },
    ],
    liveUrl: '#architecture-overview',
    githubUrl: 'https://github.com/applh',
  },
  {
    slug: 'fullstack-lms-mobile-suite',
    title: 'Cross-Platform LMS & Mobile Publishing Suite',
    subtitle: 'Unified 1,000-hour engineering training portal with Flutter Android/iOS companion apps',
    category: 'web-mobile',
    categoryLabel: 'Web & Mobile',
    year: '2019 — 2025',
    role: 'Lead Full-Stack & Mobile Engineer',
    clientOrContext: 'Remote / Digital Nomad Delivery & Training',
    thumbnail: '/images/projects/lms-mobile-suite.svg',
    thumbnailAlt: 'Responsive web learning management dashboard paired with native Flutter mobile companion interface',
    stack: ['Flutter', 'Dart', 'React', 'Vue', 'Laravel', 'PostgreSQL', 'Moodle'],
    summary:
      'Built and operated remote learning platforms and mobile apps published to Google Play and App Store, supporting 1,000-hour full-stack engineering cohorts across five French cities.',
    overview:
      'Delivering intensive 1,000-hour full-stack curricula across Paris, Marseille, Lyon, Toulouse, and Nice—while shipping remote digital-nomad products—required synchronized web coursework, live-coding repositories, and offline-capable mobile companions on both Android and iOS.',
    problem:
      'Off-the-shelf LMS installations created fragmented workflows between Moodle course tracks, markdown technical wikis (DokuWiki), code assessments, and mobile notifications, slowing down both instructors and cohorts.',
    architecture: [
      'Unified Laravel & PostgreSQL API backend bridging Moodle enrollment states, Markdown/DokuWiki knowledge bases, and project evaluations.',
      'Responsive React & Vue instructor dashboards for tracking cohort milestones, live-coding sessions, and sprint reviews.',
      'Cross-platform Flutter mobile client compiled for Google Play and Apple App Store with offline module caching.',
      'Automated Linux VPS & Docker deployment pipeline ensuring consistent availability for distributed remote teams.',
    ],
    decisions: [
      {
        title: 'Single Flutter codebase for Android and iOS',
        rationale:
          'Maintained native 60fps performance and single-team velocity across both mobile stores without duplicating business logic.',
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
    githubUrl: 'https://github.com/applh',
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
    thumbnail: '/images/projects/aviation-core.svg',
    thumbnailAlt: 'High-availability aviation routing telemetry radar and distributed Oracle SQL cluster architecture',
    stack: ['Java', 'C++', 'JavaScript', 'Oracle SQL', 'OOP', 'Design Patterns', 'QA'],
    summary:
      'Engineered and validated 24x7 production software for global airline distribution and European air traffic control across multi-year missions in Sydney, London, Maastricht, and Brussels.',
    overview:
      'Before transitioning to technical training and AI systems, I spent over seven years on mission-critical aviation and defense engineering teams. Working on-site and internationally across Sydney, London, Maastricht, and Brussels, I contributed both hands-on C++/Java/Oracle SQL implementation and Product Ownership.',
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
    githubUrl: 'https://github.com/applh',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    title: 'AI Agents & Data Science',
    summary: 'Applied LLM workflows, spatial intelligence, and visual perception pipelines.',
    items: [
      'Google AI Studio, Antigravity, Comet, GitHub Copilot',
      'LLMs, World Models & Agentic Tool Calling',
      'Computer Vision (OpenCV) & Jupyter Notebooks',
      '3D & Geospatial Visualization (BabylonJS, Blender API, LeafletJS)',
    ],
  },
  {
    index: '02',
    title: 'Languages & Frontend',
    summary: 'Type-safe web interfaces, native mobile clients, and systems programming.',
    items: [
      'TypeScript, JavaScript, React, Next.js & Vue',
      'Python, PHP, Java, C++, C & Dart',
      'Flutter Cross-Platform Mobile (Android & iOS)',
      'Markdown, Moodle & DokuWiki Knowledge Systems',
    ],
  },
  {
    index: '03',
    title: 'Backend & Databases',
    summary: 'High-availability APIs, CMS architecture, and transactional data stores.',
    items: [
      'Symfony, API Platform, Laravel & WordPress',
      'FastAPI, ExpressJS, Supabase & Directus',
      'PostgreSQL, Oracle SQL & Relational Modeling',
      'Object-Oriented Design Patterns & Microservices',
    ],
  },
  {
    index: '04',
    title: 'DevOps, Testing & Security',
    summary: 'Containerized delivery, browser E2E verification, and application hardening.',
    items: [
      'Docker, Git, Jenkins & Linux Server Administration',
      'Dedicated Servers, VPS & Cloud Infrastructure',
      'Playwright Automated End-to-End Testing',
      'OWASP Application Security & CTF / TryHackMe',
    ],
  },
];

export const EXPERIENCE_TIMELINE: ExperienceRole[] = [
  {
    period: '2007 — Present',
    duration: '20+ Years',
    title: 'Full-Stack AI Software Engineer & Technical Trainer',
    organization: 'Freelance Consulting, Engineering & Training',
    location: 'Marseille, Paris, Lyon, Toulouse, Nice · Remote',
    summary:
      'Independent full-stack AI engineering, remote product delivery, technical leadership, and 1,000-hour intensive developer bootcamps.',
    highlights: [
      'Delivered 1,000-hour operational Full-Stack Developer bootcamps (Symfony, WordPress, OOP, Design Patterns, Agile, Live Coding) for Epitech, Simplon, WebForce3, 3WAcademy, and IESA Multimedia since 2009.',
      'Launched and directed regional training campuses: WebForce3 Marseille & Aix-en-Provence (2017) and 3WAcademy Marseille (2014), overseeing teams, budgets, and outreach.',
      'Co-organized WordPress Meetups & WordCamps (200+ participants) and served as Software Architect for the Code4Marseille Hackathon (200+ participants, Symfony + API Platform).',
      'Built and shipped remote web & mobile applications (Vue, React, TypeScript, Python, PHP, Laravel, PostgreSQL, Docker) to Google Play and App Store.',
    ],
  },
  {
    period: '1998 — 2006',
    duration: '7+ Years',
    title: 'Full-Stack Software Engineer & Consultant',
    organization: 'ESN / Enterprise Permanent Missions',
    location: 'Sydney · London · Maastricht · Brussels · France',
    summary:
      'Critical 24x7 production systems, international R&D delivery, Product Ownership, technical specifications, and QA validation campaigns.',
    highlights: [
      'Architected and maintained 24x7 mission-critical software across international aviation, air traffic, and defense programs.',
      'Acted as Product Owner and systems engineer across functional specifications, acceptance criteria, and multi-site client deployments.',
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
        stack: 'JavaScript, C++, Oracle SQL',
      },
      {
        client: 'Eurocontrol',
        period: '1999 · 2+ years',
        team: '3 engineers',
        stack: 'JavaScript, Visual C++',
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

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectItem | null;
  next: ProjectItem | null;
} {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? PROJECTS[idx - 1] : null,
    next: idx < PROJECTS.length - 1 ? PROJECTS[idx + 1] : null,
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
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactInput, string>>;
}

export function validateContactInput(input: ContactInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactInput, string>> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (message.length < 10) {
    errors.message = 'Please include a short message (at least 10 characters).';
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
