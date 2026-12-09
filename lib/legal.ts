import type { Locale } from './i18n';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: { label: string; value: string }[];
}

export interface LegalDocument {
  kind: 'legal-notice' | 'privacy';
  eyebrow: string;
  title: string;
  lead: string;
  lastUpdatedLabel: string;
  lastUpdatedValue: string;
  summaryCards: { title: string; description: string }[];
  sections: LegalSection[];
  tocTitle: string;
  crossLinkLabel: string;
  crossLinkHref: string;
  contactCtaLabel: string;
}

export const LEGAL_NOTICE_BY_LOCALE: Record<Locale, LegalDocument> = {
  en: {
    kind: 'legal-notice',
    eyebrow: 'Legal Compliance · French LCEN',
    title: 'Legal Notice',
    lead: 'Mandatory publisher, editorial responsibility, hosting, and intellectual property disclosures pursuant to Article 6 of French Law n° 2004-575 (LCEN).',
    lastUpdatedLabel: 'Last updated',
    lastUpdatedValue: 'December 2026',
    tocTitle: 'On this page',
    crossLinkLabel: 'Read Privacy & GDPR Policy',
    crossLinkHref: '/privacy',
    contactCtaLabel: 'Contact the Publisher',
    summaryCards: [
      {
        title: 'Publisher',
        description: 'LE Long — Google AI Studio Architect, Full-Stack AI Agents Engineer & Bootcamp Coach (France).',
      },
      {
        title: 'Hosting',
        description: 'Google Cloud Run (Google Ireland Limited, Dublin, Ireland).',
      },
      {
        title: 'Tracking Posture',
        description: 'Zero advertising or behavioral tracking cookies used on this website.',
      },
    ],
    sections: [
      {
        id: 'publisher',
        heading: '01. Website Publisher & Editorial Director',
        paragraphs: [
          'This website (https://lelong.ai.studio) is published and edited by LE Long, Google AI Studio Architect, Full-Stack AI Agents Engineer and Bootcamp Coach, acting as Publication Director.',
          'To protect personal contact details against automated scraping, inquiries are routed securely through the encrypted site contact form or via the publisher’s verified LinkedIn profile.',
        ],
        bullets: [
          { label: 'Publication Director', value: 'LE Long' },
          {
            label: 'Publishing Capacity',
            value:
              'Personal non-commercial engineering portfolio (Article 6 III-2 of French Law n° 2004-575; publisher identification details are held by the hosting provider)',
          },
          { label: 'Location', value: 'France · Remote / International' },
          { label: 'Direct Contact', value: 'Contact form at https://lelong.ai.studio/#contact' },
        ],
      },
      {
        id: 'hosting',
        heading: '02. Hosting Infrastructure',
        paragraphs: [
          'The application is hosted on Google Cloud Platform (Cloud Run) infrastructure operated in the European Union for European users.',
        ],
        bullets: [
          { label: 'Hosting Provider', value: 'Google Ireland Limited (Google Cloud)' },
          {
            label: 'Registered Address',
            value: 'Gordon House, Barrow Street, Dublin 4, Ireland',
          },
          { label: 'Website', value: 'https://cloud.google.com' },
        ],
      },
      {
        id: 'intellectual-property',
        heading: '03. Intellectual Property & Trademarks',
        paragraphs: [
          'All original engineering case studies, technical tutorials, architecture diagrams, source code snippets, and editorial copy published on https://lelong.ai.studio are the intellectual property of LE Long unless stated otherwise.',
          'Reproduction or redistribution of original content without prior written authorization is prohibited, except for short quotations citing the source URL or code snippets explicitly licensed for developer reuse in tutorials.',
          'Third-party names, organizations, and technologies cited in career history (such as ENSIMAG, Amadeus, Qantas, British Airways, Air France, Eurocontrol, Thomson CSF, Epitech, Simplon, Google, or Symfony) remain the trademarks of their respective owners and are referenced strictly as factual professional background.',
        ],
      },
      {
        id: 'liability',
        heading: '04. Liability & External Links',
        paragraphs: [
          'Technical tutorials and architectural benchmarks are provided for informational and educational purposes. While care is taken to keep documentation accurate and up to date, the publisher cannot be held liable for direct or indirect damages arising from external integrations or third-party service outages.',
          'Hyperlinks pointing to external platforms (such as GitHub, LinkedIn, or official vendor documentation) lead to third-party resources outside the editorial control of this website.',
        ],
      },
    ],
  },
  fr: {
    kind: 'legal-notice',
    eyebrow: 'Conformité légale · Loi LCEN',
    title: 'Mentions légales',
    lead: 'Informations obligatoires relatives à l’éditeur, à la direction de la publication, à l’hébergement et à la propriété intellectuelle conformément à l’article 6 de la loi n° 2004-575 du 21 juin 2004 (LCEN).',
    lastUpdatedLabel: 'Dernière mise à jour',
    lastUpdatedValue: 'Décembre 2026',
    tocTitle: 'Sur cette page',
    crossLinkLabel: 'Consulter la Politique de confidentialité & RGPD',
    crossLinkHref: '/confidentialite',
    contactCtaLabel: 'Contacter l’éditeur',
    summaryCards: [
      {
        title: 'Éditeur',
        description: 'LE Long — Architecte Google AI Studio, Ingénieur Agents IA FullStack & Formateur Bootcamps (France).',
      },
      {
        title: 'Hébergeur',
        description: 'Google Cloud Run (Google Ireland Limited, Dublin, Irlande).',
      },
      {
        title: 'Traceurs',
        description: 'Site sans cookies publicitaires ni traceurs comportementaux tiers.',
      },
    ],
    sections: [
      {
        id: 'publisher',
        heading: '01. Éditeur du site & Direction de la publication',
        paragraphs: [
          'Le présent site (https://lelong.ai.studio) est édité par LE Long, Architecte Google AI Studio, Ingénieur Agents IA FullStack et Formateur Bootcamps, qui assure également la direction de la publication.',
          'Afin de prévenir la collecte automatisée (spam), la prise de contact s’effectue via le formulaire sécurisé du site ou via le profil LinkedIn officiel de l’éditeur.',
        ],
        bullets: [
          { label: 'Directeur de la publication', value: 'LE Long' },
          {
            label: 'Qualité de publication',
            value:
              'Site personnel non commercial à vocation de portfolio professionnel (article 6 III-2 de la loi n° 2004-575 ; les éléments d’identification personnelle sont conservés par l’hébergeur)',
          },
          { label: 'Localisation', value: 'France · Remote / International' },
          { label: 'Contact direct', value: 'Formulaire sur https://lelong.ai.studio/fr#contact' },
        ],
      },
      {
        id: 'hosting',
        heading: '02. Hébergement technique',
        paragraphs: [
          'Le site et ses routes applicatives sont hébergés sur l’infrastructure Google Cloud Platform (Cloud Run) dans l’Union européenne.',
        ],
        bullets: [
          { label: 'Hébergeur', value: 'Google Ireland Limited (Google Cloud)' },
          {
            label: 'Adresse postale',
            value: 'Gordon House, Barrow Street, Dublin 4, Irlande',
          },
          { label: 'Site officiel', value: 'https://cloud.google.com' },
        ],
      },
      {
        id: 'intellectual-property',
        heading: '03. Propriété intellectuelle & marques citées',
        paragraphs: [
          'L’ensemble des études de cas d’architecture, tutoriels techniques, schémas vectoriels et textes éditoriaux publiés sur https://lelong.ai.studio sont la propriété intellectuelle de LE Long, sauf mention contraire.',
          'Toute reproduction ou diffusion sans autorisation préalable écrite est interdite, à l’exception des courtes citations mentionnant la source ou des extraits de configuration explicitement partagés dans les guides techniques.',
          'Les marques, écoles et entreprises mentionnées dans le parcours professionnel (ENSIMAG, Amadeus, Qantas, British Airways, Air France, Eurocontrol, Thomson CSF, Epitech, Simplon, Google, Symfony) appartiennent à leurs détenteurs respectifs et ne sont citées qu’à titre de référence factuelle d’expérience.',
        ],
      },
      {
        id: 'liability',
        heading: '04. Responsabilité & liens hypertextes',
        paragraphs: [
          'Les tutoriels et retours d’architecture sont mis à disposition à titre informatif et pédagogique. Malgré le soin apporté à l’exactitude des contenus, l’éditeur ne saurait être tenu responsable des dommages directs ou indirects liés à l’utilisation de services tiers.',
          'Les liens externes (GitHub, LinkedIn, documentations tierces) renvoient vers des ressources indépendantes dont l’éditeur ne contrôle pas le contenu.',
        ],
      },
    ],
  },
};

export const PRIVACY_POLICY_BY_LOCALE: Record<Locale, LegalDocument> = {
  en: {
    kind: 'privacy',
    eyebrow: 'Data Protection · EU GDPR & French CNIL',
    title: 'Privacy Policy & Cookies',
    lead: 'How personal data submitted through the contact form is processed, why this website operates without tracking cookies, and how to exercise your GDPR rights.',
    lastUpdatedLabel: 'Last updated',
    lastUpdatedValue: 'December 2026',
    tocTitle: 'On this page',
    crossLinkLabel: 'Read Legal Notice',
    crossLinkHref: '/legal-notice',
    contactCtaLabel: 'Exercise Your Rights via Contact',
    summaryCards: [
      {
        title: 'Zero Tracking Cookies',
        description: 'No advertising cookies, no cross-site fingerprinting, no consent popups needed.',
      },
      {
        title: 'Minimal Contact Data',
        description: 'Name, email, subject, and message are relayed by email with zero database storage.',
      },
      {
        title: 'Full GDPR Rights',
        description: 'Access, rectification, erasure, objection, and CNIL complaint rights guaranteed.',
      },
    ],
    sections: [
      {
        id: 'controller',
        heading: '01. Data Controller',
        paragraphs: [
          'The data controller responsible for personal data collected on https://lelong.ai.studio is LE Long (France), reachable via the site contact form or LinkedIn.',
        ],
      },
      {
        id: 'data-collected',
        heading: '02. Data Collected, Purpose & Legal Basis',
        paragraphs: [
          'Personal data is collected strictly when you voluntarily submit the contact form. No user accounts, profiling, or automated decision-making are performed.',
        ],
        bullets: [
          {
            label: 'Contact Form Fields',
            value: 'Name, email address, optional topic/subject, and inquiry message.',
          },
          {
            label: 'Purpose',
            value:
              'Responding to recruitment opportunities, consulting requests, technical training inquiries, or legal/privacy requests.',
          },
          {
            label: 'Legal Basis (GDPR Art. 6)',
            value:
              'Explicit user acknowledgment / pre-contractual measures (Art. 6(1)(b)) and legitimate interest in managing professional correspondence (Art. 6(1)(f)).',
          },
          {
            label: 'Security & Anti-Abuse Logs',
            value:
              'Transient in-memory rate limiting per network IP to protect the email relay against automated spam (Art. 6(1)(f)), never written to a visitor tracking profile.',
          },
        ],
      },
      {
        id: 'retention',
        heading: '03. Storage, Recipients & Retention Period',
        paragraphs: [
          'Contact form submissions are NOT stored in any application database on this server. Validated messages are transmitted over TLS directly to the publisher’s inbox.',
          'Professional email exchanges are retained only for the duration needed to process your request and, for active prospects or clients, for a maximum of 3 years following the last contact, unless earlier deletion is requested.',
          'Technical sub-processors are strictly limited to Google Cloud Run (application hosting) and Google Gmail SMTP (encrypted email delivery). Data is never sold or shared with third-party brokers.',
        ],
      },
      {
        id: 'cookies-analytics',
        heading: '04. Cookies, Local Storage & CNIL-Compliant Analytics',
        paragraphs: [
          'This website operates without advertising, social-media, or behavioral tracking cookies. Accordingly, no cookie consent banner is required under Article 82 of the French Data Protection Act and CNIL guidelines.',
          'Only a strictly functional browser localStorage key ("lelong-theme") is used when you toggle Light or Dark mode so your visual preference persists across page loads.',
          'If privacy-preserving audience measurement is enabled on this domain, it strictly complies with CNIL exemption criteria: cookieless measurement, zero cross-site identifiers, anonymized IP handling, and aggregate page-view counts only.',
        ],
      },
      {
        id: 'your-rights',
        heading: '05. Your GDPR Rights & Supervisory Authority',
        paragraphs: [
          'Under the EU General Data Protection Regulation (GDPR) and the French Data Protection Act (Loi Informatique et Libertés), you hold the right of access, rectification, erasure, restriction of processing, portability, and objection to processing.',
          'To exercise any of these rights, send a message via https://lelong.ai.studio/#contact stating your request. You also have the right to lodge a complaint with the French supervisory authority: CNIL (Commission Nationale de l’Informatique et des Libertés — https://www.cnil.fr, 3 Place de Fontenoy, TSA 80715, 75334 Paris Cedex 07).',
        ],
      },
    ],
  },
  fr: {
    kind: 'privacy',
    eyebrow: 'Protection des données · RGPD & CNIL',
    title: 'Politique de confidentialité & Cookies',
    lead: 'Modalités de traitement des données transmises via le formulaire de contact, fonctionnement sans cookies traceurs conforme aux recommandations de la CNIL et exercice de vos droits RGPD.',
    lastUpdatedLabel: 'Dernière mise à jour',
    lastUpdatedValue: 'Décembre 2026',
    tocTitle: 'Sur cette page',
    crossLinkLabel: 'Consulter les Mentions légales',
    crossLinkHref: '/mentions-legales',
    contactCtaLabel: 'Exercer vos droits par contact',
    summaryCards: [
      {
        title: 'Zéro cookie traceur',
        description: 'Aucun cookie publicitaire ni profilage tiers ; aucune bannière intrusive.',
      },
      {
        title: 'Données minimales',
        description: 'Nom, e-mail, sujet et message transmis par e-mail sans stockage en base de données.',
      },
      {
        title: 'Droits RGPD garantis',
        description: 'Accès, rectification, effacement, opposition et réclamation auprès de la CNIL.',
      },
    ],
    sections: [
      {
        id: 'controller',
        heading: '01. Responsable du traitement',
        paragraphs: [
          'Le responsable du traitement des données personnelles collectées sur https://lelong.ai.studio est LE Long (France), joignable via le formulaire de contact du site ou sur LinkedIn.',
        ],
      },
      {
        id: 'data-collected',
        heading: '02. Données collectées, finalités et base légale',
        paragraphs: [
          'Les données personnelles sont collectées uniquement lorsque vous soumettez volontairement le formulaire de contact. Aucun compte utilisateur, profilage ou prise de décision automatisée n’est mis en œuvre.',
        ],
        bullets: [
          {
            label: 'Champs collectés',
            value: 'Nom, adresse e-mail, sujet facultatif et contenu du message.',
          },
          {
            label: 'Finalité du traitement',
            value:
              'Répondre aux opportunités de recrutement, demandes de conseil, projets d’architecture, formations techniques ou demandes liées aux droits RGPD.',
          },
          {
            label: 'Base légale (RGPD Art. 6)',
            value:
              'Consentement explicite et mesures précontractuelles (Art. 6.1.b), ainsi que l’intérêt légitime à assurer le suivi des échanges professionnels (Art. 6.1.f).',
          },
          {
            label: 'Protection anti-abus',
            value:
              'Limitation temporaire de débit en mémoire serveur par adresse réseau pour protéger l’envoi d’e-mails contre les robots (Art. 6.1.f), sans constitution de fichier de suivi.',
          },
        ],
      },
      {
        id: 'retention',
        heading: '03. Conservation, destinataires et durée',
        paragraphs: [
          'Les messages envoyés via le formulaire ne sont conservés dans aucune base de données applicative sur le serveur. Après validation, ils sont acheminés directement par transport chiffré TLS vers la messagerie de l’éditeur.',
          'Les échanges professionnels sont conservés le temps nécessaire au traitement de la demande et au maximum 3 ans après le dernier contact actif pour les échanges de prospection B2B, sauf demande d’effacement anticipé.',
          'Les sous-traitants techniques se limitent à Google Cloud Run (hébergement applicatif) et Google Gmail SMTP (acheminement sécurisé des e-mails). Aucune donnée n’est cédée, louée ou vendue à des tiers.',
        ],
      },
      {
        id: 'cookies-analytics',
        heading: '04. Cookies, stockage local et mesure d’audience CNIL',
        paragraphs: [
          'Ce site fonctionne sans cookies publicitaires, sociaux ou de suivi comportemental. Conformément à l’article 82 de la loi Informatique et Libertés et aux lignes directrices de la CNIL, aucun bandeau de consentement aux cookies n’est requis.',
          'Seule une clé technique de préférence visuelle (« lelong-theme ») est enregistrée dans le stockage local du navigateur (localStorage) lorsque vous basculez entre les modes clair et sombre.',
          'Si une mesure d’audience respectueuse de la vie privée est activée sur le domaine, elle respecte strictement les critères d’exemption CNIL : absence de cookies, aucun identifiant inter-sites, anonymisation de l’adresse IP et statistiques strictement agrégées.',
        ],
      },
      {
        id: 'your-rights',
        heading: '05. Vos droits RGPD et recours CNIL',
        paragraphs: [
          'Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés, vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, de portabilité et d’opposition concernant vos données.',
          'Pour exercer vos droits, adressez votre demande via https://lelong.ai.studio/fr#contact. Vous pouvez également introduire une réclamation auprès de la CNIL (Commission Nationale de l’Informatique et des Libertés — https://www.cnil.fr, 3 Place de Fontenoy, TSA 80715, 75334 Paris Cedex 07).',
        ],
      },
    ],
  },
};

export function getLegalNotice(locale: Locale): LegalDocument {
  return LEGAL_NOTICE_BY_LOCALE[locale];
}

export function getPrivacyPolicy(locale: Locale): LegalDocument {
  return PRIVACY_POLICY_BY_LOCALE[locale];
}
