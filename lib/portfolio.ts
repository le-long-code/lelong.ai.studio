import type { Locale } from './i18n';

export type ProjectCategory = 'all' | 'ai-vision' | 'architecture' | 'web-mobile';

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

export const PROFILE_FR: ProfileData = {
  ...PROFILE,
  headline: 'Ingénieur Logiciel Full-Stack, IA & Formateur Technique',
  education: 'Diplôme d’Ingénieur en Informatique — ENSIMAG',
  bio: 'Ingénieur diplômé de l’ENSIMAG avec plus de 25 ans d’expérience dans la conception de systèmes critiques 24h/24, d’applications web et mobiles à distance et d’architectures d’IA appliquée (RAG, Vision par ordinateur, LLM et workflows agentiques), complétée par des formations intensives de 1 000 heures en France.',
  languages: ['Français (Courant)', 'Anglais (Professionnel)'],
  softSkills: [
    'Gestion de projet Agile',
    'Travail d’équipe, leadership et autonomie',
    'Pédagogie, communication et mentorat',
    'Management : projets, équipes, plannings, budgets et ressources',
    'Adaptabilité et résolution de problèmes',
  ],
  interests: ['Randonnée', 'Natation', 'Photographie', 'Cinéma'],
  practicalDetails: ['Permis B', 'Nationalité française'],
  keyMetrics: [
    { value: '25+ ans', label: 'Ingénierie en production' },
    { value: '1 000 h', label: 'Cursus Full-Stack intensifs' },
    { value: '200+', label: 'Participants Meetups, WordCamps & Hackathons' },
    { value: '24h/24', label: 'Fiabilité systèmes aériens' },
  ],
};

export const PROJECT_CATEGORIES: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: 'ai-vision', label: 'AI & Vision' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'web-mobile', label: 'Web & Mobile' },
];

export const PROJECT_CATEGORIES_FR: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'Tous les projets' },
  { id: 'ai-vision', label: 'IA & Vision' },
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
    thumbnail: '/images/projects/ai-vision-team.jpg',
    thumbnailAlt: 'Inclusive team of three engineers collaborating indoors at a sunlit AI computer vision bench with a precision optical lens, calibration target, and live bounding-box telemetry',
    sceneSetting: 'indoor',
    mediaCaption: 'Indoor applied AI studio · Inclusive cross-functional engineering review',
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
    thumbnail: '/images/projects/community-hackathon-team.jpg',
    thumbnailAlt: 'Diverse team of four software builders including a wheelchair-using engineer collaborating indoors around a glass microservices diagram during a hackathon',
    sceneSetting: 'indoor',
    mediaCaption: 'Indoor community tech loft · Accessible, inclusive hackathon architecture session',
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
    slug: 'ai-vision-agent-pipeline',
    title: 'Pipeline Autonome Vision, RAG & Agents LLM',
    subtitle: 'Inspection spatiale en temps réel associant OpenCV, RAG, World Models et workflows agentiques structurés',
    category: 'ai-vision',
    categoryLabel: 'IA & Vision',
    year: '2025 — 2026',
    role: 'Architecte Principal IA & Full-Stack',
    clientOrContext: 'R&D IA Appliquée & Conseil',
    thumbnail: '/images/projects/ai-vision-team.jpg',
    thumbnailAlt: 'Équipe inclusive de trois ingénieurs collaborant en intérieur dans un studio de vision par ordinateur autour d’une mire optique calibrée et d’une télémétrie en direct',
    sceneSetting: 'indoor',
    mediaCaption: 'Studio IA intérieur · Revue technique collaborative et inclusive',
    stack: ['Python', 'FastAPI', 'OpenCV', 'RAG', 'LLMs', 'Next.js', 'TypeScript', 'Playwright'],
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
    year: '2018 — 2024',
    role: 'Architecte Logiciel Principal & Co-Organisateur',
    clientOrContext: 'Meetups · WordCamps WordPress · Hackathons (200+ participants)',
    thumbnail: '/images/projects/community-hackathon-team.jpg',
    thumbnailAlt: 'Équipe diverse de quatre développeurs incluant un ingénieur en fauteuil roulant échangeant en intérieur devant un tableau en verre sur une architecture microservices',
    sceneSetting: 'indoor',
    mediaCaption: 'Loft communautaire intérieur · Session d’architecture hackathon inclusive et accessible',
    stack: ['Symfony', 'WordPress', 'Go', 'PHP', 'PostgreSQL', 'Docker', 'React'],
    summary:
      'Conception et déploiement d’une infrastructure web et API modulaire ayant soutenu plus de 200 développeurs, organisateurs et intervenants lors de Meetups, WordCamps et Hackathons.',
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

export const SKILL_GROUPS_FR: SkillGroup[] = [
  {
    index: '01',
    title: 'Agents IA & Data Science',
    summary: 'Workflows LLM appliqués, pipelines RAG et visualisation spatiale ou 3D.',
    items: [
      'Agents IA : Google AI Studio, Antigravity, Comet',
      'IA & Data Science : RAG, Jupyter Notebooks, Vision par ordinateur (OpenCV), LLMs, World Models',
      'Visualisation de données : LeafletJS, BabylonJS, API Blender',
      'Architecture : Programmation Orientée Objet, Design Patterns & Microservices',
    ],
  },
  {
    index: '02',
    title: 'Langages & Frontend',
    summary: 'Développement polyglotte, interfaces réactives et applications mobiles multiplateformes.',
    items: [
      'Langages : Go, TypeScript/JS, Python, PHP, Markdown',
      'Frameworks Frontend : React, Vue',
      'Applications Web & Mobiles : Flutter, Android (Google Play & App Store)',
      'Plateformes pédagogiques : Moodle & systèmes Markdown',
    ],
  },
  {
    index: '03',
    title: 'Backend & Bases de données',
    summary: 'API haute disponibilité, frameworks web full-stack, CMS et bases SQL.',
    items: [
      'Frameworks Backend : FastAPI, NextJS, ExpressJS, Symfony, Laravel',
      'Plateformes CMS : WordPress',
      'Bases de données : SQL, PostgreSQL & Oracle SQL',
      'Produit & Qualité : Spécifications fonctionnelles, validation QA & méthodes Agiles',
    ],
  },
  {
    index: '04',
    title: 'DevOps, Tests & Sécurité',
    summary: 'CI/CD conteneurisé, administration système, tests automatisés et sécurité OWASP.',
    items: [
      'DevOps & CI/CD : Docker, Git, Jenkins & Linux',
      'Infrastructure : Serveurs dédiés, VPS & administration Cloud',
      'Tests automatisés : Vérification End-to-End avec Playwright',
      'Cybersécurité : Sécurité applicative OWASP & Capture The Flag / TryHackMe',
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

export const EXPERIENCE_TIMELINE_FR: ExperienceRole[] = [
  {
    period: '2007 — 2027',
    duration: '20+ ans',
    title: 'Ingénieur Logiciel Full-Stack & IA · Formateur Technique',
    organization: 'Conseil Indépendant & Formation',
    location: 'Marseille, Paris, Lyon, Toulouse, Nice · Remote / Digital Nomad',
    summary:
      'Activité indépendante de conseil en architecture logicielle, formation intensive de développeurs et réalisation à distance d’applications web et mobiles.',
    highlights: [
      'Animation de formations intensives opérationnelles de 1 000 heures (Développeur Web Fullstack, Symfony, WordPress, Live Coding, POO, Design Patterns, Agile) pour Epitech, Simplon, WebForce3, 3WAcademy et IESA Multimédia à Marseille, Paris, Lyon, Toulouse et Nice depuis 2009.',
      'Ouverture et direction opérationnelle d’agences de formation (prospection, gestion de projets et management d’équipes) : WebForce3 Marseille & Aix-en-Provence (2017) et 3WAcademy Marseille (2014).',
      'Co-organisation de Meetups techniques, WordCamps WordPress et Hackathons réunissant plus de 200 participants.',
      'Développement d’applications web et mobiles à distance (Vue, React, TypeScript/JS, Python, PHP, Laravel, PostgreSQL, Docker, Moodle, Markdown) publiées sur Google Play et Apple App Store.',
    ],
  },
  {
    period: '1998 — 2006',
    duration: '7+ ans',
    title: 'Ingénieur Logiciel Full-Stack & Consultant',
    organization: 'ESN / Missions Grands Comptes en CDI',
    location: 'Sydney · Londres · Maastricht · Bruxelles',
    summary:
      'Applications critiques en production 24h/24, projets R&D internationaux à distance, Product Ownership, spécifications fonctionnelles et campagnes de validation et tests.',
    highlights: [
      'Conception et maintenance de logiciels critiques en production 24h/24 et projets R&D internationaux selon les principes POO, Design Patterns et méthodes Agiles.',
      'Rôle de Product Owner : pilotage de projet, rédaction des spécifications fonctionnelles et conduite des campagnes de tests sur sites internationaux (Sydney, Londres, Maastricht, Bruxelles).',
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
