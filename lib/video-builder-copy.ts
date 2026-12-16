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
    subtitle: string;
    chaptersHeading: string;
    noChaptersHint: string;
    metadataHeading: string;
    copyMetadataBtn: string;
    copiedLabel: string;
  };
  videoExport: {
    heading: string;
    subtitle: string;
    exportBtn: string;
    exportingBtn: string;
    cancelBtn: string;
    downloadAgainBtn: string;
    emptyHint: string;
    streamCopyHint: string;
    transcodeHint: string;
    phaseLoadingCore: string;
    phaseWritingInputs: string;
    phaseEncoding: string;
    phaseFinalizing: string;
    readyPrefix: string;
    cancelledMsg: string;
    failedError: string;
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
        'Combined clip media exceeds 250 MB. On mobile browsers, consider purging unused blobs to keep playback responsive.',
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
      heading: 'YouTube Chapters & Metadata Kit',
      subtitle:
        'Auto-calculated timestamps and copy-ready YouTube metadata from your timeline clips and project title.',
      chaptersHeading: 'Auto-Calculated YouTube Chapters',
      noChaptersHint: 'Add clips to generate 00:00 chapter timestamps.',
      metadataHeading: 'Copy-Ready YouTube Metadata',
      copyMetadataBtn: 'Copy YouTube Kit',
      copiedLabel: 'Copied',
    },
    videoExport: {
      heading: 'Export MP4 Video (FFmpeg WASM)',
      subtitle:
        'Assemble and download a single MP4 locally in your browser using single-threaded FFmpeg WebAssembly—zero server upload.',
      exportBtn: 'Export MP4 Video',
      exportingBtn: 'Exporting MP4...',
      cancelBtn: 'Cancel',
      downloadAgainBtn: 'Download MP4',
      emptyHint: 'Add at least one clip to enable local MP4 rendering.',
      streamCopyHint: 'Fast stream-copy concat eligible (no re-encode needed).',
      transcodeHint: 'Filtergraph encode active (trims, audio mix, fades, or target scaling).',
      phaseLoadingCore: 'Loading FFmpeg WASM core (31 MB)...',
      phaseWritingInputs: 'Loading timeline clips into worker...',
      phaseEncoding: 'Rendering MP4...',
      phaseFinalizing: 'Finalizing MP4 download...',
      readyPrefix: 'Exported',
      cancelledMsg: 'MP4 export cancelled.',
      failedError: 'Unable to export MP4 in this browser.',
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
        'Le volume cumulé dépasse 250 Mo. Sur navigateur mobile, purgez les blobs inutilisés pour préserver la fluidité de lecture.',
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
      heading: 'Kit Chapitres & Métadonnées YouTube',
      subtitle:
        'Horodatages calculés automatiquement et métadonnées YouTube prêtes à copier depuis vos clips et le titre du projet.',
      chaptersHeading: 'Chapitres YouTube calculés',
      noChaptersHint: 'Ajoutez des clips pour générer les horodatages 00:00.',
      metadataHeading: 'Métadonnées YouTube prêtes à copier',
      copyMetadataBtn: 'Copier le kit YouTube',
      copiedLabel: 'Copié',
    },
    videoExport: {
      heading: 'Export Vidéo MP4 (FFmpeg WASM)',
      subtitle:
        'Assemblez et téléchargez un MP4 unique localement via FFmpeg WebAssembly mono-thread — aucun envoi serveur.',
      exportBtn: 'Exporter la vidéo MP4',
      exportingBtn: 'Export MP4 en cours...',
      cancelBtn: 'Annuler',
      downloadAgainBtn: 'Télécharger le MP4',
      emptyHint: 'Ajoutez au moins un clip pour activer l’export MP4 local.',
      streamCopyHint: 'Concaténation rapide sans ré-encodage (stream-copy) disponible.',
      transcodeHint: 'Encodage filtergraph actif (découpes, mix audio, fondus ou format cible).',
      phaseLoadingCore: 'Chargement du cœur FFmpeg WASM (31 Mo)...',
      phaseWritingInputs: 'Transfert des clips vers le worker...',
      phaseEncoding: 'Rendu MP4 en cours...',
      phaseFinalizing: 'Finalisation du fichier MP4...',
      readyPrefix: 'Exporté',
      cancelledMsg: 'Export MP4 annulé.',
      failedError: 'Impossible d’exporter le MP4 dans ce navigateur.',
    },
  },
};

export function getVideoBuilderCopy(locale: Locale): VideoBuilderCopy {
  return VIDEO_BUILDER_COPY[locale];
}
