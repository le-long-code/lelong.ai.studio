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
  bio: 'ENSIMAG-trained software engineer with 25+ years building 24x7 mission-critical systems, remote web & mobile products, and applied AI architectures (RAG, Computer Vision, LLMs, and agentic workflows)—alongside 1,000-hour full-stack bootcamps across France.',
  portfolioUrl: 'https://lelong.ai.studio/',
  linkedinUrl: 'https://www.linkedin.com/in/le-long-ai-engineer',
  githubUrl: 'https://github.com/le-long-code',
  cvPdfUrl: '/assets/aistudio/CV-LE-Long-2612_5496668b.pdf',
  languages: ['French (Fluent)', 'English (Professional)'],
  softSkills: [
    'Agile Project Delivery',
    'Teamwork, Leadership & Autonomy',
    'Pedagogy, Communication & Mentorship',
    'Management: Projects, Teams, Schedules, Budgets & Resources',
    'Adaptability & Problem Solving',
  ],
  interests: ['Hiking', 'Swimming', 'Photography', 'Cinema'],
  practicalDetails: ['Driver’s License B', 'French Nationality'],
  keyMetrics: [
    { value: '25+ yrs', label: 'Production Engineering' },
    { value: '1,000 hrs', label: 'Full-Stack Curriculum Scale' },
    { value: '200+', label: 'Meetup, WordCamp & Hackathon Builders' },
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
    title: 'Autonomous Vision, RAG & LLM Agent Pipeline',
    subtitle: 'Real-time spatial inspection combining OpenCV, RAG, World Models, and structured AI agent workflows',
    category: 'ai-vision',
    categoryLabel: 'AI & Vision',
    year: '2025 — 2026',
    role: 'Principal AI & Full-Stack Architect',
    clientOrContext: 'Applied AI R&D & Consulting',
    thumbnail: '/images/projects/ai-vision-agent.svg',
    thumbnailAlt: 'Computer vision bounding-box pipeline paired with multi-step LLM reasoning stack',
    stack: ['Python', 'FastAPI', 'OpenCV', 'RAG', 'LLMs', 'Next.js', 'TypeScript', 'Playwright'],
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
    year: '2018 — 2024',
    role: 'Lead Software Architect & Co-Organizer',
    clientOrContext: 'Meetups · WordPress WordCamps · Hackathons (200+ Participants)',
    thumbnail: '/images/projects/code4marseille-platform.svg',
    thumbnailAlt: 'Symfony and microservices architecture connecting web clients to SQL databases and Docker',
    stack: ['Symfony', 'WordPress', 'Go', 'PHP', 'PostgreSQL', 'Docker', 'React'],
    summary:
      'Designed and shipped modular web and API infrastructure supporting 200+ developers, organizers, and speakers across community Meetups, WordPress WordCamps, and collaborative Hackathons.',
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
    thumbnail: '/images/projects/lms-mobile-suite.svg',
    thumbnailAlt: 'Responsive web learning management dashboard paired with native Flutter mobile companion interface',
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
    thumbnail: '/images/projects/aviation-core.svg',
    thumbnailAlt: 'High-availability aviation routing telemetry radar and distributed Oracle SQL cluster architecture',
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

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    title: 'AI Agents & Data Science',
    summary: 'Applied LLM workflows, retrieval pipelines, and spatial & 3D intelligence.',
    items: [
      'AI Agents: Google AI Studio, Antigravity, Comet',
      'AI & Data Science: RAG, Jupyter Notebooks, Computer Vision (OpenCV), LLMs, World Models',
      'Data Visualization: LeafletJS, BabylonJS, Blender API',
      'Architecture: Object-Oriented Programming, Design Patterns & Microservices',
    ],
  },
  {
    index: '02',
    title: 'Languages & Frontend',
    summary: 'Multi-language engineering, modern reactive UIs, and cross-platform mobile apps.',
    items: [
      'Languages: Go, TypeScript/JS, Python, PHP, Markdown',
      'Frontend Frameworks: React, Vue',
      'Web & Mobile Apps: Flutter, Android (Google Play & App Store)',
      'Learning Platforms: Moodle & Markdown Systems',
    ],
  },
  {
    index: '03',
    title: 'Backend & Databases',
    summary: 'High-availability APIs, full-stack web frameworks, CMS platforms, and SQL stores.',
    items: [
      'Backend Frameworks: FastAPI, NextJS, ExpressJS, Symfony, Laravel',
      'CMS Platforms: WordPress',
      'Databases: SQL, PostgreSQL & Oracle SQL',
      'Delivery & Product: Functional Specifications, QA Validation & Agile Methods',
    ],
  },
  {
    index: '04',
    title: 'DevOps, Testing & Security',
    summary: 'Containerized CI/CD, server administration, automated browser testing, and OWASP security.',
    items: [
      'DevOps & CI/CD: Docker, Git, Jenkins & Linux',
      'Infrastructure: Dedicated Servers, VPS & Cloud Administration',
      'Automated Testing: Playwright End-to-End Verification',
      'CyberSecurity: OWASP Application Security & Capture The Flag / TryHackMe',
    ],
  },
];

export const EXPERIENCE_TIMELINE: ExperienceRole[] = [
  {
    period: '2007 — 2027',
    duration: '20+ Years',
    title: 'Full-Stack AI Software Engineer & Technical Trainer',
    organization: 'Freelance Consulting & Training',
    location: 'Marseille, Paris, Lyon, Toulouse, Nice · Remote / Digital Nomad',
    summary:
      'Freelance business development in consulting and intensive developer training, alongside remote web and mobile application engineering.',
    highlights: [
      'Delivered 1,000-hour intensive operational Full-Stack Developer bootcamps (Web Fullstack, Symfony framework, WordPress CMS, Live Coding, OOP, Design Patterns, Agile methods) for Epitech, Simplon, WebForce3, 3WAcademy, and IESA Multimedia across Marseille, Paris, Lyon, Toulouse, and Nice since 2009.',
      'Opened regional training agencies and served as operational director for prospecting, project management, and team leadership: WebForce3 Marseille & Aix-en-Provence (2017) and 3WAcademy Marseille (2014).',
      'Co-organized tech Meetups, WordPress WordCamps, and Hackathons gathering 200+ participants.',
      'Developed remote web & mobile applications (Vue, React, TypeScript/JS, Python, PHP, Laravel, PostgreSQL, Docker, Moodle, Markdown) published to Google Play and Apple App Store.',
    ],
  },
  {
    period: '1998 — 2006',
    duration: '7+ Years',
    title: 'Full-Stack Software Engineer & Consultant',
    organization: 'ESN / Permanent Enterprise Missions',
    location: 'Sydney · London · Maastricht · Brussels',
    summary:
      'Critical 24x7 production applications, international remote R&D projects, Product Ownership, functional specifications, and validation & testing campaigns.',
    highlights: [
      'Engineered 24x7 critical production software and international remote R&D initiatives applying Object-Oriented Programming, Design Patterns, and Agile methods.',
      'Served as Product Owner handling project management, functional specifications, and QA validation campaigns across international client sites (Sydney, London, Maastricht, Brussels).',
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
