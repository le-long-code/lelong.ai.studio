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

export function getTutorials(locale: Locale): TutorialSummary[] {
  return TUTORIALS_BY_LOCALE[locale];
}

export function getGmailSmtpGuide(locale: Locale): GmailSmtpGuideContent {
  return GMAIL_SMTP_GUIDE[locale];
}
