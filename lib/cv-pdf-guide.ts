import type { Locale } from './i18n';

export interface CvPdfGuideContent {
  eyebrow: string;
  tags: string[];
  title: string;
  lead: string;
  highlights: {
    id: 'linear' | 'selectable' | 'printcss';
    title: string;
    description: string;
  }[];
  sections: {
    whyHtml: {
      heading: string;
      intro: string;
      points: { title: string; body: string }[];
    };
    printCss: {
      heading: string;
      intro: string;
      rules: { title: string; body: string }[];
      cssTitle: string;
      cssCode: string;
    };
    printTrigger: {
      heading: string;
      intro: string;
      bullets: { title: string; body: string }[];
      tsTitle: string;
      tsCode: string;
    };
    atsChecklist: {
      heading: string;
      intro: string;
      steps: { num: string; title: string; body: string }[];
    };
    troubleshooting: {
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
    cvCta: string;
    contactCta: string;
  };
}

const PRINT_CSS_SNIPPET = `@page {
  size: A4;
  margin: 13mm 15mm;
}

@media print {
  html,
  body {
    background: #ffffff !important;
    color: #111827 !important;
    font-size: 10.5pt;
    line-height: 1.45;
  }

  .cv-ats-sheet,
  .cv-ats-sheet * {
    font-family: Arial, Helvetica, ui-sans-serif, system-ui, sans-serif !important;
    font-variant-ligatures: none;
    opacity: 1 !important;
    transform: none !important;
    box-shadow: none !important;
  }

  .cv-ats-sheet h1,
  .cv-ats-sheet h2,
  .cv-ats-sheet h3 {
    break-after: avoid;
    page-break-after: avoid;
  }

  .cv-print-avoid-break {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}`;

const PRINT_TRIGGER_SNIPPET = `const handlePrint = () => {
  const previousTitle = document.title;
  document.title = 'CV-LE-Long-EN-AI-Software-Engineer';

  let restored = false;
  const restoreTitle = () => {
    if (restored) return;
    restored = true;
    document.title = previousTitle;
    window.removeEventListener('afterprint', restoreTitle);
  };

  window.addEventListener('afterprint', restoreTitle);
  window.print();
  window.setTimeout(restoreTitle, 2000);
};`;

export const CV_PDF_GUIDE: Record<Locale, CvPdfGuideContent> = {
  en: {
    eyebrow: 'Documentation & Tutorial',
    tags: ['HTML to PDF', 'ATS Compatibility', 'CSS @media print'],
    title: 'Exporting an HTML CV to an ATS-Compatible PDF',
    lead: 'How this site turns a bilingual React/Next.js CV page (/cv and /fr/cv) into a clean, single-column, selectable-text PDF via native browser print—ready for Applicant Tracking Systems (ATS) and human recruiters alike.',
    highlights: [
      {
        id: 'linear',
        title: 'Strict Single-Column Print Flow',
        description:
          'Even if a web layout uses multi-column grids on screen, @media print enforces linear top-to-bottom DOM order so ATS parsers never scramble sections.',
      },
      {
        id: 'selectable',
        title: '100% Native Selectable Text',
        description:
          'Semantic headings, lists, and visible URLs print as real text without ligatures or rasterized icons—zero blank-page parsing failures.',
      },
      {
        id: 'printcss',
        title: 'Zero Server PDF Overhead',
        description:
          'Uses @page A4 rules, print:hidden chrome removal, and a clean document.title swap for instant client-side PDF export.',
      },
    ],
    sections: {
      whyHtml: {
        heading: '01. Why Native HTML + @media print Beats Heavy PDF Pipelines',
        intro:
          'Maintaining one CV in Word/Canva and another on your portfolio quickly leads to stale versions. Rendering the CV in semantic HTML and exporting with print CSS solves both maintenance and ATS parsing:',
        points: [
          {
            title: 'Single source of truth across EN & FR:',
            body: 'Both /cv and /fr/cv read directly from typed TypeScript data in lib/cv.ts and lib/portfolio.ts, keeping skills, projects, and timelines synchronized.',
          },
          {
            title: 'Real text streams instead of vector-outlined glyphs:',
            body: 'Design tools often export text as paths or multi-layer frames that break pdftotext extraction. Browser Print-to-PDF preserves clean UTF-8 text and clickable hyperlinks.',
          },
          {
            title: 'Zero server dependencies or Chromium workers:',
            body: 'No heavy Puppeteer binaries or paid third-party PDF APIs are required in production; visitors click one button and save directly from their browser.',
          },
        ],
      },
      printCss: {
        heading: '02. ATS-Safe @page and @media print CSS Rules',
        intro:
          'The print stylesheet in app/globals.css neutralizes dark mode, suppresses web ligatures, hides navigation chrome, and protects headings from orphaned page breaks:',
        rules: [
          {
            title: 'Hide navigation and action toolbars:',
            body: 'Apply print:hidden to <Navbar />, <Footer />, and the top action buttons so only the <article id="cv-printable"> sheet enters the PDF.',
          },
          {
            title: 'Force crisp black-on-white regardless of Dark Mode:',
            body: 'If a visitor clicks Print while viewing the site in Dark Mode, @media print overrides html/body backgrounds to #ffffff and text to #111827.',
          },
          {
            title: 'Disable ligatures and switch to system sans-serif:',
            body: 'Setting font-variant-ligatures: none with Arial/Helvetica prevents "fi" and "fl" glyph substitution bugs inside older ATS PDF parsers.',
          },
          {
            title: 'Avoid scroll-reveal opacity traps:',
            body: 'Never gate printable CV sections behind intersection-observer animations (opacity: 0), and force opacity: 1 !important inside @media print.',
          },
        ],
        cssTitle: 'app/globals.css — Print & ATS Normalization',
        cssCode: PRINT_CSS_SNIPPET,
      },
      printTrigger: {
        heading: '03. Clean PDF Filenames via Temporary document.title Swap',
        intro:
          'Browsers auto-fill the "Save as PDF" filename from document.title. Swapping document.title right before window.print() ensures recruiters receive a clean, ASCII-safe filename like CV-LE-Long-EN-AI-Software-Engineer.pdf:',
        bullets: [
          {
            title: 'ASCII-safe filename slug:',
            body: 'Avoid spaces, accented characters, or pipe symbols in the temporary print title so every OS and ATS upload portal accepts the saved PDF cleanly.',
          },
          {
            title: 'Reliable title restoration:',
            body: 'Listen to window.afterprint and include a fallback timeout so the browser tab title always returns to its editorial label afterward.',
          },
        ],
        tsTitle: 'components/CvPrintActions.tsx — Print Trigger Handler',
        tsCode: PRINT_TRIGGER_SNIPPET,
      },
      atsChecklist: {
        heading: '04. Applicant Checklist Before Submitting the PDF',
        intro:
          'Follow these four quick steps in the browser Print dialog and after saving your file:',
        steps: [
          {
            num: '01',
            title: 'Choose "Save as PDF" and set Paper Size to A4 (or Letter)',
            body: 'Keep Margins on Default and avoid custom "Fit to page" scaling below 90% so body text stays comfortably legible (10pt–11pt).',
          },
          {
            num: '02',
            title: 'Uncheck "Headers and footers"',
            body: 'Browser-injected headers and footers print URLs, timestamps, and "1/2" strings across every page margin, which can confuse automated ATS field extractors.',
          },
          {
            num: '03',
            title: 'Verify visible URLs and standard headings',
            body: 'Confirm your LinkedIn, GitHub, and website links print as full visible text (not icon-only links) under standard headings like Technical Skills and Professional Experience.',
          },
          {
            num: '04',
            title: 'Run the 10-second Ctrl+A / Copy-Paste test',
            body: 'Open the exported PDF, select all text, and paste it into a plain text editor. Clean top-to-bottom text order confirms ATS parsers will read it accurately.',
          },
        ],
      },
      troubleshooting: {
        heading: '05. Troubleshooting Common HTML-to-PDF & ATS Issues',
        causeLabel: 'Cause:',
        fixLabel: 'Resolution:',
        items: [
          {
            issue: 'Exported PDF prints with a dark background or faint gray text',
            cause:
              'Dark Mode classes (.dark) remained active during print media rendering.',
            fix: 'Ensure @media print sets background: #ffffff !important and color: #111827 !important on html, body, and the CV container.',
          },
          {
            issue: 'Lower sections of the CV are blank when printed immediately',
            cause:
              'Scroll-reveal animations kept elements below the fold at opacity: 0 before the user scrolled down.',
            fix: 'Remove scroll-triggered opacity gating from printable CV sections and set opacity: 1 !important inside @media print.',
          },
          {
            issue: 'ATS scrambles work experience dates or merges two columns',
            cause:
              'A two-column CSS Grid sidebar in print places sidebar metadata beside main job history at matching Y-coordinates.',
            fix: 'Collapse the printable CV strictly to a single vertical column in @media print.',
          },
          {
            issue: 'Words containing "fi" or "fl" extract with missing letters in ATS',
            cause:
              'Custom web fonts substituted typographic ligature glyphs that older PDF text extractors fail to map back to Unicode.',
            fix: 'Apply font-variant-ligatures: none and switch .cv-ats-sheet to standard system sans-serif inside @media print.',
          },
        ],
      },
    },
    sidebar: {
      title: 'HTML CV to PDF Spec',
      subtitle: 'Key settings used by /cv and /fr/cv.',
      specs: [
        { parameter: 'Routes', value: '/cv (EN) · /fr/cv (FR)' },
        { parameter: 'Page Format', value: '@page { size: A4; margin: 13mm 15mm; }' },
        { parameter: 'Print Font', value: 'Arial / Helvetica (no ligatures)' },
        { parameter: 'Chrome Removal', value: 'print:hidden on Nav, Footer & Actions' },
        { parameter: 'Filename Strategy', value: 'document.title swap + afterprint' },
        { parameter: 'ATS Layout', value: '1-column linear semantic HTML' },
      ],
      cvCta: 'Open Printable CV',
      contactCta: 'Ask a Question',
    },
  },
  fr: {
    eyebrow: 'Documentation & Tutoriel',
    tags: ['HTML vers PDF', 'Compatibilité ATS', 'CSS @media print'],
    title: 'Exporter un CV HTML en PDF compatible ATS',
    lead: 'Comment ce site transforme une page CV bilingue React/Next.js (/cv et /fr/cv) en un document PDF propre, sur une colonne et 100 % sélectionnable via l’impression native du navigateur — optimisé pour les logiciels de recrutement (ATS).',
    highlights: [
      {
        id: 'linear',
        title: 'Flux linéaire sur 1 colonne',
        description:
          'À l’impression, @media print impose une lecture verticale stricte de haut en bas afin que les parseurs ATS ne mélangent jamais les rubriques.',
      },
      {
        id: 'selectable',
        title: 'Texte natif 100 % sélectionnable',
        description:
          'Titres sémantiques, listes et URL visibles s’exportent en texte UTF-8 réel sans ligatures ni icônes bloquantes.',
      },
      {
        id: 'printcss',
        title: 'Zéro serveur PDF requis',
        description:
          'Repose sur @page A4, le masquage print:hidden et un changement temporaire de document.title pour nommer proprement le fichier PDF.',
      },
    ],
    sections: {
      whyHtml: {
        heading: '01. Pourquoi HTML + @media print surpasse les générateurs lourds',
        intro:
          'Maintenir un CV séparé sous Word/Canva et un autre sur son portfolio crée vite des écarts. Utiliser le HTML comme source unique avec une feuille d’impression dédiée règle les deux problèmes :',
        points: [
          {
            title: 'Source unique bilingue FR & EN :',
            body: 'Les pages /cv et /fr/cv lisent directement les données typées dans lib/cv.ts et lib/portfolio.ts : compétences, projets et missions restent synchronisés.',
          },
          {
            title: 'Flux texte réel plutôt que tracés vectoriels :',
            body: 'Beaucoup d’outils de design vectorisent le texte ou empilent des blocs absolus qui cassent l’extraction pdftotext. L’impression navigateur préserve un texte propre et des liens cliquables.',
          },
          {
            title: 'Aucune dépendance serveur lourde :',
            body: 'Pas de binaire Puppeteer ni d’API payante : le visiteur clique sur le bouton d’impression et enregistre son PDF instantanément.',
          },
        ],
      },
      printCss: {
        heading: '02. Règles CSS @page et @media print compatibles ATS',
        intro:
          'La feuille d’impression dans app/globals.css neutralise le mode sombre, désactive les ligatures typographiques, masque l’interface du site et protège les sauts de page :',
        rules: [
          {
            title: 'Masquer la navigation et les boutons :',
            body: 'Ajoutez print:hidden sur <Navbar />, <Footer /> et la barre d’actions pour que seul le document <article id="cv-printable"> soit imprimé.',
          },
          {
            title: 'Forcer le fond blanc même depuis le Mode Sombre :',
            body: 'Si un visiteur lance l’impression en mode sombre, @media print force html/body à #ffffff et le texte à #111827.',
          },
          {
            title: 'Désactiver les ligatures et utiliser une police système :',
            body: 'Appliquer font-variant-ligatures: none avec Arial/Helvetica évite les erreurs d’extraction sur les paires « fi » ou « fl » dans certains ATS.',
          },
          {
            title: 'Éviter les sections masquées par le scroll :',
            body: 'Ne placez jamais le CV imprimable dans des animations déclenchées au défilement (opacity: 0) et forcez opacity: 1 !important dans @media print.',
          },
        ],
        cssTitle: 'app/globals.css — Normalisation Impression & ATS',
        cssCode: PRINT_CSS_SNIPPET,
      },
      printTrigger: {
        heading: '03. Nom de fichier PDF propre via document.title',
        intro:
          'Les navigateurs proposent par défaut document.title comme nom de fichier PDF. Modifier temporairement document.title avant window.print() garantit un nom de fichier propre et sans accents pour les recruteurs :',
        bullets: [
          {
            title: 'Identifiant ASCII sans espaces :',
            body: 'Utilisez un nom comme CV-LE-Long-FR-Ingenieur-IA-Fullstack afin d’éviter tout problème d’encodage lors du dépôt sur un portail candidat.',
          },
          {
            title: 'Restauration fiable du titre :',
            body: 'Écoutez l’événement window.afterprint avec un délai de secours pour rétablir le titre éditorial de l’onglet juste après l’impression.',
          },
        ],
        tsTitle: 'components/CvPrintActions.tsx — Déclencheur d’impression',
        tsCode: PRINT_TRIGGER_SNIPPET,
      },
      atsChecklist: {
        heading: '04. Checklist avant d’envoyer le PDF à une offre d’emploi',
        intro:
          'Suivez ces quatre vérifications rapides dans la fenêtre d’impression et après l’enregistrement :',
        steps: [
          {
            num: '01',
            title: 'Choisir « Enregistrer au format PDF » et le format A4',
            body: 'Conservez les marges par défaut et évitez de réduire l’échelle sous 90 % pour garder une taille de texte confortable (10–11 pt).',
          },
          {
            num: '02',
            title: 'Décocher « En-têtes et pieds de page »',
            body: 'Cette option du navigateur ajoute l’URL locale, la date et « 1/2 » dans les marges, ce qui pollue le texte analysé par l’ATS.',
          },
          {
            num: '03',
            title: 'Vérifier les URL visibles et les titres normalisés',
            body: 'Assurez-vous que vos liens LinkedIn, GitHub et site web apparaissent en clair sous des intitulés reconnus (Compétences techniques, Expérience professionnelle, Formation).',
          },
          {
            num: '04',
            title: 'Effectuer le test Copier-Coller (Ctrl+A / Cmd+A)',
            body: 'Ouvrez le PDF généré, sélectionnez tout le texte et collez-le dans un éditeur texte brut : si l’ordre de lecture est propre, l’ATS le lira correctement.',
          },
        ],
      },
      troubleshooting: {
        heading: '05. Dépannage des problèmes HTML vers PDF & ATS',
        causeLabel: 'Cause :',
        fixLabel: 'Solution :',
        items: [
          {
            issue: 'Le PDF exporté affiche un fond noir ou du texte gris peu lisible',
            cause:
              'Les styles du Mode Sombre (.dark) sont restés actifs lors du rendu d’impression.',
            fix: 'Forcer background: #ffffff !important et color: #111827 !important dans @media print.',
          },
          {
            issue: 'Le bas du CV est vide si on imprime immédiatement après ouverture',
            cause:
              'Une animation au scroll maintenait les sections basses à opacity: 0 tant que l’utilisateur n’avait pas défilé.',
            fix: 'Supprimer les animations opacity: 0 sur les sections du CV et forcer opacity: 1 !important dans @media print.',
          },
          {
            issue: 'L’ATS mélange les dates d’expérience avec la colonne de compétences',
            cause:
              'Une grille CSS à deux colonnes à l’impression place des blocs côte à côte sur la même coordonnée Y.',
            fix: 'Passer strictement à une colonne verticale unique dans @media print.',
          },
          {
            issue: 'Des lettres manquent autour des mots avec « fi » ou « fl » après parsing',
            cause:
              'Une police web a généré des glyphes de ligature mal reconnus par certains extracteurs PDF.',
            fix: 'Définir font-variant-ligatures: none et basculer sur une police sans-serif standard à l’impression.',
          },
        ],
      },
    },
    sidebar: {
      title: 'Spécification CV HTML → PDF',
      subtitle: 'Paramètres utilisés par /cv et /fr/cv.',
      specs: [
        { parameter: 'Routes', value: '/cv (EN) · /fr/cv (FR)' },
        { parameter: 'Format de page', value: '@page { size: A4; margin: 13mm 15mm; }' },
        { parameter: 'Police d’impression', value: 'Arial / Helvetica (sans ligatures)' },
        { parameter: 'Masquage UI', value: 'print:hidden sur Nav, Footer & Actions' },
        { parameter: 'Nom du PDF', value: 'Swap document.title + afterprint' },
        { parameter: 'Structure ATS', value: 'HTML sémantique linéaire sur 1 colonne' },
      ],
      cvCta: 'Ouvrir le CV imprimable',
      contactCta: 'Poser une question',
    },
  },
};

export function getCvPdfGuide(locale: Locale = 'en'): CvPdfGuideContent {
  return CV_PDF_GUIDE[locale];
}
