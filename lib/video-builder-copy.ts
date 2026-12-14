import type { Locale } from './i18n';

export interface VideoBuilderCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  backToStudio: string;
  toolbar: {
    projectLabel: string;
    newProjectBtn: string;
    deleteProjectBtn: string;
    projectTitleLabel: string;
    projectTitlePlaceholder: string;
    aspectLabel: string;
    aspectYoutube: string;
    aspectShorts: string;
    resolutionLabel: string;
    crossfadeLabel: string;
    savedLocally: string;
    defaultProjectTitle: string;
  };
  storage: {
    heading: string;
    mediaUsedLabel: string;
    quotaUsedLabel: string;
    clipsCountLabel: string;
    purgeBtn: string;
    purgingBtn: string;
    purgeResultPrefix: string;
    purgeNothing: string;
    mobileRamWarning: string;
  };
  importer: {
    heading: string;
    dropzoneTitle: string;
    dropzoneHint: string;
    chooseFilesBtn: string;
    importingLabel: string;
    unsupportedError: string;
    importFailedError: string;
  };
  player: {
    heading: string;
    emptyTitle: string;
    emptyBody: string;
    playBtn: string;
    pauseBtn: string;
    restartBtn: string;
    scrubAria: string;
    activeClipLabel: string;
    totalDurationLabel: string;
    mutedTag: string;
    preloadHint: string;
  };
  timeline: {
    heading: string;
    emptyHint: string;
    clipPrefix: string;
    clipTitleLabel: string;
    trimInLabel: string;
    trimOutLabel: string;
    effectiveLabel: string;
    muteBtn: string;
    unmuteBtn: string;
    moveUpAria: string;
    moveDownAria: string;
    deleteClipAria: string;
    useTrimmedBoundsLabel: string;
    extractFirstBtn: string;
    extractLastBtn: string;
    extractingBtn: string;
    extractError: string;
    extractedSuccess: string;
  };
  audio: {
    heading: string;
    subtitle: string;
    chooseAudioBtn: string;
    replaceAudioBtn: string;
    removeAudioBtn: string;
    loadingAudio: string;
    unsupportedAudioError: string;
    noTrackHint: string;
    overlayVolumeLabel: string;
    clipVolumeLabel: string;
    fadeOutLabel: string;
    loopLabel: string;
  };
  exportKit: {
    heading: string;
    readyBadge: string;
    exportBtn: string;
    readyNote: string;
    modeFastCopy: string;
    modeNormalized: string;
    chaptersHeading: string;
    noChaptersHint: string;
    metadataHeading: string;
    copyMetadataBtn: string;
    copiedLabel: string;
    modalTitle: string;
    modalSubtitle: string;
    closeModalAria: string;
    emptyClipsNotice: string;
    summaryHeading: string;
    aspectSummaryLabel: string;
    resolutionSummaryLabel: string;
    durationSummaryLabel: string;
    modeLabel: string;
    modeBadgeFast: string;
    modeBadgeNormalized: string;
    forceNormalizeLabel: string;
    mobile1080pWarning: string;
    startRenderBtn: string;
    reRenderBtn: string;
    abortRenderBtn: string;
    downloadMp4Btn: string;
    renderSuccessNote: string;
    abortedNote: string;
    renderErrorPrefix: string;
    phases: {
      'loading-clips': string;
      normalizing: string;
      'muxing-audio': string;
      finalizing: string;
    };
    thumbnailsHeading: string;
    downloadFirstThumbBtn: string;
    downloadLastThumbBtn: string;
    extractingThumbBtn: string;
    thumbReadyNote: string;
    thumbErrorNote: string;
    youtubeTitleLabel: string;
    youtubeDescLabel: string;
    youtubeTagsLabel: string;
    youtubeTagsPlaceholder: string;
    youtubeDescPlaceholder: string;
  };
}

export const VIDEO_BUILDER_COPY: Record<Locale, VideoBuilderCopy> = {
  en: {
    eyebrow: 'AI Studio · Local-First Video Workbench',
    title: '10s Clip Video Builder & YouTube Assembler',
    subtitle:
      'Import 10-second clips from the Gemini app or Google Flow, trim and reorder on an instant HTML5 virtual timeline, extract first/last frame PNGs for visual continuity, and prepare your YouTube chapters—100% in your browser.',
    backToStudio: 'Back to AI Studio',
    toolbar: {
      projectLabel: 'Saved projects',
      newProjectBtn: 'New project',
      deleteProjectBtn: 'Delete project',
      projectTitleLabel: 'Project title',
      projectTitlePlaceholder: 'e.g. 60s AI Agent Architecture Demo',
      aspectLabel: 'Aspect ratio',
      aspectYoutube: '16:9 YouTube',
      aspectShorts: '9:16 Shorts',
      resolutionLabel: 'Target quality',
      crossfadeLabel: '0.3s fade transitions',
      savedLocally: 'Saved in IndexedDB',
      defaultProjectTitle: 'Untitled Video Project',
    },
    storage: {
      heading: 'Local Browser Media Store',
      mediaUsedLabel: 'Stored clips',
      quotaUsedLabel: 'Origin quota',
      clipsCountLabel: 'Blobs',
      purgeBtn: 'Purge Unused Blobs',
      purgingBtn: 'Purging...',
      purgeResultPrefix: 'Freed',
      purgeNothing: 'No orphaned blobs found.',
      mobileRamWarning:
        'Combined clip media exceeds 250 MB. On mobile browsers, prefer 720p export or desktop assembly to avoid WASM memory limits.',
    },
    importer: {
      heading: 'Import 10s Video Clips',
      dropzoneTitle: 'Drop .mp4, .webm, or .mov clips here',
      dropzoneHint:
        'Stored directly as Blobs in IndexedDB (never Base64/localStorage) with 320×180 thumbnail capture.',
      chooseFilesBtn: 'Choose video clips',
      importingLabel: 'Probing metadata & capturing thumbnail...',
      unsupportedError: 'Unsupported video format. Please choose .mp4, .webm, or .mov files.',
      importFailedError: 'Could not decode one or more video files in this browser.',
    },
    player: {
      heading: 'Virtual Timeline Preview',
      emptyTitle: 'No clips on the timeline yet',
      emptyBody:
        'Import one or more 10s video clips below to start previewing seamlessly with instant scrub and frame PNG extraction.',
      playBtn: 'Play timeline',
      pauseBtn: 'Pause',
      restartBtn: 'Restart',
      scrubAria: 'Timeline scrub position',
      activeClipLabel: 'Active clip',
      totalDurationLabel: 'Total duration',
      mutedTag: 'Muted',
      preloadHint: 'Gapless HTML5 sequential player · next clip preloaded',
    },
    timeline: {
      heading: 'Clip Sequence & Frame Extractors',
      emptyHint: 'Added clips appear here in playback order with trim sliders and PNG frame extractors.',
      clipPrefix: 'Clip',
      clipTitleLabel: 'Chapter / clip label',
      trimInLabel: 'In',
      trimOutLabel: 'Out',
      effectiveLabel: 'Effective',
      muteBtn: 'Mute clip',
      unmuteBtn: 'Unmute clip',
      moveUpAria: 'Move clip up',
      moveDownAria: 'Move clip down',
      deleteClipAria: 'Remove clip from project',
      useTrimmedBoundsLabel: 'Extract from trimmed In/Out bounds',
      extractFirstBtn: 'Extract First Frame PNG',
      extractLastBtn: 'Extract Last Frame PNG',
      extractingBtn: 'Extracting PNG...',
      extractError: 'Unable to extract PNG frame from this clip.',
      extractedSuccess: 'Downloaded PNG frame',
    },
    audio: {
      heading: 'Audio Track Overlay',
      subtitle: 'Optional continuous voiceover or background bed (.mp3, .wav, .m4a, .ogg) synced to timeline playback.',
      chooseAudioBtn: 'Load audio track',
      replaceAudioBtn: 'Replace audio',
      removeAudioBtn: 'Remove audio',
      loadingAudio: 'Loading audio metadata...',
      unsupportedAudioError: 'Unsupported audio file. Use .mp3, .wav, .m4a, or .ogg.',
      noTrackHint: 'No continuous audio overlay loaded. Clip native audio plays as configured.',
      overlayVolumeLabel: 'Overlay volume',
      clipVolumeLabel: 'Clip audio level',
      fadeOutLabel: 'Fade out (sec)',
      loopLabel: 'Loop overlay to match video length',
    },
    exportKit: {
      heading: 'YouTube Export Kit & MP4 Render',
      readyBadge: 'Single-Threaded FFmpeg WASM · Local Worker',
      exportBtn: 'Export MP4',
      readyNote:
        'Stitch clips locally via single-threaded FFmpeg WASM in a Web Worker, download keyframe PNG thumbnails, and copy formatted YouTube chapters.',
      modeFastCopy: 'Export plan: Fast stream copy (-c copy)',
      modeNormalized: 'Export plan: Normalized re-encode (trims / aspect / audio mix)',
      chaptersHeading: 'Auto-Calculated YouTube Chapters',
      noChaptersHint: 'Add clips to generate 00:00 chapter timestamps.',
      metadataHeading: 'Copy-Ready YouTube Metadata',
      copyMetadataBtn: 'Copy YouTube Kit',
      copiedLabel: 'Copied',
      modalTitle: 'Export MP4 & YouTube Export Kit',
      modalSubtitle:
        'Runs locally inside a single-threaded FFmpeg WASM Web Worker. No clips are uploaded.',
      closeModalAria: 'Close export modal',
      emptyClipsNotice: 'Add at least one video clip to the timeline before rendering an MP4.',
      summaryHeading: 'Export Configuration',
      aspectSummaryLabel: 'Aspect ratio',
      resolutionSummaryLabel: 'Resolution',
      durationSummaryLabel: 'Estimated duration',
      modeLabel: 'Pipeline',
      modeBadgeFast: 'Fast Stream Copy (-c copy)',
      modeBadgeNormalized: 'Normalized Re-encode (H.264 / AAC)',
      forceNormalizeLabel: 'Force normalized H.264 re-encode (for mixed clip formats)',
      mobile1080pWarning:
        '1080p export on a mobile browser may hit WASM memory limits. Consider switching to 720p.',
      startRenderBtn: 'Render MP4',
      reRenderBtn: 'Render MP4 again',
      abortRenderBtn: 'Cancel / Abort',
      downloadMp4Btn: 'Download MP4',
      renderSuccessNote: 'MP4 render complete and ready for download',
      abortedNote: 'Export aborted and Web Worker terminated cleanly.',
      renderErrorPrefix: 'Export failed:',
      phases: {
        'loading-clips': 'Loading clips',
        normalizing: 'Normalizing',
        'muxing-audio': 'Muxing audio',
        finalizing: 'Finalizing MP4',
      },
      thumbnailsHeading: 'Thumbnail Keyframe PNGs',
      downloadFirstThumbBtn: 'First Frame PNG',
      downloadLastThumbBtn: 'Last Frame PNG',
      extractingThumbBtn: 'Extracting PNG...',
      thumbReadyNote: 'Downloaded PNG thumbnail',
      thumbErrorNote: 'Could not extract PNG thumbnail from clip.',
      youtubeTitleLabel: 'YouTube Title',
      youtubeDescLabel: 'Description',
      youtubeTagsLabel: 'Tags (comma-separated)',
      youtubeTagsPlaceholder: 'AI, Workflow, Demo',
      youtubeDescPlaceholder: 'Summarize your video and key highlights...',
    },
  },
  fr: {
    eyebrow: 'AI Studio · Atelier Vidéo Local-First',
    title: 'Assembleur Vidéo 10s & Export YouTube',
    subtitle:
      'Importez vos séquences de 10 secondes depuis l’application Gemini ou Google Flow, découpez et réordonnez sur une timeline HTML5 instantanée, extrayez la première/dernière image PNG pour la continuité et préparez vos chapitres YouTube — 100 % dans votre navigateur.',
    backToStudio: 'Retour à AI Studio',
    toolbar: {
      projectLabel: 'Projets enregistrés',
      newProjectBtn: 'Nouveau projet',
      deleteProjectBtn: 'Supprimer le projet',
      projectTitleLabel: 'Titre du projet',
      projectTitlePlaceholder: 'Ex. Démo Architecture Agents IA 60s',
      aspectLabel: 'Format vidéo',
      aspectYoutube: '16:9 YouTube',
      aspectShorts: '9:16 Shorts',
      resolutionLabel: 'Qualité cible',
      crossfadeLabel: 'Fondu enchaîné 0,3 s',
      savedLocally: 'Sauvegardé en IndexedDB',
      defaultProjectTitle: 'Projet vidéo sans titre',
    },
    storage: {
      heading: 'Stockage média local',
      mediaUsedLabel: 'Clips stockés',
      quotaUsedLabel: 'Quota navigateur',
      clipsCountLabel: 'Blobs',
      purgeBtn: 'Purger les blobs inutilisés',
      purgingBtn: 'Purge...',
      purgeResultPrefix: 'Libéré',
      purgeNothing: 'Aucun blob orphelin détecté.',
      mobileRamWarning:
        'Le volume cumulé dépasse 250 Mo. Sur mobile, privilégiez un export 720p ou un ordinateur pour éviter les limites mémoire WASM.',
    },
    importer: {
      heading: 'Importer des clips vidéo (10s)',
      dropzoneTitle: 'Glissez vos fichiers .mp4, .webm ou .mov ici',
      dropzoneHint:
        'Enregistrés en Blobs IndexedDB (jamais en Base64/localStorage) avec miniature 320×180.',
      chooseFilesBtn: 'Choisir des clips vidéo',
      importingLabel: 'Analyse des métadonnées et capture de miniature...',
      unsupportedError: 'Format vidéo non pris en charge. Choisissez des fichiers .mp4, .webm ou .mov.',
      importFailedError: 'Impossible de décoder un ou plusieurs fichiers vidéo dans ce navigateur.',
    },
    player: {
      heading: 'Aperçu Timeline Virtuelle',
      emptyTitle: 'Aucun clip sur la timeline',
      emptyBody:
        'Importez un ou plusieurs clips vidéo ci-dessous pour lancer la lecture enchaînée instantanée et extraire vos images PNG.',
      playBtn: 'Lire la timeline',
      pauseBtn: 'Pause',
      restartBtn: 'Début',
      scrubAria: 'Curseur de lecture de la timeline',
      activeClipLabel: 'Clip actif',
      totalDurationLabel: 'Durée totale',
      mutedTag: 'Muet',
      preloadHint: 'Lecteur HTML5 séquentiel fluide · clip suivant préchargé',
    },
    timeline: {
      heading: 'Séquence de clips & Extraction PNG',
      emptyHint: 'Les clips ajoutés apparaissent ici dans l’ordre de lecture avec curseurs In/Out et extraction PNG.',
      clipPrefix: 'Clip',
      clipTitleLabel: 'Nom du chapitre / clip',
      trimInLabel: 'Début',
      trimOutLabel: 'Fin',
      effectiveLabel: 'Utile',
      muteBtn: 'Couper le son',
      unmuteBtn: 'Activer le son',
      moveUpAria: 'Monter le clip',
      moveDownAria: 'Descendre le clip',
      deleteClipAria: 'Retirer le clip du projet',
      useTrimmedBoundsLabel: 'Extraire aux bornes découpées (In/Out)',
      extractFirstBtn: 'Extraire 1re image PNG',
      extractLastBtn: 'Extraire dernière image PNG',
      extractingBtn: 'Extraction PNG...',
      extractError: 'Impossible d’extraire l’image PNG pour ce clip.',
      extractedSuccess: 'Image PNG téléchargée',
    },
    audio: {
      heading: 'Piste audio superposée',
      subtitle: 'Voix off ou musique de fond continue (.mp3, .wav, .m4a, .ogg) synchronisée avec la lecture.',
      chooseAudioBtn: 'Charger une piste audio',
      replaceAudioBtn: 'Remplacer l’audio',
      removeAudioBtn: 'Retirer l’audio',
      loadingAudio: 'Lecture des métadonnées audio...',
      unsupportedAudioError: 'Format audio non pris en charge. Utilisez .mp3, .wav, .m4a ou .ogg.',
      noTrackHint: 'Aucune piste audio continue chargée. Le son natif des clips est utilisé tel que configuré.',
      overlayVolumeLabel: 'Volume piste audio',
      clipVolumeLabel: 'Volume son des clips',
      fadeOutLabel: 'Fondu de fin (s)',
      loopLabel: 'Boucler la piste sur toute la vidéo',
    },
    exportKit: {
      heading: 'Kit Export YouTube & Rendu MP4',
      readyBadge: 'FFmpeg WASM Mono-Thread · Web Worker Local',
      exportBtn: 'Exporter en MP4',
      readyNote:
        'Assemblez vos clips localement via un Web Worker FFmpeg WASM mono-thread, téléchargez vos miniatures PNG et copiez vos chapitres YouTube.',
      modeFastCopy: 'Plan d’export : Copie directe rapide (-c copy)',
      modeNormalized: 'Plan d’export : Ré-encodage normalisé (découpes / format / mix audio)',
      chaptersHeading: 'Chapitres YouTube calculés',
      noChaptersHint: 'Ajoutez des clips pour générer les horodatages 00:00.',
      metadataHeading: 'Métadonnées YouTube prêtes à copier',
      copyMetadataBtn: 'Copier le kit YouTube',
      copiedLabel: 'Copié',
      modalTitle: 'Exporter le MP4 & Kit YouTube',
      modalSubtitle:
        'Exécuté localement dans un Web Worker FFmpeg WASM mono-thread. Aucun clip n’est envoyé en ligne.',
      closeModalAria: 'Fermer la fenêtre d’export',
      emptyClipsNotice: 'Ajoutez au moins un clip vidéo à la timeline avant de lancer le rendu MP4.',
      summaryHeading: 'Configuration d’export',
      aspectSummaryLabel: 'Format',
      resolutionSummaryLabel: 'Résolution',
      durationSummaryLabel: 'Durée estimée',
      modeLabel: 'Pipeline',
      modeBadgeFast: 'Copie directe rapide (-c copy)',
      modeBadgeNormalized: 'Ré-encodage normalisé (H.264 / AAC)',
      forceNormalizeLabel: 'Forcer le ré-encodage H.264 normalisé (codecs mixtes)',
      mobile1080pWarning:
        'L’export 1080p sur navigateur mobile peut saturer la mémoire WASM. Privilégiez le 720p.',
      startRenderBtn: 'Générer le MP4',
      reRenderBtn: 'Regénérer le MP4',
      abortRenderBtn: 'Annuler / Interrompre',
      downloadMp4Btn: 'Télécharger le MP4',
      renderSuccessNote: 'Rendu MP4 terminé et prêt au téléchargement',
      abortedNote: 'Export annulé et Web Worker arrêté proprement.',
      renderErrorPrefix: 'Échec de l’export :',
      phases: {
        'loading-clips': 'Chargement des clips',
        normalizing: 'Normalisation',
        'muxing-audio': 'Mixage audio',
        finalizing: 'Finalisation MP4',
      },
      thumbnailsHeading: 'Miniatures PNG clés',
      downloadFirstThumbBtn: '1re image PNG',
      downloadLastThumbBtn: 'Dernière image PNG',
      extractingThumbBtn: 'Extraction PNG...',
      thumbReadyNote: 'Miniature PNG téléchargée',
      thumbErrorNote: 'Impossible d’extraire la miniature PNG de ce clip.',
      youtubeTitleLabel: 'Titre YouTube',
      youtubeDescLabel: 'Description',
      youtubeTagsLabel: 'Tags (séparés par des virgules)',
      youtubeTagsPlaceholder: 'IA, Tutoriel, Workflow',
      youtubeDescPlaceholder: 'Résumez votre vidéo et ses points clés...',
    },
  },
};

export function getVideoBuilderCopy(locale: Locale): VideoBuilderCopy {
  return VIDEO_BUILDER_COPY[locale];
}
