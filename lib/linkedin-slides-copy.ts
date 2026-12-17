import type { Locale } from './i18n';
import type { SlideLayoutType } from './linkedin-slides';

export interface LinkedInSlidesCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  backToStudio: string;
  readBestPracticesCta: string;
  toolbar: {
    deckSelectLabel: string;
    newDeckBtn: string;
    duplicateDeckBtn: string;
    deleteDeckBtn: string;
    exportPdfBtn: string;
    exportingPdfBtn: string;
    exportPngBtn: string;
    exportTutoVideoBtn: string;
    exportingTutoVideoBtn: string;
    importExportJsonBtn: string;
    savedLocallyLabel: string;
  };
  tabs: {
    slidesEditor: string;
    brandingStyle: string;
    postCompanion: string;
  };
  slideNav: {
    heading: string;
    addSlideBtn: string;
    duplicateSlideAria: string;
    moveUpAria: string;
    moveDownAria: string;
    deleteSlideAria: string;
    prevSlideAria: string;
    nextSlideAria: string;
    slideCounterPrefix: string;
  };
  slideFields: {
    layoutLabel: string;
    eyebrowLabel: string;
    headlineLabel: string;
    bodyLabel: string;
    itemsLabel: string;
    itemsHint: string;
    metricValueLabel: string;
    metricLabelField: string;
    leftTitleLabel: string;
    leftItemsLabel: string;
    rightTitleLabel: string;
    rightItemsLabel: string;
    codeSnippetLabel: string;
    codeCaptionLabel: string;
    ctaLabelField: string;
  };
  visualPicker: {
    sectionTitle: string;
    modeNone: string;
    modeImage: string;
    modeQr: string;
    dropzoneTitle: string;
    dropzoneHint: string;
    chooseFileBtn: string;
    pasteHint: string;
    compressingLabel: string;
    imageReadyLabel: string;
    presetsHeading: string;
    fitLabel: string;
    fitContain: string;
    fitCover: string;
    altLabel: string;
    altPlaceholder: string;
    captionLabel: string;
    captionPlaceholder: string;
    removeVisualBtn: string;
    corsWarning: string;
    invalidFileError: string;
    qrUrlLabel: string;
    qrUrlPlaceholder: string;
    useFirstCommentUrlBtn: string;
    qrLabelField: string;
    qrLabelPlaceholder: string;
    qrInvalidHint: string;
    qrLongUrlHint: string;
    qrMobileTip: string;
  };
  layoutNames: Record<SlideLayoutType, string>;
  branding: {
    deckTitleLabel: string;
    aspectRatioLabel: string;
    themeLabel: string;
    authorNameLabel: string;
    authorHandleLabel: string;
    authorRoleLabel: string;
    showNumbersLabel: string;
    showSwipeHintLabel: string;
    readinessHeading: string;
  };
  companion: {
    captionLabel: string;
    captionPlaceholder: string;
    charsRemainingLabel: string;
    hookPreviewHeading: string;
    hookPreviewHint: string;
    seeMoreLabel: string;
    firstCommentLabel: string;
    firstCommentPlaceholder: string;
    copyCaptionBtn: string;
    copyCommentBtn: string;
    copiedLabel: string;
    publishStepsHeading: string;
    publishSteps: string[];
  };
  modals: {
    templatesTitle: string;
    templatesSubtitle: string;
    useTemplateBtn: string;
    closeBtn: string;
    jsonTitle: string;
    jsonSubtitle: string;
    downloadJsonBtn: string;
    uploadJsonLabel: string;
    uploadJsonHint: string;
    importSuccess: string;
  };
  emptyState: {
    title: string;
    body: string;
    createFromTemplateBtn: string;
  };
  player: {
    theaterBtn: string;
    floatingBtn: string;
    fullscreenBtn: string;
    theaterTitle: string;
    floatingTitle: string;
    fullscreenTitle: string;
    playBtn: string;
    pauseBtn: string;
    intervalLabel: string;
    loopOnLabel: string;
    loopOffLabel: string;
    hideControlsBtn: string;
    showControlsBtn: string;
    compactSizeBtn: string;
    largeSizeBtn: string;
    switchTheaterBtn: string;
    switchFloatingBtn: string;
    enterFullscreenBtn: string;
    exitFullscreenBtn: string;
    closeBtn: string;
    keyboardHint: string;
    cleanModeHint: string;
  };
}

export const LINKEDIN_SLIDES_COPY: Record<Locale, LinkedInSlidesCopy> = {
  en: {
    eyebrow: 'AI Studio · Publishing Workbench',
    title: 'LinkedIn Slides PDF Builder',
    subtitle:
      'Design crisp 4:5, 1:1, or 16:9 LinkedIn document carousels, inspect mobile readability & post hook fold, and export multi-page PDFs directly in your browser.',
    backToStudio: 'Back to AI Studio',
    readBestPracticesCta: 'LinkedIn Best Practices Guide',
    toolbar: {
      deckSelectLabel: 'Saved carousel decks',
      newDeckBtn: 'Templates',
      duplicateDeckBtn: 'Duplicate',
      deleteDeckBtn: 'Delete deck',
      exportPdfBtn: 'Download LinkedIn PDF',
      exportingPdfBtn: 'Building PDF...',
      exportPngBtn: 'Slide PNG',
      exportTutoVideoBtn: 'Export as YouTube Video in TutoVideo',
      exportingTutoVideoBtn: 'Opening TutoVideo...',
      importExportJsonBtn: 'JSON Backup',
      savedLocallyLabel: 'Saved locally',
    },
    tabs: {
      slidesEditor: 'Slide Content',
      brandingStyle: 'Style & Format',
      postCompanion: 'Post & Hook',
    },
    slideNav: {
      heading: 'Slides',
      addSlideBtn: 'Add slide',
      duplicateSlideAria: 'Duplicate slide',
      moveUpAria: 'Move slide up',
      moveDownAria: 'Move slide down',
      deleteSlideAria: 'Delete slide',
      prevSlideAria: 'Previous slide',
      nextSlideAria: 'Next slide',
      slideCounterPrefix: 'Slide',
    },
    slideFields: {
      layoutLabel: 'Slide Layout',
      eyebrowLabel: 'Kicker / Section Label',
      headlineLabel: 'Headline (aim for ≤ 10 words)',
      bodyLabel: 'Supporting Copy',
      itemsLabel: 'Bullet / Step Items (one per line)',
      itemsHint: 'Max 3–4 items for crisp mobile scanning.',
      metricValueLabel: 'Big Metric / Stat',
      metricLabelField: 'Metric Context Label',
      leftTitleLabel: 'Left Column Title',
      leftItemsLabel: 'Left Column Items (one per line)',
      rightTitleLabel: 'Right Column Title',
      rightItemsLabel: 'Right Column Items (one per line)',
      codeSnippetLabel: 'Code / Pattern Snippet',
      codeCaptionLabel: 'Snippet Takeaway Caption',
      ctaLabelField: 'Swipe / Action Prompt',
    },
    visualPicker: {
      sectionTitle: 'Slide Visual (Image or QR Code)',
      modeNone: 'None',
      modeImage: 'Image',
      modeQr: 'QR Code',
      dropzoneTitle: 'Drop an image, upload, or paste (Ctrl/Cmd+V)',
      dropzoneHint: 'Auto-compressed to ≤1200 px WebP/JPEG for crisp PDF export & compact saves.',
      chooseFileBtn: 'Choose image',
      pasteHint: 'Tip: copy any screenshot and press Ctrl+V / Cmd+V here.',
      compressingLabel: 'Optimizing image...',
      imageReadyLabel: 'Image attached',
      presetsHeading: 'Built-in Studio & Portfolio Presets',
      fitLabel: 'Framing',
      fitContain: 'Contain (no crop)',
      fitCover: 'Cover (fill card)',
      altLabel: 'Alt text (accessibility)',
      altPlaceholder: 'Describe what this screenshot or photo shows...',
      captionLabel: 'Optional visual caption',
      captionPlaceholder: 'Short takeaway under the visual...',
      removeVisualBtn: 'Clear visual',
      corsWarning:
        'External http(s) image URLs are stripped because remote servers block HTML5 canvas PDF export (CORS). Upload/paste the image or pick a local preset instead.',
      invalidFileError: 'Please choose a valid PNG, JPEG, WebP, GIF, or SVG image.',
      qrUrlLabel: 'Target URL (https://...)',
      qrUrlPlaceholder: 'https://lelong.ai.studio/ai-studio/linkedin-slides',
      useFirstCommentUrlBtn: 'Use 1st comment URL',
      qrLabelField: 'Scan label',
      qrLabelPlaceholder: 'Scan to open live tool',
      qrInvalidHint: 'Enter a valid http:// or https:// URL to generate a scannable QR code.',
      qrLongUrlHint: 'URL exceeds 120 chars—shorten it so the QR grid stays easy to scan on mobile.',
      qrMobileTip: 'Rendered on a white quiet-zone card. Keep the clickable link in 1st comment for mobile readers.',
    },
    layoutNames: {
      cover: 'Cover Hook',
      points: 'Key Takeaways',
      steps: 'Numbered Steps',
      metric: 'Metric / Proof',
      comparison: 'Before vs. After',
      code: 'Code / Pattern',
      visual: 'Image / Visual',
      cta: 'Closing CTA',
    },
    branding: {
      deckTitleLabel: 'Deck Title (used for PDF filename)',
      aspectRatioLabel: 'Slide Dimensions',
      themeLabel: 'Visual Theme',
      authorNameLabel: 'Author Name',
      authorHandleLabel: 'LinkedIn Handle / URL Slug',
      authorRoleLabel: 'Role / Tagline',
      showNumbersLabel: 'Show slide counter (01 / 06)',
      showSwipeHintLabel: 'Show swipe indicator',
      readinessHeading: 'LinkedIn Readability Check',
    },
    companion: {
      captionLabel: 'Companion LinkedIn Post Text',
      captionPlaceholder: 'Write your 2-line hook, takeaways, and closing question...',
      charsRemainingLabel: 'chars left',
      hookPreviewHeading: 'Feed "See more" Fold Preview (210 chars)',
      hookPreviewHint:
        'Readers only see this opening block before clicking "...see more". Avoid putting external URLs here.',
      seeMoreLabel: '...see more',
      firstCommentLabel: 'First Comment (Links & Resources)',
      firstCommentPlaceholder: 'Paste your tool link, GitHub repo, or article URL here...',
      copyCaptionBtn: 'Copy Post Text',
      copyCommentBtn: 'Copy 1st Comment',
      copiedLabel: 'Copied',
      publishStepsHeading: 'LinkedIn Publishing Checklist',
      publishSteps: [
        'Download the multi-page PDF and verify all slides visually in Preview.',
        'In LinkedIn post composer, click "+" -> "Add a document" and upload the PDF.',
        'Give the document a clear SEO title (LinkedIn indexes PDF text & document title).',
        'Paste your hook-first caption, publish, then drop your link in the first comment.',
      ],
    },
    modals: {
      templatesTitle: 'Start a New LinkedIn Carousel',
      templatesSubtitle:
        'Pick a proven weekly LinkedIn structure. Your existing saved decks remain untouched in browser storage.',
      useTemplateBtn: 'Create Deck',
      closeBtn: 'Close',
      jsonTitle: 'JSON Deck Backup & Restore',
      jsonSubtitle:
        'Export your current carousel as a portable JSON file or import a saved deck.',
      downloadJsonBtn: 'Download Deck JSON',
      uploadJsonLabel: 'Import Deck JSON File',
      uploadJsonHint: 'Imports create a new local deck without overwriting existing drafts.',
      importSuccess: 'Deck imported into your local library.',
    },
    emptyState: {
      title: 'No carousel decks in your workspace',
      body: 'Start a fresh LinkedIn PDF deck from one of the proven weekly templates or import a JSON backup.',
      createFromTemplateBtn: 'Choose Starter Template',
    },
    player: {
      theaterBtn: 'Window Player',
      floatingBtn: 'Floating',
      fullscreenBtn: 'Full Screen',
      theaterTitle: 'Window Presentation Player',
      floatingTitle: 'Floating Player',
      fullscreenTitle: 'Full-Screen Presentation',
      playBtn: 'Play',
      pauseBtn: 'Pause',
      intervalLabel: 'Slide timer',
      loopOnLabel: 'Loop on',
      loopOffLabel: 'Loop off',
      hideControlsBtn: 'Clean mode',
      showControlsBtn: 'Show controls',
      compactSizeBtn: 'Compact size',
      largeSizeBtn: 'Large size',
      switchTheaterBtn: 'Window',
      switchFloatingBtn: 'Float',
      enterFullscreenBtn: 'Full Screen',
      exitFullscreenBtn: 'Exit Full Screen',
      closeBtn: 'Close player',
      keyboardHint: 'Space play · Arrows navigate · H clean mode · F full screen · Esc exit',
      cleanModeHint: 'Press H or move cursor to show controls',
    },
  },
  fr: {
    eyebrow: 'AI Studio · Atelier Publication',
    title: 'Créateur de Slides PDF LinkedIn',
    subtitle:
      'Concevez des carrousels LinkedIn 4:5, 1:1 ou 16:9 lisibles sur mobile, vérifiez votre accroche avant « voir plus » et exportez un PDF multi-pages directement dans le navigateur.',
    backToStudio: 'Retour à AI Studio',
    readBestPracticesCta: 'Guide Bonnes Pratiques LinkedIn',
    toolbar: {
      deckSelectLabel: 'Carrousels enregistrés',
      newDeckBtn: 'Modèles',
      duplicateDeckBtn: 'Dupliquer',
      deleteDeckBtn: 'Supprimer',
      exportPdfBtn: 'Télécharger PDF LinkedIn',
      exportingPdfBtn: 'Génération PDF...',
      exportPngBtn: 'Slide PNG',
      exportTutoVideoBtn: 'Exporter en vidéo YouTube dans TutoVideo',
      exportingTutoVideoBtn: 'Ouverture TutoVideo...',
      importExportJsonBtn: 'Sauvegarde JSON',
      savedLocallyLabel: 'Sauvegardé en local',
    },
    tabs: {
      slidesEditor: 'Contenu des slides',
      brandingStyle: 'Style & Format',
      postCompanion: 'Post & Accroche',
    },
    slideNav: {
      heading: 'Diapositives',
      addSlideBtn: 'Ajouter une slide',
      duplicateSlideAria: 'Dupliquer la slide',
      moveUpAria: 'Monter la slide',
      moveDownAria: 'Descendre la slide',
      deleteSlideAria: 'Supprimer la slide',
      prevSlideAria: 'Slide précédente',
      nextSlideAria: 'Slide suivante',
      slideCounterPrefix: 'Slide',
    },
    slideFields: {
      layoutLabel: 'Mise en page',
      eyebrowLabel: 'Surtitre / Étiquette',
      headlineLabel: 'Titre principal (≤ 10 mots recommandés)',
      bodyLabel: 'Texte d’appui',
      itemsLabel: 'Points ou étapes (un par ligne)',
      itemsHint: '3 à 4 éléments maximum pour rester lisible sur mobile.',
      metricValueLabel: 'Chiffre clé / Indicateur',
      metricLabelField: 'Légende du chiffre',
      leftTitleLabel: 'Titre colonne gauche',
      leftItemsLabel: 'Éléments gauche (un par ligne)',
      rightTitleLabel: 'Titre colonne droite',
      rightItemsLabel: 'Éléments droite (un par ligne)',
      codeSnippetLabel: 'Extrait de code / Modèle',
      codeCaptionLabel: 'Commentaire sous l’extrait',
      ctaLabelField: 'Invitation au glissement / Action',
    },
    visualPicker: {
      sectionTitle: 'Visuel de slide (Image ou QR code)',
      modeNone: 'Aucun',
      modeImage: 'Image',
      modeQr: 'QR Code',
      dropzoneTitle: 'Glissez une image, importez ou collez (Ctrl/Cmd+V)',
      dropzoneHint: 'Optimisée automatiquement (≤1200 px WebP/JPEG) pour un PDF net et léger.',
      chooseFileBtn: 'Choisir une image',
      pasteHint: 'Astuce : copiez une capture d’écran puis appuyez sur Ctrl+V / Cmd+V ici.',
      compressingLabel: 'Optimisation de l’image...',
      imageReadyLabel: 'Image attachée',
      presetsHeading: 'Visuels intégrés (Studio & Portfolio)',
      fitLabel: 'Cadrage',
      fitContain: 'Contain (entier)',
      fitCover: 'Cover (remplir)',
      altLabel: 'Texte alternatif (accessibilité)',
      altPlaceholder: 'Décrivez brièvement cette capture ou photo...',
      captionLabel: 'Légende optionnelle',
      captionPlaceholder: 'Court message sous le visuel...',
      removeVisualBtn: 'Retirer',
      corsWarning:
        'Les URL d’images externes http(s) sont bloquées/supprimées car les serveurs distants empêchent l’export PDF canvas (CORS). Collez ou importez l’image, ou choisissez un visuel intégré.',
      invalidFileError: 'Veuillez sélectionner une image PNG, JPEG, WebP, GIF ou SVG valide.',
      qrUrlLabel: 'URL cible (https://...)',
      qrUrlPlaceholder: 'https://lelong.ai.studio/fr/ai-studio/linkedin-slides',
      useFirstCommentUrlBtn: 'Utiliser le lien du 1er com.',
      qrLabelField: 'Légende du scan',
      qrLabelPlaceholder: 'Scanner pour ouvrir l’outil',
      qrInvalidHint: 'Saisissez une URL valide (http:// ou https://) pour générer le QR code.',
      qrLongUrlHint: 'URL supérieure à 120 car. — raccourcissez-la pour faciliter le scan sur mobile.',
      qrMobileTip: 'Affiché sur fond blanc sécurisé. Laissez aussi le lien cliquable en 1er commentaire.',
    },
    layoutNames: {
      cover: 'Couverture / Hook',
      points: 'Points clés',
      steps: 'Étapes numérotées',
      metric: 'Chiffre / Preuve',
      comparison: 'Avant / Après',
      code: 'Code / Schéma',
      visual: 'Image / Visuel',
      cta: 'Conclusion & CTA',
    },
    branding: {
      deckTitleLabel: 'Titre du carrousel (nom du fichier PDF)',
      aspectRatioLabel: 'Dimensions des slides',
      themeLabel: 'Thème visuel',
      authorNameLabel: 'Nom de l’auteur',
      authorHandleLabel: 'Identifiant / Handle LinkedIn',
      authorRoleLabel: 'Rôle / Signature',
      showNumbersLabel: 'Afficher la numérotation (01 / 06)',
      showSwipeHintLabel: 'Afficher l’indice de glissement',
      readinessHeading: 'Contrôle de lisibilité LinkedIn',
    },
    companion: {
      captionLabel: 'Texte du post LinkedIn associé',
      captionPlaceholder: 'Rédigez votre accroche en 2 lignes, les points clés et la question finale...',
      charsRemainingLabel: 'car. restants',
      hookPreviewHeading: 'Aperçu avant « ...voir plus » (210 caractères)',
      hookPreviewHint:
        'Seules ces premières lignes sont visibles dans le fil avant clic. Évitez d’y placer un lien externe.',
      seeMoreLabel: '...voir plus',
      firstCommentLabel: 'Premier commentaire (Liens & ressources)',
      firstCommentPlaceholder: 'Collez ici le lien vers l’outil, le dépôt GitHub ou l’article...',
      copyCaptionBtn: 'Copier le post',
      copyCommentBtn: 'Copier le 1er commentaire',
      copiedLabel: 'Copié',
      publishStepsHeading: 'Checklist avant publication LinkedIn',
      publishSteps: [
        'Téléchargez le PDF multi-pages et vérifiez chaque slide dans votre lecteur.',
        'Sur LinkedIn, cliquez sur « + » puis « Ajouter un document » et importez le PDF.',
        'Saisissez un titre clair pour le document (LinkedIn indexe ce titre et le texte PDF).',
        'Publiez le post avec son accroche sans lien sortant, puis ajoutez le lien en 1er commentaire.',
      ],
    },
    modals: {
      templatesTitle: 'Créer un nouveau carrousel LinkedIn',
      templatesSubtitle:
        'Choisissez une structure éprouvée pour vos publications régulières. Vos autres brouillons restent enregistrés.',
      useTemplateBtn: 'Créer ce carrousel',
      closeBtn: 'Fermer',
      jsonTitle: 'Sauvegarde & Import JSON',
      jsonSubtitle:
        'Exportez votre carrousel actuel en JSON portable ou importez une sauvegarde.',
      downloadJsonBtn: 'Télécharger en JSON',
      uploadJsonLabel: 'Importer un fichier JSON',
      uploadJsonHint: 'L’import crée un nouveau carrousel sans écraser vos brouillons existants.',
      importSuccess: 'Carrousel importé dans votre bibliothèque locale.',
    },
    emptyState: {
      title: 'Aucun carrousel dans votre espace local',
      body: 'Démarrez un nouveau document PDF LinkedIn à partir d’un modèle éprouvé ou importez une sauvegarde JSON.',
      createFromTemplateBtn: 'Choisir un modèle de départ',
    },
    player: {
      theaterBtn: 'Lecteur fenêtre',
      floatingBtn: 'Flottant',
      fullscreenBtn: 'Plein écran',
      theaterTitle: 'Lecteur de présentation fenêtre',
      floatingTitle: 'Lecteur flottant',
      fullscreenTitle: 'Présentation plein écran',
      playBtn: 'Lecture',
      pauseBtn: 'Pause',
      intervalLabel: 'Minuteur',
      loopOnLabel: 'Boucle activée',
      loopOffLabel: 'Boucle coupée',
      hideControlsBtn: 'Mode épuré',
      showControlsBtn: 'Afficher les contrôles',
      compactSizeBtn: 'Taille compacte',
      largeSizeBtn: 'Grande taille',
      switchTheaterBtn: 'Fenêtre',
      switchFloatingBtn: 'Flottant',
      enterFullscreenBtn: 'Plein écran',
      exitFullscreenBtn: 'Quitter plein écran',
      closeBtn: 'Fermer le lecteur',
      keyboardHint: 'Espace lecture · Flèches naviguer · H mode épuré · F plein écran · Échap fermer',
      cleanModeHint: 'Appuyez sur H ou bougez le curseur pour afficher les contrôles',
    },
  },
};

export function getLinkedInSlidesCopy(locale: Locale): LinkedInSlidesCopy {
  return LINKEDIN_SLIDES_COPY[locale];
}
