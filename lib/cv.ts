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
        locationValue: 'France (Marseille, Paris, Lyon, Toulouse, Nice) · Remote / International',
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
      locationValue: 'France (Marseille, Paris, Lyon, Toulouse, Nice) · Remote / International',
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
