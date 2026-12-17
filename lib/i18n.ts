export type Locale = 'en' | 'fr';

export const DEFAULT_LOCALE: Locale = 'en';

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface SiteDictionary {
  locale: Locale;
  languageName: string;
  nav: {
    brandHref: string;
    skipToContent: string;
    links: NavLinkItem[];
    switchToLabel: string;
    switchToAria: string;
    openMenuAria: string;
    closeMenuAria: string;
    lightModeAria: string;
    darkModeAria: string;
  };
  hero: {
    locationTag: string;
    availabilityLine: string;
    engagementLabel: string;
    engagementPaths: { label: string; topic: string }[];
    viewWorkCta: string;
    contactCta: string;
    featuredEyebrow: string;
    workspaceEyebrow: string;
    workspaceTitle: string;
    workspaceAlt: string;
  };
  projects: {
    eyebrow: string;
    heading: string;
    description: string;
    filterAria: string;
    showingCountLabel: string;
    emptyFilter: string;
    resetFilter: string;
    caseStudyCta: string;
    backToProjects: string;
    liveDemoCta: string;
    visitLiveCta: string;
    githubCta: string;
    discussSimilarCta: string;
    onThisPage: string;
    resultsAria: string;
    sections: {
      overview: string;
      problem: string;
      architecture: string;
      decisions: string;
      metrics: string;
    };
    sidebar: {
      role: string;
      context: string;
      stack: string;
    };
    prevCaseStudy: string;
    nextCaseStudy: string;
    expandVisualLabel: string;
    closeLightboxLabel: string;
    notFoundTitle: string;
    notFoundDescription: string;
  };
  skills: {
    eyebrow: string;
    heading: string;
    description: string;
    softSkillsTitle: string;
    softSkillsSummary: string;
    detailsTitle: string;
    detailsSummary: string;
    languagesLabel: string;
    interestsLabel: string;
    detailsLabel: string;
  };
  experience: {
    eyebrow: string;
    heading: string;
    descriptionPrefix: string;
    cvCta: string;
    keyClientsHeading: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    description: string;
    directChannelsLabel: string;
    portfolioLabel: string;
    privacyNote: string;
    languagesLabel: string;
    teamPhotoAlt: string;
    teamPhotoCaption: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      topicLabel: string;
      topicOptional: string;
      topicPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      consentPrefix: string;
      consentLinkLabel: string;
      consentSuffix: string;
      replyNote: string;
      submitIdle: string;
      submitPending: string;
      successTitle: string;
      successBody: string;
      successReset: string;
      unavailableError: string;
      networkError: string;
      rateLimitError: string;
      genericError: string;
      linkedinFallbackCta: string;
    };
  };
  footer: {
    portfolioLabel: string;
    aiStudioLabel: string;
    aiStudioHref: string;
    agendaLabel: string;
    agendaHref: string;
    cvLabel: string;
    cvHref: string;
    coverLetterLabel: string;
    coverLetterHref: string;
    contactLabel: string;
    tutorialsLabel: string;
    tutorialsHref: string;
    legalNoticeLabel: string;
    legalNoticeHref: string;
    privacyLabel: string;
    privacyHref: string;
    cookielessNote: string;
  };
  tutorials: {
    indexPath: string;
    eyebrow: string;
    title: string;
    description: string;
    backHome: string;
    readGuide: string;
    readTimeLabel: string;
    backToTutorials: string;
    backToContact: string;
  };
}

export const SITE_DICTIONARIES: Record<Locale, SiteDictionary> = {
  en: {
    locale: 'en',
    languageName: 'English',
    nav: {
      brandHref: '/',
      skipToContent: 'Skip to main content',
      links: [
        { href: '/#projects', label: 'Projects' },
        { href: '/ai-studio', label: 'AI Studio' },
        { href: '/#experience', label: 'Experience' },
        { href: '/tutorials', label: 'Tutorials' },
        { href: '/#contact', label: 'Contact' },
      ],
      switchToLabel: 'FR',
      switchToAria: 'Passer le site en français',
      openMenuAria: 'Open navigation menu',
      closeMenuAria: 'Close navigation menu',
      lightModeAria: 'Switch to light mode',
      darkModeAria: 'Switch to dark mode',
    },
    hero: {
      locationTag: 'France · Remote / International',
      availabilityLine: 'Available for Google AI Studio architecture, AI Agent engineering, RAG/Full-Stack delivery & Bootcamp coaching',
      engagementLabel: 'Start with an inquiry type:',
      engagementPaths: [
        { label: 'AI Studio & F.R.A.I.S.E Network', topic: 'Google AI Studio & F.R.A.I.S.E Ecosystem' },
        { label: 'AI Agents Bootcamp Coaching', topic: 'Bootcamp Coaching — formations.ai.studio' },
        { label: 'Applied RAG & Full-Stack AI', topic: 'Applied RAG, Vision & Next.js Delivery' },
      ],
      viewWorkCta: 'View Work',
      contactCta: 'Contact',
      featuredEyebrow: 'Featured Case Study',
      workspaceEyebrow: '25+ Years · Systems & Google AI Studio',
      workspaceTitle: 'From 24x7 Aviation Core to AI Studio & Agent Bootcamps',
      workspaceAlt: 'Diverse remote software engineering team collaborating outdoors on a sunlit Mediterranean rooftop terrace with laptops and architecture diagrams',
    },
    projects: {
      eyebrow: 'Selected Engineering Work',
      heading: 'Featured Projects & Case Studies',
      description:
        'Google AI Studio ecosystem platforms (F.R.A.I.S.E, Formations AI Studio & SERVANT), applied vision/RAG pipelines, community systems, cross-platform mobile education, and 24x7 aviation software.',
      filterAria: 'Filter projects by domain',
      showingCountLabel: 'Showing',
      emptyFilter: 'No case studies match this filter.',
      resetFilter: 'Show all case studies',
      caseStudyCta: 'Case Study',
      backToProjects: 'Back to Projects',
      liveDemoCta: 'Live Architecture Demo',
      visitLiveCta: 'Visit Live Platform',
      githubCta: 'View on GitHub',
      discussSimilarCta: 'Discuss a similar architecture',
      onThisPage: 'On this page',
      resultsAria: 'Results and metrics',
      sections: {
        overview: '01. Overview',
        problem: '02. The Problem',
        architecture: '03. Architecture & My Role',
        decisions: '04. Key Decisions',
        metrics: '05. Results & Metrics',
      },
      sidebar: {
        role: 'Role',
        context: 'Context',
        stack: 'Technology Stack',
      },
      prevCaseStudy: 'Previous Case Study',
      nextCaseStudy: 'Next Case Study',
      expandVisualLabel: 'Expand visual',
      closeLightboxLabel: 'Close visual viewer',
      notFoundTitle: 'Project Not Found',
      notFoundDescription: 'The requested engineering case study could not be found.',
    },
    skills: {
      eyebrow: 'Key Capabilities',
      heading: 'Key Skills & Tech Stack',
      description:
        'AI Studio & AI Agents, Design Patterns & Microservices, Backend/API & Data (FastAPI, NextJS, PostgreSQL), Web & Mobile, and DevOps/Security/QA (Playwright, Docker, OWASP, GDPR).',
      softSkillsTitle: 'Leadership & Management',
      softSkillsSummary:
        'Agency business development, budgets, 200+ participant tech events, and AI bootcamp coaching.',
      detailsTitle: 'Education, Languages & Details',
      detailsSummary:
        'ENSIMAG 1998 software engineering foundation, spoken languages, and mobility credentials.',
      languagesLabel: 'Languages',
      interestsLabel: 'Interests',
      detailsLabel: 'Details',
    },
    experience: {
      eyebrow: 'Career Track Record',
      heading: 'Experience & Credentials',
      descriptionPrefix:
        'uniting Google AI Studio architecture (F.R.A.I.S.E), AI agent bootcamp coaching (formations.ai.studio), 18+ years of Full-Stack & mobile consulting, and 24x7 critical aviation systems.',
      cvCta: 'View & Print CV (PDF)',
      keyClientsHeading: 'Key Client References',
    },
    contact: {
      eyebrow: 'Get in Touch',
      heading: "Let's Talk About Your Project",
      description:
        'Building with Google AI Studio, joining the F.R.A.I.S.E network, or organizing an AI agents bootcamp for your team? Send me a quick note below.',
      directChannelsLabel: 'Other Ways to Connect',
      portfolioLabel: 'Website',
      privacyNote: 'Your email stays private—simply use this form or reach out on LinkedIn.',
      languagesLabel: 'Spoken Languages',
      teamPhotoAlt:
        'Three software engineers collaborating happily at a sunlit wooden table with laptops and system architecture sketches overlooking a Mediterranean bay',
      teamPhotoCaption: 'Direct engineering collaboration · France & Remote',
      form: {
        nameLabel: 'Your name',
        namePlaceholder: 'e.g. Camille Martin',
        emailLabel: 'Your email',
        emailPlaceholder: 'you@example.com',
        topicLabel: 'What is this about?',
        topicOptional: '(optional)',
        topicPlaceholder: 'Any project, question, coaching request, or idea',
        messageLabel: 'Your message',
        messagePlaceholder:
          "Tell me a little about what you're looking for and when you'd like to start...",
        consentPrefix:
          'I agree that the details entered above may be used solely to respond to my inquiry in accordance with the ',
        consentLinkLabel: 'Privacy & GDPR Policy',
        consentSuffix: ' (never sold or stored in an external database).',
        replyNote: 'I usually reply within one business day.',
        submitIdle: 'Send message',
        submitPending: 'Sending...',
        successTitle: 'Thank you, your message is on its way!',
        successBody:
          "I've received your note and will get back to you soon—usually within one business day.",
        successReset: 'Send another message',
        unavailableError:
          'This contact form is temporarily unavailable. You can message me directly on LinkedIn or try again a little later.',
        networkError:
          'Something went wrong while sending your message. Please check your internet connection and try again.',
        rateLimitError:
          'Too many messages were sent in a short window. Please wait a few minutes or message me directly on LinkedIn.',
        genericError: 'We could not send your message right now. Please try again in a moment.',
        linkedinFallbackCta: 'Message on LinkedIn',
      },
    },
    footer: {
      portfolioLabel: 'Portfolio',
      aiStudioLabel: 'AI Studio',
      aiStudioHref: '/ai-studio',
      agendaLabel: 'Agenda',
      agendaHref: '/ai-studio/agenda',
      cvLabel: 'CV',
      cvHref: '/cv',
      coverLetterLabel: 'Cover Letter',
      coverLetterHref: '/cover-letter',
      contactLabel: 'Contact',
      tutorialsLabel: 'Tutorials',
      tutorialsHref: '/tutorials',
      legalNoticeLabel: 'Legal Notice',
      legalNoticeHref: '/legal-notice',
      privacyLabel: 'Privacy & GDPR',
      privacyHref: '/privacy',
      cookielessNote: 'Zero tracking cookies · French LCEN & EU GDPR compliant',
    },
    tutorials: {
      indexPath: '/tutorials',
      eyebrow: 'Documentation & Guides',
      title: 'Tutorials',
      description:
        'Practical setup guides and step-by-step documentation for configuring and operating features on this site.',
      backHome: 'Back to Home',
      readGuide: 'Read guide',
      readTimeLabel: '5 min read',
      backToTutorials: 'All Tutorials',
      backToContact: 'Back to Contact Form',
    },
  },
  fr: {
    locale: 'fr',
    languageName: 'Français',
    nav: {
      brandHref: '/fr',
      skipToContent: 'Aller au contenu principal',
      links: [
        { href: '/fr#projects', label: 'Projets' },
        { href: '/fr/ai-studio', label: 'AI Studio' },
        { href: '/fr#experience', label: 'Parcours' },
        { href: '/tutoriels', label: 'Tutoriels' },
        { href: '/fr#contact', label: 'Contact' },
      ],
      switchToLabel: 'EN',
      switchToAria: 'Switch site to English',
      openMenuAria: 'Ouvrir le menu de navigation',
      closeMenuAria: 'Fermer le menu de navigation',
      lightModeAria: 'Passer en mode clair',
      darkModeAria: 'Passer en mode sombre',
    },
    hero: {
      locationTag: 'France · Remote / International',
      availabilityLine: 'Disponible pour architecture Google AI Studio, ingénierie Agents IA, livraison RAG/FullStack & coaching Bootcamps',
      engagementLabel: 'Accès rapide selon votre besoin :',
      engagementPaths: [
        { label: 'AI Studio & Réseau F.R.A.I.S.E', topic: 'Écosystème Google AI Studio & F.R.A.I.S.E' },
        { label: 'Coaching Bootcamp Agents IA', topic: 'Coaching Bootcamp — formations.ai.studio' },
        { label: 'RAG Appliqué & Full-Stack IA', topic: 'Livraison RAG, Vision & Next.js' },
      ],
      viewWorkCta: 'Voir les projets',
      contactCta: 'Prendre contact',
      featuredEyebrow: 'Étude de cas à la une',
      workspaceEyebrow: '25+ ans · Systèmes & Google AI Studio',
      workspaceTitle: 'Des systèmes aériens 24h/24 à AI Studio & aux Bootcamps Agents IA',
      workspaceAlt: 'Équipe diverse d’ingénieurs logiciels travaillant à distance en plein air sur une terrasse méditerranéenne ensoleillée avec ordinateurs portables et schémas d’architecture',
    },
    projects: {
      eyebrow: 'Réalisations sélectionnées',
      heading: 'Projets & Études de cas',
      description:
        'Plateformes de l’écosystème Google AI Studio (F.R.A.I.S.E, Formations AI Studio & SERVANT), pipelines Vision/RAG, systèmes communautaires, mobile éducatif et systèmes aéronautiques 24h/24.',
      filterAria: 'Filtrer les projets par domaine',
      showingCountLabel: 'Affichage',
      emptyFilter: 'Aucune étude de cas ne correspond à ce filtre.',
      resetFilter: 'Afficher tous les projets',
      caseStudyCta: 'Découvrir le cas',
      backToProjects: 'Retour aux projets',
      liveDemoCta: "Aperçu de l'architecture",
      visitLiveCta: 'Visiter la plateforme',
      githubCta: 'Voir sur GitHub',
      discussSimilarCta: 'Échanger sur un projet similaire',
      onThisPage: 'Sur cette page',
      resultsAria: 'Résultats et indicateurs',
      sections: {
        overview: '01. Vue d’ensemble',
        problem: '02. Problématique',
        architecture: '03. Architecture & rôle',
        decisions: '04. Choix structurants',
        metrics: '05. Résultats & indicateurs',
      },
      sidebar: {
        role: 'Rôle',
        context: 'Contexte',
        stack: 'Technologies',
      },
      prevCaseStudy: 'Étude de cas précédente',
      nextCaseStudy: 'Étude de cas suivante',
      expandVisualLabel: "Agrandir l'image",
      closeLightboxLabel: 'Fermer la visionneuse',
      notFoundTitle: 'Projet introuvable',
      notFoundDescription: "L'étude de cas demandée est introuvable.",
    },
    skills: {
      eyebrow: 'Compétences clés',
      heading: 'Compétences & Stack technique',
      description:
        'AI Studio & Agents IA, Design Patterns & Microservices, Backend/API & Data (FastAPI, NextJS, PostgreSQL), Web & Mobile, et DevOps/Sécurité/QA (Playwright, Docker, OWASP, RGPD).',
      softSkillsTitle: 'Leadership & Management',
      softSkillsSummary:
        'Développement d’agences, budgets, événements tech (200+ participants) et coaching bootcamps IA.',
      detailsTitle: 'Formation, Langues & Informations',
      detailsSummary:
        'Diplôme d’Ingénieur Logiciel ENSIMAG 1998, langues de travail et informations pratiques.',
      languagesLabel: 'Langues',
      interestsLabel: 'Centres d’intérêt',
      detailsLabel: 'Informations',
    },
    experience: {
      eyebrow: 'Parcours professionnel',
      heading: 'Expérience & Références',
      descriptionPrefix:
        'alliant architecture Google AI Studio (F.R.A.I.S.E), coaching bootcamps Agents IA (formations.ai.studio), 18+ ans de conseil FullStack & mobile et systèmes critiques 24h/24.',
      cvCta: 'Voir & Imprimer le CV (PDF)',
      keyClientsHeading: 'Références clients principales',
    },
    contact: {
      eyebrow: 'Prendre contact',
      heading: 'Parlons de votre projet',
      description:
        'Un projet sous Google AI Studio, une collaboration F.R.A.I.S.E ou un bootcamp Agents IA pour vos équipes ? Écrivez-moi simplement ci-dessous.',
      directChannelsLabel: 'Autres moyens d’échange',
      portfolioLabel: 'Site web',
      privacyNote:
        'Votre adresse reste protégée : utilisez ce formulaire ou contactez-moi directement sur LinkedIn.',
      languagesLabel: 'Langues parlées',
      teamPhotoAlt:
        'Trois ingénieurs logiciels échangeant avec le sourire autour d’une table en bois devant ordinateurs portables et schémas d’architecture face à la mer Méditerranée',
      teamPhotoCaption: 'Collaboration technique directe · France & Remote',
      form: {
        nameLabel: 'Votre nom',
        namePlaceholder: 'Ex. Camille Martin',
        emailLabel: 'Votre adresse e-mail',
        emailPlaceholder: 'vous@exemple.com',
        topicLabel: 'De quoi s’agit-il ?',
        topicOptional: '(facultatif)',
        topicPlaceholder: 'Tout projet, question, besoin de formation ou idée',
        messageLabel: 'Votre message',
        messagePlaceholder:
          'Décrivez brièvement votre besoin et le calendrier souhaité...',
        consentPrefix:
          'J’accepte que les informations saisies soient utilisées uniquement pour répondre à ma demande conformément à la ',
        consentLinkLabel: 'Politique de confidentialité & RGPD',
        consentSuffix: ' (aucun stockage en base ni revente).',
        replyNote: 'Réponse habituelle sous 24 heures ouvrées.',
        submitIdle: 'Envoyer le message',
        submitPending: 'Envoi en cours...',
        successTitle: 'Merci, votre message a bien été envoyé !',
        successBody:
          'J’ai bien reçu votre demande et je vous répondrai très vite, généralement sous un jour ouvré.',
        successReset: 'Envoyer un autre message',
        unavailableError:
          'Le formulaire de contact est momentanément indisponible. Vous pouvez m’écrire directement sur LinkedIn ou réessayer un peu plus tard.',
        networkError:
          'Une erreur est survenue lors de l’envoi. Vérifiez votre connexion internet et réessayez.',
        rateLimitError:
          'Trop de messages ont été envoyés en peu de temps. Merci de patienter quelques minutes ou de m’écrire sur LinkedIn.',
        genericError:
          'Impossible d’envoyer votre message pour le moment. Merci de réessayer dans quelques instants.',
        linkedinFallbackCta: 'Écrire sur LinkedIn',
      },
    },
    footer: {
      portfolioLabel: 'Portfolio',
      aiStudioLabel: 'AI Studio',
      aiStudioHref: '/fr/ai-studio',
      agendaLabel: 'Agenda',
      agendaHref: '/fr/ai-studio/agenda',
      cvLabel: 'CV',
      cvHref: '/fr/cv',
      coverLetterLabel: 'Lettre de motivation',
      coverLetterHref: '/fr/lettre-de-motivation',
      contactLabel: 'Contact',
      tutorialsLabel: 'Tutoriels',
      tutorialsHref: '/tutoriels',
      legalNoticeLabel: 'Mentions légales',
      legalNoticeHref: '/mentions-legales',
      privacyLabel: 'Confidentialité & RGPD',
      privacyHref: '/confidentialite',
      cookielessNote: 'Zéro cookie traceur · Conformité LCEN & RGPD / CNIL',
    },
    tutorials: {
      indexPath: '/tutoriels',
      eyebrow: 'Documentation & Guides',
      title: 'Tutoriels',
      description:
        'Guides pratiques et documentation pas à pas pour configurer et utiliser les fonctionnalités de ce site.',
      backHome: "Retour à l'accueil",
      readGuide: 'Lire le guide',
      readTimeLabel: '5 min de lecture',
      backToTutorials: 'Tous les tutoriels',
      backToContact: 'Retour au formulaire de contact',
    },
  },
};

export function getDictionary(locale: Locale): SiteDictionary {
  return SITE_DICTIONARIES[locale];
}

export function getHomeHref(locale: Locale): string {
  return locale === 'fr' ? '/fr' : '/';
}

export function getProjectHref(slug: string, locale: Locale): string {
  return locale === 'fr' ? `/fr/projets/${slug}` : `/projects/${slug}`;
}

export function getTutorialHref(slug: string, locale: Locale): string {
  return locale === 'fr' ? `/tutoriels/${slug}` : `/tutorials/${slug}`;
}

export function getCvHref(locale: Locale): string {
  return locale === 'fr' ? '/fr/cv' : '/cv';
}

export function getCompactCvHref(locale: Locale): string {
  return locale === 'fr' ? '/fr/cv-1page' : '/cv-1page';
}

export function getTwoColCvHref(locale: Locale): string {
  return locale === 'fr' ? '/fr/cv-1p2c' : '/cv-1p2c';
}

export function getCoverLetterHref(locale: Locale): string {
  return locale === 'fr' ? '/fr/lettre-de-motivation' : '/cover-letter';
}

export function getAiStudioHref(locale: Locale): string {
  return locale === 'fr' ? '/fr/ai-studio' : '/ai-studio';
}

export function getAgendaHref(locale: Locale): string {
  return locale === 'fr' ? '/fr/ai-studio/agenda' : '/ai-studio/agenda';
}

export function getLinkedInSlidesHref(locale: Locale): string {
  return locale === 'fr'
    ? '/fr/ai-studio/linkedin-slides'
    : '/ai-studio/linkedin-slides';
}

export function getVideoBuilderHref(locale: Locale): string {
  return locale === 'fr'
    ? '/fr/ai-studio/video-builder'
    : '/ai-studio/video-builder';
}

export function getTutoVideoHref(locale: Locale): string {
  return locale === 'fr'
    ? '/fr/ai-studio/tuto-video'
    : '/ai-studio/tuto-video';
}

export function getLegalNoticeHref(locale: Locale): string {
  return locale === 'fr' ? '/mentions-legales' : '/legal-notice';
}

export function getPrivacyHref(locale: Locale): string {
  return locale === 'fr' ? '/confidentialite' : '/privacy';
}

export function getAlternateLocalePath(pathname: string, targetLocale: Locale): string {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (targetLocale === 'fr') {
    if (cleanPath === '/' || cleanPath === '/en') return '/fr';
    if (cleanPath === '/ai-studio' || cleanPath === '/en/ai-studio' || cleanPath === '/fr/ai-studio') {
      return '/fr/ai-studio';
    }
    if (
      cleanPath === '/ai-studio/agenda' ||
      cleanPath === '/en/ai-studio/agenda' ||
      cleanPath === '/fr/ai-studio/agenda'
    ) {
      return '/fr/ai-studio/agenda';
    }
    if (
      cleanPath === '/ai-studio/linkedin-slides' ||
      cleanPath === '/en/ai-studio/linkedin-slides' ||
      cleanPath === '/fr/ai-studio/linkedin-slides'
    ) {
      return '/fr/ai-studio/linkedin-slides';
    }
    if (
      cleanPath === '/ai-studio/video-builder' ||
      cleanPath === '/en/ai-studio/video-builder' ||
      cleanPath === '/fr/ai-studio/video-builder'
    ) {
      return '/fr/ai-studio/video-builder';
    }
    if (
      cleanPath === '/ai-studio/tuto-video' ||
      cleanPath === '/en/ai-studio/tuto-video' ||
      cleanPath === '/fr/ai-studio/tuto-video'
    ) {
      return '/fr/ai-studio/tuto-video';
    }
    if (cleanPath === '/cv' || cleanPath === '/fr/cv' || cleanPath === '/en/cv') {
      return '/fr/cv';
    }
    if (cleanPath === '/cv-1page' || cleanPath === '/fr/cv-1page' || cleanPath === '/en/cv-1page') {
      return '/fr/cv-1page';
    }
    if (cleanPath === '/cv-1p2c' || cleanPath === '/fr/cv-1p2c' || cleanPath === '/en/cv-1p2c') {
      return '/fr/cv-1p2c';
    }
    if (
      cleanPath === '/cover-letter' ||
      cleanPath === '/en/cover-letter' ||
      cleanPath === '/motivation-letter' ||
      cleanPath === '/fr/cover-letter' ||
      cleanPath === '/lettre-de-motivation' ||
      cleanPath === '/fr/lettre-de-motivation'
    ) {
      return '/fr/lettre-de-motivation';
    }
    if (cleanPath.startsWith('/fr')) return cleanPath;
    if (cleanPath.startsWith('/projects/')) {
      return cleanPath.replace('/projects/', '/fr/projets/');
    }
    if (cleanPath === '/tutorials') return '/tutoriels';
    if (cleanPath.startsWith('/tutorials/')) {
      return cleanPath.replace('/tutorials/', '/tutoriels/');
    }
    if (cleanPath === '/tutoriels' || cleanPath.startsWith('/tutoriels/')) {
      return cleanPath;
    }
    if (cleanPath === '/docs') return '/tutoriels';
    if (cleanPath.startsWith('/docs/')) {
      return cleanPath.replace('/docs/', '/tutoriels/');
    }
    if (cleanPath === '/legal-notice' || cleanPath === '/mentions-legales') {
      return '/mentions-legales';
    }
    if (cleanPath === '/privacy' || cleanPath === '/confidentialite') {
      return '/confidentialite';
    }
    return '/fr';
  }

  // targetLocale === 'en'
  if (cleanPath === '/fr' || cleanPath === '/en' || cleanPath === '/') return '/';
  if (cleanPath === '/fr/ai-studio' || cleanPath === '/ai-studio' || cleanPath === '/en/ai-studio') {
    return '/ai-studio';
  }
  if (
    cleanPath === '/fr/ai-studio/agenda' ||
    cleanPath === '/ai-studio/agenda' ||
    cleanPath === '/en/ai-studio/agenda'
  ) {
    return '/ai-studio/agenda';
  }
  if (
    cleanPath === '/fr/ai-studio/linkedin-slides' ||
    cleanPath === '/ai-studio/linkedin-slides' ||
    cleanPath === '/en/ai-studio/linkedin-slides'
  ) {
    return '/ai-studio/linkedin-slides';
  }
  if (
    cleanPath === '/fr/ai-studio/video-builder' ||
    cleanPath === '/ai-studio/video-builder' ||
    cleanPath === '/en/ai-studio/video-builder'
  ) {
    return '/ai-studio/video-builder';
  }
  if (
    cleanPath === '/fr/ai-studio/tuto-video' ||
    cleanPath === '/ai-studio/tuto-video' ||
    cleanPath === '/en/ai-studio/tuto-video'
  ) {
    return '/ai-studio/tuto-video';
  }
  if (cleanPath === '/fr/cv' || cleanPath === '/cv' || cleanPath === '/en/cv') {
    return '/cv';
  }
  if (cleanPath === '/fr/cv-1page' || cleanPath === '/cv-1page' || cleanPath === '/en/cv-1page') {
    return '/cv-1page';
  }
  if (cleanPath === '/fr/cv-1p2c' || cleanPath === '/cv-1p2c' || cleanPath === '/en/cv-1p2c') {
    return '/cv-1p2c';
  }
  if (
    cleanPath === '/fr/lettre-de-motivation' ||
    cleanPath === '/lettre-de-motivation' ||
    cleanPath === '/fr/cover-letter' ||
    cleanPath === '/cover-letter' ||
    cleanPath === '/en/cover-letter' ||
    cleanPath === '/motivation-letter'
  ) {
    return '/cover-letter';
  }
  if (cleanPath.startsWith('/fr/projets/')) {
    return cleanPath.replace('/fr/projets/', '/projects/');
  }
  if (cleanPath.startsWith('/fr/projects/')) {
    return cleanPath.replace('/fr/projects/', '/projects/');
  }
  if (cleanPath === '/tutoriels') return '/tutorials';
  if (cleanPath.startsWith('/tutoriels/')) {
    return cleanPath.replace('/tutoriels/', '/tutorials/');
  }
  if (cleanPath === '/tutorials' || cleanPath.startsWith('/tutorials/')) {
    return cleanPath;
  }
  if (cleanPath === '/docs') return '/tutorials';
  if (cleanPath.startsWith('/docs/')) {
    return cleanPath.replace('/docs/', '/tutorials/');
  }
  if (cleanPath === '/mentions-legales' || cleanPath === '/legal-notice') {
    return '/legal-notice';
  }
  if (cleanPath === '/confidentialite' || cleanPath === '/privacy') {
    return '/privacy';
  }
  if (cleanPath.startsWith('/projects/')) return cleanPath;
  return '/';
}
