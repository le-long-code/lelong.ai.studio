import type { Locale } from './i18n';

export interface AiStudioGuideContent {
  eyebrow: string;
  tags: string[];
  title: string;
  lead: string;
  highlights: {
    id: 'modular' | 'roles' | 'verification';
    title: string;
    description: string;
  }[];
  sections: {
    architecture: {
      heading: string;
      intro: string;
      practices: {
        title: string;
        body: string;
      }[];
    };
    advisory: {
      heading: string;
      verdictBadge: string;
      verdictTitle: string;
      verdictSummary: string;
      whenItHelpsTitle: string;
      whenItHelps: {
        title: string;
        body: string;
      }[];
      pitfallsTitle: string;
      pitfalls: {
        title: string;
        body: string;
      }[];
    };
    teamMatrix: {
      heading: string;
      intro: string;
      columns: {
        role: string;
        ownership: string;
        exitCheck: string;
      };
      roles: {
        role: string;
        ownership: string;
        exitCheck: string;
      }[];
    };
    agileSteps: {
      heading: string;
      intro: string;
      steps: {
        num: string;
        title: string;
        body: string;
      }[];
    };
    promptTemplate: {
      heading: string;
      intro: string;
      codeTitle: string;
      code: string;
    };
  };
  sidebar: {
    title: string;
    subtitle: string;
    specs: { parameter: string; value: string }[];
    cta: string;
  };
}

export const AI_STUDIO_GUIDE: Record<Locale, AiStudioGuideContent> = {
  en: {
    eyebrow: 'Engineering Playbook',
    tags: ['Google AI Studio', 'Agile Workflow', 'Next.js 15'],
    title: 'Google AI Studio Best Practices & Agile Team Playbook',
    lead: 'Practical engineering guidelines for building and evolving this Next.js bilingual application with Google AI Studio—plus clear architectural advice on whether defining an expert team with detailed roles and tasks accelerates agile delivery.',
    highlights: [
      {
        id: 'modular',
        title: 'Modular Contracts First',
        description:
          'Keep pure logic, i18n routing, and validation in lib/ modules covered by fast node:test assertions so UI edits never silently break core rules.',
      },
      {
        id: 'roles',
        title: 'Roles as Verification Lenses',
        description:
          'Defining expert roles works best as compact responsibility checklists and sprint exit gates—not verbose conversational roleplay.',
      },
      {
        id: 'verification',
        title: 'Vertical Agile Slices',
        description:
          'Ship one end-to-end feature slice per prompt (data, UI, localized routes, build, and browser verification) to keep every step shippable.',
      },
    ],
    sections: {
      architecture: {
        heading: '01. Core Best Practices for This Project',
        intro:
          'This repository follows strict Next.js App Router, bilingual parity, and security boundaries. Keeping those invariants explicit in your prompts prevents regressions across iterations.',
        practices: [
          {
            title: 'Decouple pure logic from UI components:',
            body: 'Store data collections, routing helpers, validation, and formatting in lib/*.ts (such as lib/i18n.ts, lib/portfolio.ts, and lib/tutorials.ts) while keeping React components focused on presentation.',
          },
          {
            title: 'Enforce English & French route parity:',
            body: 'Mirror every new page across /tutorials/* ↔ /tutoriels/* or /projects/* ↔ /fr/projets/*, update alternates.languages metadata, and verify getAlternateLocalePath() mappings.',
          },
          {
            title: 'Keep secrets strictly on the server:',
            body: 'Access GEMINI_API_KEY, GMAIL_SMTP_USER, and GMAIL_SMTP_APP_PASSWORD only inside app/api/* routes or Server Components. Never prefix secrets with NEXT_PUBLIC_ and always document placeholders in .env.example.',
          },
          {
            title: 'Run deterministic verification after every sprint:',
            body: 'Execute npm run verify (which runs npm test, tsc --noEmit, eslint, and next build), then inspect rendered desktop and mobile views before starting the next feature.',
          },
        ],
      },
      advisory: {
        heading: '02. Advisory: Does Defining an Expert Team Help Build in Agile Steps?',
        verdictBadge: 'Recommended with guardrails',
        verdictTitle:
          'Yes—define functional expert roles and scoped tasks as engineering checklists, not theatrical personas.',
        verdictSummary:
          'Structuring prompts around a compact team of experts (Architect, Frontend/A11y, Security, QA) noticeably improves agile step-by-step delivery in Google AI Studio. It stops single-focus prompts from breaking bilingual routes, security boundaries, or tests—as long as you avoid roleplay chatter and conflicting rules.',
        whenItHelpsTitle: 'Where Expert Roles & Tasks Accelerate Agile Steps',
        whenItHelps: [
          {
            title: 'Cross-cutting quality gates:',
            body: 'A prompt focused solely on UI often forgets French translations or server validation. Explicit role checklists guarantee every agile increment checks architecture, accessibility, security, and tests.',
          },
          {
            title: 'Crisp Definition of Done (DoD):',
            body: 'Assigning concrete tasks per role turns broad ideas into verifiable acceptance criteria that Google AI Studio can execute and validate cleanly in one iteration.',
          },
          {
            title: 'Safer, smaller increments:',
            body: 'Combined with vertical slicing, role-scoped tasks keep edits surgical and reversible instead of triggering sprawling multi-file rewrites.',
          },
        ],
        pitfallsTitle: 'Pitfalls to Avoid',
        pitfalls: [
          {
            title: 'Conversational roleplay bloat:',
            body: 'Do not ask the AI to simulate team standup dialogues or debate between personas. That burns context tokens and slows delivery without improving code.',
          },
          {
            title: 'Contradictory role mandates:',
            body: 'Conflicting directives (e.g. "keep zero new files" vs. "extract every widget") cause thrashing. Always designate a single Technical Lead priority rule to resolve trade-offs.',
          },
          {
            title: 'Horizontal-only sprint splitting:',
            body: 'Never build only backend mocks in Sprint 1 and disconnected UI in Sprint 2. Each step must ship a working, end-to-end vertical slice.',
          },
        ],
      },
      teamMatrix: {
        heading: '03. Lean Expert-Role Matrix for This Codebase',
        intro:
          'Use these four functional lenses in your sprint prompts. Each role owns a clear surface area and one concrete exit check.',
        columns: {
          role: 'Expert Role Lens',
          ownership: 'Ownership in This Repo',
          exitCheck: 'Agile Exit Check',
        },
        roles: [
          {
            role: '1. Product & Tech Architect',
            ownership:
              'Vertical sprint scoping, Next.js App Router layout, pure TypeScript modules in lib/, and EN/FR route symmetry.',
            exitCheck:
              'Clean separation of concerns, zero duplicate logic, and aligned English/French slugs.',
          },
          {
            role: '2. Frontend & A11y Engineer',
            ownership:
              'Tailwind v4 components, light/dark parity, responsive layout, semantic HTML (<nav>, <main>, <button>), lucide-react icons.',
            exitCheck:
              'Keyboard focus visibility, accessible labels, and zero horizontal overflow on 390px mobile.',
          },
          {
            role: '3. Security & Backend Engineer',
            ownership:
              'API routes (app/api/*), payload validation, header/HTML sanitization, and server-only environment secrets.',
            exitCheck:
              'No NEXT_PUBLIC_ secret leaks, strict input checks, and safe user-facing error handling.',
          },
          {
            role: '4. QA & Verification Engineer',
            ownership:
              'node:test suites in lib/*.test.ts, production build & ESLint verification, and headless browser inspection.',
            exitCheck:
              'All unit tests pass, build & lint are green, and rendered routes have zero console errors.',
          },
        ],
      },
      agileSteps: {
        heading: '04. Five-Step Agile Delivery Loop in Google AI Studio',
        intro:
          'Follow this repeatable sprint cadence whenever you add a new feature, tutorial, or integration to the project.',
        steps: [
          {
            num: 'S0',
            title: 'Anchor Project Invariants',
            body: 'Start by stating the stack (Next.js 15+ App Router, Tailwind v4, bilingual EN/FR routes) and constraints (no mock data, server-side secrets, accessible native elements).',
          },
          {
            num: 'S1',
            title: 'Define One Vertical Sprint Goal',
            body: 'Describe a single user-visible outcome with 2–4 concrete acceptance criteria and explicit non-goals so working sections stay untouched.',
          },
          {
            num: 'S2',
            title: 'Implement Pure Logic & Unit Tests',
            body: 'Model data structures, i18n paths, or validation rules in lib/*.ts and assert expected behavior in lib/*.test.ts using node:test.',
          },
          {
            num: 'S3',
            title: 'Build Localized UI & Routes',
            body: 'Wire Server Components and minimal Client Components across both English and French routes with full metadata and SEO alternates.',
          },
          {
            num: 'S4',
            title: 'Verify Build, Lint & Live Browser',
            body: 'Run unit tests, compile + lint together, and inspect the running app in desktop and mobile viewports before starting the next sprint.',
          },
        ],
      },
      promptTemplate: {
        heading: '05. Copy-Paste Agile Sprint Prompt Template',
        intro:
          'Copy this structured prompt into Google AI Studio at the start of any new feature sprint to combine expert-role guardrails with crisp agile execution.',
        codeTitle: 'Google AI Studio · Agile Sprint Prompt',
        code: `### Sprint Goal
[One vertical increment, e.g. "Add a bilingual tutorial page at /tutorials/x and /tutoriels/x."]

### Expert Role Checklists (No Roleplay—Execute Directly)
- Architect: Keep pure data and helpers in lib/, preserve EN/FR route parity in lib/i18n.ts.
- Frontend & A11y: Match existing Tailwind v4 design tokens, semantic HTML, lucide-react icons, and dark/light parity.
- Security: Keep secrets server-only (process.env), validate/sanitize inputs, never expose stack traces.
- QA: Add node:test assertions in lib/*.test.ts, then verify build, lint, and rendered UI.

### Acceptance Criteria (Definition of Done)
1. [Visible user journey step 1]
2. [Visible user journey step 2]
3. [Technical verification gate: unit tests + build + lint pass]

### Scope Guardrail
Do not refactor unrelated components or modify existing working pages outside this sprint.`,
      },
    },
    sidebar: {
      title: 'Playbook Summary',
      subtitle: 'Installed workflow & guardrails in this repo.',
      specs: [
        { parameter: 'Framework', value: 'Next.js 15+ App Router' },
        { parameter: 'Bootcamp Platform', value: 'formations.ai.studio' },
        { parameter: 'Engineers Network', value: 'fraise.ai.studio (F.R.A.I.S.E)' },
        { parameter: 'Server Templates Studio', value: 'servant.ai.studio (SERVANT)' },
        { parameter: 'Project Contract', value: 'AGENTS.md' },
        { parameter: 'Invariant Tests', value: 'npm test (lib/invariants.test.ts)' },
        { parameter: 'Full Exit Gate', value: 'npm run verify' },
        { parameter: 'Bilingual Parity', value: 'EN (/tutorials) · FR (/tutoriels)' },
      ],
      cta: 'Discuss an AI Project',
    },
  },
  fr: {
    eyebrow: 'Guide d’ingénierie',
    tags: ['Google AI Studio', 'Méthode Agile', 'Next.js 15'],
    title: 'Bonnes pratiques Google AI Studio & Workflow Agile',
    lead: 'Recommandations concrètes pour concevoir et faire évoluer cette application Next.js bilingue avec Google AI Studio — avec un avis clair sur l’intérêt de définir une équipe d’experts, des rôles détaillés et des tâches découpées en étapes agiles.',
    highlights: [
      {
        id: 'modular',
        title: 'Contrats modulaires d’abord',
        description:
          'Isolez la logique pure, le routage i18n et la validation dans lib/ avec des tests node:test rapides afin qu’aucune retouche UI ne casse les règles métier.',
      },
      {
        id: 'roles',
        title: 'Des rôles comme garde-fous',
        description:
          'Définir des experts est très efficace sous forme de checklists de responsabilité et critères d’acceptation — sans jeu de rôle conversationnel superflu.',
      },
      {
        id: 'verification',
        title: 'Tranches verticales agiles',
        description:
          'Livrez une fonctionnalité complète de bout en bout par itération (données, UI, routes EN/FR, build et vérification navigateur) pour rester toujours déployable.',
      },
    ],
    sections: {
      architecture: {
        heading: '01. Bonnes pratiques clés sur ce projet',
        intro:
          'Ce dépôt repose sur Next.js App Router, une parité bilingue stricte et une séparation nette entre client et serveur. Rappeler ces invariants dans vos prompts évite les régressions.',
        practices: [
          {
            title: 'Découpler la logique pure des composants UI :',
            body: 'Regroupez les données, le routage bilingue et la validation dans lib/*.ts (lib/i18n.ts, lib/portfolio.ts, lib/tutorials.ts) afin que les composants React restent centrés sur l’affichage.',
          },
          {
            title: 'Garantir la parité des routes Anglais / Français :',
            body: 'Chaque nouvelle page doit exister en anglais (/tutorials/*, /projects/*) et en français (/tutoriels/*, /fr/projets/*) avec les balises alternates.languages et getAlternateLocalePath().',
          },
          {
            title: 'Conserver les secrets côté serveur uniquement :',
            body: 'Accédez à GEMINI_API_KEY, GMAIL_SMTP_USER et GMAIL_SMTP_APP_PASSWORD uniquement dans app/api/* ou les Server Components. Ne préfixez jamais un secret avec NEXT_PUBLIC_.',
          },
          {
            title: 'Vérifier systématiquement après chaque sprint :',
            body: 'Exécutez npm run verify (qui enchaîne npm test, tsc --noEmit, eslint et next build), puis contrôlez le rendu desktop et mobile avant d’entamer l’étape suivante.',
          },
        ],
      },
      advisory: {
        heading: '02. Conseil : Définir une équipe d’experts aide-t-il à construire en étapes agiles ?',
        verdictBadge: 'Recommandé avec cadre clair',
        verdictTitle:
          'Oui — si les rôles servent de checklists techniques et de critères de sortie, et non de mise en scène.',
        verdictSummary:
          'Structurer vos prompts avec une équipe restreinte d’experts (Architecte, Frontend/A11y, Sécurité, QA) améliore nettement le développement agile dans Google AI Studio. Cela évite qu’une demande centrée sur l’interface n’oublie les traductions, la sécurité ou les tests — à condition d’éviter le bavardage entre personas.',
        whenItHelpsTitle: 'Quand les rôles d’experts accélèrent les itérations agiles',
        whenItHelps: [
          {
            title: 'Contrôles transverses systématiques :',
            body: 'Un prompt purement visuel oublie souvent le SEO bilingue ou la validation serveur. Des rôles dédiés imposent une vérification complète à chaque incrément.',
          },
          {
            title: 'Definition of Done (DoD) précise :',
            body: 'Associer des tâches concrètes à chaque rôle transforme une intention générale en critères d’acceptation vérifiables en une seule passe.',
          },
          {
            title: 'Incréments plus sûrs et réversibles :',
            body: 'Combinés à un découpage vertical, les rôles limitent la portée des modifications et évitent les refontes massives risquées.',
          },
        ],
        pitfallsTitle: 'Pièges à éviter',
        pitfalls: [
          {
            title: 'Théâtre conversationnel coûteux :',
            body: 'Ne demandez pas au modèle de simuler des réunions ou débats entre experts : cela consomme des jetons inutilement sans améliorer le code.',
          },
          {
            title: 'Consignes contradictoires entre rôles :',
            body: 'Des règles opposées (ex. « aucun nouveau fichier » face à « tout modulariser ») créent de l’instabilité. Fixez une règle de priorité claire côté Architecte.',
          },
          {
            title: 'Découpage uniquement horizontal :',
            body: 'Évitez de créer des mocks backend au Sprint 1 et une UI déconnectée au Sprint 2. Chaque étape doit livrer un parcours utilisateur complet et testable.',
          },
        ],
      },
      teamMatrix: {
        heading: '03. Matrice légère des 4 rôles d’experts pour ce dépôt',
        intro:
          'Intégrez ces quatre angles d’analyse dans vos prompts de sprint. Chaque rôle couvre un périmètre précis et un contrôle de validation mesurable.',
        columns: {
          role: 'Rôle d’expert',
          ownership: 'Périmètre dans ce projet',
          exitCheck: 'Critère de validation agile',
        },
        roles: [
          {
            role: '1. Architecte Produit & Tech',
            ownership:
              'Découpage vertical du sprint, structure App Router, logique pure dans lib/ et symétrie des routes EN/FR.',
            exitCheck:
              'Séparation nette des responsabilités, zéro duplication et slugs EN/FR alignés.',
          },
          {
            role: '2. Ingénieur Frontend & A11y',
            ownership:
              'Composants Tailwind v4, modes clair/sombre, responsive, HTML sémantique (<nav>, <main>, <button>), icônes lucide-react.',
            exitCheck:
              'Focus clavier visible, libellés accessibles et aucun débordement horizontal sur mobile (390px).',
          },
          {
            role: '3. Ingénieur Sécurité & Backend',
            ownership:
              'Routes API (app/api/*), validation des entrées, assainissement HTML/SMTP et isolation des secrets serveur.',
            exitCheck:
              'Aucune fuite NEXT_PUBLIC_, validation stricte et messages d’erreur sûrs côté utilisateur.',
          },
          {
            role: '4. Ingénieur QA & Vérification',
            ownership:
              'Tests node:test dans lib/*.test.ts, compilation Next.js, ESLint et inspection visuelle dans un navigateur.',
            exitCheck:
              'Tests unitaires au vert, build + lint sans erreur et zéro erreur console sur les routes rendues.',
          },
        ],
      },
      agileSteps: {
        heading: '04. Boucle agile en 5 étapes avec Google AI Studio',
        intro:
          'Appliquez cette cadence reproductible à chaque nouvelle fonctionnalité, guide ou intégration ajoutée au portfolio.',
        steps: [
          {
            num: 'S0',
            title: 'Ancrer les invariants du projet',
            body: 'Précisez la stack (Next.js 15+ App Router, Tailwind v4, routes bilingues EN/FR) et les règles non négociables (secrets serveur, accessibilité native).',
          },
          {
            num: 'S1',
            title: 'Fixer un objectif de sprint vertical',
            body: 'Décrivez un résultat concret visible par l’utilisateur avec 2 à 4 critères d’acceptation et ce qui ne doit pas être modifié.',
          },
          {
            num: 'S2',
            title: 'Coder la logique pure et les tests',
            body: 'Placez les modèles de données, helpers i18n et validations dans lib/*.ts et vérifiez-les immédiatement via node:test.',
          },
          {
            num: 'S3',
            title: 'Assembler l’UI et les routes bilingues',
            body: 'Créez les composants serveur/client et les pages correspondantes en anglais et en français avec leurs métadonnées SEO.',
          },
          {
            num: 'S4',
            title: 'Valider build, lint et rendu réel',
            body: 'Lancez les tests unitaires, le build et le linter, puis contrôlez les pages affichées sur ordinateur et mobile avant le sprint suivant.',
          },
        ],
      },
      promptTemplate: {
        heading: '05. Modèle de prompt Agile prêt à copier',
        intro:
          'Copiez ce modèle structuré dans Google AI Studio au début d’un nouveau sprint pour combiner l’exigence des rôles d’experts et la rapidité d’exécution.',
        codeTitle: 'Google AI Studio · Prompt Sprint Agile',
        code: `### Objectif du Sprint
[Une tranche verticale complète, ex. : « Ajouter un guide bilingue sur /tutorials/x et /tutoriels/x. »]

### Checklists des rôles d’experts (exécution directe, sans mise en scène)
- Architecte : Placer la logique pure dans lib/, préserver la parité EN/FR dans lib/i18n.ts.
- Frontend & A11y : Réutiliser les tokens Tailwind v4, HTML sémantique, icônes lucide-react et contraste clair/sombre.
- Sécurité : Garder les secrets côté serveur (process.env), valider les saisies, ne jamais exposer d’erreurs internes.
- QA : Ajouter des tests node:test dans lib/*.test.ts puis vérifier build, lint et rendu navigateur.

### Critères d’acceptation (Definition of Done)
1. [Étape visible du parcours utilisateur 1]
2. [Étape visible du parcours utilisateur 2]
3. [Validation technique : tests unitaires, build et lint au vert]

### Garde-fou de périmètre
Ne pas refactoriser des composants sans lien direct ni modifier les pages existantes hors périmètre.`,
      },
    },
    sidebar: {
      title: 'Synthèse du Playbook',
      subtitle: 'Standards et garde-fous installés dans ce dépôt.',
      specs: [
        { parameter: 'Framework', value: 'Next.js 15+ App Router' },
        { parameter: 'Plateforme Bootcamps', value: 'formations.ai.studio' },
        { parameter: 'Réseau d’ingénieurs', value: 'fraise.ai.studio (F.R.A.I.S.E)' },
        { parameter: 'Studio Templates Serveurs', value: 'servant.ai.studio (SERVANT)' },
        { parameter: 'Contrat projet', value: 'AGENTS.md' },
        { parameter: 'Tests d’invariants', value: 'npm test (lib/invariants.test.ts)' },
        { parameter: 'Validation complète', value: 'npm run verify' },
        { parameter: 'Parité bilingue', value: 'EN (/tutorials) · FR (/tutoriels)' },
      ],
      cta: 'Échanger sur un projet IA',
    },
  },
};

export function getAiStudioBestPracticesGuide(locale: Locale): AiStudioGuideContent {
  return AI_STUDIO_GUIDE[locale];
}
