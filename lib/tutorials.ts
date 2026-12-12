import type { Locale } from './i18n';

export interface TutorialSummary {
  slug: string;
  category: string;
  readTime: string;
  title: string;
  description: string;
  updatedAt: string;
}

export interface GmailSmtpGuideContent {
  eyebrow: string;
  tags: string[];
  title: string;
  lead: string;
  highlights: {
    id: 'twofa' | 'apppass' | 'server';
    title: string;
    description: string;
  }[];
  steps: {
    step1: {
      heading: string;
      intro: string;
      items: { num: string; html: string }[];
    };
    step2: {
      heading: string;
      intro: string;
      items: { num: string; html: string }[];
    };
    step3: {
      heading: string;
      intro: string;
      codeTitle: string;
      vars: { name: string; required: string; description: string }[];
      whereTitle: string;
      hostedLabel: string;
      hostedDesc: string;
      localLabel: string;
      localDesc: string;
    };
    step4: {
      heading: string;
      intro: string;
      bullets: { title: string; body: string }[];
    };
    step5: {
      heading: string;
      causeLabel: string;
      fixLabel: string;
      items: { issue: string; cause: string; fix: string }[];
    };
  };
  sidebar: {
    title: string;
    subtitle: string;
    specs: { parameter: string; value: string }[];
    cta: string;
  };
}

export const TUTORIALS_BY_LOCALE: Record<Locale, TutorialSummary[]> = {
  en: [
    {
      slug: 'google-ai-studio-best-practices',
      category: 'AI Engineering & Agile',
      readTime: '6 min read',
      title: 'Google AI Studio Best Practices & Agile Team Playbook',
      description:
        'Architecture guardrails, expert-role checklists vs. roleplay pitfalls, agile sprint slicing, and a copyable prompt template for building this Next.js project.',
      updatedAt: 'December 2026',
    },
    {
      slug: 'gmail-smtp',
      category: 'Email & Integrations',
      readTime: '5 min read',
      title: 'Gmail SMTP & App Password Setup',
      description:
        'Step-by-step guide to enabling Google 2-Step Verification, creating a 16-character App Password, and connecting your Gmail inbox to the site contact form.',
      updatedAt: 'December 2026',
    },
    {
      slug: 'html-cv-to-pdf',
      category: 'CV & Print Engineering',
      readTime: '5 min read',
      title: 'Exporting an HTML CV to an ATS-Compatible PDF',
      description:
        'How to turn a responsive React/Next.js CV into a clean, single-column, selectable-text PDF with @media print CSS and browser Print-to-PDF best practices.',
      updatedAt: 'December 2026',
    },
  ],
  fr: [
    {
      slug: 'google-ai-studio-best-practices',
      category: 'Ingénierie IA & Agile',
      readTime: '6 min de lecture',
      title: 'Bonnes pratiques Google AI Studio & Workflow Agile',
      description:
        'Garde-fous d’architecture, conseil sur les équipes d’experts et rôles détaillés en agile, découpage par sprints verticaux et modèle de prompt prêt à l’emploi.',
      updatedAt: 'Décembre 2026',
    },
    {
      slug: 'gmail-smtp',
      category: 'E-mail & Intégrations',
      readTime: '5 min de lecture',
      title: 'Configuration Gmail SMTP & Mot de passe d’application',
      description:
        'Guide pas à pas pour activer la validation en deux étapes Google, créer un mot de passe d’application à 16 caractères et relier votre boîte Gmail au formulaire de contact.',
      updatedAt: 'Décembre 2026',
    },
    {
      slug: 'html-cv-to-pdf',
      category: 'CV & Impression PDF',
      readTime: '5 min de lecture',
      title: 'Exporter un CV HTML en PDF compatible ATS',
      description:
        'Comment transformer un CV React/Next.js en un PDF propre sur une colonne, 100 % sélectionnable, grâce à @media print et aux bonnes pratiques d’export.',
      updatedAt: 'Décembre 2026',
    },
  ],
};

export const GMAIL_SMTP_GUIDE: Record<Locale, GmailSmtpGuideContent> = {
  en: {
    eyebrow: 'Tutorial',
    tags: ['Gmail SMTP', 'Google App Password'],
    title: 'Gmail SMTP & App Password Setup',
    lead: 'Configure server-side Gmail SMTP delivery so contact form inquiries arrive directly in your inbox without exposing credentials to the browser.',
    highlights: [
      {
        id: 'twofa',
        title: '2-Step Verification Required',
        description:
          'Google requires 2-Step Verification on your account before App Passwords can be generated.',
      },
      {
        id: 'apppass',
        title: '16-Character App Password',
        description:
          'Dedicated credential scoped solely to sending mail—never use your primary Google password.',
      },
      {
        id: 'server',
        title: 'Server-Side Delivery',
        description:
          'Credentials remain strictly in server environment variables and all visitor inputs are sanitized.',
      },
    ],
    steps: {
      step1: {
        heading: '01. Enable 2-Step Verification',
        intro:
          'Google hides App Password creation unless 2-Step Verification is active on the sending account.',
        items: [
          {
            num: '1.1',
            html: 'Sign in to your Google Account at <code>myaccount.google.com</code> and open the <strong>Security</strong> tab in the left navigation.',
          },
          {
            num: '1.2',
            html: 'Under <strong>How you sign in to Google</strong>, click <strong>2-Step Verification</strong> and select <strong>Get started</strong>.',
          },
          {
            num: '1.3',
            html: 'Complete verification using an authenticator app, Google Prompt, or SMS, then confirm that 2-Step Verification shows as <strong>On</strong>.',
          },
        ],
      },
      step2: {
        heading: '02. Generate a Gmail App Password',
        intro:
          'Create a dedicated 16-character passcode exclusively for this application.',
        items: [
          {
            num: '2.1',
            html: 'Return to <strong>Security → 2-Step Verification</strong> (or visit <code>myaccount.google.com/apppasswords</code> directly).',
          },
          {
            num: '2.2',
            html: 'Scroll to the bottom and click <strong>App passwords</strong> (if you do not see it, search “App passwords” in the Google Account search bar).',
          },
          {
            num: '2.3',
            html: 'Enter a clear label such as <code>Portfolio Contact Form</code> and click <strong>Create</strong>.',
          },
          {
            num: '2.4',
            html: 'Copy the 16-character password displayed in the modal (for example <code>abcd efgh ijkl mnop</code>) and click <strong>Done</strong>. Google only displays this password once.',
          },
        ],
      },
      step3: {
        heading: '03. Configure Server Environment Variables',
        intro:
          'Store your Gmail address and App Password in server-only environment secrets. Never prefix these variables with NEXT_PUBLIC_ or commit them to version control.',
        codeTitle: '.env.local / Environment Secrets',
        vars: [
          {
            name: 'GMAIL_SMTP_USER',
            required: 'Required',
            description:
              'Your full Gmail or Google Workspace email address used to authenticate with smtp.gmail.com.',
          },
          {
            name: 'GMAIL_SMTP_APP_PASSWORD',
            required: 'Required',
            description:
              'The 16-character Google App Password generated from your Google Account Security settings. Spaces are stripped automatically.',
          },
          {
            name: 'CONTACT_RECIPIENT_EMAIL',
            required: 'Optional',
            description:
              'Destination inbox where form submissions arrive. Defaults to GMAIL_SMTP_USER when left blank.',
          },
          {
            name: 'GMAIL_SMTP_PORT',
            required: 'Optional',
            description:
              'Set to 587 to force STARTTLS if your hosting network restricts outbound port 465. Defaults to 465 (SSL/TLS).',
          },
        ],
        whereTitle: 'Where to Save Secrets',
        hostedLabel: 'Hosted / Cloud Preview:',
        hostedDesc:
          'Add GMAIL_SMTP_USER, GMAIL_SMTP_APP_PASSWORD, and optional CONTACT_RECIPIENT_EMAIL in your deployment Secrets panel.',
        localLabel: 'Local Development:',
        localDesc:
          'Save them in .env.local at the repository root and restart the Next.js server so the new environment variables load.',
      },
      step4: {
        heading: '04. Verification & Security Protections',
        intro:
          'Once configured, send a quick test message from the contact form. The server validates inputs, delivers via smtp.gmail.com, and sets Reply-To to the visitor address.',
        bullets: [
          {
            title: 'SMTP Header Injection Protection:',
            body: 'Carriage returns and line feeds are stripped from name, email, and subject headers before constructing the email envelope.',
          },
          {
            title: 'HTML Escaping:',
            body: 'All visitor-supplied text is HTML-escaped before rendering the formatted email body, alongside a plain-text fallback.',
          },
          {
            title: 'Automatic Whitespace Normalization:',
            body: 'Spaces copied from Google’s 4x4 password display are automatically stripped on the server.',
          },
        ],
      },
      step5: {
        heading: '05. Troubleshooting',
        causeLabel: 'Cause:',
        fixLabel: 'Resolution:',
        items: [
          {
            issue: 'Error 535-5.7.8: Username and Password not accepted',
            cause:
              'Your regular Google Account password was entered instead of an App Password, or GMAIL_SMTP_USER does not match the account that generated the App Password.',
            fix: 'Generate a fresh 16-character App Password under Security -> 2-Step Verification -> App passwords, copy all 16 characters into GMAIL_SMTP_APP_PASSWORD, and restart the server.',
          },
          {
            issue: 'The "App passwords" option is missing in Google Account',
            cause:
              'Google hides App Passwords until 2-Step Verification is fully active. Accounts enrolled in the Advanced Protection Program or managed Workspace domains with disabled App Passwords also hide this setting.',
            fix: 'Confirm 2-Step Verification is enabled on myaccount.google.com/security, or search "App passwords" in the Google Account search bar. For Google Workspace, ask an administrator to enable App Passwords under Admin Console -> Security.',
          },
          {
            issue: 'Connection timeout (ETIMEDOUT) or ECONNREFUSED on port 465',
            cause:
              'Some local ISPs, corporate proxies, or cloud firewalls block outbound SMTPS traffic on port 465.',
            fix: 'Add GMAIL_SMTP_PORT="587" to your environment secrets to switch Nodemailer to STARTTLS over port 587.',
          },
          {
            issue: 'Messages arrive in Spam or fail DMARC checks',
            cause:
              'Spoofing the visitor email address in the SMTP From header violates Gmail SPF/DKIM alignment.',
            fix: 'This integration automatically sends From your authenticated GMAIL_SMTP_USER and sets the visitor address in Reply-To so emails pass SPF/DKIM while allowing one-click replies.',
          },
        ],
      },
    },
    sidebar: {
      title: 'Gmail SMTP Reference',
      subtitle: 'Server-side transport settings used by /api/contact.',
      specs: [
        { parameter: 'SMTP Host', value: 'smtp.gmail.com' },
        { parameter: 'Default Port (SSL / TLS)', value: '465 (secure: true)' },
        { parameter: 'Alternative Port (STARTTLS)', value: '587 (GMAIL_SMTP_PORT=587)' },
        { parameter: 'Authentication', value: 'Gmail + 16-char App Password' },
        { parameter: 'From / Reply-To Strategy', value: 'From: Owner · Reply-To: Visitor' },
        { parameter: 'Daily Quota', value: '500 / day (Gmail) · 2,000 (Workspace)' },
      ],
      cta: 'Test Contact Form',
    },
  },
  fr: {
    eyebrow: 'Tutoriel',
    tags: ['Gmail SMTP', 'Mot de passe d’application'],
    title: 'Configuration Gmail SMTP & Mot de passe d’application',
    lead: 'Configurez l’envoi côté serveur via Gmail SMTP afin de recevoir les messages du formulaire directement dans votre boîte de réception sans exposer vos identifiants.',
    highlights: [
      {
        id: 'twofa',
        title: 'Validation en 2 étapes requise',
        description:
          'Google exige que la validation en deux étapes soit activée sur votre compte avant de pouvoir créer un mot de passe d’application.',
      },
      {
        id: 'apppass',
        title: 'Code à 16 caractères dédié',
        description:
          'Identifiant réservé uniquement à l’envoi d’e-mails : n’utilisez jamais votre mot de passe Google principal.',
      },
      {
        id: 'server',
        title: 'Envoi sécurisé côté serveur',
        description:
          'Les clés restent strictement dans les variables d’environnement du serveur et toutes les saisies sont filtrées.',
      },
    ],
    steps: {
      step1: {
        heading: '01. Activer la validation en deux étapes',
        intro:
          'Google masque la création de mots de passe d’application tant que la validation en deux étapes n’est pas active sur le compte expéditeur.',
        items: [
          {
            num: '1.1',
            html: 'Connectez-vous à votre compte Google sur <code>myaccount.google.com</code> puis ouvrez l’onglet <strong>Sécurité</strong> dans le menu de gauche.',
          },
          {
            num: '1.2',
            html: 'Dans <strong>Comment vous vous connectez à Google</strong>, cliquez sur <strong>Validation en deux étapes</strong> puis sur <strong>Commencer</strong>.',
          },
          {
            num: '1.3',
            html: 'Finalisez l’activation (application d’authentification, invite Google ou SMS) et vérifiez que le statut affiche bien <strong>Activée</strong>.',
          },
        ],
      },
      step2: {
        heading: '02. Générer un mot de passe d’application Gmail',
        intro:
          'Créez un code secret de 16 caractères réservé exclusivement à cette application.',
        items: [
          {
            num: '2.1',
            html: 'Revenez dans <strong>Sécurité → Validation en deux étapes</strong> (ou ouvrez directement <code>myaccount.google.com/apppasswords</code>).',
          },
          {
            num: '2.2',
            html: 'Descendez en bas de page et cliquez sur <strong>Mots de passe des applications</strong> (s’il n’apparaît pas, recherchez « Mots de passe des applications » dans la barre de recherche du compte).',
          },
          {
            num: '2.3',
            html: 'Saisissez un libellé explicite comme <code>Formulaire Contact Portfolio</code> puis cliquez sur <strong>Créer</strong>.',
          },
          {
            num: '2.4',
            html: 'Copiez le code à 16 caractères affiché (par exemple <code>abcd efgh ijkl mnop</code>) et cliquez sur <strong>OK</strong>. Google ne l’affiche qu’une seule fois.',
          },
        ],
      },
      step3: {
        heading: '03. Configurer les variables d’environnement serveur',
        intro:
          'Enregistrez votre adresse Gmail et le mot de passe d’application dans les secrets côté serveur. Ne les préfixez jamais par NEXT_PUBLIC_ et ne les publiez pas dans Git.',
        codeTitle: '.env.local / Secrets d’environnement',
        vars: [
          {
            name: 'GMAIL_SMTP_USER',
            required: 'Requis',
            description:
              'Votre adresse Gmail ou Google Workspace complète utilisée pour l’authentification sur smtp.gmail.com.',
          },
          {
            name: 'GMAIL_SMTP_APP_PASSWORD',
            required: 'Requis',
            description:
              'Le mot de passe d’application Google à 16 caractères. Les espaces sont automatiquement supprimés par le serveur.',
          },
          {
            name: 'CONTACT_RECIPIENT_EMAIL',
            required: 'Optionnel',
            description:
              'Boîte de réception destinataire des messages. Par défaut, identique à GMAIL_SMTP_USER.',
          },
          {
            name: 'GMAIL_SMTP_PORT',
            required: 'Optionnel',
            description:
              'Indiquez 587 pour forcer STARTTLS si votre hébergeur bloque le port sortant 465. Par défaut : 465 (SSL/TLS).',
          },
        ],
        whereTitle: 'Où enregistrer ces secrets',
        hostedLabel: 'Hébergement / Aperçu Cloud :',
        hostedDesc:
          'Ajoutez GMAIL_SMTP_USER, GMAIL_SMTP_APP_PASSWORD et éventuellement CONTACT_RECIPIENT_EMAIL dans le panneau Secrets de votre plateforme.',
        localLabel: 'Développement local :',
        localDesc:
          'Enregistrez-les dans .env.local à la racine du projet puis redémarrez le serveur Next.js pour charger les nouvelles variables.',
      },
      step4: {
        heading: '04. Vérification et protections de sécurité',
        intro:
          'Une fois la configuration enregistrée, envoyez un message de test depuis le formulaire de contact. Le serveur valide les champs, expédie l’e-mail via smtp.gmail.com et renseigne Reply-To avec l’adresse du visiteur.',
        bullets: [
          {
            title: 'Protection contre l’injection d’en-têtes SMTP :',
            body: 'Les retours chariot et sauts de ligne sont supprimés des champs nom, e-mail et sujet avant la création du message.',
          },
          {
            title: 'Échappement HTML systématique :',
            body: 'Tout texte saisi par le visiteur est échappé en HTML avant le rendu du corps du message, complété par une version texte brut.',
          },
          {
            title: 'Normalisation des espaces :',
            body: 'Les espaces copiés depuis l’affichage par blocs de 4 caractères de Google sont nettoyés automatiquement côté serveur.',
          },
        ],
      },
      step5: {
        heading: '05. Dépannage',
        causeLabel: 'Cause :',
        fixLabel: 'Solution :',
        items: [
          {
            issue: 'Erreur 535-5.7.8 : Username and Password not accepted',
            cause:
              'Le mot de passe principal Google a été saisi au lieu d’un mot de passe d’application, ou GMAIL_SMTP_USER ne correspond pas au compte ayant généré le code.',
            fix: 'Générez un nouveau mot de passe d’application de 16 caractères dans Sécurité -> Validation en deux étapes -> Mots de passe des applications, puis redémarrez le serveur.',
          },
          {
            issue: 'L’option « Mots de passe des applications » est absente',
            cause:
              'Google masque cette option tant que la validation en deux étapes n’est pas active, ou si le compte relève du Programme de Protection Avancée / d’un domaine Workspace restreint.',
            fix: 'Vérifiez que la validation en deux étapes est active sur myaccount.google.com/security ou recherchez « Mots de passe des applications ». Sur Workspace, demandez l’activation à l’administrateur.',
          },
          {
            issue: 'Délai dépassé (ETIMEDOUT) ou ECONNREFUSED sur le port 465',
            cause:
              'Certains fournisseurs d’accès, proxys d’entreprise ou pare-feu bloquent le trafic SMTPS sortant sur le port 465.',
            fix: 'Ajoutez GMAIL_SMTP_PORT="587" dans vos variables d’environnement pour basculer sur STARTTLS (port 587).',
          },
          {
            issue: 'Les e-mails arrivent dans les spams ou échouent au contrôle DMARC',
            cause:
              'Usurper l’adresse du visiteur dans l’en-tête From enfreint l’alignement SPF/DKIM de Gmail.',
            fix: 'Cette intégration expédie automatiquement depuis votre adresse authentifiée GMAIL_SMTP_USER et place le visiteur en Reply-To pour répondre en un clic.',
          },
        ],
      },
    },
    sidebar: {
      title: 'Référence Gmail SMTP',
      subtitle: 'Paramètres serveur utilisés par /api/contact.',
      specs: [
        { parameter: 'Hôte SMTP', value: 'smtp.gmail.com' },
        { parameter: 'Port par défaut (SSL / TLS)', value: '465 (secure: true)' },
        { parameter: 'Port alternatif (STARTTLS)', value: '587 (GMAIL_SMTP_PORT=587)' },
        { parameter: 'Authentification', value: 'Gmail + code 16 caractères' },
        { parameter: 'Stratégie From / Reply-To', value: 'From: Propriétaire · Reply-To: Visiteur' },
        { parameter: 'Quota journalier', value: '500 / jour (Gmail) · 2 000 (Workspace)' },
      ],
      cta: 'Tester le formulaire',
    },
  },
};

export type UsefulLinkCategory =
  | 'official-website'
  | 'official-docs'
  | 'github-repo';

export interface TutorialUsefulLink {
  label: string;
  category: UsefulLinkCategory;
  description: string;
  url: string;
}

export interface TutorialUsefulLinksSection {
  heading: string;
  intro: string;
  links: TutorialUsefulLink[];
}

export type BespokeTutorialSlug =
  | 'google-ai-studio-best-practices'
  | 'gmail-smtp'
  | 'html-cv-to-pdf';

export const USEFUL_LINK_CATEGORY_LABELS: Record<
  Locale,
  Record<UsefulLinkCategory, string>
> = {
  en: {
    'official-website': 'Official Website',
    'official-docs': 'Official Documentation',
    'github-repo': 'GitHub Repository',
  },
  fr: {
    'official-website': 'Site officiel',
    'official-docs': 'Documentation officielle',
    'github-repo': 'Dépôt GitHub',
  },
};

export const TUTORIAL_USEFUL_LINKS: Record<
  BespokeTutorialSlug,
  Record<Locale, TutorialUsefulLinksSection>
> = {
  'google-ai-studio-best-practices': {
    en: {
      heading: '06. Useful Links',
      intro:
        'Official websites, documentation, ecosystem platforms, and GitHub repositories referenced in this playbook.',
      links: [
        {
          label: 'Google AI Studio',
          category: 'official-website',
          description:
            'Official Google AI Studio workspace for prototyping Gemini apps, managing prompts, and deploying full-stack projects.',
          url: 'https://aistudio.google.com/',
        },
        {
          label: 'Gemini API Documentation',
          category: 'official-docs',
          description:
            'Official model reference, structured outputs, function calling, and @google/genai SDK guides.',
          url: 'https://ai.google.dev/gemini-api/docs',
        },
        {
          label: 'Next.js App Router Documentation',
          category: 'official-docs',
          description:
            'Official framework documentation for Server Components, Route Handlers, Metadata API, and standalone builds.',
          url: 'https://nextjs.org/docs',
        },
        {
          label: 'F.R.A.I.S.E AI Studio Network',
          category: 'official-website',
          description:
            'French-speaking Google AI Studio community ecosystem and architectural showcase.',
          url: 'https://fraise.ai.studio',
        },
        {
          label: 'Formations AI Studio Bootcamps',
          category: 'official-website',
          description:
            'Hands-on AI agent engineering bootcamps and coaching curriculum.',
          url: 'https://formations.ai.studio',
        },
        {
          label: 'SERVANT — SERvers for Agent Native Teams',
          category: 'official-website',
          description:
            'Multi-language server templates (Node 26, Python 3.15, Go 1.27, PHP 8.6), Coolify Compose configs, and container benchmarks.',
          url: 'https://servant.ai.studio',
        },
        {
          label: 'Google GenAI JS/TS SDK (googleapis/js-genai)',
          category: 'github-repo',
          description:
            'Official TypeScript and JavaScript SDK source code, release notes, and examples on GitHub.',
          url: 'https://github.com/googleapis/js-genai',
        },
        {
          label: 'Next.js on GitHub (vercel/next.js)',
          category: 'github-repo',
          description:
            'Official Next.js framework repository, issue tracker, and App Router examples.',
          url: 'https://github.com/vercel/next.js',
        },
        {
          label: 'SERVANT on GitHub (le-long-code/servant)',
          category: 'github-repo',
          description:
            'Open-source Stdlib LTS & Production V1.1 Docker/Coolify server templates and benchmark harness (MIT).',
          url: 'https://github.com/le-long-code/servant',
        },
        {
          label: 'LE Long on GitHub (le-long-code)',
          category: 'github-repo',
          description:
            'Author GitHub profile featuring open-source AI Studio engineering tools and starter architectures.',
          url: 'https://github.com/le-long-code',
        },
      ],
    },
    fr: {
      heading: '06. Liens utiles',
      intro:
        'Sites officiels, documentations de référence, plateformes de l’écosystème et dépôts GitHub associés à ce guide.',
      links: [
        {
          label: 'Google AI Studio',
          category: 'official-website',
          description:
            'Environnement officiel Google AI Studio pour prototyper des applications Gemini et déployer des projets Full-Stack.',
          url: 'https://aistudio.google.com/',
        },
        {
          label: 'Documentation officielle API Gemini',
          category: 'official-docs',
          description:
            'Référence des modèles Gemini, sorties structurées, appels de fonctions et guides du SDK @google/genai.',
          url: 'https://ai.google.dev/gemini-api/docs',
        },
        {
          label: 'Documentation officielle Next.js App Router',
          category: 'official-docs',
          description:
            'Documentation officielle pour Server Components, Route Handlers, Metadata API et builds standalone.',
          url: 'https://nextjs.org/docs',
        },
        {
          label: 'Réseau F.R.A.I.S.E AI Studio',
          category: 'official-website',
          description:
            'Écosystème francophone dédié à l’architecture et aux réalisations sous Google AI Studio.',
          url: 'https://fraise.ai.studio',
        },
        {
          label: 'Bootcamps Formations AI Studio',
          category: 'official-website',
          description:
            'Programmes intensifs de formation et coaching en ingénierie d’agents IA.',
          url: 'https://formations.ai.studio',
        },
        {
          label: 'SERVANT — SERvers for Agent Native Teams',
          category: 'official-website',
          description:
            'Templates serveurs multi-langages (Node 26, Python 3.15, Go 1.27, PHP 8.6), configurations Coolify et benchmarks conteneurs.',
          url: 'https://servant.ai.studio',
        },
        {
          label: 'SDK Google GenAI JS/TS (googleapis/js-genai)',
          category: 'github-repo',
          description:
            'Dépôt GitHub officiel du SDK TypeScript/JavaScript Google GenAI, notes de version et exemples.',
          url: 'https://github.com/googleapis/js-genai',
        },
        {
          label: 'Next.js sur GitHub (vercel/next.js)',
          category: 'github-repo',
          description:
            'Dépôt officiel du framework Next.js, suivi des versions et exemples App Router.',
          url: 'https://github.com/vercel/next.js',
        },
        {
          label: 'SERVANT sur GitHub (le-long-code/servant)',
          category: 'github-repo',
          description:
            'Dépôt open-source MIT des templates serveurs Stdlib LTS & Production V1.1 prêts pour Docker et Coolify.',
          url: 'https://github.com/le-long-code/servant',
        },
        {
          label: 'LE Long sur GitHub (le-long-code)',
          category: 'github-repo',
          description:
            'Profil GitHub de l’auteur regroupant outils d’ingénierie AI Studio et architectures de référence.',
          url: 'https://github.com/le-long-code',
        },
      ],
    },
  },
  'gmail-smtp': {
    en: {
      heading: '06. Useful Links',
      intro:
        'Official Google security consoles, SMTP documentation, and Nodemailer open-source repositories.',
      links: [
        {
          label: 'Google Account Security',
          category: 'official-website',
          description:
            'Official Google Account security dashboard to enable and verify 2-Step Verification.',
          url: 'https://myaccount.google.com/security',
        },
        {
          label: 'Google App Passwords Console',
          category: 'official-website',
          description:
            'Direct official console for generating and revoking 16-character App Passwords.',
          url: 'https://myaccount.google.com/apppasswords',
        },
        {
          label: 'Google Help — Sign in with App Passwords',
          category: 'official-docs',
          description:
            'Official Google support documentation covering eligibility, Workspace policies, and troubleshooting.',
          url: 'https://support.google.com/accounts/answer/185833',
        },
        {
          label: 'Nodemailer SMTP Documentation',
          category: 'official-docs',
          description:
            'Official Nodemailer reference for SSL/TLS (465), STARTTLS (587), authentication, and transport pooling.',
          url: 'https://nodemailer.com/smtp/',
        },
        {
          label: 'Nodemailer on GitHub (nodemailer/nodemailer)',
          category: 'github-repo',
          description:
            'Official Node.js mail transport repository, security advisories, and changelog.',
          url: 'https://github.com/nodemailer/nodemailer',
        },
        {
          label: 'LE Long on GitHub (le-long-code)',
          category: 'github-repo',
          description:
            'Author GitHub profile with full-stack Next.js and server-side integration patterns.',
          url: 'https://github.com/le-long-code',
        },
      ],
    },
    fr: {
      heading: '06. Liens utiles',
      intro:
        'Consoles de sécurité officielles Google, documentations SMTP et dépôts GitHub de référence.',
      links: [
        {
          label: 'Sécurité du compte Google',
          category: 'official-website',
          description:
            'Tableau de bord officiel Google pour activer et vérifier la validation en deux étapes.',
          url: 'https://myaccount.google.com/security',
        },
        {
          label: 'Console Mots de passe d’application Google',
          category: 'official-website',
          description:
            'Accès direct officiel pour créer ou révoquer des mots de passe d’application à 16 caractères.',
          url: 'https://myaccount.google.com/apppasswords',
        },
        {
          label: 'Aide Google — Mots de passe d’application',
          category: 'official-docs',
          description:
            'Documentation officielle Google sur les prérequis, Google Workspace et le dépannage.',
          url: 'https://support.google.com/accounts/answer/185833',
        },
        {
          label: 'Documentation officielle Nodemailer SMTP',
          category: 'official-docs',
          description:
            'Référence officielle Nodemailer pour SSL/TLS (465), STARTTLS (587) et l’authentification serveur.',
          url: 'https://nodemailer.com/smtp/',
        },
        {
          label: 'Nodemailer sur GitHub (nodemailer/nodemailer)',
          category: 'github-repo',
          description:
            'Dépôt GitHub officiel de Nodemailer, correctifs de sécurité et notes de version.',
          url: 'https://github.com/nodemailer/nodemailer',
        },
        {
          label: 'LE Long sur GitHub (le-long-code)',
          category: 'github-repo',
          description:
            'Profil GitHub de l’auteur présentant des architectures Next.js et intégrations serveur sécurisées.',
          url: 'https://github.com/le-long-code',
        },
      ],
    },
  },
  'html-cv-to-pdf': {
    en: {
      heading: '06. Useful Links',
      intro:
        'Official CSS Paged Media specifications, MDN print references, Next.js docs, and open-source repositories.',
      links: [
        {
          label: 'MDN Web Docs — CSS @page Rule',
          category: 'official-docs',
          description:
            'Official reference for page size (A4/Letter), margins, and print pagination rules.',
          url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@page',
        },
        {
          label: 'MDN Web Docs — Printing & @media print',
          category: 'official-docs',
          description:
            'Official browser guide for print stylesheets, page breaks, and hiding screen-only controls.',
          url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Printing',
        },
        {
          label: 'W3C CSS Paged Media Module Level 3',
          category: 'official-docs',
          description:
            'Official W3C technical specification governing page boxes, margins, and print layout.',
          url: 'https://www.w3.org/TR/css-page-3/',
        },
        {
          label: 'Next.js Official Website',
          category: 'official-website',
          description:
            'Official Next.js platform powering the server-rendered CV and print routes.',
          url: 'https://nextjs.org/',
        },
        {
          label: 'Next.js Font Optimization (next/font)',
          category: 'official-docs',
          description:
            'Official Next.js guide for self-hosted web fonts embedded cleanly in printed PDFs.',
          url: 'https://nextjs.org/docs/app/getting-started/fonts',
        },
        {
          label: 'Next.js on GitHub (vercel/next.js)',
          category: 'github-repo',
          description:
            'Official Next.js source repository and App Router rendering architecture.',
          url: 'https://github.com/vercel/next.js',
        },
        {
          label: 'LE Long on GitHub (le-long-code)',
          category: 'github-repo',
          description:
            'Author GitHub profile featuring ATS-friendly CV templates and web engineering repositories.',
          url: 'https://github.com/le-long-code',
        },
      ],
    },
    fr: {
      heading: '06. Liens utiles',
      intro:
        'Spécifications officielles CSS Paged Media, références d’impression MDN, documentation Next.js et dépôts GitHub.',
      links: [
        {
          label: 'MDN Web Docs — Règle CSS @page',
          category: 'official-docs',
          description:
            'Documentation officielle sur le format de page (A4/Letter), les marges et la pagination d’impression.',
          url: 'https://developer.mozilla.org/fr/docs/Web/CSS/@page',
        },
        {
          label: 'MDN Web Docs — Impression & @media print',
          category: 'official-docs',
          description:
            'Guide officiel pour les feuilles de style d’impression, sauts de page et masquage des boutons écran.',
          url: 'https://developer.mozilla.org/fr/docs/Web/CSS/CSS_media_queries/Printing',
        },
        {
          label: 'W3C CSS Paged Media Module Level 3',
          category: 'official-docs',
          description:
            'Spécification technique officielle du W3C pour la mise en page paginée et l’export PDF.',
          url: 'https://www.w3.org/TR/css-page-3/',
        },
        {
          label: 'Site officiel Next.js',
          category: 'official-website',
          description:
            'Site officiel de Next.js qui propulse les pages CV et l’impression native.',
          url: 'https://nextjs.org/',
        },
        {
          label: 'Optimisation des polices Next.js (next/font)',
          category: 'official-docs',
          description:
            'Documentation officielle Next.js sur les polices auto-hébergées intégrées aux PDF générés.',
          url: 'https://nextjs.org/docs/app/getting-started/fonts',
        },
        {
          label: 'Next.js sur GitHub (vercel/next.js)',
          category: 'github-repo',
          description:
            'Dépôt GitHub officiel du framework Next.js et de l’architecture App Router.',
          url: 'https://github.com/vercel/next.js',
        },
        {
          label: 'LE Long sur GitHub (le-long-code)',
          category: 'github-repo',
          description:
            'Profil GitHub de l’auteur avec modèles de CV compatibles ATS et projets d’ingénierie web.',
          url: 'https://github.com/le-long-code',
        },
      ],
    },
  },
};

export function getTutorials(locale: Locale): TutorialSummary[] {
  return TUTORIALS_BY_LOCALE[locale];
}

export function getGmailSmtpGuide(locale: Locale): GmailSmtpGuideContent {
  return GMAIL_SMTP_GUIDE[locale];
}

export function getTutorialUsefulLinks(
  slug: BespokeTutorialSlug,
  locale: Locale
): TutorialUsefulLinksSection {
  return TUTORIAL_USEFUL_LINKS[slug][locale];
}

export function getUsefulLinkCategoryLabel(
  category: UsefulLinkCategory,
  locale: Locale
): string {
  return USEFUL_LINK_CATEGORY_LABELS[locale][category];
}

