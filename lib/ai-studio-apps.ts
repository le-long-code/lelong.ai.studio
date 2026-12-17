import type { Locale } from './i18n';

export type StudioAppStatus = 'live' | 'proposed';

export type StudioAppCategory =
  | 'all'
  | 'productivity'
  | 'ai-engineering'
  | 'documents'
  | 'freelance';

export interface StudioAppBlueprint {
  problem: string;
  capabilities: string[];
  architecture: string;
  storageOrModel: string;
  contactTopic: string;
}

export interface StudioAppItem {
  id: string;
  status: StudioAppStatus;
  statusLabel: string;
  category: Exclude<StudioAppCategory, 'all'>;
  categoryLabel: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  href?: string;
  tutorialHref?: string;
  tutorialLabel?: string;
  storageBadge: string;
  accentKey: 'ai-vision' | 'web-mobile' | 'ai-studio-network' | 'ai-studio-coaching' | 'community-platform' | 'aviation-critical';
  blueprint: StudioAppBlueprint;
}

export interface AiStudioCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  backHome: string;
  stats: {
    liveCountLabel: string;
    proposedCountLabel: string;
    storagePrincipleLabel: string;
    storagePrincipleValue: string;
  };
  filters: {
    statusLabel: string;
    statusAll: string;
    statusLive: string;
    statusProposed: string;
    categoryLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    clearSearch: string;
    resetAll: string;
    emptyTitle: string;
    emptyBody: string;
  };
  sections: {
    liveHeading: string;
    liveDescription: string;
    proposedHeading: string;
    proposedDescription: string;
  };
  cards: {
    openAppCta: string;
    readPlaybookCta: string;
    inspectBlueprintCta: string;
    requestBuildCta: string;
  };
  modal: {
    closeAria: string;
    problemHeading: string;
    capabilitiesHeading: string;
    architectureHeading: string;
    storageHeading: string;
    requestCta: string;
    closeBtn: string;
  };
  homeSection: {
    eyebrow: string;
    heading: string;
    description: string;
    exploreCta: string;
    openAgendaCta: string;
    proposedLabel: string;
  };
}

export const STUDIO_CATEGORIES: Record<
  Locale,
  { id: StudioAppCategory; label: string }[]
> = {
  en: [
    { id: 'all', label: 'All Domains' },
    { id: 'productivity', label: 'Productivity' },
    { id: 'ai-engineering', label: 'AI & Prompts' },
    { id: 'documents', label: 'Documents & Dev' },
    { id: 'freelance', label: 'Freelance & Ops' },
  ],
  fr: [
    { id: 'all', label: 'Tous les domaines' },
    { id: 'productivity', label: 'Productivité' },
    { id: 'ai-engineering', label: 'IA & Prompts' },
    { id: 'documents', label: 'Documents & Dev' },
    { id: 'freelance', label: 'Freelance & Ops' },
  ],
};

export const STUDIO_APPS: Record<Locale, StudioAppItem[]> = {
  en: [
    {
      id: 'agenda',
      status: 'live',
      statusLabel: 'Live WebApp',
      category: 'productivity',
      categoryLabel: 'Productivity',
      index: '01',
      title: 'Agenda & Schedule Manager',
      subtitle: 'Browser-backed calendar with IndexedDB, recurrences & .ics sync',
      description:
        'Full Month, Week, and Day calendar running 100% in your browser with IndexedDB persistence, recurring events, reminders, and RFC 5545 (.ics) + JSON import/export.',
      href: '/ai-studio/agenda',
      tutorialHref: '/tutorials/ai-studio-agenda-webapp',
      tutorialLabel: 'Architecture Playbook',
      storageBadge: 'IndexedDB · .ics / JSON',
      accentKey: 'ai-vision',
      blueprint: {
        problem:
          'Manage engineering sprints, client workshops, and personal time-blocks without handing calendar data to third-party trackers.',
        capabilities: [
          'Month, Week, and Day views with mini-calendar jump & live search',
          'Daily, weekly, monthly, and yearly recurring events with month-end clamping',
          'Opt-in browser notifications and in-page upcoming reminder banners',
          'Lossless RFC 5545 (.ics) and versioned JSON import preview (Merge or Replace)',
        ],
        architecture:
          'Pure TypeScript recurrence and iCalendar parser in lib/agenda.ts decoupled from IndexedDB/localStorage adapter in lib/agenda-store.ts.',
        storageOrModel: '100% Browser Storage (IndexedDB + localStorage fallback)',
        contactTopic: 'AI Studio Agenda WebApp',
      },
    },
    {
      id: 'cv-studio',
      status: 'live',
      statusLabel: 'Live WebApp',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '02',
      title: 'ATS CV & Cover Letter Studio',
      subtitle: 'Multi-layout resume workbench with live editing & print-ready PDF',
      description:
        'Switch between 2-page ATS, 1-page 1-column, 1-page 2-column, and Cover Letter presets with browser-saved local edits and clean @media print PDF export.',
      href: '/cv',
      tutorialHref: '/tutorials/html-cv-to-pdf',
      tutorialLabel: 'PDF Export Guide',
      storageBadge: 'localStorage · Print-to-PDF',
      accentKey: 'web-mobile',
      blueprint: {
        problem:
          'Keep machine-readable ATS resume accuracy and human-friendly visual layouts synchronized without brittle desktop publishing tools.',
        capabilities: [
          'Four synchronized layouts: Standard ATS, 1-Page 1-Col, 1-Page 2-Col, Cover Letter',
          'In-browser section editing with instant local draft persistence',
          'Selectable-text A4 @media print rules with clean page breaks',
          'Full EN / FR bilingual switching and Markdown export',
        ],
        architecture:
          'Server-rendered baseline data in lib/cv.ts paired with client-side draft overrides and CSS Paged Media print rules.',
        storageOrModel: 'Browser localStorage + Native Print-to-PDF',
        contactTopic: 'ATS CV & Cover Letter Studio',
      },
    },
    {
      id: 'linkedin-slides',
      status: 'live',
      statusLabel: 'Live WebApp',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '03',
      title: 'LinkedIn Slides PDF Builder',
      subtitle: 'Carousel deck studio with 4:5 PDF export & 210-char post hook preview',
      description:
        'Create crisp 4:5, 1:1, or 16:9 LinkedIn PDF carousels with proven weekly templates, live mobile readability checks, 210-char hook fold preview, and instant browser PDF export.',
      href: '/ai-studio/linkedin-slides',
      tutorialHref: '/tutorials/linkedin-carousel-best-practices',
      tutorialLabel: 'LinkedIn Playbook',
      storageBadge: 'IndexedDB · Multi-Page PDF',
      accentKey: 'ai-studio-coaching',
      blueprint: {
        problem:
          'Publishing consistently on LinkedIn requires turning technical notes into crisp mobile-readable PDF carousels without spending hours in heavy design software.',
        capabilities: [
          'Native 4:5 (1080×1350), 1:1, and 16:9 slide layouts across 8 carousel archetypes',
          'Unified Image (upload, Ctrl+V paste, local presets) & QR code picker on any slide',
          'Pure TypeScript multi-page PDF 1.4 export with invisible searchable text layer',
          'Real-time 210-char "...see more" post hook preview & outbound-link warning',
          'Multi-deck local library persisted in IndexedDB with JSON backup & templates',
        ],
        architecture:
          'Pure deck rules & readability linter in lib/linkedin-slides.ts + PDF 1.4 binary builder in lib/linkedin-pdf.ts + IndexedDB store.',
        storageOrModel: '100% Browser Storage (IndexedDB) + Client PDF 1.4',
        contactTopic: 'LinkedIn Slides PDF Builder',
      },
    },
    {
      id: 'meeting-notes-to-ics',
      status: 'proposed',
      statusLabel: 'Proposed WebApp',
      category: 'productivity',
      categoryLabel: 'Productivity',
      index: '04',
      title: 'Meeting Notes to Action Items & .ics',
      subtitle: 'Extract decisions, owners, and calendar events directly into Agenda',
      description:
        'Paste messy meeting transcripts or standup notes to extract structured action items, deadlines, and one-click .ics events ready to import into the Agenda WebApp.',
      storageBadge: 'Gemini Structured Output · .ics',
      accentKey: 'ai-studio-coaching',
      blueprint: {
        problem:
          'Engineering workshops and client syncs generate dense notes where follow-up dates and owners get buried instead of scheduled.',
        capabilities: [
          'Paste raw notes or Markdown transcripts to extract owners, due dates, and risks',
          'Structured JSON schema validation before rendering editable action rows',
          'One-click export to RFC 5545 (.ics) or direct handoff to AI Studio Agenda',
          'Local session history in IndexedDB with zero mandatory account',
        ],
        architecture:
          'Server-side Next.js API route calling Gemini structured output (process.env.GEMINI_API_KEY) + pure .ics builder reusing lib/agenda.ts.',
        storageOrModel: 'Server-side Gemini API + IndexedDB history',
        contactTopic: 'Proposed WebApp: Meeting Notes to .ics',
      },
    },
    {
      id: 'prompt-workbench',
      status: 'proposed',
      statusLabel: 'Proposed WebApp',
      category: 'ai-engineering',
      categoryLabel: 'AI & Prompts',
      index: '05',
      title: 'Prompt & JSON Schema Workbench',
      subtitle: 'Side-by-side system prompt testing, schema checks & prompt library',
      description:
        'Iterate on system instructions, test strict JSON schema outputs, compare variants side by side, and organize reusable prompt templates locally.',
      storageBadge: 'Gemini API · IndexedDB Library',
      accentKey: 'ai-studio-network',
      blueprint: {
        problem:
          'Teams prototyping Gemini workflows often scatter system prompts across docs without versioned test cases or output schema checks.',
        capabilities: [
          'Split editor for System Instruction, User Prompt, and JSON Schema contract',
          'Side-by-side variant comparison and latency/token telemetry',
          'Local prompt collection stored in IndexedDB with Markdown/JSON export',
          'Copy-ready TypeScript @google/genai snippet generator',
        ],
        architecture:
          'Stateless server proxy (/api/studio/prompt-run) keeping credentials server-side, paired with pure schema validators and IndexedDB persistence.',
        storageOrModel: 'Server-side Gemini API + IndexedDB',
        contactTopic: 'Proposed WebApp: Prompt & JSON Schema Workbench',
      },
    },
    {
      id: 'rag-chunk-inspector',
      status: 'proposed',
      statusLabel: 'Proposed WebApp',
      category: 'ai-engineering',
      categoryLabel: 'AI & Prompts',
      index: '06',
      title: 'RAG Chunking & Boundary Inspector',
      subtitle: 'Visual text splitter for tuning chunk size, overlap & retrieval',
      description:
        'Drop Markdown, technical specs, or plain text in the browser to preview chunk boundaries, token estimates, and overlap quality before indexing.',
      storageBadge: '100% Client-Side · Zero Upload',
      accentKey: 'community-platform',
      blueprint: {
        problem:
          'Poor RAG answers usually start with blind fixed-character chunking that slices code blocks, tables, or headings in half.',
        capabilities: [
          'Interactive sliders for chunk size, overlap, and heading-aware Markdown splitting',
          'Color-coded boundary inspection showing exact overlap regions',
          'Simulated keyword/BM25 + vector readiness diagnostics per chunk',
          'Export clean JSONL chunks ready for pgvector or vector databases',
        ],
        architecture:
          'Pure TypeScript tokenizer and recursive Markdown splitter running in a Web Worker for smooth large-document inspection.',
        storageOrModel: '100% Client-Side Web Worker + JSONL Export',
        contactTopic: 'Proposed WebApp: RAG Chunking Inspector',
      },
    },
    {
      id: 'freelance-tjm-invoicing',
      status: 'proposed',
      statusLabel: 'Proposed WebApp',
      category: 'freelance',
      categoryLabel: 'Freelance & Ops',
      index: '07',
      title: 'Freelance TJM & Quote Studio',
      subtitle: 'Day-rate simulator, project scope builder & print-ready PDF quotes',
      description:
        'Simulate French/EU freelance day rates (TJM), sprint capacity, and net margins, then generate crisp printable client quotes and invoices.',
      storageBadge: 'IndexedDB · Print-to-PDF',
      accentKey: 'aviation-critical',
      blueprint: {
        problem:
          'Independent AI engineers and F.R.A.I.S.E consultants need fast, transparent sprint estimates and clean French/English quotes without bloated SaaS billing.',
        capabilities: [
          'Interactive TJM, working days, VAT, and net margin calculator',
          'Sprint-based line-item builder (Discovery, Architecture, Delivery, Coaching)',
          'Print-ready A4 PDF quote & invoice layout via @media print',
          'Local client presets and JSON backup export',
        ],
        architecture:
          'Pure financial calculation module in lib/ with deterministic unit tests + IndexedDB client directory.',
        storageOrModel: 'Browser IndexedDB + @media print PDF',
        contactTopic: 'Proposed WebApp: Freelance TJM & Quote Studio',
      },
    },
    {
      id: 'markdown-adr-pad',
      status: 'proposed',
      statusLabel: 'Proposed WebApp',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '08',
      title: 'Architecture Decision (ADR) & Markdown Pad',
      subtitle: 'Live Markdown editor with ADR templates & clean ZIP export',
      description:
        'Draft technical specs, Architecture Decision Records (ADRs), and bilingual tutorials in a distraction-free split editor with instant .md export.',
      storageBadge: 'IndexedDB · .md / .zip Export',
      accentKey: 'ai-vision',
      blueprint: {
        problem:
          'Architecture decisions and technical playbooks are easiest to maintain in structured Markdown with frontmatter, not locked inside proprietary wikis.',
        capabilities: [
          'Built-in ADR, RFC, and Tutorial frontmatter templates',
          'Live split-pane Markdown preview with heading outline navigation',
          'Multi-document local workspace stored in IndexedDB',
          'Single-file .md or bundled .zip archive export',
        ],
        architecture:
          'Reuses the repository YAML frontmatter validator and fflate ZIP bundler with browser-local persistence.',
        storageOrModel: 'Browser IndexedDB + fflate ZIP export',
        contactTopic: 'Proposed WebApp: ADR & Markdown Pad',
      },
    },
    {
      id: 'bootcamp-lab-tracker',
      status: 'proposed',
      statusLabel: 'Proposed WebApp',
      category: 'freelance',
      categoryLabel: 'Freelance & Ops',
      index: '09',
      title: 'Bootcamp Lab Timer & Readiness Check',
      subtitle: 'Cohort workshop timer, sprint checkpoints & pre-flight audit',
      description:
        'Run structured AI Agent bootcamp labs with countdown phases, environment pre-flight checks, and printable participant readiness summaries.',
      storageBadge: 'localStorage · Workshop Mode',
      accentKey: 'ai-studio-coaching',
      blueprint: {
        problem:
          'Live AI engineering bootcamps lose momentum when participants hit missing API keys, Node version mismatches, or unclear lab timeboxes.',
        capabilities: [
          'Timeboxed sprint workshop timer (Brief -> Build -> Demo -> Retro)',
          'Interactive environment checklist (Node, Git, Gemini API proxy, Playwright)',
          'Shareable JSON lab templates for instructors and cohorts',
          'Full-screen projector-friendly high-contrast mode',
        ],
        architecture:
          'Lightweight client state machine with URL-shareable lab presets and persistent browser timer state.',
        storageOrModel: 'Browser localStorage + JSON presets',
        contactTopic: 'Proposed WebApp: Bootcamp Lab Tracker',
      },
    },
    {
      id: 'video-builder-assembler',
      status: 'live',
      statusLabel: 'Live WebApp',
      category: 'ai-engineering',
      categoryLabel: 'AI & Prompts',
      index: '10',
      title: '10s Clip Video Builder & YouTube Assembler',
      subtitle: 'Mount 10s Gemini / Flow clips into 60s+ MP4s locally in your browser',
      description:
        'Assemble 10s clips generated with the Gemini Android app or Google Flow into 1+ minute videos using IndexedDB storage, virtual HTML5 timeline preview, first/last-frame PNG extraction, and YouTube chapters.',
      href: '/ai-studio/video-builder',
      tutorialHref: '/tutorials/video-formats-and-streaming',
      tutorialLabel: 'Formats & Streaming Guide',
      storageBadge: 'IndexedDB · MP4 / HLS / WebM',
      accentKey: 'ai-vision',
      blueprint: {
        problem:
          'Generating 60s+ videos via pay-as-you-go APIs can cost $10–$36+ per minute, while consumer Gemini Pro / Flow clips are capped around 8–10s and need seamless stitching and continuous audio.',
        capabilities: [
          'IndexedDB blob library for 10s MP4 clips with virtual HTML5 timeline preview (16:9 & 9:16)',
          '1-click Extract First & Last Frame PNG to chain continuity and build thumbnails',
          'Trim, reorder, mute clip audio, and overlay continuous voiceover or music MP3s',
          'Auto-calculated YouTube chapters, copy-ready metadata kit, and local project library',
        ],
        architecture:
          'Pure timeline & chapter engine in lib/video-builder.ts + IndexedDB mediaBlobs store + offscreen HTML5 video/canvas frame extraction.',
        storageOrModel: '100% Browser Storage (IndexedDB) + HTML5 Media',
        contactTopic: 'Proposed WebApp: 10s Clip Video Builder & YouTube Assembler',
      },
    },
    {
      id: 'tuto-video',
      status: 'live',
      statusLabel: 'Live WebApp',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '11',
      title: 'TutoVideo Builder',
      subtitle: 'Hybrid tutorial slides + embedded video clips with local MP4 export',
      description:
        'Combine structured tutorial slides with trimmed screen recordings or 10s AI clips inside any slide, mix per-slide voiceover + ducked background music, and export 16:9 or 9:16 YouTube MP4s via FFmpeg WASM.',
      href: '/ai-studio/tuto-video',
      tutorialHref: '/tutorials/tutovideo-hybrid-tutorials',
      tutorialLabel: 'Hybrid Tutorials Guide',
      storageBadge: 'IndexedDB · Canvas + FFmpeg WASM',
      accentKey: 'ai-studio-network',
      blueprint: {
        problem:
          'Technical tutorials need both crisp structured slides (code, metrics, comparisons) and live trimmed demo clips—without juggling separate slide tools and heavy cloud video editors.',
        capabilities: [
          '16:9 YouTube and 9:16 Shorts projects with 1-click import from LinkedIn Slides decks',
          'Embedded .mp4/.webm/.mov clips inside slide slots or full-bleed background loops with trim & sync modes',
          'In-browser MediaRecorder mic voiceover (waveform + retake), audio upload, ducked background music, and Hybrid Slide Player (HUD H)',
          'Client-side FFmpeg WASM MP4 export with transparent video cutouts, Slide 1 PNG thumbnail, 00:00 chapters, and .srt / .vtt captions',
        ],
        architecture:
          'Pure timeline & FFmpeg filtergraph planner in lib/tuto-video.ts & lib/tuto-video-export.ts + shared Canvas cutout renderer + IndexedDB lelong-tuto-video-db.',
        storageOrModel: '100% Browser Storage (IndexedDB) + FFmpeg WASM',
        contactTopic: 'TutoVideo Builder WebApp',
      },
    },
  ],
  fr: [
    {
      id: 'agenda',
      status: 'live',
      statusLabel: 'WebApp active',
      category: 'productivity',
      categoryLabel: 'Productivité',
      index: '01',
      title: 'Agenda & Gestionnaire de planning',
      subtitle: 'Calendrier stocké dans le navigateur avec IndexedDB, récurrences & .ics',
      description:
        'Vues Mois, Semaine et Jour exécutées à 100 % dans votre navigateur via IndexedDB, avec événements récurrents, rappels et import/export RFC 5545 (.ics) + JSON.',
      href: '/fr/ai-studio/agenda',
      tutorialHref: '/tutoriels/agenda-webapp-ai-studio',
      tutorialLabel: 'Guide d’architecture',
      storageBadge: 'IndexedDB · .ics / JSON',
      accentKey: 'ai-vision',
      blueprint: {
        problem:
          'Piloter vos sprints, ateliers clients et blocs de travail sans confier votre emploi du temps à un service traceur tiers.',
        capabilities: [
          'Vues Mois, Semaine et Jour avec mini-calendrier et recherche instantanée',
          'Récurrences quotidiennes, hebdomadaires, mensuelles et annuelles maîtrisées',
          'Notifications navigateur optionnelles et bannières de rappel intégrées',
          'Import/export fidèle RFC 5545 (.ics) et JSON avec aperçu (Fusionner ou Remplacer)',
        ],
        architecture:
          'Moteur pur TypeScript dans lib/agenda.ts découplé de l’adaptateur IndexedDB / localStorage dans lib/agenda-store.ts.',
        storageOrModel: 'Stockage 100 % navigateur (IndexedDB + repli localStorage)',
        contactTopic: 'WebApp AI Studio Agenda',
      },
    },
    {
      id: 'cv-studio',
      status: 'live',
      statusLabel: 'WebApp active',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '02',
      title: 'Studio CV ATS & Lettre de motivation',
      subtitle: 'Éditeur multi-formats avec brouillons locaux & export PDF propre',
      description:
        'Basculez entre les éditions CV ATS 2 pages, 1 page 1 colonne, 1 page 2 colonnes et Lettre de motivation avec édition locale et impression PDF @media print.',
      href: '/fr/cv',
      tutorialHref: '/tutoriels/html-cv-to-pdf',
      tutorialLabel: 'Guide export PDF',
      storageBadge: 'localStorage · Print-to-PDF',
      accentKey: 'web-mobile',
      blueprint: {
        problem:
          'Maintenir un CV parfaitement lisible par les ATS et des mises en page humaines soignées sans outils de PAO rigides.',
        capabilities: [
          'Quatre mises en page synchronisées : ATS 2p, 1p 1-col, 1p 2-col, Lettre',
          'Édition directe dans le navigateur avec sauvegarde locale des brouillons',
          'Export PDF A4 texte sélectionnable via CSS Paged Media (@media print)',
          'Parité bilingue FR / EN et export Markdown',
        ],
        architecture:
          'Données de référence rendues côté serveur dans lib/cv.ts associées aux surcharges locales et règles CSS @page.',
        storageOrModel: 'localStorage navigateur + impression PDF native',
        contactTopic: 'Studio CV ATS & Lettre de motivation',
      },
    },
    {
      id: 'linkedin-slides',
      status: 'live',
      statusLabel: 'WebApp active',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '03',
      title: 'Créateur de Slides PDF LinkedIn',
      subtitle: 'Carrousels 4:5 prêts à publier, audit mobile & aperçu avant « voir plus »',
      description:
        'Concevez des carrousels PDF LinkedIn 4:5, 1:1 ou 16:9 avec modèles hebdomadaires, contrôle de lisibilité mobile, aperçu d’accroche 210 car. et export PDF dans le navigateur.',
      href: '/fr/ai-studio/linkedin-slides',
      tutorialHref: '/tutoriels/bonnes-pratiques-carrousel-linkedin',
      tutorialLabel: 'Guide LinkedIn',
      storageBadge: 'IndexedDB · PDF Multi-Pages',
      accentKey: 'ai-studio-coaching',
      blueprint: {
        problem:
          'Publier régulièrement sur LinkedIn demande de transformer vos notes techniques en carrousels PDF lisibles sur mobile sans passer des heures sur un outil de PAO.',
        capabilities: [
          'Formats natifs 4:5 (1080×1350), 1:1 et 16:9 sur 8 gabarits de slides',
          'Sélecteur unifié Image (import, Ctrl+V, visuels studio) & QR code sur toute slide',
          'Export PDF 1.4 multi-pages pur TypeScript avec couche texte indexable',
          'Aperçu temps réel avant « ...voir plus » (210 car.) et alerte lien sortant',
          'Bibliothèque multi-carrousels en IndexedDB avec sauvegarde JSON',
        ],
        architecture:
          'Moteur pur et audit de lisibilité dans lib/linkedin-slides.ts + assembleur PDF 1.4 dans lib/linkedin-pdf.ts + store IndexedDB.',
        storageOrModel: 'Stockage 100 % navigateur (IndexedDB) + PDF 1.4 client',
        contactTopic: 'Créateur de Slides PDF LinkedIn',
      },
    },
    {
      id: 'meeting-notes-to-ics',
      status: 'proposed',
      statusLabel: 'WebApp proposée',
      category: 'productivity',
      categoryLabel: 'Productivité',
      index: '04',
      title: 'Notes de réunion vers Actions & .ics',
      subtitle: 'Extraire décisions, responsables et créneaux directement vers l’Agenda',
      description:
        'Collez un compte-rendu brut pour extraire les actions, échéances et événements prêts à être exportés en .ics vers la WebApp Agenda.',
      storageBadge: 'Sortie structurée Gemini · .ics',
      accentKey: 'ai-studio-coaching',
      blueprint: {
        problem:
          'Les ateliers techniques génèrent des notes denses où les échéances restent enfouies au lieu d’être planifiées dans l’agenda.',
        capabilities: [
          'Extraction des responsables, jalons et risques depuis des notes brutes ou Markdown',
          'Validation par schéma JSON strict avant édition des tâches',
          'Export en un clic au format RFC 5545 (.ics) vers AI Studio Agenda',
          'Historique local dans IndexedDB sans compte obligatoire',
        ],
        architecture:
          'Route API Next.js serveur appelant Gemini en sortie structurée (process.env.GEMINI_API_KEY) + générateur .ics réutilisant lib/agenda.ts.',
        storageOrModel: 'API Gemini côté serveur + IndexedDB local',
        contactTopic: 'WebApp proposée : Notes de réunion vers .ics',
      },
    },
    {
      id: 'prompt-workbench',
      status: 'proposed',
      statusLabel: 'WebApp proposée',
      category: 'ai-engineering',
      categoryLabel: 'IA & Prompts',
      index: '05',
      title: 'Atelier Prompts & Schémas JSON',
      subtitle: 'Test comparatif d’instructions système, schémas & bibliothèque locale',
      description:
        'Itérez sur vos instructions système, validez vos sorties JSON structurées, comparez deux variantes côte à côte et sauvegardez vos modèles en local.',
      storageBadge: 'API Gemini · Bibliothèque IndexedDB',
      accentKey: 'ai-studio-network',
      blueprint: {
        problem:
          'Les équipes qui prototypent avec Gemini dispersent souvent leurs prompts sans cas de test versionnés ni vérification de schéma.',
        capabilities: [
          'Éditeur structuré : instruction système, prompt utilisateur et contrat JSON Schema',
          'Comparaison côte à côte de variantes avec temps de réponse et volume de tokens',
          'Bibliothèque locale persistée dans IndexedDB avec export Markdown / JSON',
          'Génération d’extrait TypeScript @google/genai prêt à copier',
        ],
        architecture:
          'Proxy serveur (/api/studio/prompt-run) gardant les secrets côté serveur + validateurs de schéma purs et stockage IndexedDB.',
        storageOrModel: 'API Gemini serveur + IndexedDB',
        contactTopic: 'WebApp proposée : Atelier Prompts & Schémas JSON',
      },
    },
    {
      id: 'rag-chunk-inspector',
      status: 'proposed',
      statusLabel: 'WebApp proposée',
      category: 'ai-engineering',
      categoryLabel: 'IA & Prompts',
      index: '06',
      title: 'Inspecteur de découpage RAG',
      subtitle: 'Visualiseur de taille de chunks, recouvrement & frontières Markdown',
      description:
        'Déposez un document Markdown ou texte dans le navigateur pour inspecter visuellement les découpages, le recouvrement et la qualité avant indexation.',
      storageBadge: '100 % client · Zéro envoi serveur',
      accentKey: 'community-platform',
      blueprint: {
        problem:
          'Les réponses RAG imprécises proviennent souvent d’un découpage aveugle qui coupe les blocs de code, tableaux ou titres en deux.',
        capabilities: [
          'Réglage interactif de la taille des chunks, du chevauchement et du découpage par titres',
          'Surlignage visuel des zones exactes de recouvrement entre segments',
          'Diagnostics de densité lexicale et préparation à l’indexation vectorielle',
          'Export JSONL propre prêt pour pgvector ou bases vectorielles',
        ],
        architecture:
          'Découpeur Markdown récursif pur TypeScript exécuté dans un Web Worker pour rester fluide sur de grands documents.',
        storageOrModel: '100 % Web Worker client + export JSONL',
        contactTopic: 'WebApp proposée : Inspecteur de découpage RAG',
      },
    },
    {
      id: 'freelance-tjm-invoicing',
      status: 'proposed',
      statusLabel: 'WebApp proposée',
      category: 'freelance',
      categoryLabel: 'Freelance & Ops',
      index: '07',
      title: 'Simulateur TJM & Studio Devis',
      subtitle: 'Calcul de TJM, chiffrage par sprints & devis PDF imprimables',
      description:
        'Simulez votre TJM, capacité de jours facturables, TVA et marges, puis éditez des devis et factures prêts à imprimer en PDF.',
      storageBadge: 'IndexedDB · Print-to-PDF',
      accentKey: 'aviation-critical',
      blueprint: {
        problem:
          'Les ingénieurs IA indépendants et consultants F.R.A.I.S.E ont besoin de chiffrages rapides par sprints et de devis propres sans SaaS lourd.',
        capabilities: [
          'Simulateur TJM, jours ouvrés, TVA et estimation nette',
          'Constructeur de lignes par sprint (Cadrage, Architecture, Livraison, Coaching)',
          'Mise en page A4 @media print pour export PDF immédiat',
          'Répertoire clients stocké en IndexedDB et sauvegarde JSON',
        ],
        architecture:
          'Module de calcul financier pur dans lib/ couvert par tests unitaires + annuaire local IndexedDB.',
        storageOrModel: 'IndexedDB navigateur + PDF @media print',
        contactTopic: 'WebApp proposée : Simulateur TJM & Studio Devis',
      },
    },
    {
      id: 'markdown-adr-pad',
      status: 'proposed',
      statusLabel: 'WebApp proposée',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '08',
      title: 'Éditeur ADR & Notes d’Architecture',
      subtitle: 'Markdown temps réel avec modèles ADR & export ZIP instantané',
      description:
        'Rédigez vos Architecture Decision Records (ADR), spécifications et tutoriels bilingues avec aperçu instantané et export .md ou .zip.',
      storageBadge: 'IndexedDB · Export .md / .zip',
      accentKey: 'ai-vision',
      blueprint: {
        problem:
          'Les décisions d’architecture restent plus pérennes en Markdown structuré avec frontmatter qu’enfermées dans un wiki propriétaire.',
        capabilities: [
          'Modèles prêts à l’emploi : ADR, RFC technique et Tutoriel frontmatter',
          'Prévisualisation Markdown côte à côte et sommaire automatique',
          'Espace multi-documents sauvegardé dans IndexedDB',
          'Export unitaire .md ou archive .zip complète',
        ],
        architecture:
          'Réutilise le validateur YAML frontmatter et l’archiveur ZIP fflate du projet avec persistance locale.',
        storageOrModel: 'IndexedDB navigateur + export ZIP fflate',
        contactTopic: 'WebApp proposée : Éditeur ADR & Notes d’Architecture',
      },
    },
    {
      id: 'bootcamp-lab-tracker',
      status: 'proposed',
      statusLabel: 'WebApp proposée',
      category: 'freelance',
      categoryLabel: 'Freelance & Ops',
      index: '09',
      title: 'Chrono Lab & Checklist Bootcamp',
      subtitle: 'Minuteur d’atelier, jalons de sprint & contrôle pré-vol',
      description:
        'Animez vos ateliers et bootcamps Agents IA avec minuteur séquencé, checklist environnement et synthèse imprimable de fin de session.',
      storageBadge: 'localStorage · Mode Atelier',
      accentKey: 'ai-studio-coaching',
      blueprint: {
        problem:
          'Les bootcamps pratiques perdent du temps lorsque les participants rencontrent des prérequis manquants ou un découpage horaire flou.',
        capabilities: [
          'Minuteur séquencé par phase (Brief -> Build -> Démo -> Rétro)',
          'Checklist technique interactive (Node, Git, proxy Gemini API, Playwright)',
          'Modèles d’ateliers partageables en JSON pour formateurs',
          'Mode grand écran contrasté adapté à la vidéoprojection',
        ],
        architecture:
          'Machine à états légère côté client avec paramètres d’atelier partageables par URL et persistance navigateur.',
        storageOrModel: 'localStorage navigateur + modèles JSON',
        contactTopic: 'WebApp proposée : Chrono Lab & Checklist Bootcamp',
      },
    },
    {
      id: 'video-builder-assembler',
      status: 'live',
      statusLabel: 'WebApp active',
      category: 'ai-engineering',
      categoryLabel: 'IA & Prompts',
      index: '10',
      title: 'Assembleur Vidéo 10s & Export YouTube',
      subtitle: 'Montez vos clips Gemini / Flow de 10s en vidéos de 60s+ dans le navigateur',
      description:
        'Assemblez des séquences de 10s générées via l’app Gemini Android ou Google Flow en vidéos d’une minute ou plus grâce à IndexedDB, un aperçu timeline HTML5, l’extraction de première/dernière image PNG et les chapitres YouTube.',
      href: '/fr/ai-studio/video-builder',
      tutorialHref: '/tutoriels/formats-video-et-streaming',
      tutorialLabel: 'Guide Formats & Streaming',
      storageBadge: 'IndexedDB · MP4 / HLS / WebM',
      accentKey: 'ai-vision',
      blueprint: {
        problem:
          'Générer plus d’une minute par API coûte 10 à 36 $+ par minute, tandis que les clips de l’offre Gemini Pro / Flow durent ~8–10s et exigent un montage fluide avec piste audio continue.',
        capabilities: [
          'Bibliothèque IndexedDB pour clips MP4 de 10s avec aperçu virtuel HTML5 instantané (16:9 & 9:16)',
          'Extraction en 1 clic de la première et dernière image PNG (continuité & miniatures)',
          'Découpe début/fin, réorganisation, coupure audio des clips et ajout voix off / musique MP3',
          'Chapitres YouTube calculés automatiquement, kit métadonnées prêt à copier et bibliothèque locale',
        ],
        architecture:
          'Moteur pur dans lib/video-builder.ts + store IndexedDB mediaBlobs + extraction d’images HTML5 vidéo/canvas hors-écran.',
        storageOrModel: '100 % navigateur (IndexedDB) + Média HTML5',
        contactTopic: 'WebApp proposée : Assembleur Vidéo 10s & Export YouTube',
      },
    },
    {
      id: 'tuto-video',
      status: 'live',
      statusLabel: 'WebApp active',
      category: 'documents',
      categoryLabel: 'Documents & Dev',
      index: '11',
      title: 'TutoVideo Builder',
      subtitle: 'Slides de tutoriel hybrides + clips vidéo intégrés avec export MP4 local',
      description:
        'Associez des diapositives techniques structurées et des clips vidéo découpés dans n’importe quelle scène, mixez voix off par slide + musique atténuée, et exportez en MP4 YouTube 16:9 ou 9:16 via FFmpeg WASM.',
      href: '/fr/ai-studio/tuto-video',
      tutorialHref: '/tutoriels/tutovideo-tutoriels-hybrides',
      tutorialLabel: 'Guide Tutoriels Hybrides',
      storageBadge: 'IndexedDB · Canvas + FFmpeg WASM',
      accentKey: 'ai-studio-network',
      blueprint: {
        problem:
          'Produire des tutoriels techniques exige souvent de jongler entre un outil de slides (code, schémas, chiffres) et un monteur vidéo lourd pour incruster des démos.',
        capabilities: [
          'Projets 16:9 YouTube et 9:16 Shorts avec import en 1 clic depuis LinkedIn Slides',
          'Incrustation de clips .mp4/.webm/.mov dans une slide ou en boucle plein cadre avec découpe et modes de synchro',
          'Enregistrement voix off au micro MediaRecorder (forme d’onde + reprise), import audio, musique atténuée et lecteur hybride (HUD H)',
          'Export MP4 FFmpeg WASM côté client avec découpe canvas transparente, miniature PNG, chapitres 00:00 et sous-titres .srt / .vtt',
        ],
        architecture:
          'Moteur pur et planificateur FFmpeg dans lib/tuto-video.ts & lib/tuto-video-export.ts + moteur canvas partagé + IndexedDB lelong-tuto-video-db.',
        storageOrModel: '100 % navigateur (IndexedDB) + FFmpeg WASM',
        contactTopic: 'WebApp TutoVideo Builder',
      },
    },
  ],
};

export const AI_STUDIO_COPY: Record<Locale, AiStudioCopy> = {
  en: {
    eyebrow: 'AI Studio · WebApps Directory',
    title: 'AI Studio WebApps',
    subtitle:
      'A focused suite of browser-backed productivity tools and proposed AI engineering WebApps—designed for privacy-first local persistence, clean interoperability, and rapid daily workflows.',
    backHome: 'Back to Home',
    stats: {
      liveCountLabel: 'Live Studio WebApps',
      proposedCountLabel: 'Proposed WebApps',
      storagePrincipleLabel: 'Default Persistence',
      storagePrincipleValue: 'Local-First (IndexedDB)',
    },
    filters: {
      statusLabel: 'Filter by availability',
      statusAll: 'All',
      statusLive: 'Live Now',
      statusProposed: 'Proposed',
      categoryLabel: 'Filter by domain',
      searchLabel: 'Search WebApps',
      searchPlaceholder: 'Search WebApps...',
      clearSearch: 'Clear search',
      resetAll: 'Reset filters',
      emptyTitle: 'No matching WebApps',
      emptyBody: 'No live or proposed WebApps match your current search or filter selection.',
    },
    sections: {
      liveHeading: 'Live Studio WebApps',
      liveDescription:
        'Ready-to-use browser applications running directly inside this workspace with local persistence and zero tracking.',
      proposedHeading: 'Proposed WebApps to Add Next',
      proposedDescription:
        'Concrete, high-utility WebApp blueprints tailored for Google AI Studio builders, F.R.A.I.S.E consultants, and engineering bootcamps. Click any proposal to inspect its architecture.',
    },
    cards: {
      openAppCta: 'Open WebApp',
      readPlaybookCta: 'Playbook',
      inspectBlueprintCta: 'Inspect Blueprint',
      requestBuildCta: 'Prioritize',
    },
    modal: {
      closeAria: 'Close WebApp blueprint',
      problemHeading: 'Problem Solved',
      capabilitiesHeading: 'Core Capabilities',
      architectureHeading: 'Technical Architecture',
      storageHeading: 'Storage & Model Boundary',
      requestCta: 'Discuss or Request This WebApp',
      closeBtn: 'Close',
    },
    homeSection: {
      eyebrow: 'AI Studio · WebApps Workspace',
      heading: 'Practical Browser-Backed WebApps',
      description:
        'Use live local-first tools like the Agenda & Schedule Manager and ATS CV Studio directly in your browser, and explore the upcoming AI Studio WebApps roadmap.',
      exploreCta: 'Open AI Studio Hub',
      openAgendaCta: 'Launch Agenda WebApp',
      proposedLabel: 'Proposed WebApps on Roadmap',
    },
  },
  fr: {
    eyebrow: 'AI Studio · Répertoire WebApps',
    title: 'WebApps AI Studio',
    subtitle:
      'Une suite ciblée d’outils de productivité dans le navigateur et de propositions de WebApps d’ingénierie IA — conçue pour le stockage local, l’interopérabilité et la rapidité au quotidien.',
    backHome: 'Retour à l’accueil',
    stats: {
      liveCountLabel: 'WebApps actives',
      proposedCountLabel: 'WebApps proposées',
      storagePrincipleLabel: 'Persistance par défaut',
      storagePrincipleValue: 'Local-First (IndexedDB)',
    },
    filters: {
      statusLabel: 'Filtrer par disponibilité',
      statusAll: 'Toutes',
      statusLive: 'Actives',
      statusProposed: 'Proposées',
      categoryLabel: 'Filtrer par domaine',
      searchLabel: 'Rechercher une WebApp',
      searchPlaceholder: 'Rechercher une WebApp...',
      clearSearch: 'Effacer la recherche',
      resetAll: 'Réinitialiser les filtres',
      emptyTitle: 'Aucune WebApp correspondante',
      emptyBody: 'Aucune WebApp active ou proposée ne correspond à votre recherche ou filtre actuel.',
    },
    sections: {
      liveHeading: 'WebApps actives du Studio',
      liveDescription:
        'Applications prêtes à l’emploi exécutées directement dans cet espace avec persistance locale et zéro traceur.',
      proposedHeading: 'WebApps proposées à ajouter',
      proposedDescription:
        'Propositions concrètes d’applications à forte valeur ajoutée pour les builders Google AI Studio, consultants F.R.A.I.S.E et bootcamps IA. Cliquez sur une fiche pour consulter son architecture.',
    },
    cards: {
      openAppCta: 'Ouvrir la WebApp',
      readPlaybookCta: 'Guide',
      inspectBlueprintCta: 'Voir l’architecture',
      requestBuildCta: 'Prioriser',
    },
    modal: {
      closeAria: 'Fermer la fiche architecture',
      problemHeading: 'Problème résolu',
      capabilitiesHeading: 'Fonctionnalités clés',
      architectureHeading: 'Architecture technique',
      storageHeading: 'Stockage & périmètre modèle',
      requestCta: 'Échanger ou prioriser cette WebApp',
      closeBtn: 'Fermer',
    },
    homeSection: {
      eyebrow: 'AI Studio · Espace WebApps',
      heading: 'WebApps utiles directement dans le navigateur',
      description:
        'Utilisez dès maintenant des outils locaux comme l’Agenda & Gestionnaire de planning ou le Studio CV ATS, et découvrez les prochaines WebApps proposées.',
      exploreCta: 'Ouvrir l’espace AI Studio',
      openAgendaCta: 'Lancer la WebApp Agenda',
      proposedLabel: 'WebApps proposées sur la feuille de route',
    },
  },
};

export function getStudioApps(locale: Locale): StudioAppItem[] {
  return STUDIO_APPS[locale];
}

export function getStudioCategories(locale: Locale) {
  return STUDIO_CATEGORIES[locale];
}

export function getAiStudioCopy(locale: Locale): AiStudioCopy {
  return AI_STUDIO_COPY[locale];
}

export function filterStudioApps(
  apps: StudioAppItem[],
  statusFilter: 'all' | StudioAppStatus,
  categoryFilter: StudioAppCategory,
  searchQuery: string
): StudioAppItem[] {
  const q = searchQuery.trim().toLowerCase();

  return apps.filter((app) => {
    if (statusFilter !== 'all' && app.status !== statusFilter) {
      return false;
    }
    if (categoryFilter !== 'all' && app.category !== categoryFilter) {
      return false;
    }
    if (!q) return true;

    const haystack = [
      app.title,
      app.subtitle,
      app.description,
      app.categoryLabel,
      app.storageBadge,
      app.blueprint.problem,
      ...app.blueprint.capabilities,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}
