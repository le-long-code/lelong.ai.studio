import type { Locale } from './i18n';
import {
  getExperienceTimeline,
  getProfile,
  getProjects,
  getSkillGroups,
  type ExperienceRole,
} from './portfolio';

export interface CvSkillCategory {
  category: string;
  items: string[];
  keywords: string;
}

export interface CvProjectHighlight {
  slug: string;
  title: string;
  year: string;
  role: string;
  summary: string;
  stack: string;
  url?: string;
}

export interface CvEducationItem {
  degree: string;
  institution: string;
  details: string;
}

export interface AtsBestPracticeItem {
  title: string;
  detail: string;
}

export interface CvDocument {
  locale: Locale;
  printFilenameTitle: string;
  eyebrow: string;
  backToPortfolioLabel: string;
  printPdfButtonLabel: string;
  staticPdfLabel: string;
  staticPdfUrl: string;
  atsTipsToggleLabel: string;
  atsTipsHeading: string;
  atsTipsIntro: string;
  atsTips: AtsBestPracticeItem[];
  contactBar: {
    locationLabel: string;
    locationValue: string;
    websiteLabel: string;
    websiteUrl: string;
    linkedinLabel: string;
    linkedinUrl: string;
    githubLabel: string;
    githubUrl: string;
    availabilityLabel: string;
    availabilityValue: string;
  };
  name: string;
  headline: string;
  headings: {
    summary: string;
    skills: string;
    experience: string;
    keyClients: string;
    projects: string;
    education: string;
    languagesAndDetails: string;
  };
  summary: string;
  skillCategories: CvSkillCategory[];
  experience: ExperienceRole[];
  selectedProjects: CvProjectHighlight[];
  education: CvEducationItem[];
  softSkillsLabel: string;
  softSkills: string[];
  languagesLabel: string;
  languages: string[];
  detailsLabel: string;
  details: string[];
  interestsLabel: string;
  interests: string[];
}

export function getCvPrintFilenameTitle(locale: Locale): string {
  return locale === 'fr'
    ? 'CV-LE-Long-FR-Ingenieur-IA-Fullstack'
    : 'CV-LE-Long-EN-AI-Software-Engineer';
}

export function getAtsBestPractices(locale: Locale): AtsBestPracticeItem[] {
  if (locale === 'fr') {
    return [
      {
        title: 'Mise en page linéaire sur 1 colonne à l’impression',
        detail:
          'Lors de l’export PDF, la page bascule automatiquement sur une colonne unique sans barres latérales ni cadres superposés afin que les logiciels ATS lisent chaque rubrique dans l’ordre exact.',
      },
      {
        title: 'Désactiver « En-têtes et pieds de page » du navigateur',
        detail:
          'Dans la boîte de dialogue d’impression (Enregistrer au format PDF), décochez « En-têtes et pieds de page » et conservez le format A4 avec des marges par défaut pour éviter l’ajout d’URL ou de numéros de page parasites.',
      },
      {
        title: 'Texte sélectionnable et polices standard sans ligatures',
        detail:
          'Tout le contenu est du texte HTML réel (aucune image de texte ni barre de niveau graphique) rendu en police sans-serif standard à l’impression pour garantir une extraction fiable à 100 %.',
      },
      {
        title: 'Intitulés de sections reconnus et mots-clés explicites',
        detail:
          'Les titres normalisés (Profil, Compétences techniques, Expérience professionnelle, Formation, Langues) et les technologies séparées par des virgules maximisent le taux d’analyse automatique.',
      },
      {
        title: 'Liens complets lisibles dans le corps du document',
        detail:
          'Les URL LinkedIn, GitHub et du portfolio sont affichées en clair dans l’en-tête du CV imprimé plutôt que cachées derrière des icônes.',
      },
    ];
  }

  return [
    {
      title: 'Single-column linear flow in Print / PDF mode',
      detail:
        'When printing to PDF, this page automatically switches to a strict single-column layout so ATS parsers (Workday, Greenhouse, Lever, Taleo) read every section in exact top-to-bottom order.',
    },
    {
      title: 'Uncheck browser "Headers and footers"',
      detail:
        'In your browser Print dialog (Destination: Save as PDF), uncheck "Headers and footers" and keep A4 or Letter size with standard margins so page URLs and timestamps do not pollute parsed text.',
    },
    {
      title: '100% selectable text with ligatures disabled',
      detail:
        'Every word is native semantic text (no rasterized text, skill bars, or decorative icons in print) rendered in clean system sans-serif without ligatures for reliable PDF text extraction.',
    },
    {
      title: 'Standard ATS section headings & comma-separated keywords',
      detail:
        'Uses conventional titles (Professional Summary, Technical Skills, Professional Experience, Education, Languages) and plain comma-separated tech keywords rather than visual rating dots.',
    },
    {
      title: 'Full visible URLs inside the document body',
      detail:
        'Portfolio, LinkedIn, and GitHub URLs print explicitly as selectable links in the document header rather than relying on icon-only links.',
    },
  ];
}

export function getCvDocument(locale: Locale = 'en'): CvDocument {
  const profile = getProfile(locale);
  const timeline = getExperienceTimeline(locale);
  const skillGroups = getSkillGroups(locale);
  const projects = getProjects(locale);

  const skillCategories: CvSkillCategory[] = skillGroups.map((group) => ({
    category: group.title,
    items: group.items,
    keywords: group.items.join(' · '),
  }));

  const selectedProjects: CvProjectHighlight[] = projects.slice(0, 4).map((project) => ({
    slug: project.slug,
    title: project.title,
    year: project.year,
    role: project.role,
    summary: project.summary,
    stack: project.stack.join(', '),
    url: project.liveUrl && project.liveUrl.startsWith('http') ? project.liveUrl : undefined,
  }));

  if (locale === 'fr') {
    return {
      locale: 'fr',
      printFilenameTitle: getCvPrintFilenameTitle('fr'),
      eyebrow: 'Curriculum Vitae · Version optimisée ATS & Impression PDF',
      backToPortfolioLabel: 'Retour au portfolio',
      printPdfButtonLabel: 'Imprimer / Enregistrer en PDF',
      staticPdfLabel: 'PDF statique archivé',
      staticPdfUrl: profile.cvPdfUrl,
      atsTipsToggleLabel: 'Conseils export PDF compatible ATS',
      atsTipsHeading: 'Bonnes pratiques pour un PDF 100 % compatible ATS',
      atsTipsIntro:
        'Cette page applique automatiquement une mise en page dédiée dès que vous cliquez sur « Imprimer / Enregistrer en PDF » :',
      atsTips: getAtsBestPractices('fr'),
      contactBar: {
        locationLabel: 'Mobilité',
        locationValue: 'France · Remote / International',
        websiteLabel: 'Site web',
        websiteUrl: 'https://lelong.ai.studio',
        linkedinLabel: 'LinkedIn',
        linkedinUrl: profile.linkedinUrl,
        githubLabel: 'GitHub',
        githubUrl: profile.githubUrl,
        availabilityLabel: 'Disponibilité',
        availabilityValue: 'Architecture Google AI Studio · Agents IA · Conseil Full-Stack & Bootcamps',
      },
      name: profile.name,
      headline: profile.headline,
      headings: {
        summary: 'Profil professionnel',
        skills: 'Compétences techniques',
        experience: 'Expérience professionnelle',
        keyClients: 'Missions clients principales',
        projects: 'Réalisations & Projets sélectionnés',
        education: 'Formation',
        languagesAndDetails: 'Langues, Leadership & Informations complémentaires',
      },
      summary: profile.bio,
      skillCategories,
      experience: timeline,
      selectedProjects,
      education: [
        {
          degree: 'Diplôme d’Ingénieur en Informatique (Bac +5)',
          institution: 'ENSIMAG — Grenoble INP',
          details: 'Génie logiciel, systèmes distribués, algorithmique et architectures temps réel.',
        },
      ],
      softSkillsLabel: 'Leadership & Gestion de projet',
      softSkills: profile.softSkills,
      languagesLabel: 'Langues',
      languages: profile.languages,
      detailsLabel: 'Informations pratiques',
      details: profile.practicalDetails,
      interestsLabel: 'Centres d’intérêt',
      interests: profile.interests,
    };
  }

  return {
    locale: 'en',
    printFilenameTitle: getCvPrintFilenameTitle('en'),
    eyebrow: 'Curriculum Vitae · ATS-Ready & Print-to-PDF Edition',
    backToPortfolioLabel: 'Back to Portfolio',
    printPdfButtonLabel: 'Print / Save as PDF',
    staticPdfLabel: 'Archived Static PDF',
    staticPdfUrl: profile.cvPdfUrl,
    atsTipsToggleLabel: 'ATS PDF Export Best Practices',
    atsTipsHeading: 'How to Export a 100% ATS-Compatible PDF',
    atsTipsIntro:
      'Clicking "Print / Save as PDF" activates a dedicated ATS-friendly print stylesheet automatically:',
    atsTips: getAtsBestPractices('en'),
    contactBar: {
      locationLabel: 'Location',
      locationValue: 'France · Remote / International',
      websiteLabel: 'Website',
      websiteUrl: 'https://lelong.ai.studio',
      linkedinLabel: 'LinkedIn',
      linkedinUrl: profile.linkedinUrl,
      githubLabel: 'GitHub',
      githubUrl: profile.githubUrl,
      availabilityLabel: 'Focus',
      availabilityValue: 'Google AI Studio Architecture · AI Agents · Full-Stack & Bootcamp Coaching',
    },
    name: profile.name,
    headline: profile.headline,
    headings: {
      summary: 'Professional Summary',
      skills: 'Technical Skills',
      experience: 'Professional Experience',
      keyClients: 'Key Client Engagements',
      projects: 'Selected Projects & Initiatives',
      education: 'Education',
      languagesAndDetails: 'Languages, Leadership & Additional Information',
    },
    summary: profile.bio,
    skillCategories,
    experience: timeline,
    selectedProjects,
    education: [
      {
        degree: 'Master of Engineering in Computer Science (Diplôme d’Ingénieur)',
        institution: 'ENSIMAG — Grenoble INP, France',
        details: 'Software engineering, distributed systems, algorithms, and critical systems architecture.',
      },
    ],
    softSkillsLabel: 'Leadership & Management',
    softSkills: profile.softSkills,
    languagesLabel: 'Languages',
    languages: profile.languages,
    detailsLabel: 'Practical Details',
    details: profile.practicalDetails,
    interestsLabel: 'Interests',
    interests: profile.interests,
  };
}

export interface CompactCvSkillLine {
  category: string;
  keywords: string;
}

export interface CompactCvExperienceItem {
  period: string;
  duration: string;
  title: string;
  organization: string;
  bullets: string[];
}

export interface CompactCvInfoItem {
  label: string;
  text: string;
}

export interface CompactCvDocument {
  locale: Locale;
  printFilenameTitle: string;
  eyebrow: string;
  backToPortfolioLabel: string;
  switchToStandardLabel: string;
  printPdfButtonLabel: string;
  atsTipsToggleLabel: string;
  atsTipsHeading: string;
  atsTipsIntro: string;
  atsTips: AtsBestPracticeItem[];
  name: string;
  headline: string;
  locationLine: string;
  focusLine: string;
  websiteUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  headings: {
    summary: string;
    skills: string;
    experience: string;
    educationAndInfo: string;
  };
  summary: string;
  skillLines: CompactCvSkillLine[];
  experience: CompactCvExperienceItem[];
  infoItems: CompactCvInfoItem[];
}

export function getCompactCvPrintFilenameTitle(locale: Locale): string {
  return locale === 'fr'
    ? 'CV-LE-Long-FR-1Page-Ingenieur-IA-Fullstack'
    : 'CV-LE-Long-EN-1Page-AI-Software-Engineer';
}

export function getCompactCvDocument(locale: Locale = 'en'): CompactCvDocument {
  const profile = getProfile(locale);

  if (locale === 'fr') {
    return {
      locale: 'fr',
      printFilenameTitle: getCompactCvPrintFilenameTitle('fr'),
      eyebrow: 'Curriculum Vitae · Édition Compacte 1 Page (Benchmark ATS)',
      backToPortfolioLabel: 'Retour au portfolio',
      switchToStandardLabel: 'Comparer avec la version standard (2 pages)',
      printPdfButtonLabel: 'Imprimer / PDF 1 Page',
      atsTipsToggleLabel: 'Conseils export PDF 1 page',
      atsTipsHeading: 'Bonnes pratiques appliquées à cette édition 1 page',
      atsTipsIntro:
        'Cette variante condense plus de 25 ans d’expérience sur une seule page A4 compatible ATS en éliminant les doublons :',
      atsTips: getAtsBestPractices('fr'),
      name: profile.name,
      headline:
        'Architecte Google AI Studio · Ingénieur Agents IA FullStack · Formateur Bootcamps',
      locationLine: 'France · Remote / International',
      focusLine:
        'Architecture AI Studio · Agents IA & RAG · Freelance FullStack & Formations Bootcamps',
      websiteUrl: 'https://lelong.ai.studio',
      linkedinUrl: 'https://www.linkedin.com/in/le-long-ai-engineer',
      githubUrl: 'https://github.com/le-long-code',
      headings: {
        summary: 'Profil',
        skills: 'Compétences clés',
        experience: 'Expérience professionnelle (25+ ans)',
        educationAndInfo: 'Formation, Langues & Informations',
      },
      summary:
        'Ingénieur Logiciel ENSIMAG (25+ ans d’expérience, dont systèmes critiques 24h/24) alliant architecture Google AI Studio (fondateur F.R.A.I.S.E), coaching bootcamps Agents IA (formations.ai.studio), RAG...',
      skillLines: [
        {
          category: 'AI Studio & Agents IA',
          keywords: 'Google AI Studio, Antigravity, API Gemini, RAG',
        },
        {
          category: 'Design Patterns, POO, Microservices, Product Ownership Agile',
          keywords: '',
        },
        {
          category: 'Backend, API & Data',
          keywords: 'FastAPI, NextJS, Symfony, Laravel, PostgreSQL',
        },
        {
          category: 'Web & Mobile',
          keywords:
            'TypeScript, JavaScript, Python, Go, PHP, NextJS, React, Vue, Android',
        },
        {
          category: 'DevOps & Sécurité & QA',
          keywords:
            'Playwright, Docker, Linux / admin VPS, Sécurité OWASP, RGPD',
        },
      ],
      experience: [
        {
          period: '2026',
          duration: '',
          title: 'Fondateur, Architecte Google AI Studio & Coach Agents IA',
          organization:
            'F.R.A.I.S.E (fraise.ai.studio) · Formations AI Studio (formations.ai.studio)',
          bullets: [
            'Fondateur du réseau F.R.A.I.S.E (fraise.ai.studio) réunissant des ingénieurs Google AI Studio freelances autour de standards de production vérifiés.',
            'Conception et coaching de bootcamps Agents IA (formations.ai.studio) : tranches verticales Agiles, Google AI Studio, Antigravity et tests automatisés.',
            'Architecture de pipelines multimodaux Vision, RAG & Agents LLM (API Gemini, OpenCV, FastAPI, Next.js, isolation API serveur et suites E2E Playwright).',
          ],
        },
        {
          period: '2007 — 2025',
          duration: '18+ ans',
          title: 'Ingénieur FullStack, Mobile & Formateur Bootcamps',
          organization:
            'Freelance · Epitech · WebForce3 · 3WAcademy · Simplon · IESA',
          bullets: [
            'Formateur sur bootcamps intensifs 1 000 h (Web Fullstack, POO, Design Patterns, Agile)',
            "Ouverture et développement business d’agences en France : prospection, budgets, réalisation de projets et management d'équipes.",
            "Responsable organisation d'événements tech (Meetups, WordCamps & Hackathons - 200+ participants).",
            'Administration serveurs Linux/VPS.',
            'Conception et développement applications mobile (Play Store & App Store)',
          ],
        },
        {
          period: '1998 — 2006',
          duration: '7+ ans',
          title: 'Ingénieur Logiciel Senior & Product Owner',
          organization: 'ESN / Grands Comptes',
          bullets: [
            'Développement FullStack / WebApps / Java / C++ / Oracle SQL',
            'Product Owner : spécifications et validation QA, apps critiques en production 24h/24, cloud international.',
            'Références : Amadeus + Qantas + British Airways, Air France, Eurocontrol, Thomson CSF (Confidentiel Défense).',
          ],
        },
      ],
      infoItems: [
        {
          label: 'Formation',
          text: 'Diplôme d’Ingénieur en Informatique (Bac +5) — ENSIMAG, Grenoble INP',
        },
        {
          label: 'Langues',
          text: 'Français (Courant), Anglais (Professionnel)',
        },
        {
          label: 'Informations',
          text: 'Permis B',
        },
      ],
    };
  }

  return {
    locale: 'en',
    printFilenameTitle: getCompactCvPrintFilenameTitle('en'),
    eyebrow: 'Curriculum Vitae · 1-Page Compact Edition (Benchmark)',
    backToPortfolioLabel: 'Back to Portfolio',
    switchToStandardLabel: 'Compare with Standard Edition (2 pages)',
    printPdfButtonLabel: 'Print / 1-Page PDF',
    atsTipsToggleLabel: '1-Page PDF Export Tips',
    atsTipsHeading: 'How This 1-Page Edition Fits 25+ Years Cleanly',
    atsTipsIntro:
      'Designed to benchmark a strict single-page A4 ATS resume by removing cross-section duplication while keeping core credibility:',
    atsTips: getAtsBestPractices('en'),
    name: profile.name,
    headline: 'Google AI Studio Architect · Full-Stack AI Agent Engineer · Bootcamp Coach',
    locationLine: 'France · Remote / International',
    focusLine: 'AI Studio Architecture · AI Agents & RAG · Full-Stack & Bootcamp Coaching',
    websiteUrl: 'https://lelong.ai.studio',
    linkedinUrl: profile.linkedinUrl,
    githubUrl: profile.githubUrl,
    headings: {
      summary: 'Summary',
      skills: 'Technical Skills',
      experience: 'Experience (25+ Years)',
      educationAndInfo: 'Education, Languages & Details',
    },
    summary:
      'ENSIMAG Software Engineer (25+ years, including 24x7 mission-critical aviation systems) uniting Google AI Studio ecosystem architecture (F.R.A.I.S.E founder), AI agent bootcamp coaching (formations.ai.studio), and production RAG, Computer Vision, and Next.js / TypeScript delivery.',
    skillLines: [
      {
        category: 'AI Studio & Agents',
        keywords:
          'Google AI Studio, F.R.A.I.S.E, Antigravity, Gemini API, RAG, Tool Calling, Structured Outputs, World Models, OpenCV, Jupyter',
      },
      {
        category: 'Web & Mobile',
        keywords:
          'TypeScript, JavaScript, Python, Go, PHP, NextJS (App Router), React, Vue, Tailwind CSS, Flutter & Android (Play / App Store)',
      },
      {
        category: 'Backend & Data',
        keywords:
          'FastAPI, ExpressJS, NextJS Route Handlers, Symfony, Laravel, PostgreSQL, Oracle SQL, OOP Design Patterns, Microservices, Product Ownership',
      },
      {
        category: 'QA, DevOps & Security',
        keywords:
          'Playwright E2E, node:test, Docker, Jenkins, Git, Linux / VPS / Dedicated Servers, OWASP Security, GDPR / LCEN, Agile Vertical Slicing',
      },
    ],
    experience: [
      {
        period: '2024 — 2026',
        duration: 'Current',
        title: 'Founder, Google AI Studio Architect & AI Agent Coach',
        organization: 'F.R.A.I.S.E (fraise.ai.studio) · Formations AI Studio (formations.ai.studio)',
        bullets: [
          'Founded F.R.A.I.S.E for freelance AI Studio engineers and launched formations.ai.studio (free & paid bootcamps on AI agents and vertical slicing).',
          'Architected multimodal Vision, RAG & LLM agent pipelines (OpenCV, FastAPI, Gemini API, Next.js, typed schemas & Playwright E2E regression suites).',
        ],
      },
      {
        period: '2007 — 2025',
        duration: '18+ yrs',
        title: 'Full-Stack & Mobile Engineer · Operational Bootcamp Director',
        organization: 'Independent Consulting · WebForce3 · 3WAcademy · Epitech · Simplon · IESA',
        bullets: [
          'Delivered 1,000-hour Full-Stack bootcamps (Symfony, WordPress, Live Coding, OOP, Design Patterns, Agile) across 5 French cities since 2009; co-organized Meetups, WordCamps & Hackathons (200+ builders).',
          'Opened & directed regional training agencies (WebForce3 Marseille/Aix 2017, 3WAcademy Marseille 2014) covering prospecting, budgets, delivery & leadership.',
          'Built & operated remote web/mobile products (Next.js, React, Vue, Python, Go, Laravel, Flutter on Google Play & App Store) plus Linux/VPS server administration.',
        ],
      },
      {
        period: '1998 — 2006',
        duration: '7+ yrs',
        title: 'Senior Software Engineer & Product Owner (24x7 Critical Systems)',
        organization: 'ESN / Enterprise Missions · Sydney, London, Maastricht, Brussels',
        bullets: [
          'Engineered 24x7 critical software & international R&D using Java, C++, Oracle SQL, Product Ownership specs, and formal QA validation.',
          'Key clients: Amadeus + Qantas + British Airways (2+ yrs, 12+ eng.), Air France (2+ yrs), Eurocontrol (2+ yrs), Thomson CSF (Defense Clearance).',
        ],
      },
    ],
    infoItems: [
      {
        label: 'Education',
        text: 'Master of Engineering in Computer Science (Diplôme d’Ingénieur) — ENSIMAG, Grenoble INP (Distributed Systems & Software Engineering).',
      },
      {
        label: 'Languages & Leadership',
        text: 'French (Fluent), English (Professional) · Project, Team, Schedule & Budget Management · Technical Coaching.',
      },
      {
        label: 'Details',
        text: 'Driver’s License B · French Nationality · Full architectural case studies at lelong.ai.studio.',
      },
    ],
  };
}

export interface TwoColCvDocument extends CompactCvDocument {
  keyFigures: { value: string; label: string }[];
  railHeadings: {
    metrics: string;
    skills: string;
    education: string;
    clients: string;
    languagesAndDetails: string;
  };
  educationShort: {
    degree: string;
    school: string;
    focus: string;
  };
  keyClientBadges: string[];
  languagesList: string[];
  leadershipSummary: string;
  practicalSummary: string;
  flagshipPlatforms: { name: string; role: string; url: string }[];
  platformsHeading: string;
}

export function getTwoColCvPrintFilenameTitle(locale: Locale): string {
  return locale === 'fr'
    ? 'CV-LE-Long-FR-1Page-2Col-Ingenieur-IA'
    : 'CV-LE-Long-EN-1Page-2Col-AI-Engineer';
}

export function getTwoColCvDocument(locale: Locale = 'en'): TwoColCvDocument {
  const base = getCompactCvDocument(locale);
  const profile = getProfile(locale);

  if (locale === 'fr') {
    return {
      ...base,
      locationLine: 'France · Remote / International',
      summary:
        'Ingénieur ENSIMAG (25+ ans d’expérience, dont systèmes critiques 24h/24) alliant architecture Google AI Studio (fondateur F.R.A.I.S.E), coaching bootcamps Agents IA (formations.ai.studio) et livraison produit RAG, Vision par ordinateur et Next.js / TypeScript.',
      skillLines: [
        {
          category: 'AI Studio & Agents IA',
          keywords:
            'Google AI Studio, F.R.A.I.S.E, Antigravity, API Gemini, RAG, Tool Calling, Sorties structurées, World Models, OpenCV, Jupyter',
        },
        {
          category: 'Web & Mobile',
          keywords:
            'TypeScript, JavaScript, Python, Go, PHP, NextJS (App Router), React, Vue, Tailwind CSS, Flutter & Android (Play / App Store)',
        },
        {
          category: 'Backend, API & Data',
          keywords:
            'FastAPI, ExpressJS, Route Handlers NextJS, Symfony, Laravel, PostgreSQL, Oracle SQL, Design Patterns POO, Microservices, Product Ownership',
        },
        {
          category: 'QA, DevOps & Sécurité',
          keywords:
            'Playwright E2E, node:test, Docker, Jenkins, Git, Linux / VPS / Serveurs dédiés, Sécurité OWASP, RGPD / LCEN, Agile vertical',
        },
      ],
      printFilenameTitle: getTwoColCvPrintFilenameTitle('fr'),
      eyebrow: 'Curriculum Vitae · Édition 1 Page · 2 Colonnes (Lecture Humaine)',
      printPdfButtonLabel: 'Imprimer / PDF 2 Colonnes',
      atsTipsToggleLabel: 'À propos de ce format 2 colonnes',
      atsTipsHeading: 'Quand privilégier ce format 2 colonnes vs 1 colonne ATS',
      atsTipsIntro:
        'Cette mise en page optimise la lecture humaine en ~65 caractères par ligne tout en tenant sur une page A4 :',
      atsTips: [
        {
          title: 'Idéal pour l’envoi direct aux décideurs',
          detail:
            'Recruteurs, fondateurs, CTO et clients finaux scannent immédiatement les chiffres clés (25+ ans, 1 000 h, 24h/24) et la stack à gauche tout en lisant le parcours détaillé à droite.',
        },
        {
          title: 'Longueur de ligne confortable (~65–72 caractères)',
          detail:
            'La colonne principale occupe ~66 % de la largeur A4, offrant une lecture fluide sans fatigue oculaire.',
        },
        {
          title: 'Portails ATS stricts : utiliser /fr/cv ou /fr/cv-1page',
          detail:
            'Pour les formulaires automatisés anciens (Workday, Taleo, ESN), préférez l’une des versions 1 colonne afin qu’aucun extracteur ligne-par-ligne ne mélange les deux colonnes.',
        },
      ],
      keyFigures: profile.keyMetrics,
      railHeadings: {
        metrics: 'Repères clés',
        skills: 'Stack & Savoir-faire',
        education: 'Formation',
        clients: 'Références critiques',
        languagesAndDetails: 'Langues & Infos',
      },
      educationShort: {
        degree: 'Diplôme d’Ingénieur (Bac +5)',
        school: 'ENSIMAG — Grenoble INP',
        focus: 'Génie logiciel & systèmes distribués',
      },
      keyClientBadges: [
        'Amadeus · Qantas · British Airways',
        'Air France · Eurocontrol',
        'Thomson CSF (Défense)',
        'Epitech · Simplon · WebForce3',
      ],
      languagesList: profile.languages,
      leadershipSummary: 'Management projets, budgets, équipes & coaching technique',
      practicalSummary: 'Permis B · Nationalité française · France & Remote',
      platformsHeading: 'Écosystème & Plateformes actives',
      flagshipPlatforms: [
        { name: 'F.R.A.I.S.E', role: 'Réseau freelances AI Studio', url: 'https://fraise.ai.studio' },
        { name: 'Formations AI Studio', role: 'Bootcamps Agents IA', url: 'https://formations.ai.studio' },
        { name: 'Portfolio & Études de cas', role: 'Architecture & Guides', url: 'https://lelong.ai.studio' },
      ],
    };
  }

  return {
    ...base,
    printFilenameTitle: getTwoColCvPrintFilenameTitle('en'),
    eyebrow: 'Curriculum Vitae · 1-Page · 2-Column Edition (Human-First UX)',
    printPdfButtonLabel: 'Print / 2-Col PDF',
    atsTipsToggleLabel: 'About this 2-column format',
    atsTipsHeading: 'When to Use 2 Columns vs. 1-Column ATS',
    atsTipsIntro:
      'Built for human scanning (~65-character reading measure) on a single A4 page:',
    atsTips: [
      {
        title: 'Best for direct sharing with recruiters, CTOs & founders',
        detail:
          'Left rail surfaces instant proof (25+ yrs, 1,000h coaching, 24x7 aviation, ENSIMAG) while the main column presents experience with comfortable line length.',
      },
      {
        title: 'Optimal typographic line length (~65–72 chars)',
        detail:
          'A 67% main column eliminates wide 140-character eye sweeps, making dense 25-year achievements effortless to skim in 30 seconds.',
      },
      {
        title: 'Strict ATS portals: switch to /cv or /cv-1page',
        detail:
          'For legacy automated portals (Workday, Taleo, iCIMS) that parse PDF coordinates left-to-right, submit the single-column edition instead.',
        },
      ],
    keyFigures: profile.keyMetrics,
    railHeadings: {
      metrics: 'Key Proof',
      skills: 'Tech Stack',
      education: 'Education',
      clients: 'Enterprise & Aviation',
      languagesAndDetails: 'Languages & Info',
    },
    educationShort: {
      degree: 'M.Eng. Computer Science',
      school: 'ENSIMAG — Grenoble INP',
      focus: 'Software Engineering & Distributed Systems',
    },
    keyClientBadges: [
      'Amadeus · Qantas · British Airways',
      'Air France · Eurocontrol',
      'Thomson CSF (Defense Clearance)',
      'Epitech · Simplon · WebForce3',
    ],
    languagesList: profile.languages,
    leadershipSummary: 'Project, team, schedule & budget leadership · AI coaching',
    practicalSummary: 'Driver’s License B · French Nationality · France & Remote',
    platformsHeading: 'Active Ecosystem Platforms',
    flagshipPlatforms: [
      { name: 'F.R.A.I.S.E', role: 'Freelance AI Studio Network', url: 'https://fraise.ai.studio' },
      { name: 'Formations AI Studio', role: 'AI Agents Bootcamps', url: 'https://formations.ai.studio' },
      { name: 'Portfolio & Case Studies', role: 'Architecture & Guides', url: 'https://lelong.ai.studio' },
    ],
  };
}

