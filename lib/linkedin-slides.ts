import type { Locale } from './i18n';

export type SlideAspectRatio = '4:5' | '1:1' | '16:9';

export type SlideThemeId =
  | 'editorial-light'
  | 'midnight-slate'
  | 'executive-navy'
  | 'emerald-studio'
  | 'warm-minimal';

export type SlideLayoutType =
  | 'cover'
  | 'points'
  | 'steps'
  | 'metric'
  | 'comparison'
  | 'code'
  | 'visual'
  | 'cta';

export type SlideImageFit = 'contain' | 'cover';

export type SlideVisual =
  | {
      kind: 'image';
      src: string;
      alt: string;
      fit: SlideImageFit;
      caption?: string;
    }
  | {
      kind: 'qr';
      url: string;
      label?: string;
    };

export interface SlideAspectSpec {
  id: SlideAspectRatio;
  labelEn: string;
  labelFr: string;
  widthPx: number;
  heightPx: number;
  widthPt: number;
  heightPt: number;
  recommendationEn: string;
  recommendationFr: string;
}

export interface SlideThemeSpec {
  id: SlideThemeId;
  nameEn: string;
  nameFr: string;
  backgroundHex: string;
  surfaceHex: string;
  borderHex: string;
  textHex: string;
  mutedTextHex: string;
  accentHex: string;
  accentContrastHex: string;
  codeBgHex: string;
  codeTextHex: string;
  isDark: boolean;
}

export interface LinkedInSlide {
  id: string;
  layout: SlideLayoutType;
  eyebrow: string;
  headline: string;
  body: string;
  items: string[];
  metricValue: string;
  metricLabel: string;
  leftTitle: string;
  leftItems: string[];
  rightTitle: string;
  rightItems: string[];
  codeSnippet: string;
  codeCaption: string;
  ctaLabel: string;
  visual?: SlideVisual;
}

export interface LinkedInDeck {
  id: string;
  title: string;
  aspectRatio: SlideAspectRatio;
  themeId: SlideThemeId;
  authorName: string;
  authorHandle: string;
  authorRole: string;
  showSlideNumbers: boolean;
  showSwipeHint: boolean;
  postCaption: string;
  firstComment: string;
  slides: LinkedInSlide[];
  updatedAt: string;
}

export interface LinkedInDeckBundleV1 {
  schemaVersion: 1;
  exportedAt: string;
  deck: LinkedInDeck;
}

export interface DeckTemplatePreset {
  id: string;
  name: string;
  description: string;
  slideCount: number;
  build: (locale: Locale, nowIso?: string) => LinkedInDeck;
}

export type AuditSeverity = 'ok' | 'warn';

export interface DeckAuditFinding {
  id: string;
  severity: AuditSeverity;
  slideIndex?: number;
  message: string;
}

export interface DeckReadinessReport {
  slideCount: number;
  maxSlideWords: number;
  captionLength: number;
  hookLength: number;
  hasLinkInMainCaption: boolean;
  findings: DeckAuditFinding[];
}

export const LINKEDIN_MAX_CAPTION_CHARS = 3000;
export const LINKEDIN_HOOK_FOLD_CHARS = 210;

export const SLIDE_ASPECT_SPECS: Record<SlideAspectRatio, SlideAspectSpec> = {
  '4:5': {
    id: '4:5',
    labelEn: '4:5 Portrait (1080 × 1350)',
    labelFr: '4:5 Portrait (1080 × 1350)',
    widthPx: 1080,
    heightPx: 1350,
    widthPt: 540,
    heightPt: 675,
    recommendationEn: 'Recommended for maximum LinkedIn mobile & desktop feed footprint',
    recommendationFr: 'Recommandé pour maximiser l’espace occupé dans le fil mobile et desktop',
  },
  '1:1': {
    id: '1:1',
    labelEn: '1:1 Square (1080 × 1080)',
    labelFr: '1:1 Carré (1080 × 1080)',
    widthPx: 1080,
    heightPx: 1080,
    widthPt: 540,
    heightPt: 540,
    recommendationEn: 'Balanced square carousel format for dense comparison grids',
    recommendationFr: 'Format carré équilibré pour grilles comparatives ou schémas',
  },
  '16:9': {
    id: '16:9',
    labelEn: '16:9 Landscape (1920 × 1080)',
    labelFr: '16:9 Paysage (1920 × 1080)',
    widthPx: 1920,
    heightPx: 1080,
    widthPt: 720,
    heightPt: 405,
    recommendationEn: 'Widescreen deck format ideal for code snippets and architecture diagrams',
    recommendationFr: 'Format large adapté aux blocs de code et schémas d’architecture',
  },
};

export const SLIDE_THEMES: Record<SlideThemeId, SlideThemeSpec> = {
  'editorial-light': {
    id: 'editorial-light',
    nameEn: 'Editorial Light',
    nameFr: 'Éditorial Clair',
    backgroundHex: '#FAF9F6',
    surfaceHex: '#FFFFFF',
    borderHex: '#E4E4E7',
    textHex: '#111827',
    mutedTextHex: '#4B5563',
    accentHex: '#1D4ED8',
    accentContrastHex: '#FFFFFF',
    codeBgHex: '#0F172A',
    codeTextHex: '#E2E8F0',
    isDark: false,
  },
  'midnight-slate': {
    id: 'midnight-slate',
    nameEn: 'Midnight Slate',
    nameFr: 'Ardoise Nuit',
    backgroundHex: '#09090B',
    surfaceHex: '#141418',
    borderHex: '#27272A',
    textHex: '#FAFAFA',
    mutedTextHex: '#A1A1AA',
    accentHex: '#22D3EE',
    accentContrastHex: '#09090B',
    codeBgHex: '#18181B',
    codeTextHex: '#E4E4E7',
    isDark: true,
  },
  'executive-navy': {
    id: 'executive-navy',
    nameEn: 'Executive Navy',
    nameFr: 'Bleu Exécutif',
    backgroundHex: '#0B132B',
    surfaceHex: '#152242',
    borderHex: '#2A3A63',
    textHex: '#F8FAFC',
    mutedTextHex: '#CBD5E1',
    accentHex: '#F59E0B',
    accentContrastHex: '#0B132B',
    codeBgHex: '#070D1E',
    codeTextHex: '#FDE68A',
    isDark: true,
  },
  'emerald-studio': {
    id: 'emerald-studio',
    nameEn: 'Emerald Studio',
    nameFr: 'Studio Émeraude',
    backgroundHex: '#F5FBF8',
    surfaceHex: '#FFFFFF',
    borderHex: '#CBE7DA',
    textHex: '#062E24',
    mutedTextHex: '#355F52',
    accentHex: '#059669',
    accentContrastHex: '#FFFFFF',
    codeBgHex: '#052E24',
    codeTextHex: '#D1FAE5',
    isDark: false,
  },
  'warm-minimal': {
    id: 'warm-minimal',
    nameEn: 'Warm Minimal',
    nameFr: 'Minimal Chaud',
    backgroundHex: '#F4F4F5',
    surfaceHex: '#FFFFFF',
    borderHex: '#D4D4D8',
    textHex: '#18181B',
    mutedTextHex: '#52525B',
    accentHex: '#E11D48',
    accentContrastHex: '#FFFFFF',
    codeBgHex: '#18181B',
    codeTextHex: '#F4F4F5',
    isDark: false,
  },
};

export function createSlideId(prefix = 'slide'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

export function createDeckId(prefix = 'deck'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 7)}-${Date.now().toString(36).slice(-4)}`;
}

export function createBlankSlide(
  layout: SlideLayoutType = 'points',
  locale: Locale = 'en'
): LinkedInSlide {
  const isFr = locale === 'fr';
  switch (layout) {
    case 'cover':
      return {
        id: createSlideId(),
        layout: 'cover',
        eyebrow: isFr ? 'Série Ingénierie · #01' : 'Engineering Series · #01',
        headline: isFr
          ? 'Un titre clair qui promet un bénéfice concret'
          : 'A crisp hook headline promising one clear outcome',
        body: isFr
          ? 'Ajoutez un sous-titre court (1 à 2 lignes) pour cadrer le sujet.'
          : 'Add a short 1–2 line subtitle framing who this carousel helps.',
        items: [],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: isFr ? 'Glisser pour la suite →' : 'Swipe to explore →',
      };
    case 'steps':
      return {
        id: createSlideId(),
        layout: 'steps',
        eyebrow: isFr ? 'Méthode en étapes' : 'Step-by-Step Framework',
        headline: isFr ? '3 étapes reproductibles' : '3 repeatable steps to ship faster',
        body: '',
        items: isFr
          ? [
              'Isoler la logique pure dans un module testable',
              'Sécuriser la persistance locale avec repli propre',
              'Vérifier chaque parcours en navigateur réel',
            ]
          : [
              'Isolate pure domain rules in a testable module',
              'Protect local persistence with explicit fallbacks',
              'Verify critical journeys in a real browser',
            ],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
      };
    case 'metric':
      return {
        id: createSlideId(),
        layout: 'metric',
        eyebrow: isFr ? 'Preuve chiffrée' : 'Measured Impact',
        headline: isFr
          ? 'Pourquoi le format PDF carrousel augmente le temps de lecture'
          : 'Why PDF carousels outperform plain text links on feed dwell time',
        body: isFr
          ? 'Chaque interaction de glissement signale à l’algorithme une lecture active sans quitter LinkedIn.'
          : 'Each swipe interaction signals active reading without forcing readers to leave the LinkedIn feed.',
        items: [],
        metricValue: '4:5',
        metricLabel: isFr
          ? 'Ratio vertical optimal (1080 × 1350 px)'
          : 'Optimal mobile feed aspect ratio (1080 × 1350 px)',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
      };
    case 'comparison':
      return {
        id: createSlideId(),
        layout: 'comparison',
        eyebrow: isFr ? 'Comparatif pratique' : 'Practical Comparison',
        headline: isFr ? 'À éviter vs. À privilégier' : 'What stalls reach vs. What compounds',
        body: '',
        items: [],
        metricValue: '',
        metricLabel: '',
        leftTitle: isFr ? 'À éviter' : 'Avoid',
        leftItems: isFr
          ? [
              'Paragraphes denses de 100+ mots par slide',
              'Liens externes dans le corps du post',
              'Slides sans fil conducteur ni question finale',
            ]
          : [
              'Dense 100-word walls of text per slide',
              'External links inside the main post body',
              'Ending abruptly with no question or save prompt',
            ],
        rightTitle: isFr ? 'À privilégier' : 'Do This Instead',
        rightItems: isFr
          ? [
              'Une idée forte et 30–45 mots max par slide',
              'Accroche claire dans les 210 premiers caractères',
              'Question ouverte + ressource utile en commentaire',
            ]
          : [
              'One sharp idea and 30–45 words max per slide',
              'Strong hook inside the first 210 characters',
              'Specific closing question + resource in first comment',
            ],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
      };
    case 'code':
      return {
        id: createSlideId(),
        layout: 'code',
        eyebrow: isFr ? 'Modèle réutilisable' : 'Reusable Pattern',
        headline: isFr ? 'Contrat de prompt ou extrait de code' : 'Clean architecture contract',
        body: isFr
          ? 'Montrez un exemple réel, court et lisible sur smartphone.'
          : 'Show one concise, readable example that readers will save for later.',
        items: [],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet:
          'const deck = auditLinkedInDeck(slides);\nif (!deck.hasLinkInMainCaption) {\n  publishDocumentCarousel(pdfBytes);\n}',
        codeCaption: isFr
          ? 'Gardez les blocs de code sous 8 lignes et 44 caractères par ligne.'
          : 'Keep code snippets under 8 lines and ~44 chars per line for mobile clarity.',
        ctaLabel: '',
      };
    case 'visual':
      return {
        id: createSlideId(),
        layout: 'visual',
        eyebrow: isFr ? 'Visuel & Preuve' : 'Visual & Proof',
        headline: isFr
          ? 'Montrez l’architecture ou le produit en action'
          : 'Show the architecture or product in action',
        body: isFr
          ? 'Importez une capture, collez depuis le presse-papiers (Ctrl/Cmd+V), choisissez un visuel intégré ou générez un QR code.'
          : 'Upload a screenshot, paste from clipboard (Ctrl/Cmd+V), pick a studio preset, or generate a scannable QR code.',
        items: [],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
        visual: {
          kind: 'image',
          src: '/images/projects/servant-ai-studio-live.png',
          alt: isFr
            ? 'Aperçu en direct de l’interface AI Studio'
            : 'Live preview of the AI Studio engineering workspace',
          fit: 'contain',
          caption: isFr
            ? 'Exemple : capture produit nette avec marge respirante.'
            : 'Example: crisp product screenshot with balanced safe margins.',
        },
      };
    case 'cta':
      return {
        id: createSlideId(),
        layout: 'cta',
        eyebrow: isFr ? 'À retenir & Suite' : 'Takeaway & Next Step',
        headline: isFr
          ? 'Enregistrez ce carrousel pour votre prochaine publication'
          : 'Save this playbook for your next weekly post',
        body: isFr
          ? 'Quel format génère le plus d’échanges dans votre domaine cette année ? Répondez en commentaire.'
          : 'Which carousel angle drives the best discussions in your niche? Share your take below.',
        items: isFr
          ? ['Enregistrer pour plus tard', 'Partager à un pair', 'Suivre la série hebdomadaire']
          : ['Save for your next post', 'Share with a teammate', 'Follow for weekly playbooks'],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: isFr ? 'Commentez votre retour ↓' : 'Reply with your workflow ↓',
      };
    case 'points':
    default:
      return {
        id: createSlideId(),
        layout: 'points',
        eyebrow: isFr ? 'Point clé' : 'Key Insight',
        headline: isFr ? 'Une idée claire par diapositive' : 'One focused idea per slide',
        body: isFr
          ? 'Utilisez des puces courtes pour faciliter la lecture rapide sur mobile.'
          : 'Use short scannable bullets so mobile readers grasp the takeaway in 3 seconds.',
        items: isFr
          ? [
              'Titre court en police contrastée',
              'Maximum 3 à 4 puces concises',
              'Marges généreuses sur les quatre bords',
            ]
          : [
              'Bold, high-contrast headline under 10 words',
              'Maximum 3 to 4 crisp takeaways',
              'Generous safe margins around all four edges',
            ],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
      };
  }
}

export function buildArchitectureSeedDeck(
  locale: Locale,
  nowIso: string = new Date().toISOString()
): LinkedInDeck {
  if (locale === 'fr') {
    return {
      id: 'seed-linkedin-playbook-fr',
      title: 'Publier des carrousels PDF LinkedIn chaque semaine',
      aspectRatio: '4:5',
      themeId: 'editorial-light',
      authorName: 'LE Long',
      authorHandle: 'in/le-long-ai',
      authorRole: 'Full-Stack AI Architect · F.R.A.I.S.E',
      showSlideNumbers: true,
      showSwipeHint: true,
      postCaption:
        'Les liens externes freinent votre portée sur LinkedIn. Voici la structure exacte en 6 slides que j’utilise pour publier des retours techniques chaque semaine.\n\n1. Une couverture lisible sur mobile (format 4:5)\n2. Une idée actionnable par slide (35–45 mots max)\n3. Un exemple concret ou un chiffre vérifié\n4. Une question ouverte pour lancer la discussion\n\nQuel sujet devrais-je détailler dans le prochain carrousel ?',
      firstComment:
        'Retrouvez le générateur gratuit de slides PDF et le guide complet sur : https://lelong.ai.studio/fr/ai-studio/linkedin-slides',
      updatedAt: nowIso,
      slides: [
        {
          id: 'fr-s1',
          layout: 'cover',
          eyebrow: 'Guide Pratique · Publication LinkedIn',
          headline: 'Comment publier des carrousels PDF LinkedIn chaque semaine sans y passer 3 heures',
          body: 'La structure exacte en 6 diapositives pour transformer vos notes d’ingénierie en documents sauvegardés.',
          items: [],
          metricValue: '',
          metricLabel: '',
          leftTitle: '',
          leftItems: [],
          rightTitle: '',
          rightItems: [],
          codeSnippet: '',
          codeCaption: '',
          ctaLabel: 'Glisser pour la méthode →',
        },
        {
          id: 'fr-s2',
          layout: 'metric',
          eyebrow: '01 · Format & Ergonomie',
          headline: 'Privilégiez le portrait 4:5 (1080 × 1350 px)',
          body: 'Sur smartphone, un document 4:5 occupe davantage de hauteur d’écran qu’un visuel 1:1 ou 16:9 et déclenche le glissement naturel.',
          items: [],
          metricValue: '4:5',
          metricLabel: 'Ratio recommandé · 1080 × 1350 px · Export PDF natif',
          leftTitle: '',
          leftItems: [],
          rightTitle: '',
          rightItems: [],
          codeSnippet: '',
          codeCaption: '',
          ctaLabel: '',
        },
        {
          id: 'fr-s3',
          layout: 'steps',
          eyebrow: '02 · Cadence Durable',
          headline: 'Mon workflow hebdomadaire en 3 étapes',
          body: '',
          items: [
            'Capturer 1 problème réel résolu cette semaine en projet ou atelier',
            'Découper la solution en 5 à 8 slides de 35 mots maximum',
            'Rédiger l’accroche du post sous les 210 caractères avant « voir plus »',
          ],
          metricValue: '',
          metricLabel: '',
          leftTitle: '',
          leftItems: [],
          rightTitle: '',
          rightItems: [],
          codeSnippet: '',
          codeCaption: '',
          ctaLabel: '',
        },
        {
          id: 'fr-s4',
          layout: 'comparison',
          eyebrow: '03 · Qualité Éditoriale',
          headline: 'Ce qui tue la rétention vs. Ce qui génère des sauvegardes',
          body: '',
          items: [],
          metricValue: '',
          metricLabel: '',
          leftTitle: 'À éviter',
          leftItems: [
            'Copier-coller un article complet dans chaque slide',
            'Utiliser des polices fines gris clair illisibles au soleil',
            'Mettre un lien externe dès la première ligne du post',
          ],
          rightTitle: 'À appliquer',
          rightItems: [
            '1 titre fort + 3 puces aérées par diapositive',
            'Contraste net AA/AAA et marges constantes',
            'Lien vers l’outil ou la documentation en 1er commentaire',
          ],
          codeSnippet: '',
          codeCaption: '',
          ctaLabel: '',
        },
        {
          id: 'fr-s5',
          layout: 'code',
          eyebrow: '04 · Exemple Concret',
          headline: 'Montrez un extrait réel que votre audience voudra enregistrer',
          body: 'Un schéma court, une checklist ou 4 lignes de code validées augmentent fortement les mises en favoris.',
          items: [],
          metricValue: '',
          metricLabel: '',
          leftTitle: '',
          leftItems: [],
          rightTitle: '',
          rightItems: [],
          codeSnippet:
            '// Règle d’or du carrousel technique\nconst slide = {\n  headlineWords: "<= 10 mots",\n  bodyWords: "<= 45 mots",\n  aspectRatio: "4:5",\n};',
          codeCaption: 'Une diapositive technique lisible sur mobile se parcourt en moins de 5 secondes.',
          ctaLabel: '',
        },
        {
          id: 'fr-s6',
          layout: 'cta',
          eyebrow: '05 · Appel à l’action',
          headline: 'Testez ce format dès votre prochain post LinkedIn',
          body: 'Publiez-vous déjà des documents PDF sur LinkedIn, ou préférez-vous les posts texte + image ? Partagez votre rythme en commentaire.',
          items: [
            'Enregistrer le PDF pour référence',
            'Répondre avec votre prochain sujet',
            'S’abonner pour les retours IA & Full-Stack',
          ],
          metricValue: '',
          metricLabel: '',
          leftTitle: '',
          leftItems: [],
          rightTitle: '',
          rightItems: [],
          codeSnippet: '',
          codeCaption: '',
          ctaLabel: 'Quel est votre rythme cible ? ↓',
        },
      ],
    };
  }

  return {
    id: 'seed-linkedin-playbook-en',
    title: 'Ship High-Retention LinkedIn PDF Carousels Weekly',
    aspectRatio: '4:5',
    themeId: 'editorial-light',
    authorName: 'LE Long',
    authorHandle: 'in/le-long-ai',
    authorRole: 'Full-Stack AI Architect · F.R.A.I.S.E',
    showSlideNumbers: true,
    showSwipeHint: true,
    postCaption:
      'External links throttle reach in the LinkedIn feed. Here is the exact 6-slide PDF carousel structure I use to publish technical insights every week.\n\n1. Use 4:5 portrait slides (1080 × 1350) for mobile screen presence\n2. Keep each slide to 1 focused idea and under 45 words\n3. Include one real artifact (benchmark, pattern, or checklist)\n4. End with a sharp question—and put links in the first comment\n\nWhat engineering topic should I turn into a slide deck next?',
    firstComment:
      'Try the free browser-backed LinkedIn Slides PDF Builder & full best-practices guide: https://lelong.ai.studio/ai-studio/linkedin-slides',
    updatedAt: nowIso,
    slides: [
      {
        id: 'en-s1',
        layout: 'cover',
        eyebrow: 'LinkedIn Publishing Playbook',
        headline: 'How to Ship Weekly LinkedIn PDF Carousels Without Spending 3 Hours Designing',
        body: 'A repeatable 6-slide architecture for turning engineering notes into high-retention document posts.',
        items: [],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: 'Swipe for the blueprint →',
      },
      {
        id: 'en-s2',
        layout: 'metric',
        eyebrow: '01 · Feed Real Estate',
        headline: 'Default to 4:5 Portrait (1080 × 1350 px)',
        body: 'Portrait document slides command more vertical space on mobile feeds than 1:1 or 16:9 decks and trigger natural swipe dwell time.',
        items: [],
        metricValue: '4:5',
        metricLabel: 'Recommended vertical ratio · 1080 × 1350 px · Multi-page PDF',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
      },
      {
        id: 'en-s3',
        layout: 'steps',
        eyebrow: '02 · Weekly Cadence',
        headline: 'A 45-minute weekly publishing loop',
        body: '',
        items: [
          'Capture 1 real engineering bug, pattern, or decision from your week',
          'Structure it into 5–8 focused slides under 45 words each',
          'Write the post hook inside the first 210 chars before "...see more"',
        ],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
      },
      {
        id: 'en-s4',
        layout: 'comparison',
        eyebrow: '03 · Design Discipline',
        headline: 'What causes drop-offs vs. What earns saves',
        body: '',
        items: [],
        metricValue: '',
        metricLabel: '',
        leftTitle: 'Avoid',
        leftItems: [
          'Pasting 100-word blog paragraphs onto one slide',
          'Low-contrast thin gray fonts unreadable on mobile',
          'Dropping external URLs in the main post caption',
        ],
        rightTitle: 'Do This Instead',
        rightItems: [
          '1 clear headline + 3 breathable bullets per slide',
          'High WCAG contrast and generous safe margins',
          'Place reference links in the first comment or CTA',
        ],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: '',
      },
      {
        id: 'en-s5',
        layout: 'code',
        eyebrow: '04 · Concrete Artifact',
        headline: 'Give readers one real pattern worth bookmarking',
        body: 'A crisp 4–6 line code block, schema, or prompt contract turns passive scrollers into savers.',
        items: [],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet:
          '// Carousel readability budget\nconst slide = {\n  headlineWords: "<= 10 words",\n  bodyWords: "<= 45 words",\n  aspectRatio: "4:5",\n};',
        codeCaption: 'Keep snippets scannable in under 5 seconds on a phone screen.',
        ctaLabel: '',
      },
      {
        id: 'en-s6',
        layout: 'cta',
        eyebrow: '05 · Closing & Discussion',
        headline: 'Ship your next document carousel this week',
        body: 'Are you already publishing PDF carousels on LinkedIn, or sticking to text + single image posts? Drop your cadence below.',
        items: [
          'Save this deck for your next post',
          'Share with a builder on your team',
          'Follow for weekly AI & Full-Stack notes',
        ],
        metricValue: '',
        metricLabel: '',
        leftTitle: '',
        leftItems: [],
        rightTitle: '',
        rightItems: [],
        codeSnippet: '',
        codeCaption: '',
        ctaLabel: 'Share your workflow below ↓',
      },
    ],
  };
}

export function getDeckTemplates(locale: Locale): DeckTemplatePreset[] {
  const isFr = locale === 'fr';
  return [
    {
      id: 'architecture-playbook',
      name: isFr ? 'Playbook Architecture (6 slides)' : 'Architecture Playbook (6 slides)',
      description: isFr
        ? 'Couverture, métrique clé, méthode en 3 étapes, comparatif, extrait de code et CTA.'
        : 'Cover hook, metric proof, 3-step method, comparison split, code snippet, and CTA.',
      slideCount: 6,
      build: (loc, nowIso) => buildArchitectureSeedDeck(loc, nowIso),
    },
    {
      id: 'five-lessons',
      name: isFr ? '5 Leçons de Production (7 slides)' : '5 Production Lessons (7 slides)',
      description: isFr
        ? 'Format idéal pour partager des retours d’expérience terrain réguliers.'
        : 'Ideal recurring format for sharing weekly field lessons and engineering takeaways.',
      slideCount: 7,
      build: (loc, nowIso = new Date().toISOString()) => {
        const base = buildArchitectureSeedDeck(loc, nowIso);
        const fr = loc === 'fr';
        return {
          ...base,
          id: createDeckId('lessons'),
          themeId: 'midnight-slate',
          title: fr ? '5 leçons de production IA' : '5 Lessons From Shipping AI in Production',
          postCaption: fr
            ? '5 leçons concrètes apprises en déployant des systèmes IA en production cette année.\n\nLa leçon n°3 fait gagner des semaines d’intégration.\n\nLaquelle résonne le plus avec vos projets actuels ?'
            : '5 practical lessons learned shipping production AI systems this year.\n\nLesson #3 saves teams weeks of debugging.\n\nWhich lesson matches what you are seeing in production?',
          slides: [
            {
              ...createBlankSlide('cover', loc),
              eyebrow: fr ? 'Retour d’expérience · 5 Leçons' : 'Field Notes · 5 Lessons',
              headline: fr
                ? '5 leçons apprises en déployant des systèmes IA en production'
                : '5 Lessons From Shipping AI Systems to Production',
              body: fr
                ? 'Ce qui compte vraiment après la phase de prototype.'
                : 'What actually matters once the demo leaves localhost.',
            },
            ...([1, 2, 3, 4, 5] as const).map((n) => ({
              ...createBlankSlide('points', loc),
              eyebrow: fr ? `Leçon 0${n} / 05` : `Lesson 0${n} / 05`,
              headline: fr
                ? `Principe d’ingénierie #${n}`
                : `Production Principle #${n}`,
              body: fr
                ? 'Remplacez ce texte par un constat court issu de votre semaine.'
                : 'Replace with one sharp insight from your recent engineering sprint.',
            })),
            createBlankSlide('cta', loc),
          ],
        };
      },
    },
    {
      id: 'myth-vs-reality',
      name: isFr ? 'Mythe vs Réalité (5 slides)' : 'Myth vs. Reality (5 slides)',
      description: isFr
        ? 'Format contrasté à fort taux d’engagement pour démystifier une pratique.'
        : 'High-engagement contrast format for challenging common misconceptions.',
      slideCount: 5,
      build: (loc, nowIso = new Date().toISOString()) => {
        const base = buildArchitectureSeedDeck(loc, nowIso);
        const fr = loc === 'fr';
        return {
          ...base,
          id: createDeckId('myth'),
          themeId: 'executive-navy',
          title: fr ? 'Mythes vs Réalité en Architecture Web' : 'Myths vs. Reality in Modern Web Architecture',
          postCaption: fr
            ? 'Beaucoup d’équipes optimisent le mauvais goulot d’étranglement.\n\nVoici 3 idées reçues comparées à ce qui fonctionne réellement en production.\n\nD’accord ou pas d’accord avec la slide 3 ?'
            : 'Most teams optimize the wrong bottleneck first.\n\nHere are 3 common assumptions compared against what works in production.\n\nAgree or disagree with Slide 3?',
          slides: [
            {
              ...createBlankSlide('cover', loc),
              eyebrow: fr ? 'Démystification · 5 Slides' : 'Reality Check · 5 Slides',
              headline: fr
                ? '3 idées reçues qui ralentissent vos livraisons'
                : '3 Engineering Assumptions That Quietly Slow Down Delivery',
              body: fr
                ? 'Comparaison directe entre théorie séduisante et pratique terrain.'
                : 'Side-by-side comparison of popular theory vs. production reality.',
            },
            createBlankSlide('comparison', loc),
            createBlankSlide('comparison', loc),
            createBlankSlide('metric', loc),
            createBlankSlide('cta', loc),
          ],
        };
      },
    },
    {
      id: 'micro-carousel',
      name: isFr ? 'Micro-Carrousel Rapide (3 slides)' : 'Quick Micro-Carousel (3 slides)',
      description: isFr
        ? 'Format ultra-rapide (Hook → Idée centrale → CTA) à rédiger en 10 minutes.'
        : 'Ultra-fast 3-slide format (Hook → Core Insight → CTA) you can draft in 10 minutes.',
      slideCount: 3,
      build: (loc, nowIso = new Date().toISOString()) => {
        const base = buildArchitectureSeedDeck(loc, nowIso);
        const fr = loc === 'fr';
        return {
          ...base,
          id: createDeckId('micro'),
          themeId: 'emerald-studio',
          title: fr ? 'Micro-conseil hebdomadaire' : 'Weekly Micro-Insight Deck',
          postCaption: fr
            ? 'Un rappel simple en 3 slides avant de démarrer votre prochain sprint.\n\nLequel appliquez-vous déjà ?'
            : 'A quick 3-slide reminder before starting your next sprint.\n\nWhich habit is already part of your workflow?',
          slides: [
            createBlankSlide('cover', loc),
            createBlankSlide('steps', loc),
            createBlankSlide('cta', loc),
          ],
        };
      },
    },
  ];
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function getSlideWordCount(slide: LinkedInSlide): number {
  const visualText =
    slide.visual?.kind === 'image'
      ? [slide.visual.caption ?? '']
      : slide.visual?.kind === 'qr'
        ? [slide.visual.label ?? '']
        : [];
  const parts = [
    slide.eyebrow,
    slide.headline,
    slide.body,
    ...slide.items,
    slide.metricValue,
    slide.metricLabel,
    slide.leftTitle,
    ...slide.leftItems,
    slide.rightTitle,
    ...slide.rightItems,
    slide.codeCaption,
    slide.ctaLabel,
    ...visualText,
  ];
  return countWords(parts.join(' '));
}

export function splitLinkedInPostHook(caption: string): {
  beforeFold: string;
  afterFold: string;
  isTruncated: boolean;
  totalChars: number;
  remainingChars: number;
} {
  const normalized = caption.replace(/\r\n/g, '\n');
  const totalChars = normalized.length;
  const remainingChars = LINKEDIN_MAX_CAPTION_CHARS - totalChars;

  if (totalChars <= LINKEDIN_HOOK_FOLD_CHARS) {
    return {
      beforeFold: normalized,
      afterFold: '',
      isTruncated: false,
      totalChars,
      remainingChars,
    };
  }

  return {
    beforeFold: normalized.slice(0, LINKEDIN_HOOK_FOLD_CHARS).trimEnd(),
    afterFold: normalized.slice(LINKEDIN_HOOK_FOLD_CHARS),
    isTruncated: true,
    totalChars,
    remainingChars,
  };
}

export function auditLinkedInDeck(
  deck: LinkedInDeck,
  locale: Locale = 'en'
): DeckReadinessReport {
  const isFr = locale === 'fr';
  const findings: DeckAuditFinding[] = [];
  const slideCount = deck.slides.length;
  const wordCounts = deck.slides.map((s) => getSlideWordCount(s));
  const maxSlideWords = wordCounts.length > 0 ? Math.max(...wordCounts) : 0;
  const hook = splitLinkedInPostHook(deck.postCaption);
  const hasLinkInMainCaption = /https?:\/\/|www\./i.test(deck.postCaption);

  if (slideCount < 3) {
    findings.push({
      id: 'slide-count-low',
      severity: 'warn',
      message: isFr
        ? `Seulement ${slideCount} slide(s) : visez 5 à 10 slides pour soutenir le temps de lecture.`
        : `Only ${slideCount} slide(s): aim for 5–10 slides to build swipe momentum.`,
    });
  } else if (slideCount > 15) {
    findings.push({
      id: 'slide-count-high',
      severity: 'warn',
      message: isFr
        ? `${slideCount} slides peuvent diluer la complétion : condensez si possible sous 12 slides.`
        : `${slideCount} slides may lower completion rate: consider trimming under 12 slides.`,
    });
  } else {
    findings.push({
      id: 'slide-count-ok',
      severity: 'ok',
      message: isFr
        ? `Longueur optimale (${slideCount} slides) pour une lecture mobile complète.`
        : `Optimal deck length (${slideCount} slides) for high mobile swipe completion.`,
    });
  }

  if (deck.aspectRatio === '4:5') {
    findings.push({
      id: 'aspect-4-5',
      severity: 'ok',
      message: isFr
        ? 'Format portrait 4:5 (1080 × 1350) sélectionné : visibilité maximale sur mobile.'
        : '4:5 portrait format (1080 × 1350) active for maximum mobile feed footprint.',
    });
  } else {
    findings.push({
      id: 'aspect-non-portrait',
      severity: 'warn',
      message: isFr
        ? `Format ${deck.aspectRatio} actif : le format 4:5 occupe davantage d’écran sur mobile.`
        : `${deck.aspectRatio} format active: consider 4:5 portrait for taller mobile feed presence.`,
    });
  }

  deck.slides.forEach((slide, idx) => {
    const headlineWords = countWords(slide.headline);
    const totalWords = wordCounts[idx] ?? 0;
    if (headlineWords > 14) {
      findings.push({
        id: `headline-long-${slide.id}`,
        severity: 'warn',
        slideIndex: idx,
        message: isFr
          ? `Slide ${idx + 1} : titre long (${headlineWords} mots). Visez ≤ 12 mots pour rester percutant.`
          : `Slide ${idx + 1}: long headline (${headlineWords} words). Aim for ≤ 12 words on mobile.`,
      });
    }
    if (totalWords > 65) {
      findings.push({
        id: `density-high-${slide.id}`,
        severity: 'warn',
        slideIndex: idx,
        message: isFr
          ? `Slide ${idx + 1} : ${totalWords} mots. Allégez sous 55 mots pour garder une lecture fluide.`
          : `Slide ${idx + 1}: ${totalWords} words. Trim under 55 words for effortless mobile scanning.`,
      });
    }
    if (slide.layout === 'visual' && !slide.visual) {
      findings.push({
        id: `visual-empty-${slide.id}`,
        severity: 'warn',
        slideIndex: idx,
        message: isFr
          ? `Slide ${idx + 1} : mise en page Image / Visuel sans image ni QR code attaché.`
          : `Slide ${idx + 1}: Image / Visual layout has no image or QR code attached yet.`,
      });
    }
    if (slide.visual?.kind === 'image' && !slide.visual.alt.trim()) {
      findings.push({
        id: `visual-alt-missing-${slide.id}`,
        severity: 'warn',
        slideIndex: idx,
        message: isFr
          ? `Slide ${idx + 1} : ajoutez un texte alternatif (alt) pour l’accessibilité de l’image.`
          : `Slide ${idx + 1}: add alt text to keep the attached image accessible.`,
      });
    }
    if (slide.visual?.kind === 'qr') {
      if (!isValidQrUrl(slide.visual.url)) {
        findings.push({
          id: `qr-invalid-${slide.id}`,
          severity: 'warn',
          slideIndex: idx,
          message: isFr
            ? `Slide ${idx + 1} : URL de QR code invalide (utilisez https:// ou http://).`
            : `Slide ${idx + 1}: QR code URL is invalid (use an https:// or http:// link).`,
        });
      } else if (slide.visual.url.trim().length > 120) {
        findings.push({
          id: `qr-long-${slide.id}`,
          severity: 'warn',
          slideIndex: idx,
          message: isFr
            ? `Slide ${idx + 1} : URL de QR code longue (${slide.visual.url.trim().length} car.). Raccourcissez sous 120 car. pour rester scannable.`
            : `Slide ${idx + 1}: QR code URL is long (${slide.visual.url.trim().length} chars). Keep under 120 chars for crisp scanning.`,
        });
      }
    }
  });

  if (hasLinkInMainCaption) {
    findings.push({
      id: 'link-in-caption',
      severity: 'warn',
      message: isFr
        ? 'Lien détecté dans le texte principal du post : placez plutôt l’URL dans le 1er commentaire.'
        : 'External URL detected in main post caption: move links to the first comment to protect reach.',
    });
  } else if (deck.postCaption.trim().length > 0) {
    findings.push({
      id: 'caption-clean',
      severity: 'ok',
      message: isFr
        ? 'Texte du post sans lien sortant bloquant ; accroche prête avant « voir plus ».'
        : 'Main post copy has no outbound link penalty and hooks readers before the fold.',
    });
  }

  return {
    slideCount,
    maxSlideWords,
    captionLength: hook.totalChars,
    hookLength: hook.beforeFold.length,
    hasLinkInMainCaption,
    findings,
  };
}

export function buildLinkedInPdfFilename(
  title: string,
  aspectRatio: SlideAspectRatio
): string {
  const normalized = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  const slug = normalized || 'linkedin-carousel';
  const ratioTag = aspectRatio.replace(':', 'x');
  return `${slug}-${ratioTag}.pdf`;
}

export function moveSlide(
  slides: LinkedInSlide[],
  fromIndex: number,
  toIndex: number
): LinkedInSlide[] {
  if (
    fromIndex < 0 ||
    fromIndex >= slides.length ||
    toIndex < 0 ||
    toIndex >= slides.length ||
    fromIndex === toIndex
  ) {
    return slides;
  }
  const copy = [...slides];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function duplicateSlideAt(
  slides: LinkedInSlide[],
  index: number
): { slides: LinkedInSlide[]; insertedIndex: number } {
  if (index < 0 || index >= slides.length) {
    return { slides, insertedIndex: index };
  }
  const source = slides[index];
  const clone: LinkedInSlide = {
    ...source,
    id: createSlideId(),
    items: [...source.items],
    leftItems: [...source.leftItems],
    rightItems: [...source.rightItems],
    visual: source.visual ? { ...source.visual } : undefined,
  };
  const next = [...slides];
  next.splice(index + 1, 0, clone);
  return { slides: next, insertedIndex: index + 1 };
}

export function serializeDeckToJson(deck: LinkedInDeck): string {
  const bundle: LinkedInDeckBundleV1 = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    deck,
  };
  return JSON.stringify(bundle, null, 2);
}

const VALID_RATIOS = new Set<SlideAspectRatio>(['4:5', '1:1', '16:9']);
const VALID_THEMES = new Set<SlideThemeId>([
  'editorial-light',
  'midnight-slate',
  'executive-navy',
  'emerald-studio',
  'warm-minimal',
]);
const VALID_LAYOUTS = new Set<SlideLayoutType>([
  'cover',
  'points',
  'steps',
  'metric',
  'comparison',
  'code',
  'visual',
  'cta',
]);

export function isExternalHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) || /^\/\//.test(trimmed);
}

export function isSafeSlideImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/images/') && !trimmed.startsWith('//')) {
    return !trimmed.includes('..');
  }
  return /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml)(?:;charset=[^;,]+)?;base64,[a-z0-9+/=\s]+$/i.test(
    trimmed
  );
}

export function isValidQrUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractFirstUrlFromText(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s<>()]+/i);
  if (!match) return null;
  return match[0].replace(/[.,;:!?)]+$/, '');
}

export function sanitizeSlideVisual(raw: unknown): SlideVisual | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const rec = raw as Record<string, unknown>;
  if (rec.kind === 'image') {
    const src = typeof rec.src === 'string' ? rec.src.trim() : '';
    if (!isSafeSlideImageSrc(src)) return undefined;
    const fit: SlideImageFit = rec.fit === 'cover' ? 'cover' : 'contain';
    const alt = typeof rec.alt === 'string' ? rec.alt.trim().slice(0, 180) : '';
    const caption =
      typeof rec.caption === 'string' ? rec.caption.trim().slice(0, 140) : '';
    return {
      kind: 'image',
      src,
      alt,
      fit,
      ...(caption ? { caption } : {}),
    };
  }
  if (rec.kind === 'qr') {
    const url = typeof rec.url === 'string' ? rec.url.trim().slice(0, 500) : '';
    if (!url) return undefined;
    const label =
      typeof rec.label === 'string' ? rec.label.trim().slice(0, 100) : '';
    return {
      kind: 'qr',
      url,
      ...(label ? { label } : {}),
    };
  }
  return undefined;
}

function normalizeStringArray(raw: unknown, fallback: string[]): string[] {
  if (!Array.isArray(raw)) return fallback;
  return raw
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 8);
}

export function sanitizeSlide(raw: unknown, locale: Locale = 'en'): LinkedInSlide {
  const base = createBlankSlide('points', locale);
  if (!raw || typeof raw !== 'object') return base;
  const rec = raw as Record<string, unknown>;
  const layout = VALID_LAYOUTS.has(rec.layout as SlideLayoutType)
    ? (rec.layout as SlideLayoutType)
    : 'points';
  const visual = sanitizeSlideVisual(rec.visual);
  return {
    id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : createSlideId(),
    layout,
    eyebrow: typeof rec.eyebrow === 'string' ? rec.eyebrow : '',
    headline: typeof rec.headline === 'string' ? rec.headline : base.headline,
    body: typeof rec.body === 'string' ? rec.body : '',
    items: normalizeStringArray(rec.items, []),
    metricValue: typeof rec.metricValue === 'string' ? rec.metricValue : '',
    metricLabel: typeof rec.metricLabel === 'string' ? rec.metricLabel : '',
    leftTitle: typeof rec.leftTitle === 'string' ? rec.leftTitle : '',
    leftItems: normalizeStringArray(rec.leftItems, []),
    rightTitle: typeof rec.rightTitle === 'string' ? rec.rightTitle : '',
    rightItems: normalizeStringArray(rec.rightItems, []),
    codeSnippet: typeof rec.codeSnippet === 'string' ? rec.codeSnippet : '',
    codeCaption: typeof rec.codeCaption === 'string' ? rec.codeCaption : '',
    ctaLabel: typeof rec.ctaLabel === 'string' ? rec.ctaLabel : '',
    ...(visual ? { visual } : {}),
  };
}

export function sanitizeDeck(raw: unknown, locale: Locale = 'en'): LinkedInDeck {
  const fallback = buildArchitectureSeedDeck(locale);
  if (!raw || typeof raw !== 'object') return fallback;
  const rec = raw as Record<string, unknown>;
  const slidesRaw = Array.isArray(rec.slides) ? rec.slides : [];
  const slides =
    slidesRaw.length > 0
      ? slidesRaw.slice(0, 30).map((item) => sanitizeSlide(item, locale))
      : fallback.slides;

  return {
    id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : createDeckId(),
    title:
      typeof rec.title === 'string' && rec.title.trim()
        ? rec.title.trim()
        : fallback.title,
    aspectRatio: VALID_RATIOS.has(rec.aspectRatio as SlideAspectRatio)
      ? (rec.aspectRatio as SlideAspectRatio)
      : '4:5',
    themeId: VALID_THEMES.has(rec.themeId as SlideThemeId)
      ? (rec.themeId as SlideThemeId)
      : 'editorial-light',
    authorName:
      typeof rec.authorName === 'string' ? rec.authorName : fallback.authorName,
    authorHandle:
      typeof rec.authorHandle === 'string' ? rec.authorHandle : fallback.authorHandle,
    authorRole:
      typeof rec.authorRole === 'string' ? rec.authorRole : fallback.authorRole,
    showSlideNumbers:
      typeof rec.showSlideNumbers === 'boolean' ? rec.showSlideNumbers : true,
    showSwipeHint:
      typeof rec.showSwipeHint === 'boolean' ? rec.showSwipeHint : true,
    postCaption:
      typeof rec.postCaption === 'string' ? rec.postCaption : fallback.postCaption,
    firstComment:
      typeof rec.firstComment === 'string' ? rec.firstComment : fallback.firstComment,
    slides,
    updatedAt:
      typeof rec.updatedAt === 'string' && rec.updatedAt.trim()
        ? rec.updatedAt
        : new Date().toISOString(),
  };
}

export function parseDeckImportJson(
  rawJson: string,
  locale: Locale = 'en'
): { ok: true; deck: LinkedInDeck } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return {
        ok: false,
        error:
          locale === 'fr'
            ? 'Le fichier JSON ne contient pas un objet valide.'
            : 'JSON file does not contain a valid object.',
      };
    }
    const rec = parsed as Record<string, unknown>;
    const candidate = rec.schemaVersion === 1 && rec.deck ? rec.deck : parsed;
    if (!candidate || typeof candidate !== 'object') {
      return {
        ok: false,
        error:
          locale === 'fr'
            ? 'Structure de carrousel introuvable dans ce JSON.'
            : 'Carousel deck structure missing from JSON file.',
      };
    }
    const candRec = candidate as Record<string, unknown>;
    if (!Array.isArray(candRec.slides) || candRec.slides.length === 0) {
      return {
        ok: false,
        error:
          locale === 'fr'
            ? 'Le carrousel importé doit contenir au moins une slide.'
            : 'Imported deck must contain at least one slide.',
      };
    }
    const sanitized = sanitizeDeck(candidate, locale);
    return {
      ok: true,
      deck: {
        ...sanitized,
        id: createDeckId('imported'),
        updatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return {
      ok: false,
      error:
        locale === 'fr'
          ? 'Fichier JSON invalide ou corrompu.'
          : 'Invalid or malformed JSON file.',
    };
  }
}
