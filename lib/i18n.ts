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
    viewWorkCta: string;
    contactCta: string;
    featuredEyebrow: string;
  };
  projects: {
    eyebrow: string;
    heading: string;
    description: string;
    filterAria: string;
    caseStudyCta: string;
    backToProjects: string;
    liveDemoCta: string;
    githubCta: string;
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
      replyNote: string;
      submitIdle: string;
      submitPending: string;
      successTitle: string;
      successBody: string;
      successReset: string;
      unavailableError: string;
      networkError: string;
      genericError: string;
      linkedinFallbackCta: string;
    };
  };
  footer: {
    portfolioLabel: string;
    contactLabel: string;
    tutorialsLabel: string;
    tutorialsHref: string;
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
      links: [
        { href: '/#projects', label: 'Projects' },
        { href: '/#skills', label: 'Skills' },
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
      locationTag: 'Software Engineering Degree — ENSIMAG · France & Remote',
      viewWorkCta: 'View Work',
      contactCta: 'Contact',
      featuredEyebrow: 'Featured Case Study',
    },
    projects: {
      eyebrow: 'Selected Engineering Work',
      heading: 'Featured Projects & Case Studies',
      description:
        'Production architectures across applied AI & RAG pipelines, high-concurrency community platforms, cross-platform mobile education, and 24x7 aviation systems.',
      filterAria: 'Filter projects by domain',
      caseStudyCta: 'Case Study',
      backToProjects: 'Back to Projects',
      liveDemoCta: 'Live Architecture Demo',
      githubCta: 'View on GitHub',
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
      notFoundTitle: 'Project Not Found',
      notFoundDescription: 'The requested engineering case study could not be found.',
    },
    skills: {
      eyebrow: 'Technical Capabilities',
      heading: 'Core Skills & Tech Stack',
      description:
        'End-to-end engineering breadth spanning AI agents, RAG, computer vision, backend frameworks, cross-platform mobile, and containerized infrastructure.',
      softSkillsTitle: 'Soft Skills & Management',
      softSkillsSummary:
        'Engineering leadership, technical pedagogy, and cross-functional team coordination.',
      detailsTitle: 'Languages, Interests & Details',
      detailsSummary:
        'Communication languages, personal interests, and practical mobility credentials.',
      languagesLabel: 'Languages',
      interestsLabel: 'Interests',
      detailsLabel: 'Details',
    },
    experience: {
      eyebrow: 'Career Track Record',
      heading: 'Experience & Credentials',
      descriptionPrefix:
        'combining two decades of freelance full-stack AI consulting & technical instruction with foundational enterprise aviation engineering.',
      cvCta: 'Download Full CV (PDF)',
      keyClientsHeading: 'Key Client Engagements',
    },
    contact: {
      eyebrow: 'Get in Touch',
      heading: "Let's Talk About Your Project",
      description:
        'Have a project in mind, need guidance on AI or software delivery, or want to organize team training? Send me a quick note below.',
      directChannelsLabel: 'Other Ways to Connect',
      portfolioLabel: 'Website',
      privacyNote: 'Your email stays private—simply use this form or reach out on LinkedIn.',
      languagesLabel: 'Spoken Languages',
      form: {
        nameLabel: 'Your name',
        namePlaceholder: 'e.g. Camille Martin',
        emailLabel: 'Your email',
        emailPlaceholder: 'you@example.com',
        topicLabel: 'What is this about?',
        topicOptional: '(optional)',
        topicPlaceholder: 'Project idea, advice, training, or collaboration',
        messageLabel: 'Your message',
        messagePlaceholder:
          "Tell me a little about what you're looking for and when you'd like to start...",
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
        genericError: 'We could not send your message right now. Please try again in a moment.',
        linkedinFallbackCta: 'Message on LinkedIn',
      },
    },
    footer: {
      portfolioLabel: 'Portfolio',
      contactLabel: 'Contact',
      tutorialsLabel: 'Tutorials',
      tutorialsHref: '/tutorials',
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
      links: [
        { href: '/fr#projects', label: 'Projets' },
        { href: '/fr#skills', label: 'Compétences' },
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
      locationTag: 'Ingénieur diplômé ENSIMAG · France & Remote',
      viewWorkCta: 'Voir les projets',
      contactCta: 'Prendre contact',
      featuredEyebrow: 'Étude de cas à la une',
    },
    projects: {
      eyebrow: 'Réalisations sélectionnées',
      heading: 'Projets & Études de cas',
      description:
        'Architectures de production mêlant IA appliquée et pipelines RAG, plateformes communautaires haute disponibilité, applications mobiles et systèmes aéronautiques 24h/24.',
      filterAria: 'Filtrer les projets par domaine',
      caseStudyCta: 'Découvrir le cas',
      backToProjects: 'Retour aux projets',
      liveDemoCta: "Aperçu de l'architecture",
      githubCta: 'Voir sur GitHub',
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
      notFoundTitle: 'Projet introuvable',
      notFoundDescription: "L'étude de cas demandée est introuvable.",
    },
    skills: {
      eyebrow: 'Savoir-faire technique',
      heading: 'Compétences & Stack technique',
      description:
        'Maîtrise de bout en bout : agents IA, RAG, vision par ordinateur, frameworks backend, applications mobiles multiplateformes et infrastructure conteneurisée.',
      softSkillsTitle: 'Savoir-être & Management',
      softSkillsSummary:
        'Pilotage technique, pédagogie et coordination d’équipes pluridisciplinaires.',
      detailsTitle: 'Langues, Centres d’intérêt & Infos',
      detailsSummary:
        'Langues de travail, centres d’intérêt et informations pratiques de mobilité.',
      languagesLabel: 'Langues',
      interestsLabel: 'Centres d’intérêt',
      detailsLabel: 'Informations',
    },
    experience: {
      eyebrow: 'Parcours professionnel',
      heading: 'Expérience & Références',
      descriptionPrefix:
        'alliant deux décennies de conseil Full-Stack IA et de formation intensive à une solide expérience en systèmes aéronautiques critiques.',
      cvCta: 'Télécharger le CV (PDF)',
      keyClientsHeading: 'Missions clients principales',
    },
    contact: {
      eyebrow: 'Prendre contact',
      heading: 'Parlons de votre projet',
      description:
        'Vous avez un projet en tête, besoin d’un accompagnement en IA ou développement logiciel, ou souhaitez organiser une formation ? Écrivez-moi simplement ci-dessous.',
      directChannelsLabel: 'Autres moyens d’échange',
      portfolioLabel: 'Site web',
      privacyNote:
        'Votre adresse reste protégée : utilisez ce formulaire ou contactez-moi directement sur LinkedIn.',
      languagesLabel: 'Langues parlées',
      form: {
        nameLabel: 'Votre nom',
        namePlaceholder: 'Ex. Camille Martin',
        emailLabel: 'Votre adresse e-mail',
        emailPlaceholder: 'vous@exemple.com',
        topicLabel: 'De quoi s’agit-il ?',
        topicOptional: '(facultatif)',
        topicPlaceholder: 'Idée de projet, conseil, formation ou collaboration',
        messageLabel: 'Votre message',
        messagePlaceholder:
          'Décrivez brièvement votre besoin et le calendrier souhaité...',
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
        genericError:
          'Impossible d’envoyer votre message pour le moment. Merci de réessayer dans quelques instants.',
        linkedinFallbackCta: 'Écrire sur LinkedIn',
      },
    },
    footer: {
      portfolioLabel: 'Portfolio',
      contactLabel: 'Contact',
      tutorialsLabel: 'Tutoriels',
      tutorialsHref: '/tutoriels',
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

export function getAlternateLocalePath(pathname: string, targetLocale: Locale): string {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (targetLocale === 'fr') {
    if (cleanPath === '/' || cleanPath === '/en') return '/fr';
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
    return '/fr';
  }

  // targetLocale === 'en'
  if (cleanPath === '/fr' || cleanPath === '/en' || cleanPath === '/') return '/';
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
  if (cleanPath.startsWith('/projects/')) return cleanPath;
  return '/';
}
