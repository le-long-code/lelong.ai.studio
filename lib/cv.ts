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
        availabilityValue: 'Architecture Google AI Studio · Agents IA FullStack · Coaching Bootcamps',
      },
      name: profile.name,
      headline: profile.headline,
      headings: {
        summary: 'Profil',
        skills: 'Compétences clés',
        experience: 'Expérience professionnelle (25+ ans)',
        keyClients: 'Références clients principales',
        projects: 'Réalisations & Projets sélectionnés',
        education: 'Formation',
        languagesAndDetails: 'Langues & Informations complémentaires',
      },
      summary: profile.bio,
      skillCategories,
      experience: timeline,
      selectedProjects,
      education: [
        {
          degree: 'Diplôme d’Ingénieur Logiciel (Bac +5) — ENSIMAG 1998',
          institution: 'ENSIMAG — Grenoble INP',
          details: 'Génie logiciel, systèmes distribués, algorithmique et architectures temps réel.',
        },
      ],
      softSkillsLabel: 'Leadership & Gestion de projet',
      softSkills: profile.softSkills,
      languagesLabel: 'Langues',
      languages: profile.languages,
      detailsLabel: 'Informations',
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
      availabilityValue: 'Google AI Studio Architecture · Full-Stack AI Agents · Bootcamp Coaching',
    },
    name: profile.name,
    headline: profile.headline,
    headings: {
      summary: 'Profile',
      skills: 'Key Skills',
      experience: 'Professional Experience (25+ Years)',
      keyClients: 'Key Client References',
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
        degree: 'Software Engineering Degree (M.Eng. / Bac +5) — ENSIMAG 1998',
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
      focusLine: '',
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
        'Ingénieur Logiciel ENSIMAG (25+ ans d’expérience, systèmes critiques 24h/24) alliant architecture Google AI Studio (F.R.A.I.S.E, SERVANT), coaching bootcamps Agents IA (formations.ai.studio) et RAG.',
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
            'F.R.A.I.S.E (fraise.ai.studio) · Formations AI Studio · SERVANT (servant.ai.studio)',
          bullets: [
            'Fondateur du réseau pro F.R.A.I.S.E (FReelance AI Studio Engineers) et créateur de SERVANT (templates serveurs Node/Python/Go/PHP & Coolify pour agents IA)',
            'Conception et coaching de bootcamps : projets agiles en équipe avec agents IA.',
            'Architecture de pipelines multimodaux : Vision, RAG & Agents LLM (API Gemini, FastAPI, Next.js, Docker/Coolify et suites E2E Playwright).',
          ],
        },
        {
          period: '2007 — 2025',
          duration: '18+ ans',
          title: 'Ingénieur FullStack, Mobile & Formateur Bootcamps · Freelance',
          organization:
            'Epitech · WebForce3 · 3WAcademy · Simplon · IESA',
          bullets: [
            'Formateur sur bootcamps intensifs 1 000 h (WebApps Fullstack, POO, Design Patterns, MVP Agile)',
            "Ouverture et développement business d’agences en France : prospection, budgets, réalisation de projets et management d'équipes.",
            "Responsable organisation d'événements tech (Meetups, WordCamps & Hackathons, 200+ participants, budgets +20K€).",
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
          text: 'Diplôme d’Ingénieur Logiciel (Bac +5) — ENSIMAG 1998',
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
    headline: 'Google AI Studio Architect · Full-Stack AI Agents Engineer · Bootcamp Coach',
    locationLine: 'France · Remote / International',
    focusLine: '',
    websiteUrl: 'https://lelong.ai.studio',
    linkedinUrl: profile.linkedinUrl,
    githubUrl: profile.githubUrl,
    headings: {
      summary: 'Profile',
      skills: 'Key Skills',
      experience: 'Professional Experience (25+ years)',
      educationAndInfo: 'Education, Languages & Details',
    },
    summary:
      'ENSIMAG Software Engineer (25+ years, including 24x7 critical systems) combining Google AI Studio architecture (F.R.A.I.S.E, SERVANT), AI Agents bootcamp coaching (formations.ai.studio), and RAG.',
    skillLines: [
      {
        category: 'AI Studio & AI Agents',
        keywords: 'Google AI Studio, Antigravity, Gemini API, RAG',
      },
      {
        category: 'Design Patterns, OOP, Microservices, Agile Product Ownership',
        keywords: '',
      },
      {
        category: 'Backend, API & Data',
        keywords: 'FastAPI, NextJS, Symfony, Laravel, PostgreSQL',
      },
      {
        category: 'Web & Mobile',
        keywords: 'TypeScript, JavaScript, Python, Go, PHP, NextJS, React, Vue, Android',
      },
      {
        category: 'DevOps, Security & QA',
        keywords: 'Playwright, Docker, Linux / VPS Admin, OWASP Security, GDPR',
      },
    ],
    experience: [
      {
        period: '2026',
        duration: '',
        title: 'Founder, Google AI Studio Architect & AI Agent Coach',
        organization: 'F.R.A.I.S.E (fraise.ai.studio) · Formations AI Studio · SERVANT (servant.ai.studio)',
        bullets: [
          'Founder of F.R.A.I.S.E (FReelance AI Studio Engineers) network and creator of SERVANT (multi-runtime Node/Python/Go/PHP & Coolify templates for AI agents)',
          'Bootcamp design & coaching: agile team projects with AI agents.',
          'Multimodal pipeline architecture: Vision, RAG & LLM Agents (Gemini API, FastAPI, Next.js, Docker/Coolify, and Playwright E2E suites).',
        ],
      },
      {
        period: '2007 — 2025',
        duration: '18+ yrs',
        title: 'Full-Stack & Mobile Engineer, Bootcamp Trainer · Freelance',
        organization: 'Epitech · WebForce3 · 3WAcademy · Simplon · IESA',
        bullets: [
          'Trainer on intensive 1,000-hour bootcamps (Full-Stack WebApps, OOP, Design Patterns, Agile MVP)',
          'Agency opening and business development in France: prospecting, budgets, project delivery, and team management.',
          'Lead organizer of tech events (Meetups, WordCamps & Hackathons, 200+ participants, €20K+ budgets).',
          'Linux/VPS server administration.',
          'Mobile application design & development (Play Store & App Store)',
        ],
      },
      {
        period: '1998 — 2006',
        duration: '7+ yrs',
        title: 'Senior Software Engineer & Product Owner',
        organization: 'ESN / Enterprise Accounts',
        bullets: [
          'Full-Stack / WebApps / Java / C++ / Oracle SQL development',
          'Product Owner: specifications and QA validation, 24x7 critical production apps, international cloud.',
          'References: Amadeus + Qantas + British Airways, Air France, Eurocontrol, Thomson CSF (Confidential Defense).',
        ],
      },
    ],
    infoItems: [
      {
        label: 'Education',
        text: 'Software Engineering Degree (M.Eng. / Bac +5) — ENSIMAG 1998',
      },
      {
        label: 'Languages',
        text: 'French (Fluent), English (Professional)',
      },
      {
        label: 'Details',
        text: 'Driver’s License B',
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
        skills: 'Compétences clés',
        education: 'Formation',
        clients: 'Références critiques',
        languagesAndDetails: 'Langues & Infos',
      },
      educationShort: {
        degree: 'Diplôme d’Ingénieur Logiciel (Bac +5)',
        school: 'ENSIMAG — 1998',
        focus: 'Génie logiciel & systèmes critiques',
      },
      keyClientBadges: [
        'Amadeus · Qantas · British Airways',
        'Air France · Eurocontrol',
        'Thomson CSF (Confidentiel Défense)',
        'Epitech · Simplon · WebForce3 · 3WAcademy · IESA',
      ],
      languagesList: profile.languages,
      leadershipSummary: 'Agences, budgets (+20K€), événements tech & coaching bootcamps',
      practicalSummary: 'Permis B · France · Remote / International',
      platformsHeading: 'Écosystème & Plateformes actives',
      flagshipPlatforms: [
        { name: 'F.R.A.I.S.E', role: 'Réseau pro AI Studio', url: 'https://fraise.ai.studio' },
        { name: 'Formations AI Studio', role: 'Bootcamps Agents IA', url: 'https://formations.ai.studio' },
        { name: 'SERVANT', role: 'Serveurs & Coolify IA', url: 'https://servant.ai.studio' },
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
          'Left rail surfaces instant proof (25+ yrs, 1,000h coaching, 24x7 aviation, ENSIMAG 1998) while the main column presents experience with comfortable line length.',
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
      skills: 'Key Skills',
      education: 'Education',
      clients: 'Enterprise & Aviation',
      languagesAndDetails: 'Languages & Info',
    },
    educationShort: {
      degree: 'Software Engineering Degree (Bac +5)',
      school: 'ENSIMAG — 1998',
      focus: 'Software Engineering & Critical Systems',
    },
    keyClientBadges: [
      'Amadeus · Qantas · British Airways',
      'Air France · Eurocontrol',
      'Thomson CSF (Confidential Defense)',
      'Epitech · Simplon · WebForce3 · 3WAcademy · IESA',
    ],
    languagesList: profile.languages,
    leadershipSummary: 'Agencies, budgets (€20K+), tech events & bootcamp coaching',
    practicalSummary: 'Driver’s License B · France · Remote / International',
    platformsHeading: 'Active Ecosystem Platforms',
    flagshipPlatforms: [
      { name: 'F.R.A.I.S.E', role: 'Freelance AI Studio Network', url: 'https://fraise.ai.studio' },
      { name: 'Formations AI Studio', role: 'AI Agents Bootcamps', url: 'https://formations.ai.studio' },
      { name: 'SERVANT', role: 'Agent Server Templates', url: 'https://servant.ai.studio' },
    ],
  };
}

