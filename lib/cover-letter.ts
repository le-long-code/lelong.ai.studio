import type { Locale } from './i18n';
import type { AtsBestPracticeItem } from './cv';
import { getProfile } from './portfolio';

export interface CoverLetterSender {
  name: string;
  headline: string;
  locationLabel: string;
  locationValue: string;
  websiteLabel: string;
  websiteUrl: string;
  linkedinLabel: string;
  linkedinUrl: string;
  githubLabel: string;
  githubUrl: string;
}

export interface CoverLetterRecipient {
  dateLabel: string;
  dateValue: string;
  companyLabel: string;
  companyValue: string;
  recipientLabel: string;
  recipientValue: string;
  roleLabel: string;
  roleValue: string;
  locationLabel: string;
  locationValue: string;
}

export type CoverLetterBodyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

export interface CoverLetterDocument {
  locale: Locale;
  printFilenameTitle: string;
  plainTextFilename: string;
  eyebrow: string;
  backToPortfolioLabel: string;
  printPdfButtonLabel: string;
  tipsToggleLabel: string;
  tipsHeading: string;
  tipsIntro: string;
  tips: AtsBestPracticeItem[];
  sectionHeadings: {
    applicationDetails: string;
    letterBody: string;
  };
  sender: CoverLetterSender;
  recipient: CoverLetterRecipient;
  subjectLabel: string;
  subject: string;
  salutation: string;
  bodyBlocks: CoverLetterBodyBlock[];
  closing: string;
  signatureName: string;
  signatureTitle: string;
}

export function getCoverLetterPrintFilenameTitle(locale: Locale): string {
  return locale === 'fr'
    ? 'Lettre-Motivation-LE-Long-FR-Ingenieur-IA'
    : 'Cover-Letter-LE-Long-EN-AI-Software-Engineer';
}

export function getCoverLetterPlainTextFilename(locale: Locale): string {
  return locale === 'fr'
    ? 'Lettre-Motivation-LE-Long-FR.txt'
    : 'Cover-Letter-LE-Long-EN.txt';
}

export function getCoverLetterTips(locale: Locale): AtsBestPracticeItem[] {
  if (locale === 'fr') {
    return [
      {
        title: 'Export PDF fidèle sur 1 page A4',
        detail:
          'Lors de l’impression (Enregistrer au format PDF), décochez « En-têtes et pieds de page » du navigateur et conservez le format A4 pour obtenir une lettre formelle prête à joindre aux portails demandant un PDF.',
      },
      {
        title: 'Export texte brut sans balises pour les formulaires web',
        detail:
          'Utilisez « Texte brut (formulaires) » pour copier ou télécharger une version dépourvue de Markdown (#, **, *) et de code HTML, prête à coller dans n’importe quel champ textarea de candidature.',
      },
      {
        title: 'Option « Corps du message uniquement »',
        detail:
          'Lorsque le formulaire de candidature demande déjà votre nom, votre e-mail et l’entreprise dans des champs séparés, activez « Corps uniquement » pour ne copier que la formule d’appel, les paragraphes et la signature.',
      },
    ];
  }

  return [
    {
      title: 'Clean single-page A4 PDF export',
      detail:
        'When clicking "Print / Save as PDF", uncheck browser "Headers and footers" and keep A4 or Letter size for a crisp formal motivation letter ready for portals requiring a PDF attachment.',
    },
    {
      title: 'Zero-markup plain text export for application forms',
      detail:
        'Use "Plain Text (Forms)" to copy or download uncoded plain text with all Markdown (#, **, *) and HTML tags stripped—ready to paste directly into Workday, Greenhouse, Lever, or standard form textareas.',
    },
    {
      title: 'Body-only vs. full-letter plain text modes',
      detail:
        'When an application form already captures your name, email, and role in separate inputs, switch the Plain Text panel to "Body Only" to copy just the salutation, body paragraphs, and closing signature.',
    },
  ];
}

export function getCoverLetterDocument(
  locale: Locale = 'en'
): CoverLetterDocument {
  const profile = getProfile(locale);

  if (locale === 'fr') {
    return {
      locale: 'fr',
      printFilenameTitle: getCoverLetterPrintFilenameTitle('fr'),
      plainTextFilename: getCoverLetterPlainTextFilename('fr'),
      eyebrow:
        'Lettre de motivation · Export PDF & Texte brut pour formulaires',
      backToPortfolioLabel: 'Retour au portfolio',
      printPdfButtonLabel: 'Imprimer / Enregistrer en PDF',
      tipsToggleLabel: 'Conseils export',
      tipsHeading:
        'Exporter pour un portail PDF ou un champ texte de candidature',
      tipsIntro:
        'Cette page génère à la fois une lettre formelle imprimable en PDF et un texte brut sans aucune balise :',
      tips: getCoverLetterTips('fr'),
      sectionHeadings: {
        applicationDetails: 'Détails de la candidature',
        letterBody: 'Contenu de la lettre',
      },
      sender: {
        name: profile.name,
        headline: profile.headline,
        locationLabel: 'Localisation',
        locationValue: 'France · Remote / International',
        websiteLabel: 'Site web',
        websiteUrl: 'https://lelong.ai.studio',
        linkedinLabel: 'LinkedIn',
        linkedinUrl: profile.linkedinUrl,
        githubLabel: 'GitHub',
        githubUrl: profile.githubUrl,
      },
      recipient: {
        dateLabel: 'Date',
        dateValue: 'Décembre 2026',
        companyLabel: 'Entreprise',
        companyValue: '[Nom de l’entreprise]',
        recipientLabel: 'Destinataire',
        recipientValue: 'À l’attention de l’équipe recrutement',
        roleLabel: 'Poste visé',
        roleValue: '[Intitulé du poste — ex. Architecte IA & Full-Stack]',
        locationLabel: 'Lieu',
        locationValue: 'France / Remote',
      },
      subjectLabel: 'Objet',
      subject:
        'Candidature au poste de [Intitulé du poste] — Ingénieur Logiciel ENSIMAG & Architecte IA Full-Stack',
      salutation: 'Madame, Monsieur,',
      bodyBlocks: [
        {
          type: 'paragraph',
          text: 'Diplômé de l’ENSIMAG (1998) avec plus de **25 ans d’expérience en ingénierie logicielle**, je vous propose ma candidature pour le poste de **[Intitulé du poste]** au sein de **[Nom de l’entreprise]**. Mon parcours réunit la rigueur des systèmes critiques disponibles 24h/24 et la livraison pragmatique de plateformes IA modernes sous Google AI Studio, API Gemini, Next.js et Python.',
        },
        {
          type: 'paragraph',
          text: 'Au fil de mes missions, j’ai conçu et industrialisé des architectures fiables répondant directement aux enjeux de production actuels :',
        },
        {
          type: 'list',
          items: [
            '**Architecture IA & Agents LLM :** Fondateur du réseau professionnel F.R.A.I.S.E et concepteur de pipelines multimodaux (Vision, RAG, agents outillés, API Gemini, FastAPI, Docker et tests E2E Playwright).',
            '**Coaching technique & livraison agile :** Conception et animation de bootcamps intensifs (1 000 h, plus de 200 développeurs formés) centrés sur la qualité logicielle, le découpage vertical et les Design Patterns.',
            '**Systèmes critiques & grands comptes :** 7+ ans comme Ingénieur Logiciel Senior et Product Owner sur des applications aéronautiques 24h/24 (Amadeus, Air France, Qantas, British Airways, Eurocontrol, Thomson CSF).',
          ],
        },
        {
          type: 'paragraph',
          text: 'Au-delà de la maîtrise technique, j’apprécie particulièrement traduire des objectifs métier exigeants en produits fiables, mesurables et maintenables par les équipes. Rejoindre **[Nom de l’entreprise]** serait l’occasion de mettre cette double culture — architecture produit IA et exigence d’ingénierie — au service de vos prochains déploiements.',
        },
        {
          type: 'paragraph',
          text: 'Je serais ravi d’échanger avec vous lors d’un entretien afin de détailler la manière dont mon expérience peut contribuer concrètement à vos projets.',
        },
      ],
      closing:
        'Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.',
      signatureName: profile.name,
      signatureTitle:
        'Ingénieur Logiciel ENSIMAG 1998 · Architecte Google AI Studio & Full-Stack',
    };
  }

  return {
    locale: 'en',
    printFilenameTitle: getCoverLetterPrintFilenameTitle('en'),
    plainTextFilename: getCoverLetterPlainTextFilename('en'),
    eyebrow: 'Motivation Letter · Print-to-PDF & Plain Text Form Export',
    backToPortfolioLabel: 'Back to Portfolio',
    printPdfButtonLabel: 'Print / Save as PDF',
    tipsToggleLabel: 'Export Tips',
    tipsHeading: 'Exporting for PDF Attachments or Web Application Textareas',
    tipsIntro:
      'This page produces both a formal A4 PDF letter and uncoded plain text ready for online application portals:',
    tips: getCoverLetterTips('en'),
    sectionHeadings: {
      applicationDetails: 'Application Details',
      letterBody: 'Letter Content',
    },
    sender: {
      name: profile.name,
      headline: profile.headline,
      locationLabel: 'Location',
      locationValue: 'France · Remote / International',
      websiteLabel: 'Website',
      websiteUrl: 'https://lelong.ai.studio',
      linkedinLabel: 'LinkedIn',
      linkedinUrl: profile.linkedinUrl,
      githubLabel: 'GitHub',
      githubUrl: profile.githubUrl,
    },
    recipient: {
      dateLabel: 'Date',
      dateValue: 'December 2026',
      companyLabel: 'Company',
      companyValue: '[Company Name]',
      recipientLabel: 'Recipient',
      recipientValue: 'Hiring Team',
      roleLabel: 'Target Role',
      roleValue: '[Target Role — e.g., Principal AI & Full-Stack Engineer]',
      locationLabel: 'Location',
      locationValue: 'Remote / Hybrid',
    },
    subjectLabel: 'Subject',
    subject:
      'Application for [Target Role] — ENSIMAG Software Engineer & Full-Stack AI Architect',
    salutation: 'Dear Hiring Team,',
    bodyBlocks: [
      {
        type: 'paragraph',
        text: 'As an ENSIMAG Software Engineer (1998) with over **25 years of production engineering experience**, I am writing to express my strong interest in the **[Target Role]** position at **[Company Name]**. My background bridges 24x7 mission-critical systems reliability with modern applied AI delivery across Google AI Studio, the Gemini API, Next.js, TypeScript, and Python.',
      },
      {
        type: 'paragraph',
        text: 'Throughout my career, I have partnered with product and engineering teams to ship resilient, verifiable software from initial architecture through production operations:',
      },
      {
        type: 'list',
        items: [
          '**Applied AI & Agent Architecture:** Founder of the F.R.A.I.S.E professional network and builder of multimodal Vision, RAG, and tool-using LLM pipelines using the Gemini API, FastAPI, Docker, and automated Playwright verification.',
          '**Technical Leadership & Agile Coaching:** Designed and coached intensive 1,000-hour engineering bootcamps (200+ builders trained) grounded in clean architecture, design patterns, and vertical-slice product delivery.',
          '**24x7 Enterprise & Aviation Systems:** 7+ years as Senior Software Engineer and Product Owner on mission-critical aviation platforms for Amadeus, Air France, Qantas, British Airways, Eurocontrol, and Thomson CSF.',
        ],
      },
      {
        type: 'paragraph',
        text: 'I thrive in environments where high engineering standards, clear product ownership, and pragmatic AI integration reinforce each other. Joining **[Company Name]** would allow me to bring both hands-on architecture depth and steady cross-functional execution to your upcoming roadmap.',
      },
      {
        type: 'paragraph',
        text: 'Thank you for your time and consideration. I would welcome the opportunity to discuss how my experience aligns with your team’s goals.',
      },
    ],
    closing: 'Sincerely,',
    signatureName: profile.name,
    signatureTitle:
      'ENSIMAG 1998 Software Engineer · Google AI Studio & Full-Stack Architect',
  };
}
